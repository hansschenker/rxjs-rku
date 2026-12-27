# Pair positions with optional result projection

**Reactive Knowledge Unit** · `operator.zip`

> Combine the first unconsumed value from each input into a tuple, pairing by ordinal position rather than time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Positional pairing |
| **Transformation** | Consume one value from each input FIFO; optionally project a positional tuple. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, …, Tn* — fixed input sequences. |
| **Output** | [T1,…,Tn]* or projected R*. |
| **Control** | All queues nonempty; optional result function. |
| **Time dependency** | Arrival that completes the next tuple triggers output; no introduced scheduler. |
| **Internal state** | One FIFO and completion flag per input. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Complete or cancel closes remaining active connections and discards unmatched values that cannot form another tuple. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Enqueue incoming values; when ready consume oldest from each input and emit tuple or its projected result.

**Decision:** Array-valued auxiliary input is one iterable stream in the pinned binding; declared list overload does not expand it. Spread auxiliary inputs to obtain separate connections.

**Completion:** Complete immediately once any completed input queue is empty, including after the tuple that drains its final value.

**Failure:** Unhandled active input error terminates output. Pending values are not emitted as partial tuples on failure or cancellation. A result projection that throws terminates execution.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:zip` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Pair |
| **Variant** | Pair input values by position with optional projection |
| **Parameterization** | variadic inputs with optional trailing result selector; delegates to static zip(source, ...sources). The static argument parser expands a sole array only if it is the sole argument after selector removal; the prepended primary source prevents expansion of the auxiliary array. Despite declared array-of-inputs overload, zip([b$,c$]) observes that array as one input emitting Observable objects, not two auxiliary connections. Use zip(b$,c$) or zip(...inputs) to pair all three streams. Selector receives positional values and emits its result, including Observable objects without flattening; failure terminates. No introduced scheduler. |
| **Reviewed scope** | Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** Subscribe to primary then other inputs in argument order, stopping further subscription attempts when output closes. Maintain a FIFO of unmatched values and a normal completion flag per input. Each next enqueues its value. If every queue is nonempty, remove the oldest from each and emit a new ordered tuple. Mark a completed input closed but retain its unmatched values until consumed. Complete as soon as any completed input has an empty queue, either on its completion or after emitting the tuple that exhausts it. Release remaining active inputs; unmatched excess values cannot form another tuple. Error from an active input fails output; downstream cancellation discards pending queues. No scheduling or sharing. Arrival-rate skew can produce unbounded queues; pairing is positional, not simultaneous in time. OP-21 extension: variadic inputs with optional trailing result selector; delegates to static zip(source, ...sources). The static argument parser expands a sole array only if it is the sole argument after selector removal; the prepended primary source prevents expansion of the auxiliary array. Despite declared array-of-inputs overload, zip([b$,c$]) observes that array as one input emitting Observable objects, not two auxiliary connections. Use zip(b$,c$) or zip(...inputs) to pair all three streams. Selector receives positional values and emits its result, including Observable objects without flattening; failure terminates. No introduced scheduler.

**Qualification:** Subscribe to primary then other inputs in argument order, stopping further subscription attempts when output closes. Maintain a FIFO of unmatched values and a normal completion flag per input. Each next enqueues its value. If every queue is nonempty, remove the oldest from each and emit a new ordered tuple. Mark a completed input closed but retain its unmatched values until consumed. Complete as soon as any completed input has an empty queue, either on its completion or after emitting the tuple that exhausts it. Release remaining active inputs; unmatched excess values cannot form another tuple. Error from an active input fails output; downstream cancellation discards pending queues. No scheduling or sharing. Arrival-rate skew can produce unbounded queues; pairing is positional, not simultaneous in time. OP-21 extension: variadic inputs with optional trailing result selector; delegates to static zip(source, ...sources). The static argument parser expands a sole array only if it is the sole argument after selector removal; the prepended primary source prevents expansion of the auxiliary array. Despite declared array-of-inputs overload, zip([b$,c$]) observes that array as one input emitting Observable objects, not two auxiliary connections. Use zip(b$,c$) or zip(...inputs) to pair all three streams. Selector receives positional values and emits its result, including Observable objects without flattening; failure terminates. No introduced scheduler. Scope: Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded.

**Select when:** Combine the first unconsumed value from each input into a tuple, pairing by ordinal position rather than time. variadic inputs with optional trailing result selector; delegates to static zip(source, ...sources). The static argument parser expands a sole array only if it is the sole argument after selector removal; the prepended primary source prevents expansion of the auxiliary array. Despite declared array-of-inputs overload, zip([b$,c$]) observes that array as one input emitting Observable objects, not two auxiliary connections. Use zip(b$,c$) or zip(...inputs) to pair all three streams. Selector receives positional values and emits its result, including Observable objects without flattening; failure terminates. No introduced scheduler.

**Exclude when:** Need latest-value reuse, time-based matching, independent forwarding, or bounded memory without limiting input skew. Use the separate rxjs:zip binding when every input comes from the call.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `input-completion-and-buffer-exhaustion` |
| **Action** | `mark-completed-and-check-queue-exhaustion` |
| **Knowledge** | `no-further-complete-tuple-when-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `legacy-selector-array-overload-mismatch` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Ordered correlation | pair input values by position | Two ordered sequences of request and response records | One tuple per matching ordinal position; stop once a completed input has no more buffered values. |

## Related behavior

- [zipWith](zipWith.md) — extends-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [combineLatestWith](combineLatestWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [withLatestFrom](withLatestFrom.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [sequenceEqual](sequenceEqual.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs:zip](source-zip.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.zip`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zip.ts) — implementation blob `f8c2f684ed885e98b7ec323debacc719eb836a06`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/zip-spec.ts).
- **Validation note:** Pinned 7.8.2 operator and With implementations reviewed; legacy upstream test reference pinned. Scoped OP-21 tests in test/reactive.test.ts passed in the SRC-04 run. See source.zip for the root function.

[← Catalog](README.md) · [RKU project](../README.md)
