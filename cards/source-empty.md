# Finish without sending a value

**Reactive Knowledge Unit** · `source.empty`

> Skip an optional step and let the next step start.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Finish without sending a value |
| **Transformation** | Produce only a completion signal. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No input sequence or data. An optional scheduler controls completion. |
| **Output** | Zero values and one normal completion unless a pending completion is cancelled. |
| **Control** | Subscription triggers completion directly or asks the supplied scheduler to deliver it. |
| **Time dependency** | By default completion occurs before subscription returns. A scheduler can run it immediately or defer it. |
| **Internal state** | No value history. Scheduled completion can leave one action pending. |
| **Sharing** | Every subscription has its own completion. Reusing the description shares no execution. |
| **Cancellation** | Closing before a pending action runs cancels it silently. The default completion has already happened when subscription returns. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A sequential workflow can move straight past this step without receiving a placeholder value.

**Decision:** Choose this when the absence of a result should still signal that the step is finished.

**Completion:** Finish once, immediately by default or when the scheduled action runs.

**Failure:** The source produces no failure by design. A supplied scheduler can fail during setup.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:empty` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Empty |
| **Variant** | Complete without a value |
| **Parameterization** | Import empty from rxjs. empty(scheduler?) is deprecated. Prefer EMPTY for synchronous completion or scheduled([], scheduler) for scheduled completion. |
| **Reviewed scope** | The deprecated no-argument factory returns the EMPTY constant. Synchronous completion, no scheduling, no values, no shared execution. |
| **Validation status** | reviewed |

**Canonical behavior:** Return the reusable EMPTY description. Each subscription sends only complete before subscribe returns. A sequential consumer can move to its next input in the same call. No error or next is produced.

**Qualification:** An explicit scheduler creates a separate description. Each subscription schedules one completion action. A queued action can be cancelled before it runs. A scheduler such as queueScheduler can still run it synchronously. The default has no pending work to cancel.

**Select when:** Finish an optional step immediately without delivering a value.

**Exclude when:** Use never to keep a silent subscription open, or throwError to signal failure. A missing value is different from emitting undefined.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `complete-without-values` |
| **State lifetime** | `per-subscription` |

The deprecated function `empty()` returns `EMPTY`. For scheduled completion, use `scheduled([], scheduler)` in place of `empty(scheduler)`.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-06.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/silent-sources.test.ts).

## Completion profile

With no scheduler the subscription completes synchronously, without a value. A supplied scheduler controls the completion action. Cancelling a pending action prevents completion.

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
| Panel startup | Skip an optional step and continue | Subscribe at frame 1 to concat(empty(), readings$). The sensor sends x two frames after connection and completes after four. | The sensor connects at 1, sends x at 3 and completes at 5. |

## Related behavior

- [rxjs:throwError](source-throwError.md) — contrast. Both send no next. An error ends the sequence as a failure, while empty completion can release a later input.
- [rxjs:of](source-of.md) — contrast. An empty sequence sends no value. Passing undefined to of sends one value.
- [rxjs:scheduled](source-scheduled.md) — contrast. The default empty factory completes synchronously. A scheduled empty array places completion under scheduler control.
- [rxjs:never](source-never.md) — contrast. Both send no values. Only empty completes, allowing concat to move on.
- [rxjs:EMPTY](source-constant-empty.md) — compatibility. empty() returns EMPTY, but empty(scheduler) is callable and can defer completion. EMPTY is not callable.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.empty`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) — implementation blob `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`.
- [src/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · `1805341dfb6861b5aed6a04517705eac51173ba5`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/scheduled/scheduled.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduled.ts) · `bb2e42574eb6586795460799400bf66d1a957896`
- [src/internal/scheduled/scheduleArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleArray.ts) · `ea8fa24220a7ccbb88f1790c876ce3e3d808af99`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/empty-spec.ts).
- **Validation note:** The graph has no implementation node for this function. Its legacy profile matches by name only.

[← Catalog](README.md) · [RKU project](../README.md)
