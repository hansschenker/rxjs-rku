# Reference-counted connection lifetime

**Reactive Knowledge Unit** · `operator.refCount`

> Activate an existing connectable execution on observation and disconnect when the last counted consumer leaves.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Connection management |
| **Transformation** | Preserve connector-defined payload delivery; change the connection activation and lifetime policy. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — existing connectable description, with its own connector. |
| **Output** | T* per consumer, according to inherited connector and observation interval. |
| **Control** | Counted consumer connection and teardown; existing connection identity. |
| **Time dependency** | First observation activates; last counted release disconnects. No clock or scheduler introduced. |
| **Internal state** | The existing connectable holds the count and active connection. Each counted observer remembers the connection it joined. |
| **Sharing** | Two separately composed outputs over one connectable share its count, connection and connector. Direct observers of the connectable do not affect the count. |
| **Cancellation** | The last counted release disconnects the shared connection. During initial synchronous activation upstream work can continue briefly after downstream closes. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Attach the observer before activating upstream. Reuse the existing connection even when a second consumer arrives through a separately composed output.

**Decision:** Connect if the observer remains open after attachment. At the last counted release, disconnect only if the current connection matches the captured one or the observer is still waiting to receive its connection.

**Completion:** Inherit connector terminal delivery and connectable reset; fixed stopped connector can prevent later reactivation.

**Failure:** Propagate according to connector; teardown existing connection. Requires legacy ConnectableObservable semantics.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `refCount` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Connection |
| **Variant** | countedConnectionLifetime |
| **Parameterization** | No parameters; legacy ConnectableObservable prerequisite; connector inherited. |
| **Reviewed scope** | Legacy ConnectableObservable with a fixed connector or a connector factory. Includes multiple refCount outputs over the same connectable and early cancellation during synchronous activation. |
| **Validation status** | reviewed |

**Canonical behavior:** Increment the count on the supplied connectable before attaching each observer. If the observer remains open, connect or reuse the active connection. Two refCount outputs over the same connectable share one count and connection. Only counted observers affect that count. Each observer captures the connection it joined. On the last counted release, disconnect the current connection if it matches the captured one or if that observer has yet to receive its connection. Terminal events and manual disconnection reset the connection bookkeeping.

**Qualification:** The connectable supplies the connector and any replay. A stopped fixed connector can terminate a later observation immediately. A fresh connector factory can permit another execution. During initial synchronous activation the upstream subscription is attached only after subscribe returns. With a synchronous source of 1, 2, 3 and take(1), the consumer can receive only 1 while an upstream tap sees all three values. This behavior depends on the legacy ConnectableObservable implementation. The modern connectable() result has a different contract. No new scheduler is introduced.

**Select when:** Use the existing legacy connectable to coordinate activation and last-consumer disconnection across counted observers.

**Exclude when:** Need new connector or nonlegacy source.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `inherited-connectable-terminal` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-existing-connectable` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `inherited-connectable` |
| **Activation** | `first-subscriber` |
| **Zero-consumer policy** | `disconnect-existing-connectable` |
| **Error reset** | `connector-defined` |
| **Completion reset** | `connector-defined` |
| **Replay policy** | `connector-defined` |

[Counted connection ownership](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/SRC-01.md#who-owns-the-connection)

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | Stop monitoring when last counted observer leaves | Legacy connectable sensor stream | One active connection while counted consumers overlap; disconnect at last release. |

## Related behavior

- [share](share.md) — contrast execution or routing policy. Distinguish topology, activation and sharing.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.refCount`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) — implementation blob `c4162c0d7030580aaaea1d7b88d661438d7b658e`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/refCount-spec.ts).
- **Validation note:** The 2026-12-26 RxJS 7.8.2 tests in test/reactive.test.ts cover the ordinary scope and the documented lifetime or synchronous edge case.

[← Catalog](README.md) · [RKU project](../README.md)
