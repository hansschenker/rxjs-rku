// Dependency-free, deterministic renderer. Use the exact source snapshot in data/source.json.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { cardRoute } from "./site-content.mjs";
import { createHash } from "node:crypto";

function renderCatalog(records,facets,manifest){
  const dimensions=[["primaryFamily","Primary family"],["transformation","Transformation"],["topology","Topology"],["input","Input"],["output","Output"],["control","Control"],["timeDependency","Time dependency"],["internalState","Internal state"],["sharing","Sharing"],["cancellation","Cancellation"]];
  const completionFields=[["completion.origin","Origin"],["completion.condition","Condition"],["completion.action","Action"],["completion.knowledge","Knowledge"]];
  const detailKeys=["title","intention","behavior","decision","completion","failure"];
  const cell=v=>String(v).replace(/\|/g,"\\|").replace(/\r?\n/g," ");
  const table=rows=>["| Dimension | Description |","| --- | --- |",...rows.map(([k,v])=>`| **${cell(k)}** | ${cell(v)} |`)].join("\n");
  if(!Array.isArray(records)||records.length!==manifest.recordCount)throw Error("RKU count differs from source manifest");
  const byId=new Map(records.map(r=>[r.id,r]));
  if(byId.size!==records.length||Object.keys(facets).length!==byId.size||Object.keys(facets).some(id=>!byId.has(id)))throw Error("RKU IDs and reviewed facet IDs must match one-to-one");
  const snapshot = `https://github.com/${manifest.repository}/blob/${manifest.commit}`;
  const sourceUrl = `${snapshot}/${manifest.path}`;
  function pipeableLabel({ name, apiIds }) {
    if (!byId.has("source." + name)) return name;
    const binding = "rxjs/operators:" + name;
    if (!apiIds.includes(binding)) throw Error("Missing qualified binding for " + name);
    return binding;
  }
  function bindingLabel({ id, semanticIdentity: { operator, apiIds } }) {
    return id.startsWith("source.") ? apiIds[0] : pipeableLabel({ name: operator, apiIds });
  }
  const sourceNotes = {
    "COO.Race": {
      completion: "An input that completes before the first value ends the race immediately. Once a value wins, only the winner can finish the result. An empty list stays open."
    },
    "VAL.Select": {
      kind: "Static routing",
      introduction: "Each branch subscribes and counts input values independently. To observe one synchronous execution, attach both branches to a connectable input before calling `connect()`.",
      completion: "Each branch follows the end of its own input subscription. Closing one branch leaves the other branch attached."
    },
    "ERR.Resume": {
      kind: "Static continuation",
      introduction: "Supply the entire list at the call site. Either completion or error advances to the next input. A live input can already have sent values before its turn.",
      completion: "The output completes when the list runs out, even if every input failed. An input that stays open blocks progress."
    },
    "SHR.Connection": {
      kind: "Explicit connection",
      introduction: "Subscribe to attach a consumer. Call `connect()` to start the source, even when there are no consumers. Keep the returned connection to stop the source.",
      sharing: "The default Subject delivers live values to attached consumers. A custom connector can replay values. Removing the last consumer leaves the source connected.",
      release: "By default each disconnect creates a fresh Subject. With `resetOnDisconnect: false`, a live subject keeps its observers across a gap. A subject that already completed or errored stays stopped even if another `connect()` starts fresh source work.",
      completion: "Source completion reaches consumers on the current connector. A manual disconnect is silent. By default, existing consumers stay attached to the old subject and must subscribe again to follow a new connection."
    },
    "SRC.Error": {
      completion: "There is no normal completion. The source signals an error without sending a value. Cancelling pending scheduled work is silent."
    },
    "SRC.XhrRequest": {
      completion: "On a successful load, the final response is followed by completion. Progress events can add earlier values. Closing the subscription while the request is in progress asks the transport to abort."
    },
    "SRC.FetchRequest": {
      completion: "By default the Response arrives and the sequence completes as soon as the headers are available. The body can still be arriving. With a selector, completion follows the selected input."
    },
    "SRC.SocketSession": {
      sharing: "The first subscriber opens the socket. Overlapping subscribers to the same WebSocketSubject receive live messages from that connection. Earlier incoming messages are not replayed.",
      release: "Outgoing values can queue before the socket opens. When the last subscriber leaves, an opening or open socket is asked to close. A later subscription can start a new connection.",
      completion: "A clean close event completes the incoming sequence. An unclean close event signals an error. A consumer who unsubscribes receives neither notification."
    },
    "SRC.ObjectEntries": {
      introduction: "The deprecated `pairs(obj, scheduler?)` captures `Object.entries(obj)` at the factory call, before subscription. Prefer `from(Object.entries(obj))`, or `scheduled(Object.entries(obj), scheduler)` for scheduled delivery. Use `defer(() => from(Object.entries(obj)))` to capture afresh per connection.",
      completion: "After delivering all captured tuples, the producer completes. Empty input completes without a value. Closing before exhaustion stops delivery silently."
    },
    "SRC.EmptyConstant": {
      kind: "Source constant",
      introduction: "Use `EMPTY` directly, without parentheses. `empty()` returns this exact Observable instance, not an alias of the constant declaration. A scheduler-controlled completion requires `scheduled([], scheduler)`.",
      completion: "Each subscription completes synchronously without a value. Reusing the same description does not share a producer or subscription."
    },
    "SRC.NeverConstant": {
      kind: "Source constant",
      introduction: "Use `NEVER` directly, without parentheses. `never()` returns this exact Observable instance. There is no timer or work shared by subscribers.",
      completion: "No value, completion or error is delivered. External cancellation releases the subscription silently."
    },
    "SRC.Empty": {
      introduction: "The deprecated function `empty()` returns `EMPTY`. For scheduled completion, use `scheduled([], scheduler)` in place of `empty(scheduler)`.",
      completion: "With no scheduler the subscription completes synchronously, without a value. A supplied scheduler controls the completion action. Cancelling a pending action prevents completion."
    },
    "SRC.Never": {
      introduction: "The deprecated function `never()` returns `NEVER`. Each subscription stays open independently until cancelled.",
      completion: "The source sends no values, completion or error. Unsubscribing closes the connection silently.",
      upstreamScope: "The upstream spec exercises only the `NEVER` constant. The local tests verify the `never()` factory in RxJS 7.8.2."
    }
  };
  function sourceProfile({ id, semanticIdentity, evidence, semanticVector: { values } }, notes) {
    const { report, runtimeTest, comparisonTest } = evidence;
    const testPath = /^test\/[\w.-]+\.test\.ts$/;
    if (!/^docs\/SRC-\d+\.md$/.test(report) || !testPath.test(runtimeTest) ||
        ((report === "docs/SRC-04.md" || comparisonTest !== undefined) && !testPath.test(comparisonTest))) {
      throw Error("Invalid source report or runtime test path for " + id);
    }
    if (semanticIdentity.familyId !== "SRC") {
      const coordination = semanticIdentity.familyId === "COO" || semanticIdentity.strategyId === "ERR.Resume";
      const policies = coordination ? [
        ["coordination.inputSetPolicy", "Input set"],
        ["coordination.readinessPolicy", "Readiness"],
        ["coordination.triggerPolicy", "Emission trigger"],
        ["coordination.valueRetention", "Value retention"],
        ["coordination.subscriptionPolicy", "Subscription order"],
        ["coordination.apiParameterization", "Parameterization capability"],
        ["coordination.emptyInputPolicy", "Empty input policy"],
        ["coordination.singleArrayRole", "Single array argument"],
        ["cancellation.policy", "Cancellation policy"]
      ] : [
        ["value.emissionPolicy", "Emission policy"],
        ["lifetime.subscriptionScope", "State lifetime"],
        ["termination.errorPolicy", "Error policy"],
        ["cancellation.policy", "Cancellation policy"]
      ];
      const rows = policies.map(([key, label]) => {
        const value = values[key];
        if (!value || value === "not-classified") throw Error("Missing " + key + " for " + id);
        return [label, "`" + value + "`"];
      });
      const title = notes.kind ?? "Static coordination";
      const links = [`[${title} and verification](${snapshot}/${report})`, `[Executable cases](${snapshot}/${runtimeTest})`];
      if (comparisonTest) links.push(`[Five-way comparison](${snapshot}/${comparisonTest})`);
      return [
        "## " + title, "",
        notes.introduction ?? "The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.", "",
        table(rows), "",
        links.join(" · ") + ".", ""
      ];
    }
    const fields = [
      ["source.productionPolicy", "Production policy"],
      ["source.firstDuePolicy", "First due time"],
      ["source.repeatPolicy", "Repeat capability"],
      ["scheduling.target", "Scheduled work"],
      ["source.adapterKind", "Adapter kind"],
      ["source.responsePolicy", "Response policy"],
      ["source.callbackConvention", "Callback convention"],
      ["source.zeroArgumentResult", "Zero-argument result"],
      ["lifetime.subscriptionScope", "State lifetime"],
      ["cancellation.policy", "Cancellation policy"]
    ];
    const rows = fields
      .filter(([key]) => values[key] && !["notApplicable", "not-classified"].includes(values[key]))
      .map(([key, label]) => [label, "`" + values[key] + "`"]);
    const zero = values["source.zeroArgumentResult"];
    const productionNotes = notes.introduction ? [notes.introduction, ""] : [];
    if (values["source.repeatPolicy"] === "optional-period") {
      productionNotes.push("The completion profile below describes a single tick. A nonnegative repeat period, including zero, keeps the counter running until closed.", "");
    }
    if (zero === "undefined-value" || zero === "empty-array") {
      const result = zero === "undefined-value" ? "`undefined`" : "an empty array (`[]`)";
      const node = values["source.callbackConvention"] === "error-first-non-nullish";
      if (node) productionNotes.push("A non-nullish first argument signals an error. On success, remove the error slot before counting result arguments.");
      productionNotes.push(`With zero result arguments, the value before any result selector is ${result}.`, "");
    }
    return [
      "## Source production", "",
      table(rows), "",
      ...productionNotes,
      `The SRC family and strategies belong to the local registry. [Source comparisons and verification](${snapshot}/${report}) · [Executable cases](${snapshot}/${runtimeTest}).`, ""
    ];
  }
  const out={};
  const sorted=[...records].sort((a,b)=>a.semanticIdentity.operator.localeCompare(b.semanticIdentity.operator,"en"));
  const index=["# Reactive Knowledge Unit catalog","",`**${records.length} canonical RKUs · RxJS ${manifest.rxjsVersion} · registry ${manifest.dimensionRegistryVersion}**`,"","Reviewed behavioral descriptions, not a claim of runtime verification. Each card separates the behavior from the concrete implementation binding.","",`Canonical snapshot: [rkus.json](${sourceUrl}) · [source manifest](../data/source.json).`,"","| Behavior | RxJS binding | RKU ID | Status |","| --- | --- | --- | --- |"];
  for(const r of sorted){
    const d=facets[r.id],s=r.semanticIdentity,e=r.evidence,v=r.semanticVector;
    if(!d||[...detailKeys,...dimensions.filter(([key])=>key!=="topology").map(([key])=>key)].some(key=>typeof d[key]!=="string"||!d[key].trim())||typeof s.externalTopology!=="string"||!s.externalTopology.trim())throw Error("Missing required neutral facet: "+r.id);
    if(r.rxjsVersion!==manifest.rxjsVersion||r.dimensionRegistryVersion!==manifest.dimensionRegistryVersion)throw Error("Source version mismatch: "+r.id);
    if(completionFields.some(([key])=>typeof v.values[key]!=="string"||!v.values[key].trim()))throw Error("Missing completion profile: "+r.id);
    const name=s.operator;
    if(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(name))throw Error("Unsafe operator name: "+name);
    const route = cardRoute(r.id);
    if (route.name !== name) throw Error("Binding and card ID disagree: " + r.id);
    const source = r.id.startsWith("source.");
    const staticCombinator = source && s.familyId === "COO";
    const notes = source ? sourceNotes[s.strategyId] ?? {} : {};
    const bindingKind = notes.kind ?? (staticCombinator ? "Static combinator" : source ? "Source" : "Operator");
    const display = bindingLabel(r);
    const path = "cards/" + route.file;
    if(out[path])throw Error("Duplicate card path: "+path);
    const rows=dimensions.map(([key,label])=>[label,key==="topology"?`${s.externalTopology} external data-flow ports`:d[key]]);
    const examples=(r.domainExamples??[]).map(ex=>`| ${cell(ex.domain)} | ${cell(ex.businessIntention)} | ${cell(ex.incoming)} | ${cell(ex.expected)} |`);
    const neighbors = (r.semanticNeighbors ?? []).map(n => {
      const target = byId.get(n.id);
      if (!target) return `- \`${n.id}\` — ${n.relationship}. ${n.sharedBehavior}`;
      const alias = source && target.evidence.apiAliases?.find(a => a.name === name);
      const label = alias ? pipeableLabel(alias) : bindingLabel(target);
      const qualification = alias ? " (alias of `" + bindingLabel(target) + "`)" : "";
      return `- [${label}](${cardRoute(target.id).file})${qualification} — ${n.relationship}. ${n.sharedBehavior}`;
    });
    out[path]=[
      `# ${d.title}`,"",`**Reactive Knowledge Unit** · \`${r.id}\``,"",
      "> "+d.intention,"","## Technology-neutral behavior","",
      table(rows),"","Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.","",
      "## Behavioral contract","","**Behavior:** "+d.behavior,"","**Decision:** "+d.decision,"","**Completion:** "+d.completion,"","**Failure:** "+d.failure,"",
      "## Implementation binding — RxJS","",
      table([[bindingKind,"`"+display+"`"],["Version",r.rxjsVersion],["Semantic family",s.familyId],["Strategy",s.strategyId],["Variant",s.localBehaviorVariant],["Parameterization",s.parameterization],["Reviewed scope",r.scope],["Validation status",r.validationStatus]]),"",
      ...(e.apiAliases?.length ? ["","**Exact historical API aliases:**",...e.apiAliases.map(a=>`- [\`${pipeableLabel(a)}\`](${a.implementation.url}) — same function reference as \`${name}\` in RxJS 7.8.2; canonical RKU \`${a.canonicalRkuId}\`. Deprecated API binding, not a second semantic behavior.`),""] : []),
      "**Canonical behavior:** "+s.behavioralDefinition,"","**Qualification:** "+v.qualification,"",
      "**Select when:** "+r.semanticDiscriminators.positiveSelectionRule,"","**Exclude when:** "+r.semanticDiscriminators.exclusionRule,"",
      ...(source ? sourceProfile(r, notes) : []),
      "## Completion profile","",
      notes.completion ?? (staticCombinator
        ? "An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent."
        : source ? "A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification." : "The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table."),"",
      table(completionFields.map(([key,label])=>[label,"`"+v.values[key]+"`"])),"",
      `[Reactive Completion Model](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.`,"",
      ...(v.values["temporal.behavior"] && v.values["temporal.behavior"]!=="not-classified" ? [
        "## Temporal behavior profile","",
        "Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.","",
        table([["Behavior","`"+v.values["temporal.behavior"]+"`"],["Pending delivery","`"+v.values["temporal.pendingPolicy"]+"`"],["Value sensitivity","`"+v.values["sensitivity.value"]+"`"],["Time sensitivity","`"+v.values["sensitivity.time"]+"`"],["Occurrence preservation","`"+v.values["preservation.occurrences"]+"`"], ...(v.values["time.measurementPolicy"] && !["not-classified","notApplicable"].includes(v.values["time.measurementPolicy"]) ? [["Measurement policy","`"+v.values["time.measurementPolicy"]+"`"]] : []), ...(v.values["scheduling.target"] && !["not-classified","notApplicable"].includes(v.values["scheduling.target"]) ? [["Scheduling target","`"+v.values["scheduling.target"]+"`"]] : [])]),"",
        "[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.",""
      ] : []),
      ...(v.values["recovery.trigger"] && v.values["recovery.trigger"]!=="not-classified" ? [
        "## Recovery and repetition profile","",
        "Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.","",
        table([["Trigger","`"+v.values["recovery.trigger"]+"`"],["Target","`"+v.values["recovery.target"]+"`"],["Permission","`"+v.values["recovery.permission"]+"`"],["Budget","`"+v.values["recovery.budget"]+"`"],["Value sensitivity","`"+v.values["sensitivity.value"]+"`"],["Time sensitivity","`"+v.values["sensitivity.time"]+"`"],["Occurrence preservation","`"+v.values["preservation.occurrences"]+"`"]]),"",
        source ? `[Static continuation and cancellation](${snapshot}/${e.report}).` :
        `[OP-16 recovery analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.`,""
      ] : []),
      ...(v.values["sharing.scope"] && !["notApplicable","not-classified"].includes(v.values["sharing.scope"]) ? [
        "## Sharing profile","",
        notes.sharing ?? (source
          ? "Each call to the bound function creates a new Observable. Subscriptions to that Observable share one execution and can replay its successful result. Calling the bound function again starts a separate lifetime, even with the same arguments."
          : "The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope."),"",
        table([["State lifetime","`"+v.values["lifetime.subscriptionScope"]+"`"],["Scope","`"+v.values["sharing.scope"]+"`"],["Connector","`"+v.values["sharing.connectorPolicy"]+"`"],["Activation","`"+v.values["sharing.activationPolicy"]+"`"],["Zero-consumer policy","`"+v.values["sharing.zeroConsumerPolicy"]+"`"],["Error reset","`"+v.values["sharing.errorResetPolicy"]+"`"],["Completion reset","`"+v.values["sharing.completionResetPolicy"]+"`"],["Replay policy","`"+v.values["sharing.replayPolicy"]+"`"]]),"",
        notes.release ?? (source ? "The first subscription that reaches the producer starts the operation. Disconnecting the last observer after activation does not abort the underlying work." :
        name === "refCount" ? `[Counted connection ownership](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/SRC-01.md#who-owns-the-connection)` :
        v.values["sharing.activationPolicy"]==="explicit-connect"?`[OP-20 explicit activation analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.`:`[OP-17 sharing analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-17.md) — defaults and qualified variants.`),""
      ] : []),
      ...(v.values["protocol.representationPolicy"] && !["notApplicable","not-classified"].includes(v.values["protocol.representationPolicy"]) ? [
        "## Notification representation profile","",
        table([["Representation","`"+v.values["protocol.representationPolicy"]+"`"],["Value sensitivity","`"+v.values["sensitivity.value"]+"`"],["Time sensitivity","`"+v.values["sensitivity.time"]+"`"],["Occurrence preservation","`"+v.values["preservation.occurrences"]+"`"]]),"",
        `[OP-17 notification analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-17.md) — protocol, data and terminal semantics.`,""
      ] : []),
      ...(v.values["projection.mode"] && !["notApplicable","not-classified"].includes(v.values["projection.mode"]) ? [
        "## Projection parameterization profile","",
        "The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.","",
        table([["Projection mode","`"+v.values["projection.mode"]+"`"],["Output role","`"+v.values["projection.outputRole"]+"`"],["Legacy result selector","`"+v.values["projection.legacyResultSelector"]+"`"]]),"",
        `[OP-18 specialization analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-18.md) — generalization, fixed projection and migration qualifications.`,""
      ] : []),
      ...(!source && v.values["coordination.apiParameterization"] && v.values["coordination.apiParameterization"]!=="not-classified" ? [
        "## Combination parameterization profile","",
        "The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.","",
        table([["Parameterization capability","`"+v.values["coordination.apiParameterization"]+"`"]]),"",
        `[OP-21 pipeable combination analysis](https://github.com/${manifest.repository}/blob/${manifest.commit}/docs/OP-21.md).`,""
      ] : []),
      "## Domain examples","","| Domain | Intention | Input | Expected output |","| --- | --- | --- | --- |",...examples,"",
      "## Related behavior", "",...(neighbors.length?neighbors:["No neighbor recorded in this snapshot."]),"",
      "## Provenance","",
      `- [Canonical RKU JSON](${sourceUrl}) — record \`${r.id}\`, schema ${r.schemaVersion}.`,
      `- [Semantic template](${r.template.url}) — template blob \`${r.template.blob}\`.`,
      `- [Pinned implementation](${e.implementation.url}) — implementation blob \`${e.implementation.blob}\`.`,
      ...(e.dependencies ?? []).map(d => `- [${d.path}](${d.url}) · \`${d.blob}\``),
      ...(["take","switchMap","sample","throttle","refCount","sequenceEqual"].includes(name) ? [`- [RxJS 7.8.2 characterization tests](https://github.com/${manifest.repository}/blob/${manifest.commit}/test/reactive.test.ts).`] : []),
      `- [Upstream test reference](${e.upstreamTestReference}).` + (notes.upstreamScope ? " " + notes.upstreamScope : ""),
      `- **Validation note:** ${e.validationNote}`,"",
      "[← Catalog](README.md) · [RKU project](../README.md)",""
    ].join("\n");
    index.push(`| [${cell(d.title)}](${route.file}) | \`${display}\`${(e.apiAliases??[]).map(a=>" / `"+pipeableLabel(a)+"` (alias)").join("")} | \`${r.id}\` | ${cell(r.validationStatus)} |`);
  }
  index.push("","[Project overview](../README.md)","");
  out["cards/README.md"]=index.join("\n");
  return out;
}

