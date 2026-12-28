# Combine latest values from all inputs

**Reactive Knowledge Unit** · `operator.combineLatestWith`

> Recompute a snapshot whenever any participating input changes, once all have values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Latest values |
| **Transformation** | Multi-input combination — retain latest values and emit snapshots on any input update. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, T2*, …, Tn* — fixed input sequences, n ≥ 2 in scoped profile. |
| **Output** | [T1,T2,…,Tn]* — fresh ordered latest-value tuples. |
| **Control** | Fixed additional inputs; all-input first-value readiness. |
| **Time dependency** | Connect source first, then other inputs in declared order; any input next after readiness triggers output. No scheduling introduced. |
| **Internal state** | One latest slot and first-value flag per input, active count; no FIFO payload history. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Downstream cancellation closes all owned active subscriptions; physical abort depends on producer teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Retain latest value per input. When each has supplied at least one next, every new input value triggers an ordered tuple.

**Decision:** Readiness and termination are distinct. A completed nonempty input retains its latest value; an empty input prevents readiness but need not terminate immediately.

**Completion:** Complete after all inputs complete; EMPTY plus NEVER remains silent and open in RxJS 7.8.2.

**Failure:** Unhandled input error terminates output. Single direct array argument is parsed as a list by inherited RxJS implementation; wrap in from(array). Synchronous terminal events may still permit later closed-child connection attempts.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `combineLatestWith` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Latest |
| **Variant** | Combine latest values from all inputs |
| **Parameterization** | Variadic other ObservableInputs; default tuple output, no result-selector parameter in public With signature. Scope uses at least one non-array argument or explicitly wrapped arrays. The inherited pipeable combineLatest argument parser treats a sole array as a list of inputs: combineLatestWith([1,2]) attempts invalid numeric inputs, despite array being a valid ObservableInput type. Use from([1,2]) to preserve one array-valued input source. With zero extra inputs, the primary alone emits singleton tuples. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed input set, at least one auxiliary in vector. Zero-extra-input and single-array parsing variants explicitly qualified. No scheduler or implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect primary source first, then auxiliary inputs in argument order. Retain one latest value per input and first-value readiness flags. Before all have supplied a value, store arrivals without emitting. Once ready, any input next updates its slot and emits a new tuple in source/argument order. Completed nonempty inputs retain their latest values for subsequent combinations. Complete after all connected inputs complete normally. An input completing empty makes readiness impossible, but 7.8.2 still waits for all input completions; EMPTY plus NEVER remains open. Unhandled input errors fail output and release owned subscriptions; cancellation closes them without a final tuple. No scheduling or implicit sharing introduced. Synchronous subscription attempts are ordered, not atomic; a later closed child subscription can still be attempted after synchronous failure.

**Qualification:** Connect primary source first, then auxiliary inputs in argument order. Retain one latest value per input and first-value readiness flags. Before all have supplied a value, store arrivals without emitting. Once ready, any input next updates its slot and emits a new tuple in source/argument order. Completed nonempty inputs retain their latest values for subsequent combinations. Complete after all connected inputs complete normally. An input completing empty makes readiness impossible, but 7.8.2 still waits for all input completions; EMPTY plus NEVER remains open. Unhandled input errors fail output and release owned subscriptions; cancellation closes them without a final tuple. No scheduling or implicit sharing introduced. Synchronous subscription attempts are ordered, not atomic; a later closed child subscription can still be attempted after synchronous failure. Ordinary non-reentrant delivery; fixed input set, at least one auxiliary in vector. Zero-extra-input and single-array parsing variants explicitly qualified. No scheduler or implicit sharing. Completion profile (0.11.0): Normal completion retains the last value if present and decrements active input count. Complete after all input completions; an empty input prevents readiness but does not short-circuit remaining lifetimes.

**Select when:** Combine the latest value of each input whenever any input emits after every input has emitted at least once. Connect primary source first, then auxiliary inputs in argument order. Retain one latest value per input and first-value readiness flags. Before all have supplied a value, store arrivals without emitting. Once ready, any input next updates its slot and emits a new tuple in source/argument order. Completed nonempty inputs retain their latest values for subsequent combinations. Complete after all connected inputs complete normally. An input completing empty makes readiness impossible, but 7.8.2 still waits for all input completions; EMPTY plus NEVER remains open. Unhandled input errors fail output and release owned subscriptions; cancellation closes them without a final tuple. No scheduling or implicit sharing introduced. Synchronous subscription attempts are ordered, not atomic; a later closed child subscription can still be attempted after synchronous failure. Ordinary non-reentrant delivery; fixed input set, at least one auxiliary in vector. Zero-extra-input and single-array parsing variants explicitly qualified. No scheduler or implicit sharing. Completion profile (0.11.0): Normal completion retains the last value if present and decrements active input count. Complete after all input completions; an empty input prevents readiness but does not short-circuit remaining lifetimes.

**Exclude when:** Need primary-only triggering, positional consumption, uncombined values, dynamic input set, or immediate completion once readiness becomes impossible.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `retain-latest-and-check-all-complete` |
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
| Reactive UI | combine latest values from all inputs | Independent price and quantity streams | Latest price/quantity tuple on any subsequent update after both have emitted. |

## Related behavior

- [withLatestFrom](withLatestFrom.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [combineLatestAll](combineLatestAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs/operators:combineLatest](combineLatest.md) — extended-by-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [rxjs:combineLatest](source-combineLatest.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.combineLatestWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) — implementation blob `b262f890b8a2213c82400ad98ae16c4edf59dc22`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/combineLatestWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-09 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-09 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
