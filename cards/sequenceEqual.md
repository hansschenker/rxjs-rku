# Compare ordered sequences

**Reactive Knowledge Unit** · `operator.sequenceEqual`

> Determine whether two ordered sequences have equal values at corresponding positions and equal lengths.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Comparison |
| **Transformation** | Value, type and cardinality — two sequences become a single Boolean on a successful decision. |
| **Topology** | 2 → 1 external data-flow ports |
| **Input** | T* × T* — two ordered value sequences and their terminal signals. |
| **Output** | boolean? — at most one decision; exactly one on normal output completion within the reviewed non-reentrant scope. |
| **Control** | Second data workflow and optional equality comparator; strict equality default. Symmetric comparator for timing-independent comparison. |
| **Time dependency** | Compare corresponding positions as both values become available; true requires both normal completions; false may be earlier. No scheduling introduced. |
| **Internal state** | Two FIFO queues of unmatched values and two completion flags; potentially unbounded skew. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Decision completes output and releases active inputs; downstream cancellation closes both without a Boolean result. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect source then comparison input; queue unmatched arrivals, compare corresponding values in order. Emit false at detected pair mismatch, new excess against completed empty peer, or both completed with unmatched values. Emit true only when both complete and all matched.

**Decision:** Not set equality or timestamp matching. Existing excess may wait until another next or both complete; not guaranteed earliest theoretical decision. In RxJS 7.8.2 comparator receives arriving value first, buffered peer second.

**Completion:** Complete after emitting the decision. An undecided non-completing sequence may remain open indefinitely.

**Failure:** Input or comparator failure propagates, releasing active connections. Source subscribes first; synchronous source termination does not necessarily prevent comparison subscription side effects.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `sequenceEqual` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Compare |
| **Variant** | Compare ordered sequences |
| **Parameterization** | Required compareTo ObservableInput of T; optional comparator defaults to strict equality. Intended comparator symmetric. In 7.8.2 comparator receives newly arriving value first, buffered peer value second, so asymmetric comparators can depend on timing. |
| **Reviewed scope** | Ordinary non-reentrant event delivery, symmetric equality comparator (default ===); asymmetric comparator orientation and subscription ordering separately qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect source then compareTo. Buffer unmatched arrivals in two FIFO queues, compare corresponding values when both are available. False comparator result or a new value against completed peer with no unmatched values emits false and completes. On both normal completions, emit whether remaining unmatched queue is empty. Errors propagate; no Boolean on cancellation.

**Qualification:** Two data inputs, no scheduler/sharing. Two FIFO queues and completion flags; unbounded skew can retain unbounded values. True requires both normal completions with no unmatched values; false on mismatching pair, new next against completed empty peer, or both completions with unmatched values. If already buffered excess exists when peer completes, implementation can still wait for later next/second completion; do not promise earliest theoretically possible false. Comparator arguments are newly arriving then buffered peer, not fixed source/compareTo order. Source subscribes first; compareTo subscription is attempted even if source synchronously terminated, using closed child if output already closed. Error/cancellation tears down active connections, no equality result guaranteed. Symmetric comparator and non-reentrant notification scope.

**Select when:** Determine whether two ordered sequences have equal values at corresponding positions and equal lengths. Two data inputs, no scheduler/sharing. Two FIFO queues and completion flags; unbounded skew can retain unbounded values. True requires both normal completions with no unmatched values; false on mismatching pair, new next against completed empty peer, or both completions with unmatched values. If already buffered excess exists when peer completes, implementation can still wait for later next/second completion; do not promise earliest theoretically possible false. Comparator arguments are newly arriving then buffered peer, not fixed source/compareTo order. Source subscribes first; compareTo subscription is attempted even if source synchronously terminated, using closed child if output already closed. Error/cancellation tears down active connections, no equality result guaranteed. Symmetric comparator and non-reentrant notification scope.

**Exclude when:** Need unordered set equality, elementwise output, matching by timestamp, or a guaranteed answer from nonterminating sources.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Verification | compare expected and actual event traces | Two sequences of test events | Emit false at detected mismatch, true only after both finish with equal ordered values. |

## Related behavior

- [pairwise](pairwise.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [distinct](distinct.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [distinctUntilChanged](distinctUntilChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [reduce](reduce.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/92f9e9de717d053a8e126fbe17f474289ed2db77/knowledge/rkus.json) — record `operator.sequenceEqual`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) — implementation blob `a6f9bec30888629c805fe7b58b8be98a6007a6de`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/sequenceEqual-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. CI verification pending at authoring. Legacy profile missing in imported snapshot; no fabricated fingerprint.

[← Catalog](README.md) · [RKU project](../README.md)
