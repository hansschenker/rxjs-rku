# Broadcast final successful value with explicit activation

**Reactive Knowledge Unit** · `operator.publishLast`

> Activate one shared calculation explicitly and distribute only its final successful value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Final result |
| **Transformation** | Retain only latest source value; release on successful completion. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — one source description. |
| **Output** | T? per observer on successful termination; no next before completion. |
| **Control** | Explicit connect starts source; normal completion releases pending value. |
| **Time dependency** | No scheduler introduced; activation order and source notifications determine behavior. |
| **Internal state** | Fixed final-value connector, pending latest value/has-value flag, connection handle. |
| **Sharing** | All observers share a single final result, including late observers after success. |
| **Cancellation** | Consumer detachment leaves upstream active without reference counting. Explicit connection cancellation tears down upstream without synthetic terminal; fixed connectors retain state.  |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Retain only latest source value; release on successful completion. Explicit connect starts source; normal completion releases pending value.

**Decision:** On next replace pending value. On disconnect retain it without releasing; nonterminal reconnect may reuse it.

**Completion:** If any value retained emit final value then complete; otherwise complete without next.

**Failure:** Error without releasing cached value; late observers receive error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `publishLast` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Final |
| **Variant** | broadcastFinal |
| **Parameterization** | publishLast() => ConnectableObservable<T>; no selector. |
| **Reviewed scope** | Manual connectable, ordinary non-reentrant execution, no refCount; no selector. |
| **Validation status** | reviewed |

**Canonical behavior:** A fixed AsyncSubject remembers the latest value but sends no next while the source is running. On normal completion it emits the last observed value if any and completes; empty completion emits only complete. Late observers after success receive the same final value and complete. Error sends error without any cached final value. Disconnection alone does not release a value or clear the pending value; the same nonterminal subject can retain a value across a reconnect, including an empty subsequent source execution. An infinite nonterminating source never releases a final value. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown.

**Qualification:** A fixed AsyncSubject remembers the latest value but sends no next while the source is running. On normal completion it emits the last observed value if any and completes; empty completion emits only complete. Late observers after success receive the same final value and complete. Error sends error without any cached final value. Disconnection alone does not release a value or clear the pending value; the same nonterminal subject can retain a value across a reconnect, including an empty subsequent source execution. An infinite nonterminating source never releases a final value. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable, ordinary non-reentrant execution, no refCount; no selector.

**Select when:** Activate one shared calculation explicitly and distribute only its final successful value. A fixed AsyncSubject remembers the latest value but sends no next while the source is running. On normal completion it emits the last observed value if any and completes; empty completion emits only complete. Late observers after success receive the same final value and complete. Error sends error without any cached final value. Disconnection alone does not release a value or clear the pending value; the same nonterminal subject can retain a value across a reconnect, including an empty subsequent source execution. An infinite nonterminating source never releases a final value. Observation and activation are separate: subscribe attaches to the connector without subscribing upstream. Calling connect() creates at most one active upstream subscription, repeated active calls return that connection. Unsubscribing a consumer does not disconnect the source (no refCount in this scope); unsubscribing the connection tears down upstream without synthesizing completion. ConnectableObservable clears its cached connector reference on teardown; a fixed factory returns the same subject, whereas a fresh factory creates a new one. No scheduler is introduced. A terminal fixed subject stays terminal; a later explicit connect() may still execute upstream even though its subject cannot deliver new notifications. Source complete/error are forwarded to the captured connector after connection teardown. Scope: Manual connectable, ordinary non-reentrant execution, no refCount; no selector.

**Exclude when:** Need progressive live values, release on cancellation, or terminal result on error.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-final-then-complete-retain` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `async-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `retain` |
| **Completion reset** | `retain` |
| **Replay policy** | `final-on-successful-completion` |

[OP-20 explicit activation analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-20.md) — manual scope, connector retention and qualified selector variants. Official deprecation is API metadata, not semantic exclusion in 7.8.2.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Shared report calculation | Activate one shared calculation explicitly and distribute only its final successful value. | Several intermediate results and completion | All observers receive only the final result on successful completion, including later observers. |

## Related behavior

- [publishReplay](publishReplay.md) — contrast activation or connector retention. One shared upstream execution with connector-specific delivery.
- [multicast](multicast.md) — connector specialization. Manual activation through a connector; not a function alias.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.publishLast`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishLast.ts) — implementation blob `ded47fb523c97aeb4488cfa9961ea55390df73f2`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/publishLast-spec.ts).
- **Validation note:** Pinned 7.8.2 implementation and upstream test cases inspected; [OP-20 verification](https://github.com/hansschenker/rxjs-rag/actions/runs/49116186390) passed the scoped cases. Official deprecation retained as API metadata, not semantic exclusion.

[← Catalog](README.md) · [RKU project](../README.md)
