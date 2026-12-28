# Switch to a fixed replacement on a missed deadline

**Reactive Knowledge Unit** · `operator.timeoutWith`

> Continue a workflow from a fixed fallback when the preferred source misses its deadline.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Time — Deadline |
| **Transformation** | Forward original values then replacement values; the output type can be a union. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original source, deadline, fixed replacement description R*, and optional scheduler. |
| **Output** | (T \| R)* — timely source values followed by observed replacement values if expiry occurs. |
| **Control** | Positive relative duration for initial and inter-next deadlines, or valid Date for initial-only deadline; fixed replacement. |
| **Time dependency** | Scheduler governs absence-of-next decision. No deadline is imposed on the replacement. |
| **Internal state** | Original source connection, timer handle, seen count and current replacement connection. |
| **Sharing** | None introduced; fixed replacement may itself have independent cold or shared semantics. |
| **Cancellation** | Cancel original connection before activating replacement; downstream cancellation releases current owned connection and timer. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward timely source next. Reset timer after applicable next. On expiry close original connection and subscribe once to replacement; forward its notifications.

**Decision:** Expiry—not an ordinary source error or normal completion—selects replacement. Absolute Date checks first value only.

**Completion:** Complete on original completion before expiry or on replacement completion after expiry.

**Failure:** Original source error before expiry or replacement error after expiry propagates. No built-in TimeoutError on expiry itself.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `timeoutWith` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Deadline |
| **Variant** | replaceOnTimeout |
| **Parameterization** | due: positive finite number \| valid Date; switchTo: fixed truthy ObservableInput<R>; scheduler?: SchedulerLike. Numeric migration timeout({each: due, with: () => switchTo, scheduler}); Date migration timeout({first: due, with: () => switchTo, scheduler}). |
| **Reviewed scope** | Ordinary non-reentrant positive finite numeric duration with compatible asynchronous/virtual scheduler, fixed replacement. Valid Date first-only variant qualified separately. No physical abort guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** Forward source next values while a deadline is active. A positive finite number configures a first-and-inter-next relative deadline; a valid Date configures only an absolute first-value deadline. Each source next cancels the previous timer and, for positive numeric each, rearms it. If the deadline expires, unsubscribe the original source before connecting once to the fixed replacement ObservableInput. Forward replacement next/error/complete; the original timeout does not monitor the replacement. If original source completes or errors before expiry, propagate that terminal and tear down the timer without switching. Output cancellation detaches current owned source or replacement and timer. Scheduler defaults to asyncScheduler; explicit scheduler governs deadline. No introduced sharing. A fixed replacement is captured once, not produced by a timeout-info factory, and may be cold, live or an already-executing Promise. Runtime construction rejects falsy replacement or missing/invalid due argument; scope excludes nonpositive durations, exact-deadline ties and unusual scheduler reentrancy. The general timeout implementation's lastValue diagnostic issue does not expose diagnostic data through this fixed replacement wrapper.

**Qualification:** Forward source next values while a deadline is active. A positive finite number configures a first-and-inter-next relative deadline; a valid Date configures only an absolute first-value deadline. Each source next cancels the previous timer and, for positive numeric each, rearms it. If the deadline expires, unsubscribe the original source before connecting once to the fixed replacement ObservableInput. Forward replacement next/error/complete; the original timeout does not monitor the replacement. If original source completes or errors before expiry, propagate that terminal and tear down the timer without switching. Output cancellation detaches current owned source or replacement and timer. Scheduler defaults to asyncScheduler; explicit scheduler governs deadline. No introduced sharing. A fixed replacement is captured once, not produced by a timeout-info factory, and may be cold, live or an already-executing Promise. Runtime construction rejects falsy replacement or missing/invalid due argument; scope excludes nonpositive durations, exact-deadline ties and unusual scheduler reentrancy. The general timeout implementation's lastValue diagnostic issue does not expose diagnostic data through this fixed replacement wrapper. Scope: Ordinary non-reentrant positive finite numeric duration with compatible asynchronous/virtual scheduler, fixed replacement. Valid Date first-only variant qualified separately. No physical abort guarantee.

**Select when:** Switch once to a fixed replacement when the source misses its deadline. Ordinary non-reentrant positive finite numeric duration with compatible asynchronous/virtual scheduler, fixed replacement. Valid Date first-only variant qualified separately. No physical abort guarantee.

**Exclude when:** Need default timeout error, arbitrary source-error recovery, a dynamic timeout-info-dependent fallback or repeated fallback deadlines.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-replacement` |
| **Condition** | `active-primary-or-replacement-completes` |
| **Action** | `cancel-deadline-and-propagate` |
| **Knowledge** | `active-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `deadline` |
| **Target** | `fixed-replacement` |
| **Permission** | `scheduled-deadline` |
| **Budget** | `single-switch` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Backup data source | Use fallback data if the preferred source becomes too slow. | Source values, time deadline, fixed replacement workflow | Forward timely source values and, at expiry, close that subscription and connect once to fallback. |

## Related behavior

- [timeout](timeout.md) — contrast parameterization and control policy. Need default TimeoutError or a selected replacement factory.
- [catchError](catchError.md) — contrast continuation trigger. Replace when an actual source error occurs.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.timeoutWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeoutWith.ts) — implementation blob `1a4d0ca97ee9d92be057d3b5243a37ee6af6360f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/timeoutWith-spec.ts).
- **Validation note:** Pinned 7.8.2 source and upstream scenarios reviewed. OP-19 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Deprecated API remains available in pinned version.

[← Catalog](README.md) · [RKU project](../README.md)
