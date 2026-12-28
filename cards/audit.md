# Release latest value at the active interval boundary

**Reactive Knowledge Unit** · `operator.audit`

> Observe the latest value during each data-initiated interval and release at its end signal.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Audit |
| **Transformation** | Temporal gating — first idle value starts control, latest value released at boundary next. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and duration selector. |
| **Output** | T* — latest retained value per completed next-triggered interval. |
| **Control** | Selected duration Control Source; next releases, complete without next clears interval without releasing. |
| **Time dependency** | Idle arrival selects and connects duration; busy arrivals overwrite pending value without renewal. Release alone does not rearm. |
| **Internal state** | Pending latest/presence, active duration and source-completion flag. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | Cancellation closes source and active duration without final emission. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Start control on first idle data next. Remember latest while active. Control next releases it and clears active duration. Wait for new data before rearming.

**Decision:** Unlike trailing-only throttle, no duration starts from release itself. EMPTY does not release; NEVER may retain pending indefinitely.

**Completion:** Data completion waits only for pending value with active duration; control next releases and completes, control complete without next completes silently. Otherwise completes immediately.

**Failure:** Source/control/selector error fails without pending flush.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `audit` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Audit |
| **Variant** | Release latest value at the active interval boundary |
| **Parameterization** | Required durationSelector(value): ObservableInput; invoked on idle arrival, not each busy arrival or release. Control payload irrelevant; selected duration may use timer or external events. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite synchronous or asynchronous selected controls; no introduced scheduling. Pending control lifetime after data completion explicitly modeled. |
| **Validation status** | reviewed |

**Canonical behavior:** On every Data Source next overwrite pending latest. If no active duration, invoke durationSelector(value) and connect its ObservableInput; busy arrivals do not restart or replace duration. First duration next cancels duration, clears pending and emits latest. No new duration is opened solely by that emission; next idle data arrival starts it. Duration complete without next clears active duration without emitting; pending value can remain in memory but is not released by that completion. Next data next overwrites it and starts another duration. Normal Data Source completion waits only when pending value and still-active duration exist. Then control next emits pending and completes, control complete without next completes without emitting; NEVER can keep output open. Without active pending duration, source complete ends immediately without flush. EMPTY control produces no output in a finite source; synchronous of(0) can mirror input. Errors/selector failure and cancellation terminate without flush. No introduced scheduler/sharing. Distinguish throttle trailing-only: throttle can start a new duration from trailing emission; audit waits for new data next.

**Qualification:** On every Data Source next overwrite pending latest. If no active duration, invoke durationSelector(value) and connect its ObservableInput; busy arrivals do not restart or replace duration. First duration next cancels duration, clears pending and emits latest. No new duration is opened solely by that emission; next idle data arrival starts it. Duration complete without next clears active duration without emitting; pending value can remain in memory but is not released by that completion. Next data next overwrites it and starts another duration. Normal Data Source completion waits only when pending value and still-active duration exist. Then control next emits pending and completes, control complete without next completes without emitting; NEVER can keep output open. Without active pending duration, source complete ends immediately without flush. EMPTY control produces no output in a finite source; synchronous of(0) can mirror input. Errors/selector failure and cancellation terminate without flush. No introduced scheduler/sharing. Distinguish throttle trailing-only: throttle can start a new duration from trailing emission; audit waits for new data next. Scope: Ordinary non-reentrant delivery; finite synchronous or asynchronous selected controls; no introduced scheduling. Pending control lifetime after data completion explicitly modeled. Completion profile (0.15.0): Data complete with pending active duration waits; later duration next releases and completes; duration complete without next ends without release. Data complete without active pending control completes immediately.

**Select when:** Start a selected duration on the first idle data value, remember the latest arrival during that interval and release it on the first duration next. On every Data Source next overwrite pending latest. If no active duration, invoke durationSelector(value) and connect its ObservableInput; busy arrivals do not restart or replace duration. First duration next cancels duration, clears pending and emits latest. No new duration is opened solely by that emission; next idle data arrival starts it. Duration complete without next clears active duration without emitting; pending value can remain in memory but is not released by that completion. Next data next overwrites it and starts another duration. Normal Data Source completion waits only when pending value and still-active duration exist. Then control next emits pending and completes, control complete without next completes without emitting; NEVER can keep output open. Without active pending duration, source complete ends immediately without flush. EMPTY control produces no output in a finite source; synchronous of(0) can mirror input. Errors/selector failure and cancellation terminate without flush. No introduced scheduler/sharing. Distinguish throttle trailing-only: throttle can start a new duration from trailing emission; audit waits for new data next. Scope: Ordinary non-reentrant delivery; finite synchronous or asynchronous selected controls; no introduced scheduling. Pending control lifetime after data completion explicitly modeled. Completion profile (0.15.0): Data complete with pending active duration waits; later duration next releases and completes; duration complete without next ends without release. Data complete without active pending control completes immediately.

**Exclude when:** Need quiet boundary reset, leading immediate delivery, trailing emission automatically starting a next interval, or unconditional final flush on source complete.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-pending-control-completes` |
| **Action** | `wait-pending-duration-on-data-complete-or-drop-on-control-complete` |
| **Knowledge** | `data-ended-pending-release-may-remain` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| Telemetry | release latest value at the active interval boundary | Rapid readings and duration selector | After first idle reading opens duration, retain most recent reading, emit on control next, wait for next reading before rearming. |

## Related behavior

- [debounce](debounce.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounceTime](debounceTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [throttle](throttle.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [throttleTime](throttleTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sample](sample.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [delayWhen](delayWhen.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.audit`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts) — implementation blob `da138008627cbcff055e51ddf418484c0cc4beff`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/audit-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-13 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
