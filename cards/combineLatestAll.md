# Collect inner inputs then combine their latest values

**Reactive Knowledge Unit** · `operator.combineLatestAll`

> Finalize the input group, then coordinate latest values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Collection |
| **Transformation** | Higher-order combination — emit latest-value snapshots from a finalized group of inputs. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (R*)* — outer sequence of inner descriptions (ObservableInputs in RxJS). |
| **Output** | R[]* — latest values in outer arrival order; optional projection can change result type. |
| **Control** | Outer completion barrier, all-inners readiness and optional result projection. |
| **Time dependency** | Collect descriptions without inner connection until outer completes; then connect in collection order. Emit on any inner next once all have supplied a value. No scheduling introduced. |
| **Internal state** | Collected input references, latest value slots, first-value flags/counter, active count; collection may grow without bound before completion. |
| **Sharing** | No implicit sharing or replay; operator-owned state and connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Cancellation before barrier abandons collection; after activation closes connected inputs. Does not stop unrelated eager work. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Collect outer inputs. On normal outer completion connect them; update latest slots and emit a snapshot whenever any inner emits after readiness.

**Decision:** Outer completion establishes the final input set. All inner first values establish readiness. An empty inner prevents readiness; in the reviewed implementation this does not force immediate output completion.

**Completion:** After all activated inputs complete; zero collected inputs completes without next. A non-completing outer never activates the group; an empty plus never inner group remains open.

**Failure:** Outer error before barrier prevents connection. Inner or projection error fails output and tears down owned connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `combineLatestAll` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Collect |
| **Variant** | Collect inner inputs then combine their latest values |
| **Parameterization** | Optional result projection (...latestValues) invoked after readiness; default array of original value references in outer arrival order. Implementation joinAllInternals(combineLatest, project) via toArray and mergeMap. ObservableInput can be eager/hot; no pre-barrier value capture or replay. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite outer for activation, no explicit scheduler. Latest-value coordination after outer completion, not forkJoin and not dynamically expanding latest combinations. Empty-inner completion behavior is pinned 7.8.2. |
| **Validation status** | reviewed |


**Exact historical API aliases:**
- [`combineAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineAll.ts) — same function reference as `combineLatestAll` in RxJS 7.8.2; canonical RKU `operator.combineLatestAll`. Deprecated API binding, not a second semantic behavior.

**Canonical behavior:** Collect outer ObservableInputs in arrival order using toArray; no inner subscription is created during collection. Normal outer completion activates a combineLatest of the collected array; subscribe to inputs in order, not atomically. Each inner next updates its slot. No output until every inner has emitted at least once; after readiness, any inner next emits a fresh ordered latest-value array (or supplied projection). A completed nonempty inner retains its latest value for subsequent combinations. Zero collected inputs completes without next. An empty inner makes readiness impossible; pinned RxJS 7.8.2 still waits for all inner completions, so an empty plus never pair remains silent and open. Errors propagate and tear down owned connections; outer error before the barrier prevents inner connection; downstream cancellation abandons collection or cancels active connections. A never-completing outer never activates the group and can retain unbounded inputs. No scheduling or implicit sharing introduced.

**Qualification:** Collect outer ObservableInputs in arrival order using toArray; no inner subscription is created during collection. Normal outer completion activates a combineLatest of the collected array; subscribe to inputs in order, not atomically. Each inner next updates its slot. No output until every inner has emitted at least once; after readiness, any inner next emits a fresh ordered latest-value array (or supplied projection). A completed nonempty inner retains its latest value for subsequent combinations. Zero collected inputs completes without next. An empty inner makes readiness impossible; pinned RxJS 7.8.2 still waits for all inner completions, so an empty plus never pair remains silent and open. Errors propagate and tear down owned connections; outer error before the barrier prevents inner connection; downstream cancellation abandons collection or cancels active connections. A never-completing outer never activates the group and can retain unbounded inputs. No scheduling or implicit sharing introduced. Ordinary non-reentrant delivery; finite outer for activation, no explicit scheduler. Latest-value coordination after outer completion, not forkJoin and not dynamically expanding latest combinations. Empty-inner completion behavior is pinned 7.8.2. Completion profile (0.10.0): Outer completion freezes the collected input set and activates latest coordination. Inner completion retains last value when present and decrements active count; output completes when all connected inputs complete. Empty input prevents readiness but 7.8.2 does not short-circuit completion; EMPTY + NEVER remains pending.

**Select when:** Collect all incoming inner inputs until outer completion, then connect them and emit the latest combination whenever an inner emits after all are ready. Collect outer ObservableInputs in arrival order using toArray; no inner subscription is created during collection. Normal outer completion activates a combineLatest of the collected array; subscribe to inputs in order, not atomically. Each inner next updates its slot. No output until every inner has emitted at least once; after readiness, any inner next emits a fresh ordered latest-value array (or supplied projection). A completed nonempty inner retains its latest value for subsequent combinations. Zero collected inputs completes without next. An empty inner makes readiness impossible; pinned RxJS 7.8.2 still waits for all inner completions, so an empty plus never pair remains silent and open. Errors propagate and tear down owned connections; outer error before the barrier prevents inner connection; downstream cancellation abandons collection or cancels active connections. A never-completing outer never activates the group and can retain unbounded inputs. No scheduling or implicit sharing introduced. Ordinary non-reentrant delivery; finite outer for activation, no explicit scheduler. Latest-value coordination after outer completion, not forkJoin and not dynamically expanding latest combinations. Empty-inner completion behavior is pinned 7.8.2. Completion profile (0.10.0): Outer completion freezes the collected input set and activates latest coordination. Inner completion retains last value when present and decrements active count; output completes when all connected inputs complete. Empty input prevents readiness but 7.8.2 does not short-circuit completion; EMPTY + NEVER remains pending.

**Exclude when:** Need inner activation before outer completion, per-inner values without readiness, dynamically changing input set, or early completion when any input is empty.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `outer-completes-then-all-inners-complete` |
| **Action** | `connect-collected-inputs-and-check-all-complete` |
| **Knowledge** | `inner-set-final-or-all-inners-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Dynamic form initialization | collect inner inputs then combine their latest values | Finite sequence of field-value streams | Connect the final field set after collection; emit latest snapshot once all fields have supplied values. |

## Related behavior

- [mergeAll](mergeAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [concatAll](concatAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [switchAll](switchAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [exhaustAll](exhaustAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [toArray](toArray.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.combineLatestAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts) — implementation blob `434f6216df63af51372e8cb1eed02a6ef34eae48`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/combineLatestAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-08 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-08 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
