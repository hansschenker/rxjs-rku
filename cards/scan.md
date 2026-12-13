# Incremental accumulation

**Reactive Knowledge Unit** · `operator.scan`

> Maintain state and expose every successive state as values arrive.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Accumulation |
| **Transformation** | Value / type — emit successive accumulated states. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | S* — successive accumulated states; without a seed the first input is emitted as initial state. |
| **Control** | Accumulator (S, T, index) → S; optional initial state (seed). Explicit undefined is a supplied seed; first accumulator index is 0 seeded, 1 unseeded. |
| **Time dependency** | Each incoming value; source completion or failure. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Current accumulated state, initialization flag and input index. The initialization flag is independent of seed value. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. Seed object reference is not cloned; use a pure reducer or fresh seed per connection. |
| **Cancellation** | Closing the downstream connection tears down upstream and any retained work; no final result is implied by cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Combine each input with the current state and emit the new state. With no seed, take the first input as state without invoking the accumulator.

**Decision:** Emit on each input; do not emit the seed by itself.

**Completion:** On source completion. Empty input emits no state, including when seeded.

**Failure:** Propagate unhandled failure and tear down the connection. User-supplied functions can fail.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `scan` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Accumulate |
| **Variant** | Incremental accumulation |
| **Parameterization** | accumulator required; optional seed (including explicitly supplied undefined); index provided. |
| **Reviewed scope** | Optional seed, with empty-source qualification; explicit undefined, index, state-slot/seed identity and ordinary non-reentrant accumulation reviewed |
| **Validation status** | reviewed |

**Canonical behavior:** Combine the previous accumulated state with each incoming value; emit the resulting state. Without a seed, the first value becomes state and is emitted without calling the accumulator. Both delegate to scanInternals. Seed presence is determined by argument count; explicit undefined is a seed. Index counts every source next; first accumulator call is 0 seeded, 1 unseeded. State and index slots are per subscription, but mutable seed references are not cloned. Accumulator exception terminates; cancellation does not release final state. Accumulator return is ordinary data, not flattened.

**Qualification:** Does not emit the seed on its own; empty source emits no values. Accumulation state is per subscription; sharing/replay must be explicit, e.g. shareReplay when appropriate. Completion profile (0.8.0): Forward normal completion without emitting a final state or seed. Accumulated states were already emitted on next. Both delegate to scanInternals. Seed presence is determined by argument count; explicit undefined is a seed. Index counts every source next; first accumulator call is 0 seeded, 1 unseeded. State and index slots are per subscription, but mutable seed references are not cloned. Accumulator exception terminates; cancellation does not release final state. Accumulator return is ordinary data, not flattened.

**Select when:** Use when incremental state updates must be observable before source completion.

**Exclude when:** Only a final result on source completion is required, or an inner-Observable accumulator is required.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Business | Maintain current shopping cart | Cart actions | Updated cart on each action |
| Finance | Maintain a running balance | Transactions | New accumulated balance per transaction |

## Related behavior

- [reduce](reduce.md) — alternative strategy or behavior variant. Retain accumulation state over source values

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.scan`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) — implementation blob `ce30695cdcddf7572215b16d2dbad1748f097d3f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/scan-spec.ts).
- **Validation note:** OP-22 pinned shared fold implementation and upstream tests reviewed; native tests authored; CI tracked separately.

[← Catalog](README.md) · [RKU project](../README.md)
