# Signal a failure on subscription

**Reactive Knowledge Unit** · `source.throwError`

> Describe a sequence whose only message is a failure.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Signal a failure on subscription |
| **Transformation** | Turn a supplied reason or a function that creates one into an error signal. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A function that supplies the failure reason, or a reason given directly. No input sequence is needed. |
| **Output** | No values. The error ends the subscription. |
| **Control** | Each subscription requests a failure reason once, unless a scheduled request is cancelled first. |
| **Time dependency** | Normally create and deliver the failure synchronously. The optional scheduler can move both steps into a zero-delay action. |
| **Internal state** | Remember how to obtain the reason and, if needed, the pending action. No value history is kept. |
| **Sharing** | Each subscriber runs the function independently. A reason supplied directly is reused across subscriptions. |
| **Cancellation** | Closing before a queued action runs prevents both creation and delivery. Delaying only delivery leaves creation at subscription time. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Create a fresh error inside the function to give each subscriber its own failure. To send a function itself as the reason, return it from another function.

**Decision:** Choose this when a branch must return a sequence that fails as soon as it starts.

**Completion:** There is no normal completion. Cancelling a pending action is silent.

**Failure:** A reason returned by the function reaches the consumer as an error. If the function throws during ordinary subscription, the consumer receives that exception. Inside a deferred action the exception can escape through the scheduler instead.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:throwError` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Error |
| **Variant** | Signal failure on subscription |
| **Parameterization** | throwError(() => error) returns Observable<never>. Passing a direct error value or a scheduler is deprecated. A function argument is treated as a factory. To signal a function as the error, return it from another function. |
| **Reviewed scope** | Factory form without a scheduler. Each subscription immediately produces a single error with no next or complete and no shared execution. |
| **Validation status** | reviewed |

**Canonical behavior:** Call the factory once per subscription and signal its return value as the error. A synchronous factory exception also reaches the error channel. No values or normal completion are sent. A fresh error object requires the factory to create one each time.

**Qualification:** The default error occurs before subscribe returns. There is no pending work to cancel. The deprecated scheduler form schedules the factory and delivery together at delay zero. Cancelling a deferred action prevents evaluation. A throw inside that action can escape through the scheduler. Using observeOn instead schedules delivery only.

**Select when:** Start a sequence that signals an error as soon as a consumer subscribes.

**Exclude when:** Use throwIfEmpty if the decision requires observing an input to completion. To deliver an Error as a normal value, use of.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `signal-error` |
| **State lifetime** | `per-subscription` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-05.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/static-errors.test.ts).

## Completion profile

There is no normal completion. The source signals an error without sending a value. Cancelling pending scheduled work is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `notApplicable` |
| **Condition** | `notApplicable` |
| **Action** | `notApplicable` |
| **Knowledge** | `notApplicable` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Request validation | Reject a missing identifier on each connection | Two consumers subscribe at different times to a factory creating a new error. | Each receives its own error during subscription. Neither receives a value or completion. |

## Related behavior

- [throwIfEmpty](throwIfEmpty.md) — contrast. An empty completion triggers throwIfEmpty. The error source needs no incoming values or completion.
- [rxjs:of](source-of.md) — contrast. An Error passed to of is an ordinary next value. The error source sends a terminal notification instead.
- [rxjs:onErrorResumeNext](source-onErrorResumeNext.md) — contrast. An error source ends its own connection. A surrounding onErrorResumeNext can consume that failure and continue.
- [rxjs:empty](source-empty.md) — contrast. Both send no next. An error ends the sequence as a failure, while empty completion can release a later input.
- [rxjs:never](source-never.md) — contrast. The silent connection remains open. The error source ends immediately.
- [rxjs:NEVER](source-constant-never.md) — contrast. NEVER remains open without an error; throwError terminates with an error.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.throwError`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/throwError.ts) — implementation blob `a307f5ad9558887cd8ac2f8f12c9da05204458b0`.
- [src/internal/util/isFunction.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isFunction.ts) · `2715f07528752ca4caac48de69a0bee74402c408`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/Subscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscriber.ts) · `4a96c0e9e87043c31d7cc4eb0bc4465efa4bc40b`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/throwError-spec.ts).
- **Validation note:** SRC-05 checks scoped behavior in RxJS 7.8.2. The graph has no implementation node for this root function. The source strategy is local. The legacy profile matches by name only.

[← Catalog](README.md) · [RKU project](../README.md)
