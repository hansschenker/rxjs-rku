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
| **Output** | boolean? — one decision on normal output completion in ordinary delivery. Known RxJS 7.8.2 unequal-length false positive under particular completion order. |
| **Control** | Second data workflow and optional equality comparator; strict equality default. Symmetric comparator for timing-independent comparison. |
| **Time dependency** | Compare positional pairs when both values are available; mismatch may decide early; true requires both normal completions but is not guaranteed correct in 7.8.2. No scheduling introduced. |
| **Internal state** | Two FIFO queues of unmatched values and two completion flags; potentially unbounded skew. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Decision completes output and releases active inputs; downstream cancellation closes both without a Boolean result. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect source then comparison input; queue unmatched arrivals and compare corresponding values. Emit false on mismatch or new excess against completed empty peer. At second normal completion, test only the earlier-completing input's queue, not both. This implementation can emit true for unequal lengths.

**Decision:** Intended ordered equality requires equal lengths and matching pairs. Known 7.8.2 discrepancy: if the longer input buffers unmatched excess before the shorter input completes and then completes last, the result can incorrectly be true. Initial CI reproduced this. Comparator receives arriving value first, buffered peer second, so an asymmetric comparator can also depend on arrival order. Do not use as a general equality oracle without independent length verification or validated scope.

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
| **Reviewed scope** | Ordinary non-reentrant event delivery; default strict equality or symmetric comparator. Known unequal-length false positive in RxJS 7.8.2; asymmetric comparator and subscription ordering qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect source then compareTo; buffer unmatched arrivals, compare corresponding positions as pairs become available. Mismatching pair or a new value against completed peer with empty buffer emits false and completes. At the second normal completion the implementation emits whether the other (first-completing) input's queue is empty; it does not test the last-completing input's queue. Known RxJS 7.8.2 discrepancy: when both inputs complete, the handler tests only the other side's buffer. If the last-completing side has already buffered unmatched excess and the first-completing side's buffer is empty, output is true despite unequal lengths. CI reproduced this with source -a-b-c----| and compareTo -----a-|. This is not correct ordered-sequence equality. Errors propagate; no Boolean on cancellation.

**Qualification:** Two data inputs, no introduced scheduling/sharing. Two FIFO queues and completion flags; unbounded skew can retain unbounded values. Pair mismatch or a new value against a completed peer with an empty queue yields false. Both normal completions trigger the final decision, but only the earlier-completing peer's buffer is tested. Known RxJS 7.8.2 discrepancy: when both inputs complete, the handler tests only the other side's buffer. If the last-completing side has already buffered unmatched excess and the first-completing side's buffer is empty, output is true despite unequal lengths. CI reproduced this with source -a-b-c----| and compareTo -----a-|. This is not correct ordered-sequence equality. A pending non-completing input may never yield a result. Comparator receives arriving value first, buffered peer second, so asymmetry can make results timing-dependent. Source subscribes before compareTo; a closed child subscription may still be attempted after synchronous termination. Input/comparator errors propagate; downstream cancellation produces no Boolean. Ordinary non-reentrant scope. Completion profile (0.8.0): Each input completion marks that input closed. A subsequent next against an already completed peer with empty queue can establish false. At second completion 7.8.2 checks only the first-completing peer's queue; unequal lengths can incorrectly produce true. Completion is relevant evidence, not proof of equality; preserve comparison.lengthAgreement=known-false-positive.

**Select when:** Candidate for ordered-sequence comparison only within a validated scope that rules out the known length discrepancy (or with independent length verification). Two data inputs, no introduced scheduling/sharing. Two FIFO queues and completion flags; unbounded skew can retain unbounded values. Pair mismatch or a new value against a completed peer with an empty queue yields false. Both normal completions trigger the final decision, but only the earlier-completing peer's buffer is tested. Known RxJS 7.8.2 discrepancy: when both inputs complete, the handler tests only the other side's buffer. If the last-completing side has already buffered unmatched excess and the first-completing side's buffer is empty, output is true despite unequal lengths. CI reproduced this with source -a-b-c----| and compareTo -----a-|. This is not correct ordered-sequence equality. A pending non-completing input may never yield a result. Comparator receives arriving value first, buffered peer second, so asymmetry can make results timing-dependent. Source subscribes before compareTo; a closed child subscription may still be attempted after synchronous termination. Input/comparator errors propagate; downstream cancellation produces no Boolean. Ordinary non-reentrant scope.

**Exclude when:** Need unordered set equality, elementwise output, matching by timestamp, or a guaranteed answer from nonterminating sources. Also exclude this binding alone when correct length-sensitive equality across arbitrary relative completion orders is required.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `input-completion-and-peer-state` |
| **Action** | `mark-completed-and-evaluate-when-both-complete` |
| **Knowledge** | `sequence-comparison-evidence` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Verification | compare expected and actual event traces | Two sequences of test events | Intended: false on unequal ordered values/lengths, true on equality. Actual 7.8.2 can return true for unequal lengths under skew; do not use this binding alone as a verification oracle. |

## Related behavior

- [pairwise](pairwise.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [distinct](distinct.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [distinctUntilChanged](distinctUntilChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [reduce](reduce.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.sequenceEqual`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) — implementation blob `a6f9bec30888629c805fe7b58b8be98a6007a6de`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/sequenceEqual-spec.ts).
- **Validation note:** Pinned source and upstream tests reviewed; missing legacy profile explicit. Initial OP-04 CI reproduced a mismatch against the intended equality contract: https://github.com/hansschenker/rxjs-rag/actions/runs/48934773185. Characterization test preserves the observed false positive rather than claiming intended correctness. A synchronous source error can still be followed by setup and teardown of the comparison input with a closed subscriber. The [OP-04 rerun](https://github.com/hansschenker/rxjs-rag/actions/runs/48934961961) passed the characterization. General length-sensitive equality remains unverified.

[← Catalog](README.md) · [RKU project](../README.md)
