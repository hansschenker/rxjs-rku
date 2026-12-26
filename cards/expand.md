# Recursively expand emitted values

**Reactive Knowledge Unit** · `operator.expand`

> Recursively generate and observe further values from each admitted value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Overlap |
| **Transformation** | Recursive feedback — emit admitted root/generated values and recursively derive further inputs. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — initial values; projection producing compatible recursive inputs. |
| **Output** | T* — admitted roots and descendants. |
| **Control** | Recursive projection and optional concurrency capacity. |
| **Time dependency** | At admission emit value, then project and connect. Generated next enters the same admission policy. No introduced scheduling in scoped variant. |
| **Internal state** | Active count, recursive frontier of pending values at finite cap and outer completion flag. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Seed/input references may themselves be shared. |
| **Cancellation** | Cancellation releases active connections and abandons frontier. A projection for a just-emitted value can still run after downstream take(1) closes in 7.8.2. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Admit a root or generated value, emit it, project it into an input and recursively admit that input's values.

**Decision:** Capacity influences admission order. Empty projection ends a branch. No automatic cycle detection, deduplication or stack-safety guarantee.

**Completion:** After outer ends and active and pending recursive work drains; outer completion alone does not end recursion.

**Failure:** Unhandled source, projection or inner error fails output. Deprecated scheduler variants are outside the reviewed unscheduled scope.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `expand` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Overlap |
| **Variant** | Recursively expand emitted values |
| **Parameterization** | Required project(value,index) returning ObservableInput; optional concurrent default Infinity. Values <1 (including zero) and falsy/NaN normalize to Infinity in pinned source. Positive integer finite capacity separately tested. Deprecated optional scheduler for buffered inner admission excluded from unscheduled vector. Compatible recursive value types assumed. |
| **Reviewed scope** | Ordinary non-reentrant delivery, finite recursion traces; default unbounded and finite positive integer capacity. No deprecated scheduler. Early downstream cancellation characterization scoped to take(1); no guarantee of stack safety for deep synchronous recursion. |
| **Validation status** | reviewed |

**Canonical behavior:** Admit outer next and generated inner next through the same capacity check. At admission emit that value downstream, then invoke project(value,index) and connect resulting input. Each generated inner next becomes a new candidate for the same procedure, not merely a forwarded leaf. With finite positive integer capacity queue pending root/generated values; emit them only when admitted. Empty projected input terminates that branch after its admitted value was emitted. Normal outer completion stops new roots but waits for active recursive work and buffered candidates. Complete when outer ended, no active inner and queue empty. Errors propagate and cancellation closes owned connections, abandoning pending candidates; no automatic deduplication, cycle detection or bounded recursion guarantee. Default no scheduler. In pinned implementation a downstream take(1) can close on admitted value before project is invoked; project for that just-emitted value may still execute because mergeInternals does not recheck closed after subscriber.next. Do not assume cancellation prevents all projection effects.

**Qualification:** Admit outer next and generated inner next through the same capacity check. At admission emit that value downstream, then invoke project(value,index) and connect resulting input. Each generated inner next becomes a new candidate for the same procedure, not merely a forwarded leaf. With finite positive integer capacity queue pending root/generated values; emit them only when admitted. Empty projected input terminates that branch after its admitted value was emitted. Normal outer completion stops new roots but waits for active recursive work and buffered candidates. Complete when outer ended, no active inner and queue empty. Errors propagate and cancellation closes owned connections, abandoning pending candidates; no automatic deduplication, cycle detection or bounded recursion guarantee. Default no scheduler. In pinned implementation a downstream take(1) can close on admitted value before project is invoked; project for that just-emitted value may still execute because mergeInternals does not recheck closed after subscriber.next. Do not assume cancellation prevents all projection effects. Ordinary non-reentrant delivery, finite recursion traces; default unbounded and finite positive integer capacity. No deprecated scheduler. Early downstream cancellation characterization scoped to take(1); no guarantee of stack safety for deep synchronous recursion. Completion profile (0.12.0): A normal inner completion releases recursive admission capacity; source completion does not establish all recursion finished. Output completion requires source ended, active count zero and pending frontier empty.

**Select when:** Emit admitted root and generated values and recursively project each into another input until no recursive work remains. Admit outer next and generated inner next through the same capacity check. At admission emit that value downstream, then invoke project(value,index) and connect resulting input. Each generated inner next becomes a new candidate for the same procedure, not merely a forwarded leaf. With finite positive integer capacity queue pending root/generated values; emit them only when admitted. Empty projected input terminates that branch after its admitted value was emitted. Normal outer completion stops new roots but waits for active recursive work and buffered candidates. Complete when outer ended, no active inner and queue empty. Errors propagate and cancellation closes owned connections, abandoning pending candidates; no automatic deduplication, cycle detection or bounded recursion guarantee. Default no scheduler. In pinned implementation a downstream take(1) can close on admitted value before project is invoked; project for that just-emitted value may still execute because mergeInternals does not recheck closed after subscriber.next. Do not assume cancellation prevents all projection effects. Ordinary non-reentrant delivery, finite recursion traces; default unbounded and finite positive integer capacity. No deprecated scheduler. Early downstream cancellation characterization scoped to take(1); no guarantee of stack safety for deep synchronous recursion. Completion profile (0.12.0): A normal inner completion releases recursive admission capacity; source completion does not establish all recursion finished. Output completion requires source ended, active count zero and pending frontier empty.

**Exclude when:** Need one projection per outer input only, automatic cycle detection or deduplication, fixed depth, guaranteed breadth/depth order independent of concurrency, or a terminal aggregate.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `outer-completes-and-recursive-work-drains` |
| **Action** | `release-expansion-capacity-and-check-drain` |
| **Knowledge** | `recursive-frontier-exhausted-when-drained` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Traversal | recursively expand emitted values | Root item and lazy child lookup | Emit root and admitted descendants, recursively expand until no pending/active work; order depends on capacity and timing. |

## Related behavior

- [mergeMap](mergeMap.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [mergeScan](mergeScan.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [concatAll](concatAll.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.expand`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/expand.ts) — implementation blob `481a373de104f03c479713dab5974eb8da6d7e2d`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/expand-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-10 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-10 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
