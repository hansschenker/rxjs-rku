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

**Qualification:** Finite positive integer N. Retains at most N values, not an output array. Non-completing source gives no suffix. Source error or downstream cancellation gives no retained result. N <= 0 skips subscription. Completion profile (0.8.0): Completion establishes the final suffix; emit the retained values in order then complete. Empty input has no suffix values. Nonpositive count skips source connection; error/cancellation do not flush.

**Select when:** Retain the last N values and deliver them after normal completion. Finite positive integer N. Retains at most N values, not an output array. Non-completing source gives no suffix. Source error or downstream cancellation gives no retained result. N <= 0 skips subscription.

**Exclude when:** Values must arrive immediately, or work must end when N values arrive.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-retained-suffix-and-complete` |
| **Knowledge** | `final-suffix` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.takeLast`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) — implementation blob `972d147062c5fb1aa33222028fbe6e0f3700e563`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/takeLast-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
