# Broadcast retained history with explicit activation

**Reactive Knowledge Unit** · `operator.publishReplay`

> Explicitly activate one shared execution and replay retained history to later observers.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Historical replay |
| **Transformation** | Deliver retained source occurrences oldest-first on subscription, then live values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — one source description; count/age bounds and optional timestamp provider/selector. |
| **Output** | T* per observer, retained history followed by live values or terminal notification. |
| **Control** | Explicit connect; count and age determine history; selector overload uses a fixed connector with output-owned connections. |
| **Time dependency** | No delivery scheduler introduced. Optional age bound uses a timestamp provider on next or attachment. |
| **Internal state** | Fixed replay connector, buffered values/timestamps and upstream connection handle. |
| **Sharing** | One execution plus retained history per manually composed instance; selector overload shares fixed connector even across output subscriptions. |
| **Cancellation** | Consumer detachment leaves upstream active without reference counting. Explicit connection cancellation tears down upstream without synthetic terminal; fixed connectors retain state.  |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Deliver retained source occurrences oldest-first on subscription, then live values. Explicit connect; count and age determine history; selector overload uses a fixed connector with output-owned connections.

**Decision:** Trim on next/attachment; expiry at age boundary; manual disconnect retains history. Selector reuse is not equivalent to a fresh factory.

**Completion:** Deliver complete; late observers replay retained values then complete.

**Failure:** Broadcast error; late observers replay retained values then error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `publishReplay` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Replay |
| **Variant** | broadcastHistory |
| **Parameterization** | bufferSize?: number; windowTime?: number; optional timestampProvider or selector in third position, provider in fourth; no-selector overload is typed MonoTypeOperatorFunction<T> although runtime returns a ConnectableObservable<T>. |
| **Reviewed scope** | Manual connectable no-selector form, ordinary non-reentrant delivery, standard clock; optional selector and timestamp variants qualified; no refCount. |
| **Validation status** | reviewed |

**Canonical behavior:** One ReplaySubject is allocated per composed instance. Late observers synchronously receive retained values oldest-first, then live values or cached terminal notification, including replay before error. Count/age bounds default to Infinity and clamp to at least one; age expires when expiry timestamp <= now. Trimming occurs on next and subscription, not on a timer; timestampProvider is a clock, not a delivery scheduler. Manual disconnect preserves retained nonterminal history. IMPORTANT: publishReplay(..., selector) calls multicast(new ReplaySubject(...), selector) and captures a fixed ReplaySubject at composition. Unlike connect(selector, {connector: () => new ReplaySubject(...)}), the connector is not fresh per output subscription; after terminal state, a later selector may replay stale history and terminate while upstream can still be subscribed. The JSDoc fresh-factory migration is not unconditionally equivalent. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown.

**Qualification:** One ReplaySubject is allocated per composed instance. Late observers synchronously receive retained values oldest-first, then live values or cached terminal notification, including replay before error. Count/age bounds default to Infinity and clamp to at least one; age expires when expiry timestamp <= now. Trimming occurs on next and subscription, not on a timer; timestampProvider is a clock, not a delivery scheduler. Manual disconnect preserves retained nonterminal history. IMPORTANT: publishReplay(..., selector) calls multicast(new ReplaySubject(...), selector) and captures a fixed ReplaySubject at composition. Unlike connect(selector, {connector: () => new ReplaySubject(...)}), the connector is not fresh per output subscription; after terminal state, a later selector may replay stale history and terminate while upstream can still be subscribed. The JSDoc fresh-factory migration is not unconditionally equivalent. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable no-selector form, ordinary non-reentrant delivery, standard clock; optional selector and timestamp variants qualified; no refCount.

**Select when:** Explicitly activate one shared execution and replay retained history to later observers. One ReplaySubject is allocated per composed instance. Late observers synchronously receive retained values oldest-first, then live values or cached terminal notification, including replay before error. Count/age bounds default to Infinity and clamp to at least one; age expires when expiry timestamp <= now. Trimming occurs on next and subscription, not on a timer; timestampProvider is a clock, not a delivery scheduler. Manual disconnect preserves retained nonterminal history. IMPORTANT: publishReplay(..., selector) calls multicast(new ReplaySubject(...), selector) and captures a fixed ReplaySubject at composition. Unlike connect(selector, {connector: () => new ReplaySubject(...)}), the connector is not fresh per output subscription; after terminal state, a later selector may replay stale history and terminate while upstream can still be subscribed. The JSDoc fresh-factory migration is not unconditionally equivalent. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable no-selector form, ordinary non-reentrant delivery, standard clock; optional selector and timestamp variants qualified; no refCount.

**Exclude when:** Need fresh cache after error, no history, or automatic activation; selector form requiring fresh replay buffer per subscription.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-retain-history` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `replay-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `retain` |
| **Completion reset** | `retain` |
| **Replay policy** | `bounded-or-unbounded-history` |

[OP-20 explicit activation analysis](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry replay | Explicitly activate one shared execution and replay retained history to later observers. | Values a,b,c with buffer size 2 | A late observer receives b,c then the terminal notification if the source ended. |

## Related behavior

- [shareReplay](shareReplay.md) — contrast activation or connector retention. One shared upstream execution with connector-specific delivery.
- [multicast](multicast.md) — connector specialization. Manual activation through a connector; not a function alias.
- [publishBehavior](publishBehavior.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [publishLast](publishLast.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.publishReplay`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts) — implementation blob `47494e2a66cd01f124259d8bbb614f7b74f9b7a4`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/publishReplay-spec.ts).
- **Validation note:** Pinned 7.8.2 implementation and upstream test cases inspected; [OP-20 verification](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) passed the scoped cases. Official deprecation retained as API metadata, not semantic exclusion.

[← Catalog](README.md) · [RKU project](../README.md)
