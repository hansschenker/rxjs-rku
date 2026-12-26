# Flatten inner inputs sequentially

**Reactive Knowledge Unit** · `operator.concatAll`

> Connect every incoming inner in arrival order, one at a time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Queue |
| **Transformation** | Higher-order flattening — concatenate connected inner sequences in FIFO order. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (R*)* — incoming inner sequence descriptions (ObservableInputs in RxJS). |
| **Output** | R* — each admitted inner's values in connection order. |
| **Control** | Fixed one-active-inner policy; queue retains already-described inputs. |
| **Time dependency** | Connect first input on arrival; each normal inner completion enables next queued connection. No scheduling introduced. |
| **Internal state** | Active count/connection, outer completion flag and FIFO of inner inputs; backlog may grow without bound. |
| **Sharing** | No implicit sharing or replay; operator-owned state and connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Downstream cancellation closes active connection and discards queue; pending inputs may already exist or be externally active. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If busy, queue the arriving input. When the active inner completes, connect the next queued input.

**Decision:** Normal inner completion enables progression. Pending live inputs can lose earlier values; the queue does not retain their unobserved notifications.

**Completion:** After outer ends and current and queued connections drain; non-completing active inner can block forever.

**Failure:** Unhandled outer or active inner failure terminates and abandons pending work.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `concatAll` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Queue |
| **Variant** | Flatten inner inputs sequentially |
| **Parameterization** | No parameters. Equivalent to mergeAll(1) / mergeMap(identity, 1). Already-created inputs may be hot or eager; delayed subscription does not imply delayed producer start. Does not buffer notifications of a pending hot input. |
| **Reviewed scope** | Ordinary non-reentrant delivery; one active inner connection, FIFO admission; already-described ObservableInputs. |
| **Validation status** | reviewed |

**Canonical behavior:** Use mergeAll(1). Connect one inner at a time; retain already-described outer ObservableInputs in FIFO while busy. On normal inner completion, release capacity and connect next queued input. Forward all next values of each connected inner in subscription order. Outer completion stops arrivals but does not abandon admitted work. A never-completing inner blocks queued inputs; queue can grow without bound. Outer or active inner error terminates output and abandons the queue. Downstream cancellation closes active connections and abandons pending inputs. No scheduling or sharing introduced.

**Qualification:** Use mergeAll(1). Connect one inner at a time; retain already-described outer ObservableInputs in FIFO while busy. On normal inner completion, release capacity and connect next queued input. Forward all next values of each connected inner in subscription order. Outer completion stops arrivals but does not abandon admitted work. A never-completing inner blocks queued inputs; queue can grow without bound. Outer or active inner error terminates output and abandons the queue. Downstream cancellation closes active connections and abandons pending inputs. No scheduling or sharing introduced. Ordinary non-reentrant delivery; one active inner connection, FIFO admission; already-described ObservableInputs. Completion profile (0.10.0): Inner completion advances FIFO. Outer completion waits for all admitted work. An infinite active inner can indefinitely prevent subsequent connections.

**Select when:** Queue incoming inner inputs in arrival order and connect each only after the previous inner finishes normally. Use mergeAll(1). Connect one inner at a time; retain already-described outer ObservableInputs in FIFO while busy. On normal inner completion, release capacity and connect next queued input. Forward all next values of each connected inner in subscription order. Outer completion stops arrivals but does not abandon admitted work. A never-completing inner blocks queued inputs; queue can grow without bound. Outer or active inner error terminates output and abandons the queue. Downstream cancellation closes active connections and abandons pending inputs. No scheduling or sharing introduced. Ordinary non-reentrant delivery; one active inner connection, FIFO admission; already-described ObservableInputs. Completion profile (0.10.0): Inner completion advances FIFO. Outer completion waits for all admitted work. An infinite active inner can indefinitely prevent subsequent connections.

**Exclude when:** Need overlapping subscriptions, latest-only, ignore while busy, or deferred invocation of a user projection without an explicit deferred input.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `advance-queue-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Ordered work | flatten inner inputs sequentially | Finite sequence of already-described job Observables | One active subscription, FIFO connections, drain queue after outer completion. |

## Related behavior

- [concatMap](concatMap.md) — same connection strategy, different input form. Identity specialization consumes an already-described ObservableInput; Map form invokes project at admission.
- [mergeAll](mergeAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [switchAll](switchAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [exhaustAll](exhaustAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [combineLatestAll](combineLatestAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.concatAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) — implementation blob `05be4fc9c941d6bc31cd657ac645efab7d65a81f`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/concatAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-08 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-08 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
