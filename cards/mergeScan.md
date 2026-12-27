# Accumulate state through overlapping inner computations

**Reactive Knowledge Unit** · `operator.mergeScan`

> Accumulate state through inner computations while permitting overlap.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Overlap |
| **Transformation** | Higher-order state accumulation — inner results become the remembered state. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — domain values; initial state R and accumulator returning an inner input. |
| **Output** | R* — each admitted inner result. |
| **Control** | Accumulator, required seed, optional concurrency cap (default unlimited). |
| **Time dependency** | Invoke accumulator with current state at admission; each inner next commits state before output. Normal inner completion releases capacity. |
| **Internal state** | Current state, active count, outer completion flag and FIFO of pending outer values at finite cap. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Seed/input references may themselves be shared. |
| **Cancellation** | Cancellation closes active work and abandons pending inputs; previously emitted results are not undone. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Admit outer value under capacity policy; invoke accumulator with current state; connect resulting input. Each inner result replaces state and is emitted.

**Decision:** Overlapping work can read the same state. Arrival order determines the remembered state, not outer order. Capacity 1 serializes admission; no seed emission.

**Completion:** Complete after outer ends and active and queued work drains. Empty inner does not update state.

**Failure:** Unhandled source, accumulator or active inner failure ends output. No final state flush on error or cancellation.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mergeScan` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Overlap |
| **Variant** | Accumulate state through overlapping inner computations |
| **Parameterization** | Required accumulator(state,value,index) returning ObservableInput<R>, required seed R, optional concurrent default Infinity. Vector default unbounded; positive integer cap variants tested, including 1. Mutable seed references and arbitrary accumulator effects are user responsibility. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default unbounded and finite positive integer concurrency qualified. State update on each inner next, not on inner completion. No guarantee of serial updates at overlapping capacity. |
| **Validation status** | reviewed |

**Canonical behavior:** Initialize state from required seed per connection (the seed reference is not cloned). At each admitted outer value invoke accumulator(currentState,value,index) and connect its ObservableInput. Each active inner next replaces remembered state before forwarding that same result. Default Infinity allows overlap; finite positive integer cap queues outer values, not accumulator results, and invokes accumulator only when capacity is available. Several overlapping accumulators can observe the same state and later results can overwrite earlier results, so this is not guaranteed serial accumulation or an atomic update. Multiple inner next values each commit state; empty inner leaves state unchanged. Seed is not emitted on its own; empty outer completes without next. Normal outer completion waits for active/queued work, inner normal completion frees capacity. Error/cancel releases active owned work and abandons queue; no final aggregate flush. No scheduler or implicit sharing introduced.

**Qualification:** Initialize state from required seed per connection (the seed reference is not cloned). At each admitted outer value invoke accumulator(currentState,value,index) and connect its ObservableInput. Each active inner next replaces remembered state before forwarding that same result. Default Infinity allows overlap; finite positive integer cap queues outer values, not accumulator results, and invokes accumulator only when capacity is available. Several overlapping accumulators can observe the same state and later results can overwrite earlier results, so this is not guaranteed serial accumulation or an atomic update. Multiple inner next values each commit state; empty inner leaves state unchanged. Seed is not emitted on its own; empty outer completes without next. Normal outer completion waits for active/queued work, inner normal completion frees capacity. Error/cancel releases active owned work and abandons queue; no final aggregate flush. No scheduler or implicit sharing introduced. Ordinary non-reentrant delivery; default unbounded and finite positive integer concurrency qualified. State update on each inner next, not on inner completion. No guarantee of serial updates at overlapping capacity. Completion profile (0.12.0): Inner next commits state. Normal inner completion releases capacity; it does not commit a new state by itself. Outer completion waits for active and queued work.

**Select when:** Invoke an accumulator returning an inner input using the current state, allowing overlapping admitted work, and use each inner result as the next remembered state. Initialize state from required seed per connection (the seed reference is not cloned). At each admitted outer value invoke accumulator(currentState,value,index) and connect its ObservableInput. Each active inner next replaces remembered state before forwarding that same result. Default Infinity allows overlap; finite positive integer cap queues outer values, not accumulator results, and invokes accumulator only when capacity is available. Several overlapping accumulators can observe the same state and later results can overwrite earlier results, so this is not guaranteed serial accumulation or an atomic update. Multiple inner next values each commit state; empty inner leaves state unchanged. Seed is not emitted on its own; empty outer completes without next. Normal outer completion waits for active/queued work, inner normal completion frees capacity. Error/cancel releases active owned work and abandons queue; no final aggregate flush. No scheduler or implicit sharing introduced. Ordinary non-reentrant delivery; default unbounded and finite positive integer concurrency qualified. State update on each inner next, not on inner completion. No guarantee of serial updates at overlapping capacity. Completion profile (0.12.0): Inner next commits state. Normal inner completion releases capacity; it does not commit a new state by itself. Outer completion waits for active and queued work.

**Exclude when:** Need synchronous fold, terminal-only result, latest-only inner work, or serialized state transitions while using overlapping capacity.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `release-capacity-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Asynchronous calculation | accumulate state through overlapping inner computations | Commands and an asynchronous state-calculation function | Each emitted inner result becomes the state supplied to later admitted computations; use capacity 1 when serialized admission is required. |

## Related behavior

- [switchScan](switchScan.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [scan](scan.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [reduce](reduce.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [mergeMap](mergeMap.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [concatMap](concatMap.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.mergeScan`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeScan.ts) — implementation blob `c9c520b296b61ffbfcc0e018f9aaae0f46a7fcc8`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeScan-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-10 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-10 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
