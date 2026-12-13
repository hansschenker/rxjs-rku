# Project a fixed nested property path

**Reactive Knowledge Unit** · `operator.pluck`

> Extract a specific field from every payload without filtering missing values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Projection |
| **Transformation** | Extract one property-path value per occurrence, possibly undefined. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — payloads and a nonempty sequence of property keys. |
| **Output** | R* — one resolved value or undefined per successful read; final null preserved. |
| **Control** | Fixed key path; traversal inspects source payload. |
| **Time dependency** | Immediate synchronous property access on each next; no introduced scheduling. |
| **Internal state** | Captured key path and unused delegated projection index; traversal locals per occurrence. |
| **Sharing** | None introduced. |
| **Cancellation** | Detach upstream; no pending projections. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Traverse each key using null-safe property access; emit the final value or undefined when traversal cannot continue.

**Decision:** Empty path is a construction error. Missing property emits undefined; final null is retained. Inherited property/getter semantics apply.

**Completion:** Propagate normal completion.

**Failure:** Source failure or throwing property accessor terminates output.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `pluck` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Project |
| **Variant** | projectPropertyPath |
| **Parameterization** | Nonempty list of keys (runtime string \| number \| symbol). Typed nested overloads and string rest overload; empty list fails before subscription. Deprecated; use map with optional chaining. |
| **Reviewed scope** | Fixed nonempty key sequence, ordinary JavaScript property access, including nullish paths, final null, symbols and thrown getters; no deep cloning or own-property restriction. |
| **Validation status** | reviewed |

**Canonical behavior:** At operator construction reject an empty property list synchronously with Error('list of properties cannot be empty.'). For each source next, map traverses the captured keys in sequence using optional property access current?.[key]. If a read yields undefined, return undefined immediately; if the last read yields null, preserve null; a nullish intermediate yields undefined on the following read. Numeric and symbol keys work at runtime; typed overloads constrain some key paths. Access follows ordinary JavaScript property semantics, including inherited properties and getters; getter/proxy errors terminate the stream rather than becoming undefined. Exactly one result per successful next, not filtering missing values. map's unused index is per subscription. Source terminals propagate; cancellation detaches source; no introduced sharing or scheduling. Fixed-path migration uses map(x => x?.a?.b), or a checked nonempty key-path traversal for dynamic paths; preserve null at final position.

**Qualification:** At operator construction reject an empty property list synchronously with Error('list of properties cannot be empty.'). For each source next, map traverses the captured keys in sequence using optional property access current?.[key]. If a read yields undefined, return undefined immediately; if the last read yields null, preserve null; a nullish intermediate yields undefined on the following read. Numeric and symbol keys work at runtime; typed overloads constrain some key paths. Access follows ordinary JavaScript property semantics, including inherited properties and getters; getter/proxy errors terminate the stream rather than becoming undefined. Exactly one result per successful next, not filtering missing values. map's unused index is per subscription. Source terminals propagate; cancellation detaches source; no introduced sharing or scheduling. Fixed-path migration uses map(x => x?.a?.b), or a checked nonempty key-path traversal for dynamic paths; preserve null at final position. Scope: Fixed nonempty key sequence, ordinary JavaScript property access, including nullish paths, final null, symbols and thrown getters; no deep cloning or own-property restriction.

**Select when:** Project each source value to the nested property at a fixed path, yielding undefined when traversal cannot continue. At operator construction reject an empty property list synchronously with Error('list of properties cannot be empty.'). For each source next, map traverses the captured keys in sequence using optional property access current?.[key]. If a read yields undefined, return undefined immediately; if the last read yields null, preserve null; a nullish intermediate yields undefined on the following read. Numeric and symbol keys work at runtime; typed overloads constrain some key paths. Access follows ordinary JavaScript property semantics, including inherited properties and getters; getter/proxy errors terminate the stream rather than becoming undefined. Exactly one result per successful next, not filtering missing values. map's unused index is per subscription. Source terminals propagate; cancellation detaches source; no introduced sharing or scheduling. Fixed-path migration uses map(x => x?.a?.b), or a checked nonempty key-path traversal for dynamic paths; preserve null at final position. Scope: Fixed nonempty key sequence, ordinary JavaScript property access, including nullish paths, final null, symbols and thrown getters; no deep cloning or own-property restriction.

**Exclude when:** Need a filter that drops missing properties, arbitrary computation, or validation that rejects all missing paths.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `property-path` |
| **Output role** | `ordinary-next-value` |
| **Legacy result selector** | `notApplicable` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| DOM events | Project each source value to the nested property at a fixed path, yielding undefined when traversal cannot continue. | Event or data object with optional nested target property | Emit one selected property per occurrence, including undefined if the path is missing. |

## Related behavior

- [map](map.md) — specializes. Same delegated strategy with restricted projection parameterization; not a simple alias.
- [mapTo](mapTo.md) — contrast projection or execution policy. Per-occurrence projection with different parameterization.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/knowledge/rkus.json) — record `operator.pluck`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) — implementation blob `b80da73b6bd0423593e9f6c56f94573680948f71`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/pluck-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 wrapper, delegate and upstream tests reviewed. API deprecated but available; JSDoc planned removal v8. Native OP-18 tests authored; CI status recorded separately.

[← Catalog](README.md) · [RKU project](../README.md)
