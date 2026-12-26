# Supply a default on empty completion

**Reactive Knowledge Unit** · `operator.defaultIfEmpty`

> Supply a default only if the observed sequence completes empty.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Introduction |
| **Transformation** | Cardinality and type — an otherwise empty completed sequence gains one value. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original values and terminal signals. |
| **Output** | (T \| R)* — all original values, or one supplied default on empty completion. |
| **Control** | Fixed default value of type R; no factory. |
| **Time dependency** | Source next establishes presence; normal completion establishes absence if no next occurred. No scheduling introduced. |
| **Internal state** | One presence flag per connection. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. Supplied references may be shared. |
| **Cancellation** | Cancellation closes upstream without emitting a default. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward every incoming value unchanged, marking presence. On normal completion without any next, emit the supplied default, then complete.

**Decision:** Only empty completion proves absence. An undefined, false, null or empty collection payload is still a next.

**Completion:** Propagate normal completion, inserting default only if empty.

**Failure:** Source failure propagates; it does not invoke the empty default.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `defaultIfEmpty` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Introduce |
| **Variant** | Supply a default on empty completion |
| **Parameterization** | Required default value of type R; output T \| R; explicit undefined is a valid default. The supplied value/reference is reused, not a factory. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed supplied default; no scheduling or implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Set a per-connection presence flag before forwarding every source next. On normal completion emit the configured default only if no next occurred, then complete. A next containing undefined, null, false, zero or an empty collection is still a value. Errors propagate without default; cancellation and ongoing silence do not prove emptiness.

**Qualification:** Set a per-connection presence flag before forwarding every source next. On normal completion emit the configured default only if no next occurred, then complete. A next containing undefined, null, false, zero or an empty collection is still a value. Errors propagate without default; cancellation and ongoing silence do not prove emptiness. Ordinary non-reentrant delivery; fixed supplied default; no scheduling or implicit sharing. Completion profile (0.9.0): Empty completion proves no next occurred and enables the default; nonempty completion only propagates.

**Select when:** Forward every source value unchanged; if normal completion occurs without any value, emit a supplied default instead of silent emptiness. Set a per-connection presence flag before forwarding every source next. On normal completion emit the configured default only if no next occurred, then complete. A next containing undefined, null, false, zero or an empty collection is still a value. Errors propagate without default; cancellation and ongoing silence do not prove emptiness. Ordinary non-reentrant delivery; fixed supplied default; no scheduling or implicit sharing. Completion profile (0.9.0): Empty completion proves no next occurred and enables the default; nonempty completion only propagates.

**Exclude when:** Need an immediate initial value, a default for each nullish value, an inactivity deadline, or fallback after error.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-next` |
| **Action** | `emit-default-if-empty-and-complete` |
| **Knowledge** | `empty-sequence-or-end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | supply a default on empty completion | Optional sequence of available items | All observed items, or one configured default on empty completion. |

## Related behavior

- [throwIfEmpty](throwIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [startWith](startWith.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [endWith](endWith.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [isEmpty](isEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [first](first.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.defaultIfEmpty`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/defaultIfEmpty.ts) — implementation blob `9e0d277e279a77b3a638344c1d61c47fc8a79f44`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/defaultIfEmpty-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-07 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-07 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
