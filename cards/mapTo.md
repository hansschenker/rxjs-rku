# Project every occurrence to a fixed value

**Reactive Knowledge Unit** · `operator.mapTo`

> Emit a predetermined action or value whenever a source occurrence arrives.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Projection |
| **Transformation** | Replace each observed value with one captured constant; preserve occurrence count on normal drain. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data or trigger source and fixed value R. |
| **Output** | R* — the same captured value on every observed next. |
| **Control** | Each source next triggers emission; no ordinary payload inspection. |
| **Time dependency** | Immediate per observed occurrence, no introduced scheduler. |
| **Internal state** | Delegated projection index is unused by constant projection. |
| **Sharing** | None introduced; fixed object reference can be reused across subscribers without shared source execution. |
| **Cancellation** | Detach upstream; no further projected values. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward one fixed value on each next, including undefined or an Observable object as an ordinary value.

**Decision:** No clone, factory invocation, flattening or equality test. Use a user function if each result must be newly constructed.

**Completion:** Propagate source completion; empty source produces no constant.

**Failure:** Propagate source error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mapTo` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Project |
| **Variant** | projectConstant |
| **Parameterization** | Required value: R; old explicit T,R overload also deprecated. Direct realization map(() => value). |
| **Reviewed scope** | Ordinary source delivery; value captured at operator construction, including reference identity; no hidden factory invocation. |
| **Validation status** | reviewed |

**Canonical behavior:** The implementation delegates directly to map(() => value). For every observed source next emit the captured value exactly once, including undefined, objects and Observable objects as ordinary values. The argument is evaluated by JavaScript before the operator is constructed; it is not re-evaluated per next. Object identity is preserved, not cloned or newly allocated. The map implementation increments an unused per-subscription index. Empty input emits no constant; error and complete propagate. Cancellation detaches the source. No flattening, scheduler or sharing introduced. Occurrence preservation does not imply payload preservation: arbitrary distinct input values can become identical output values.

**Qualification:** The implementation delegates directly to map(() => value). For every observed source next emit the captured value exactly once, including undefined, objects and Observable objects as ordinary values. The argument is evaluated by JavaScript before the operator is constructed; it is not re-evaluated per next. Object identity is preserved, not cloned or newly allocated. The map implementation increments an unused per-subscription index. Empty input emits no constant; error and complete propagate. Cancellation detaches the source. No flattening, scheduler or sharing introduced. Occurrence preservation does not imply payload preservation: arbitrary distinct input values can become identical output values. Scope: Ordinary source delivery; value captured at operator construction, including reference identity; no hidden factory invocation.

**Select when:** Emit the same configured value on every source occurrence, without inspecting its payload. The implementation delegates directly to map(() => value). For every observed source next emit the captured value exactly once, including undefined, objects and Observable objects as ordinary values. The argument is evaluated by JavaScript before the operator is constructed; it is not re-evaluated per next. Object identity is preserved, not cloned or newly allocated. The map implementation increments an unused per-subscription index. Empty input emits no constant; error and complete propagate. Cancellation detaches the source. No flattening, scheduler or sharing introduced. Occurrence preservation does not imply payload preservation: arbitrary distinct input values can become identical output values. Scope: Ordinary source delivery; value captured at operator construction, including reference identity; no hidden factory invocation.

**Exclude when:** Need a fresh value per occurrence, projection depending on input or index, or activation of a fixed inner ObservableInput.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `constant-value` |
| **Output role** | `ordinary-next-value` |
| **Legacy result selector** | `notApplicable` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI commands | Emit the same configured value on every source occurrence, without inspecting its payload. | Refresh button event occurrences and a constant action description | Emit the same configured Refresh action for each click; ignore event payload. |

## Related behavior

- [map](map.md) — specializes. Same delegated strategy with restricted projection parameterization; not a simple alias.
- [pluck](pluck.md) — contrast projection or execution policy. Per-occurrence projection with different parameterization.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/knowledge/rkus.json) — record `operator.mapTo`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) — implementation blob `9fb8a8eee61b959812803f21e385c653e8e55445`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mapTo-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 wrapper, delegate and upstream tests reviewed. API deprecated but available; JSDoc planned removal v9. Native OP-18 tests authored; CI status recorded separately.

[← Catalog](README.md) · [RKU project](../README.md)
