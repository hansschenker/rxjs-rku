# Terminal accumulation

**Reactive Knowledge Unit** · `operator.reduce`

> Summarize a sequence and expose its final accumulated state.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Accumulation |
| **Transformation** | Value / type / cardinality — collapse a sequence into its final accumulated state. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | S? — final accumulated result on normal completion; exactly one for seeded successful completion. |
| **Control** | Accumulator (S, T, index) → S; optional initial state (seed). Explicit undefined is a supplied seed; first accumulator index is 0 seeded, 1 unseeded. |
| **Time dependency** | Each incoming value updates state; normal completion releases the result. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Current accumulated state, initialization flag and input index. The initialization flag is independent of seed value. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. Seed object reference is not cloned; use a pure reducer or fresh seed per connection. |
| **Cancellation** | Closing the downstream connection tears down upstream and any retained work; no final result is implied by cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Accumulate as values arrive; without seed, initialize from the first value. Withhold the accumulated state until normal completion.

**Decision:** Final result requires normal source completion. No final output on failure, cancellation or a non-completing source.

**Completion:** Emit the accumulated result then complete; seeded empty input emits seed, unseeded empty input completes without a value. Unlike scan followed by last(), empty input does not throw.

**Failure:** Propagate unhandled failure and tear down the connection. User-supplied functions can fail.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `reduce` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Accumulate |
| **Variant** | Terminal accumulation |
| **Parameterization** | accumulator required; optional seed (including explicitly supplied undefined); index provided. |
| **Reviewed scope** | Optional seed, with empty-source qualification; explicit undefined, index, state-slot/seed identity and ordinary non-reentrant accumulation reviewed |
| **Validation status** | reviewed |

**Canonical behavior:** Maintain accumulated state as source values arrive, but withhold it until normal completion; seeded empty input emits the seed, unseeded empty input completes without a next. Both delegate to scanInternals. Seed presence is determined by argument count; explicit undefined is a seed. Index counts every source next; first accumulator call is 0 seeded, 1 unseeded. State and index slots are per subscription, but mutable seed references are not cloned. Accumulator exception terminates; cancellation does not release final state. Accumulator return is ordinary data, not flattened.

**Qualification:** No final value is delivered if source never completes or errors; unseeded empty source completes silently. Use a seed if empty input must yield an aggregate. Completion profile (0.8.0): Normal completion releases accumulated state if initialized. Seeded empty input emits the seed; unseeded empty input completes without next. Error/cancellation do not release the aggregate. Both delegate to scanInternals. Seed presence is determined by argument count; explicit undefined is a seed. Index counts every source next; first accumulator call is 0 seeded, 1 unseeded. State and index slots are per subscription, but mutable seed references are not cloned. Accumulator exception terminates; cancellation does not release final state. Accumulator return is ordinary data, not flattened. The JSDoc equivalence to scan followed by last fails for empty input: last errors, but seeded reduce emits seed and unseeded reduce completes silently.

**Select when:** Use when a terminal aggregate is required and the source is expected to complete.

**Exclude when:** Intermediate states must be emitted, or no completion boundary is available for the desired result.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-final-if-present-and-complete` |
| **Knowledge** | `final-aggregate` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Finance | Calculate final invoice total | Invoice lines | Final total when the finite source completes |
| Analytics | Summarize a completed session | Session events | Single summary on normal completion |

## Related behavior

- [scan](scan.md) — alternative strategy or behavior variant. Retain accumulation state over source values

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.reduce`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts) — implementation blob `5ee565e9d0be00d0036f4747a990045ff0048fb3`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/reduce-spec.ts).
- **Validation note:** OP-22 pinned shared fold implementation and upstream tests reviewed; native tests authored; CI tracked separately.

[← Catalog](README.md) · [RKU project](../README.md)
