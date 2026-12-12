# Take a suffix

**Reactive Knowledge Unit** · `operator.takeLast`

> Retain the last N values and deliver them after normal completion.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Taking |
| **Transformation** | Cardinality — retain a bounded suffix of original values; output remains individual values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — at most N final values in original order on successful completion. |
| **Control** | Fixed count N plus normal source completion. N <= 0 completes without connecting. |
| **Time dependency** | Source values update the retained suffix; normal completion releases it. No scheduling introduced. |
| **Internal state** | FIFO buffer holding at most N values for finite positive integer N. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation or failure discards the buffer and releases upstream. Reaching N does not cancel; N <= 0 never connects. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Append each incoming value, evict the oldest when the buffer exceeds N, and emit retained values in arrival order on completion.

**Decision:** Suffix cannot be determined before successful source completion. Never-completing source emits no suffix.

**Completion:** Normal source completion releases the suffix and then completes; empty input gives no values.

**Failure:** Propagate source failure without flushing the buffer.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `takeLast` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Take |
| **Variant** | Take a suffix |
| **Parameterization** | Required count; finite positive integer in the vector. Nonpositive count skips subscription. Infinite or nonintegral counts outside reviewed vector. |
| **Reviewed scope** | Finite positive integer count; nonpositive short-circuit separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** For positive integer N, store incoming values in a bounded FIFO, evict oldest values beyond N. On normal source completion, emit the retained suffix in original order and complete. Error or downstream cancellation discards the buffer; N <= 0 returns empty without connecting.

**Qualification:** Finite positive integer N. Retains at most N values, not an output array. Non-completing source gives no suffix. Source error or downstream cancellation gives no retained result. N <= 0 skips subscription.

**Select when:** Retain the last N values and deliver them after normal completion. Finite positive integer N. Retains at most N values, not an output array. Non-completing source gives no suffix. Source error or downstream cancellation gives no retained result. N <= 0 skips subscription.

**Exclude when:** Values must arrive immediately, or work must end when N values arrive.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Batch telemetry | collect the final readings | Finite sensor log | At completion deliver up to N final readings in arrival order. |

## Related behavior

- [take](take.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [first](first.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [reduce](reduce.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [skipLast](skipLast.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6fc2fa638fee65eaebb4299e13b4d931de69383d/knowledge/rkus.json) — record `operator.takeLast`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) — implementation blob `972d147062c5fb1aa33222028fbe6e0f3700e563`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/takeLast-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. CI verification pending at authoring. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
