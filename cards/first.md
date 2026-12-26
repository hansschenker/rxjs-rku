# Select the first eligible value

**Reactive Knowledge Unit** · `operator.first`

> Find the first eligible value, requiring a result unless a default is supplied.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality — at most one value; predicate may narrow type, explicit default may widen type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T? — at most one matching value; absence on normal completion is an error without a default. With default D: (T \| D)?. |
| **Control** | Optional eligibility predicate (value, index, source); optional explicit default on absence. |
| **Time dependency** | Each source next can establish a match; normal completion establishes absence. No scheduling introduced. |
| **Internal state** | Optional predicate index, count/has-value state and presence tracking per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Close upstream after first match; downstream cancellation closes upstream without producing a default. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Select the first eligible value then complete. On normal completion without any eligible value, emit the supplied default if present, otherwise signal absence error.

**Decision:** Match is immediate; absence requires normal completion. Explicit undefined counts as a supplied default.

**Completion:** After first match or supplied default. Without a default, normal source completion with no match becomes EmptyError.

**Failure:** Source/predicate errors propagate; absence without a default produces EmptyError. Failure never invokes the absence default.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `first` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Select the first eligible value |
| **Parameterization** | Optional predicate (null/omitted accepts all), optional default; presence detected by argument count, including explicit undefined. No-default vector; default changes empty outcome and may widen type. |
| **Reviewed scope** | Optional predicate, no default argument; explicit default variant separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** Optionally filter values by predicate(value,index,source); take the first match then complete. If normal source completion yields no match, emit explicitly supplied default and complete, otherwise signal EmptyError. Predicate and source failures propagate. A non-completing source with no match does not decide absence.

**Qualification:** No-default vector. At most one value; if source completes with no match, EmptyError. Explicit default (even undefined) replaces that absence error only on normal completion. Predicate may narrow static type; source/predicate errors still propagate. Implemented via optional filter, take(1), and empty policy. Completion profile (0.8.0): If still active, completion establishes no eligible value was found. No-default profile signals EmptyError. Explicit default, including undefined, replaces absence error with a value and completion. A first match already completes earlier.

**Select when:** Find the first eligible value, requiring a result on normal completion unless a default is supplied. No-default vector. At most one value; if source completes with no match, EmptyError. Explicit default (even undefined) replaces that absence error only on normal completion. Predicate may narrow static type; source/predicate errors still propagate. Implemented via optional filter, take(1), and empty policy.

**Exclude when:** Empty completion must be silent without a fallback, or multiple matching values are required.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-required-result` |
| **Action** | `error-on-absence` |
| **Knowledge** | `absence-of-match` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | find the first matching record | Product records | Forward first available product and close, or error on normal completion without match. |

## Related behavior

- [take](take.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeWhile](takeWhile.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [filter](filter.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeLast](takeLast.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [elementAt](elementAt.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.first`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) — implementation blob `337aa59b04cdbdf42e05688f81c6029981cb02fd`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/first-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
