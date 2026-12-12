# Select matching values

**Reactive Knowledge Unit** · `operator.filter`

> Retain only original values satisfying a condition.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality — retain a subset of the original values; a type guard may narrow the static type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — matching original values; a type guard can narrow the static output type. |
| **Control** | Predicate (T, index) → boolean (or a truthiness test). |
| **Time dependency** | Each incoming value; source completion or failure. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Zero-based input index counting all tested values. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection tears down upstream and any retained work; no final result is implied by cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Evaluate predicate; forward the original value when truthy, otherwise suppress it. Rejection does not terminate execution.

**Decision:** Accept or reject at each incoming value.

**Completion:** Forward normal source completion.

**Failure:** Propagate unhandled failure and tear down the connection. User-supplied functions can fail.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `filter` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Select predicate matches |
| **Parameterization** | Required predicate; type-guard and Boolean overloads supported. Deprecated thisArg overloads remain in 7.8.2; prefer closure. Operator itself is not deprecated. |
| **Reviewed scope** | Predicate-based filter, including type guard/Boolean; no deprecated thisArg. |
| **Validation status** | reviewed |

**Canonical behavior:** For each source next, evaluate predicate(value, zero-based source index). Forward the original value only on a truthy result. Rejected values do not end the subscription. Complete/error follow the source; predicate throws enter the error path.

**Qualification:** Index counts every checked source value, including rejected values, and restarts on each subscription. Type narrowing is a compile-time benefit of type guards, not a replacement value.

**Select when:** Use when the original values that satisfy a predicate should continue, with no early completion on rejection.

**Exclude when:** Do not choose when a replacement value must be produced, when a rejected value must terminate the stream, or when all values must be suppressed regardless of predicate.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Product catalog | Display only available products | Product records | Original available records forwarded at their arrival times |

## Related behavior

- [map](map.md) — contrast or alternative within related behavior. Both act per source next with an index; selection does not project a replacement.
- [ignoreElements](ignoreElements.md) — contrast or alternative within related behavior. Both can suppress values; ignoreElements suppresses every next unconditionally.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/92f9e9de717d053a8e126fbe17f474289ed2db77/knowledge/rkus.json) — record `operator.filter`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) — implementation blob `ccc1dec43b5e1f5e141c40cf92d7c77de9d713a9`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/filter-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. Runtime tests authored but not executed: npm registry DNS unavailable. Legacy profile is contextual evidence only.

[← Catalog](README.md) · [RKU project](../README.md)
