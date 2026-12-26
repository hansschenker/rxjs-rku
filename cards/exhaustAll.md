# Ignore inner inputs while busy

**Reactive Knowledge Unit** · `operator.exhaustAll`

> Retain active work and discard new inner inputs while busy.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Admission gate |
| **Transformation** | Higher-order flattening — forward values from accepted inner inputs only. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (R*)* — incoming inner sequence descriptions (ObservableInputs in RxJS). |
| **Output** | R* — values of the admitted inner; busy arrivals contribute nothing. |
| **Control** | Fixed idle-only admission policy; no queue. |
| **Time dependency** | Outer arrival connects only when idle. Accepted inner completion reopens gate. No scheduling introduced. |
| **Internal state** | Current accepted inner reference and outer completion flag. |
| **Sharing** | No implicit sharing or replay; operator-owned state and connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Downstream cancellation closes outer and accepted inner. Ignored inputs never receive a connection from this operator; their earlier creation or external activity is not undone. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** When idle, connect incoming input. While active, discard subsequent inputs without subscribing to them.

**Decision:** Busy rejection is decided on arrival. It does not prevent an upstream project function from having already created the input.

**Completion:** After outer completion and accepted active inner completion, or immediately if idle.

**Failure:** Unhandled outer or accepted inner failure terminates output.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `exhaustAll` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Ignore |
| **Variant** | Ignore inner inputs while busy |
| **Parameterization** | No parameters. Implementation exhaustMap(identity). Ignored input descriptions may already exist; upstream map can have evaluated project before exhaustAll discards its result. |
| **Reviewed scope** | Ordinary non-reentrant delivery; already-described ObservableInputs, one admitted active connection; no queue or physical abort guarantee. |
| **Validation status** | reviewed |


**Exact historical API aliases:**
- [`exhaust`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaust.ts) — same function reference as `exhaustAll` in RxJS 7.8.2; canonical RKU `operator.exhaustAll`. Deprecated API binding, not a second semantic behavior.

**Canonical behavior:** When idle, convert/connect incoming ObservableInput and forward its next values. While busy, ignore further outer arrivals without subscribing to or queueing them. Normal completion of accepted inner reopens admission; outer completion waits for an accepted active inner. A never-completing accepted inner keeps the gate closed indefinitely. Outer or accepted inner failure terminates output and releases owned connections. Downstream cancellation closes outer and accepted inner. Dropping an already-created input does not undo its earlier construction or external work. No scheduling or implicit sharing.

**Qualification:** When idle, convert/connect incoming ObservableInput and forward its next values. While busy, ignore further outer arrivals without subscribing to or queueing them. Normal completion of accepted inner reopens admission; outer completion waits for an accepted active inner. A never-completing accepted inner keeps the gate closed indefinitely. Outer or accepted inner failure terminates output and releases owned connections. Downstream cancellation closes outer and accepted inner. Dropping an already-created input does not undo its earlier construction or external work. No scheduling or implicit sharing. Ordinary non-reentrant delivery; already-described ObservableInputs, one admitted active connection; no queue or physical abort guarantee. Completion profile (0.10.0): Accepted inner completion reopens admission or permits final output completion if outer ended. Busy arrivals were discarded, not retained for later execution.

**Select when:** Connect an arriving inner only when idle; discard other inner inputs while the accepted inner is active. When idle, convert/connect incoming ObservableInput and forward its next values. While busy, ignore further outer arrivals without subscribing to or queueing them. Normal completion of accepted inner reopens admission; outer completion waits for an accepted active inner. A never-completing accepted inner keeps the gate closed indefinitely. Outer or accepted inner failure terminates output and releases owned connections. Downstream cancellation closes outer and accepted inner. Dropping an already-created input does not undo its earlier construction or external work. No scheduling or implicit sharing. Ordinary non-reentrant delivery; already-described ObservableInputs, one admitted active connection; no queue or physical abort guarantee. Completion profile (0.10.0): Accepted inner completion reopens admission or permits final output completion if outer ended. Busy arrivals were discarded, not retained for later execution.

**Exclude when:** Need every outer input to connect, queue busy inputs, replace current inner, or prevent upstream creation of ignored inputs without moving projection into exhaustMap.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `reopen-admission-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Duplicate admission | ignore inner inputs while busy | Already-described task streams | Accept the first when idle; never connect busy arrivals; reopen after completion. |

## Related behavior

- [exhaustMap](exhaustMap.md) — same connection strategy, different input form. Identity specialization consumes an already-described ObservableInput; Map form invokes project at admission.
- [mergeAll](mergeAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [switchAll](switchAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [concatAll](concatAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [combineLatestAll](combineLatestAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.exhaustAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustAll.ts) — implementation blob `4a58a5e7045e0c247cab2e0d5e8d3cd941b324bb`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/exhaustAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-08 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-08 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
