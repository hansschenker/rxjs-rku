# Distribute live values across consumers

**Reactive Knowledge Unit** · `operator.share`

> Distribute a single active execution to overlapping consumers without replaying earlier data.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Sharing — Live distribution |
| **Transformation** | Preserve observed payloads and broadcast to attached consumers; no default replay. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — one upstream source description and connector/reset policy. |
| **Output** | T* per consumer — same live occurrences during connected observation. |
| **Control** | First consumer activates upstream; reference count and source terminal events govern reset. |
| **Time dependency** | No clock or scheduler in default policy; optional reset control determines deferred reset. |
| **Internal state** | Shared connector, upstream connection, reference count, terminal flags and pending reset subscription. |
| **Sharing** | One active execution per composed shared instance; separate compositions are independent. |
| **Cancellation** | Detach individual consumer; default last nonterminal consumer departure disconnects and resets. Configurable reset may retain source. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Attach each consumer to current connector, establish upstream only when needed, broadcast its live notifications.

**Decision:** Default reset on error, completion and zero consumers. Optional reset notifier next permits reset, empty completion does not; new consumers cancel pending nonterminal zero-count reset.

**Completion:** Notify old connector of completion; default reset permits a future fresh connection.

**Failure:** Broadcast source error and reset by default; a reset notifier error is reported as unhandled.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `share` |
| **Version** | 7.8.2 |
| **Semantic family** | SHR |
| **Strategy** | SHR.Live |
| **Variant** | distributeLive |
| **Parameterization** | ShareConfig: connector=() => new Subject(); resetOnError=true, resetOnComplete=true, resetOnRefCountZero=true. Each reset accepts boolean or notifier factory; error factory receives error. |
| **Reviewed scope** | Default Subject and immediate true reset policies in vector; custom connector, retained state and notifier variants separately qualified. Ordinary execution and documented reentrant connection allocation. No arbitrary connector guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** At pipeline composition allocate shared state for that returned Observable instance. First subscriber increments reference count, obtains the connector (default Subject), attaches downstream, and establishes one upstream connection. Subsequent overlapping subscribers attach to that connector; live next fans out without replay. Connection is assigned before upstream activation to support reentrant subscriptions. With default resetOnError, resetOnComplete and resetOnRefCountZero true, error/complete reset shared state and notify the old connector's consumers; last consumer leaving a nonterminal execution resets and disconnects upstream. Later subscription can create a fresh connector and source subscription. Reset flags can be false or notifier factories: false retains current state; notifier first next resets, empty completion does not, emitted notifier error is reported as unhandled rather than a reset. A new consumer before a pending nonterminal zero-count reset cancels that reset; terminal reset waits are not cancelled by new consumers. Custom connector can change history/initial-value behavior. Default is lazy, no scheduling introduced. Scope is one composed shared Observable, not all uses of the same operator factory.

**Qualification:** At pipeline composition allocate shared state for that returned Observable instance. First subscriber increments reference count, obtains the connector (default Subject), attaches downstream, and establishes one upstream connection. Subsequent overlapping subscribers attach to that connector; live next fans out without replay. Connection is assigned before upstream activation to support reentrant subscriptions. With default resetOnError, resetOnComplete and resetOnRefCountZero true, error/complete reset shared state and notify the old connector's consumers; last consumer leaving a nonterminal execution resets and disconnects upstream. Later subscription can create a fresh connector and source subscription. Reset flags can be false or notifier factories: false retains current state; notifier first next resets, empty completion does not, emitted notifier error is reported as unhandled rather than a reset. A new consumer before a pending nonterminal zero-count reset cancels that reset; terminal reset waits are not cancelled by new consumers. Custom connector can change history/initial-value behavior. Default is lazy, no scheduling introduced. Scope is one composed shared Observable, not all uses of the same operator factory. Scope: Default Subject and immediate true reset policies in vector; custom connector, retained state and notifier variants separately qualified. Ordinary execution and documented reentrant connection allocation. No arbitrary connector guarantee.

**Select when:** Distribute one active upstream execution to overlapping consumers without replaying earlier values. At pipeline composition allocate shared state for that returned Observable instance. First subscriber increments reference count, obtains the connector (default Subject), attaches downstream, and establishes one upstream connection. Subsequent overlapping subscribers attach to that connector; live next fans out without replay. Connection is assigned before upstream activation to support reentrant subscriptions. With default resetOnError, resetOnComplete and resetOnRefCountZero true, error/complete reset shared state and notify the old connector's consumers; last consumer leaving a nonterminal execution resets and disconnects upstream. Later subscription can create a fresh connector and source subscription. Reset flags can be false or notifier factories: false retains current state; notifier first next resets, empty completion does not, emitted notifier error is reported as unhandled rather than a reset. A new consumer before a pending nonterminal zero-count reset cancels that reset; terminal reset waits are not cancelled by new consumers. Custom connector can change history/initial-value behavior. Default is lazy, no scheduling introduced. Scope is one composed shared Observable, not all uses of the same operator factory. Scope: Default Subject and immediate true reset policies in vector; custom connector, retained state and notifier variants separately qualified. Ordinary execution and documented reentrant connection allocation. No arbitrary connector guarantee.

**Exclude when:** Require retained history, one independent scope per outer subscription, or an eagerly running producer.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `multicast-complete-and-reset` |
| **Knowledge** | `shared-execution-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Sharing profile

The description-level operator has one input and one output; distribution realizes one execution to multiple consumers within the stated scope.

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

[OP-17 sharing analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-17.md) — defaults and qualified variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI event processing | Distribute one active upstream execution to overlapping consumers without replaying earlier values. | One source description consumed by rendering and diagnostics | Both overlapping observers see the same producer occurrence; a late subscriber does not receive prior values. |

## Related behavior

- [shareReplay](shareReplay.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [connect](connect.md) — contrast sharing scope, connector and reset policy. One shared execution with explicit connection ownership.
- [publish](publish.md) — contrast activation or connector retention. Explicit activation and connector-specific delivery.
- [refCount](refCount.md) — contrast execution or routing policy. Distinguish existing connection control or independent branch routing from general behavior.
- [rxjs:connectable](source-connectable.md) — contrast. The default share starts on the first consumer. The owner of a connectable starts its input explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.share`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) — implementation blob `bc0c2707f2ada8295dbad08857fcca821bfbac46`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/share-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-17 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
