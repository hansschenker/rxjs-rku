# Take a prefix

**Reactive Knowledge Unit** · `operator.take`

> Retain the first N values and end the connection at the limit.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Taking |
| **Transformation** | Cardinality — retain a bounded prefix of original values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — at most N original values for finite nonnegative integer N. |
| **Control** | Fixed count N. N <= 0 completes without connecting. |
| **Time dependency** | Each source next advances the count; limit or source termination ends execution. No scheduling introduced. |
| **Internal state** | Seen-value counter per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation closes the connection, including during delivery of value N. Normal completion also releases upstream. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward at most N values. A nonpositive count completes without connecting. For a positive count, check for completion after delivering the last admitted value.

**Decision:** The counter blocks extra values even when the consumer synchronously triggers another source value during delivery.

**Completion:** Complete after the Nth delivery returns if the result is still open, or earlier if the source completes.

**Failure:** The source can still fail during delivery of value N. For take(1), if receiving A synchronously triggers a source error, the consumer receives A followed by the error and no completion.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `take` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Take |
| **Variant** | Take a prefix |
| **Parameterization** | Required count; finite positive integer in the vector. Nonpositive count completes without subscribing. Infinity, fractional and NaN counts are outside the reviewed vector. |
| **Reviewed scope** | Finite positive integer counts, with the nonpositive short circuit and synchronous re-entry during delivery of the last value covered separately. |
| **Validation status** | reviewed |

**Canonical behavior:** For a positive integer N, count each source next and forward at most N values. After delivering the Nth value, complete if the result is still open. Earlier source completion ends normally. A nonpositive count completes without connecting to the source.

**Qualification:** The counter prevents an extra next during delivery of the Nth value. The source remains connected while that delivery runs. If the consumer synchronously triggers a source error in that interval, the error reaches the consumer before take can complete. For take(1) the trace can be A, error, then teardown. Downstream cancellation during delivery also prevents completion. No new scheduler or sharing is introduced.

**Select when:** Retain the first N values. Expect normal completion after delivery of the last admitted value if the connection remains open.

**Exclude when:** A suffix, notifier boundary, continuation predicate or required nonempty match is needed.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | stop after a specified number of readings | Sensor readings | Forward the first N readings as they arrive, then end. |

## Related behavior

- [takeLast](takeLast.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeUntil](takeUntil.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeWhile](takeWhile.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [first](first.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [skip](skip.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.take`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) — implementation blob `b2054e78b2d4805f01b8f1fa8618ee3e7fe569b9`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/take-spec.ts).
- **Validation note:** The 2026-12-26 RxJS 7.8.2 tests in test/reactive.test.ts cover the ordinary scope and the documented lifetime or synchronous edge case.

[← Catalog](README.md) · [RKU project](../README.md)
