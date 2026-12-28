# Schedule an existing input

**Reactive Knowledge Unit** · `source.scheduled`

> Use a scheduler to control how an existing input is observed or read.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Schedule an existing input |
| **Transformation** | Adapt an input through the scheduling rules for its protocol. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | An existing input and a required scheduler. |
| **Output** | Zero or more input values. Overlapping asynchronous pulls can deliver in fulfillment order. |
| **Control** | The input protocol determines whether the scheduler controls attachment, notification delivery or pulls. |
| **Time dependency** | Scheduling can run synchronously. It imposes no fixed period. Promise fulfillment also depends on the host. |
| **Internal state** | Each connection owns scheduled actions. A cursor or an upstream subscription depends on the selected protocol. |
| **Sharing** | Adds no sharing or replay. A Promise may already be running. A shared producer or a single iterator can keep state across connections. |
| **Cancellation** | Stop queued work and detach a subscribed source. A synchronous iterator can receive return(). Closing cannot abort existing Promise work. Pending asynchronous reads may outlive delivery. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** An array sends one item per action. For an Observable, the adapter schedules both connection and delivery. An async iterable can receive another pull while the previous one is pending.

**Decision:** Choose this adapter when scheduling is part of input conversion. It does not promise a delay between values or serialize asynchronous work.

**Completion:** Arrays complete on the action after the final item. Iteration completes on done. For Observable and Promise inputs, terminal delivery is scheduled.

**Failure:** An unsupported input fails at construction. A synchronous iterator next() failure reaches the consumer. Iterator acquisition can throw outside the observer in a deferred action. The async iterator path lacks a rejection handler for next().

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:scheduled` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.ScheduledInput |
| **Variant** | schedule-input |
| **Parameterization** | scheduled(input, scheduler) requires an ObservableInput and a SchedulerLike. There is no default scheduler. A zero-delay action may run synchronously with queueScheduler. |
| **Reviewed scope** | At construction, check for an interop Observable, array-like, Promise-like, async iterable, iterable and readable stream-like input in that order. The first match selects the adapter. An unsupported input throws TypeError at construction. |
| **Validation status** | reviewed |

**Canonical behavior:** Observable and Promise adapters schedule subscription and notification delivery. Arrays schedule one item per action and a separate completion action. Synchronous iterables schedule acquisition and repeated pulls. Async iterables and the reader fallback schedule pulls and deliver on fulfillment.

**Qualification:** Closing cancels queued work and detaches the active Observable. It cannot abort a running Promise. Async pulls may overlap and resolve out of order. In 7.8.2 the async path omits a rejection handler for next() and does not call iterator.return() on close. The reader fallback can keep its lock after early cancellation. Synchronous iterator creation may throw from a scheduled action while a throwing next() becomes a sequence error.

**Select when:** Use a scheduler to control how an existing input is observed or read.

**Exclude when:** Use from for ordinary conversion without an explicit scheduler. Use timer to generate a counter at a deadline.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `schedule-input` |
| **Scheduled work** | `input-protocol-dependent` |
| **State lifetime** | `input-dependent` |
| **Cancellation policy** | `cancel-scheduled-work-and-release-input-by-protocol` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-03.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/scheduled.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `adapted-input` |
| **Condition** | `adapted-input-ends` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Import | Read items on successive scheduled actions | An array contains A and B. Close just after the first action. | Only A arrives. Cancellation prevents the read of B and sends no completion. |

## Related behavior

- [rxjs:from](source-from.md) — contrast. Both adapt an input. This form requires an explicit scheduler.
- [rxjs:timer](source-timer.md) — contrast. A timer produces a counter at deadlines. Input scheduling follows a supplied sequence.
- [rxjs:empty](source-empty.md) — contrast. The default empty factory completes synchronously. A scheduled empty array places completion under scheduler control.
- [rxjs:pairs](source-pairs.md) — contrast. pairs captures and delivers synchronously by default; scheduled explicitly controls input delivery.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.scheduled`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduled.ts) — implementation blob `bb2e42574eb6586795460799400bf66d1a957896`.
- [src/internal/scheduled/scheduleObservable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleObservable.ts) · `29ba3b50323fd2a68973777d71fd5c1b31a6fb45`
- [src/internal/scheduled/schedulePromise.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/schedulePromise.ts) · `f1211d05c475a1f19bf7d704bc39572fea521547`
- [src/internal/scheduled/scheduleArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleArray.ts) · `ea8fa24220a7ccbb88f1790c876ce3e3d808af99`
- [src/internal/scheduled/scheduleIterable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleIterable.ts) · `aa1459ddcfaf2758e431db273c0a70b000dd5107`
- [src/internal/scheduled/scheduleAsyncIterable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleAsyncIterable.ts) · `daa034666e1194e6165a8350354242e46e5e36eb`
- [src/internal/scheduled/scheduleReadableStreamLike.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleReadableStreamLike.ts) · `d742f10722f1ef582fd1df619f3c6c13a06e4f6d`
- [src/internal/util/executeSchedule.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/executeSchedule.ts) · `1bcb9900ff969d2d403308dfd5d6d494d65211b2`
- [src/internal/util/isReadableStreamLike.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isReadableStreamLike.ts) · `87b9c15a88a6d4898ba1a0109f797e6485fe5a02`
- [src/internal/util/throwUnobservableError.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/throwUnobservableError.ts) · `6a5e88b8e3f23c63b9ca2806e438206257167186`
- [src/internal/operators/subscribeOn.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) · `17240d048887f59d5526b23da6876c7851b4827c`
- [src/internal/operators/observeOn.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) · `bd37111fc976f56bf2042df31fccf3a4cfda0048`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/scheduled/scheduled-spec.ts).
- **Validation note:** SRC-03 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source. The imported profiles also omit this API.

[← Catalog](README.md) · [RKU project](../README.md)
