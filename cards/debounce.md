# Release the latest value after its selected quiet boundary

**Reactive Knowledge Unit** · `operator.debounce`

> Release the latest value when its selected quiet boundary signals.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Quiet |
| **Transformation** | Temporal gating — retain only latest pending value and renew selected control on each arrival. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source; duration selector returns a Control Source. |
| **Output** | T* — selected original values, released by current control next or data completion. |
| **Control** | Dynamic duration selector(value); closing next triggers release, closing complete alone does not. |
| **Time dependency** | Every data next replaces the pending value and duration connection. No scheduler introduced by operator. |
| **Internal state** | One pending value, presence flag and active duration connection. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | New data cancels prior control; downstream cancellation closes data and control without flush. Physical producer abort depends on teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On data next replace previous control and pending value, connect selected duration. On current control next release pending value and close control.

**Decision:** New arrival supersedes old boundary. Completion without next is not release; EMPTY retains pending until replacement or data completion.

**Completion:** Data completion immediately flushes pending latest, then completes; no pending means no extra value.

**Failure:** Source/control/selector error fails without flushing.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `debounce` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Quiet |
| **Variant** | Release the latest value after its selected quiet boundary |
| **Parameterization** | Required durationSelector(value): ObservableInput; each data next invokes selector. Ordinary synchronous finite controls permitted. Duration may be external signal or scheduled timer. No separate scheduler option. |
| **Reviewed scope** | Ordinary non-reentrant delivery; selected ObservableInput duration, including finite synchronous next/complete; no introduced scheduler. External physical cancellation depends on producer teardown. |
| **Validation status** | reviewed |

**Canonical behavior:** Per connection remember pending presence/value and current duration subscriber. On every Data Source next unsubscribe previous duration, overwrite pending value, invoke durationSelector(value), connect returned ObservableInput. First active duration next cancels that control, clears pending state and emits the retained value; control payload is irrelevant. Duration completion without next is ignored for release; pending remains until newer data replaces it or Data Source completes. Normal Data Source completion immediately flushes pending latest (if any) then completes, regardless of duration readiness, canceling active control. Source/control/selector error propagates without flush; downstream cancellation drops pending value and closes owned control. No scheduling or sharing introduced; selector supplies the timing or signal. Synchronous of(0) releases each value immediately; EMPTY does not release until data completes. This is quiet gating by replacement, not a guarantee of a fixed wall-clock silence unless the selected control implements it.

**Qualification:** Per connection remember pending presence/value and current duration subscriber. On every Data Source next unsubscribe previous duration, overwrite pending value, invoke durationSelector(value), connect returned ObservableInput. First active duration next cancels that control, clears pending state and emits the retained value; control payload is irrelevant. Duration completion without next is ignored for release; pending remains until newer data replaces it or Data Source completes. Normal Data Source completion immediately flushes pending latest (if any) then completes, regardless of duration readiness, canceling active control. Source/control/selector error propagates without flush; downstream cancellation drops pending value and closes owned control. No scheduling or sharing introduced; selector supplies the timing or signal. Synchronous of(0) releases each value immediately; EMPTY does not release until data completes. This is quiet gating by replacement, not a guarantee of a fixed wall-clock silence unless the selected control implements it. Scope: Ordinary non-reentrant delivery; selected ObservableInput duration, including finite synchronous next/complete; no introduced scheduler. External physical cancellation depends on producer teardown. Completion profile (0.15.0): Control completion without next is not release. Source completion establishes final pending value and flushes immediately, even if control never emits.

**Select when:** Retain the latest incoming value and release it when its newly selected duration input emits, unless a newer data value supersedes it first. Per connection remember pending presence/value and current duration subscriber. On every Data Source next unsubscribe previous duration, overwrite pending value, invoke durationSelector(value), connect returned ObservableInput. First active duration next cancels that control, clears pending state and emits the retained value; control payload is irrelevant. Duration completion without next is ignored for release; pending remains until newer data replaces it or Data Source completes. Normal Data Source completion immediately flushes pending latest (if any) then completes, regardless of duration readiness, canceling active control. Source/control/selector error propagates without flush; downstream cancellation drops pending value and closes owned control. No scheduling or sharing introduced; selector supplies the timing or signal. Synchronous of(0) releases each value immediately; EMPTY does not release until data completes. This is quiet gating by replacement, not a guarantee of a fixed wall-clock silence unless the selected control implements it. Scope: Ordinary non-reentrant delivery; selected ObservableInput duration, including finite synchronous next/complete; no introduced scheduler. External physical cancellation depends on producer teardown. Completion profile (0.15.0): Control completion without next is not release. Source completion establishes final pending value and flushes immediately, even if control never emits.

**Exclude when:** Need every value delayed independently, first-value suppression window, a boundary fixed from the first arrival, or a guarantee of actual time silence from arbitrary control inputs.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `flush-pending-latest-and-complete` |
| **Knowledge** | `data-ended-final-pending-value` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `gating` |
| **Pending delivery** | `single-latest-slot` |
| **Value sensitivity** | `yes` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live search | release the latest value after its selected quiet boundary | Search queries with dynamically selected quiet controls | Only latest pending query releases when its active control emits, or immediately on normal source completion. |

## Related behavior

- [debounceTime](debounceTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [audit](audit.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [throttle](throttle.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [switchMap](switchMap.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [sample](sample.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.debounce`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) — implementation blob `b644855524fb4ce330e2b20534be846e73ab4f6c`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/debounce-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-13 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
