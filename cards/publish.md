# Broadcast live with explicit activation

**Reactive Knowledge Unit** · `operator.publish`

> Register live observers before explicitly activating a single shared upstream execution.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Live distribution |
| **Transformation** | Broadcast live occurrences without retaining history. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — one source description. |
| **Output** | T* per currently attached consumer; no replay. |
| **Control** | Explicit connect; optional selector variant establishes branches before automatic source connection. |
| **Time dependency** | No scheduler introduced; activation order and source notifications determine behavior. |
| **Internal state** | Fixed live connector and upstream connection handle. |
| **Sharing** | One active execution across attached observers; selector variant uses fresh scope-local connector. |
| **Cancellation** | Consumer detachment leaves upstream active without reference counting. Explicit connection cancellation tears down upstream without synthetic terminal; fixed connectors retain state.  |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Broadcast live occurrences without retaining history. Explicit connect; optional selector variant establishes branches before automatic source connection.

**Decision:** Repeated active connect reuses handle. Manual disconnect preserves nonterminal connector; fixed terminal subject is not reset.

**Completion:** Current observers receive complete; late subscribers receive only complete.

**Failure:** Current and late observers receive error; no replay.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `publish` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Live |
| **Variant** | broadcastLive |
| **Parameterization** | publish() => ConnectableObservable<T>; publish(selector) => ordinary Observable<R> (selector-scoped, fresh Subject). |
| **Reviewed scope** | No-selector manual connectable form, ordinary non-reentrant execution, no refCount; selector form separately qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** A new Subject is allocated per composed instance via multicast(new Subject()). It delivers source next to currently attached observers only. Late subscriptions after normal completion get only complete; after error get only error. Manual disconnection does not stop this fixed Subject. Reconnecting a nonterminal instance reuses it and existing observers can receive the new execution. publish(selector) instead delegates to connect(selector), creating a fresh live connector per output subscription and subscribing the selector result before the source. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown.

**Qualification:** A new Subject is allocated per composed instance via multicast(new Subject()). It delivers source next to currently attached observers only. Late subscriptions after normal completion get only complete; after error get only error. Manual disconnection does not stop this fixed Subject. Reconnecting a nonterminal instance reuses it and existing observers can receive the new execution. publish(selector) instead delegates to connect(selector), creating a fresh live connector per output subscription and subscribing the selector result before the source. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: No-selector manual connectable form, ordinary non-reentrant execution, no refCount; selector form separately qualified.

**Select when:** Register live observers before explicitly activating a single shared upstream execution. A new Subject is allocated per composed instance via multicast(new Subject()). It delivers source next to currently attached observers only. Late subscriptions after normal completion get only complete; after error get only error. Manual disconnection does not stop this fixed Subject. Reconnecting a nonterminal instance reuses it and existing observers can receive the new execution. publish(selector) instead delegates to connect(selector), creating a fresh live connector per output subscription and subscribing the selector result before the source. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: No-selector manual connectable form, ordinary non-reentrant execution, no refCount; selector form separately qualified.

**Exclude when:** Need current value, retained history or completion-gated final value; or first-subscriber activation instead of manual.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-retain-connector` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `live-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `retain` |
| **Completion reset** | `retain` |
| **Replay policy** | `none-introduced` |

[OP-20 explicit activation analysis](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Synchronized measurement | Register live observers before explicitly activating a single shared upstream execution. | Synchronous cold source and two registered observers | Both receive all source occurrences after explicit start; a late observer receives no history. |

## Related behavior

- [share](share.md) — contrast activation or connector retention. One shared upstream execution with connector-specific delivery.
- [multicast](multicast.md) — connector specialization. Manual activation through a connector; not a function alias.
- [rxjs:connectable](source-connectable.md) — contrast. Both support explicit activation. The default helper replaces its Subject on teardown. The legacy publish() retains the same Subject.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.publish`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publish.ts) — implementation blob `6a4270564b6d0891594b11edd627c133608a62a1`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/publish-spec.ts).
- **Validation note:** Pinned 7.8.2 implementation and upstream test cases inspected; [OP-20 verification](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) passed the scoped cases. Official deprecation retained as API metadata, not semantic exclusion.

[← Catalog](README.md) · [RKU project](../README.md)
