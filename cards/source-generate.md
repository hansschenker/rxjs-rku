# Generate values from state

**Reactive Knowledge Unit** · `source.generate`

> Test a state, emit its projection and advance while the condition holds.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Generate values from state |
| **Transformation** | An initial state and transition produce a sequence of projected values. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming sequence. Supply the initial state and transition. |
| **Output** | One value for each accepted state, possibly none or indefinitely many. |
| **Control** | The condition decides admission. The transition computes the next state. |
| **Time dependency** | Synchronous by default. An optional scheduler controls iteration. |
| **Internal state** | One current state per iterator. An initial object is not cloned. |
| **Sharing** | Each connection starts its own iteration. Shared mutable inputs can still couple executions. |
| **Cancellation** | Closing stops iteration. No new transition is needed after the last requested value. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Check, project, deliver, then advance.

**Decision:** A false check ends the loop before projection.

**Completion:** Complete at the first rejected state. An omitted condition supplies no natural stopping point.

**Failure:** A thrown condition, projection or transition ends the sequence with an error. Earlier deliveries stand.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:generate` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Iteration |
| **Variant** | iterate-state |
| **Parameterization** | generate({ initialState, iterate, condition?, resultSelector?, scheduler? }). The condition defaults to always true and the projection to identity. Positional overloads are deprecated. |
| **Reviewed scope** | Options form and ordinary synchronous iteration. Scheduled iteration is tested separately. |
| **Validation status** | reviewed |

**Canonical behavior:** Start a fresh iterator with the supplied initial state. Check before emitting. Project and deliver the current state, then advance only when another step is requested.

**Qualification:** The initial object is reused by reference. A false first condition produces an empty sequence. Without a stopping condition, synchronous generation needs an early boundary such as take(n) to return control.

**Select when:** Test a state, emit its projection and advance while the condition holds.

**Exclude when:** Use range for consecutive integers. Use scan when incoming events drive state transitions.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `iterate-state` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `stop-iteration` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-01.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `condition-false` |
| **Action** | `complete-output` |
| **Knowledge** | `iteration-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Capacity | List powers of two below eight | Start at 1, continue while below 8 and double each step. | 1, 2, 4, then complete. The rejected state 8 is never emitted. |

## Related behavior

- [rxjs:range](source-range.md) — contrast. Both generate values. General iteration admits a custom transition and stopping rule.
- [rxjs:defer](source-defer.md) — contrast. Both start on demand. Iteration calculates successive values from state.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.generate`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/generate.ts) — implementation blob `0b728bebb0a3652d3cda00e2016a6c7ce207674c`.
- [src/internal/observable/defer.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts) · `2bd3db90bcd7bdcdff5e821946f5e9c602bc2718`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/generate-spec.ts).
- **Validation note:** SRC-01 covers the selected RxJS 7.8.2 traces in test/sources.test.ts. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source.

[← Catalog](README.md) · [RKU project](../README.md)
