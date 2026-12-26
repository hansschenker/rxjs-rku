# Observe every teardown

**Reactive Knowledge Unit** · `operator.finalize`

> Perform cleanup when a connection ends, regardless of how it ends.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Observation — Connection lifecycle |
| **Transformation** | None — forward source values unchanged; cleanup occurs separately. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values, terminal notifications and cancellation events. |
| **Output** | T* — original values; cleanup is a separate effect, not an emitted value. |
| **Control** | Required cleanup action () → void. |
| **Time dependency** | Connection teardown, whether caused by completion, failure or cancellation. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | No additional semantic accumulator; one registered teardown action per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation closes the source connection and invokes registered cleanup; cleanup does not itself guarantee physical abort. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward source notifications and run the registered cleanup once per connection teardown, including synchronous termination.

**Decision:** Run cleanup at teardown, not at every value and not only on success. Do not await asynchronous return values.

**Completion:** Forward source completion; teardown invokes cleanup.

**Failure:** Forward source failure; teardown invokes cleanup. A throwing teardown action is not an ordinary downstream stream error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `finalize` |
| **Version** | 7.8.2 |
| **Semantic family** | OBS |
| **Strategy** | OBS.Connection |
| **Variant** | Observe every subscription teardown |
| **Parameterization** | Required callback: () => void. Return value is not emitted or awaited. Operator itself is not deprecated. |
| **Reviewed scope** | One successfully registered cleanup callback per subscription; normal teardown callback, with throwing teardown caveat. |
| **Validation status** | reviewed |

**Canonical behavior:** Pass through the source notifications. Register the callback as a subscriber teardown in a finally block around source subscription. It runs once per registered subscription on complete, error or unsubscribe, including synchronous termination before registration.

**Qualification:** No additional retained control/accumulator state under registry definition; callback registration is subscription plumbing. Placement relative to share/retry determines ownership and repetition. Teardown callback errors are not ordinary downstream error notifications. No await of returned promises. Completion profile (0.8.0): Normal completion is forwarded and causes teardown. Cleanup is registered on teardown and also runs after error or unsubscribe; it is not a completion-only action.

**Select when:** Use when an action must be performed at teardown regardless of how this subscription ends.

**Exclude when:** Do not use for success-only behavior, a replacement value, or cancellation itself. A cleanup action does not imply external work is physically aborted.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate-and-teardown-cleanup` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Loading indicator | Stop the loading indicator even on cancellation | Request results and connection lifecycle | Forward normal results; stop indicator on successful completion, failure or unsubscribe |

## Related behavior

- [tap](tap.md) — contrast or alternative within related behavior. tap can also have a finalize hook; finalize directly expresses the all-teardown action.
- [ignoreElements](ignoreElements.md) — contrast or alternative within related behavior. Both relate to completion, but finalize preserves next and acts even on cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.finalize`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/finalize.ts) — implementation blob `12821fd23b49fcad09fc0797b132a478bfd0f2dd`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/finalize-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. The [OP-01 rerun](https://github.com/hansschenker/rxjs-rag/actions/runs/48932642123) passed. No legacy fingerprint in the imported snapshot; absence explicitly retained.

[← Catalog](README.md) · [RKU project](../README.md)
