# Measure elapsed time between data occurrences

**Reactive Knowledge Unit** · `operator.timeInterval`

> Measure interarrival time without intentionally changing delivery timing.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Measure |
| **Transformation** | Time annotation — pair original value with elapsed interval. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and a clock. |
| **Output** | (T × duration)* — original values paired with elapsed intervals. |
| **Control** | Clock readings at connection and on each data next. |
| **Time dependency** | First interval from connection; subsequent intervals from previous observation. No scheduled work. |
| **Internal state** | Previous clock reading, initialized per connection and replaced on each next. |
| **Sharing** | None introduced; each connection owns its previous reading. |
| **Cancellation** | Disconnect source immediately; no pending delivery actions. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Read clock before connection. Read clock on every next, calculate current minus previous, update previous, emit value with elapsed time.

**Decision:** Zero or negative differences are possible with identical or nonmonotonic readings; clock units are provider-dependent.

**Completion:** Source completion propagates immediately; empty input yields no measurement.

**Failure:** Source or clock-read failure terminates the workflow; no final annotation.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `timeInterval` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Measure |
| **Variant** | Annotate with elapsed interval |
| **Parameterization** | scheduler: SchedulerLike = asyncScheduler; only now() is used. |
| **Reviewed scope** | Ordinary non-reentrant delivery, finite readable clock; clock units and monotonicity are provider-dependent. |
| **Validation status** | reviewed |

**Canonical behavior:** Read scheduler.now() immediately before connecting the Data Source, then on each next. Emit a TimeInterval object containing the unchanged original value and interval = current reading minus previous reading; update the previous reading before downstream delivery. The first interval is measured from connection, not from a previous next. Empty input emits no measurement. Same-clock readings can give zero; a nonmonotonic clock can give negative differences. This reads time without scheduling any work or delaying notifications. Normal completion/error propagate immediately; cancellation disconnects source. State and measurements are per subscription.

**Qualification:** Read scheduler.now() immediately before connecting the Data Source, then on each next. Emit a TimeInterval object containing the unchanged original value and interval = current reading minus previous reading; update the previous reading before downstream delivery. The first interval is measured from connection, not from a previous next. Empty input emits no measurement. Same-clock readings can give zero; a nonmonotonic clock can give negative differences. This reads time without scheduling any work or delaying notifications. Normal completion/error propagate immediately; cancellation disconnects source. State and measurements are per subscription. Scope: Ordinary non-reentrant delivery, finite readable clock; clock units and monotonicity are provider-dependent.

**Select when:** Measure the elapsed time between successive data occurrences, starting at connection. Read scheduler.now() immediately before connecting the Data Source, then on each next. Emit a TimeInterval object containing the unchanged original value and interval = current reading minus previous reading; update the previous reading before downstream delivery. The first interval is measured from connection, not from a previous next. Empty input emits no measurement. Same-clock readings can give zero; a nonmonotonic clock can give negative differences. This reads time without scheduling any work or delaying notifications. Normal completion/error propagate immediately; cancellation disconnects source. State and measurements are per subscription. Scope: Ordinary non-reentrant delivery, finite readable clock; clock units and monotonicity are provider-dependent.

**Exclude when:** Need absolute observation time or a scheduling boundary, rather than elapsed differences.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/8b9db015d2276b208d4131001dfb41b687cee0c2/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `measurement` |
| **Pending delivery** | `none` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `non-lossy-on-normal-drain` |
| **Measurement policy** | `elapsed-since-connection-or-previous-next` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | measure interarrival time | Readings at t=10, 30, 35 after connection at t=0 | Original readings paired with intervals 10, 20, 5. |

## Related behavior

- [timestamp](timestamp.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [observeOn](observeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/8b9db015d2276b208d4131001dfb41b687cee0c2/knowledge/rkus.json) — record `operator.timeInterval`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeInterval.ts) — implementation blob `6a58ab220912d2c0d69d580947292792fb11180e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/timeInterval-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test cases inspected; scoped OP-15 native tests authored. CI status recorded separately; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
