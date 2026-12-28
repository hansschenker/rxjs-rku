# Stay open without sending a value

**Reactive Knowledge Unit** · `source.never`

> Keep a branch silent until its owner closes the connection.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Stay open without sending a value |
| **Transformation** | Establish a connection without producing any notifications. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No input sequence, data or timing settings. |
| **Output** | Zero values, no completion and no error. |
| **Control** | Subscription opens the connection. Only an outside action can end this subscription. |
| **Time dependency** | Waiting longer changes nothing. No timer or scheduled work is needed. |
| **Internal state** | No payload, counter or pending action. The subscription remains open. |
| **Sharing** | Each consumer has an independent subscription. There is no shared producer or replay. |
| **Cancellation** | Closing releases the subscription silently. Other consumers remain connected. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A sequential workflow waits at this step indefinitely. Closing the workflow discards the steps still waiting to start.

**Decision:** Choose this when a branch must stay silent and open. Use an empty step instead if a later step must start.

**Completion:** There is no natural completion. Cancellation sends no completion signal.

**Failure:** The source produces no error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:never` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Never |
| **Variant** | Stay open without a value |
| **Parameterization** | Import never from rxjs. never() has no parameters and is deprecated. Prefer the NEVER constant. |
| **Reviewed scope** | The deprecated no-argument factory returns the NEVER constant. No notifications, timer, resource, sharing or scheduling are introduced. |
| **Validation status** | reviewed |

**Canonical behavior:** Return the reusable NEVER description. Subscribing creates an open connection. No value, completion or error is produced. Unsubscribing releases only that subscription without sending a terminal notification.

**Qualification:** The same returned object does not couple subscription lifetimes. There is no intrinsic timeout. A downstream stop rule can complete its own output and detach this input. A sequential follower never connects while this step remains active.

**Select when:** Keep the connection open and silent until its owner closes it.

**Exclude when:** Use empty for a silent step that must finish. Use a timer for a finite wait.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `stay-open-silently` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `close-silent-subscription` |

The deprecated function `never()` returns `NEVER`. Each subscription stays open independently until cancelled.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-06.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/silent-sources.test.ts).

## Completion profile

The source sends no values, completion or error. Unsubscribing closes the connection silently.

| Dimension | Description |
| --- | --- |
| **Origin** | `notApplicable` |
| **Condition** | `notApplicable` |
| **Action** | `notApplicable` |
| **Knowledge** | `notApplicable` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Panel startup | Hold the next sensor until the panel closes | Subscribe at frame 1 to concat(never(), readings$) and close the panel at 7. | No sensor subscription, values or terminal notifications. Closing at 7 releases the wait. |

## Related behavior

- [rxjs:empty](source-empty.md) — contrast. Both send no values. Only empty completes, allowing concat to move on.
- [rxjs:throwError](source-throwError.md) — contrast. The silent connection remains open. The error source ends immediately.
- [rxjs:interval](source-interval.md) — contrast. Neither completes naturally. Only interval schedules ticks and sends values.
- [rxjs:NEVER](source-constant-never.md) — compatibility. never() returns NEVER. The same Observable is obtained through two different public declarations.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.never`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/never.ts) — implementation blob `cfbec7de944697e9a55b715f600ae22f529ff9eb`.
- [src/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · `1805341dfb6861b5aed6a04517705eac51173ba5`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/util/noop.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/noop.ts) · `fc857f20898b2321b24baad121168cc0f110f47e`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/never-spec.ts). The upstream spec exercises only the `NEVER` constant. The local tests verify the `never()` factory in RxJS 7.8.2.
- **Validation note:** The graph has no implementation node for this function. There is no legacy profile. The upstream spec covers NEVER only. The local suite exercises the function and verifies its return identity.

[← Catalog](README.md) · [RKU project](../README.md)
