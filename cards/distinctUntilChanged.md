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

**Qualification:** Retains one last-emitted key/reference and first flag per connection; does not copy referenced objects. Default === differs from Set membership for NaN. Suppressed arrivals never replace comparison reference. Custom comparator can express directional policies, not only equality. Key selector runs on every next; comparator skipped for first. State updated before next. No implicit sharing/scheduling.

**Select when:** Emit the first value, then only values not suppressed by comparison with the last emitted key. Retains one last-emitted key/reference and first flag per connection; does not copy referenced objects. Default === differs from Set membership for NaN. Suppressed arrivals never replace comparison reference. Custom comparator can express directional policies, not only equality. Key selector runs on every next; comparator skipped for first. State updated before next. No implicit sharing/scheduling.

**Exclude when:** Must exclude all historical duplicates or specifically compare two sequences by position.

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

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/3f3090304eb626ef5cf37eee7e508e8ca1f09880/knowledge/rkus.json) — record `operator.distinctUntilChanged`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) — implementation blob `5db2f9872b65903414993d15de11a1391fa9e2f5`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/distinctUntilChanged-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. CI verification pending at authoring. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
