# Replace a failed execution

**Reactive Knowledge Unit** · `operator.catchError`

> Continue after failure with a selected replacement rather than automatically restart the original execution.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Recovery — Replace |
| **Transformation** | Preserve observed primary values; after failure forward replacement values, potentially of another type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and an error-dependent replacement selector. |
| **Output** | (T ∪ R)* — observed primary prefix followed by replacement values if failure occurs. |
| **Control** | Primary error activates selector; its returned source description supplies replacement execution. |
| **Time dependency** | Terminal-event driven; no introduced scheduling. Replacement connects after failed subscription release. |
| **Internal state** | Current owned connection and pending selected replacement on synchronous failure. |
| **Sharing** | None introduced; recovery is per output connection. |
| **Cancellation** | Detach current owned source or replacement; no rollback of already delivered values. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward primary next; on error select and connect a replacement. Its notifications become downstream notifications.

**Decision:** Normal completion does not select replacement. Selecting the caught workflow explicitly re-enters recovery; independent replacement failures are not automatically recovered again.

**Completion:** Active primary or replacement completion ends output.

**Failure:** Primary error activates replacement; selector failure or replacement error terminates output.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `catchError` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Replace |
| **Variant** | replaceOnError |
| **Parameterization** | selector(error, caught) → ObservableInput<R>; returning caught explicitly re-enters recovery. |
| **Reviewed scope** | Ordinary non-reentrant primary and replacement delivery; independent fallback, with returning caught separately qualified; selector may inspect error metadata, not ordinary data payload. No guarantee of physical rollback or cancellation. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect the original Data Source and forward next unchanged. On error invoke the selector(error, caught), convert its result to an ObservableInput, and connect it after releasing the failed subscription, including synchronous failure. The replacement's next, complete and error are forwarded directly; replacement failures are not automatically caught again. Returning caught explicitly re-enters the catch stage. A selector throw or invalid result errors the output. Already delivered values are not rolled back. Normal source completion is forwarded without invoking the selector. Output cancellation detaches the current owned connection; no implicit sharing or scheduling.

**Qualification:** Connect the original Data Source and forward next unchanged. On error invoke the selector(error, caught), convert its result to an ObservableInput, and connect it after releasing the failed subscription, including synchronous failure. The replacement's next, complete and error are forwarded directly; replacement failures are not automatically caught again. Returning caught explicitly re-enters the catch stage. A selector throw or invalid result errors the output. Already delivered values are not rolled back. Normal source completion is forwarded without invoking the selector. Output cancellation detaches the current owned connection; no implicit sharing or scheduling. Scope: Ordinary non-reentrant primary and replacement delivery; independent fallback, with returning caught separately qualified; selector may inspect error metadata, not ordinary data payload. No guarantee of physical rollback or cancellation.

**Select when:** Replace a failed execution with a selected fallback source. Connect the original Data Source and forward next unchanged. On error invoke the selector(error, caught), convert its result to an ObservableInput, and connect it after releasing the failed subscription, including synchronous failure. The replacement's next, complete and error are forwarded directly; replacement failures are not automatically caught again. Returning caught explicitly re-enters the catch stage. A selector throw or invalid result errors the output. Already delivered values are not rolled back. Normal source completion is forwarded without invoking the selector. Output cancellation detaches the current owned connection; no implicit sharing or scheduling. Scope: Ordinary non-reentrant primary and replacement delivery; independent fallback, with returning caught separately qualified; selector may inspect error metadata, not ordinary data payload. No guarantee of physical rollback or cancellation.

**Exclude when:** Need to reconnect to the same source automatically with a retry budget, or advance on successful completion too.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-replacement` |
| **Condition** | `active-primary-or-replacement-completes` |
| **Action** | `propagate` |
| **Knowledge** | `active-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `error` |
| **Target** | `selected-replacement` |
| **Permission** | `selector` |
| **Budget** | `notApplicable` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Data loading | Replace a failed execution with a selected fallback source. | Primary data stream and error-dependent fallback | Forward observed primary values; after failure forward fallback values. |

## Related behavior

- [retry](retry.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeat](repeat.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [onErrorResumeNextWith](onErrorResumeNextWith.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retryWhen](retryWhen.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [timeoutWith](timeoutWith.md) — contrast continuation trigger or permission. Switch once to a fixed replacement when the source misses its deadline.
- [rxjs:onErrorResumeNext](source-onErrorResumeNext.md) — contrast. An error selector can inspect the failure. A fixed continuation list discards it.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.catchError`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) — implementation blob `0e2fc6ddcd4de4f43808ef7a0c32ac4c96e996d0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/catchError-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-16 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
