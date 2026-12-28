# Finish without sending a value — constant

**Reactive Knowledge Unit** · `source.EMPTY`

> Skip an optional step and release the next step immediately.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Finish without sending a value |
| **Transformation** | Produce only a completion signal. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming data or settings. |
| **Output** | Zero values; one normal completion. |
| **Control** | Subscription directly triggers completion. |
| **Time dependency** | Completion occurs before subscription returns. No scheduler is used. |
| **Internal state** | No value history or pending work. |
| **Sharing** | Every subscriber independently receives completion. Reusing the constant does not share execution. |
| **Cancellation** | No pending work to cancel. Completion has already occurred when subscription returns. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Finish a step without a placeholder value.

**Decision:** Choose immediate completion when the lack of a value should release later work.

**Completion:** Complete synchronously exactly once for each subscription.

**Failure:** No intrinsic error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source constant** | `rxjs:EMPTY` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.EmptyConstant |
| **Variant** | Complete without a value (constant) |
| **Parameterization** | Import EMPTY from rxjs and use it directly, without parentheses. No parameters or scheduler. Use scheduled([], scheduler) for scheduler-controlled completion. |
| **Reviewed scope** | The non-deprecated Observable<never> constant, direct subscription, synchronous zero-value completion and independent subscriber lifetimes. |
| **Validation status** | reviewed |

**Canonical behavior:** EMPTY is an Observable constant. Every subscription immediately sends complete without next or error. A sequential follower can connect in that same call.

**Qualification:** empty() returns this very instance, but empty(scheduler) has a distinct parameterization. Neither constant reuse nor matching default notifications introduces shared execution. The constant has no pending action to cancel.

**Select when:** Use the reusable completion-only description without calling a factory.

**Exclude when:** Use NEVER for silent open lifetime, throwError for failure, or scheduled([], scheduler) for scheduled completion.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `complete-without-values` |
| **State lifetime** | `per-subscription` |

Use `EMPTY` directly, without parentheses. `empty()` returns this exact Observable instance, not an alias of the constant declaration. A scheduler-controlled completion requires `scheduled([], scheduler)`.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-07.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/compatibility-sources.test.ts).

## Completion profile

Each subscription completes synchronously without a value. Reusing the same description does not share a producer or subscription.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `immediate-on-subscription` |
| **Action** | `complete-output` |
| **Knowledge** | `empty-sequence` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Panel startup | Skip a disabled sensor and move on | Subscribe to concat(EMPTY, readings$) at frame 1. readings$ emits x after two frames and completes after four. | readings$ connects at 1; x at 3; complete at 5. |
| Optional value | Supply fallback when there was no value | EMPTY.pipe(defaultIfEmpty("fallback")) | One fallback value then synchronous completion. |

## Related behavior

- [rxjs:empty](source-empty.md) — compatibility. empty() returns EMPTY, but empty(scheduler) is callable and can defer completion. EMPTY is not callable.
- [rxjs:NEVER](source-constant-never.md) — contrast. Both produce zero values; only EMPTY sends complete.
- [rxjs:of](source-of.md) — contrast. EMPTY sends no value. of(undefined) sends one value before completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.EMPTY`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) — implementation blob `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`.
- [src/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · `1805341dfb6861b5aed6a04517705eac51173ba5`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/empty-spec.ts).
- **Validation note:** No imported graph node or fingerprint for EMPTY. Upstream empty specs establish empty() identity and completion; local tests subscribe directly to EMPTY and check composition, lifetime and identity.

[← Catalog](README.md) · [RKU project](../README.md)
