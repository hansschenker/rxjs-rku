# Suppress all values

**Reactive Knowledge Unit** · `operator.ignoreElements`

> Keep the source's terminal outcome but deliver none of its values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality / type — suppress all values (never); retain terminal signals. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values, completion and failure signals. |
| **Output** | never* — no next values; completion and failure remain observable. |
| **Control** | Fixed policy: suppress every value; no user parameter. |
| **Time dependency** | Each incoming value or terminal notification. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | No additional retained control state beyond connection plumbing. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection tears down upstream and any retained work; no final result is implied by cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect to the source and discard every value notification. Forward normal completion and failure. Source effects still occur.

**Decision:** Every value is rejected unconditionally; no early completion on value arrival.

**Completion:** On source completion; a non-terminating source remains open.

**Failure:** Forward source failure and close the connection.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `ignoreElements` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Suppress all next notifications |
| **Parameterization** | No arguments. OperatorFunction<unknown, never>. Not deprecated in the pinned implementation. |
| **Reviewed scope** | Unparameterized next suppression; source still executes. |
| **Validation status** | reviewed |

**Canonical behavior:** Subscribe to the source and suppress each next via noop. Forward complete or error. Unsubscribing tears down the source; it does not emit complete. A never-terminating source remains open.

**Qualification:** No retained control state beyond subscription plumbing. Empty completes; never remains open; error propagates. Suppressing notifications does not suppress the source's own effects.

**Select when:** Use when no downstream next should be emitted but the source must still be subscribed and its terminal outcome retained.

**Exclude when:** Do not use if any next must be preserved, if source execution should be prevented, or if downstream must complete immediately.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| File processing | Wait for task completion without results | Progress notifications and terminal outcome | Suppress progress; propagate completion or failure |

## Related behavior

- [filter](filter.md) — contrast or alternative within related behavior. An always-false filter has matching notification behavior; ignoreElements has no predicate and a never output type.
- [finalize](finalize.md) — contrast or alternative within related behavior. Both can be relevant to completion; suppression differs from cleanup on every teardown.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/3f3090304eb626ef5cf37eee7e508e8ca1f09880/knowledge/rkus.json) — record `operator.ignoreElements`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/ignoreElements.ts) — implementation blob `d4977ac897d86800d0287d9c154980c297aacd2c`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/ignoreElements-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. Runtime tests authored but not executed: npm registry DNS unavailable. Legacy profile is contextual evidence only.

[← Catalog](README.md) · [RKU project](../README.md)
