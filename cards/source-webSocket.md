# Exchange messages over one live connection

**Reactive Knowledge Unit** · `source.webSocket`

> Let consumers share incoming messages while the application sends commands over the same connection.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Exchange messages over one live connection |
| **Transformation** | Decode incoming messages for consumers. Encode outgoing values separately for the remote peer. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | An endpoint and optional connection settings. The incoming source needs no upstream sequence. A separate outbound channel accepts values to send. |
| **Output** | Zero or more incoming messages for each attached consumer. Sending a value does not deliver it locally. |
| **Control** | The first subscription starts a connection. Opening releases queued outgoing values in order. Each incoming message triggers live delivery. |
| **Time dependency** | Opening, remote messages and closing events set the pace. Sending before opening queues work. No extra scheduling is added. |
| **Internal state** | Keep the active connection, current consumers and a queue of outgoing values waiting for opening. The queue can grow while waiting. |
| **Sharing** | Overlapping consumers of one instance share a connection. A late arrival receives future messages only. Two instances at the same address can open separate connections. |
| **Cancellation** | One consumer can leave silently. When the last leaves, request closure of an open or connecting transport and discard pending sends. A later subscription can start a new session. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If one display joins after the first reading, both displays receive the second. The second display never receives the first reading unless the peer sends it again.

**Decision:** Choose this for a live conversation with a peer when several consumers should observe the same session.

**Completion:** A clean close completes the incoming sequence. Requesting closure on the outbound side leaves the result to the eventual close event.

**Failure:** A transport error, unclean close or failure to decode an incoming message ends the group with an error. Starting another session requires a new subscription.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs/webSocket:webSocket` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.SocketSession |
| **Variant** | Share a two-way socket session |
| **Parameterization** | Import webSocket from rxjs/webSocket. Supply a URL string or a config with url, optional protocol, WebSocketCtor, binaryType and lifecycle observers. The default serializer uses JSON.stringify and the deserializer uses JSON.parse on message data. The deprecated resultSelector is ignored in 7.8.2. |
| **Reviewed scope** | One WebSocketSubject with default codecs and ordinary non-reentrant subscription and closure. Incoming production has zero input sequences and one live output. The same object also accepts outbound commands. |
| **Validation status** | reviewed |

**Canonical behavior:** Resolve the WebSocket constructor when creating the subject. The first subscription constructs the socket. Overlapping consumers of one instance observe the same incoming messages without replay. A separate call creates a separate subject. Outbound next values queue before opening and then send in order without local echo. A clean close completes the incoming sequence. An unclean close, a socket error or a decoding failure signals an error.

**Qualification:** Socket events supply time. No RxJS scheduler is added. Leaving detaches one listener. The last departure requests closure of an opening or open socket and resets the queue. A new subscription can start a new session. On an open socket, complete() and error({ code, reason }) request closure. The close event determines the incoming terminal signal. A send failure without a usable close code can produce a TypeError. An unavailable constructor can fail at factory time, whereas a throwing supplied constructor errors at subscription.

**Select when:** Share one live connection across listeners and send commands back through that connection.

**Exclude when:** Use a request source for a single snapshot. New listeners need an explicit replay policy to receive earlier incoming messages.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `open-shared-socket` |
| **Adapter kind** | `web-socket` |
| **Response policy** | `decoded-incoming-messages` |
| **State lifetime** | `per-composed-shared-instance` |
| **Cancellation policy** | `close-socket-on-last` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-06.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/web-socket.test.ts).

## Completion profile

A clean close event completes the incoming sequence. An unclean close event signals an error. A consumer who unsubscribes receives neither notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `clean-socket-close` |
| **Action** | `multicast-complete-and-reset` |
| **Knowledge** | `socket-session-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The first subscriber opens the socket. Overlapping subscribers to the same WebSocketSubject receive live messages from that connection. Earlier incoming messages are not replayed.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `live-subject` |
| **Activation** | `first-subscriber` |
| **Zero-consumer policy** | `reset-and-disconnect` |
| **Error reset** | `reset` |
| **Completion reset** | `reset` |
| **Replay policy** | `none-introduced` |

Outgoing values can queue before the socket opens. When the last subscriber leaves, an opening or open socket is asked to close. A later subscription can start a new connection.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live sensors | Give two displays the same current readings | A listens from 0 to 5 and B from 3 to 7. The socket opens at 1 and receives a, b, c at 2, 4, 6. | A sees a and b. B sees b and c. The final departure at 7 requests closure of the single socket. |

## Related behavior

- [rxjs/fetch:fromFetch](source-fromFetch.md) — contrast. Overlapping listeners share a socket instance. Two fetch subscriptions start two requests.
- [rxjs:fromEvent](source-fromEvent.md) — contrast. A socket session owns transport setup, outgoing messages and closure. A listener only attaches to a target.
- [rxjs:connectable](source-connectable.md) — contrast. A socket starts on its first subscription. A connectable requires an explicit connection owner.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.webSocket`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/dom/webSocket.ts) — implementation blob `b10c5d8d16f28557144e74e5f173681ff85956bc`.
- [src/webSocket/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/webSocket/index.ts) · `833d9504792a676f0ae94b434a26d78ed889f7b7`
- [src/internal/observable/dom/WebSocketSubject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/dom/WebSocketSubject.ts) · `9eecbf5ec53eb424980cdba3dd6fb2f1ca68079f`
- [src/internal/Subject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subject.ts) · `61ed267658e87fd2165d7723fc70ff38ff54854a`
- [src/internal/ReplaySubject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ReplaySubject.ts) · `67394b7c5d3d3c6f158603ea1c4319d40fe84645`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/dom/webSocket-spec.ts).
- **Validation note:** The graph has no implementation node for this function. There is no legacy profile. The SRC-06 transport tests use controlled events without a live network. The 0 → 1 topology describes incoming production. The returned subject also accepts outbound messages.

[← Catalog](README.md) · [RKU project](../README.md)
