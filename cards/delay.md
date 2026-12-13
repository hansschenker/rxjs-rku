# Shift every occurrence by a fixed duration or due date

**Reactive Knowledge Unit** · `operator.delay`

> Postpone delivery of every occurrence, not select a subset.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Delay |
| **Transformation** | Temporal shifting — preserve occurrences under normal drain, change their delivery time. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and fixed relative duration or absolute due date. |
| **Output** | T* — captured original occurrences, each at its scheduled release. |
| **Control** | Independent one-shot timer Control Source for each data next; timer next releases the captured value. |
| **Time dependency** | Relative duration measured per arrival; absolute due date measured at each timer connection. Finite progressing scheduler scoped. |
| **Internal state** | Separate pending value/timer lifetimes and data-completion/drain state. |
| **Sharing** | No introduced sharing or replay; timers owned per output connection. |
| **Cancellation** | Close source and every pending timer without final flush. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On each data next capture value and activate its timer independently of other pending values.

**Decision:** No busy suppression or latest replacement. Fixed numeric waits retain order in ordinary ordered scheduler scope; absolute due dates may coalesce deliveries. Negative or past due means zero positive wait, not necessarily synchronous.

**Completion:** Normal source completion waits for pending timers; empty input completes immediately.

**Failure:** Source error is immediate and cancels pending timers.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `delay` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Delay |
| **Variant** | Shift every data occurrence by a fixed duration or due date |
| **Parameterization** | due: number \| Date; scheduler: SchedulerLike = asyncScheduler. Finite waits and progressing scheduler required for drain. |
| **Reviewed scope** | Finite numeric duration or valid Date, standard async or virtual scheduler, ordinary non-reentrant delivery. Non-lossy during normal uninterrupted execution with progressing scheduler. |
| **Validation status** | reviewed |

**Canonical behavior:** Builds a lazy timer(due, scheduler) description and delegates to delayWhen(() => duration). Source subscribes immediately; every source next connects its own timer, capturing original payload. For a numeric delay, each timer is relative to that arrival; for Date, each timer computes time remaining until common absolute due date at its own connection. Negative numeric or past absolute due becomes zero scheduled delay, not guaranteed synchronous delivery. Concurrent waits do not replace or suppress each other. Under standard ordered async/virtual scheduler, fixed numeric duration preserves occurrence order and relative spacing in virtual time; absolute Date can coalesce multiple earlier arrivals at one due time. Normal Data Source completion waits for all timers to release and drain; empty input completes immediately, not after a delay. Source error is immediate and cancels pending timers; explicit cancellation also discards pending values. No implicit sharing; timers and captured values owned by output subscription. Not equivalent to observeOn(delay) because terminal handling differs.

**Qualification:** Builds a lazy timer(due, scheduler) description and delegates to delayWhen(() => duration). Source subscribes immediately; every source next connects its own timer, capturing original payload. For a numeric delay, each timer is relative to that arrival; for Date, each timer computes time remaining until common absolute due date at its own connection. Negative numeric or past absolute due becomes zero scheduled delay, not guaranteed synchronous delivery. Concurrent waits do not replace or suppress each other. Under standard ordered async/virtual scheduler, fixed numeric duration preserves occurrence order and relative spacing in virtual time; absolute Date can coalesce multiple earlier arrivals at one due time. Normal Data Source completion waits for all timers to release and drain; empty input completes immediately, not after a delay. Source error is immediate and cancels pending timers; explicit cancellation also discards pending values. No implicit sharing; timers and captured values owned by output subscription. Not equivalent to observeOn(delay) because terminal handling differs. Scope: Finite numeric duration or valid Date, standard async or virtual scheduler, ordinary non-reentrant delivery. Non-lossy during normal uninterrupted execution with progressing scheduler. Sensitivity/preservation classifications are scoped to this parameterization.

**Select when:** Retain every source occurrence until its scheduled release, without suppressing arrivals because another occurrence is waiting. Builds a lazy timer(due, scheduler) description and delegates to delayWhen(() => duration). Source subscribes immediately; every source next connects its own timer, capturing original payload. For a numeric delay, each timer is relative to that arrival; for Date, each timer computes time remaining until common absolute due date at its own connection. Negative numeric or past absolute due becomes zero scheduled delay, not guaranteed synchronous delivery. Concurrent waits do not replace or suppress each other. Under standard ordered async/virtual scheduler, fixed numeric duration preserves occurrence order and relative spacing in virtual time; absolute Date can coalesce multiple earlier arrivals at one due time. Normal Data Source completion waits for all timers to release and drain; empty input completes immediately, not after a delay. Source error is immediate and cancels pending timers; explicit cancellation also discards pending values. No implicit sharing; timers and captured values owned by output subscription. Not equivalent to observeOn(delay) because terminal handling differs. Scope: Finite numeric duration or valid Date, standard async or virtual scheduler, ordinary non-reentrant delivery. Non-lossy during normal uninterrupted execution with progressing scheduler. Sensitivity/preservation classifications are scoped to this parameterization.

**Exclude when:** Need drop/supersession, per-value selected release control, delay subscription itself, or defer errors/empty completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-per-value-control-completes` |
| **Action** | `mark-data-ended-or-release-wait-and-check-drain` |
| **Knowledge** | `data-ended-or-value-wait-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `shifting` |
| **Pending delivery** | `independent-per-value-controls` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `non-lossy-on-normal-drain` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Simulation | postpone each value without dropping it | Every input event and fixed 200 ms latency | Every occurrence delivered 200 ms later on virtual clock; normal completion waits for last delivery. |

## Related behavior

- [delayWhen](delayWhen.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sampleTime](sampleTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [debounceTime](debounceTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [observeOn](observeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [subscribeOn](subscribeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.delay`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delay.ts) — implementation blob `47fae4986939d977df93dbb0adbc51dfec6d63cb`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/delay-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-14 tests authored. Runtime CI status recorded separately in OP-14 report; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
