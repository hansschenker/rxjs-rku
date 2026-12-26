# Limit emissions with a fixed suppression duration

**Reactive Knowledge Unit** · `operator.throttleTime`

> Restrict delivery for a configured time interval after idle admission.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Limit |
| **Transformation** | Temporal gating — scheduled leading/trailing suppression interval. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and scheduler. |
| **Output** | T* — original values permitted by configured gate. |
| **Control** | Positive finite duration, scheduler and optional leading/trailing flags (default leading only). |
| **Time dependency** | Default idle next emits and starts timer; busy values do not move deadline. Trailing emission may rearm timer without new data. |
| **Internal state** | Active timer subscription, latest slot/presence and source-completion flag. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | Cancel source and timer, discard pending value; no flush. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Use timer-controlled throttle; default forward leading value and suppress busy arrivals, optionally release latest pending at timer next.

**Decision:** Timer next drives boundary, not its completion. Not a global periodic clock. Flags change behavior; vector scoped to leading-only.

**Completion:** Default complete immediately; trailing waits for live timer only if pending, then emits and completes.

**Failure:** Source failure or cancellation releases timers and drops pending.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `throttleTime` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Limit |
| **Variant** | Limit emissions with a fixed suppression duration |
| **Parameterization** | Positive finite duration, scheduler defaults asyncScheduler, optional config {leading?,trailing?} default true,false. Vector describes leading-only; all four flag combinations explicitly qualified. Fixed scheduler control rather than user-selected duration. |
| **Reviewed scope** | Ordinary non-reentrant delivery; positive finite duration with standard async/virtual scheduler, default leading-only vector. Config variants qualified. No arbitrary numeric/custom synchronous scheduler guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** Implements throttle(() => timer(duration,scheduler),config) with reusable lazy duration description and fresh scheduled connection per activation. Default leading=true,trailing=false: idle next emits and starts timer; busy next is suppressed without restarting timer. Timer next closes the interval. Source complete immediately ends output, discarding suppressed pending value and canceling timer. With trailing=true, timer next emits latest pending value if any and, if source remains open, starts another timer from that emission. With leading=false, first idle next opens timer without immediate emission. Both false suppress all next. With trailing=true, pending value and active timer at source completion cause wait until timer next emits latest then completes; otherwise completes immediately. Error/cancel drops pending and cancels timer. Timer next, not its complete, drives ordinary release. No sharing introduced; same-frame ordering depends on scheduler. This is not a periodic global clock and trailing-only differs from auditTime's future reviewed binding.

**Qualification:** Implements throttle(() => timer(duration,scheduler),config) with reusable lazy duration description and fresh scheduled connection per activation. Default leading=true,trailing=false: idle next emits and starts timer; busy next is suppressed without restarting timer. Timer next closes the interval. Source complete immediately ends output, discarding suppressed pending value and canceling timer. With trailing=true, timer next emits latest pending value if any and, if source remains open, starts another timer from that emission. With leading=false, first idle next opens timer without immediate emission. Both false suppress all next. With trailing=true, pending value and active timer at source completion cause wait until timer next emits latest then completes; otherwise completes immediately. Error/cancel drops pending and cancels timer. Timer next, not its complete, drives ordinary release. No sharing introduced; same-frame ordering depends on scheduler. This is not a periodic global clock and trailing-only differs from auditTime's future reviewed binding. Scope: Ordinary non-reentrant delivery; positive finite duration with standard async/virtual scheduler, default leading-only vector. Config variants qualified. No arbitrary numeric/custom synchronous scheduler guarantee. Completion profile (0.15.0): Default source complete ends immediately and cancels timer; trailing variant can wait for pending value's timer next. Scheduled timer next is the release boundary; timer complete is not used to flush.

**Select when:** In the default configuration emit the first idle value immediately, then suppress subsequent values during a configured scheduled duration. Implements throttle(() => timer(duration,scheduler),config) with reusable lazy duration description and fresh scheduled connection per activation. Default leading=true,trailing=false: idle next emits and starts timer; busy next is suppressed without restarting timer. Timer next closes the interval. Source complete immediately ends output, discarding suppressed pending value and canceling timer. With trailing=true, timer next emits latest pending value if any and, if source remains open, starts another timer from that emission. With leading=false, first idle next opens timer without immediate emission. Both false suppress all next. With trailing=true, pending value and active timer at source completion cause wait until timer next emits latest then completes; otherwise completes immediately. Error/cancel drops pending and cancels timer. Timer next, not its complete, drives ordinary release. No sharing introduced; same-frame ordering depends on scheduler. This is not a periodic global clock and trailing-only differs from auditTime's future reviewed binding. Scope: Ordinary non-reentrant delivery; positive finite duration with standard async/virtual scheduler, default leading-only vector. Config variants qualified. No arbitrary numeric/custom synchronous scheduler guarantee. Completion profile (0.15.0): Default source complete ends immediately and cancels timer; trailing variant can wait for pending value's timer next. Scheduled timer next is the release boundary; timer complete is not used to flush.

**Exclude when:** Need quiet time reset by each arrival, dynamic selector, periodic sampling independent of data, or terminal flush before the active duration ends in trailing mode.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate-and-teardown-cleanup` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| Interaction limiting | limit emissions with a fixed suppression duration | Rapid clicks or movement values | Default emits first idle value immediately, suppresses subsequent arrivals until timer fires. |

## Related behavior

- [throttle](throttle.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [audit](audit.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounceTime](debounceTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.throttleTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttleTime.ts) — implementation blob `de325fe50f644d2842746baddf1df1f3588930fc`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/throttleTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-13 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
