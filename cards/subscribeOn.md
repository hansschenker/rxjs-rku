# Schedule the upstream connection

**Reactive Knowledge Unit** · `operator.subscribeOn`

> Choose when a source is connected or a lazy resource is acquired.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Scheduling — Connection |
| **Transformation** | Connection scheduling — defer source activation, without individually scheduling notifications. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — upstream description, scheduler and optional delay. |
| **Output** | T* — observed source values after scheduled connection. |
| **Control** | Output connection schedules one upstream connection action. |
| **Time dependency** | Upstream activation follows scheduler; subsequent notification delivery follows source behavior. |
| **Internal state** | Pending scheduled connection handle and owned source connection after activation. |
| **Sharing** | None introduced. Independently live source remains independently live. |
| **Cancellation** | Before activation, cancel scheduled connection. After activation, detach owned source subscription. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Schedule upstream connection; when action runs, connect source and forward its notifications without another scheduling step.

**Decision:** Cold execution is deferred; live preconnection values may be missed. No replay is introduced.

**Completion:** Propagate observed source completion after connection.

**Failure:** Propagate observed source failure after connection.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `subscribeOn` |
| **Version** | 7.8.2 |
| **Semantic family** | SCH |
| **Strategy** | SCH.Connection |
| **Variant** | Schedule upstream connection |
| **Parameterization** | scheduler: SchedulerLike, delay: number = 0; finite nonnegative delay scoped. |
| **Reviewed scope** | Standard progressing scheduler, ordinary non-reentrant delivery; preconnection live emissions distinguished from connected occurrences. |
| **Validation status** | reviewed |

**Canonical behavior:** When the output is subscribed, schedule a single action that subscribes upstream using the downstream subscriber. The output owns the scheduled action, so cancellation before it executes prevents upstream connection; after it executes cancellation tears down the connected source. Source next/error/complete are delivered using source behavior, with no per-notification scheduling by this stage. A synchronous scheduler can connect immediately. A cold source's execution is deferred, while an independently live source can emit before connection and those occurrences are not observed unless the producer supplies replay. No implicit sharing, replay, or migration of a source's internal scheduler. Completion/error propagate when observed after connection.

**Qualification:** When the output is subscribed, schedule a single action that subscribes upstream using the downstream subscriber. The output owns the scheduled action, so cancellation before it executes prevents upstream connection; after it executes cancellation tears down the connected source. Source next/error/complete are delivered using source behavior, with no per-notification scheduling by this stage. A synchronous scheduler can connect immediately. A cold source's execution is deferred, while an independently live source can emit before connection and those occurrences are not observed unless the producer supplies replay. No implicit sharing, replay, or migration of a source's internal scheduler. Completion/error propagate when observed after connection. Scope: Standard progressing scheduler, ordinary non-reentrant delivery; preconnection live emissions distinguished from connected occurrences.

**Select when:** Schedule when the upstream connection begins without independently rescheduling its notifications. When the output is subscribed, schedule a single action that subscribes upstream using the downstream subscriber. The output owns the scheduled action, so cancellation before it executes prevents upstream connection; after it executes cancellation tears down the connected source. Source next/error/complete are delivered using source behavior, with no per-notification scheduling by this stage. A synchronous scheduler can connect immediately. A cold source's execution is deferred, while an independently live source can emit before connection and those occurrences are not observed unless the producer supplies replay. No implicit sharing, replay, or migration of a source's internal scheduler. Completion/error propagate when observed after connection. Scope: Standard progressing scheduler, ordinary non-reentrant delivery; preconnection live emissions distinguished from connected occurrences.

**Exclude when:** Need immediate source connection but scheduled downstream notifications.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/a8f060d5f2f2379afd2455623f87f93f06faf635/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `connection-scheduling` |
| **Pending delivery** | `one-scheduled-connection` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `non-lossy-after-connection` |
| **Scheduling target** | `upstream-connection` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Resource management | defer the producer connection | A lazy resource factory and a scheduler | Resource acquired only when scheduled connection executes; early cancellation prevents acquisition. |

## Related behavior

- [observeOn](observeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [delay](delay.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/a8f060d5f2f2379afd2455623f87f93f06faf635/knowledge/rkus.json) — record `operator.subscribeOn`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) — implementation blob `17240d048887f59d5526b23da6876c7851b4827c`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/subscribeOn-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test cases inspected; scoped OP-15 native tests authored. CI status recorded separately; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
