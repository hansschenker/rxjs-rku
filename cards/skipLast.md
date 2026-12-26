# Skip a suffix

**Reactive Knowledge Unit** · `operator.skipLast`

> Exclude the last N values while delivering earlier values as soon as their eligibility is known.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Skipping |
| **Transformation** | Cardinality and emission timing — exclude the trailing N values without collecting the entire sequence. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — original values except the final N, in arrival order. |
| **Control** | Fixed count N of subsequent emissions. N <= 0 is identity. |
| **Time dependency** | A retained value becomes eligible after N later source next events; no duration or scheduler is introduced. |
| **Internal state** | Ring buffer of N values plus seen-value count, for finite positive integer N. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Discard buffered values on completion, failure or downstream cancellation; never flush them. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Fill the ring buffer. For each later input, replace the oldest entry and forward that old value. Update state before forwarding to preserve reentrant behavior.

**Decision:** N later arrivals establish that the oldest retained value is not part of the trailing N.

**Completion:** Complete with the source; discard the remaining ring buffer.

**Failure:** Propagate source error without emitting buffered suffix.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `skipLast` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Skip |
| **Variant** | Skip a suffix |
| **Parameterization** | Required count; finite positive integer in vector. N <= 0 is identity (same source description). Nonintegral, NaN or infinite count outside reviewed scope. |
| **Reviewed scope** | Finite positive integer N; nonpositive identity variant separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** For positive integer N, fill a ring buffer of N values; each later source next replaces and releases the oldest retained value. Preserve order. Update the buffer before forwarding to support reentrant source emissions. On completion or failure discard retained suffix; cancellation does not flush it.

**Qualification:** N later source next notifications are required for each emitted value; not a duration or scheduler. Can emit on a non-completing source after enough arrivals. At most N stored values plus index. No flush on completion, error or cancellation. N <= 0 identity. Completion profile (0.8.0): Normal completion establishes the buffered suffix to exclude. Complete without flushing; error and cancellation also discard retained values.

**Select when:** Exclude the last N values while delivering earlier values as soon as they are known not to belong to that suffix. N later source next notifications are required for each emitted value; not a duration or scheduler. Can emit on a non-completing source after enough arrivals. At most N stored values plus index. No flush on completion, error or cancellation. N <= 0 identity.

**Exclude when:** Require immediate delivery of every retained value at its original emission time or require last N values on completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `discard-retained-suffix-and-complete` |
| **Knowledge** | `excluded-suffix` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | exclude trailing records | Sensor log | Deliver each reading after N more arrive; discard final N. |

## Related behavior

- [takeLast](takeLast.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.
- [skip](skip.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [take](take.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [reduce](reduce.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.skipLast`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipLast.ts) — implementation blob `e0f75b596c32946289098eb47489d7c88a11d493`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/skipLast-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-03 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
