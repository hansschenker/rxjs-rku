# Take until a signal

**Reactive Knowledge Unit** · `operator.takeUntil`

> Forward data until an independent control workflow emits a value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Termination |
| **Transformation** | Cardinality — retain original values before an externally signaled boundary. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* data values; independent control workflow C* and terminal signals. |
| **Output** | T* — data values while the connection remains open. |
| **Control** | Dynamic notifier; first next, regardless of its payload. Notifier completion alone is ignored. |
| **Time dependency** | Ordering of data and notifier events; notifier connects first. No scheduling introduced. |
| **Internal state** | No extra semantic accumulator; connection lifecycle tracks active data/control connections. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Notifier next completes downstream and closes data/control connections. Downstream closure or source termination releases both. Synchronous notifier next/error prevents source connection. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect the notifier first, then the source if still open. Forward source values until notifier next or source termination.

**Decision:** A notifier next stops delivery, not notifier completion. Synchronous stopping may occur before source execution starts.

**Completion:** On first notifier next or normal source completion.

**Failure:** Source or notifier failure fails output and releases both connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `takeUntil` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Terminate |
| **Variant** | Take until a signal |
| **Parameterization** | Required notifier (ObservableInput); payload irrelevant, next is the boundary. Completion without next is ignored. |
| **Reviewed scope** | Standard notifier input; no implicit scheduler or sharing; notifier connected first. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect notifier before data source. First notifier next completes the output and tears down both connections. Notifier completion without next does not stop data; notifier error fails output. A synchronous notifier next or error prevents the data source connection. Source completion or failure also closes notifier.

**Qualification:** One data input plus one control input; no retained semantic accumulator beyond connection state. Notifier next completes regardless of value; notifier error propagates; notifier completion alone ignored. Source may never be connected. Completion profile (0.8.0): Source completion completes output and releases an active notifier. A notifier's completion without next does not terminate the data source. Notifier next is the separate stop event.

**Select when:** Forward data until an independent control workflow emits a value. One data input plus one control input; no retained semantic accumulator beyond connection state. Notifier next completes regardless of value; notifier error propagates; notifier completion alone ignored. Source may never be connected.

**Exclude when:** Stop is determined only by value count or a predicate on source data.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `propagate-and-release-control` |
| **Knowledge** | `data-ended-not-control-trigger` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| UI lifecycle | end collection when stop is clicked | Pointer events and stop signal | Forward pointer events until first stop signal. |

## Related behavior

- [take](take.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeWhile](takeWhile.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [first](first.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [skipUntil](skipUntil.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.takeUntil`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) — implementation blob `177141d3563c061aebbb4dba5cbfca26baa43442`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/takeUntil-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
