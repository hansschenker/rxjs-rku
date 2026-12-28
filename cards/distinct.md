# Suppress previously seen keys

**Reactive Knowledge Unit** · `operator.distinct`

> Forward the first occurrence of each key within the current history epoch.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Deduplication |
| **Transformation** | Cardinality — retain only the first value for each key in the current history epoch. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals; optional flush control workflow. |
| **Output** | T* — original values with previously unseen keys. |
| **Control** | Optional key selector T → K (identity default); optional flush next resets history. Set membership (SameValueZero). |
| **Time dependency** | Source next checks membership; optional flush next clears history. Source connects first. No scheduling introduced. |
| **Internal state** | Set<K> of seen keys per connection; potentially unbounded number of keys without reset. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream closure or source termination releases upstream and active flush connection; no final emission. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Derive key, check membership, add unseen key before forwarding the original value. Suppress previously seen keys. Flush next clears the set, not flush completion.

**Decision:** Membership is historical within the current epoch; a later repetition remains suppressed even after different intervening values. SameValueZero treats NaN as equal to itself and objects by identity.

**Completion:** Normal source completion; flush completion alone neither completes output nor resets history.

**Failure:** Source, selector or active flush error propagates. Source connects before flush; synchronous source termination does not guarantee flush subscription side effects are avoided.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `distinct` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Deduplicate |
| **Variant** | Suppress previously seen keys |
| **Parameterization** | Optional key selector (identity by default); optional flushes ObservableInput. Set uses SameValueZero equality (NaN equals NaN, object identity; signed zeros equal). No comparator parameter. |
| **Reviewed scope** | Default identity key and no flush in vector; optional key selector and flush variants qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** For each source value derive its key, check membership in the remembered set, and add and forward only a new key. Optional flush notifier next clears the set; notifier completion alone does not clear or terminate. Source connects before flush notifier; errors from active inputs or selector fail output.

**Qualification:** No-flush vector. Potentially unbounded number of distinct keys per connection. Optional flush introduces source/control events and resets history on next, not completion; source subscribes first, so synchronous source emissions may precede the flush subscription. Implementation may attempt flush subscription even after synchronous source termination with a closed child. Set membership is SameValueZero, not ===. Add key before forwarding. User selector may fail. No scheduler/sharing introduced. Completion profile (0.8.0): Forward source completion without a final value. Vector is the no-flush profile. If optional flush control is supplied, its completion without next neither clears keys nor completes the output.

**Select when:** Forward the first occurrence of each key within the current history epoch. No-flush vector. Potentially unbounded number of distinct keys per connection. Optional flush introduces source/control events and resets history on next, not completion; source subscribes first, so synchronous source emissions may precede the flush subscription. Implementation may attempt flush subscription even after synchronous source termination with a closed child. Set membership is SameValueZero, not ===. Add key before forwarding. User selector may fail. No scheduler/sharing introduced.

**Exclude when:** Only adjacent emitted keys should be compared, or equality across two ordered sequences is needed.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | ignore all previously encountered identifiers | Product identifiers | Emit each identifier once per history epoch. |

## Related behavior

- [distinctUntilChanged](distinctUntilChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [distinctUntilKeyChanged](distinctUntilKeyChanged.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.
- [filter](filter.md) — related memory, selection or comparison strategy. Uses selection or comparison of incoming values; distinguish the retained reference, comparison and output policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.distinct`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) — implementation blob `70ed2c235a5ba293d00a0c568d00dc411e9e3c3e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/distinct-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
