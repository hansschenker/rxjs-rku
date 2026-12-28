# Wait until a due time and optionally repeat

**Reactive Knowledge Unit** · `source.timer`

> Emit zero at a relative delay or absolute deadline, then stop or repeat at a separate period.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Wait until a due time and optionally repeat |
| **Transformation** | Start a counter at a deadline and optionally continue it. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A delay or absolute date, an optional repeat period and an optional scheduler. |
| **Output** | One zero and completion, or a sequence of increasing integers while connected. |
| **Control** | The due time starts the count. An independent period enables further ticks. |
| **Time dependency** | Relative delays restart at each connection. An absolute date refers to the same instant for all consumers with a compatible clock. |
| **Internal state** | Each connection computes its own first delay and keeps its next count. |
| **Sharing** | Separate consumers start at 0, even when they target the same instant. No replay or catch-up. |
| **Cancellation** | Close before the deadline to prevent the first tick, or close later to stop repetition. Neither close sends a terminal message. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** For a date already past, schedule the initial zero with no further delay. A negative period selects a single tick. A period of zero repeats.

**Decision:** Choose a deadline when the first delay has a separate meaning from the repeat period.

**Completion:** By default, emit 0 and complete in the same tick. A nonnegative period keeps the counter open.

**Failure:** A synchronous failure while reading the clock or scheduling the first tick reaches the subscribing observer.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:timer` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.DueTime |
| **Variant** | count-from-due-time |
| **Parameterization** | timer(due, scheduler?) or timer(due, period, scheduler?). The typed API requires a number or Date for due. The implementation defaults an omitted due to 0 in JavaScript. asyncScheduler is the default. Only the explicit undefined middle placeholder overload is deprecated. |
| **Reviewed scope** | The vector describes the one-shot form. The repeat policy records the optional period capability. Ordinary finite inputs and valid Dates use a compatible scheduler clock. |
| **Validation status** | reviewed |

**Canonical behavior:** Measure a numeric delay from each subscription. For a valid Date subtract scheduler.now() on each subscription. Clamp a negative delay to zero. Emit 0 at the first tick. With no repeat period, or a negative one, complete on that tick.

**Qualification:** A nonnegative period, including zero, schedules 1, 2 and onward without natural completion. Past dates schedule 0 without catching up. A Date needs a clock using the same epoch. Zero delay can run synchronously on queueScheduler. Closing cancels pending work and adds no completion.

**Select when:** Emit zero at a relative delay or absolute deadline, then stop or repeat at a separate period.

**Exclude when:** Use interval when one period controls both the first and all later ticks. Use scheduled to adapt existing values.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `count-from-due-time` |
| **First due time** | `relative-delay-or-date` |
| **Repeat capability** | `optional-period` |
| **Scheduled work** | `counter-ticks` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `cancel-pending-scheduled-actions` |

The completion profile below describes a single tick. A nonnegative repeat period, including zero, keeps the counter running until closed.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-03.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/time-sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `first-tick-delivered` |
| **Action** | `complete-output` |
| **Knowledge** | `deadline-reached` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Reminders | Send a reminder after one unit and repeat every three | Connect at 0. First delay 1, repeat period 3. | 0 at 1, 1 at 4, 2 at 7. Omitting the period gives only 0 at 1, then completion. |

## Related behavior

- [rxjs:interval](source-interval.md) — contrast. A periodic counter waits its own period before starting.
- [rxjs:scheduled](source-scheduled.md) — contrast. A timer generates counts. Scheduled adaptation keeps the supplied input values.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.timer`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/timer.ts) — implementation blob `dcc2745811321d2fa276fdd2b09340d8814062f8`.
- [src/internal/scheduler/async.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduler/async.ts) · `76f9dc860d03bfcbde8ba3ea12c167d06f9a78b1`
- [src/internal/util/isScheduler.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isScheduler.ts) · `f81ee085cab4dca3db2415ae455c22e3ddbc7f0c`
- [src/internal/util/isDate.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isDate.ts) · `ed09ffb6a24d544b6dc6e7a15c49f36730c2f0d0`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/timer-spec.ts).
- **Validation note:** SRC-03 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
