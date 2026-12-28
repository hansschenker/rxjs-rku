# Skip until a signal

**Reactive Knowledge Unit** · `operator.skipUntil`

> Discard data until an independent control workflow emits its first value, then forward subsequent data.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Skipping |
| **Transformation** | Cardinality — exclude values before an external opening signal. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* data values; independent control workflow C*; terminal signals. |
| **Output** | T* — data values after the opening boundary. |
| **Control** | Dynamic notifier; first next opens the gate permanently. Payload is irrelevant. |
| **Time dependency** | Relative ordering of source and notifier events; connect notifier first. No scheduling introduced. |
| **Internal state** | One-way Boolean gate (closed/open) per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | First notifier next releases notifier connection, not source. Downstream teardown releases both if still connected. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect notifier first, suppress source values while closed, then unsubscribe notifier and open permanently on first notifier next. Source connects while gate is closed.

**Decision:** Notifier next opens passage; notifier completion alone does not. Skipping values does not defer source execution.

**Completion:** Complete on normal source completion even if the gate never opened.

**Failure:** Source or active notifier error fails output. Synchronous notifier error closes output; RxJS 7.8.2 still attempts source subscription with a closed child, so source side effects are not necessarily prevented.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `skipUntil` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Skip |
| **Variant** | Skip until a signal |
| **Parameterization** | Required notifier (ObservableInput); first next regardless of payload opens gate. Empty completion alone does not open. |
| **Reviewed scope** | Standard notifier; ordinary event delivery; source and notifier lifecycle qualification for synchronous errors. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect notifier first. Initially suppress source values; first notifier next unsubscribes notifier and opens passage permanently. Notifier completion without next leaves gate closed. Notifier error before opening fails output. Source terminal notifications end output and release notifier. Source connects while gate is closed; skipping does not defer its execution.

**Qualification:** One data input plus control input. Notifier connects first and is released on first next before setting the gate open. Synchronous next opens before source connects. Synchronous notifier error closes output, but implementation still attempts source.subscribe with a closed child; do not promise source side effects are avoided. Reentrant notifier teardown events are outside ordinary opening trace. No new scheduling/sharing. Completion profile (0.8.0): Source completion ends output and releases an active notifier even if the gate never opened. Notifier completion without next leaves the gate closed; only its next opens it.

**Select when:** Discard data until an independent control workflow emits its first value, then forward subsequent data. One data input plus control input. Notifier connects first and is released on first next before setting the gate open. Synchronous next opens before source connects. Synchronous notifier error closes output, but implementation still attempts source.subscribe with a closed child; do not promise source side effects are avoided. Reentrant notifier teardown events are outside ordinary opening trace. No new scheduling/sharing.

**Exclude when:** Must stop source delivery on notifier next, delay source connection, or open and close repeatedly.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `propagate-and-release-control` |
| **Knowledge** | `data-ended-not-control-trigger` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI lifecycle | start forwarding when ready signal arrives | Pointer events and readiness signal | Discard pre-readiness events; forward all after first readiness next. |

## Related behavior

- [takeUntil](takeUntil.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.
- [skip](skip.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [skipWhile](skipWhile.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.skipUntil`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipUntil.ts) — implementation blob `e6984e5189ced4526588f1ef08d728f6bc11950f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/skipUntil-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-03 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
