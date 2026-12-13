# Ignore while busy

**Reactive Knowledge Unit** · `operator.exhaustMap`

> Accept a request only when no prior request is active.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency |
| **Transformation** | Shape — flatten admitted projected workflows; projection can change value/type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — incoming requests or values, plus completion/failure signals. |
| **Output** | R* — values produced by admitted inner workflows. |
| **Control** | Projection T → Workflow<R>; admit only when idle, discard while busy. |
| **Time dependency** | Outer value, outer termination, active inner value or termination. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Current active inner connection or idle flag, accepted-projection index and outer-completion flag. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection closes the outer and current inner connection. Busy arrivals are discarded, not queued; physical cancellation depends on teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** When idle, project the arriving input and start its inner workflow. While busy, discard arrivals without invoking projection. Become idle again when the inner completes.

**Decision:** Accept or discard immediately on outer arrival; output on active inner value. No queue and no supersession.

**Completion:** After outer normal completion and completion of the accepted active inner, if any.

**Failure:** Unhandled outer/inner or projection failure ends execution and closes active connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `exhaustMap` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Ignore |
| **Variant** | Ignore while busy |
| **Parameterization** | project required; deprecated result selector excluded. |
| **Reviewed scope** | Standard project form; no deprecated resultSelector |
| **Validation status** | reviewed |

**Canonical behavior:** When idle, project and subscribe; while busy, discard outer values without invoking the projection; accept again after inner completion.

**Qualification:** Discarded outer values never invoke project. An inner that never completes prevents further acceptance. The existing fingerprint wording about transforming every incoming value must be read with this qualification. Completion profile (0.8.0): Normal completion of the accepted inner reopens admission while outer remains active; if outer has completed, the last inner completion permits output completion. Busy arrivals were discarded, not queued. Higher-order profile (0.10.0): project is invoked at admission; ignored busy values never invoke project.

**Select when:** Use when existing work is retained and new outer values must be discarded while busy.

**Exclude when:** Every incoming value must be processed or the active work must be replaced.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `reopen-admission-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI | Prevent duplicate submissions during a save | Submit clicks | Ignore clicks until current save completes |
| Game | Ignore attack commands during active animation | Attack events | Accept another command only after completion |

## Related behavior

- [mergeMap](mergeMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [switchMap](switchMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [concatMap](concatMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/knowledge/rkus.json) — record `operator.exhaustMap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) — implementation blob `bf666830ab21fddd66bf5ff92d80e7d01a5f28b2`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/exhaustMap-spec.ts).
- **Validation note:** Pinned operator implementation inspected; upstream tests linked, not executed in this session. Curated behavioral scope, not complete formal verification.

[← Catalog](README.md) · [RKU project](../README.md)
