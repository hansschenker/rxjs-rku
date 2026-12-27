# Advance through sources on termination

**Reactive Knowledge Unit** · `operator.onErrorResumeNextWith`

> Continue with the next declared source regardless of normal or failed termination.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Recovery — Resume |
| **Transformation** | Sequentially forward observed values from multiple sources while suppressing intermediate and final source errors. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | N ordered Data Source descriptions, primary plus fixed declared extras. |
| **Output** | T* — observed values of each connected source, in source-list order. |
| **Control** | Error or completion of current source advances list; conversion failure skips an input. |
| **Time dependency** | Progress depends on current source termination and declared order; no scheduler introduced. |
| **Internal state** | Index into declared source list and active subscription. |
| **Sharing** | None introduced; list progression is per output connection. |
| **Cancellation** | Stop downstream delivery and detach owned subscriptions; scoped implementation can attempt later subscription side effects through teardown-driven progression. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect primary, forward next, then progress to each remaining input on error or completion.

**Decision:** A nonterminating source blocks progression; zero extras still suppresses primary error. Invalid input conversion is skipped.

**Completion:** Complete when list exhausted even if all sources failed.

**Failure:** Source errors are intentionally swallowed; failures are not materialized or reported downstream.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `onErrorResumeNextWith` |
| **Version** | 7.8.2 |
| **Semantic family** | ERR |
| **Strategy** | ERR.Resume |
| **Variant** | advanceOnTermination |
| **Parameterization** | Variadic inputs or one array. Root pipeable onErrorResumeNextWith; rxjs/operators:onErrorResumeNext is exact historical alias. Root rxjs:onErrorResumeNext is distinct static creation. |
| **Reviewed scope** | Fixed finite list of valid ObservableInputs, ordinary non-reentrant terminal delivery. Invalid-input skip and zero extras separately qualified. Teardown-driven continuation caveat is source-reviewed, not a universal cancellation guarantee. |
| **Validation status** | reviewed |


**Exact historical API aliases:**
- [`rxjs/operators:onErrorResumeNext`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) — same function reference as `onErrorResumeNextWith` in RxJS 7.8.2; canonical RKU `operator.onErrorResumeNextWith`. Deprecated API binding, not a second semantic behavior.

**Canonical behavior:** Construct a fixed sequence beginning with the primary source and then declared additional inputs. Convert each input lazily at its turn; conversion failure is skipped. Forward next from the current input; swallow its error or completion and proceed to the next input through an inner teardown callback. After list exhaustion complete normally, even if every input failed. A never-ending input blocks progress. No scheduler or sharing is introduced. Cancellation stops downstream delivery and detaches active owned subscriptions; because 7.8.2 attaches progression to teardown without a closed guard, later source subscription-side effects can still be attempted on cancellation (source-reviewed; do not promise no later activation). Already emitted values are not rolled back. Zero extras still suppresses primary error; a sole array of input descriptions is accepted. Pipeable onErrorResumeNext is exact alias; root static onErrorResumeNext is separate.

**Qualification:** Construct a fixed sequence beginning with the primary source and then declared additional inputs. Convert each input lazily at its turn; conversion failure is skipped. Forward next from the current input; swallow its error or completion and proceed to the next input through an inner teardown callback. After list exhaustion complete normally, even if every input failed. A never-ending input blocks progress. No scheduler or sharing is introduced. Cancellation stops downstream delivery and detaches active owned subscriptions; because 7.8.2 attaches progression to teardown without a closed guard, later source subscription-side effects can still be attempted on cancellation (source-reviewed; do not promise no later activation). Already emitted values are not rolled back. Zero extras still suppresses primary error; a sole array of input descriptions is accepted. Pipeable onErrorResumeNext is exact alias; root static onErrorResumeNext is separate. Scope: Fixed finite list of valid ObservableInputs, ordinary non-reentrant terminal delivery. Invalid-input skip and zero extras separately qualified. Teardown-driven continuation caveat is source-reviewed, not a universal cancellation guarantee.

**Select when:** Advance through a declared sequence of sources after either error or completion. Construct a fixed sequence beginning with the primary source and then declared additional inputs. Convert each input lazily at its turn; conversion failure is skipped. Forward next from the current input; swallow its error or completion and proceed to the next input through an inner teardown callback. After list exhaustion complete normally, even if every input failed. A never-ending input blocks progress. No scheduler or sharing is introduced. Cancellation stops downstream delivery and detaches active owned subscriptions; because 7.8.2 attaches progression to teardown without a closed guard, later source subscription-side effects can still be attempted on cancellation (source-reviewed; do not promise no later activation). Already emitted values are not rolled back. Zero extras still suppresses primary error; a sole array of input descriptions is accepted. Distinct from static onErrorResumeNext and deprecated pipeable alias. Scope: Fixed finite list of valid ObservableInputs, ordinary non-reentrant terminal delivery. Invalid-input skip and zero extras separately qualified. Teardown-driven continuation caveat is source-reviewed, not a universal cancellation guarantee.

**Exclude when:** Need fallback only on error, preservation of error notifications, or retry of the same source.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `current-input-completes-check-list` |
| **Action** | `connect-next-input-or-complete` |
| **Knowledge** | `current-input-ended-or-list-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Recovery and repetition profile

Trigger, continuation target, permission and budget classify the scoped policy independently of payload and output termination.

| Dimension | Description |
| --- | --- |
| **Trigger** | `error-or-complete` |
| **Target** | `next-declared-source` |
| **Permission** | `sequence-position` |
| **Budget** | `fixed-input-list` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `observed-next-preserved-across-executions` |

[OP-16 recovery analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-16.md) — read the scoped behavior and cancellation qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Independent processing stages | Advance through a declared sequence of sources after either error or completion. | Primary and ordered additional source descriptions | Forward observed values in source order; advance on error or completion, complete when list exhausted. |

## Related behavior

- [catchError](catchError.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retry](retry.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [repeat](repeat.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [retryWhen](retryWhen.md) — contrast termination-triggered continuation policies. Distinguish trigger, continuation target, permission and budget.
- [rxjs:onErrorResumeNext](source-onErrorResumeNext.md) — contrast. The pipeable form starts with the pipeline input. Its legacy alias is rxjs/operators:onErrorResumeNext. The root onErrorResumeNext takes the entire list.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.onErrorResumeNextWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) — implementation blob `9355c3fa546823b822d8a7e65c24b1d3d33a67dc`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/onErrorResumeNext-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. The OP-16 and OP-22 cases and the SRC-05 import comparison passed. Only the legacy pipeable binding is an exact alias. See source.onErrorResumeNext for the static form.

[← Catalog](README.md) · [RKU project](../README.md)
