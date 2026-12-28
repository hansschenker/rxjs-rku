# Choose one branch on connection

**Reactive Knowledge Unit** · `source.iif`

> Read a condition once on each connection and follow only the chosen input.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Choose one branch on connection |
| **Transformation** | Choose one of two descriptions for the lifetime of a connection. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A synchronous condition and the two possible inputs. |
| **Output** | Only values and terminal messages from the selected branch. |
| **Control** | Evaluate once on connection. Later flag changes cannot replace the branch. |
| **Time dependency** | Selection runs synchronously on connection. Delivery follows the selected input with no extra scheduling. |
| **Internal state** | The condition is never polled. No flag history or value buffer is kept. |
| **Sharing** | Each consumer makes a new choice. The selected input may itself be shared. No replay is added. |
| **Cancellation** | Close the selected connection. Work started while evaluating arguments may still run, including work for an unselected branch. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A new connection sees the current flag. Existing consumers remain on their original branches. Wrap fallible or eager setup in a deferred factory for each branch.

**Decision:** Choose this when one decision applies for the entire connection.

**Completion:** Forward completion from the chosen input. An explicitly empty branch completes without a value.

**Failure:** A failing condition errors before either connection starts. An error from the selected input propagates without trying the other branch.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:iif` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.ConditionalInput |
| **Variant** | choose-input-on-subscription |
| **Parameterization** | iif(condition, trueResult, falseResult) requires a synchronous zero-argument Boolean function and two ObservableInput arguments. Supply EMPTY explicitly for a branch with no values. |
| **Reviewed scope** | Selection is deferred. JavaScript evaluates both argument expressions before the call. Use defer around each factory when constructing a branch would itself start work. |
| **Validation status** | reviewed |

**Canonical behavior:** On subscription, evaluate the condition once. Select the true or false input and adapt only that input. Forward its values and termination. Later flag changes do not switch the active branch. A fresh subscription checks again.

**Qualification:** No scheduler or sharing is added. A condition throw starts neither branch. An invalid selected input errors during subscription. A selected error never starts the other branch. An omitted false input outside the TypeScript contract is not an implicit empty branch. Closing detaches only the chosen input and cannot undo work already started.

**Select when:** Read a condition once on each connection and follow only the chosen input.

**Exclude when:** Use defer for a general factory. To switch an existing connection as conditions change, use a sequence of decisions with switchMap.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `choose-input-on-subscription` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `release-selected-input` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-03.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/iif.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `adapted-input` |
| **Condition** | `selected-input-ends` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Dashboard | Choose stored or live readings when opening a panel | Open A while offline. Change to online. Open B. | A keeps the archive. B follows live readings. Closing A releases only its own connection. |

## Related behavior

- [rxjs:defer](source-defer.md) — contrast. Both defer selection. A general factory can compute a new input, while a condition selects one of two supplied inputs.
- [rxjs:from](source-from.md) — contrast. After selection the chosen input follows the ordinary conversion rules.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.iif`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/iif.ts) — implementation blob `d9ea9f1a1ed245cd1d7dea54863dac7a20818dff`.
- [src/internal/observable/defer.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts) · `2bd3db90bcd7bdcdff5e821946f5e9c602bc2718`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/if-spec.ts).
- **Validation note:** SRC-03 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source.

[← Catalog](README.md) · [RKU project](../README.md)
