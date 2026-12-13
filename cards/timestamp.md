# Annotate data occurrences with observation time

**Reactive Knowledge Unit** · `operator.timestamp`

> Record the observation time of each value without intentionally changing its delivery time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Measure |
| **Transformation** | Time annotation — pair original value with current clock reading. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and clock provider. |
| **Output** | (T × time)* — original values paired with observation timestamp. |
| **Control** | Read current clock on each observed data next. |
| **Time dependency** | Stage-local observation time, not necessarily original event-production time. No scheduling. |
| **Internal state** | No previous clock reading or domain state required. |
| **Sharing** | None introduced; source execution policy remains unchanged. |
| **Cancellation** | Disconnect source; no pending delivery actions. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On each next read clock and emit original value with the current timestamp.

**Decision:** No initial clock read and no elapsed difference. Moving this stage across scheduling changes observed time.

**Completion:** Propagate source completion; empty input does not read clock.

**Failure:** Source or clock-read failure terminates the workflow.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `timestamp` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Measure |
| **Variant** | Annotate with current observation time |
| **Parameterization** | timestampProvider: TimestampProvider = dateTimestampProvider; now(): number. |
| **Reviewed scope** | Ordinary non-reentrant delivery with a readable timestamp provider; numeric clock origin and units are provider-dependent. |
| **Validation status** | reviewed |

**Canonical behavior:** Map each Data Source next to a plain object { value, timestamp: timestampProvider.now() }. No initial clock read is required and no previous time is retained; map internally keeps its unused projection index. The original value reference is preserved. Timestamp reflects the point of observation in this pipeline, not necessarily when the underlying event originally occurred; moving this stage across scheduling changes what it measures. The default is dateTimestampProvider (Date.now unless delegated), not an introduced async scheduling action. No scheduled work, filtering, sharing or replay. Empty input completes without a clock reading; completion/error propagate and cancellation detaches source.

**Qualification:** Map each Data Source next to a plain object { value, timestamp: timestampProvider.now() }. No initial clock read is required and no previous time is retained; map internally keeps its unused projection index. The original value reference is preserved. Timestamp reflects the point of observation in this pipeline, not necessarily when the underlying event originally occurred; moving this stage across scheduling changes what it measures. The default is dateTimestampProvider (Date.now unless delegated), not an introduced async scheduling action. No scheduled work, filtering, sharing or replay. Empty input completes without a clock reading; completion/error propagate and cancellation detaches source. Scope: Ordinary non-reentrant delivery with a readable timestamp provider; numeric clock origin and units are provider-dependent.

**Select when:** Attach the current observation time to every data occurrence. Map each Data Source next to a plain object { value, timestamp: timestampProvider.now() }. No initial clock read is required and no previous time is retained; map internally keeps its unused projection index. The original value reference is preserved. Timestamp reflects the point of observation in this pipeline, not necessarily when the underlying event originally occurred; moving this stage across scheduling changes what it measures. The default is dateTimestampProvider (Date.now unless delegated), not an introduced async scheduling action. No scheduled work, filtering, sharing or replay. Empty input completes without a clock reading; completion/error propagate and cancellation detaches source. Scope: Ordinary non-reentrant delivery with a readable timestamp provider; numeric clock origin and units are provider-dependent.

**Exclude when:** Need elapsed time between arrivals or want to schedule delivery.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `measurement` |
| **Pending delivery** | `none` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `non-lossy-on-normal-drain` |
| **Measurement policy** | `current-observation-time` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | record observation timestamp | Readings observed at clock t=100, 120, 125 | Objects with original readings and timestamps 100, 120, 125. |

## Related behavior

- [timeInterval](timeInterval.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [observeOn](observeOn.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/knowledge/rkus.json) — record `operator.timestamp`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timestamp.ts) — implementation blob `bb388de0de5acd49f97f9d16d8809be60ab38a6f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/timestamp-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test cases inspected; scoped OP-15 native tests authored. CI status recorded separately; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
