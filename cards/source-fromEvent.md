# Listen for a named event

**Reactive Knowledge Unit** · `source.fromEvent`

> Receive each occurrence of a named event while connected to a live target.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Listen for a named event |
| **Transformation** | Turn each live event into one value. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A live target and event name. |
| **Output** | Zero or more values per listener. |
| **Control** | The host invokes the installed handler. |
| **Time dependency** | The host determines when events occur. The adapter adds no scheduler. |
| **Internal state** | Retain the handler and removal details for each registration. No event history. |
| **Sharing** | Each consumer installs its own listener on a potentially shared target. Late consumers receive future events only. |
| **Cancellation** | Remove the same handler with the original DOM options on close. The host can continue producing. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Listen only while connected. The default result of a call with no arguments is `undefined`. A single array stays intact unless a result selector spreads it.

**Decision:** Choose by event name when the host already supplies matching add and remove operations.

**Completion:** A live listener stays open. Even `{ once: true }` only detaches the host handler. An empty target collection completes immediately.

**Failure:** An event named `error` is data. Registration or projection can fail. A throwing selector closes the connection and removes the registered handler.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:fromEvent` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.NamedEvent |
| **Variant** | listen-named-event |
| **Parameterization** | fromEvent(target, eventName, options?, resultSelector?) also accepts a selector in the third position. DOM options pass through. Two explicit generic emitter overloads are deprecated in 7.8.2. |
| **Reviewed scope** | One supported live target by default. DOM addEventListener/removeEventListener takes precedence over Node addListener/removeListener, then on/off. Array-like collections are a further case. |
| **Validation status** | reviewed |

**Canonical behavior:** Subscribe to install a handler. Zero arguments produce undefined, one stays intact, and several become one ordered array. Each handler call delivers synchronously by default. Closing removes the listener.

**Qualification:** A collection installs a listener per entry, including duplicates. Empty collections complete. A bad target throws TypeError at construction, a bad collection member fails on subscription. A selector spreads arrays, even a single array payload. A host once option detaches without completing. An event named error is data. A throwing selector fails the sequence and detaches the listener.

**Select when:** Receive each occurrence of a named event while connected to a live target.

**Exclude when:** For custom registration or removal by token choose fromEventPattern. A one-shot result shared by observers calls for a callback adapter.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `listen-named-event` |
| **Adapter kind** | `event` |
| **Zero-argument result** | `undefined-value` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `remove-event-listener` |

With zero result arguments, the value before any result selector is `undefined`.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-02.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/events.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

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
| Search | Observe key releases while the search box is open | Host sends A before connection, B and C during, D after close | B and C only. Closing detaches the listener. |

## Related behavior

- [rxjs:fromEventPattern](source-fromEventPattern.md) — contrast. Both listen repeatedly. Custom registration can require a separate removal token.
- [rxjs:bindCallback](source-bindCallback.md) — contrast. A listener can deliver repeatedly. A bound call settles once.
- [rxjs/ajax:ajax](source-ajax.md) — contrast. A listener observes an existing event target. An XHR subscription also starts and owns a request.
- [rxjs/webSocket:webSocket](source-webSocket.md) — contrast. A socket session owns transport setup, outgoing messages and closure. A listener only attaches to a target.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.fromEvent`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/fromEvent.ts) — implementation blob `ef154316739b2ba86c9cdc0d8e960d79cc5147e4`.
- [src/internal/util/mapOneOrManyArgs.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/mapOneOrManyArgs.ts) · `ded142046e7fd6fc8776839cd319e7662ab1a022`
- [src/internal/operators/map.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) · `fa7305daf15088e8438c8d4fd7262ad3f9b6ac96`
- [src/internal/operators/mergeMap.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) · `5b698ea48497b0b7b28ddfb0acff8046b46b40ea`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/fromEvent-spec.ts).
- **Validation note:** SRC-02 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
