# Reconnect to the same source after error

**Reactive Knowledge Unit** · `operator.retry`

> Start another subscription to the same source after failure within a retry budget.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Recovery — Retry |
| **Transformation** | Preserve observed values across attempts; a cold source may reproduce values and effects. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description plus retry budget and optional delay policy. |
| **Output** | T* — concatenated observed prefixes from attempted executions. |
| **Control** | Failure triggers budget check; optional per-error control grants permission by first next. |
| **Time dependency** | Immediate by default. Fixed delay introduces timer scheduling; selected control timing belongs to its source. |
| **Internal state** | Used retry count, active attempt and optional pending permission subscription. |
| **Sharing** | None introduced; each output owns its attempts and budget. Reconnection does not imply producer restart for live sources. |
| **Cancellation** | Detach active attempt or pending permission; do not initiate another retry. Already delivered values remain. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward every observed value; on error reconnect if budget permits, optionally waiting for permission.

**Decision:** Budget counts additional attempts; zero retries means one initial connection. Optional reset on any data next replenishes budget, not just successful completion.

**Completion:** Normal source completion ends workflow. Empty delay control completion also ends it in that variant.

**Failure:** Exhausted budget propagates last source error. Delay selector or control errors terminate.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `retry` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Retry |
| **Variant** | reconnectOnError |
| **Parameterization** | number or {count=Infinity, delay?: number \| (error, retryCount) => ObservableInput, resetOnSuccess=false}. |
| **Reviewed scope** | Default immediate nonnegative integer or infinite retry count and resetOnSuccess=false; reset and numeric/selected delay variants separately qualified. Ordinary non-reentrant attempts; no guarantee of eventual success or exactly-once effects. |
| **Validation status** | reviewed |

**Canonical behavior:** Forward next from every attempt. On error, compare the used retry count to the configured limit; if allowed, increment it and reconnect to the same source description after releasing the failed subscription. count is the number of additional subscriptions, default Infinity; count <= 0 is identity. Normal completion ends output. Exhaustion propagates the last source error. Optional resetOnSuccess resets the retry counter on every next, not only normal completion. Optional numeric delay uses timer; delay(error, retryCount) selects a per-error notifier. Its first next grants reconnection and unsubscribes it, empty completion completes output, notifier error fails output. Cancel active source or pending delay with the output. Prior delivered values remain; cold execution may reproduce values/effects and hot execution need not restart. No sharing; default immediate retry introduces no scheduled work. Unbounded synchronous failure can exhaust the stack.

**Qualification:** Forward next from every attempt. On error, compare the used retry count to the configured limit; if allowed, increment it and reconnect to the same source description after releasing the failed subscription. count is the number of additional subscriptions, default Infinity; count <= 0 is identity. Normal completion ends output. Exhaustion propagates the last source error. Optional resetOnSuccess resets the retry counter on every next, not only normal completion. Optional numeric delay uses timer; delay(error, retryCount) selects a per-error notifier. Its first next grants reconnection and unsubscribes it, empty completion completes output, notifier error fails output. Cancel active source or pending delay with the output. Prior delivered values remain; cold execution may reproduce values/effects and hot execution need not restart. No sharing; default immediate retry introduces no scheduled work. Unbounded synchronous failure can exhaust the stack. Scope: Default immediate nonnegative integer or infinite retry count and resetOnSuccess=false; reset and numeric/selected delay variants separately qualified. Ordinary non-reentrant attempts; no guarantee of eventual success or exactly-once effects.

**Select when:** Reconnect to the same source after failure, within a retry budget. Forward next from every attempt. On error, compare the used retry count to the configured limit; if allowed, increment it and reconnect to the same source description after releasing the failed subscription. count is the number of additional subscriptions, default Infinity; count <= 0 is identity. Normal completion ends output. Exhaustion propagates the last source error. Optional resetOnSuccess resets the retry counter on every next, not only normal completion. Optional numeric delay uses timer; delay(error, retryCount) selects a per-error notifier. Its first next grants reconnection and unsubscribes it, empty completion completes output, notifier error fails output. Cancel active source or pending delay with the output. Prior delivered values remain; cold execution may reproduce values/effects and hot execution need not restart. No sharing; default immediate retry introduces no scheduled work. Unbounded synchronous failure can exhaust the stack. Scope: Default immediate nonnegative integer or infinite retry count and resetOnSuccess=false; reset and numeric/selected delay variants separately qualified. Ordinary non-reentrant attempts; no guarantee of eventual success or exactly-once effects.

**Exclude when:** Need to reconnect after normal completion, choose an alternate source on failure, or share an error-stream notifier across attempts.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `error` |
| **Target** | `same-source` |
| **Permission** | `budget-immediate` |
| **Budget** | `additional-reconnections` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Network request | Reconnect to the same source after failure, within a retry budget. | Cold request description with bounded retries | On failure start a fresh subscription, keep previously delivered values, stop when successful or exhausted. |

## Related behavior

- [catchError](catchError.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeat](repeat.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [onErrorResumeNextWith](onErrorResumeNextWith.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retryWhen](retryWhen.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.retry`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts) — implementation blob `dbb5164315fa86140fa52ce5182e9227315ef1bc`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/retry-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-16 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
