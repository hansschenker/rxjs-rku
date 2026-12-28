# Coordinate latest values with optional result projection

**Reactive Knowledge Unit** · `operator.combineLatest`

> Combine the latest value of each input whenever any input emits after every input has emitted at least once.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Latest values |
| **Transformation** | Latest-value snapshot; optional function maps the ordered tuple to R. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, …, Tn* — fixed input sequences. |
| **Output** | [T1,…,Tn]* by default; R* with an optional result function. |
| **Control** | All-input first-value readiness; optionally project positional values. |
| **Time dependency** | Same arrival-driven latest policy; no scheduler introduced. |
| **Internal state** | Latest slots, readiness flags and active input count. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Downstream cancellation closes all owned active subscriptions; physical abort depends on producer teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Retain latest values; when ready, any input next triggers a tuple or its projected result.

**Decision:** A result function operates on the values rather than changing coordination. An input list is normalized before connecting.

**Completion:** Complete after all inputs complete; EMPTY plus NEVER remains silent and open in RxJS 7.8.2.

**Failure:** Unhandled input error terminates output. Single direct array argument is parsed as a list by inherited RxJS implementation; wrap in from(array). Synchronous terminal events may still permit later closed-child connection attempts. A result projection that throws terminates execution.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:combineLatest` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Latest |
| **Variant** | Combine latest values with optional projection |
| **Parameterization** | optional result selector after readiness; auxiliary input list or variadic arguments. The trailing function is removed at operator construction and invoked with the tuple spread as positional arguments on each combined emission. A sole array is expanded as the auxiliary source list; wrap an array in from to treat it as one data source. The selector can return any value (including an Observable object, not flattened); selector failure propagates and tears down. No scheduler option. Default tuple scope shares the same implementation as combineLatestWith. |
| **Reviewed scope** | Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect primary source first, then auxiliary inputs in argument order. Retain one latest value per input and first-value readiness flags. Before all have supplied a value, store arrivals without emitting. Once ready, any input next updates its slot and emits a new tuple in source/argument order. Completed nonempty inputs retain their latest values for subsequent combinations. Complete after all connected inputs complete normally. An input completing empty makes readiness impossible, but 7.8.2 still waits for all input completions; EMPTY plus NEVER remains open. Unhandled input errors fail output and release owned subscriptions; cancellation closes them without a final tuple. No scheduling or implicit sharing introduced. Synchronous subscription attempts are ordered, not atomic; a later closed child subscription can still be attempted after synchronous failure. OP-21 extension: optional result selector after readiness; auxiliary input list or variadic arguments. The trailing function is removed at operator construction and invoked with the tuple spread as positional arguments on each combined emission. A sole array is expanded as the auxiliary source list; wrap an array in from to treat it as one data source. The selector can return any value (including an Observable object, not flattened); selector failure propagates and tears down. No scheduler option. Default tuple scope shares the same implementation as combineLatestWith.

**Qualification:** Connect primary source first, then auxiliary inputs in argument order. Retain one latest value per input and first-value readiness flags. Before all have supplied a value, store arrivals without emitting. Once ready, any input next updates its slot and emits a new tuple in source/argument order. Completed nonempty inputs retain their latest values for subsequent combinations. Complete after all connected inputs complete normally. An input completing empty makes readiness impossible, but 7.8.2 still waits for all input completions; EMPTY plus NEVER remains open. Unhandled input errors fail output and release owned subscriptions; cancellation closes them without a final tuple. No scheduling or implicit sharing introduced. Synchronous subscription attempts are ordered, not atomic; a later closed child subscription can still be attempted after synchronous failure. OP-21 extension: optional result selector after readiness; auxiliary input list or variadic arguments. The trailing function is removed at operator construction and invoked with the tuple spread as positional arguments on each combined emission. A sole array is expanded as the auxiliary source list; wrap an array in from to treat it as one data source. The selector can return any value (including an Observable object, not flattened); selector failure propagates and tears down. No scheduler option. Default tuple scope shares the same implementation as combineLatestWith. Scope: Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded.

**Select when:** Combine the latest value of each input whenever any input emits after every input has emitted at least once. optional result selector after readiness; auxiliary input list or variadic arguments. The trailing function is removed at operator construction and invoked with the tuple spread as positional arguments on each combined emission. A sole array is expanded as the auxiliary source list; wrap an array in from to treat it as one data source. The selector can return any value (including an Observable object, not flattened); selector failure propagates and tears down. No scheduler option. Default tuple scope shares the same implementation as combineLatestWith.

**Exclude when:** Need primary-only triggering, positional consumption, uncombined values, dynamic input set, or immediate completion once readiness becomes impossible. Use the separate rxjs:combineLatest binding when every input comes from the call.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `retain-latest-and-check-all-complete` |
| **Knowledge** | `input-ended-or-all-inputs-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `legacy-list-and-selector` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Reactive UI | combine latest values from all inputs | Independent price and quantity streams | Latest price/quantity tuple on any subsequent update after both have emitted. |

## Related behavior

- [combineLatestWith](combineLatestWith.md) — extends-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [withLatestFrom](withLatestFrom.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatWith](concatWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [combineLatestAll](combineLatestAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs:combineLatest](source-combineLatest.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.combineLatest`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatest.ts) — implementation blob `3f0f3a6379e4e989ed838e3b4dc91b8a83dd47c0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/combineLatest-spec.ts).
- **Validation note:** Pinned 7.8.2 operator and With implementations reviewed; legacy upstream test reference pinned. Scoped OP-21 tests in test/reactive.test.ts passed in the SRC-04 run. See source.combineLatest for the root function.

[← Catalog](README.md) · [RKU project](../README.md)
