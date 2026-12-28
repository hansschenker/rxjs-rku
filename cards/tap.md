# Observe without replacing

**Reactive Knowledge Unit** · `operator.tap`

> Observe data and lifecycle events while forwarding normal values unchanged.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Observation — Values and lifecycle |
| **Transformation** | None — forward original values unchanged when hooks succeed; effects occur separately. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values, terminal notifications and connection lifecycle events. |
| **Output** | T* — original values when configured hooks succeed; observation effects occur separately. |
| **Control** | Optional notification and lifecycle hooks. |
| **Time dependency** | Connection, next, failure, normal completion and teardown. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | For configured hooks, a flag distinguishes early teardown from local normal completion/failure. The no-hook identity variant needs no such state. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Early local teardown invokes the configured unsubscribe hook and then the finalize hook, subject to hook success. Normal terminal notifications do not invoke the unsubscribe hook. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Run configured hooks at their associated events; on next, run the hook before forwarding the original value. On early teardown, run the unsubscribe hook before the finalization hook. No valid hook gives identity.

**Decision:** Forward normal values after the hook returns; do not await asynchronous hook returns.

**Completion:** Forward normal completion if its hook succeeds, then finalize the connection.

**Failure:** Hook exceptions can replace a notification with failure. A failing connection hook may prevent installation of teardown hooks; a failing unsubscribe hook may prevent the following finalize hook.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `tap` |
| **Version** | 7.8.2 |
| **Semantic family** | OBS |
| **Strategy** | OBS.Values |
| **Variant** | Observe notifications and connection lifecycle |
| **Parameterization** | Optional next function or Partial<TapObserver<T>> with next, error, complete, subscribe, unsubscribe, finalize. Separate positional next/error/complete callbacks are deprecated, not tap itself. |
| **Reviewed scope** | Non-null next handler or observer; lifecycle behavior qualified by configured hooks and successful hook execution; no-handler identity variant noted separately. |
| **Validation status** | reviewed |

**Canonical behavior:** Invoke configured subscribe hook before connecting; next/error/complete hooks run before the corresponding downstream notification. Normal next forwards the original value when its hook succeeds. On local early teardown, unsubscribe runs before finalize; normal complete/error invokes finalize but not unsubscribe. No valid observer/handler gives identity.

**Qualification:** The internal isUnsub flag distinguishes terminal notifications at this operator from early teardown. No-handler tap is identity and has no such state. User hooks may mutate or throw; notification-path exceptions may replace the outgoing error. A subscribe hook can throw before hooks are installed; a throwing unsubscribe hook can prevent the following finalize hook. No waiting for async hook returns or implicit sharing. Completion profile (0.8.0): Run the configured complete hook, if present, before forwarding completion. A throwing hook can turn completion into error. The finalize hook concerns teardown, not exclusively completion.

**Select when:** Use when the required observation is a configured notification/lifecycle hook and normal output remains the original value.

**Exclude when:** Do not use as a projection or as an async flattening strategy. For cleanup alone prefer finalize; do not assume mutation-free or error-free hooks.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `observe-and-propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Diagnostics | Log every order without changing it | Order actions | Log each order in a next hook and forward the same value/reference |

## Related behavior

- [map](map.md) — contrast or alternative within related behavior. Both normally emit for every next; tap ignores the return value of its next hook.
- [finalize](finalize.md) — contrast or alternative within related behavior. Both can observe teardown; tap additionally provides notification/opening/early-unsubscribe hooks.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.tap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts) — implementation blob `bc6243e9ef5d3879d2a7eef7665545df6d7a9a1e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/tap-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. The [OP-01 rerun](https://github.com/hansschenker/rxjs-rag/actions/runs/48932642123) passed. Imported fingerprint exists but has empty coordinates/actions; not treated as behavioral verification.

[← Catalog](README.md) · [RKU project](../README.md)
