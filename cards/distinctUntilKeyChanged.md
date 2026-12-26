# Suppress unchanged property values

**Reactive Knowledge Unit** · `operator.distinctUntilKeyChanged`

> Forward the first object and later objects when comparison of a selected property does not suppress them.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Deduplication |
| **Transformation** | Cardinality — suppress values by selected property, preserving original whole values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values with accessible property and terminal signals. |
| **Output** | T* — first and subsequent unsuppressed whole values. |
| **Control** | Required property key; optional comparator (previous property, current property) → boolean. True suppresses; default strict equality. |
| **Time dependency** | Read properties when comparing later source values with the last emitted object; no scheduling introduced. |
| **Internal state** | Full last emitted value/reference and first-value flag; property is reread, not cached separately. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation releases upstream and connection-local reference. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Emit first without property comparison. For each later candidate, look up property on retained last emitted value and current value. True suppresses; false updates retained reference and forwards whole value.

**Decision:** A mutable prior object can change the comparison baseline; this differs from caching a primitive projected key at emission.

**Completion:** Normal source completion; no final flush.

**Failure:** Source, property access or comparator failure propagates.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `distinctUntilKeyChanged` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Deduplicate |
| **Variant** | Suppress unchanged property values |
| **Parameterization** | Required property key (keyof T); optional comparison of property values defaults to ===. Property lookup occurs at comparison time, not snapshot extraction. |
| **Reviewed scope** | Valid property lookup, default === in vector; custom property comparator and mutable reference behavior qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegate to last-emitted-value comparison. Store the full last emitted value. On each subsequent candidate, read property key from previous emitted object and current object, then compare. Comparator true suppresses; false emits. First value emits without property comparison. Original objects, not property values, flow downstream.

**Qualification:** Retains full last-emitted value by reference plus first flag; property read from both objects at comparison time. Not identical to distinctUntilChanged(undefined, x => x[key]) for mutable objects/getters, because the latter caches selected keys. No general deep equality. Comparator/property errors propagate. No scheduler or sharing introduced. Completion profile (0.8.0): Forward source completion without another property comparison or last-value emission.

**Select when:** Forward the first object and later objects when comparison of a selected property does not suppress them. Retains full last-emitted value by reference plus first flag; property read from both objects at comparison time. Not identical to distinctUntilChanged(undefined, x => x[key]) for mutable objects/getters, because the latter caches selected keys. No general deep equality. Comparator/property errors propagate. No scheduler or sharing introduced.

**Exclude when:** Need to snapshot the projected key at emission rather than reread a live object property, or require historical uniqueness.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | ignore repeated status properties | Product status objects | Emit whole objects when selected status changes relative to previous emitted object. |

## Related behavior

- [distinctUntilChanged](distinctUntilChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [distinct](distinct.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [pairwise](pairwise.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.distinctUntilKeyChanged`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts) — implementation blob `b7c45936e5d00d1d8680123389f3609ed4d5b206`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/distinctUntilKeyChanged-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
