# Move on after success or failure

**Reactive Knowledge Unit** · `source.onErrorResumeNext`

> Read inputs in order and keep going when one of them fails.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Error handling and recovery — Move on after success or failure |
| **Transformation** | Keep the values received from each input and suppress its error or completion along the way. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | An ordered list of sequences. |
| **Output** | Zero or more unchanged values in input order, followed by completion if the list runs out. |
| **Control** | When the active input completes or fails, release it and advance. Skip any entry that cannot be converted to a sequence. |
| **Time dependency** | No scheduling is added. An input that stays open blocks progress. A live input may lose early values while waiting its turn. |
| **Internal state** | Keep the active subscription and the position of the next input. |
| **Sharing** | Each consumer starts at the first input and advances independently. Inputs may already share work. |
| **Cancellation** | Closing stops delivery silently. In 7.8.2 teardown also advances the list, so later setup can still run with an already closed subscriber. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If A sends 1 and fails, then B sends 2 and fails, the consumer receives 1, 2 and completion. If A finishes normally, B still starts.

**Decision:** Use this only when missing data is acceptable and the consumer can safely lose all input errors.

**Completion:** Complete when the list is exhausted, including an empty list or a list in which every input fails.

**Failure:** An input failure neither erases earlier values nor reaches the consumer. The next input gets a turn without retrying the failed one.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static continuation** | `rxjs:onErrorResumeNext` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Resume |
| **Variant** | Advance on completion or failure |
| **Parameterization** | onErrorResumeNext(a, b, …) or onErrorResumeNext([a, b, …]). A single array supplies the list. Wrap an array in another array to use its elements as data. No error selector or retry budget. |
| **Reviewed scope** | A fixed list of inputs supplied at the call site. Per-subscription position, one active observation at a time, no scheduler or sharing added. |
| **Validation status** | reviewed |

**Canonical behavior:** Start at the first input. Convert each input at its turn, skip conversion failures and forward the current values unchanged. Both completion and error advance the list through teardown. Exhaustion completes the output, even for an empty list or a final failure. An input that stays open blocks later observations.

**Qualification:** An already live input can lose values while waiting. Cancellation stops delivery silently and closes the active subscription. In 7.8.2 the advance finalizer lacks a closed check. Later factories and setup may still run against closed subscribers and tear down immediately, including after take(1).

**Select when:** Supply the whole list and continue with the next input after either completion or error.

**Exclude when:** Use concat to propagate the first failure. Use catchError when the failure itself should determine the next input. Do not rely on cancellation to prevent setup effects.

## Static continuation

Supply the entire list at the call site. Either completion or error advances to the next input. A live input can already have sent values before its turn.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `no-global-barrier` |
| **Emission trigger** | `active-input-next` |
| **Value retention** | `no-payload-buffer` |
| **Subscription order** | `one-at-a-time-in-argument-order` |
| **Parameterization capability** | `static-list-or-variadic` |
| **Empty input policy** | `advance-to-next-input` |
| **Single array argument** | `input-list` |
| **Cancellation policy** | `detach-with-teardown-advance-caveat` |

[Static continuation and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-05.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/static-errors.test.ts).

## Completion profile

The output completes when the list runs out, even if every input failed. An input that stays open blocks progress.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `current-input-completes-check-list` |
| **Action** | `connect-next-input-or-complete` |
| **Knowledge** | `current-input-ended-or-list-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `error-or-complete` |
| **Target** | `next-declared-source` |
| **Permission** | `sequence-position` |
| **Budget** | `fixed-input-list` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[Static continuation and cancellation](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-05.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Playback | Play the usable parts of three recordings | A sends a at 1 and finishes at 3. Live B sends x at 1 and b at 4 then fails at 6. C sends c two frames after starting and fails one frame later. | Connect B at 3 and C at 6. Deliver a at 1, b at 4, c at 8 and complete at 9. The early x is missed. |

## Related behavior

- [rxjs/operators:onErrorResumeNext](onErrorResumeNextWith.md) (alias of `onErrorResumeNextWith`) — contrast. The pipeable form starts with the pipeline input. Its legacy alias is rxjs/operators:onErrorResumeNext. The root onErrorResumeNext takes the entire list.
- [rxjs:concat](source-concat.md) — contrast. Both advance after completion. An input failure stops concat and advances onErrorResumeNext.
- [catchError](catchError.md) — contrast. An error selector can inspect the failure. A fixed continuation list discards it.
- [rxjs:throwError](source-throwError.md) — contrast. An error source ends its own connection. A surrounding onErrorResumeNext can consume that failure and continue.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.onErrorResumeNext`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/onErrorResumeNext.ts) — implementation blob `d2133eafea0bcdafbf28195aaae303896f16b7d5`.
- [src/internal/util/argsOrArgArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/argsOrArgArray.ts) · `b0096ce6ec64d0bb90166e2da37781f832215d26`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/onErrorResumeNext-spec.ts).
- **Validation note:** SRC-05 checks scoped behavior in RxJS 7.8.2. The same-name implementation in the imported graph belongs to rxjs/operators. No root implementation edge is claimed. There is no matching legacy profile.

[← Catalog](README.md) · [RKU project](../README.md)
