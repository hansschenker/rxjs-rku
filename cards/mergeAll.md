# Flatten inner inputs with overlap

**Reactive Knowledge Unit** · `operator.mergeAll`

> Connect incoming inner inputs with permitted overlap.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Overlap |
| **Transformation** | Higher-order flattening — forward values from all admitted inner inputs. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (R*)* — incoming inner sequence descriptions (ObservableInputs in RxJS). |
| **Output** | R* — interleaved values of connected inner inputs. |
| **Control** | Optional concurrency cap; default unlimited. Finite positive integer capacity queues excess inner inputs. |
| **Time dependency** | On each outer arrival, connect if capacity permits; inner completion releases capacity. No scheduling introduced. |
| **Internal state** | Active count, outer completion flag, FIFO of pending inner inputs at finite cap; unbounded backlog possible. |
| **Sharing** | No implicit sharing or replay; operator-owned state and connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation closes outer and active connections and abandons pending inputs. Physical abort depends on their teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Admit and connect each arriving input when capacity is available; forward its next values. At finite cap, retain waiting inner inputs in arrival order.

**Decision:** Admission depends on active count, not the payload. Delayed connection does not imply delayed producer start; hot values before admission are not captured.

**Completion:** After outer completion and all active/queued work drains.

**Failure:** Unhandled outer or admitted inner failure terminates output and abandons pending inputs.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mergeAll` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Overlap |
| **Variant** | Flatten inner inputs with overlap |
| **Parameterization** | Optional concurrent count, default Infinity; scoped default vector, finite positive integer variant qualified. The input is ObservableInput; no user project. Implementation mergeMap(identity, concurrent). Values from hot inputs before admission are not buffered by this operator; a Promise may already be executing. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default unbounded concurrency; finite positive integer capacity tested separately. Already-described ObservableInputs; no guarantees of physical abort or deferred external production. |
| **Validation status** | reviewed |

**Canonical behavior:** Accept each outer ObservableInput and connect immediately when active count is below the concurrency cap. Forward every admitted inner next without a global readiness barrier. At a finite positive integer cap, store excess inner inputs in a FIFO; release capacity only after normal inner completion and start pending work. Default cap Infinity admits all arrivals without capacity-induced queuing. Outer completion stops arrivals but waits for active and queued work. Outer or active inner error fails output and tears down connections; explicit downstream cancellation abandons pending inputs. No scheduling or sharing introduced.

**Qualification:** Accept each outer ObservableInput and connect immediately when active count is below the concurrency cap. Forward every admitted inner next without a global readiness barrier. At a finite positive integer cap, store excess inner inputs in a FIFO; release capacity only after normal inner completion and start pending work. Default cap Infinity admits all arrivals without capacity-induced queuing. Outer completion stops arrivals but waits for active and queued work. Outer or active inner error fails output and tears down connections; explicit downstream cancellation abandons pending inputs. No scheduling or sharing introduced. Ordinary non-reentrant delivery; default unbounded concurrency; finite positive integer capacity tested separately. Already-described ObservableInputs; no guarantees of physical abort or deferred external production. Completion profile (0.10.0): Normal inner completion releases capacity (finite cap may start FIFO inputs). Outer completion stops new inputs but does not close admitted work; output completes once all admitted work drains.

**Select when:** Connect incoming inner inputs as they arrive, allowing overlapping subscriptions, and forward their values. Accept each outer ObservableInput and connect immediately when active count is below the concurrency cap. Forward every admitted inner next without a global readiness barrier. At a finite positive integer cap, store excess inner inputs in a FIFO; release capacity only after normal inner completion and start pending work. Default cap Infinity admits all arrivals without capacity-induced queuing. Outer completion stops arrivals but waits for active and queued work. Outer or active inner error fails output and tears down connections; explicit downstream cancellation abandons pending inputs. No scheduling or sharing introduced. Ordinary non-reentrant delivery; default unbounded concurrency; finite positive integer capacity tested separately. Already-described ObservableInputs; no guarantees of physical abort or deferred external production. Completion profile (0.10.0): Normal inner completion releases capacity (finite cap may start FIFO inputs). Outer completion stops new inputs but does not close admitted work; output completes once all admitted work drains.

**Exclude when:** Need only latest, strict serialized connections without choosing cap=1, ignore busy arrivals or combined latest tuples. Need deferred domain projection: use Map form or explicit defer.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `release-capacity-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Independent work | flatten inner inputs with overlap | Sequence of already-described request Observables | Interleaved values from overlapping connections; complete after outer ends and admitted work drains. |

## Related behavior

- [mergeMap](mergeMap.md) — same connection strategy, different input form. Identity specialization consumes an already-described ObservableInput; Map form invokes project at admission.
- [switchAll](switchAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [concatAll](concatAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [exhaustAll](exhaustAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [combineLatestAll](combineLatestAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.mergeAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) — implementation blob `51f28fddf7b874502a638f0dcb0f5cf293628ba4`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-08 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-08 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
