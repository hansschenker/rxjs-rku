# Schedule downstream notification delivery

**Reactive Knowledge Unit** · `operator.observeOn`

> Choose the execution context or time of downstream notification delivery, not source activation.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Scheduling — Notifications |
| **Transformation** | Notification scheduling — preserve observed payloads and schedule next, error and complete. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source, scheduler and optional delay. |
| **Output** | T* — same observed values delivered via scheduled actions under ordinary ordered scheduler. |
| **Control** | Each source notification activates its own scheduled downstream delivery. |
| **Time dependency** | Source connection is immediate; delivery time depends on selected scheduler and delay. Synchronous scheduling may deliver immediately. |
| **Internal state** | Pending scheduled notifications and their owned cancellation handles. |
| **Sharing** | None introduced; pending delivery actions owned per output connection. |
| **Cancellation** | Cancel pending actions and detach active source without flush. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect upstream now. For each next, error or complete, schedule corresponding downstream notification.

**Decision:** No batching, suppression or change to producer's own scheduling; unlike value delay, schedules error too.

**Completion:** Source completion schedules output completion; upstream can already be torn down while delivery remains pending.

**Failure:** Schedule source error on the same delivery boundary; ordered scheduler delivers preceding next events first.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `observeOn` |
| **Version** | 7.8.2 |
| **Semantic family** | SCH |
| **Strategy** | SCH.Notifications |
| **Variant** | Schedule downstream notification delivery |
| **Parameterization** | scheduler: SchedulerLike, delay: number = 0; finite nonnegative delay scoped. |
| **Reviewed scope** | Standard ordered progressing scheduler, ordinary non-reentrant delivery; arbitrary custom scheduler ordering and reentrant races excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect upstream immediately. On each source next, complete or error, schedule a separate downstream delivery with the given scheduler and delay via executeSchedule. Each pending action belongs to the downstream subscription. Upstream may already finish and tear down while downstream deliveries remain pending. With ordinary ordered standard schedulers, notifications retain order, including deferred terminal events; no coalescing, batching, or replacement of upstream producer scheduling occurs. In particular, source error is scheduled rather than immediately propagated as with delay. Output cancellation cancels pending actions and any active source; a synchronous scheduler may deliver immediately. No sharing/replay; not a backpressure mechanism.

**Qualification:** Connect upstream immediately. On each source next, complete or error, schedule a separate downstream delivery with the given scheduler and delay via executeSchedule. Each pending action belongs to the downstream subscription. Upstream may already finish and tear down while downstream deliveries remain pending. With ordinary ordered standard schedulers, notifications retain order, including deferred terminal events; no coalescing, batching, or replacement of upstream producer scheduling occurs. In particular, source error is scheduled rather than immediately propagated as with delay. Output cancellation cancels pending actions and any active source; a synchronous scheduler may deliver immediately. No sharing/replay; not a backpressure mechanism. Scope: Standard ordered progressing scheduler, ordinary non-reentrant delivery; arbitrary custom scheduler ordering and reentrant races excluded.

**Select when:** Schedule delivery of every observed next, error and complete on the selected scheduler. Connect upstream immediately. On each source next, complete or error, schedule a separate downstream delivery with the given scheduler and delay via executeSchedule. Each pending action belongs to the downstream subscription. Upstream may already finish and tear down while downstream deliveries remain pending. With ordinary ordered standard schedulers, notifications retain order, including deferred terminal events; no coalescing, batching, or replacement of upstream producer scheduling occurs. In particular, source error is scheduled rather than immediately propagated as with delay. Output cancellation cancels pending actions and any active source; a synchronous scheduler may deliver immediately. No sharing/replay; not a backpressure mechanism. Scope: Standard ordered progressing scheduler, ordinary non-reentrant delivery; arbitrary custom scheduler ordering and reentrant races excluded.

**Exclude when:** Need to defer starting producer execution, or delay values but propagate source errors immediately.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `schedule-completion-delivery` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/a8f060d5f2f2379afd2455623f87f93f06faf635/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `delivery-scheduling` |
| **Pending delivery** | `independent-notification-actions` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `non-lossy-on-normal-drain` |
| **Scheduling target** | `downstream-notifications` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI | deliver notifications on selected scheduler | Synchronous producer emits values and completes | Producer finishes immediately; observer receives ordered scheduled next and complete. |

## Related behavior

- [timeInterval](timeInterval.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [timestamp](timestamp.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [subscribeOn](subscribeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [delay](delay.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/a8f060d5f2f2379afd2455623f87f93f06faf635/knowledge/rkus.json) — record `operator.observeOn`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) — implementation blob `bd37111fc976f56bf2042df31fccf3a4cfda0048`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/observeOn-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test cases inspected; scoped OP-15 native tests authored. CI status recorded separately; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
