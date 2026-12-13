# Release latest at a data-activated time boundary

**Reactive Knowledge Unit** · `operator.auditTime`

> Deliver the latest value at the end of a data-activated fixed time interval.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Audit |
| **Transformation** | Temporal gating — select the latest value in a first-arrival-activated interval. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and fixed duration. |
| **Output** | T* — latest retained occurrence per active interval. |
| **Control** | One-shot scheduled Control Source per idle arrival; its next grants permission. |
| **Time dependency** | Idle arrival starts interval; busy arrivals do not renew it. Release does not rearm. |
| **Internal state** | Latest pending value and presence flag, active timer, source-completion flag. |
| **Sharing** | No introduced sharing or replay; timer and pending state per connection. |
| **Cancellation** | Close source and active scheduled wait without final emission. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** First idle next starts the timer. Later arrivals overwrite pending latest. Timer next releases latest and clears the interval.

**Decision:** Unlike periodic sampling, the timer begins at first idle arrival; unlike trailing throttle, release alone does not rearm.

**Completion:** If a value and timer are pending at source completion, wait for scheduled release then complete; otherwise complete immediately.

**Failure:** Source error terminates immediately and discards pending latest; no final flush.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `auditTime` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Audit |
| **Variant** | Release latest at a data-activated time boundary |
| **Parameterization** | duration: number; scheduler: SchedulerLike = asyncScheduler. Timer is activated per idle arrival, not globally periodic. |
| **Reviewed scope** | Positive finite duration, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame ordering scheduler-dependent. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegates to audit(() => timer(duration, scheduler)). First idle Data Source next starts a one-shot scheduled control; busy next replaces pending latest without extending or restarting the interval. Timer next releases latest, clears pending/active duration and cancels that timer connection. Release itself does not rearm; a new idle data next is required. Normal Data Source completion waits only while pending value and active duration exist; timer next releases latest and completes. Empty source completes immediately. Source error or explicit cancellation discards pending latest and cancels timer without flush. No implicit sharing or replay. Distinguish trailing-only throttleTime: it can rearm on its own trailing release. Distinguish sampleTime: its periodic clock is independent of data arrivals.

**Qualification:** Delegates to audit(() => timer(duration, scheduler)). First idle Data Source next starts a one-shot scheduled control; busy next replaces pending latest without extending or restarting the interval. Timer next releases latest, clears pending/active duration and cancels that timer connection. Release itself does not rearm; a new idle data next is required. Normal Data Source completion waits only while pending value and active duration exist; timer next releases latest and completes. Empty source completes immediately. Source error or explicit cancellation discards pending latest and cancels timer without flush. No implicit sharing or replay. Distinguish trailing-only throttleTime: it can rearm on its own trailing release. Distinguish sampleTime: its periodic clock is independent of data arrivals. Scope: Positive finite duration, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame ordering scheduler-dependent. Sensitivity/preservation classifications are scoped to this parameterization.

**Select when:** Start a fixed duration when idle, retain the latest arriving value, and release it at that interval's scheduled end. Delegates to audit(() => timer(duration, scheduler)). First idle Data Source next starts a one-shot scheduled control; busy next replaces pending latest without extending or restarting the interval. Timer next releases latest, clears pending/active duration and cancels that timer connection. Release itself does not rearm; a new idle data next is required. Normal Data Source completion waits only while pending value and active duration exist; timer next releases latest and completes. Empty source completes immediately. Source error or explicit cancellation discards pending latest and cancels timer without flush. No implicit sharing or replay. Distinguish trailing-only throttleTime: it can rearm on its own trailing release. Distinguish sampleTime: its periodic clock is independent of data arrivals. Scope: Positive finite duration, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame ordering scheduler-dependent. Sensitivity/preservation classifications are scoped to this parameterization.

**Exclude when:** Need periodic global ticks, silence renewal, leading delivery, or preserve every occurrence.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `wait-pending-scheduled-release-or-complete` |
| **Knowledge** | `data-ended-pending-release-may-remain` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/5dd38cf58d0e8c678691a51a2ce57a3bd43ee2e8/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `gating` |
| **Pending delivery** | `single-latest-slot` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | release latest at a data-activated time boundary | Burst of readings and a fixed 500 ms duration | Latest reading at each active interval end; next burst starts its own interval. |

## Related behavior

- [audit](audit.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sampleTime](sampleTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [throttleTime](throttleTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [debounceTime](debounceTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [delay](delay.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sample](sample.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/5dd38cf58d0e8c678691a51a2ce57a3bd43ee2e8/knowledge/rkus.json) — record `operator.auditTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/auditTime.ts) — implementation blob `c2beddf4a92b0461bd5b63cb08e4f5bd4b8cb08b`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/auditTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-14 tests authored. Runtime CI status recorded separately in OP-14 report; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
