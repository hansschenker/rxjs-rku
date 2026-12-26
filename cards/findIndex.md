# Find the position of the first match

**Reactive Knowledge Unit** · `operator.findIndex`

> Find the first matching position rather than its value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality and type — one ordinal index or absence sentinel. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | number? — zero-based index on first match; -1 on normal absence. |
| **Control** | Required predicate (value, index, source); optional predicate context. |
| **Time dependency** | Decision on first eligible next or normal completion. No scheduling introduced. |
| **Internal state** | Zero-based source index, incremented for every tested value. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Close upstream on first match; downstream cancellation emits no index or sentinel. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Evaluate the predicate for each arrival; emit the position of the first match. If no match before normal completion, emit -1.

**Decision:** First match proves success; completion proves absence. Positions count observed notifications in the connection, not elapsed time.

**Completion:** Complete immediately after index or absence sentinel.

**Failure:** Source/predicate failure propagates; no -1 on error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `findIndex` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Find the position of the first match |
| **Parameterization** | Required predicate, optional deprecated thisArg. Position is relative to this subscription's observed sequence, not an external array or wall-clock time. |
| **Reviewed scope** | Ordinary non-reentrant delivery; callable predicate and optional thisArg. |
| **Validation status** | reviewed |

**Canonical behavior:** Use the same createFind control algorithm as find. Count every source next from zero; predicate receives value, index and source. Emit the index of the first matching input and complete immediately. Normal completion without match emits -1 and completes. Source/predicate error propagates; cancellation produces no result.

**Qualification:** Use the same createFind control algorithm as find. Count every source next from zero; predicate receives value, index and source. Emit the index of the first matching input and complete immediately. Normal completion without match emits -1 and completes. Source/predicate error propagates; cancellation produces no result. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; callable predicate and optional thisArg. Completion profile (0.8.0): If still active, completion establishes no match; emit -1 and complete. A matching index is emitted earlier; no result on error/cancellation.

**Select when:** Find the zero-based index of the first matching value or emit -1 on normal completion without a match. Use the same createFind control algorithm as find. Count every source next from zero; predicate receives value, index and source. Emit the index of the first matching input and complete immediately. Normal completion without match emits -1 and completes. Source/predicate error propagates; cancellation produces no result. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; callable predicate and optional thisArg.

**Exclude when:** Need the matching value, lookup by supplied position, final match or all matching positions.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-required-result` |
| **Action** | `emit-minus-one-and-complete` |
| **Knowledge** | `absence-of-match` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inspection | find the position of the first match | Ordered inspection events | First matching zero-based position, or -1 if none before completion. |

## Related behavior

- [find](find.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [first](first.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [elementAt](elementAt.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.findIndex`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/findIndex.ts) — implementation blob `e1ef7574f2746f81b9cacc841236baed8809d58f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/findIndex-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test scenarios reviewed; scoped OP-05 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
