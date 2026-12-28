# Pair input values by position

**Reactive Knowledge Unit** · `operator.zipWith`

> Pair corresponding sequence positions rather than timestamps or latest values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Positional pairing |
| **Transformation** | Multi-input pairing — consume exactly one oldest unmatched value per input per tuple. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, T2*, …, Tn* — fixed input sequences, n ≥ 2 in scoped profile. |
| **Output** | [T1,T2,…,Tn]* — ordered tuples matched by ordinal position. |
| **Control** | All input FIFO queues must be nonempty. |
| **Time dependency** | Connect source first, then others while output is open; a next that makes all queues nonempty triggers pairing. No scheduling introduced. |
| **Internal state** | FIFO of unmatched values and completion flag per input; unbounded skew can grow queues. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Complete or cancel closes remaining active connections and discards unmatched values that cannot form another tuple. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Enqueue each observed value, consume the oldest value from each queue when all are nonempty, emit one tuple.

**Decision:** Completion marks an input closed, but its remaining buffered values are still usable. A completed empty queue proves no future full tuple is possible.

**Completion:** Complete immediately once any completed input queue is empty, including after the tuple that drains its final value.

**Failure:** Unhandled active input error terminates output. Pending values are not emitted as partial tuples on failure or cancellation.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `zipWith` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Pair |
| **Variant** | Pair input values by position |
| **Parameterization** | Variadic ObservableInputs, no result selector in public With signature. One or more extras in vector; no extras yields singleton tuples. Arrays/iterables are valid inputs. Synchronous early closure can prevent connection to later inputs. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed input set; one or more auxiliary inputs for pairing. No implicit scheduling/sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Subscribe to primary then other inputs in argument order, stopping further subscription attempts when output closes. Maintain a FIFO of unmatched values and a normal completion flag per input. Each next enqueues its value. If every queue is nonempty, remove the oldest from each and emit a new ordered tuple. Mark a completed input closed but retain its unmatched values until consumed. Complete as soon as any completed input has an empty queue, either on its completion or after emitting the tuple that exhausts it. Release remaining active inputs; unmatched excess values cannot form another tuple. Error from an active input fails output; downstream cancellation discards pending queues. No scheduling or sharing. Arrival-rate skew can produce unbounded queues; pairing is positional, not simultaneous in time.

**Qualification:** Subscribe to primary then other inputs in argument order, stopping further subscription attempts when output closes. Maintain a FIFO of unmatched values and a normal completion flag per input. Each next enqueues its value. If every queue is nonempty, remove the oldest from each and emit a new ordered tuple. Mark a completed input closed but retain its unmatched values until consumed. Complete as soon as any completed input has an empty queue, either on its completion or after emitting the tuple that exhausts it. Release remaining active inputs; unmatched excess values cannot form another tuple. Error from an active input fails output; downstream cancellation discards pending queues. No scheduling or sharing. Arrival-rate skew can produce unbounded queues; pairing is positional, not simultaneous in time. Ordinary non-reentrant delivery; fixed input set; one or more auxiliary inputs for pairing. No implicit scheduling/sharing. Completion profile (0.11.0): Input completion establishes a finite remaining supply, not necessarily output termination. Consume buffered values as peers arrive; as soon as a completed input queue is empty no further full tuple is possible and output completes, closing remaining connections.

**Select when:** Combine the first unconsumed value from each input into a tuple, pairing by ordinal position rather than time. Subscribe to primary then other inputs in argument order, stopping further subscription attempts when output closes. Maintain a FIFO of unmatched values and a normal completion flag per input. Each next enqueues its value. If every queue is nonempty, remove the oldest from each and emit a new ordered tuple. Mark a completed input closed but retain its unmatched values until consumed. Complete as soon as any completed input has an empty queue, either on its completion or after emitting the tuple that exhausts it. Release remaining active inputs; unmatched excess values cannot form another tuple. Error from an active input fails output; downstream cancellation discards pending queues. No scheduling or sharing. Arrival-rate skew can produce unbounded queues; pairing is positional, not simultaneous in time. Ordinary non-reentrant delivery; fixed input set; one or more auxiliary inputs for pairing. No implicit scheduling/sharing. Completion profile (0.11.0): Input completion establishes a finite remaining supply, not necessarily output termination. Consume buffered values as peers arrive; as soon as a completed input queue is empty no further full tuple is possible and output completes, closing remaining connections.

**Exclude when:** Need latest-value reuse, time-based matching, independent forwarding, or bounded memory without limiting input skew.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `input-completion-and-buffer-exhaustion` |
| **Action** | `mark-completed-and-check-queue-exhaustion` |
| **Knowledge** | `no-further-complete-tuple-when-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `with-variadic` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Ordered correlation | pair input values by position | Two ordered sequences of request and response records | One tuple per matching ordinal position; stop once a completed input has no more buffered values. |

## Related behavior

- [combineLatestWith](combineLatestWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [withLatestFrom](withLatestFrom.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [sequenceEqual](sequenceEqual.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs/operators:zip](zip.md) — extended-by-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [rxjs:zip](source-zip.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.zipWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipWith.ts) — implementation blob `22eaad79382c9829d9b296461ce0047db7fea646`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/zipWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-09 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-09 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
