# Require a nonempty sequence

**Reactive Knowledge Unit** · `operator.throwIfEmpty`

> Require at least one emitted value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Error — Generation |
| **Transformation** | Cardinality — retain all values; reject empty successful termination. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original values and terminal signals. |
| **Output** | T* — original values; error on normal empty completion. |
| **Control** | Optional error factory; default EmptyError in RxJS. |
| **Time dependency** | Normal completion plus absence of all next notifications. No scheduling introduced. |
| **Internal state** | One presence flag per connection. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. Supplied references may be shared. |
| **Cancellation** | Cancellation closes upstream without invoking absence factory. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward every value; on normal completion, complete if any next occurred, otherwise invoke the error factory and fail.

**Decision:** At least one next satisfies the contract; only normal completion without next refutes it.

**Completion:** Complete normally if presence established; otherwise error.

**Failure:** Source errors propagate unchanged. Empty error factory is evaluated only on empty normal completion; a throwing factory propagates its exception.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `throwIfEmpty` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Generate |
| **Variant** | Require a nonempty sequence |
| **Parameterization** | Optional zero-argument error factory; default EmptyError. Factory invoked per empty completion, not when constructing the operator. Payload may be falsy or undefined and still counts as presence. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default factory profile, custom factory qualified; no scheduling or implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Track presence per connection and forward all next values. If source completes after any next, forward completion. If no next occurred, invoke errorFactory at that time and error with its return value (or propagate its thrown error). Default factory produces EmptyError. Error or cancellation of the source does not invoke the absence factory. A non-completing source with no values stays undecided.

**Qualification:** Track presence per connection and forward all next values. If source completes after any next, forward completion. If no next occurred, invoke errorFactory at that time and error with its return value (or propagate its thrown error). Default factory produces EmptyError. Error or cancellation of the source does not invoke the absence factory. A non-completing source with no values stays undecided. Ordinary non-reentrant delivery; default factory profile, custom factory qualified; no scheduling or implicit sharing. Completion profile (0.9.0): Empty normal completion enables the contract error; nonempty completion propagates. Source error is a distinct event.

**Select when:** Forward all source values unchanged but signal an error if the source completes without any value. Track presence per connection and forward all next values. If source completes after any next, forward completion. If no next occurred, invoke errorFactory at that time and error with its return value (or propagate its thrown error). Default factory produces EmptyError. Error or cancellation of the source does not invoke the absence factory. A non-completing source with no values stays undecided. Ordinary non-reentrant delivery; default factory profile, custom factory qualified; no scheduling or implicit sharing. Completion profile (0.9.0): Empty normal completion enables the contract error; nonempty completion propagates. Source error is a distinct event.

**Exclude when:** Need exactly one result, suppress intermediate values, Boolean presence, or an elapsed-time deadline.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-next` |
| **Action** | `error-if-empty-otherwise-propagate` |
| **Knowledge** | `empty-sequence-or-end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Validation | require a nonempty sequence | A sequence required to contain at least one record | All records unchanged, or EmptyError on normal empty completion. |

## Related behavior

- [defaultIfEmpty](defaultIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [isEmpty](isEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [single](single.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [first](first.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [rxjs:throwError](source-throwError.md) — contrast. An empty completion triggers throwIfEmpty. The error source needs no incoming values or completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.throwIfEmpty`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throwIfEmpty.ts) — implementation blob `76497a221e972f767e60699fd3c828d7d8d3abaf`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/throwIfEmpty-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-07 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-07 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
