# Connect inputs with configurable concurrent capacity

**Reactive Knowledge Unit** · `operator.merge`

> Connect a fixed group of inputs with overlap allowed and forward every observed value independently.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Concurrent combination |
| **Transformation** | Concurrent forwarding; optionally limit active connections and schedule input-description admission. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, …, Tn* — fixed input sequences. |
| **Output** | (T1 \| … \| Tn)* — original observed values. |
| **Control** | Unbounded capacity by default; optional positive finite capacity and admission scheduler. |
| **Time dependency** | Input descriptions arrive immediately or on a scheduler. Admission occurs when capacity permits; completion releases capacity. |
| **Internal state** | Active count, pending input descriptions and list completion state. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation releases all owned active subscriptions. Physical abort depends on producer teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward each active input next; queue descriptions at capacity; admit FIFO when a connection completes.

**Decision:** Finite capacity is a subscription policy, not a promise that external work has not already started. Capacity 1 gives sequential connection.

**Completion:** Complete when all admitted inputs complete and the fixed list is exhausted.

**Failure:** Unhandled input error closes active connections; synchronous termination can prevent later connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:merge` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Concurrent |
| **Variant** | Connect fixed inputs with configurable capacity |
| **Parameterization** | variadic inputs; optional trailing numeric concurrency and optional final scheduler, extracted in that order after popping scheduler. Constructs from([source, ...args], scheduler).pipe(mergeAll(concurrent)). Default Infinity; positive finite capacity limits active input subscriptions and queues input descriptions FIFO, admitting on normal completion. Capacity 1 is sequential observation; zero/negative can leave the queue pending indefinitely, outside supported construction scope. Scheduler affects production/admission of descriptions, not inner delivery. A sole array remains one input. Queueing does not imply cancellation or postponement of externally owned producer work. |
| **Reviewed scope** | Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** Build an internal finite sequence of the primary and argument inputs, then flatten with unbounded merge admission. Connect primary first and others in declared order without waiting for normal completion, provided the output remains open. Forward each observed next as-is; no tuple, readiness barrier, global ordering or fairness guarantee. Synchronous input can complete before a later input is connected; a synchronous error or downstream early close can prevent later connections. Complete after all admitted inputs have completed and the internal list has drained. Error/cancellation tears down owned active subscriptions. No scheduler or implicit sharing introduced; actual hot/eager producer execution is independent of connection. OP-21 extension: variadic inputs; optional trailing numeric concurrency and optional final scheduler, extracted in that order after popping scheduler. Constructs from([source, ...args], scheduler).pipe(mergeAll(concurrent)). Default Infinity; positive finite capacity limits active input subscriptions and queues input descriptions FIFO, admitting on normal completion. Capacity 1 is sequential observation; zero/negative can leave the queue pending indefinitely, outside supported construction scope. Scheduler affects production/admission of descriptions, not inner delivery. A sole array remains one input. Queueing does not imply cancellation or postponement of externally owned producer work.

**Qualification:** Build an internal finite sequence of the primary and argument inputs, then flatten with unbounded merge admission. Connect primary first and others in declared order without waiting for normal completion, provided the output remains open. Forward each observed next as-is; no tuple, readiness barrier, global ordering or fairness guarantee. Synchronous input can complete before a later input is connected; a synchronous error or downstream early close can prevent later connections. Complete after all admitted inputs have completed and the internal list has drained. Error/cancellation tears down owned active subscriptions. No scheduler or implicit sharing introduced; actual hot/eager producer execution is independent of connection. OP-21 extension: variadic inputs; optional trailing numeric concurrency and optional final scheduler, extracted in that order after popping scheduler. Constructs from([source, ...args], scheduler).pipe(mergeAll(concurrent)). Default Infinity; positive finite capacity limits active input subscriptions and queues input descriptions FIFO, admitting on normal completion. Capacity 1 is sequential observation; zero/negative can leave the queue pending indefinitely, outside supported construction scope. Scheduler affects production/admission of descriptions, not inner delivery. A sole array remains one input. Queueing does not imply cancellation or postponement of externally owned producer work. Scope: Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded.

**Select when:** Connect a fixed group of inputs with overlap allowed and forward every observed value independently. variadic inputs; optional trailing numeric concurrency and optional final scheduler, extracted in that order after popping scheduler. Constructs from([source, ...args], scheduler).pipe(mergeAll(concurrent)). Default Infinity; positive finite capacity limits active input subscriptions and queues input descriptions FIFO, admitting on normal completion. Capacity 1 is sequential observation; zero/negative can leave the queue pending indefinitely, outside supported construction scope. Scheduler affects production/admission of descriptions, not inner delivery. A sole array remains one input. Queueing does not imply cancellation or postponement of externally owned producer work.

**Exclude when:** Need strict sequential connections, positional pairing, latest snapshots, or dynamically arriving input descriptions. Use the separate rxjs:merge binding when every input comes from the call.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `decrement-active-and-check-all-complete` |
| **Knowledge** | `input-ended-or-all-inputs-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `legacy-cap-and-admission-scheduler` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI actions | forward values from concurrently connected inputs | Keyboard and pointer action streams | Every observed action independently in actual arrival order, no latest tuple. |

## Related behavior

- [mergeWith](mergeWith.md) — extends-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [combineLatestWith](combineLatestWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeAll](mergeAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [raceWith](raceWith.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [rxjs:merge](source-merge.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.merge`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/merge.ts) — implementation blob `73fff7dd361b411d6d85e1f66f2a201ae58e11e6`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeWith-spec.ts).
- **Validation note:** Pinned 7.8.2 operator and With implementations reviewed; With upstream test reference retained for shared default scope; no same-name legacy spec at that path. Scoped OP-21 tests in test/reactive.test.ts passed in the SRC-04 run. See source.merge for the root function.

[← Catalog](README.md) · [RKU project](../README.md)
