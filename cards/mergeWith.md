# Forward values from concurrently connected inputs

**Reactive Knowledge Unit** · `operator.mergeWith`

> Forward all observed input values independently, allowing overlapping connections.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Concurrent combination |
| **Transformation** | Multi-input forwarding — interleave observed values without combining payloads. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, T2*, …, Tn* — fixed input sequences. |
| **Output** | (T1 \| T2 \| … \| Tn)* — individual original values. |
| **Control** | Fixed list; unbounded overlap allowed, no global readiness requirement. |
| **Time dependency** | Connect source first, then others in order without waiting for completion. Synchronous sources can finish before the next connects. |
| **Internal state** | Active connection count and internal list/flattening state; no payload buffer. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation releases all owned active subscriptions. Physical abort depends on producer teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect declared inputs while open and forward every observed next. Do not wait for first values from other inputs.

**Decision:** No global readiness or positional matching. Actual arrival order governs emissions; connection attempts are not simultaneous execution.

**Completion:** Complete when all admitted inputs complete and the fixed list is exhausted.

**Failure:** Unhandled input error closes active connections; synchronous termination can prevent later connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mergeWith` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Concurrent |
| **Variant** | Forward values from concurrently connected inputs |
| **Parameterization** | Variadic other ObservableInputs; no public concurrency cap or scheduler parameter in mergeWith signature. Zero extras is source forwarding. Scoped fixed unscheduled profile; use mergeAll/mergeMap or appropriate static merge variant for capacity control. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed input list, default unbounded overlap, no explicit scheduler. At least one other input in combination profile; zero extras qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Build an internal finite sequence of the primary and argument inputs, then flatten with unbounded merge admission. Connect primary first and others in declared order without waiting for normal completion, provided the output remains open. Forward each observed next as-is; no tuple, readiness barrier, global ordering or fairness guarantee. Synchronous input can complete before a later input is connected; a synchronous error or downstream early close can prevent later connections. Complete after all admitted inputs have completed and the internal list has drained. Error/cancellation tears down owned active subscriptions. No scheduler or implicit sharing introduced; actual hot/eager producer execution is independent of connection.

**Qualification:** Build an internal finite sequence of the primary and argument inputs, then flatten with unbounded merge admission. Connect primary first and others in declared order without waiting for normal completion, provided the output remains open. Forward each observed next as-is; no tuple, readiness barrier, global ordering or fairness guarantee. Synchronous input can complete before a later input is connected; a synchronous error or downstream early close can prevent later connections. Complete after all admitted inputs have completed and the internal list has drained. Error/cancellation tears down owned active subscriptions. No scheduler or implicit sharing introduced; actual hot/eager producer execution is independent of connection. Ordinary non-reentrant delivery; fixed input list, default unbounded overlap, no explicit scheduler. At least one other input in combination profile; zero extras qualified. Completion profile (0.11.0): Each normal completion decreases active count. Fixed list is already known; complete after all connections finish. No output emitted solely by completion.

**Select when:** Connect a fixed group of inputs with overlap allowed and forward every observed value independently. Build an internal finite sequence of the primary and argument inputs, then flatten with unbounded merge admission. Connect primary first and others in declared order without waiting for normal completion, provided the output remains open. Forward each observed next as-is; no tuple, readiness barrier, global ordering or fairness guarantee. Synchronous input can complete before a later input is connected; a synchronous error or downstream early close can prevent later connections. Complete after all admitted inputs have completed and the internal list has drained. Error/cancellation tears down owned active subscriptions. No scheduler or implicit sharing introduced; actual hot/eager producer execution is independent of connection. Ordinary non-reentrant delivery; fixed input list, default unbounded overlap, no explicit scheduler. At least one other input in combination profile; zero extras qualified. Completion profile (0.11.0): Each normal completion decreases active count. Fixed list is already known; complete after all connections finish. No output emitted solely by completion.

**Exclude when:** Need strict sequential connections, positional pairing, latest snapshots, a global capacity cap in this public API, or dynamically arriving input descriptions.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `decrement-active-and-check-all-complete` |
| **Knowledge** | `input-ended-or-all-inputs-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `with-variadic` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI actions | forward values from concurrently connected inputs | Keyboard and pointer action streams | Every observed action independently in actual arrival order, no latest tuple. |

## Related behavior

- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [combineLatestWith](combineLatestWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeAll](mergeAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [raceWith](raceWith.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [rxjs/operators:merge](merge.md) — extended-by-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [rxjs:merge](source-merge.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.mergeWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) — implementation blob `b0c81426fb66a547bfe746894c0802a2c5702c29`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-09 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-09 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
