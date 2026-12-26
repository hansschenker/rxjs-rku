# Reconnect to the same source after completion

**Reactive Knowledge Unit** · `operator.repeat`

> Run a source description again after successful protocol completion for a specified total number of executions.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Repeat |
| **Transformation** | Preserve observed values across repeated executions. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source description, total execution budget and optional delay policy. |
| **Output** | T* — observed values across executions. |
| **Control** | Normal completion increments completed execution count; optional per-completion control grants permission by first next. |
| **Time dependency** | Immediate by default; delay may introduce a timer or rely on a selected Control Source. |
| **Internal state** | Completed-execution count, active connection and optional pending permission subscription. |
| **Sharing** | None introduced; each output connection owns its execution count. |
| **Cancellation** | Detach current execution or pending control; do not repeat again. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward every observed value; after normal completion, reconnect until total execution budget is exhausted.

**Decision:** Count includes initial execution; zero connects nothing. A source that never terminates never repeats.

**Completion:** After budget exhaustion complete output; empty delay control completion also completes output.

**Failure:** Source, delay selector or delay-control failure terminates output rather than repeating.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `repeat` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Repeat |
| **Variant** | reconnectOnComplete |
| **Parameterization** | number or {count=Infinity, delay?: number \| (completedCount) => ObservableInput}. |
| **Reviewed scope** | Default immediate nonnegative integer or infinite total count; optional fixed/selected delay separately qualified. Ordinary non-reentrant execution; cold sources restart their subscription behavior; live sources need not. |
| **Validation status** | reviewed |

**Canonical behavior:** Forward every next of each execution. On source complete increment the completed-execution count; if below the limit, release the current connection and reconnect to the same description. count is total executions including the initial one; count <= 0 returns EMPTY without connecting, count=1 connects once, default Infinity. Source error is propagated immediately, not repeated. Optional numeric delay uses timer; delay(count) supplies a new notifier after each eligible completion, first next grants reconnection and unsubscribes it, empty completion ends output, notifier error fails output. Output cancellation detaches active source or pending notifier. No sharing or scheduling in immediate scope. Already emitted values remain. A nonterminating source never repeats; synchronous unbounded repetition can exhaust the stack.

**Qualification:** Forward every next of each execution. On source complete increment the completed-execution count; if below the limit, release the current connection and reconnect to the same description. count is total executions including the initial one; count <= 0 returns EMPTY without connecting, count=1 connects once, default Infinity. Source error is propagated immediately, not repeated. Optional numeric delay uses timer; delay(count) supplies a new notifier after each eligible completion, first next grants reconnection and unsubscribes it, empty completion ends output, notifier error fails output. Output cancellation detaches active source or pending notifier. No sharing or scheduling in immediate scope. Already emitted values remain. A nonterminating source never repeats; synchronous unbounded repetition can exhaust the stack. Scope: Default immediate nonnegative integer or infinite total count; optional fixed/selected delay separately qualified. Ordinary non-reentrant execution; cold sources restart their subscription behavior; live sources need not.

**Select when:** Reconnect to the same source after normal completion for a specified total number of executions. Forward every next of each execution. On source complete increment the completed-execution count; if below the limit, release the current connection and reconnect to the same description. count is total executions including the initial one; count <= 0 returns EMPTY without connecting, count=1 connects once, default Infinity. Source error is propagated immediately, not repeated. Optional numeric delay uses timer; delay(count) supplies a new notifier after each eligible completion, first next grants reconnection and unsubscribes it, empty completion ends output, notifier error fails output. Output cancellation detaches active source or pending notifier. No sharing or scheduling in immediate scope. Already emitted values remain. A nonterminating source never repeats; synchronous unbounded repetition can exhaust the stack. Scope: Default immediate nonnegative integer or infinite total count; optional fixed/selected delay separately qualified. Ordinary non-reentrant execution; cold sources restart their subscription behavior; live sources need not.

**Exclude when:** Need to repeat on failure, poll at a fixed external cadence irrespective of completion, or recover with a fallback.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-check-execution-budget` |
| **Action** | `reconnect-or-complete` |
| **Knowledge** | `execution-ended-not-necessarily-workflow-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `complete` |
| **Target** | `same-source` |
| **Permission** | `budget-immediate` |
| **Budget** | `total-executions` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Animation cycles | Reconnect to the same source after normal completion for a specified total number of executions. | Cold finite animation description | Run the sequence again on completion, up to the total execution count; errors terminate. |

## Related behavior

- [catchError](catchError.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retry](retry.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [onErrorResumeNextWith](onErrorResumeNextWith.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retryWhen](retryWhen.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeatWhen](repeatWhen.md) — contrast continuation trigger or permission. Repeat a completed execution when a persistent completion-control workflow grants permission.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.repeat`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts) — implementation blob `21a8cce09c4f4bc431d70cf619c1e19c22ff1ed7`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/repeat-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-16 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
