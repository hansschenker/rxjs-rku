# Broadcast initial and current values with explicit activation

**Reactive Knowledge Unit** · `operator.publishBehavior`

> Broadcast current state with a seed before explicit upstream activation.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Current state |
| **Transformation** | Deliver seed/current on subscription, followed by live values while connector is nonterminal. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description and initial T. |
| **Output** | T* per observer including one current value on nonterminal attachment. |
| **Control** | Explicit connect activates source, independently of initial/current delivery. |
| **Time dependency** | No scheduler introduced; activation order and source notifications determine behavior. |
| **Internal state** | Fixed current-value connector, seed/latest value and upstream connection handle. |
| **Sharing** | One execution and one current value shared by attached consumers. |
| **Cancellation** | Consumer detachment leaves upstream active without reference counting. Explicit connection cancellation tears down upstream without synthetic terminal; fixed connectors retain state.  |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Deliver seed/current on subscription, followed by live values while connector is nonterminal. Explicit connect activates source, independently of initial/current delivery.

**Decision:** Send current value on nonterminal subscription; preserve current through manual disconnect; no selector.

**Completion:** Complete all observers; late subscribers receive only complete, no current value.

**Failure:** Error all observers; late subscribers receive error, no current value.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `publishBehavior` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Current |
| **Variant** | broadcastCurrent |
| **Parameterization** | initialValue: T required; returns ConnectableObservable<T>; no selector. |
| **Reviewed scope** | Manual connectable form with seed, ordinary non-reentrant execution, no refCount; no selector overload. |
| **Validation status** | reviewed |

**Canonical behavior:** A fixed BehaviorSubject is seeded at composition. While nonterminal, each new observer synchronously receives its current value (the seed before the first upstream next), then live next values. Disconnect preserves the current value. Completion or error stops the subject; later observers receive only the corresponding terminal notification, not the last current value. This differs from ReplaySubject(1), which has no seed and replays retained history before terminal delivery. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown.

**Qualification:** A fixed BehaviorSubject is seeded at composition. While nonterminal, each new observer synchronously receives its current value (the seed before the first upstream next), then live next values. Disconnect preserves the current value. Completion or error stops the subject; later observers receive only the corresponding terminal notification, not the last current value. This differs from ReplaySubject(1), which has no seed and replays retained history before terminal delivery. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable form with seed, ordinary non-reentrant execution, no refCount; no selector overload.

**Select when:** Broadcast current state with a seed before explicit upstream activation. A fixed BehaviorSubject is seeded at composition. While nonterminal, each new observer synchronously receives its current value (the seed before the first upstream next), then live next values. Disconnect preserves the current value. Completion or error stops the subject; later observers receive only the corresponding terminal notification, not the last current value. This differs from ReplaySubject(1), which has no seed and replays retained history before terminal delivery. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable form with seed, ordinary non-reentrant execution, no refCount; no selector overload.

**Exclude when:** Need history after completion/error, multiple retained values, or no seed.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-retain-connector` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `behavior-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `retain` |
| **Completion reset** | `retain` |
| **Replay policy** | `current-while-active` |

[OP-20 explicit activation analysis](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Machine state display | Broadcast current state with a seed before explicit upstream activation. | Seed idle, then running | Observers receive idle before connection; later live observers immediately receive running. |

## Related behavior

- [publishReplay](publishReplay.md) — contrast activation or connector retention. One shared upstream execution with connector-specific delivery.
- [multicast](multicast.md) — connector specialization. Manual activation through a connector; not a function alias.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.publishBehavior`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishBehavior.ts) — implementation blob `d94589c09cbdbb4bd8bdb0548a6206f20af10494`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/publishBehavior-spec.ts).
- **Validation note:** Pinned 7.8.2 implementation and upstream test cases inspected; [OP-20 verification](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) passed the scoped cases. Official deprecation retained as API metadata, not semantic exclusion.

[← Catalog](README.md) · [RKU project](../README.md)
