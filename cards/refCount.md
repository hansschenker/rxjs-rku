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
| **Internal state** | Shared connectable count and current connection; per-observer captured connection identity. |
| **Sharing** | Inherit sharing and replay from the supplied connectable; no new connector introduced. |
| **Cancellation** | Release counted observation; last counted release disconnects. During initial synchronous activation downstream may close before upstream subscription is attached, so further upstream work may occur. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Attach observer before activating upstream; reuse existing connection; guard disconnect against stale connection identity.

**Decision:** Connect when a counted consumer remains open after attachment; disconnect on last counted release if connection identity matches or is not yet assigned.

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
| **Reviewed scope** | Legacy ConnectableObservable; ordinary counted observation, fixed/factory connectors and synchronous early close qualified. Synchronous initial activation cancellation caveat characterized. |
| **Validation status** | reviewed |

**Canonical behavior:** Automate an existing legacy ConnectableObservable connection. Increment the shared count before attaching the consumer; call connect only if the consumer remains open, reusing an active connection. On final counted consumer teardown disconnect if the current shared connection matches the captured one or it has not yet been assigned; this protects synchronous early unsubscription. Terminal source events and manual disconnection reset legacy connection bookkeeping; terminal signals go to the captured connector. Connector, replay and retention are inherited, not chosen by refCount. A fixed stopped connector may immediately terminate later observation without reconnecting; a fresh factory can permit fresh execution. Direct observers are not counted. Requires legacy ConnectableObservable semantics, not arbitrary Observable or modern connectable() result. No scheduler or new connector. Pinned runtime characterization: during initial synchronous connect(), upstream subscription is attached to the connection only after subscribe returns. Last-consumer synchronous cancellation (e.g. take(1)) closes downstream delivery but upstream tap still observes 1,2,3 before teardown. Do not guarantee immediate interruption of synchronous activation.

**Qualification:** Automate an existing legacy ConnectableObservable connection. Increment the shared count before attaching the consumer; call connect only if the consumer remains open, reusing an active connection. On final counted consumer teardown disconnect if the current shared connection matches the captured one or it has not yet been assigned; this protects synchronous early unsubscription. Terminal source events and manual disconnection reset legacy connection bookkeeping; terminal signals go to the captured connector. Connector, replay and retention are inherited, not chosen by refCount. A fixed stopped connector may immediately terminate later observation without reconnecting; a fresh factory can permit fresh execution. Direct observers are not counted. Requires legacy ConnectableObservable semantics, not arbitrary Observable or modern connectable() result. No scheduler or new connector. Scope: Legacy ConnectableObservable; ordinary counted observation, fixed/factory connectors and synchronous early close qualified. Pinned runtime characterization: during initial synchronous connect(), upstream subscription is attached to the connection only after subscribe returns. Last-consumer synchronous cancellation (e.g. take(1)) closes downstream delivery but upstream tap still observes 1,2,3 before teardown. Do not guarantee immediate interruption of synchronous activation.

**Select when:** Activate an existing connectable execution when observed and disconnect when its last counted consumer leaves. Automate an existing legacy ConnectableObservable connection. Increment the shared count before attaching the consumer; call connect only if the consumer remains open, reusing an active connection. On final counted consumer teardown disconnect if the current shared connection matches the captured one or it has not yet been assigned; this protects synchronous early unsubscription. Terminal source events and manual disconnection reset legacy connection bookkeeping; terminal signals go to the captured connector. Connector, replay and retention are inherited, not chosen by refCount. A fixed stopped connector may immediately terminate later observation without reconnecting; a fresh factory can permit fresh execution. Direct observers are not counted. Requires legacy ConnectableObservable semantics, not arbitrary Observable or modern connectable() result. No scheduler or new connector. Pinned runtime characterization: during initial synchronous connect(), upstream subscription is attached to the connection only after subscribe returns. Last-consumer synchronous cancellation (e.g. take(1)) closes downstream delivery but upstream tap still observes 1,2,3 before teardown. Do not guarantee immediate interruption of synchronous activation.

**Exclude when:** Need new connector or nonlegacy source.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `inherited-connectable-terminal` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

| Dimension | Description |
| --- | --- |
| **Scope** | `across-output-subscribers` |
| **Connector** | `inherited-connectable` |
| **Activation** | `first-subscriber` |
| **Zero-consumer policy** | `disconnect-existing-connectable` |
| **Error reset** | `connector-defined` |
| **Completion reset** | `connector-defined` |
| **Replay policy** | `connector-defined` |

[OP-17 sharing analysis](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/OP-17.md) — defaults and qualified variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | Stop monitoring when last counted observer leaves | Legacy connectable sensor stream | One active connection while counted consumers overlap; disconnect at last release. |

## Related behavior

- [share](share.md) — contrast execution or routing policy. Distinguish topology, activation and sharing.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.refCount`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) — implementation blob `c4162c0d7030580aaaea1d7b88d661438d7b658e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/refCount-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. OP-22 native tests authored; CI tracked separately. Initial CI confirmed synchronous activation caveat; revised characterization test asserts actual upstream vs downstream traces.

[← Catalog](README.md) · [RKU project](../README.md)
