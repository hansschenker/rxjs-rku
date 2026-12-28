# Distribute execution with retained history

**Reactive Knowledge Unit** · `operator.shareReplay`

> Share an execution and make eligible retained values available to later consumers.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Replay |
| **Transformation** | Broadcast observed values and replay retained history to later consumers. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source, retention count/age and reference-count policy. |
| **Output** | T* per consumer — eligible retained history then live values or terminal notification. |
| **Control** | First consumer activates; buffer count/clock age determines retained values; refCount controls zero-consumer disconnection. |
| **Time dependency** | Finite window uses a clock for age trimming on emission and subscription; no scheduled replay/expiry. |
| **Internal state** | Shared replay connector, buffered values/timestamps, connection, reference count and terminal flags. |
| **Sharing** | One active execution per composed instance; completed cache retained; error resets. |
| **Cancellation** | Detach consumer. Default refCount=false retains active source; true resets/disconnects when count reaches zero before termination. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect lazily, retain values according to count and age, replay eligible history synchronously to a late subscriber then observe live delivery.

**Decision:** Choose count, age and ownership explicitly. Default limits are unbounded. Zero buffer or window clamps to one in pinned implementation.

**Completion:** Keep completed cache; late consumer receives eligible history then completion even with refCount=true.

**Failure:** Broadcast error to attached consumers; reset permits future new execution.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `shareReplay` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Replay |
| **Variant** | distributeReplay |
| **Parameterization** | shareReplay(bufferSize?, windowTime?, scheduler?) or shareReplay({bufferSize=Infinity, windowTime=Infinity, refCount, scheduler?}); refCount defaults false for positional form; config explicitly types refCount. |
| **Reviewed scope** | Ordinary non-reentrant delivery, default refCount=false vector; true, finite count/time and zero clamping variants qualified. Standard progressing clock; no arbitrary clock monotonicity guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** Specializes share with ReplaySubject, resetOnError=true, resetOnComplete=false, resetOnRefCountZero=refCount (default false). First subscription activates source; late subscribers synchronously receive retained history in insertion order followed by live notifications, or completion after replay if source has completed. Error resets shared state, so later subscribers can reconnect rather than receive cached error. Default refCount=false leaves nonterminal upstream running at zero consumers; refCount=true disconnects/resets at zero consumers before termination, but does not clear completed history. Default bufferSize and windowTime Infinity, so memory may grow unbounded. ReplaySubject trims by count and optional clock age on next and subscription; expiry is inclusive at timestamp <= now. The scheduler argument is used as timestamp provider, not as a delivery scheduler; no scheduled replay or expiry timer is introduced. ReplaySubject clamps bufferSize and windowTime to at least one in 7.8.2; zero is not a no-replay request. Reentrancy can interleave live emissions with replay, so ordinary non-reentrant replay ordering is scoped. No payload comparison, implicit state reduction or guarantee of exactly-once effects.

**Qualification:** Specializes share with ReplaySubject, resetOnError=true, resetOnComplete=false, resetOnRefCountZero=refCount (default false). First subscription activates source; late subscribers synchronously receive retained history in insertion order followed by live notifications, or completion after replay if source has completed. Error resets shared state, so later subscribers can reconnect rather than receive cached error. Default refCount=false leaves nonterminal upstream running at zero consumers; refCount=true disconnects/resets at zero consumers before termination, but does not clear completed history. Default bufferSize and windowTime Infinity, so memory may grow unbounded. ReplaySubject trims by count and optional clock age on next and subscription; expiry is inclusive at timestamp <= now. The scheduler argument is used as timestamp provider, not as a delivery scheduler; no scheduled replay or expiry timer is introduced. ReplaySubject clamps bufferSize and windowTime to at least one in 7.8.2; zero is not a no-replay request. Reentrancy can interleave live emissions with replay, so ordinary non-reentrant replay ordering is scoped. No payload comparison, implicit state reduction or guarantee of exactly-once effects. Scope: Ordinary non-reentrant delivery, default refCount=false vector; true, finite count/time and zero clamping variants qualified. Standard progressing clock; no arbitrary clock monotonicity guarantee.

**Select when:** Share an upstream execution and supply retained history to later consumers. Specializes share with ReplaySubject, resetOnError=true, resetOnComplete=false, resetOnRefCountZero=refCount (default false). First subscription activates source; late subscribers synchronously receive retained history in insertion order followed by live notifications, or completion after replay if source has completed. Error resets shared state, so later subscribers can reconnect rather than receive cached error. Default refCount=false leaves nonterminal upstream running at zero consumers; refCount=true disconnects/resets at zero consumers before termination, but does not clear completed history. Default bufferSize and windowTime Infinity, so memory may grow unbounded. ReplaySubject trims by count and optional clock age on next and subscription; expiry is inclusive at timestamp <= now. The scheduler argument is used as timestamp provider, not as a delivery scheduler; no scheduled replay or expiry timer is introduced. ReplaySubject clamps bufferSize and windowTime to at least one in 7.8.2; zero is not a no-replay request. Reentrancy can interleave live emissions with replay, so ordinary non-reentrant replay ordering is scoped. No payload comparison, implicit state reduction or guarantee of exactly-once effects. Scope: Ordinary non-reentrant delivery, default refCount=false vector; true, finite count/time and zero clamping variants qualified. Standard progressing clock; no arbitrary clock monotonicity guarantee.

**Exclude when:** Need live-only distribution, fresh source after completion, or independently owned selector scope.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-retain-history` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `replay-subject` |
| **Activation** | `first-subscriber` |
| **Zero-consumer policy** | `keep-active` |
| **Error reset** | `reset` |
| **Completion reset** | `retain` |
| **Replay policy** | `bounded-or-unbounded-history` |

[OP-17 sharing analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-17.md) — defaults and qualified variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Application state | Share an upstream execution and supply retained history to later consumers. | A calculated model stream | Late consumers receive retained state then future updates; explicitly choose whether last consumer disconnects a nonterminal source. |

## Related behavior

- [share](share.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [connect](connect.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [publishReplay](publishReplay.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.shareReplay`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) — implementation blob `b43f363e9294c25c8eb8a0ef58bbff90f0524e6c`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/shareReplay-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-17 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
