# Suppress unchanged emitted keys

**Reactive Knowledge Unit** · `operator.distinctUntilChanged`

> Emit the first value, then only values not suppressed by comparison with the last emitted key.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Deduplication |
| **Transformation** | Cardinality — retain first value and subsequent unsuppressed values; original value type is preserved. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — original values passing last-emitted-key comparison. |
| **Control** | Optional key selector T → K; optional comparator (previous emitted K, current K) → boolean. True suppresses; default strict equality. |
| **Time dependency** | Compare on each source next after first; no elapsed-duration dependence or introduced scheduling. |
| **Internal state** | Last emitted comparison key/reference and first-value flag; constant number of retained references. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation releases upstream and connection-local comparison state. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Evaluate key selector on every input. Emit the first without comparison; later true suppresses, false emits. Update last emitted key before downstream next.

**Decision:** Suppressed arrivals do not replace the comparison reference. A custom comparator can express directional behavior; not all comparisons are equivalence relations.

**Completion:** Normal source completion; no final flush.

**Failure:** Source, key selector or comparator failure propagates.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `distinctUntilChanged` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Deduplicate |
| **Variant** | Suppress unchanged emitted keys |
| **Parameterization** | Optional comparator defaults to strict equality (undefined/null runtime fallback); optional keySelector defaults to identity. Custom comparator true means suppress, not accept; it need not be an equivalence relation. |
| **Reviewed scope** | Default strict equality and identity key vector; custom comparator/key selector behavior qualified; ordinary callback evaluation and downstream reentrancy. |
| **Validation status** | reviewed |

**Canonical behavior:** Derive key for every source value, including the first. Emit first value without comparator. Later, call comparator(previous emitted key,current key); true suppresses, false emits. Update retained key and initialized flag before forwarding; suppressed arrivals do not replace the reference.

**Qualification:** Retains one last-emitted key/reference and first flag per connection; does not copy referenced objects. Default === differs from Set membership for NaN. Suppressed arrivals never replace comparison reference. Custom comparator can express directional policies, not only equality. Key selector runs on every next; comparator skipped for first. State updated before next. No implicit sharing/scheduling. Completion profile (0.8.0): Forward source completion without flushing the last emitted key or evaluating the comparator.

**Select when:** Emit the first value, then only values not suppressed by comparison with the last emitted key. Retains one last-emitted key/reference and first flag per connection; does not copy referenced objects. Default === differs from Set membership for NaN. Suppressed arrivals never replace comparison reference. Custom comparator can express directional policies, not only equality. Key selector runs on every next; comparator skipped for first. State updated before next. No implicit sharing/scheduling.

**Exclude when:** Must exclude all historical duplicates or specifically compare two sequences by position.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI | emit only when a value changes | Search text updates | Forward first query and changes relative to the last forwarded key. |

## Related behavior

- [distinct](distinct.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [distinctUntilKeyChanged](distinctUntilKeyChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [pairwise](pairwise.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [filter](filter.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.distinctUntilChanged`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) — implementation blob `5db2f9872b65903414993d15de11a1391fa9e2f5`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/distinctUntilChanged-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
