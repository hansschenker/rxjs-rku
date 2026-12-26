# Flatten only the latest inner input

**Reactive Knowledge Unit** · `operator.switchAll`

> Keep only the most recently connected inner.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Supersession |
| **Transformation** | Higher-order flattening — forward values only from current active inner. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | (R*)* — incoming inner sequence descriptions (ObservableInputs in RxJS). |
| **Output** | R* — values of the current inner while connected. |
| **Control** | Fixed latest-only connection policy; no project function. |
| **Time dependency** | New outer arrival closes previous active inner then connects new input. No scheduling introduced. |
| **Internal state** | Current inner reference and outer completion flag. |
| **Sharing** | No implicit sharing or replay; operator-owned state and connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Supersession closes prior inner subscription; downstream cancellation closes outer and active inner. No guarantee of external physical abort. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On each outer next, disconnect the current inner, connect the new input, and forward its values.

**Decision:** Replacement happens on arrival, not when the old inner finishes. Old work may continue outside the closed connection.

**Completion:** After outer completion and last active inner completion, or immediately on outer completion if idle.

**Failure:** Unhandled outer or active inner failure terminates output; earlier superseded connections no longer deliver.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `switchAll` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Latest |
| **Variant** | Flatten only the latest inner input |
| **Parameterization** | No parameters. Implementation switchMap(identity). Inner inputs may be hot or eager; supersession is subscription cancellation, not guaranteed physical abort. |
| **Reviewed scope** | Ordinary non-reentrant delivery of already-described ObservableInputs; no implicit sharing. Physical cancellation depends on producer teardown. |
| **Validation status** | reviewed |

**Canonical behavior:** On each outer next, unsubscribe the previous active inner before converting/connecting the new ObservableInput. Forward inner next notifications. Normal active inner completion clears the active reference; outer completion waits for the last active inner if any. Unhandled outer or active inner failure ends output; downstream cancellation closes outer and active inner. Replaced inner values no longer flow, but actual external work may continue unless teardown stops it. No queue, scheduling or implicit sharing.

**Qualification:** On each outer next, unsubscribe the previous active inner before converting/connecting the new ObservableInput. Forward inner next notifications. Normal active inner completion clears the active reference; outer completion waits for the last active inner if any. Unhandled outer or active inner failure ends output; downstream cancellation closes outer and active inner. Replaced inner values no longer flow, but actual external work may continue unless teardown stops it. No queue, scheduling or implicit sharing. Ordinary non-reentrant delivery of already-described ObservableInputs; no implicit sharing. Physical cancellation depends on producer teardown. Completion profile (0.10.0): Inner normal completion clears the active reference. Outer normal completion waits for remaining active inner. Supersession unsubscribes, and is not evidence of successful prior completion.

**Select when:** On a new inner input, unsubscribe the previous active inner and forward only values from the latest connected inner. On each outer next, unsubscribe the previous active inner before converting/connecting the new ObservableInput. Forward inner next notifications. Normal active inner completion clears the active reference; outer completion waits for the last active inner if any. Unhandled outer or active inner failure ends output; downstream cancellation closes outer and active inner. Replaced inner values no longer flow, but actual external work may continue unless teardown stops it. No queue, scheduling or implicit sharing. Ordinary non-reentrant delivery of already-described ObservableInputs; no implicit sharing. Physical cancellation depends on producer teardown. Completion profile (0.10.0): Inner normal completion clears the active reference. Outer normal completion waits for remaining active inner. Supersession unsubscribes, and is not evidence of successful prior completion.

**Exclude when:** Need all admitted work to finish, queued execution, ignore while busy, or reliable cancellation of external effects without teardown support.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `clear-active-inner-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live selection | flatten only the latest inner input | Already-described streams for selected items | Only current selected stream forwards values; previous connection is closed on replacement. |

## Related behavior

- [switchMap](switchMap.md) — same connection strategy, different input form. Identity specialization consumes an already-described ObservableInput; Map form invokes project at admission.
- [mergeAll](mergeAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [concatAll](concatAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [exhaustAll](exhaustAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.
- [combineLatestAll](combineLatestAll.md) — contrast activation, admission or readiness. Distinguish inner connection timing, pending-input disposition, readiness and completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.switchAll`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchAll.ts) — implementation blob `69e9cbb3a732aa2b730b9ba5bd54f2894c29c3ea`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/switchAll-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-08 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-08 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
