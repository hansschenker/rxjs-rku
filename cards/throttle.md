# Limit emissions with a selected suppression interval

**Reactive Knowledge Unit** · `operator.throttle`

> Restrict value delivery using a selected suppression interval.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Limit |
| **Transformation** | Temporal gating — leading or trailing selection within a nonrenewed suppression interval. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and duration selector. |
| **Output** | T* — original values allowed by leading/trailing configuration. |
| **Control** | Dynamic duration selector; leading=true, trailing=false by default; all four flag variants qualified. |
| **Time dependency** | Busy arrivals do not renew the tracked duration. A control next can release a trailing value. Control completion alone reopens the gate without releasing one. |
| **Internal state** | A tracked duration, a pending value and a source-completion flag. A synchronous trailing release can leave additional control connections alive until teardown. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | Teardown closes the data connection and every owned control, including both never-ending controls in the synchronous example. Cancellation drops pending values. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Default emit first idle value and suppress later arrivals until gate opens. Trailing mode retains and releases latest on control next, and can start another duration from that emission.

**Decision:** A trailing release can start a control while the first control is still connecting. With trailing-only A then B and alternating immediate and never-ending controls, the selector receives A, A, B, B. Both values reach the consumer.

**Completion:** Data completion normally closes the result. Trailing mode waits only with a pending value and an active tracked control. Its next releases the value and completes. Its completion alone drops the value and completes.

**Failure:** Error or cancellation terminates without flushing. NEVER with pending trailing value may wait indefinitely.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `throttle` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Limit |
| **Variant** | Limit emissions with a selected suppression interval |
| **Parameterization** | durationSelector(value): ObservableInput; config {leading?:boolean,trailing?:boolean}, defaults true,false. Vector describes default leading-only. Other three combinations documented/tested, not silently equivalent to default. Control selection occurs on initial admission and on trailing emission when applicable. |
| **Reviewed scope** | The vector describes leading-only delivery. All four leading and trailing combinations are qualified. Synchronous control emission during setup has a separate characterization in RxJS 7.8.2. |
| **Validation status** | reviewed |

**Canonical behavior:** By default, leading is true and trailing is false. An idle arrival is emitted and starts a selected duration while the source remains open. Busy arrivals replace the pending value without restarting the duration. A control next ends the interval. Control completion alone reopens the gate without releasing a value. With leading disabled an idle arrival starts the interval silently. With trailing enabled a control next releases the latest pending value and starts a fresh duration from that value while data remains open. Disabling both flags suppresses all values.

**Qualification:** By default data completion ends delivery immediately. Trailing mode waits only when a value is pending and the tracked duration is active. A control next then releases it and completes. Control completion alone drops it and completes. A silent open control can keep the result open indefinitely. Error or cancellation drops pending data. No scheduling or sharing is introduced. In RxJS 7.8.2 a synchronous control next can trigger a nested duration before the first subscription returns. The returned closed subscription can overwrite the tracked duration while the nested control stays connected. For trailing-only A then B with alternating immediate and never-ending controls, the selector sees A, A, B, B. The result emits A and B, completes, and releases both never-ending controls.

**Select when:** Select a suppression interval for each idle arrival. Account for nested duration subscriptions when a trailing release happens during control setup.

**Exclude when:** Need latest quiet-period emission, first-arrival interval trailing release without rearming from emission, or a fixed scheduler duration as the direct API.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-control-completes` |
| **Action** | `reopen-gate-on-control-complete-or-complete-on-data` |
| **Knowledge** | `control-ended-not-release-or-data-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `gating` |
| **Pending delivery** | `single-latest-slot` |
| **Value sensitivity** | `yes` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Interaction limiting | limit emissions with a selected suppression interval | Rapid user actions and duration selector | Default forwards first idle action, suppresses busy arrivals, and permits next idle action after control next/complete. |

## Related behavior

- [throttleTime](throttleTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [audit](audit.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounce](debounce.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounceTime](debounceTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.throttle`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) — implementation blob `8c53a1c4455af045763d25017592f79b7f839ec5`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/throttle-spec.ts).
- **Validation note:** The 2026-12-26 RxJS 7.8.2 tests in test/reactive.test.ts cover the ordinary scope and the documented lifetime or synchronous edge case.

[← Catalog](README.md) · [RKU project](../README.md)
