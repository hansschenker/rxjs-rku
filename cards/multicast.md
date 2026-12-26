# Distribute through a configurable connector

**Reactive Knowledge Unit** · `operator.multicast`

> Choose a connector and explicitly activate one shared upstream execution.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Configurable connection |
| **Transformation** | Connector defines value selection, retention and distribution. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description; connector instance or factory; optional selector. |
| **Output** | T* per observer in manual form, governed by connector; selector result R* in selector form. |
| **Control** | Explicit activation in manual form; optional selector connects after result subscription. Factory determines connector generation. |
| **Time dependency** | No scheduler introduced; activation order and source notifications determine behavior. |
| **Internal state** | Connection handle and current connector; retention depends on connector. |
| **Sharing** | One active upstream per manually composed instance; selector form has an output-owned source connection but may reuse supplied connector. |
| **Cancellation** | Consumer detachment leaves upstream active without reference counting. Explicit connection cancellation tears down upstream without synthetic terminal; fixed connectors retain state. Fresh factory may replace connector and leave old observers attached to the old generation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connector defines value selection, retention and distribution. Explicit activation in manual form; optional selector connects after result subscription. Factory determines connector generation.

**Decision:** Instance preserves connector identity; fresh factory may create a generation after teardown. No automatic migration of old observer subscriptions.

**Completion:** Forward source completion to captured connector; selector governs its own output.

**Failure:** Forward error to connector; fixed stopped connector remains stopped, fresh factory may replace it.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `multicast` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Live |
| **Variant** | distributeWithConnector |
| **Parameterization** | subject: Subject<T> \| (() => Subject<T>); optional selector(shared$: Observable<T>) => ObservableInput<R>; no selector returns ConnectableObservable<T>. |
| **Reviewed scope** | Manual connectable overload, ordinary non-reentrant execution with a standard Subject instance or factory; selector forms separately qualified; no refCount. |
| **Validation status** | reviewed |

**Canonical behavior:** Accept a Subject instance or a factory. An instance is reused, including its retained values or terminal state. A factory is called when no cached subject exists or it is stopped; a factory returning fresh subjects creates new generations after termination or manual disconnection. Existing observers on a detached old nonterminal subject are not automatically migrated or completed. With a selector, multicast delegates to connect with the supplied connector factory, subscribes selector output before source, and returns an ordinary Observable; an instance still persists across output subscriptions. A factory can also return the same subject. The connector defines delivery, retention and terminal semantics. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown.

**Qualification:** Accept a Subject instance or a factory. An instance is reused, including its retained values or terminal state. A factory is called when no cached subject exists or it is stopped; a factory returning fresh subjects creates new generations after termination or manual disconnection. Existing observers on a detached old nonterminal subject are not automatically migrated or completed. With a selector, multicast delegates to connect with the supplied connector factory, subscribes selector output before source, and returns an ordinary Observable; an instance still persists across output subscriptions. A factory can also return the same subject. The connector defines delivery, retention and terminal semantics. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable overload, ordinary non-reentrant execution with a standard Subject instance or factory; selector forms separately qualified; no refCount.

**Select when:** Choose a connector and explicitly activate one shared upstream execution. Accept a Subject instance or a factory. An instance is reused, including its retained values or terminal state. A factory is called when no cached subject exists or it is stopped; a factory returning fresh subjects creates new generations after termination or manual disconnection. Existing observers on a detached old nonterminal subject are not automatically migrated or completed. With a selector, multicast delegates to connect with the supplied connector factory, subscribes selector output before source, and returns an ordinary Observable; an instance still persists across output subscriptions. A factory can also return the same subject. The connector defines delivery, retention and terminal semantics. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable overload, ordinary non-reentrant execution with a standard Subject instance or factory; selector forms separately qualified; no refCount.

**Exclude when:** Need automatic subscriber activation with reset policies (share), or a fixed retention strategy without connector configuration.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-connector-dependent` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `configurable-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `connector-factory-dependent` |
| **Completion reset** | `connector-factory-dependent` |
| **Replay policy** | `connector-dependent` |

[OP-20 explicit activation analysis](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Instrument acquisition | Choose a connector and explicitly activate one shared upstream execution. | One cold acquisition and a chosen Subject factory | Observers attach before explicit start; one acquisition feeds the connector. |

## Related behavior

- [connect](connect.md) — contrast activation or connector retention. One shared upstream execution with connector-specific delivery.
- [publish](publish.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [publishBehavior](publishBehavior.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [publishLast](publishLast.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [publishReplay](publishReplay.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.multicast`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/multicast.ts) — implementation blob `4ea03d2f43d29928e3c98045643a00202aade3d4`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/multicast-spec.ts).
- **Validation note:** Pinned 7.8.2 implementation and upstream test cases inspected; [OP-20 verification](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) passed the scoped cases. Official deprecation retained as API metadata, not semantic exclusion.

[← Catalog](README.md) · [RKU project](../README.md)
