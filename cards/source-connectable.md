# Start one shared run on command

**Reactive Knowledge Unit** · `source.connectable`

> Let consumers attach before starting a shared source, then control its lifetime separately.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Start one shared run on command |
| **Transformation** | Distribute each live value to all attached consumers through a shared connector. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | One source, a choice of connector and a rule for replacing it after disconnection. |
| **Output** | A sequence consumers can observe and a separate way to start the source. By default each consumer receives only values sent while attached. |
| **Control** | Create the connector immediately. Only an explicit start connects the source, even if there are no consumers. |
| **Time dependency** | The source sets the pace. A synchronous run can finish before the start call returns. No scheduling is added. |
| **Internal state** | Keep the current connector and the handle for the source connection. A custom connector can also remember past values. |
| **Sharing** | Consumers on one connector share a run. Starting again reuses an established open connection. Starting again during synchronous setup can launch a second run. |
| **Cancellation** | The source stays connected even when the last consumer leaves. Closing the source handle stops that run silently. By default, existing consumers stay attached to the old connector and need a new subscription for the next run. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Attach both displays before starting. They can then read the same four measurements from one run. A display arriving after the run waits for a new start under the default settings.

**Decision:** Choose explicit control when the owner of the source decides when to start and stop it. Keeping the same connector across a manual pause lets its consumers resume together.

**Completion:** Source completion reaches attached consumers. By default, a fresh connector is ready for a new group. A retained completed connector still reports completion.

**Failure:** A source failure reaches attached consumers and resets the connector by default. A retained failed connector still reports the old error even if a new run starts.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Explicit connection** | `rxjs:connectable` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Connection |
| **Variant** | Attach consumers before starting a shared execution |
| **Parameterization** | connectable(source, config?). Omitting config supplies a new Subject and resetOnDisconnect = true. A supplied config requires connector, a factory for a SubjectLike. A ReplaySubject can retain history. No scheduler is added. |
| **Reviewed scope** | One input and one connectable description. The default Subject distributes one active execution to any number of attached consumers. Ordinary non-reentrant activation with resetOnDisconnect true. |
| **Validation status** | reviewed |

**Canonical behavior:** Create the connector immediately. Subscribing attaches a consumer to it. Start upstream with connect(), even at zero consumers. Repeated calls reuse the open handle once assigned. The default Subject forwards only live values. Consumers can leave independently and the last departure leaves upstream active. Source completion or error reaches attached consumers and connection teardown installs a fresh Subject.

**Qualification:** Manual disconnect silently closes upstream. By default existing consumers remain on the old Subject and must detach and subscribe anew. With resetOnDisconnect false a live Subject survives a gap, while a stopped one retains its terminal state even if a later connect starts work. Calling connect again during synchronous startup can start another execution before handle assignment.

**Select when:** Create a shared input whose owner explicitly starts and stops the upstream connection.

**Exclude when:** Use share for automatic activation and disconnection by consumer count. A manual connection needs an owner even after every consumer leaves.

## Explicit connection

Subscribe to attach a consumer. Call `connect()` to start the source, even when there are no consumers. Keep the returned connection to stop the source.

| Dimension | Description |
| --- | --- |
| **Emission policy** | `per-shared-source-next` |
| **State lifetime** | `per-composed-shared-instance` |
| **Error policy** | `multicast-error-and-reset` |
| **Cancellation policy** | `detach-consumer-or-explicit-disconnect` |

[Explicit connection and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-05.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/connectable.test.ts).

## Completion profile

Source completion reaches consumers on the current connector. A manual disconnect is silent. By default, existing consumers stay attached to the old subject and must subscribe again to follow a new connection.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-and-reset` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The default Subject delivers live values to attached consumers. A custom connector can replay values. Removing the last consumer leaves the source connected.

| Dimension | Description |
| --- | --- |
| **State lifetime** | `per-composed-shared-instance` |
| **Scope** | `across-output-subscribers` |
| **Connector** | `live-subject` |
| **Activation** | `explicit-connect` |
| **Zero-consumer policy** | `keep-active-until-explicit-disconnect` |
| **Error reset** | `reset` |
| **Completion reset** | `reset` |
| **Replay policy** | `none-introduced` |

By default each disconnect creates a fresh Subject. With `resetOnDisconnect: false`, a live subject keeps its observers across a gap. A subject that already completed or errored stays stopped even if another `connect()` starts fresh source work.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Sensor displays | Let the sensor keep running while displays change | Connect at 2. Readings arrive at 3, 5, 7, 9 and 11. The last display leaves at 8 and another arrives at 10. | The source remains connected until completion at 13. The new display gets the reading at 11 and misses the one at 9. |

## Related behavior

- [share](share.md) — contrast. The default share starts on the first consumer. The owner of a connectable starts its input explicitly.
- [connect](connect.md) — contrast. The connect operator scopes a shared execution to a selector result. The static helper exposes a separate connection handle.
- [publish](publish.md) — contrast. Both support explicit activation. The default helper replaces its Subject on teardown. The legacy publish() retains the same Subject.
- [rxjs:partition](source-partition.md) — contrast. Partition describes two views. Connectable lets both attach before one shared source starts.
- [rxjs/webSocket:webSocket](source-webSocket.md) — contrast. A socket starts on its first subscription. A connectable requires an explicit connection owner.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.connectable`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/connectable.ts) — implementation blob `4609118ec5245e432d25a47a66f362795162df9a`.
- [src/internal/observable/defer.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts) · `2bd3db90bcd7bdcdff5e821946f5e9c602bc2718`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/Subject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subject.ts) · `61ed267658e87fd2165d7723fc70ff38ff54854a`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/connectable-spec.ts).
- **Validation note:** SRC-05 checks scoped behavior in RxJS 7.8.2. The imported helper node links to SHR.Connection and the execution view of Distribution. One returned description can serve many consumers. There is no matching legacy profile.

[← Catalog](README.md) · [RKU project](../README.md)
