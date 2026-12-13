# Select the last eligible value

**Reactive Knowledge Unit** · `operator.last`

> Return the final eligible value, requiring presence unless a default is supplied.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality — retain at most one result; default may widen type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T? — last match at completion; with default D: (T \| D)?. |
| **Control** | Optional eligibility predicate; optional explicit default. |
| **Time dependency** | Source next updates candidate; normal completion releases it. No scheduling introduced. |
| **Internal state** | Last eligible value and presence tracking; predicate index if used. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Observe upstream until normal completion, error or downstream cancellation; no flush on cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Replace retained candidate on each eligible input; release last candidate only on normal completion. If absent, signal absence failure or emit the specified default.

**Decision:** Only normal completion establishes finality. Explicit undefined counts as a supplied default.

**Completion:** Emit one retained candidate or default and complete; absence without default fails.

**Failure:** Source/predicate error propagates without candidate or default; RxJS absence without default is EmptyError.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `last` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Select the last eligible value |
| **Parameterization** | Optional predicate (null/omitted accepts all); optional second-argument default detected by argument count. Vector describes no-default variant; default changes absence policy and may widen type. |
| **Reviewed scope** | Ordinary non-reentrant delivery; no-default vector, explicit-default variant qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Optionally filter by predicate(value,index,source), retaining only the latest eligible value via takeLast(1). No next before source completion. Emit retained candidate then complete, or on absence emit an explicitly supplied default (including undefined) and complete; without default signal EmptyError. Source/predicate failure propagates instead of flushing or substituting a default. A non-completing source cannot establish the final match.

**Qualification:** Optionally filter by predicate(value,index,source), retaining only the latest eligible value via takeLast(1). No next before source completion. Emit retained candidate then complete, or on absence emit an explicitly supplied default (including undefined) and complete; without default signal EmptyError. Source/predicate failure propagates instead of flushing or substituting a default. A non-completing source cannot establish the final match. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; no-default vector, explicit-default variant qualified.

**Select when:** Retain the last eligible value and emit it only on normal source completion; require presence unless a default is supplied. Optionally filter by predicate(value,index,source), retaining only the latest eligible value via takeLast(1). No next before source completion. Emit retained candidate then complete, or on absence emit an explicitly supplied default (including undefined) and complete; without default signal EmptyError. Source/predicate failure propagates instead of flushing or substituting a default. A non-completing source cannot establish the final match. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; no-default vector, explicit-default variant qualified.

**Exclude when:** Need immediate first match, exactly one match, multiple suffix values or output before source completion.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Session summary | select the last eligible value | Finite status updates | Last qualifying status at completion, or absence error without default. |

## Related behavior

- [find](find.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [first](first.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [takeLast](takeLast.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [single](single.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/c3e5cfb0086baacc32688260b67c56eaa3b330c0/knowledge/rkus.json) — record `operator.last`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) — implementation blob `698ce2321eec65fb97d5c6cce6d059d08df6b247`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/last-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test scenarios reviewed; scoped OP-05 tests authored. CI pending at authoring. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
