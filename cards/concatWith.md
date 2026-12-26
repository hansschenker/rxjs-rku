# Connect fixed inputs in sequence

**Reactive Knowledge Unit** · `operator.concatWith`

> Observe each fixed input in order, one connection at a time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Sequential combination |
| **Transformation** | Multi-input forwarding — concatenate observed values in connection order. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T1*, T2*, …, Tn* — fixed ordered input sequences. |
| **Output** | (T1 \| T2 \| … \| Tn)* — original values from each active source in turn. |
| **Control** | One active connection; advance only after normal completion. |
| **Time dependency** | Connect primary first. Completion of current input enables next connection. No introduced scheduling. |
| **Internal state** | Current connection and pending input-description queue; no payload buffer. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation closes active input and abandons pending input connections; already-running external work may persist. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward current input values; on normal completion connect the next declared input, until none remain.

**Decision:** Sequential connection does not guarantee delayed external execution. Pending hot input values before connection are not captured.

**Completion:** Complete after the final input finishes. A non-completing current input prevents subsequent activation.

**Failure:** Error or downstream cancellation does not advance the queue; pending connections are abandoned.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `concatWith` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Sequential |
| **Variant** | Connect fixed inputs in sequence |
| **Parameterization** | Variadic other ObservableInputs; no public scheduler or concurrency parameter in With signature. No extras forwards primary. Inputs are supplied before subscription, not created by an admission-time project. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed input list, one-active sequential connection policy, no scheduler. At least one other input in combination profile; zero extras qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Create a finite ordered sequence of primary and argument ObservableInputs and flatten with concatAll. Keep one active input; on normal completion of that input release capacity and connect next pending input in argument order. Forward every observed next unchanged. A never-completing active input blocks all subsequent connections; no preconnection values of a live pending input are captured. Complete after the last input finishes normally. Error or explicit cancellation closes active input and abandons pending inputs without connecting them. No introduced scheduling or sharing. Pending Promise or hot producer may already be running, so sequential subscriptions do not guarantee sequential physical work.

**Qualification:** Create a finite ordered sequence of primary and argument ObservableInputs and flatten with concatAll. Keep one active input; on normal completion of that input release capacity and connect next pending input in argument order. Forward every observed next unchanged. A never-completing active input blocks all subsequent connections; no preconnection values of a live pending input are captured. Complete after the last input finishes normally. Error or explicit cancellation closes active input and abandons pending inputs without connecting them. No introduced scheduling or sharing. Pending Promise or hot producer may already be running, so sequential subscriptions do not guarantee sequential physical work. Ordinary non-reentrant delivery; fixed input list, one-active sequential connection policy, no scheduler. At least one other input in combination profile; zero extras qualified. Completion profile (0.11.0): Normal completion establishes current input finished and enables next connection. Final input completion establishes output finality. Failure or cancellation is not progression evidence.

**Select when:** Connect the primary source first and each additional input only when the preceding input finishes normally. Create a finite ordered sequence of primary and argument ObservableInputs and flatten with concatAll. Keep one active input; on normal completion of that input release capacity and connect next pending input in argument order. Forward every observed next unchanged. A never-completing active input blocks all subsequent connections; no preconnection values of a live pending input are captured. Complete after the last input finishes normally. Error or explicit cancellation closes active input and abandons pending inputs without connecting them. No introduced scheduling or sharing. Pending Promise or hot producer may already be running, so sequential subscriptions do not guarantee sequential physical work. Ordinary non-reentrant delivery; fixed input list, one-active sequential connection policy, no scheduler. At least one other input in combination profile; zero extras qualified. Completion profile (0.11.0): Normal completion establishes current input finished and enables next connection. Final input completion establishes output finality. Failure or cancellation is not progression evidence.

**Exclude when:** Need overlapping connections, latest-value snapshots, activation of next input on error, or guaranteed delayed producer creation without lazy input adapters.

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
| **Parameterization capability** | `with-variadic` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Workflow stages | connect fixed inputs in sequence | Ordered finite stage Observables | Primary stage output followed by each subsequent stage after prior normal completion. |

## Related behavior

- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [concatAll](concatAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [endWith](endWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [startWith](startWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [rxjs/operators:concat](concat.md) — extended-by-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [rxjs:concat](source-concat.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.concatWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) — implementation blob `b836b29e2284477203ccf4a57a5ca9e2f8637512`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/concatWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-09 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-09 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
