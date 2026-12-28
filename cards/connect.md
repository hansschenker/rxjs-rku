# Distribute one execution within a selector scope

**Reactive Knowledge Unit** · `operator.connect`

> Connect multiple branches to one source within an independently owned composed scope.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Scoped connection |
| **Transformation** | Distribute one source to selector branches; result transformation follows selector. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description, selector of shared stream and optional connector factory. |
| **Output** | R* — selected composition's result, not necessarily original payloads. |
| **Control** | Each output subscription creates connector and subscribes selector result before activating upstream. |
| **Time dependency** | Subscription order is explicit; no introduced scheduler. Delayed selector branches can miss synchronous values. |
| **Internal state** | Scope-local connector and owned subscriptions; selector may maintain its own state. |
| **Sharing** | Within one selector scope; independent output subscriptions get independent connectors and source connections. |
| **Cancellation** | Output owns its upstream and selector subscriptions. Synchronous early selector completion can still trigger source activation before immediate teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Allocate connector, subscribe selected workflow, then connect upstream through connector.

**Decision:** Default live connector; custom connector controls initial/history behavior. Selector determines result and terminal behavior.

**Completion:** Selector result completion ends scope and releases owned source; source completion is mediated by connector and selector.

**Failure:** Selector setup/result failure or source failure as handled by selected composition.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `connect` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Connection |
| **Variant** | distributeScoped |
| **Parameterization** | selector(shared$: Observable<T>) → ObservableInput<R>; optional {connector: () => SubjectLike<T>} default Subject. |
| **Reviewed scope** | Default fresh Subject; selector with immediately attached branches and ordinary execution; custom connector and early synchronous selector termination qualified. Domain output sensitivity and occurrence preservation are selector-dependent. |
| **Validation status** | reviewed |

**Canonical behavior:** Each output subscription allocates a new connector (default Subject), invokes selector with an Observable view of it, and subscribes the selector result to downstream before subscribing upstream to the connector. This establishes immediate selector branches before synchronous source execution; delayed selector subscriptions can still miss values with a live Subject. The output owns upstream subscription; no cross-output sharing, reference-count reset policy or manual connectable handle is introduced. Upstream next/error/complete reach the connector; downstream notifications are determined by the selector result, which may transform, delay, suppress or recover. The connector factory or selector may fail on setup. Explicit output cancellation detaches its owned upstream and selector subscriptions. In 7.8.2 source.subscribe(subject) is evaluated even if the selector result synchronously closed output; the returned upstream subscription is then added to the already closed subscriber and immediately torn down. This can cause unnecessary subscription effects, including synchronous production; no promise of preventing upstream activation on synchronous early selector termination. No scheduler is introduced by connect itself.

**Qualification:** Each output subscription allocates a new connector (default Subject), invokes selector with an Observable view of it, and subscribes the selector result to downstream before subscribing upstream to the connector. This establishes immediate selector branches before synchronous source execution; delayed selector subscriptions can still miss values with a live Subject. The output owns upstream subscription; no cross-output sharing, reference-count reset policy or manual connectable handle is introduced. Upstream next/error/complete reach the connector; downstream notifications are determined by the selector result, which may transform, delay, suppress or recover. The connector factory or selector may fail on setup. Explicit output cancellation detaches its owned upstream and selector subscriptions. In 7.8.2 source.subscribe(subject) is evaluated even if the selector result synchronously closed output; the returned upstream subscription is then added to the already closed subscriber and immediately torn down. This can cause unnecessary subscription effects, including synchronous production; no promise of preventing upstream activation on synchronous early selector termination. No scheduler is introduced by connect itself. Scope: Default fresh Subject; selector with immediately attached branches and ordinary execution; custom connector and early synchronous selector termination qualified. Domain output sensitivity and occurrence preservation are selector-dependent.

**Select when:** Compose multiple branches of one upstream execution within each output connection, establishing selector observation before upstream activation. Each output subscription allocates a new connector (default Subject), invokes selector with an Observable view of it, and subscribes the selector result to downstream before subscribing upstream to the connector. This establishes immediate selector branches before synchronous source execution; delayed selector subscriptions can still miss values with a live Subject. The output owns upstream subscription; no cross-output sharing, reference-count reset policy or manual connectable handle is introduced. Upstream next/error/complete reach the connector; downstream notifications are determined by the selector result, which may transform, delay, suppress or recover. The connector factory or selector may fail on setup. Explicit output cancellation detaches its owned upstream and selector subscriptions. In 7.8.2 source.subscribe(subject) is evaluated even if the selector result synchronously closed output; the returned upstream subscription is then added to the already closed subscriber and immediately torn down. This can cause unnecessary subscription effects, including synchronous production; no promise of preventing upstream activation on synchronous early selector termination. No scheduler is introduced by connect itself. Scope: Default fresh Subject; selector with immediately attached branches and ordinary execution; custom connector and early synchronous selector termination qualified. Domain output sensitivity and occurrence preservation are selector-dependent.

**Exclude when:** Need sharing across independent outer subscriptions, or manual connection lifetime separate from the selector.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `selector-result` |
| **Condition** | `selector-result-completes` |
| **Action** | `propagate-and-release-owned-source` |
| **Knowledge** | `selector-scope-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-subscription` |
| **Scope** | `within-selector-scope` |
| **Connector** | `live-subject` |
| **Activation** | `after-selector-subscription` |
| **Zero-consumer policy** | `owned-by-output-scope` |
| **Error reset** | `new-connector-per-scope` |
| **Completion reset** | `new-connector-per-scope` |
| **Replay policy** | `none-introduced` |

[OP-17 sharing analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-17.md) — defaults and qualified variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Signal analysis | Compose multiple branches of one upstream execution within each output connection, establishing selector observation before upstream activation. | A cold synchronous stream and two selector branches | Both branches receive values from a single source activation, with independent scopes for separate output subscribers. |

## Related behavior

- [share](share.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [shareReplay](shareReplay.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [multicast](multicast.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [rxjs:connectable](source-connectable.md) — contrast. The connect operator scopes a shared execution to a selector result. The static helper exposes a separate connection handle.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.connect`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) — implementation blob `4a6b3c4c20b403000b35fa283789a14e710d37d3`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/connect-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-17 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
