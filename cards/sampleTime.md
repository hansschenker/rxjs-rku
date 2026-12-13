# Release fresh latest value on periodic clock ticks

**Reactive Knowledge Unit** · `operator.sampleTime`

> Observe latest unsampled value on a periodic clock, without repeating stale values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Sampling |
| **Transformation** | Temporal gating — select latest fresh value on periodic ticks. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and clock period. |
| **Output** | T* — at most one fresh latest occurrence per tick. |
| **Control** | Persistent periodic scheduled Control Source. |
| **Time dependency** | Periodic ticks anchored to control connection after Data Source connection; no data-triggered reset. |
| **Internal state** | Latest value and freshness flag, periodic clock connection. |
| **Sharing** | No introduced sharing or replay; each connection owns its own clock and freshness state. |
| **Cancellation** | Cancel periodic work and close source; discard pending latest. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Remember latest data occurrence; each tick releases it only if fresh, then clears freshness.

**Decision:** Ticks without fresh data are silent. Unlike data-activated audit, clock does not start at first arrival.

**Completion:** Data completion immediately ends output and clock, without final sample.

**Failure:** Source error ends output immediately without pending release.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `sampleTime` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Sample |
| **Variant** | Release fresh latest value on periodic clock ticks |
| **Parameterization** | period: number; scheduler: SchedulerLike = asyncScheduler. Positive finite period scoped. |
| **Reviewed scope** | Positive finite period, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame event ordering scheduler-dependent. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegates to sample(interval(period, scheduler)). Source connection precedes periodic Control Source connection. Tick schedule is anchored to control connection, not to first data arrival, and is never renewed by data. Each data next replaces pending latest and sets freshness; a periodic tick releases latest if fresh and clears flag/slot. Ticks without new data are silent, including ticks before first data. Identical values in separate next events are fresh occurrences. Normal Data Source completion completes immediately, drops unsampled value and cancels periodic clock; empty source completes without waiting. Source error or explicit cancellation drops pending and cancels clock. No implicit sharing/replay; each connection has its own sampling state and clock.

**Qualification:** Delegates to sample(interval(period, scheduler)). Source connection precedes periodic Control Source connection. Tick schedule is anchored to control connection, not to first data arrival, and is never renewed by data. Each data next replaces pending latest and sets freshness; a periodic tick releases latest if fresh and clears flag/slot. Ticks without new data are silent, including ticks before first data. Identical values in separate next events are fresh occurrences. Normal Data Source completion completes immediately, drops unsampled value and cancels periodic clock; empty source completes without waiting. Source error or explicit cancellation drops pending and cancels clock. No implicit sharing/replay; each connection has its own sampling state and clock. Scope: Positive finite period, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame event ordering scheduler-dependent. Sensitivity/preservation classifications are scoped to this parameterization.

**Select when:** At each periodic tick, emit the latest unsampled Data Source occurrence if one exists. Delegates to sample(interval(period, scheduler)). Source connection precedes periodic Control Source connection. Tick schedule is anchored to control connection, not to first data arrival, and is never renewed by data. Each data next replaces pending latest and sets freshness; a periodic tick releases latest if fresh and clears flag/slot. Ticks without new data are silent, including ticks before first data. Identical values in separate next events are fresh occurrences. Normal Data Source completion completes immediately, drops unsampled value and cancels periodic clock; empty source completes without waiting. Source error or explicit cancellation drops pending and cancels clock. No implicit sharing/replay; each connection has its own sampling state and clock. Scope: Positive finite period, ordinary non-reentrant delivery, standard async or virtual scheduler; same-frame event ordering scheduler-dependent. Sensitivity/preservation classifications are scoped to this parameterization.

**Exclude when:** Need an interval activated by first arrival, preserve every occurrence, or flush pending value on source completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `drop-pending-latest-and-complete-on-data` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| Monitoring | release fresh latest value on periodic clock ticks | Rapid sensor readings and a 1 s sampling clock | At each clock tick emit the freshest unsampled reading, if any; no stale repetition. |

## Related behavior

- [sample](sample.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [debounceTime](debounceTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [delay](delay.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.sampleTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sampleTime.ts) — implementation blob `e4af047801fba8560d9748647143a08410000fee`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/sampleTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-14 tests authored. Runtime CI status recorded separately in OP-14 report; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
