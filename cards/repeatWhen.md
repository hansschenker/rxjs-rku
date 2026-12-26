# Repeat a completed execution on control permission

**Reactive Knowledge Unit** · `operator.repeatWhen`

> Restart a completed execution whenever its persistent control workflow grants permission.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Repeat |
| **Transformation** | Preserve observed values across permitted executions; no value transformation. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description and a control-workflow selector receiving completion signals. |
| **Output** | T* — observed values from permitted executions. |
| **Control** | A persistent Control Source created on first data completion. Control next grants reconnection. |
| **Time dependency** | Completion and notifier events, with no inherent scheduler. Control remains subscribed across executions. |
| **Internal state** | Completion signal Subject, active connection reference, synchronous reconnect flag, main and control completion flags. |
| **Sharing** | None introduced across output subscriptions; each connection owns its completion subject and control. |
| **Cancellation** | Close owned data and control subscriptions; no new repetition after downstream cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward observed source values. On completion notify persistent control; reconnect on control next. Scope assumes one permission per completed attempt; unsolicited next can create overlapping executions.

**Decision:** A normal completion initiates or feeds control; a control next authorizes another connection, not necessarily a restarted shared producer.

**Completion:** Complete when main and persistent control have both completed in the correlated scope. If control completes during a permitted attempt, let the attempt finish.

**Failure:** Source error, control error or throwing selector terminates output.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `repeatWhen` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Repeat |
| **Variant** | repeatOnSignal |
| **Parameterization** | notifier(completions$: Observable<void>) → ObservableInput<any>; called lazily once after first normal completion. No intrinsic count or scheduler. Deprecated; repeat delay migration is conditional. |
| **Reviewed scope** | Ordinary non-reentrant completion-correlated control, at most one permission per completed execution, no unsolicited permissions while active. Persistent-control overlap separately characterized; no physical restart guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** Forward observed source next values. First source normal completion lazily creates a completion Subject, calls notifier(completions$) once per downstream connection, connects to its returned ObservableInput, then emits void into the Subject; later completions use that same control workflow. A control next reconnects to the same source description. Synchronous reconnection is deferred until the subscribing call returns when necessary for teardown. Control completion marks control ended and completes the result only when the main execution is also complete; if control completes while a permitted attempt is active, it can finish. Source error, control error or a throwing notifier propagates and tears down owned subscriptions. Downstream unsubscribe detaches source and control. No implicit scheduler or sharing across downstream connections. Scope assumes completion-correlated permissions, at most one per completed execution; unsolicited control next after initialization can start overlapping attempts, so the main-complete flag is not an all-active-work drain counter. Cold sources restart subscription behavior; shared sources need not. repeat({delay: ...}) uses fresh one-shot control per eligible completion and is not universally equivalent.

**Qualification:** Forward observed source next values. First source normal completion lazily creates a completion Subject, calls notifier(completions$) once per downstream connection, connects to its returned ObservableInput, then emits void into the Subject; later completions use that same control workflow. A control next reconnects to the same source description. Synchronous reconnection is deferred until the subscribing call returns when necessary for teardown. Control completion marks control ended and completes the result only when the main execution is also complete; if control completes while a permitted attempt is active, it can finish. Source error, control error or a throwing notifier propagates and tears down owned subscriptions. Downstream unsubscribe detaches source and control. No implicit scheduler or sharing across downstream connections. Scope assumes completion-correlated permissions, at most one per completed execution; unsolicited control next after initialization can start overlapping attempts, so the main-complete flag is not an all-active-work drain counter. Cold sources restart subscription behavior; shared sources need not. repeat({delay: ...}) uses fresh one-shot control per eligible completion and is not universally equivalent. Scope: Ordinary non-reentrant completion-correlated control, at most one permission per completed execution, no unsolicited permissions while active. Persistent-control overlap separately characterized; no physical restart guarantee.

**Select when:** Repeat a completed execution when a persistent completion-control workflow grants permission. Ordinary non-reentrant completion-correlated control, at most one permission per completed execution, no unsolicited permissions while active. Persistent-control overlap separately characterized; no physical restart guarantee.

**Exclude when:** Need error-triggered continuation, fixed total budget, or a freshly scoped one-shot wait per repetition.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `main-and-persistent-control-completion-check` |
| **Action** | `signal-completion-or-finish-when-both-complete` |
| **Knowledge** | `main-ended-or-control-ended-not-necessarily-workflow-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `complete` |
| **Target** | `same-source` |
| **Permission** | `persistent-completion-notifier` |
| **Budget** | `control-defined` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Repeatable workflow | Restart a completed task when permission arrives. | Task values, normal completion and restart control signals | Preserve observed results; reconnect only on correlated permission; wait or finish according to control lifetime. |

## Related behavior

- [repeat](repeat.md) — contrast parameterization and control policy. Repeat with a count or a renewed one-shot delay control.
- [retryWhen](retryWhen.md) — contrast continuation trigger. Reconnect after error instead of normal completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.repeatWhen`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeatWhen.ts) — implementation blob `403b2c6c4e81228bf7083a5a862129bbe84e9fe0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/repeatWhen-spec.ts).
- **Validation note:** Pinned 7.8.2 source and upstream scenarios reviewed. OP-19 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Deprecated API remains available in pinned version.

[← Catalog](README.md) · [RKU project](../README.md)
