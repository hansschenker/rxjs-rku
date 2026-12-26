# Collect all values into one array

**Reactive Knowledge Unit** · `operator.toArray`

> Collect the entire sequence in arrival order.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Completion |
| **Transformation** | Cardinality and shape — many arrivals become one ordered array. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values and terminal signals. |
| **Output** | T[]? — one complete array, including [] on empty completion. |
| **Control** | Fixed completion boundary; no configuration. |
| **Time dependency** | Each next appends; normal completion releases the array. No scheduling introduced. |
| **Internal state** | Fresh array per connection; retains all original references, growing with arrivals. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. |
| **Cancellation** | Cancellation closes upstream without emitting a partial array. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Allocate a fresh empty container, append each arriving value, release the container only on normal completion.

**Decision:** The full array is only final at completion. Repeated connections have distinct array containers but may contain the same object references.

**Completion:** Emit array once and complete, including a fresh empty array if no next occurred.

**Failure:** Source failure propagates without a partial array; unbounded arrivals may exhaust memory before completion.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `toArray` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Completion |
| **Variant** | Collect all values into one array |
| **Parameterization** | No parameters. Fresh internal array seed per subscription; not equivalent to reusing a single external mutable reduce seed across connections. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite bounded-enough source for useful collection. Memory scales with retained values, excluding arbitrary producer retention. |
| **Validation status** | reviewed |

**Canonical behavior:** Allocate a fresh empty array inside each connection, then append every source value in arrival order via a seeded mutable fold. Emit the entire array once on normal completion, including a fresh empty array for empty input. Elements are original references, not deep copies. Retained values grow with input length; no bound or incremental emission is introduced. Source error or cancellation produces no partial array. An unending source never releases the final array and may grow memory without bound.

**Qualification:** Allocate a fresh empty array inside each connection, then append every source value in arrival order via a seeded mutable fold. Emit the entire array once on normal completion, including a fresh empty array for empty input. Elements are original references, not deep copies. Retained values grow with input length; no bound or incremental emission is introduced. Source error or cancellation produces no partial array. An unending source never releases the final array and may grow memory without bound. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; finite bounded-enough source for useful collection. Memory scales with retained values, excluding arbitrary producer retention. Completion profile (0.8.0): Normal completion establishes the complete observed collection and releases its fresh array, including empty array for empty input. No partial array on error/cancellation.

**Select when:** Collect all source values into one ordered array and emit it on normal completion. Allocate a fresh empty array inside each connection, then append every source value in arrival order via a seeded mutable fold. Emit the entire array once on normal completion, including a fresh empty array for empty input. Elements are original references, not deep copies. Retained values grow with input length; no bound or incremental emission is introduced. Source error or cancellation produces no partial array. An unending source never releases the final array and may grow memory without bound. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; finite bounded-enough source for useful collection. Memory scales with retained values, excluding arbitrary producer retention.

**Exclude when:** Need bounded memory, incremental results, chunks or flush on cancellation; unending source with unbounded arrivals.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-final-and-complete` |
| **Knowledge** | `final-aggregate` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Batch reporting | collect all values into one array | Finite ordered report records | One ordered array of all records, including empty array for no records. |

## Related behavior

- [reduce](reduce.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [scan](scan.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [count](count.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [takeLast](takeLast.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [buffer](buffer.md) — periodic/controlled batch contrast. Collect ordered source values into arrays; toArray releases one result only on normal source completion.
- [bufferCount](bufferCount.md) — periodic/controlled batch contrast. Collect ordered source values into arrays; toArray releases one result only on normal source completion.
- [bufferTime](bufferTime.md) — periodic/controlled batch contrast. Collect ordered source values into arrays; toArray releases one result only on normal source completion.
- [bufferToggle](bufferToggle.md) — periodic/controlled batch contrast. Collect ordered source values into arrays; toArray releases one result only on normal source completion.
- [bufferWhen](bufferWhen.md) — periodic/controlled batch contrast. Collect ordered source values into arrays; toArray releases one result only on normal source completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.toArray`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) — implementation blob `26784724cf4ab4763be782f7edf32ca87e08414f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/toArray-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-06 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-06 report for verification. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