const root = fileURLToPath(new URL("../", import.meta.url));
const [sourceFile, flag, ...extra] = process.argv.slice(2);
if (!sourceFile || extra.length || (flag && flag !== "--check")) throw Error("Usage: node scripts/render.mjs /path/to/rkus.json [--check]");
const readJSON = path => JSON.parse(readFileSync(join(root, path), "utf8"));
const manifest = readJSON("data/source.json");
const facets = readJSON("data/behavior-facets.json");
const raw = readFileSync(resolve(sourceFile));
const actualBlob = createHash("sha1").update("blob " + raw.length + "\0").update(raw).digest("hex");
if (actualBlob !== manifest.blob) throw Error("Source JSON blob mismatch: expected " + manifest.blob + ", got " + actualBlob);
const files = renderCatalog(JSON.parse(raw.toString("utf8")), facets, manifest);
const dir = join(root, "cards");
mkdirSync(dir, { recursive: true });
const unexpected = readdirSync(dir).filter(name => name.endsWith(".md") && !Object.hasOwn(files, "cards/" + name));
if (unexpected.length) throw Error("Unexpected card files: " + unexpected.join(", "));
for (const [path, content] of Object.entries(files)) {
  const target = join(root, path);
  if (flag === "--check") {
    if (readFileSync(target, "utf8") !== content) throw Error("Stale card: " + path);
  } else writeFileSync(target, content, "utf8");
}
console.log((flag === "--check" ? "Checked " : "Rendered ") + manifest.recordCount + " RKU cards and index.");
