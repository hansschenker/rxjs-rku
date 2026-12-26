# Connect ordered inputs with optional admission scheduling

**Reactive Knowledge Unit** · `operator.concat`

> Connect the primary source first and each additional input only when the preceding input finishes normally.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Sequential combination |
| **Transformation** | Sequential forwarding; optionally schedule the delivery of input descriptions. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, …, Tn* — fixed ordered input sequences. |
| **Output** | (T1 \| … \| Tn)* — observed values in sequential connection order. |
| **Control** | One active connection; optional scheduler controls input-description admission. |
| **Time dependency** | Without a scheduler, input descriptions are produced synchronously. With a scheduler, description admission is scheduled; pending described inputs can connect on prior completion. |
| **Internal state** | Active connection and pending input descriptions, possibly a scheduled producer. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation closes active input and abandons pending input connections; already-running external work may persist. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward active input; admit next on normal completion. The optional admission scheduler does not schedule inner notifications.

**Decision:** The sequence progresses only on normal completion, not cancellation or error.

**Completion:** Complete after the final input finishes. A non-completing current input prevents subsequent activation.

**Failure:** Error or downstream cancellation does not advance the queue; pending connections are abandoned.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:concat` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Sequential |
| **Variant** | Connect fixed inputs in sequence with optional admission scheduler |
| **Parameterization** | variadic inputs and optional final SchedulerLike; constructs from([source, ...args], scheduler).pipe(concatAll()). The scheduler controls production/admission of input descriptions, not scheduling of inner notifications or necessarily every subsequent inner connection: an already queued input is connected when the active input completes. Without scheduler the source list is synchronous. Pending live/eager inputs may already run independently. A sole array is one input, not expanded as a list of sources. |
| **Reviewed scope** | Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** Create a finite ordered sequence of primary and argument ObservableInputs and flatten with concatAll. Keep one active input; on normal completion of that input release capacity and connect next pending input in argument order. Forward every observed next unchanged. A never-completing active input blocks all subsequent connections; no preconnection values of a live pending input are captured. Complete after the last input finishes normally. Error or explicit cancellation closes active input and abandons pending inputs without connecting them. No introduced scheduling or sharing. Pending Promise or hot producer may already be running, so sequential subscriptions do not guarantee sequential physical work. OP-21 extension: variadic inputs and optional final SchedulerLike; constructs from([source, ...args], scheduler).pipe(concatAll()). The scheduler controls production/admission of input descriptions, not scheduling of inner notifications or necessarily every subsequent inner connection: an already queued input is connected when the active input completes. Without scheduler the source list is synchronous. Pending live/eager inputs may already run independently. A sole array is one input, not expanded as a list of sources.

**Qualification:** Create a finite ordered sequence of primary and argument ObservableInputs and flatten with concatAll. Keep one active input; on normal completion of that input release capacity and connect next pending input in argument order. Forward every observed next unchanged. A never-completing active input blocks all subsequent connections; no preconnection values of a live pending input are captured. Complete after the last input finishes normally. Error or explicit cancellation closes active input and abandons pending inputs without connecting them. No introduced scheduling or sharing. Pending Promise or hot producer may already be running, so sequential subscriptions do not guarantee sequential physical work. OP-21 extension: variadic inputs and optional final SchedulerLike; constructs from([source, ...args], scheduler).pipe(concatAll()). The scheduler controls production/admission of input descriptions, not scheduling of inner notifications or necessarily every subsequent inner connection: an already queued input is connected when the active input completes. Without scheduler the source list is synchronous. Pending live/eager inputs may already run independently. A sole array is one input, not expanded as a list of sources. Scope: Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded.

**Select when:** Connect the primary source first and each additional input only when the preceding input finishes normally. variadic inputs and optional final SchedulerLike; constructs from([source, ...args], scheduler).pipe(concatAll()). The scheduler controls production/admission of input descriptions, not scheduling of inner notifications or necessarily every subsequent inner connection: an already queued input is connected when the active input completes. Without scheduler the source list is synchronous. Pending live/eager inputs may already run independently. A sole array is one input, not expanded as a list of sources.

**Exclude when:** Need overlapping connections, latest-value snapshots, activation of next input on error, or guaranteed delayed producer creation without lazy input adapters. Use the separate rxjs:concat binding when every input comes from the call.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `active-input-completes-advance-until-drained` |
| **Action** | `connect-next-input-or-complete` |
| **Knowledge** | `current-input-ended-or-all-drained` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `legacy-admission-scheduler` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Workflow stages | connect fixed inputs in sequence | Ordered finite stage Observables | Primary stage output followed by each subsequent stage after prior normal completion. |

## Related behavior

- [concatWith](concatWith.md) — extends-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatAll](concatAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [endWith](endWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [startWith](startWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs:concat](source-concat.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.concat`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concat.ts) — implementation blob `eadb5958378ad3ab169fc63279c4b8e017b5e4e3`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/concatWith-spec.ts).
- **Validation note:** Pinned 7.8.2 operator and With implementations reviewed; With upstream test reference retained for shared default scope; no same-name legacy spec at that path. Scoped OP-21 tests in test/reactive.test.ts passed in the SRC-04 run. See source.concat for the root function.

[← Catalog](README.md) · [RKU project](../README.md)
