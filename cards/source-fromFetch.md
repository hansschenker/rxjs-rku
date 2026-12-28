# Receive a response or follow its selected result

**Reactive Knowledge Unit** · `source.fromFetch`

> Decide whether the request ends at the response headers or remains active through the work chosen for the body.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Receive a response or follow its selected result |
| **Transformation** | Deliver the response itself by default. An optional selector replaces it with the values of another input. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A resource address or request, optional settings, an optional abort signal and an optional response selector. |
| **Output** | One response on successful transport, even for an unsuccessful status. A selected input can supply zero, one or many values. |
| **Control** | Subscription starts the request. Once the response arrives, deliver it or invoke the selector once and follow its result. |
| **Time dependency** | The response can become available before the body finishes downloading. A selected input determines its own delivery times. No extra scheduling is added. |
| **Internal state** | Keep an abort controller per subscription, track whether cancellation can still abort the request and retain any active selected connection. |
| **Sharing** | Each subscriber starts an independent request. A common external signal can ask several requests to stop. |
| **Cancellation** | Closing while waiting for the response or a selected result requests an abort and detaches any active selection. After raw response delivery, closing cannot abort a later body read through this source. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A 503 response reaches the consumer as a value. Inspect its status to decide what should happen. Select the body read here to keep it within the request lifetime.

**Decision:** Choose this to inspect response headers before reading the body or to control how the body contributes values.

**Completion:** Complete after delivering the response by default. With a selector, wait for the selected input to finish normally.

**Failure:** Request rejection, a throwing selector or a failing selected input ends the connection with an error. An external abort can reject the request but cannot by itself stop an unrelated selected input.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs/fetch:fromFetch` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.FetchRequest |
| **Variant** | Receive a fetch Response |
| **Parameterization** | Import fromFetch from rxjs/fetch. Supply a URL string or Request and optional RequestInit with signal and selector. Defaults follow fetch. A selector maps the Response to an ObservableInput whose zero or more values and terminal signal determine the result. |
| **Reviewed scope** | One fetch and internal AbortController per subscription. Default response mode without a selector. Timing follows the host fetch and its promise reactions. No sharing or RxJS scheduler is added. |
| **Validation status** | reviewed |

**Canonical behavior:** Start fetch on subscription. Fulfillment passes one Response and completes without reading its body, including for status 404 or 503. A rejected request errors the output. Before delivering the default Response, release cancellation control so the consumer can still read its body.

**Qualification:** Unsubscribing while pending aborts the internal signal. With a selector the signal stays abortable while the selected input runs. Cancellation detaches that input, whereas a body read started downstream after header delivery is outside this scope. An init.signal abort forwards to the controller. It does not directly terminate an unrelated selected sequence. Selector throws and conversion failures error the result. If fulfillment already won the race, selector setup can still run after cancellation.

**Select when:** Deliver the Response at header availability and let the consumer decide which HTTP statuses are acceptable.

**Exclude when:** Use ajax for XHR progress or automatic failure on HTTP 400 and above. An independent downstream body read cannot be cancelled by the completed fetch subscription.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `request-fetch` |
| **Adapter kind** | `fetch` |
| **Response policy** | `fulfilled-response-at-headers` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `abort-pending-fetch` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-06.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/from-fetch.test.ts).

## Completion profile

By default the Response arrives and the sequence completes as soon as the headers are available. The body can still be arriving. With a selector, completion follows the selected input.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `response-delivered` |
| **Action** | `complete-output` |
| **Knowledge** | `headers-available` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Sensor snapshot | Decide how to handle an unavailable sensor | The request fulfills with HTTP 503 before the body is consumed. | Receive one Response with ok false, then completion. Inspect the status or select a body read inside the request. |

## Related behavior

- [rxjs/ajax:ajax](source-ajax.md) — contrast. XHR checks status on load. A fulfilled fetch delivers a Response even for HTTP 503.
- [rxjs:from](source-from.md) — contrast. Adapting an existing promise does not give RxJS ownership of the request that created it.
- [rxjs/webSocket:webSocket](source-webSocket.md) — contrast. Overlapping listeners share a socket instance. Two fetch subscriptions start two requests.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.fromFetch`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/dom/fetch.ts) — implementation blob `1894d2470c75ef8b58aaff674f2ab73bcb5dc539`.
- [src/fetch/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/fetch/index.ts) · `e6ff01da27dc49c7ffbc875ea87b803c96aa9868`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/dom/fetch-spec.ts).
- **Validation note:** The graph has no implementation node for this function. There is no legacy profile. The SRC-06 transport tests use controlled events without a live network.

[← Catalog](README.md) · [RKU project](../README.md)
