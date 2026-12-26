# Expose live chunks over scheduled durations

**Reactive Knowledge Unit** · `operator.windowTime`

> Observe live values over scheduled intervals.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Time |
| **Transformation** | Chunk construction — expose live temporal observation scopes, optionally size-bounded. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — incoming values; scheduler. |
| **Output** | (T*)* — live inner streams with scheduled/size-based lifetimes. |
| **Control** | Positive duration; optional independent creation interval, maximum size and scheduler. |
| **Time dependency** | Initial chunk before data; schedule closing and optional independent openings. Default restarts on close. |
| **Internal state** | Active connectors, seen counts and scheduled handles; no payload history. |
| **Sharing** | Live chunk-local multicast through a Subject. Independent outer subscriptions allocate independent chunks/source connections. No default replay; subscribe during the observation lifetime. |
| **Cancellation** | Outer cancel stops source and timers but does not send inner terminal notifications; retained active chunks remain silent/open. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Open chunks, forward data next to each active chunk, close at duration or maximum count; optionally reopen immediately.

**Decision:** Independent creation interval and cap determine membership; overlapping scopes need not imply concurrent business execution. Scheduler determines same-frame order.

**Completion:** Data complete completes active chunks then outer and cancels timers.

**Failure:** Data error errors active chunks then outer; no arbitrary synchronous scheduler/reentrancy guarantee.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `windowTime` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Time |
| **Variant** | chunkTime — Expose live chunks over scheduled durations |
| **Parameterization** | Positive windowTimeSpan; optional positive creation interval, optional positive integer maxWindowSize, scheduler defaults asyncScheduler. Default restart mode and independent scheduling variants; zero-time/reentrant/custom synchronous variants excluded. |
| **Reviewed scope** | Ordinary non-reentrant delivery; positive duration and creation interval, positive size cap when supplied; standard async or virtual scheduler; no default replay. |
| **Validation status** | reviewed |

**Canonical behavior:** Allocate initial Subject and expose its Observable before data connection. Schedule each chunk closing at span using scheduler; default restart-on-close opens another when duration or maximum size closes current. With independent creation interval, schedule new openings regardless of closings; overlap/gaps depend on interval/span and size cap. Data next forwards to a snapshot of active chunks and increments each count; at max size complete that chunk and cancel its timer. A chunk can be empty. Source completion completes all active chunks then outer; source error errors active chunks then outer. Outer cancellation disconnects source and cancels timers, drops internal records but does not terminally notify independently subscribed active chunks, which remain silent/open. No payload history; each chunk is live multicast. Same-frame ordering depends on scheduler queue, not a universal inclusivity rule.

**Qualification:** Allocate initial Subject and expose its Observable before data connection. Schedule each chunk closing at span using scheduler; default restart-on-close opens another when duration or maximum size closes current. With independent creation interval, schedule new openings regardless of closings; overlap/gaps depend on interval/span and size cap. Data next forwards to a snapshot of active chunks and increments each count; at max size complete that chunk and cancel its timer. A chunk can be empty. Source completion completes all active chunks then outer; source error errors active chunks then outer. Outer cancellation disconnects source and cancels timers, drops internal records but does not terminally notify independently subscribed active chunks, which remain silent/open. No payload history; each chunk is live multicast. Same-frame ordering depends on scheduler queue, not a universal inclusivity rule. Scope: Ordinary non-reentrant delivery; positive duration and creation interval, positive size cap when supplied; standard async or virtual scheduler; no default replay. Completion profile (0.14.0): Scheduled duration or count cap completes individual chunk; Data Source complete closes all active chunks and outer, cancels scheduled work.

**Select when:** Open live chunks at scheduled boundaries and complete each at duration or maximum value count. Allocate initial Subject and expose its Observable before data connection. Schedule each chunk closing at span using scheduler; default restart-on-close opens another when duration or maximum size closes current. With independent creation interval, schedule new openings regardless of closings; overlap/gaps depend on interval/span and size cap. Data next forwards to a snapshot of active chunks and increments each count; at max size complete that chunk and cancel its timer. A chunk can be empty. Source completion completes all active chunks then outer; source error errors active chunks then outer. Outer cancellation disconnects source and cancels timers, drops internal records but does not terminally notify independently subscribed active chunks, which remain silent/open. No payload history; each chunk is live multicast. Same-frame ordering depends on scheduler queue, not a universal inclusivity rule. Scope: Ordinary non-reentrant delivery; positive duration and creation interval, positive size cap when supplied; standard async or virtual scheduler; no default replay. Completion profile (0.14.0): Scheduled duration or count cap completes individual chunk; Data Source complete closes all active chunks and outer, cancels scheduled work.

**Exclude when:** Need arrays at closing, no introduced scheduling, automatic replay, or a guaranteed common ordering for simultaneous events.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `complete-active-windows-and-outer` |
| **Knowledge** | `data-ended-active-chunks-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live monitoring | expose live chunks over scheduled durations | Continuous sensor stream | Live observation scopes with timed or size-based completion; overlap/gaps according to configuration. |

## Related behavior

- [bufferTime](bufferTime.md) — corresponding Batch boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [window](window.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowCount](windowCount.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowToggle](windowToggle.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowWhen](windowWhen.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [groupBy](groupBy.md) — contrast keyed distribution and outer lifetime. Compare segment representation, opening, closing, membership and lifetimes.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.windowTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowTime.ts) — implementation blob `b54656b9c3778363a20bb3af7851673df96fd8d7`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/windowTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-12 native tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
