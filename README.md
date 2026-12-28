# RxJS RKU — Reactive Knowledge Units

> Describe the behavior independently of the technology that implements it.

A **Reactive Knowledge Unit (RKU)** is a structured description of a reactive behavior: what flows, what controls it, what is remembered, how the behavior reacts to events, and when execution ends. RxJS operators are concrete realizations of these behaviors, not their definitions.

This repository is the human-readable companion to [rxjs-rag/knowledge/rkus.json](https://github.com/hansschenker/rxjs-rag/blob/main/knowledge/rkus.json), the machine-readable semantic knowledge used by the [RxJS Construction Engine](https://github.com/hansschenker/rxjs-cse).

## Browse the behavior cards

[**Reactive Knowledge Unit catalog**](cards/README.md) — **143 canonical cards**.

- **Pipeable operators** — 110 behaviors cover 114 public names including four exact aliases. Of these, 113 passed behavioral verification within the reviewed scope. [sequenceEqual](cards/sequenceEqual.md) retains a known length discrepancy.
- **Sources and static APIs** — **33 of 33** planned names have cards and passed behavioral verification within their stated scope. These cover 22 creation functions, two Observable constants, seven functions that coordinate multiple inputs into one output, one split and one explicitly shared connection.

## Choosing a source

| Intention | Card | What a consumer sees |
| --- | --- | --- |
| Keep an array intact | [of](cards/source-of.md) | `of([1, 2])` emits one array. |
| Read the array | [from](cards/source-from.md) | `from([1, 2])` emits 1, then 2. |
| Acquire an input on each connection | [defer](cards/source-defer.md) | A factory can supply a fresh iterator each time. |
| Advance by a rule | [generate](cards/source-generate.md) | Start at 1, double while below 8, and receive 1, 2, 4. |
| Count upward | [range](cards/source-range.md) | `range(5, 3)` emits 5, 6, 7. |

Source IDs use `source.name` and filenames use `source-name.md` to distinguish static functions from pipeable operators with the same name. The constant IDs `source.EMPTY` and `source.NEVER` use `source-constant-empty.md` and `source-constant-never.md` to avoid case-only filename collisions. [SRC-01](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-01.md) documents the local strategies and graph evidence.

## SRC-02 — Event, Callback and Resource Adapters

Two displays need a sensor reading. Should each listen for future readings, share one measurement or open its own session?

| Intention | Card | What happens on connection |
| --- | --- | --- |
| Follow a live event target | [fromEvent](cards/source-fromEvent.md) | Each display adds its own listener. Disconnecting removes that listener. |
| Register through a custom sensor API | [fromEventPattern](cards/source-fromEventPattern.md) | Each connection registers a handler. On teardown the supplied remover receives that handler and its registration token. |
| Request one measurement | [bindCallback](cards/source-bindCallback.md) | The first subscriber starts the operation. Both displays can share the returned Observable and a late subscriber can receive the saved result. |
| Request one measurement with an error-first callback | [bindNodeCallback](cards/source-bindNodeCallback.md) | The same sharing rule applies. A first argument other than `null` or `undefined` signals an error. |
| Own a sensor session | [using](cards/source-using.md) | Each connection acquires a resource. After successful setup, completion, error or cancellation releases it. |

If both displays disconnect while a callback operation is running, the adapters stop delivery to them. The operation can still finish and supply the result to a later subscriber. Calling the bound function again creates a separate Observable for a fresh measurement.

**What if setup fails after the sensor opens?** In RxJS 7.8.2, if the second factory in `using(openSensor, setup)` throws, the observer receives the error but the sensor can remain open. With `using(openSensor, handle => defer(() => setup(handle)))`, [defer](cards/source-defer.md) turns that exception into a source error. The [resource lifetime tests](https://github.com/hansschenker/rxjs-rag/blob/main/test/using.test.ts) show the order of events. The sensor opens, setup fails, the observer receives the error and the sensor closes.

See [SRC-02](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-02.md) for the comparison and verification cases.

## SRC-03 — Time and Conditional Creation

Connect three counters at time 0 on the same virtual clock. All start counting at zero. What changes is when the first value arrives and whether another follows.

| Source | Time of value 0 | Time of value 1 | Time of value 2 |
| --- | ---: | ---: | ---: |
| [interval(3)](cards/source-interval.md) | 3 | 6 | 9 |
| [timer(1, 3)](cards/source-timer.md) | 1 | 4 | 7 |
| [timer(3)](cards/source-timer.md) | 3, then complete | — | — |

Each connection owns its counter. Closing it cancels pending ticks silently. A second connection starts a fresh count. Both functions use `asyncScheduler` by default. With `queueScheduler`, a zero delay can run synchronously.

- **Follow the display.** [animationFrames](cards/source-animationFrames.md) emits `{ timestamp, elapsed }` on each browser animation frame. Each connection measures elapsed time from its own start. A custom timestamp provider changes the time readings while the browser still controls frame requests.
- **Schedule an existing input.** [scheduled](cards/source-scheduled.md) schedules work according to the input type. For an array it schedules successive reads. For an Observable it schedules subscription and delivery. Closing stops delivery but cannot abort work already running in a Promise.
- **Choose one branch.** [iif](cards/source-iif.md) checks the condition once per connection and follows only the selected input. Later changes leave the active branch in place. Wrap each branch factory in [defer](cards/source-defer.md) when constructing the unselected input would start work.

See [SRC-03](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-03.md) for timing traces, cancellation tests and the limits of each scheduler and input.

## SRC-04 — Static Coordination

A panel opens at time 0. Two live sensors send readings without replay. The first sends A at 1 and B at 3, then completes at 5. The second sends X at 2 and Y at 6, then completes at 7. Which readings should the panel show?

| Static function from `rxjs` | Decision | Values and arrival times | Completes at |
| --- | --- | --- | ---: |
| [combineLatest](cards/source-combineLatest.md) | Refresh the display whenever either reading changes after both arrive | [A, X] at 2, [B, X] at 3, [B, Y] at 6 | 7 |
| [forkJoin](cards/source-forkJoin.md) | Report each sensor’s final reading once both finish | [B, Y] at 7 | 7 |
| [zip](cards/source-zip.md) | Pair readings by position | [A, X] at 2, [B, Y] at 6 | 6 |
| [merge](cards/source-merge.md) | Show each reading as it arrives | A at 1, X at 2, B at 3, Y at 6 | 7 |
| [concat](cards/source-concat.md) | Finish the first sensor before connecting to the second | A at 1, B at 3, Y at 6 | 7 |

**Why does `zip` finish at 6?** It can still pair B after the first sensor completes. Once Y consumes B, no further pair is possible. **Why does `concat` miss X?** It connects to the second sensor at 5, after X has passed. Closing the panel silently releases active connections. With `concat`, closing before 5 also prevents the second connection. Each subscriber owns its coordination state.

The five static functions take all inputs as arguments. A pipeable operator receives its first input from the pipeline. Compare the separate declarations [`rxjs/operators:combineLatest`](cards/combineLatest.md), [`rxjs/operators:zip`](cards/zip.md), [`rxjs/operators:merge`](cards/merge.md) and [`rxjs/operators:concat`](cards/concat.md). There is no `rxjs/operators:forkJoin` export in 7.8.2.

See [SRC-04](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-04.md) for input shapes, empty sequences, concurrency limits and teardown tests.

## SRC-05 — Static Routing, Connection and Error

**How can two displays read the same four measurements from one sensor run?** One display needs even values and the other needs odd values. [partition](cards/source-partition.md) gives each display its own filter. Subscribe both filters directly to an on-demand sensor and it runs twice.

[connectable](cards/source-connectable.md) lets both displays get ready before the sensor starts. With both subscriptions in place, a single `connect()` sends 1, 2, 3 and 4 through both filters. The even display receives 2 and 4. The odd display receives 1 and 3. Both complete.

```ts
import { connectable, defer, partition } from 'rxjs'

let starts = 0
const sensor$ = connectable(defer(() => {
  starts++
  return [1, 2, 3, 4]
}))
const [even$, odd$] = partition(sensor$, n => n % 2 === 0)

even$.subscribe(n => console.log('even', n))
odd$.subscribe(n => console.log('odd', n))
// starts === 0
sensor$.connect()
// starts === 1
```

The array runs synchronously. A display that subscribes after `connect()` returns has missed the whole run. The default connector has no replay. For a continuous sensor, keep the subscription returned by `connect()` and unsubscribe it to stop the sensor. Closing both displays alone leaves the sensor running.

**What should happen if a sensor fails?**

| Intention | Example from `rxjs` | Observable behavior |
| --- | --- | --- |
| Follow the first sensor to respond | [race](cards/source-race.md) — `race(a$, b$)` | If B sends a reading first, A is disconnected before that reading reaches the display. If either sensor completes or errors before any reading, the result ends immediately with that signal. |
| Represent a failed reading | [throwError](cards/source-throwError.md) — `throwError(() => new Error('offline'))` | Each subscription creates a fresh error and delivers it immediately, without a reading or completion. |
| Read sensors in order even after a failure | [onErrorResumeNext](cards/source-onErrorResumeNext.md) — `onErrorResumeNext(a$, b$)` | A sends 1 and fails. B then sends 2 and fails. The display sees 1, 2 and completion. Normal completion of A also starts B. |

In RxJS 7.8.2, `onErrorResumeNext` advances during teardown. Cancelling stops delivery, yet a later sensor’s setup can still run with an already closed subscriber. See the [cancellation tests](https://github.com/hansschenker/rxjs-rag/blob/main/test/static-errors.test.ts).

**Check the import path.** The examples use root exports from `rxjs`. The pipeable [`rxjs/operators:race`](cards/race.md) and [`rxjs/operators:partition`](cards/partition.md) receive the source from a pipeline. [`rxjs/operators:onErrorResumeNext`](cards/onErrorResumeNextWith.md) is an exact alias of `onErrorResumeNextWith`. The static `rxjs:onErrorResumeNext` takes the whole input list.

See [SRC-05](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-05.md), the [single sensor run](https://github.com/hansschenker/rxjs-rag/blob/main/test/connectable.test.ts) and the [timed routing tests](https://github.com/hansschenker/rxjs-rag/blob/main/test/static-routing.test.ts).

## SRC-06 — External Sources and Legacy Empty/Never Functions

Two displays request the latest sensor reading. The server replies **503 Service Unavailable**. Does the workflow receive a value or an error?

| Request | What reaches the display? | What can closing the subscription stop? |
| --- | --- | --- |
| [ajax](cards/source-ajax.md) from `rxjs/ajax` | A 503 load signals an `AjaxError`. A successful load sends one `AjaxResponse` and completes. Optional progress reports can arrive first. | An unfinished request. Closing on the first progress report can abort the download. |
| [fromFetch](cards/source-fromFetch.md) from `rxjs/fetch` | By default a 503 delivers a `Response` with `ok` set to false and then completes. The display can inspect the status before deciding what to do. | A pending request. With `{ selector: response => response.json() }`, cancellation can also abort the body read while it is underway. |

Both descriptions start a fresh request for each subscriber. With the default `fromFetch`, the response can arrive as soon as the headers are available. Reading its body in a later step puts that read outside the original subscription’s control.

**What if both displays need live updates?** Give them the same [webSocket](cards/source-webSocket.md) instance from `rxjs/webSocket`. In the [timed experiment](https://github.com/hansschenker/rxjs-rag/blob/main/test/web-socket.test.ts), display A joins at frame 0 and B at 3. The peer sends `a` at 2, `b` at 4 and `c` at 6. A leaves at 5 and B at 7. A sees `a` and `b`. B sees `b` and `c`. The last departure requests closure of the socket. The application can send commands through the same instance. Commands sent before opening wait in a queue, and only incoming messages reach the displays.

**Can silence change which step runs next?** Suppose a panel reads a saved value, tries an optional step and then should show “ready”. [concat](cards/source-concat.md) starts each step when the previous one completes.

| Optional step from `rxjs` | What happens after the saved value? |
| --- | --- |
| [empty()](cards/source-empty.md) | The step completes immediately without a value. “ready” appears in the same synchronous run. A supplied scheduler can defer completion. |
| [never()](cards/source-never.md) | The step remains open and silent. “ready” never starts. Closing the panel cancels the wait silently. |

```ts
import { concat, empty, never, of, type Observable } from 'rxjs'

const panel = (step: Observable<never>) => concat(of('saved'), step, of('ready'))
panel(empty()).subscribe(console.log)
const waiting = panel(never()).subscribe(console.log)
waiting.unsubscribe()
```

Both functions are deprecated in RxJS 7.8.2. Prefer `EMPTY` and `NEVER` for these two cases, or `scheduled([], scheduler)` for scheduled completion. The constants have separate entries in SRC-07 below.

See the [SRC-06 verification report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-06.md) and the experiments on [download progress](https://github.com/hansschenker/rxjs-rag/blob/main/test/ajax.test.ts), [response lifetime](https://github.com/hansschenker/rxjs-rag/blob/main/test/from-fetch.test.ts) and [silent sources](https://github.com/hansschenker/rxjs-rag/blob/main/test/silent-sources.test.ts).

## SRC-07 — Compatibility and Source Constants

The final source batch separates what a description captures from what a subscriber receives.

| Source | What happens at construction? | What happens on connection? |
| --- | --- | --- |
| [pairs](cards/source-pairs.md) | Capture own enumerable string-keyed entries once. | Send the captured tuples in order, then complete. |
| [EMPTY](cards/source-constant-empty.md) | Reuse an Observable constant. | Send no values and immediately complete. |
| [NEVER](cards/source-constant-never.md) | Reuse an Observable constant. | Send no values and stay open until cancelled. |

```ts
import { concat, defer, EMPTY, from, NEVER, of, pairs } from 'rxjs'

const labels = { a: 1, b: 2 }
const snapshot$ = pairs(labels)
const latest$ = defer(() => from(Object.entries(labels)))
labels.a = 9

snapshot$.subscribe(console.log) // ['a', 1], ['b', 2]
latest$.subscribe(console.log)   // ['a', 9], ['b', 2]

concat(EMPTY, of('ready')).subscribe(console.log) // ready
const waiting = concat(NEVER, of('ready')).subscribe(console.log) // no values
waiting.unsubscribe()
```

Use `from(Object.entries(labels))` instead of the deprecated `pairs` for the same eager snapshot, or use `defer` to take a fresh snapshot per connection. For scheduled delivery prefer `scheduled(Object.entries(labels), scheduler)`. Property reads can throw before the source is returned, and object payloads are not deep-copied.

**Essential Statement:** The number of delivered values does not determine the lifetime of a reactive computation. A completion signal releases the next step; silence alone does not.

`empty()` returns `EMPTY` and `never()` returns `NEVER`, but the constants are not callable or exact function aliases. Reusing the same object does not share subscription lifetimes. Prefer the non-deprecated constants when no scheduler is needed.

See the [SRC-07 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-07.md) and [executable experiments](https://github.com/hansschenker/rxjs-rag/blob/main/test/compatibility-sources.test.ts). Both planned OP and SRC tracks are complete: 147 reviewed names, 143 canonical binding-scope cards, four exact aliases, and 146 names with scoped behavioral verification. The known sequenceEqual discrepancy remains open.

## Ownership and synchronous delivery

Two [refCount](cards/refCount.md) outputs over the same connectable share its count. Two separate [share](cards/share.md) compositions over a cold source own independent connections. See also the synchronous cases for [switchMap](cards/switchMap.md), [take](cards/take.md), [throttle](cards/throttle.md) and [sample](cards/sample.md).

## Reading the cards

Each card begins with a technology-neutral behavioral contract. The RxJS 7.8.2 binding, reviewed scope, limitations, semantic identity, examples and provenance are shown separately. The notation T* means zero or more values; R? means zero or one result; ! means exactly one under the stated successful termination conditions. These cardinalities do not independently promise completion.

## VitePress documentation site

The documentation site renders the existing `cards/*.md` and catalog into generated website pages. Navigation is grouped by behavioral family from `data/behavior-facets.json`; VitePress provides local full-text search, responsive navigation, previous/next links and a page outline. No new copy of the semantic descriptions is maintained.

### Local development

Requires Node.js 20 or newer.

```sh
npm install
npm run docs:test
npm run dev
```

Open the URL printed by VitePress (normally `http://localhost:5173/rxjs-rku/`). To build and preview:

```sh
npm run build
npm run preview
```

The site uses VitePress 1.6.4 with its compatible Vite 5.4 dependency range. Generated pages and navigation are excluded from Git. Each dev/build invocation prepares the site from the current cards; restart the dev command after adding or changing canonical cards/facets. The catalog consistency check in the synchronization rule below remains separate and authoritative.

### GitHub Pages

Intended website: https://hansschenker.github.io/rxjs-rku/

In repository Settings → Pages → Build and deployment → Source, select **GitHub Actions**. The [Pages workflow](https://github.com/hansschenker/rxjs-rku/actions/workflows/pages.yml) validates and builds on each push to main, and deploys after a successful build. It also validates pull requests and supports manual runs. The website is only live after a successful deployment. Build output: `site/.vitepress/dist`.

## Card contract

Every RKU begins with exactly ten fields, in the following order:

| Dimension | Question |
| --- | --- |
| Primary family | To which behavioral family does it belong? |
| Transformation | What changes in value, shape, type or cardinality? |
| Topology | How are its external data-flow ports connected? |
| Input | What enters? |
| Output | What leaves? |
| Control | What governs its behavior? |
| Time dependency | Which events, durations or time providers does it depend on? Does it introduce scheduling? |
| Internal state | What must it remember? |
| Sharing | Is execution independent or shared? |
| Cancellation | What happens when a connection is closed or superseded? |

Primary family is a human-readable behavioral label; the canonical family and strategy IDs remain in the implementation binding. Transformation can be None (pass-through). Topology is read from the canonical record; control inputs, functions and configuration are identified separately when applicable. Time dependency combines trigger and scheduling information; no introduced scheduling does not mean the behavior has no temporal dependencies.

The title and intention introduce the ten-field card; detailed behavior, decision, completion, failure, implementation binding, evidence and examples remain separate sections. The compact card is not a substitute for the full semantic contract. From registry 0.8.0, a separate **Completion profile** presents the four canonical completion dimensions (Origin, Condition, Action, Knowledge) directly from the RKU semantic vector. It does not change the established ten-field technology-neutral table. See the [Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/main/docs/reactive-completion-model.md).

Control is deliberately distinct from input: a predicate, projection, configuration value or separate control signal governs the handling of the data. No extra data-flow port is implied by a function parameter.

### Temporal behavior profile

The ten OP-13/14 temporal gating/shifting cards include a separate scoped profile of behavior, pending delivery, value/time sensitivity and occurrence preservation, taken from canonical registry 0.16.0. The established ten-field card and completion profile are unchanged. Registry 0.17.0 also classifies the five OP-15 profiles (measurement, notification/connection scheduling and race); measurement policy and scheduling target are shown when applicable. The remaining earlier RKUs are not yet classified on the scoped temporal axes. See [OP-14](https://github.com/hansschenker/rxjs-rag/blob/d3ff1de38bd66cc0b19d9e16312c4a060f2725f2/docs/OP-14.md) and [RSM](https://github.com/hansschenker/rxjs-rsm).

## One knowledge unit, two representations

```mermaid
flowchart TD
  T["Operator Semantic Template (rxjs-ops)"] --> J["Canonical RKU JSON (rxjs-rag)"]
  J --> M["Machine-readable retrieval and reasoning"]
  J --> P["Reviewed neutral presentation facets"]
  P --> H["Human-readable RKU cards (rxjs-rku)"]
  M --> C["Construction Engine"]
  H --> U["Learning and semantic review"]
```

The current machine record is RxJS-version-specific. Its technology-neutral description is a semantic projection, **not** a claim that another implementation has identical scheduling, error or cancellation semantics. Neutral facets in `data/behavior-facets.json` supplement the existing schema; they are reviewed against the canonical record, not a second authoritative specification. The underlying seven-perspective RKU schema is unchanged.

## Synchronization rule for each operator session

1. Review the pinned implementation and evidence using the [Operator Semantic Template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md).
2. Update the canonical [RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/main/knowledge/rkus.json) and record validation status.
3. In this repository, review the neutral facets for every new or changed canonical RKU. Update the [source manifest](data/source.json) with the exact source commit and blob SHA.
4. Render and check the catalog using the matching source JSON; commit the cards, facets and manifest together. Link the card from the operator session report. A verified alias references the canonical card rather than duplicating it.
5. Report both commits, coverage and any verification limitations. If either side cannot be updated, report the mismatch instead of claiming synchronization.

```sh
# Export the exact source JSON named in data/source.json from a local rxjs-rag checkout.
node scripts/render.mjs /path/to/rkus.json
node scripts/render.mjs /path/to/rkus.json --check
```

The renderer is dependency-free (Node.js). It checks one-to-one coverage, required facets and source provenance. Synchronization is an explicit session step, not an unattended background service. Runtime verification of behavior remains the responsibility of the source project.

## Related projects

- [rxjs-rag](https://github.com/hansschenker/rxjs-rag) — machine-readable semantic retrieval.
- [rxjs-ops](https://github.com/hansschenker/rxjs-ops) — Operator Semantic Template.
- [rxjs-vocabulary](https://github.com/hansschenker/rxjs-vocabulary) — topology, family, strategy and parameterization.
- [rxjs-semantic-topology](https://github.com/hansschenker/rxjs-semantic-topology) — semantic relationships.
- [rob-sn](https://github.com/hansschenker/rob-sn) — succinct state-transition and action-policy notation.
- [rxjs-cse](https://github.com/hansschenker/rxjs-cse) · [rxjs-cse-plan](https://github.com/hansschenker/rxjs-cse-plan) — reactive workflow construction.

## Contributors

Hans Schenker — project direction, reactive semantics and collaborative design.  
ChatGPT (OpenAI GPT-6.2) — co-author, semantic card design, documentation and tooling.

### Systematic semantic names

The reviewed Batch family uses `batchSignal`, `batchCount`, `batchTime`, `batchToggle`, `batchWhen` as semantic variants. The actual RxJS bindings remain `buffer`, `bufferCount`, `bufferTime`, `bufferToggle`, `bufferWhen`. See the [OP-11 semantic naming matrix](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-11.md#systematic-semantic-naming--batch-and-chunk). The reviewed Chunk family uses `chunkSignal`, `chunkCount`, `chunkTime`, `chunkToggle`, `chunkWhen` with RxJS bindings `window`, `windowCount`, `windowTime`, `windowToggle`, `windowWhen`. See [OP-12 shared boundary semantics](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-12.md).

## OP-15 — Timing, scheduling and first notification

Five new cards: [timeInterval](cards/timeInterval.md), [timestamp](cards/timestamp.md), [observeOn](cards/observeOn.md), [subscribeOn](cards/subscribeOn.md), [raceWith](cards/raceWith.md). All 81 cards are regenerated from the exact [canonical snapshot](https://github.com/hansschenker/rxjs-rag/blob/5dd38cf58d0e8c678691a51a2ce57a3bd43ee2e8/knowledge/rkus.json). Native CI status is recorded separately in the [OP-15 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-15.md).

## OP-16 — Recovery and repetition

Five new cards: [catchError](cards/catchError.md), [retry](cards/retry.md), [repeat](cards/repeat.md), [onErrorResumeNextWith](cards/onErrorResumeNextWith.md), [retryWhen](cards/retryWhen.md). Registry 0.18.0 includes a separate recovery profile for trigger, target, permission and budget. All 86 cards are rendered from [the exact canonical snapshot](https://github.com/hansschenker/rxjs-rag/blob/a5b041a81f44b7fc632ec0a86329badb16f1ca78/knowledge/rkus.json). See [OP-16 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-16.md); native verification is separate.

## OP-17 — Sharing and Notification Protocol

Five new cards: [share](cards/share.md), [shareReplay](cards/shareReplay.md), [connect](cards/connect.md), [materialize](cards/materialize.md), [dematerialize](cards/dematerialize.md). Registry 0.19.0 adds separate sharing and notification representation profiles. All 91 cards are rendered from [the exact canonical snapshot](https://github.com/hansschenker/rxjs-rag/blob/a8f060d5f2f2379afd2455623f87f93f06faf635/knowledge/rkus.json). See [OP-17 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-17.md); native verification is separate.

## OP-18 — Specialized projection and higher-order mapping

Five new cards: [mapTo](cards/mapTo.md), [pluck](cards/pluck.md), [concatMapTo](cards/concatMapTo.md), [mergeMapTo](cards/mergeMapTo.md), [switchMapTo](cards/switchMapTo.md). The four general parent cards now contain reciprocal specialization links and the new projection parameterization profile. All 96 cards are rendered from [the exact canonical snapshot](https://github.com/hansschenker/rxjs-rag/blob/8b9db015d2276b208d4131001dfb41b687cee0c2/knowledge/rkus.json). See [OP-18 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-18.md); deprecated APIs remain valid in pinned 7.8.2.

## OP-19 — Exact API aliases, repetition and timeout

New canonical cards: [repeatWhen](cards/repeatWhen.md) and [timeoutWith](cards/timeoutWith.md). Historical API aliases [combineAll → combineLatestAll](cards/combineLatestAll.md), [exhaust → exhaustAll](cards/exhaustAll.md), and [flatMap → mergeMap](cards/mergeMap.md) now appear on their canonical cards and in the catalog. Three aliases contribute to public-name coverage, not the number of distinct RKUs. All 98 cards pin [registry 0.21.0](https://github.com/hansschenker/rxjs-rag/blob/dedf67d8b571dc9ca16c94e32538bafb46ec390a/knowledge/rkus.json). See [OP-19 report](https://github.com/hansschenker/rxjs-rag/blob/main/docs/OP-19.md). Native verification is tracked separately.

## OP-20 — Explicit Activation and Multicasting

Five new cards: [multicast](cards/multicast.md), [publish](cards/publish.md), [publishBehavior](cards/publishBehavior.md), [publishLast](cards/publishLast.md), [publishReplay](cards/publishReplay.md). Explicit upstream activation, observation lifetime, connector retention and reset are distinct. Official API deprecation is metadata, not semantic exclusion in RxJS 7.8.2. All 103 cards pin [registry 0.22.0](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/knowledge/rkus.json). [OP-20 report](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/OP-20.md). [Native CI](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) and [catalog CI](https://github.com/hansschenker/rxjs-rku/actions/runs/49116322818) passed; the exact committed renderer reproduced the identical tree for all 103 cards and index. Pages deployment not verified.

## OP-21 — Pipeable Combination Operators

OP-21 covered five pipeable bindings from `rxjs/operators` — [combineLatest](cards/combineLatest.md), [concat](cards/concat.md), [merge](cards/merge.md), [race](cards/race.md) and [zip](cards/zip.md). Their defaults match the corresponding `With` forms. Optional parameters are classified separately. The root static functions have separate cards in [SRC-04](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-04.md) and [SRC-05](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-05.md). All 108 cards pin [registry 0.23.0](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/knowledge/rkus.json). [OP-21 report](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/OP-21.md). Deterministic rendering and catalog build passed. [Native CI](https://github.com/hansschenker/rxjs-rag/actions/runs/49117049029) passed 24/24 retrieval suites, 261/261 native RxJS tests (13 new OP-21 tests), and source TypeScript check. The zip auxiliary-array mismatch, race list normalization, scheduler admission, capacity and cancellation characterizations passed. [108 synchronized cards](https://github.com/hansschenker/rxjs-rku/commit/f8652a2291bce20e2d6abe54f79bc50f452e8694) pin [canonical commit](https://github.com/hansschenker/rxjs-rag/commit/aee5517a7901b081aa0d4d7166a6558057cb4119), JSON blob 25c393c26e59b1fe6ac8139fc36da9e56f301149. The exact committed renderer independently regenerated 108 cards and catalog index; the resulting Git tree equals 71c02f05349bad2a907aa396ccd29c1d14c5e56f. [Catalog navigation, production build and artifact upload](https://github.com/hansschenker/rxjs-rku/actions/runs/49117124719) passed. Pages deployment failed at Configure Pages; the existing site configuration blocker remains. Prior sequenceEqual and timeout diagnostic limitations retained.

## OP-22 — Final pipeable coverage

OP-22 added [refCount](cards/refCount.md) and [`rxjs/operators:partition`](cards/partition.md). [`rxjs/operators:onErrorResumeNext`](cards/onErrorResumeNextWith.md) is an exact alias of `onErrorResumeNextWith`. The root functions [`rxjs:partition`](cards/source-partition.md) and [`rxjs:onErrorResumeNext`](cards/source-onErrorResumeNext.md) have their own SRC-05 cards. [scan](cards/scan.md) and [reduce](cards/reduce.md) re-reviewed against their common fold implementation. All 110 cards pin [registry 0.24.0](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json); [OP-22 report](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/OP-22.md). Canonical source review and native verification complete; site build passed; Pages deployment blocked. The synchronous refCount activation caveat is explicit in its card.

**OP-22 final verification (2026-12-13):** [Initial native CI](https://github.com/hansschenker/rxjs-rag/actions/runs/49118586540) exposed the synchronous refCount initial-activation caveat (upstream [1,2,3], downstream [1]); revised characterization preserves it. [Final native CI](https://github.com/hansschenker/rxjs-rag/actions/runs/49118689556) passed 25/25 retrieval suites, 272/272 runtime tests (11 new OP-22 cases), and source TypeScript check. [110 synchronized cards](https://github.com/hansschenker/rxjs-rku/commit/e998c12ca5f7bafef48c781ce0dc7b1e867e5382) pin [canonical commit](https://github.com/hansschenker/rxjs-rag/commit/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd), JSON blob ebc9fcab05a8363115a23a9aec3dfff51e5e79c8. Exact committed renderer independently regenerated 110 cards and catalog index; Git tree b871c3a0c1e7df258db07116e4954ae24b34283c matched. [Catalog navigation, production build and artifact upload](https://github.com/hansschenker/rxjs-rku/actions/runs/49118749962) passed; Pages Configure Pages failed and deploy skipped. 114/114 reviewed names, 110 canonical RKUs, four aliases, 113 verified names under scoped rule (sequenceEqual characterization excluded), 0 remaining. This completed the pipeable operator track. SRC-01 through SRC-06 now cover the first 30 source and static APIs. Prior timeout diagnostic and qualified implementation limitations retained.
