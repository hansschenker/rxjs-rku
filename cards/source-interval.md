# Count after each period

**Reactive Knowledge Unit** · `source.interval`

> Wait one period, then emit a zero-based counter at that same cadence.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Count after each period |
| **Transformation** | Turn successive ticks into an increasing count. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A period and an optional scheduler. |
| **Output** | Zero or more integers, starting at 0. |
| **Control** | The same period controls the first and every later tick. |
| **Time dependency** | The scheduler owns execution time. The first tick waits a full period. |
| **Internal state** | Each connection holds the next count and its scheduled action. |
| **Sharing** | Each consumer starts its own counter. No history is replayed. |
| **Cancellation** | Cancel future ticks on close. A downstream limit can complete its own consumer. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** With a period of 3, the counter emits 0 at time 3, 1 at 6 and 2 at 9. A negative period becomes zero.

**Decision:** Choose a regular count when the initial delay equals the repeat period.

**Completion:** The counter keeps scheduling ticks until the connection closes. Closing is silent.

**Failure:** If the scheduler throws while scheduling the first tick, the subscribing observer receives an error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:interval` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.PeriodicCounter |
| **Variant** | count-every-period |
| **Parameterization** | interval(period = 0, scheduler = asyncScheduler). The period is in milliseconds for the default scheduler. Negative periods clamp to zero. |
| **Reviewed scope** | A finite numeric period, normalized to at least zero. Each subscription owns an independent counter and scheduled action. |
| **Validation status** | reviewed |

**Canonical behavior:** After normalization, interval(p, clock) delegates to timer(p, p, clock). The first tick emits 0 after p. Each subsequent tick increments the count. There is no natural completion.

**Qualification:** Zero delay still schedules work. The default asyncScheduler defers it. queueScheduler can run it synchronously, so bound a zero-period run with take. Cancellation removes pending work without sending complete. Host timing precision is scheduler dependent.

**Select when:** Wait one period, then emit a zero-based counter at that same cadence.

**Exclude when:** Use timer for a single deadline or a first delay different from the repeat period. Use animationFrames when the display controls cadence.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `count-every-period` |
| **First due time** | `after-one-period` |
| **Repeat capability** | `every-period` |
| **Scheduled work** | `counter-ticks` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `cancel-pending-scheduled-actions` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-03.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/time-sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `notApplicable` |
| **Condition** | `notApplicable` |
| **Action** | `notApplicable` |
| **Knowledge** | `notApplicable` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Monitoring | Count heartbeats every three time units | Connect at 0 with period 3. Close at 8. | 0 at 3, 1 at 6. No tick at 9 and no completion. |

## Related behavior

- [rxjs:timer](source-timer.md) — contrast. Both count scheduled ticks. A timer can fire once or use a different first delay.
- [rxjs:animationFrames](source-animationFrames.md) — contrast. Both can repeat. A display controls its frame cadence.
- [rxjs:range](source-range.md) — contrast. Both produce increasing integers. A range has a finite count and no required tick period.
- [rxjs:never](source-never.md) — contrast. Neither completes naturally. Only interval schedules ticks and sends values.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.interval`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/interval.ts) — implementation blob `a21809b824f0604e2ec85a95e06f730869f6f7d0`.
- [src/internal/observable/timer.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/timer.ts) · `dcc2745811321d2fa276fdd2b09340d8814062f8`
- [src/internal/scheduler/async.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduler/async.ts) · `76f9dc860d03bfcbde8ba3ea12c167d06f9a78b1`
- [src/internal/util/isScheduler.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isScheduler.ts) · `f81ee085cab4dca3db2415ae455c22e3ddbc7f0c`
- [src/internal/util/isDate.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isDate.ts) · `ed09ffb6a24d544b6dc6e7a15c49f36730c2f0d0`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/interval-spec.ts).
- **Validation note:** SRC-03 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
