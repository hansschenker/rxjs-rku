# Skip a prefix

**Reactive Knowledge Unit** · `operator.skip`

> Discard the first N values, then forward all subsequent values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Skipping |
| **Transformation** | Cardinality — exclude an initial count of original values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — all original values after the first N. |
| **Control** | Fixed count N; nonpositive N passes all values through. |
| **Time dependency** | Each source next advances the position; release retained values immediately. No scheduling introduced. |
| **Internal state** | Zero-based source index per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Reaching the count does not close upstream. Downstream cancellation releases upstream. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Count source values and forward those with zero-based index >= N. The source still connects for nonpositive N.

**Decision:** The count determines an opening boundary, not a stopping boundary.

**Completion:** On normal source completion, including before the gate opens.

**Failure:** Source failure propagates even if no values have been forwarded.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `skip` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Skip |
| **Variant** | Skip a prefix |
| **Parameterization** | Required count; finite positive integer N in vector. N <= 0 passes all source values through (via indexed filtering); it still connects to the source. |
| **Reviewed scope** | Finite positive integer N; nonpositive count behavior separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** Count every source next using a zero-based index; forward values with index >= N. Reaching the boundary opens passage rather than ending execution. Source completion/error is forwarded even before the boundary.

**Qualification:** Finite positive integer N. Source index counts all values, per connection. N <= 0 passes every value and retains normal source lifetime; unlike take(0), it does not prevent source execution. No added scheduling or sharing. Completion profile (0.8.0): Forward normal completion even if the prefix count has not been exceeded; no extra value is produced.

**Select when:** Discard the first N values, then forward all subsequent values. Finite positive integer N. Source index counts all values, per connection. N <= 0 passes every value and retains normal source lifetime; unlike take(0), it does not prevent source execution. No added scheduling or sharing.

**Exclude when:** Must retain the initial prefix, omit a trailing suffix, or open on a notifier or predicate rather than count.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | ignore initial warmup readings | Sensor readings | Suppress first N readings; forward remaining readings immediately. |

## Related behavior

- [take](take.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.
- [skipLast](skipLast.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [skipUntil](skipUntil.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [skipWhile](skipWhile.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [elementAt](elementAt.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [filter](filter.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.skip`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) — implementation blob `424ad65178d392e67f9dab25ae77a154065a54d3`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/skip-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-03 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
