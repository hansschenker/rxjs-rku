# Stay open without sending a value — constant

**Reactive Knowledge Unit** · `source.NEVER`

> Keep an inactive branch open and silent until outside lifetime control closes it.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Stay open without sending a value |
| **Transformation** | Establish a connection without producing notifications. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming data or settings. |
| **Output** | Zero values, no completion and no error. |
| **Control** | Subscription establishes an open connection; only outside lifetime control ends it. |
| **Time dependency** | No timer or scheduled work. Waiting longer changes nothing. |
| **Internal state** | No payload, counter or pending action. The subscription remains open. |
| **Sharing** | Every subscriber has an independent subscription. Reusing the constant adds no producer sharing or replay. |
| **Cancellation** | Close only this subscription silently; other subscribers stay connected. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A sequential workflow cannot advance past this step while it stays open.

**Decision:** Choose open silence when the inactive branch must remain attached; choose completion-only silence to advance.

**Completion:** No natural completion. External cancellation does not send a terminal signal.

**Failure:** No intrinsic error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source constant** | `rxjs:NEVER` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.NeverConstant |
| **Variant** | Stay open without a value (constant) |
| **Parameterization** | Import NEVER from rxjs and use it directly, without parentheses. No parameters, scheduler or duration. |
| **Reviewed scope** | The non-deprecated Observable<never> constant, no notifications and independently closable subscriptions. |
| **Validation status** | reviewed |

**Canonical behavior:** NEVER is an Observable constant that produces no next, error or complete. Each subscription stays open until externally closed, without timers or work to cancel.

**Qualification:** never() returns this same instance; the two declarations are not exact function aliases. No intrinsic timeout or resource. External lifetime control can unsubscribe this source and complete its own output. A sequential follower waits while this subscription is open.

**Select when:** Use the reusable silent open description without calling a factory.

**Exclude when:** Use EMPTY to finish without a value or a timed source for a finite delay.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `stay-open-silently` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `close-silent-subscription` |

Use `NEVER` directly, without parentheses. `never()` returns this exact Observable instance. There is no timer or work shared by subscribers.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-07.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/compatibility-sources.test.ts).

## Completion profile

No value, completion or error is delivered. External cancellation releases the subscription silently.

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
| Panel startup | Hold the next step until cancellation | Subscribe to concat(NEVER, readings$) at frame 1; cancel at 7. | No next or terminal notifications and no sensor subscription. |
| Panel lifetime | Finish only on a stop signal | NEVER.pipe(takeUntil(stop$)) with stop$ next at frame 4. | The output completes at 4; NEVER is detached silently. |

## Related behavior

- [rxjs:never](source-never.md) — compatibility. never() returns NEVER. The same Observable is obtained through two different public declarations.
- [rxjs:EMPTY](source-constant-empty.md) — contrast. Both produce zero values; only EMPTY sends complete.
- [rxjs:throwError](source-throwError.md) — contrast. NEVER remains open without an error; throwError terminates with an error.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.NEVER`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/never.ts) — implementation blob `cfbec7de944697e9a55b715f600ae22f529ff9eb`.
- [src/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · `1805341dfb6861b5aed6a04517705eac51173ba5`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/util/noop.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/noop.ts) · `fc857f20898b2321b24baad121168cc0f110f47e`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/never-spec.ts).
- **Validation note:** No imported graph node or fingerprint for NEVER. The upstream spec directly exercises the constant. Local tests cover cancellation, control, sharing and composition.

[← Catalog](README.md) · [RKU project](../README.md)
