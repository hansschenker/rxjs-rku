# Prepend configured values

**Reactive Knowledge Unit** · `operator.startWith`

> Introduce initial values before connecting to the original source.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Introduction |
| **Transformation** | Cardinality and type — prefix followed by source values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original values and terminal signals. |
| **Output** | (T \| R)* — configured prefix, followed by source sequence. |
| **Control** | Zero or more fixed prefix values of type R. |
| **Time dependency** | Unscheduled prefix emits on connection; its normal completion enables original source connection. |
| **Internal state** | Sequential connection state; no growing history. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. Supplied references may be shared. |
| **Cancellation** | Downstream cancellation during prefix prevents later source activation; cancellation after activation closes original source. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On subscription, emit configured values in order, then connect to source and forward its notifications.

**Decision:** Prefix completion establishes readiness to activate source. It is not source completion.

**Completion:** Original source normal completion completes output after prefix has drained.

**Failure:** Source error propagates after already emitted prefix. Deprecated scheduler variants change timing and are outside the unscheduled profile.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `startWith` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Introduce |
| **Variant** | Prepend configured values |
| **Parameterization** | Zero or more supplied values; deprecated trailing scheduler overload changes timing of prefix/source sequencing and is outside the unscheduled vector. Arrays and Observables supplied as values are not flattened. References are reused. |
| **Reviewed scope** | Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** For the unscheduled variant, concatenate a synchronous finite sequence of supplied values with the source. Prefix values are emitted in argument order before source subscription. Completion of the prefix enables source subscription if downstream remains open. A downstream early close during the prefix can prevent source activation. If source later errors, prefix values are not undone. Source normal completion completes output. No supplied values means an empty prefix.

**Qualification:** For the unscheduled variant, concatenate a synchronous finite sequence of supplied values with the source. Prefix values are emitted in argument order before source subscription. Completion of the prefix enables source subscription if downstream remains open. A downstream early close during the prefix can prevent source activation. If source later errors, prefix values are not undone. Source normal completion completes output. No supplied values means an empty prefix. Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. Completion profile (0.9.0): Internal prefix completion permits source connection, not output completion. Original source completion ends output. Downstream cancellation during prefix prevents further work.

**Select when:** Emit configured initial values on each connection, then connect to the original source and forward its notifications. For the unscheduled variant, concatenate a synchronous finite sequence of supplied values with the source. Prefix values are emitted in argument order before source subscription. Completion of the prefix enables source subscription if downstream remains open. A downstream early close during the prefix can prevent source activation. If source later errors, prefix values are not undone. Source normal completion completes output. No supplied values means an empty prefix. Unscheduled ordinary non-reentrant variant; deprecated scheduler separately qualified. No implicit sharing. Completion profile (0.9.0): Internal prefix completion permits source connection, not output completion. Original source completion ends output. Downstream cancellation during prefix prevents further work.

**Exclude when:** Need a value only on empty completion, a cached shared latest value, or a suffix after successful source completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-introduced-sequence` |
| **Condition** | `prefix-completes-then-source-completes` |
| **Action** | `connect-source-then-propagate` |
| **Knowledge** | `prefix-drained-or-data-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI | prepend configured values | Future status updates | Initial loading status then original updates. |

## Related behavior

- [endWith](endWith.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [defaultIfEmpty](defaultIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [concatMap](concatMap.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [scan](scan.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.startWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts) — implementation blob `8c11ddb52bdd4510df985614b24b53391cfc7dcb`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/startWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-07 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-07 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
