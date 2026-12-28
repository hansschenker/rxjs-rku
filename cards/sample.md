# Release fresh latest value on an external signal

**Reactive Knowledge Unit** · `operator.sample`

> Observe the latest unsampled value whenever an independent signal arrives.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Sampling |
| **Transformation** | Temporal gating — select the latest unsampled occurrence at a persistent control next. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source; independent Control Source. |
| **Output** | T* — at most one fresh latest value per control next. |
| **Control** | Persistent notifier next grants permission only if a fresh value exists; payload ignored. |
| **Time dependency** | Connect data before control. A synchronous data source can finish before the control connection is attempted. The control supplies its own timing. |
| **Internal state** | Latest value and has-fresh-value flag. |
| **Sharing** | No introduced sharing or replay; state and notifier connection per subscription. |
| **Cancellation** | Close owned connections and discard pending data. A closed result prevents delivery but does not rule out notifier setup side effects. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Every data next replaces latest and sets freshness. Control next releases latest if fresh, clearing the slot and flag.

**Decision:** Freshness is occurrence-based, not payload inequality. No repeated stale value, even on multiple control ticks.

**Completion:** Data completion drops the pending value and completes immediately. The notifier may still start with a closed subscriber and run its teardown immediately. Control completion alone neither releases a value nor ends the result.

**Failure:** Data or notifier error propagates while output is active, discarding pending value.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `sample` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Sample |
| **Variant** | Release fresh latest value on an external signal |
| **Parameterization** | notifier: ObservableInput<any>; connected once per output subscription, after Data Source connection. Its timing is supplied, not imposed by sample. |
| **Reviewed scope** | Ordinary non-reentrant delivery with one persistent notifier per subscription. Includes synchronous data completion before notifier subscription. No scheduling is introduced. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect the Data Source first, then subscribe to the notifier. Each data occurrence replaces the retained value and marks it fresh, even when equal to the preceding value, null or undefined. A notifier next releases a fresh value once, clearing the flag and slot before delivery. The notifier payload is ignored. Notifier completion alone leaves the result open without another release. Data completion immediately drops any pending value and completes.

**Qualification:** In RxJS 7.8.2 a synchronous Data Source can finish before notifier subscription begins. The notifier subscription is still attempted. An Observable initializer can observe an already closed subscriber, perform side effects and immediately run its teardown. No notifier value then reaches the consumer. During active delivery, a source or notifier error propagates. Cancellation releases owned subscriptions and drops pending data. No sharing or scheduling is introduced.

**Select when:** Use a separate control signal to select the latest fresh data occurrence. Allow for notifier subscription side effects even if the data finishes synchronously.

**Exclude when:** Need old value repeated on each control tick, immediate flush on data completion, or per-value independent release.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `drop-pending-latest-and-complete-on-data` |
| **Knowledge** | `data-ended-not-control-trigger` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| User interface | release fresh latest value on an external signal | Pointer positions and an independent render-request source | At each request, deliver latest position only if a position next occurred since last release. |

## Related behavior

- [sampleTime](sampleTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [audit](audit.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [auditTime](auditTime.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [debounce](debounce.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [delayWhen](delayWhen.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.sample`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) — implementation blob `9008af2f074d906ef53debdde4d8236eadc9cb3a`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/sample-spec.ts).
- **Validation note:** The 2026-12-26 RxJS 7.8.2 tests in test/reactive.test.ts cover the ordinary scope and the documented lifetime or synchronous edge case.

[← Catalog](README.md) · [RKU project](../README.md)
