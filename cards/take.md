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
| **Cancellation** | At the limit, complete and close upstream; downstream cancellation also closes upstream. N <= 0 never connects. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Count incoming values, forward up to the configured limit and complete at that limit. A nonpositive count yields an empty workflow.

**Decision:** Release each admitted value as it arrives; no waiting for source completion. The counter guards against forwarding extra values on reentrant next.

**Completion:** At Nth value or earlier normal source completion. Empty source completes without values.

**Failure:** Propagate source failure before the boundary; no source connection for N <= 0.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `take` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Take |
| **Variant** | Take a prefix |
| **Parameterization** | Required count; finite positive integer in the vector. Nonpositive count completes without subscribing. Infinity, fractional and NaN counts are outside the reviewed vector. |
| **Reviewed scope** | Finite positive integer count; nonpositive short-circuit separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** For positive integer N, count each source next, forward at most N values, then complete and release upstream when the limit is reached. Earlier source completion ends normally. N <= 0 returns an empty workflow without connecting to source.

**Qualification:** Finite positive integer N. Forward then complete at N (guard handles reentrant source next). Source completion may occur first. N <= 0 skips subscription; no new scheduler or sharing. Completion profile (0.8.0): If source completes before the count boundary, complete without filling the missing count. Reaching the count may complete output earlier; nonpositive count skips source connection.

**Select when:** Retain the first N values and end the connection at the limit. Finite positive integer N. Forward then complete at N (guard handles reentrant source next). Source completion may occur first. N <= 0 skips subscription; no new scheduler or sharing.

**Exclude when:** A suffix, notifier boundary, continuation predicate or required nonempty match is needed.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/22b5a59184fe361c3152bf53ce0fef1492a54cd2/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/22b5a59184fe361c3152bf53ce0fef1492a54cd2/knowledge/rkus.json) — record `operator.take`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) — implementation blob `b2054e78b2d4805f01b8f1fa8618ee3e7fe569b9`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/take-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. CI verification pending at authoring. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
