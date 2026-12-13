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
| **Time dependency** | Data connection first, control connection second; no introduced scheduling; control timing independent of data arrival. |
| **Internal state** | Latest value and has-fresh-value flag. |
| **Sharing** | No introduced sharing or replay; state and notifier connection per subscription. |
| **Cancellation** | Close owned data and control connections without pending flush. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Every data next replaces latest and sets freshness. Control next releases latest if fresh, clearing the slot and flag.

**Decision:** Freshness is occurrence-based, not payload inequality. No repeated stale value, even on multiple control ticks.

**Completion:** Data completion drops unsampled latest and completes immediately. Control completion alone neither releases nor terminates.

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
| **Reviewed scope** | Ordinary non-reentrant delivery; persistent ObservableInput notifier, independent of Data Source activation. No scheduler introduced by operator. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect Data Source first, then the persistent notifier (conversion via innerFrom). Every Data Source next sets hasValue and overwrites lastValue; control next emits retained value only if hasValue, clearing flag and slot before delivery. Payload of notifier is ignored. Equal, null or undefined data values count as fresh on each next; empty ticks do not repeat old data. Notifier complete alone does not emit or terminate output; later data can be retained but no further control next from that connection is possible. Normal Data Source completion completes immediately without final sample and releases notifier. A finite synchronous source may complete before notifier has an opportunity to deliver; source-first connection order is important. Source/control error propagates immediately, cancellation drops pending and disconnects owned connections. No scheduling or sharing introduced.

**Qualification:** Connect Data Source first, then the persistent notifier (conversion via innerFrom). Every Data Source next sets hasValue and overwrites lastValue; control next emits retained value only if hasValue, clearing flag and slot before delivery. Payload of notifier is ignored. Equal, null or undefined data values count as fresh on each next; empty ticks do not repeat old data. Notifier complete alone does not emit or terminate output; later data can be retained but no further control next from that connection is possible. Normal Data Source completion completes immediately without final sample and releases notifier. A finite synchronous source may complete before notifier has an opportunity to deliver; source-first connection order is important. Source/control error propagates immediately, cancellation drops pending and disconnects owned connections. No scheduling or sharing introduced. Scope: Ordinary non-reentrant delivery; persistent ObservableInput notifier, independent of Data Source activation. No scheduler introduced by operator. Sensitivity/preservation classifications are scoped to this parameterization.

**Select when:** On each Control Source next, emit the most recent Data Source value only if a new data occurrence arrived since the last release. Connect Data Source first, then the persistent notifier (conversion via innerFrom). Every Data Source next sets hasValue and overwrites lastValue; control next emits retained value only if hasValue, clearing flag and slot before delivery. Payload of notifier is ignored. Equal, null or undefined data values count as fresh on each next; empty ticks do not repeat old data. Notifier complete alone does not emit or terminate output; later data can be retained but no further control next from that connection is possible. Normal Data Source completion completes immediately without final sample and releases notifier. A finite synchronous source may complete before notifier has an opportunity to deliver; source-first connection order is important. Source/control error propagates immediately, cancellation drops pending and disconnects owned connections. No scheduling or sharing introduced. Scope: Ordinary non-reentrant delivery; persistent ObservableInput notifier, independent of Data Source activation. No scheduler introduced by operator. Sensitivity/preservation classifications are scoped to this parameterization.

**Exclude when:** Need old value repeated on each control tick, immediate flush on data completion, or per-value independent release.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `drop-pending-latest-and-complete-on-data` |
| **Knowledge** | `data-ended-not-control-trigger` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/a5b041a81f44b7fc632ec0a86329badb16f1ca78/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/a5b041a81f44b7fc632ec0a86329badb16f1ca78/knowledge/rkus.json) — record `operator.sample`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) — implementation blob `9008af2f074d906ef53debdde4d8236eadc9cb3a`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/sample-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-14 tests authored. Runtime CI status recorded separately in OP-14 report; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
