# Share one callback result

**Reactive Knowledge Unit** · `source.bindCallback`

> Share one result from a callback that supplies only data.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Share one callback result |
| **Transformation** | Collect the successful arguments into a single retained result. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A callback-last operation with data arguments only. |
| **Output** | At most one success value, then completion, or an error. A missing callback can leave the operation pending. |
| **Control** | The first active subscriber starts the operation. The callback supplies the outcome. |
| **Time dependency** | No scheduling by default. Synchronous success waits for the operation to return. A supplied scheduler controls activation and delivery separately. |
| **Internal state** | Each invocation remembers whether it has started and retains its terminal outcome. |
| **Sharing** | Subscribers to the same returned Observable share one execution. Late subscribers receive the retained outcome. Calling the bound function again creates independent work. |
| **Cancellation** | Closing before scheduled activation can prevent a start. Once started, the operation continues even with zero consumers. Its return value is ignored. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Every callback argument is data, including an Error object in the first position. Zero success arguments still yield one `undefined` value. One result stays intact. Multiple results become one array.

**Decision:** Choose this adapter when even an Error object is an ordinary result.

**Completion:** If still open on normal return, publish the last synchronous success and complete. If no callback ran during the call, the first later callback settles the outcome.

**Failure:** A synchronous producer throw, even after success, errors the activating subscriber and can leave later subscribers waiting. A throwing selector affects only its own subscriber.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:bindCallback` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.ResultCallback |
| **Variant** | bind-result-callback |
| **Parameterization** | bindCallback(fn, resultSelector?, scheduler?) returns a function. A scheduler can also occupy the second position. Call the returned function with the original receiver and arguments except for the final callback. |
| **Reviewed scope** | One Observable per call to the bound function. By default there is no scheduler or selector. The first subscription starts the operation once. Detaching all observers does not cancel started work or reset the retained outcome. |
| **Validation status** | reviewed |

**Canonical behavior:** Every callback argument is data, including an Error object in the first position. On success zero result arguments produce undefined, one stays intact and multiple results form one ordered array. An AsyncSubject retains the outcome for current and future consumers of this invocation.

**Qualification:** On normal return the last synchronous success wins unless an error has settled the call. If still pending, the first later callback settles it. A synchronous throw after success can error just the activating observer and leave others waiting. Selection spreads arrays and runs per observer. A scheduler controls activation and delivery separately, including replay. Closing before activation can prevent the start.

**Select when:** Share one result from a callback that supplies only data.

**Exclude when:** Use bindNodeCallback for an error-first API. For repeated notifications use an event adapter.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `bind-result-callback` |
| **Adapter kind** | `callback` |
| **Callback convention** | `all-arguments-as-data` |
| **Zero-argument result** | `undefined-value` |
| **State lifetime** | `per-bound-invocation` |
| **Cancellation policy** | `detach-observer-keep-started-work` |

With zero result arguments, the value before any result selector is `undefined`.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-02.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/callbacks.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `callback-succeeds` |
| **Action** | `multicast-final-then-complete-retain` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

Each call to the bound function creates a new Observable. Subscriptions to that Observable share one execution and can replay its successful result. Calling the bound function again starts a separate lifetime, even with the same arguments.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-bound-invocation` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `async-subject` |
| **Activation** | `first-subscriber` |
| **Zero-consumer policy** | `keep-active` |
| **Error reset** | `notApplicable` |
| **Completion reset** | `retain` |
| **Replay policy** | `final-on-successful-completion` |

The first subscription that reaches the producer starts the operation. Disconnecting the last observer after activation does not abort the underlying work.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Image inspection | Share one size measurement | Two consumers await one call. The result arguments are 640 and 480. | Each receives [640, 480] once and completes. A later consumer receives the same result. |

## Related behavior

- [rxjs:bindNodeCallback](source-bindNodeCallback.md) — contrast. Both share one outcome per invocation. The meaning of the first argument determines which adapter to choose.
- [rxjs:fromEvent](source-fromEvent.md) — contrast. A named event can occur many times during a single connection.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.bindCallback`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/bindCallback.ts) — implementation blob `a4bd5740ce2b23084cfdb9231ca2560f36e9a057`.
- [src/internal/observable/bindCallbackInternals.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/bindCallbackInternals.ts) · `e614044a40aff505940972e320b26d60116c592a`
- [src/internal/AsyncSubject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/AsyncSubject.ts) · `abb086cb3865ff54919dfc3e142e2a77a99020f0`
- [src/internal/util/mapOneOrManyArgs.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/mapOneOrManyArgs.ts) · `ded142046e7fd6fc8776839cd319e7662ab1a022`
- [src/internal/operators/map.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) · `fa7305daf15088e8438c8d4fd7262ad3f9b6ac96`
- [src/internal/util/isScheduler.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isScheduler.ts) · `f81ee085cab4dca3db2415ae455c22e3ddbc7f0c`
- [src/internal/operators/subscribeOn.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) · `17240d048887f59d5526b23da6876c7851b4827c`
- [src/internal/operators/observeOn.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) · `bd37111fc976f56bf2042df31fccf3a4cfda0048`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/bindCallback-spec.ts).
- **Validation note:** SRC-02 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source.

[← Catalog](README.md) · [RKU project](../README.md)
