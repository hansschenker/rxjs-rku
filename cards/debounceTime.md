# Release the latest value after fixed silence

**Reactive Knowledge Unit** · `operator.debounceTime`

> Release only the latest value after the configured period of silence.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Quiet |
| **Transformation** | Temporal gating — renew logical quiet deadline from every arrival. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and scheduler. |
| **Output** | T* — selected original values after silence or normal source completion. |
| **Control** | Positive finite fixed quiet duration; scheduler (default asyncScheduler). |
| **Time dependency** | Each next updates latest value/time. Pending scheduled task checks lastTime + dueTime, reschedules if early. |
| **Internal state** | Latest value/time and pending scheduler task. Logical deadline renewal need not allocate a new task each arrival. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | Downstream cancellation stops scheduled work and discards pending latest. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Remember latest and its arrival time. At scheduled wakeup, wait remaining time or release once due.

**Decision:** Boundary measured from latest arrival, not first arrival. Same-frame order is scheduler-dependent.

**Completion:** Data completion flushes pending immediately and cancels timer; no pending means no extra value.

**Failure:** Error or cancellation discards pending state without flush.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `debounceTime` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Quiet |
| **Variant** | Release the latest value after fixed silence |
| **Parameterization** | dueTime positive finite duration, scheduler defaults asyncScheduler. No selected user Control Source. Zero/negative/nonfinite duration, synchronous custom schedulers and reentrant delivery outside reviewed scope. |
| **Reviewed scope** | Ordinary non-reentrant delivery; positive finite dueTime with standard async/virtual scheduler. Logical deadline renewal distinguished from physical scheduler action reuse. |
| **Validation status** | reviewed |

**Canonical behavior:** Remember last value and scheduler.now() of each data next. The first pending value schedules a task; subsequent data next updates value and lastTime without necessarily canceling/rescheduling that task immediately. When task runs, compare scheduler.now() with lastTime + dueTime; if early, reschedule for the remaining delay, else clear task/state and emit latest. Normal source completion immediately flushes pending latest and completes, canceling scheduled task even before due time. Source error/cancel discards pending and releases scheduled work. No implicit sharing. Same-frame deadline/next order depends on scheduler queue; finite positive dueTime and ordinary async/virtual scheduler scoped. Semantic quiet-boundary renewal does not imply a fresh scheduled task on every arrival.

**Qualification:** Remember last value and scheduler.now() of each data next. The first pending value schedules a task; subsequent data next updates value and lastTime without necessarily canceling/rescheduling that task immediately. When task runs, compare scheduler.now() with lastTime + dueTime; if early, reschedule for the remaining delay, else clear task/state and emit latest. Normal source completion immediately flushes pending latest and completes, canceling scheduled task even before due time. Source error/cancel discards pending and releases scheduled work. No implicit sharing. Same-frame deadline/next order depends on scheduler queue; finite positive dueTime and ordinary async/virtual scheduler scoped. Semantic quiet-boundary renewal does not imply a fresh scheduled task on every arrival. Scope: Ordinary non-reentrant delivery; positive finite dueTime with standard async/virtual scheduler. Logical deadline renewal distinguished from physical scheduler action reuse. Completion profile (0.15.0): Normal source complete flushes any pending latest regardless of remaining time. Scheduled expiry is a task, not an incoming complete notification.

**Select when:** Retain the latest incoming value and release it once the configured quiet duration has elapsed since the last observed next. Remember last value and scheduler.now() of each data next. The first pending value schedules a task; subsequent data next updates value and lastTime without necessarily canceling/rescheduling that task immediately. When task runs, compare scheduler.now() with lastTime + dueTime; if early, reschedule for the remaining delay, else clear task/state and emit latest. Normal source completion immediately flushes pending latest and completes, canceling scheduled task even before due time. Source error/cancel discards pending and releases scheduled work. No implicit sharing. Same-frame deadline/next order depends on scheduler queue; finite positive dueTime and ordinary async/virtual scheduler scoped. Semantic quiet-boundary renewal does not imply a fresh scheduled task on every arrival. Scope: Ordinary non-reentrant delivery; positive finite dueTime with standard async/virtual scheduler. Logical deadline renewal distinguished from physical scheduler action reuse. Completion profile (0.15.0): Normal source complete flushes any pending latest regardless of remaining time. Scheduled expiry is a task, not an incoming complete notification.

**Exclude when:** Need fixed windows from first arrival, emit immediately then suppress, external selector, or deliver all values after individual delays.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `flush-pending-latest-and-complete` |
| **Knowledge** | `data-ended-final-pending-value` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| Live search | release the latest value after fixed silence | Rapid query text changes | Latest value emits after a configured quiet duration, or immediately if source completes normally with a pending value. |

## Related behavior

- [debounce](debounce.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [throttleTime](throttleTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [audit](audit.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sampleTime](sampleTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [delay](delay.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.debounceTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) — implementation blob `0992bce226a034b641834234f93e26c8f30289ef`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/debounceTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-13 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
