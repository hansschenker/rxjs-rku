# Reconnect on error under persistent control

**Reactive Knowledge Unit** · `operator.retryWhen`

> Reconnect after failure according to a control workflow that may remember previous failures.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Recovery — Retry |
| **Transformation** | Preserve observed values across control-permitted attempts. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description and error-to-permission workflow. |
| **Output** | T* — observed values across attempts. |
| **Control** | First error creates persistent error stream and invokes notifier factory. Each error flows into that stream; control next grants reconnection. |
| **Time dependency** | Control notification timing determines subsequent activation; no scheduling introduced by this stage. |
| **Internal state** | Persistent error channel, control connection and current attempt handles. |
| **Sharing** | None introduced across output connections; one persistent control workflow per output after first error. |
| **Cancellation** | Detach owned source and control subscriptions; no further downstream notification. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward next; publish failure to the persistent error stream; reconnect on control next.

**Decision:** Scoped to error-correlated permission; independent unsolicited control next can start overlapping attempts. No built-in retry count or one-shot control renewal.

**Completion:** Normal source completion or control completion ends output.

**Failure:** Notifier selector or control error terminates output; source failure is sent to control.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `retryWhen` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Retry |
| **Variant** | reconnectOnErrorWhen |
| **Parameterization** | notifier(errors$: Observable<any>) → ObservableInput<any>; invoked once lazily after first failure. Deprecated. |
| **Reviewed scope** | Error-correlated control: at most one permission per error and no unsolicited permissions while an attempt is active; ordinary non-reentrant delivery. Unsolicited control overlap is source-reviewed separately. Deprecated in 7.8.2; JSDoc says removal v9 or v10, use retry delay instead. No exact migration equivalence assumed. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect original Data Source and forward next. On first error create a Subject of errors, invoke notifier(errors$) once and subscribe to its returned ObservableInput, then send the error to the Subject. Each subsequent source error enters the same control workflow. Control next initiates a new subscription to the same source; synchronous retry is deferred until the initial subscription call returns so teardown occurs first. Control complete completes output; control error or selector failure errors output. A normal source completion completes output without requiring control completion. Output cancellation detaches owned source and control subscriptions. No introduced scheduler or sharing across output subscribers. The notifier is persistent, not a per-error one-shot. Arbitrary independent notifier next events can start additional subscriptions while an attempt is active; no intrinsic serialization or one-next-per-error guard. Migration to retry({delay:...}) requires checking differences in control lifetime, error-stream state, budget and terminal behavior.

**Qualification:** Connect original Data Source and forward next. On first error create a Subject of errors, invoke notifier(errors$) once and subscribe to its returned ObservableInput, then send the error to the Subject. Each subsequent source error enters the same control workflow. Control next initiates a new subscription to the same source; synchronous retry is deferred until the initial subscription call returns so teardown occurs first. Control complete completes output; control error or selector failure errors output. A normal source completion completes output without requiring control completion. Output cancellation detaches owned source and control subscriptions. No introduced scheduler or sharing across output subscribers. The notifier is persistent, not a per-error one-shot. Arbitrary independent notifier next events can start additional subscriptions while an attempt is active; no intrinsic serialization or one-next-per-error guard. Migration to retry({delay:...}) requires checking differences in control lifetime, error-stream state, budget and terminal behavior. Scope: Error-correlated control: at most one permission per error and no unsolicited permissions while an attempt is active; ordinary non-reentrant delivery. Unsolicited control overlap is source-reviewed separately. Deprecated in 7.8.2; JSDoc says removal v9 or v10, use retry delay instead. No exact migration equivalence assumed.

**Select when:** Reconnect after failure when a persistent error-control workflow grants permission. Connect original Data Source and forward next. On first error create a Subject of errors, invoke notifier(errors$) once and subscribe to its returned ObservableInput, then send the error to the Subject. Each subsequent source error enters the same control workflow. Control next initiates a new subscription to the same source; synchronous retry is deferred until the initial subscription call returns so teardown occurs first. Control complete completes output; control error or selector failure errors output. A normal source completion completes output without requiring control completion. Output cancellation detaches owned source and control subscriptions. No introduced scheduler or sharing across output subscribers. The notifier is persistent, not a per-error one-shot. Arbitrary independent notifier next events can start additional subscriptions while an attempt is active; no intrinsic serialization or one-next-per-error guard. Migration to retry({delay:...}) requires checking differences in control lifetime, error-stream state, budget and terminal behavior. Scope: Error-correlated control: at most one permission per error and no unsolicited permissions while an attempt is active; ordinary non-reentrant delivery. Unsolicited control overlap is source-reviewed separately. Deprecated in 7.8.2; JSDoc says removal v9 or v10, use retry delay instead. No exact migration equivalence assumed.

**Exclude when:** Need per-error isolated notifier lifetime, a simple bounded retry or retry only after normal completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-control-completes` |
| **Action** | `propagate-and-release-control` |
| **Knowledge** | `data-ended-or-control-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `error` |
| **Target** | `same-source` |
| **Permission** | `persistent-error-notifier` |
| **Budget** | `control-defined` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Connectivity recovery | Reconnect after failure when a persistent error-control workflow grants permission. | Source description plus error-to-control workflow | Publish each failure into the control workflow and reconnect on permission; control completion ends output and control error fails it. |

## Related behavior

- [catchError](catchError.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retry](retry.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeat](repeat.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [onErrorResumeNextWith](onErrorResumeNextWith.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeatWhen](repeatWhen.md) — contrast continuation trigger or permission. Repeat a completed execution when a persistent completion-control workflow grants permission.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.retryWhen`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retryWhen.ts) — implementation blob `0b83ad653959c5cdb982521e200be649ce48ae43`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/retryWhen-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-16 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
