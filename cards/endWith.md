# Append configured values after normal completion

**Reactive Knowledge Unit** · `operator.endWith`

> Append final values only after successful completion of the observed source.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Introduction |
| **Transformation** | Cardinality and type — source followed by suffix. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original values and terminal signals. |
| **Output** | (T \| R)* — original values followed by configured suffix on normal completion. |
| **Control** | Zero or more fixed suffix values of type R. |
| **Time dependency** | Normal source completion enables suffix activation. No scheduling in the reviewed unscheduled variant. |
| **Internal state** | Sequential connection state; no growing history. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. Supplied references may be shared. |
| **Cancellation** | Cancellation before source completion prevents suffix; cancellation during suffix prevents further delivery. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward source values, then connect to the finite configured suffix when source completes normally.

**Decision:** Data completion establishes that no more original next values can arrive; suffix completion establishes output finality.

**Completion:** Complete after suffix drains; empty source still activates suffix.

**Failure:** Source error or cancellation does not activate suffix. Deprecated scheduler variant schedules suffix.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `endWith` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Introduce |
| **Variant** | Append configured values after normal completion |
| **Parameterization** | Zero or more supplied values; deprecated trailing scheduler overload schedules the suffix via of(...values), not the original source. Unscheduled profile; supplied arrays/Observables are values, not flattened; references reused. |
| **Reviewed scope** | Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Concatenate source with a finite sequence constructed from configured suffix values. Observe source first; normal completion activates suffix. In the unscheduled variant suffix values emit synchronously in argument order then complete. Empty source still produces suffix. Source error, ongoing noncompletion or downstream cancellation before suffix prevent its activation; downstream may close during the suffix.

**Qualification:** Concatenate source with a finite sequence constructed from configured suffix values. Observe source first; normal completion activates suffix. In the unscheduled variant suffix values emit synchronously in argument order then complete. Empty source still produces suffix. Source error, ongoing noncompletion or downstream cancellation before suffix prevent its activation; downstream may close during the suffix. Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. Completion profile (0.9.0): Source completion activates suffix; suffix completion establishes output finality. Source error/cancel does not emit configured suffix.

**Select when:** Forward source values, then append supplied values in order only after normal source completion. Concatenate source with a finite sequence constructed from configured suffix values. Observe source first; normal completion activates suffix. In the unscheduled variant suffix values emit synchronously in argument order then complete. Empty source still produces suffix. Source error, ongoing noncompletion or downstream cancellation before suffix prevent its activation; downstream may close during the suffix. Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. Completion profile (0.9.0): Source completion activates suffix; suffix completion establishes output finality. Source error/cancel does not emit configured suffix.

**Exclude when:** Need cleanup on error/cancellation, a final aggregate, or a marker before source starts.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-introduced-sequence` |
| **Condition** | `source-completes-then-suffix-completes` |
| **Action** | `connect-suffix-then-complete` |
| **Knowledge** | `data-ended-or-suffix-drained` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI | append configured values after normal completion | Finite progress updates | All updates followed by configured done marker on normal completion only. |

## Related behavior

- [startWith](startWith.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [defaultIfEmpty](defaultIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [takeLast](takeLast.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [finalize](finalize.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [reduce](reduce.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.endWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/endWith.ts) — implementation blob `436e5b301a6104d1a3bd939df4d58b70bbc4e9c0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/endWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-07 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-07 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
