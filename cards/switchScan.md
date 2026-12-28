# Accumulate state through the latest inner computation

**Reactive Knowledge Unit** · `operator.switchScan`

> Replace active state computation when new input arrives, preserving last committed state.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Supersession |
| **Transformation** | Higher-order state accumulation — only current inner results update remembered state. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — domain values; initial state R and accumulator returning an inner input. |
| **Output** | R* — observed results of the latest inner (compatible state type). |
| **Control** | Required accumulator and seed; latest-only admission policy. |
| **Time dependency** | Outer next closes prior active inner before invoking accumulator. Current inner next commits state before output. |
| **Internal state** | Current state, active inner reference and outer completion flag. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Seed/input references may themselves be shared. |
| **Cancellation** | Supersession closes previous subscription, not previously committed state. Downstream cancellation closes owned connections. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Invoke accumulator with latest remembered state after superseding current inner; each accepted inner result replaces state and is emitted.

**Decision:** Cancellation does not roll back emitted state. Empty inner does not reset state. Seed is not emitted alone.

**Completion:** Complete after outer completion and current active inner completion, or immediately if idle.

**Failure:** Unhandled source, accumulator or active inner error ends output; no final state flush.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `switchScan` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Latest |
| **Variant** | Accumulate state through the latest inner computation |
| **Parameterization** | Required accumulator(state,value,index) returning ObservableInput and required seed. Runtime state becomes each observed inner value; choose compatible state/result types. Implementation uses switchMap with result selector for state update. |
| **Reviewed scope** | Ordinary non-reentrant delivery; standard seed/accumulator, compatible state and result type. Supersession is not rollback. Mutable seed is not copied. |
| **Validation status** | reviewed |

**Canonical behavior:** Initialize state from seed per connection, without cloning or emitting seed. On outer next unsubscribe prior inner before invoking accumulator(currentState,value,index); connect returned input. Each active inner next updates state before forwarding. Cancellation of old inner prevents later delivery but does not undo previously committed state. If replacement inner emits nothing, state remains as before. Normal outer completion waits for last active inner; normal inner completion clears active reference, not a state update. Empty outer completes silently. Source, accumulator or active inner error fails output. Downstream cancellation tears down owned connections; physical abort depends on producer. No scheduling or implicit sharing.

**Qualification:** Initialize state from seed per connection, without cloning or emitting seed. On outer next unsubscribe prior inner before invoking accumulator(currentState,value,index); connect returned input. Each active inner next updates state before forwarding. Cancellation of old inner prevents later delivery but does not undo previously committed state. If replacement inner emits nothing, state remains as before. Normal outer completion waits for last active inner; normal inner completion clears active reference, not a state update. Empty outer completes silently. Source, accumulator or active inner error fails output. Downstream cancellation tears down owned connections; physical abort depends on producer. No scheduling or implicit sharing. Ordinary non-reentrant delivery; standard seed/accumulator, compatible state and result type. Supersession is not rollback. Mutable seed is not copied. Completion profile (0.12.0): Only active inner next changes state. Inner completion clears active reference; outer completion waits for it. Supersession is cancellation rather than successful completion or rollback.

**Select when:** For each outer value, replace the active inner with an accumulator computation based on the latest emitted state, remembering each result. Initialize state from seed per connection, without cloning or emitting seed. On outer next unsubscribe prior inner before invoking accumulator(currentState,value,index); connect returned input. Each active inner next updates state before forwarding. Cancellation of old inner prevents later delivery but does not undo previously committed state. If replacement inner emits nothing, state remains as before. Normal outer completion waits for last active inner; normal inner completion clears active reference, not a state update. Empty outer completes silently. Source, accumulator or active inner error fails output. Downstream cancellation tears down owned connections; physical abort depends on producer. No scheduling or implicit sharing. Ordinary non-reentrant delivery; standard seed/accumulator, compatible state and result type. Supersession is not rollback. Mutable seed is not copied. Completion profile (0.12.0): Only active inner next changes state. Inner completion clears active reference; outer completion waits for it. Supersession is cancellation rather than successful completion or rollback.

**Exclude when:** Need all admitted asynchronous computations to finish, a rollback of already delivered values, strict serial queue, or terminal-only state release.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `clear-active-inner-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Interactive state | accumulate state through the latest inner computation | User changes and asynchronous state computation | Only current inner results update state; next computation reads last observed result. |

## Related behavior

- [mergeScan](mergeScan.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [scan](scan.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [switchMap](switchMap.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [reduce](reduce.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.switchScan`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchScan.ts) — implementation blob `902a2a70e778b525ac0b01b65244d02a925bf72a`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/switchScan-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-10 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-10 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
