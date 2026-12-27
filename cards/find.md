# Find the first matching value

**Reactive Knowledge Unit** · `operator.find`

> Find the first matching value or report absence as undefined.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality — at most one result; value or absence sentinel. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | (T \| undefined)? — one matching value or undefined on normal absence; no result on error or cancellation. |
| **Control** | Required predicate (value, index, source); optional predicate context. |
| **Time dependency** | Decide on first eligible next or normal completion. No scheduling introduced. |
| **Internal state** | Zero-based source index; no retained candidate. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | First match closes upstream; cancellation produces no absence sentinel. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Test each incoming value; forward the first eligible original value then close. If normal completion occurs without match, emit undefined.

**Decision:** A match establishes success immediately. Absence requires normal completion; an actual matching undefined and absence are observationally indistinguishable in the payload alone.

**Completion:** Complete after first match or undefined sentinel on empty/no-match completion.

**Failure:** Source/predicate failure propagates; failure is not absence.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `find` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Find the first matching value |
| **Parameterization** | Required predicate; optional deprecated thisArg. Type guards may narrow the type. The Boolean overload's type excludes undefined even though runtime absence emits undefined. |
| **Reviewed scope** | Ordinary non-reentrant delivery; callable predicate (including Boolean), optional thisArg; no match sentinel may collide with a valid value. |
| **Validation status** | reviewed |

**Canonical behavior:** Evaluate predicate(value,index,source) for each arriving value with zero-based index. Emit the first matching original value and complete immediately; if source completes without a match, emit undefined then complete. A matching undefined is indistinguishable from the absence sentinel in the output alone. Source/predicate failure propagates; cancellation emits no sentinel.

**Qualification:** Evaluate predicate(value,index,source) for each arriving value with zero-based index. Emit the first matching original value and complete immediately; if source completes without a match, emit undefined then complete. A matching undefined is indistinguishable from the absence sentinel in the output alone. Source/predicate failure propagates; cancellation emits no sentinel. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; callable predicate (including Boolean), optional thisArg; no match sentinel may collide with a valid value. Completion profile (0.8.0): If still active, completion establishes no match; emit undefined and complete. A matching undefined is not distinguishable from absence by payload alone. An earlier match completes immediately.

**Select when:** Find the first matching value or emit undefined on normal completion without a match. Evaluate predicate(value,index,source) for each arriving value with zero-based index. Emit the first matching original value and complete immediately; if source completes without a match, emit undefined then complete. A matching undefined is indistinguishable from the absence sentinel in the output alone. Source/predicate failure propagates; cancellation emits no sentinel. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; callable predicate (including Boolean), optional thisArg; no match sentinel may collide with a valid value.

**Exclude when:** Need required presence with absence error, a position instead of value, final match, uniqueness or unambiguous distinction between a matching undefined and no match.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-required-result` |
| **Action** | `emit-undefined-and-complete` |
| **Knowledge** | `absence-of-match` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | find the first matching value | Product records | First matching product immediately; undefined on normal completion without a match. |

## Related behavior

- [findIndex](findIndex.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [first](first.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [last](last.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [single](single.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [filter](filter.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.find`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/find.ts) — implementation blob `0697abf552bb3e671c05c3c393d5a5f24b1c9410`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/find-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test scenarios reviewed; scoped OP-05 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
