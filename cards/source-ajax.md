# Track a request through the final download

**Reactive Knowledge Unit** · `source.ajax`

> Start a request for each consumer and deliver the result when the download finishes.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Track a request through the final download |
| **Transformation** | Turn transport events into a response carrying status, headers and data. Optionally include progress reports. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A resource address and optional request settings. No input sequence is required. |
| **Output** | One final response on success. Upload and download reports can add earlier values, even before a failure. |
| **Control** | Subscription starts the request. The final download event triggers the status check. A completed upload alone leaves the request active. |
| **Time dependency** | The transport sets the pace. Requests run asynchronously by default with no timeout. A synchronous transport can finish before subscription returns. |
| **Internal state** | Keep the request, its transport and the event handlers for this connection. |
| **Sharing** | Each subscription starts its own request. Two displays can request the same reading twice. |
| **Cancellation** | Closing a pending request asks the transport to abort. The departing consumer receives no terminal signal. A separate progress observer can still see the abort. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A successful download produces a response even with no content. Enabling progress can make the first value a progress report, so stopping after it can abort the transfer.

**Decision:** Choose this when the display needs download progress or when an unsuccessful status should end the request as a failure.

**Completion:** On a load event with status below 400, deliver the final response and complete if response construction succeeds.

**Failure:** Status 400 or higher, network failure, timeout or an external abort ends an active request with an error. Setup and final response conversion can also fail.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs/ajax:ajax` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.XhrRequest |
| **Variant** | Wait for an XHR download |
| **Parameterization** | Import ajax from rxjs/ajax. Pass a URL string or AjaxConfig. Defaults include GET, async true, timeout 0, responseType json, withCredentials false and crossDomain false. Configure headers, queryParams, body, createXHR and optional upload or download progress. The crossDomain and progressSubscriber options are deprecated. |
| **Reviewed scope** | One fresh asynchronous XMLHttpRequest per subscription with default JSON response type and both progress flags off. No implicit sharing, retries or RxJS scheduler. |
| **Validation status** | reviewed |

**Canonical behavior:** Create and send the request on subscription. A load with status below 400 sends one AjaxResponse and completes if conversion succeeds. Status 400 or higher, network failure or an external abort sends an AjaxError. A timeout sends an AjaxTimeoutError. Setup and response conversion failures can propagate their own errors.

**Qualification:** The load check also accepts status 0 and 3xx. Progress flags can add earlier AjaxResponse values, even before an error. Only download_load ends a successful request. After send returns, teardown aborts XHR unless readyState is 4. Cancelling is silent for this consumer, although a separate progress observer may see an abort. A synchronous send failure precedes teardown registration.

**Select when:** Start an independent request and deliver the completed download with its response metadata.

**Exclude when:** Use fromFetch to inspect HTTP failures as Response values or obtain headers before the body has finished.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `request-xhr` |
| **Adapter kind** | `xhr` |
| **Response policy** | `load-below-400` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `abort-unfinished-xhr` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-06.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/ajax.test.ts).

## Completion profile

On a successful load, the final response is followed by completion. Progress events can add earlier values. Closing the subscription while the request is in progress asks the transport to abort.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `successful-download` |
| **Action** | `complete-output` |
| **Knowledge** | `download-finished` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Sensor snapshot | Stop a pending download when the display closes | Subscribe at frame 2, close at 6 and simulate a late load at 8. | Abort the unfinished request at 6. Neither a response nor a terminal notification reaches the closed display. |

## Related behavior

- [rxjs:fromEvent](source-fromEvent.md) — contrast. A listener observes an existing event target. An XHR subscription also starts and owns a request.
- [rxjs/fetch:fromFetch](source-fromFetch.md) — contrast. XHR checks status on load. A fulfilled fetch delivers a Response even for HTTP 503.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.ajax`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ajax/ajax.ts) — implementation blob `b1628dad8191b30e7831c426aa38bdd142761ce7`.
- [src/ajax/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/ajax/index.ts) · `f30f026bc95d3acce55557a16581ef2d1b570076`
- [src/internal/ajax/types.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ajax/types.ts) · `96e8a911090c46db1d0d64ad23b0538f0b1c1dc1`
- [src/internal/ajax/AjaxResponse.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ajax/AjaxResponse.ts) · `c9ca915bea9f895f680ffab701d3d8e365f4051d`
- [src/internal/ajax/errors.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ajax/errors.ts) · `36b6dc7ff731ca326d43287e76be03ee91bf2823`
- [src/internal/ajax/getXHRResponse.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ajax/getXHRResponse.ts) · `34d7031a49faaa8df2af3376117db7f485f29d9c`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/dom/ajax-spec.ts).
- **Validation note:** The graph has no implementation node for this function. Its legacy profile matches by name only. The SRC-06 transport tests use controlled events without a live network. The public function is declared as a callable const. Its convenience methods are outside this record.

[← Catalog](README.md) · [RKU project](../README.md)
