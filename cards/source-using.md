# Tie a resource to a connection

**Reactive Knowledge Unit** · `source.using`

> Acquire a resource for each connection and release it when the selected sequence ends or the consumer closes.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Tie a resource to a connection |
| **Transformation** | Wrap a selected sequence in an acquisition and release lifetime. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A factory for the handle and a factory that selects its sequence. |
| **Output** | Zero or more values from the selected input. A void input completes empty. |
| **Control** | Connecting acquires the handle. The input determines which values arrive. |
| **Time dependency** | Follow the selected input with no extra scheduler. Acquisition starts on subscription. |
| **Internal state** | Hold the acquired handle until the connection ends. |
| **Sharing** | Each subscriber runs both factories. A factory can still return a shared handle or shared input. |
| **Cancellation** | An explicit close is silent. Tear down the input before releasing the handle, including when a synchronous first value closes delivery. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Acquire only on connection. A void handle needs no release. A falsy source result selects the empty sequence in 7.8.2.

**Decision:** Use when the consumer owns a resource for the lifetime of a selected sequence. Keep fallible setup inside `defer` so a setup error follows the release path.

**Completion:** Forward input completion, then run teardown. A resource release never generates a value.

**Failure:** Acquisition failure skips source selection. A throw during selection or invalid truthy input can bypass release. A producer error after successful selection triggers release. Explicit teardown failures can raise UnsubscriptionError. A failing release after synchronous completion can escape subscribe.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:using` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.ResourceScope |
| **Variant** | acquire-and-release |
| **Parameterization** | using(resourceFactory, observableFactory) takes two factories. The first returns an Unsubscribable or void. The second receives that result and returns an ObservableInput or void. |
| **Reviewed scope** | One acquisition per subscription with ordinary synchronous teardown. The selected input controls timing and cardinality. A falsy source result, including void, selects EMPTY. A factory may still return a shared handle. There is no automatic sharing or scheduler. |
| **Validation status** | reviewed |

**Canonical behavior:** Run the resource factory, then the source factory. Forward the chosen input. After setup, completion, error and silent cancellation tear down the input before calling unsubscribe on the acquired resource.

**Qualification:** In 7.8.2 release is registered only after source.subscribe returns. Acquisition failure skips source selection. A throwing source factory or invalid truthy input can leave an acquired resource open. Use `using(acquire, handle => defer(() => openSource(handle)))` when openSource may throw or return an invalid input.

**Select when:** Acquire a resource for each connection and release it when the selected sequence ends or the consumer closes.

**Exclude when:** If the factory only selects an input and has no separate resource to release, use defer. Use fromEventPattern for a matching handler and removal token.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `acquire-and-release` |
| **Adapter kind** | `resource` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `close-source-then-release-resource` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-02.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/using.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `adapted-input` |
| **Condition** | `selected-input-ends` |
| **Action** | `propagate-and-teardown-cleanup` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Sensor lease | Release the sensor when the reader leaves | Acquire a lease, read 19 and 21, then close before the next reading. | 19 then 21. Stop the reading source and release the lease once. No completion on cancellation. |

## Related behavior

- [rxjs:defer](source-defer.md) — contrast. Both select an input on connection. Only using adds a separate resource finalizer.
- [rxjs:fromEventPattern](source-fromEventPattern.md) — contrast. A registration token belongs to a specific handler. A resource can own any selected input.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.using`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/using.ts) — implementation blob `e95b1f062bca6ac6b60162eb662a981b45de33fa`.
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/observable/empty.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) · `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/using-spec.ts).
- **Validation note:** SRC-02 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source. The imported profile snapshot also lacks using.

[← Catalog](README.md) · [RKU project](../README.md)
