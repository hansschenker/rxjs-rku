# Collect inner inputs then pair their values by position

**Reactive Knowledge Unit** · `operator.zipAll`

> Wait for final input set, then pair corresponding positions.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Collection |
| **Transformation** | Higher-order pairing — collect input descriptions, then consume one unmatched value per input per tuple. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (T*)* — outer sequence of inner descriptions (ObservableInputs in RxJS). |
| **Output** | T[]* — positional tuples in collection order, or optional projection result. |
| **Control** | Outer-completion activation barrier; all inner FIFOs nonempty for readiness. |
| **Time dependency** | No inner connection before outer complete; then connect collected inputs in order. Next that makes all queues nonempty triggers pairing. |
| **Internal state** | Collected input references, per-inner FIFO queues and completion flags. Input count and arrival skew can grow memory. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Seed/input references may themselves be shared. |
| **Cancellation** | Before barrier abandon collection; after activation close owned inner connections. Completed FIFO exhaustion closes remaining peers. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Collect descriptions until outer normal completion. Connect them and consume oldest unmatched value from each when all are available.

**Decision:** Outer completion establishes input set; inner completion plus exhausted FIFO proves no further tuple is possible. No reuse of consumed values.

**Completion:** Zero collected inputs completes without next. Any completed empty FIFO ends pairing after activation; empty plus never completes unlike combineLatestAll.

**Failure:** Outer error before barrier prevents inner activation; active error or projection failure closes owned connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `zipAll` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Collect |
| **Variant** | Collect inner inputs then pair their values by position |
| **Parameterization** | Optional projection (...tupleValues). Default array tuple in outer arrival order. joinAllInternals(zip,project) uses toArray then mergeMap; no explicit scheduler. Inputs may already be hot/eager; collection does not imply execution delayed. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite outer for activation, no scheduler. Positional pairing, not latest reuse. Empty input early termination follows pinned zip source. |
| **Validation status** | reviewed |

**Canonical behavior:** Collect outer ObservableInputs using toArray; no inner connects until outer normal completion. Then activate zip over the collected array, connecting in collection order while output remains open. Each inner next enqueues a value; once every queue is nonempty consume one oldest from each, emit a fresh ordered tuple or optional projection result. Inner completion marks that input closed but its pending values remain usable. Complete when any completed inner queue is empty, either immediately on empty completion or after its last buffered value is consumed; cancel remaining connections. Zero collected inputs completes silently. EMPTY plus NEVER after the outer barrier completes without tuple, unlike combineLatestAll. Non-completing outer never activates inners and collection may grow indefinitely. Inner skew can grow FIFO queues without bound. Outer error/cancel before barrier prevents inner activation; active error or cancel afterward releases owned connections. No implicit scheduling or sharing; hot preconnection values are not captured.

**Qualification:** Collect outer ObservableInputs using toArray; no inner connects until outer normal completion. Then activate zip over the collected array, connecting in collection order while output remains open. Each inner next enqueues a value; once every queue is nonempty consume one oldest from each, emit a fresh ordered tuple or optional projection result. Inner completion marks that input closed but its pending values remain usable. Complete when any completed inner queue is empty, either immediately on empty completion or after its last buffered value is consumed; cancel remaining connections. Zero collected inputs completes silently. EMPTY plus NEVER after the outer barrier completes without tuple, unlike combineLatestAll. Non-completing outer never activates inners and collection may grow indefinitely. Inner skew can grow FIFO queues without bound. Outer error/cancel before barrier prevents inner activation; active error or cancel afterward releases owned connections. No implicit scheduling or sharing; hot preconnection values are not captured. Ordinary non-reentrant delivery; finite outer for activation, no scheduler. Positional pairing, not latest reuse. Empty input early termination follows pinned zip source. Completion profile (0.12.0): Outer completion establishes final input set and activates pairing. Inner completion establishes finite remaining supply; exhaustion of a completed queue proves no more complete tuples can be formed and closes remaining inputs.

**Select when:** Collect all incoming inner inputs until outer completion, then connect and pair corresponding positions from the finalized input set. Collect outer ObservableInputs using toArray; no inner connects until outer normal completion. Then activate zip over the collected array, connecting in collection order while output remains open. Each inner next enqueues a value; once every queue is nonempty consume one oldest from each, emit a fresh ordered tuple or optional projection result. Inner completion marks that input closed but its pending values remain usable. Complete when any completed inner queue is empty, either immediately on empty completion or after its last buffered value is consumed; cancel remaining connections. Zero collected inputs completes silently. EMPTY plus NEVER after the outer barrier completes without tuple, unlike combineLatestAll. Non-completing outer never activates inners and collection may grow indefinitely. Inner skew can grow FIFO queues without bound. Outer error/cancel before barrier prevents inner activation; active error or cancel afterward releases owned connections. No implicit scheduling or sharing; hot preconnection values are not captured. Ordinary non-reentrant delivery; finite outer for activation, no scheduler. Positional pairing, not latest reuse. Empty input early termination follows pinned zip source. Completion profile (0.12.0): Outer completion establishes final input set and activates pairing. Inner completion establishes finite remaining supply; exhaustion of a completed queue proves no more complete tuples can be formed and closes remaining inputs.

**Exclude when:** Need activation before outer completion, reuse latest values, independent forwarding, or bounded memory despite unbounded input collection/skew.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `outer-completes-then-input-buffer-exhaustion` |
| **Action** | `connect-collected-inputs-and-check-queue-exhaustion` |
| **Knowledge** | `inner-set-final-or-no-further-tuple-when-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Batch correlation | collect inner inputs then pair their values by position | Finite sequence of ordered result streams | After outer completion, pair one value per position; terminate when a completed stream has no buffered values left. |

## Related behavior

- [zipWith](zipWith.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [combineLatestAll](combineLatestAll.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [mergeAll](mergeAll.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [toArray](toArray.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.zipAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipAll.ts) — implementation blob `697cff51b2e0e655c2ad217c34e61c2de50708a0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/zipAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-10 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-10 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
