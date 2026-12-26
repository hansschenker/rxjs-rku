# Distribute values into keyed live groups

**Reactive Knowledge Unit** · `operator.groupBy`

> Observe values in separate live streams by active key.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Key |
| **Transformation** | Dynamic distribution — create one group descriptor per active key and route matching values to that group. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — domain values and key selector; optional group-local duration Control Source. |
| **Output** | (T*)* — keyed group descriptions, with optional element transformation. |
| **Control** | Key selector, optional element selector, duration and connector; default live Subject per key. |
| **Time dependency** | New key emits group descriptor before delivering creating value. Matching next routes to that group. Optional duration next or complete closes the group. |
| **Internal state** | Map of keyed connectors, group subscription count and outer teardown state; distinct key count may grow. |
| **Sharing** | Group-local live multicast via default Subject. Independent outer subscriptions create independent groups; no default replay. Custom connector may change delivery. |
| **Cancellation** | Outer cancellation can leave source connected if active group subscribers remain; after outer close, last group lease release permits teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Lookup key; allocate group when absent; expose group descriptor; send matching value through connector.

**Decision:** Group subscribers share live group values. Key identity uses SameValueZero. Late observers miss prior next by default. Duration can remove key and permit recreation.

**Completion:** Default source completion closes groups then outer. Optional duration next or complete closes only its group. Outer unsubscription is not normal completion.

**Failure:** Source and thrown selector/factory errors fail groups and outer. Duration Observable error may be group-local. Custom connector can change replay.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `groupBy` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Key |
| **Variant** | Distribute values into keyed live groups |
| **Parameterization** | Required keySelector; default unprojected element, no duration, Subject connector. Options element, duration, connector; deprecated positional variants excluded. Scope default group-local live connector; duration next/complete/error and custom ReplaySubject variants qualified/tested. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default Subject, no duration or element selector in vector. Group-local sharing within one outer execution, not sharing independent outer subscriptions. Duration/connector variants explicitly qualified; no guarantee of group completion on outer cancellation alone. |
| **Validation status** | reviewed |

**Canonical behavior:** On source next compute key, look up Map entry using SameValueZero keys. Create a Subject for a new active key, register it, emit GroupedObservable with key before forwarding the creating value. Each subsequent matching source value is sent to that Subject; optional element selector transforms group payload. Default group connectors are live multicast, not replay; late subscribers miss earlier values. Each outer subscription creates its own groups and source connection. Normal source completion completes existing groups then outer; source/key/element/duration-factory thrown errors notify all groups and outer. Without duration, group entries persist until source termination/teardown and can grow with distinct keys. Group subscribers hold active leases: outer cancellation does not disconnect source while active group subscriptions remain; last active group subscription release after outer cancellation permits teardown. Group unsubscription alone does not delete key while outer remains active. Optional duration(group) ObservableInput: its next or normal complete closes that group and removes its key, allowing later same-key recreation; an emitted duration error errors that group rather than automatically all groups (downstream composition may propagate it). A synchronously completed duration may close a group before the creating value reaches it. Optional connector changes sharing/replay behavior. No scheduling introduced.

**Qualification:** On source next compute key, look up Map entry using SameValueZero keys. Create a Subject for a new active key, register it, emit GroupedObservable with key before forwarding the creating value. Each subsequent matching source value is sent to that Subject; optional element selector transforms group payload. Default group connectors are live multicast, not replay; late subscribers miss earlier values. Each outer subscription creates its own groups and source connection. Normal source completion completes existing groups then outer; source/key/element/duration-factory thrown errors notify all groups and outer. Without duration, group entries persist until source termination/teardown and can grow with distinct keys. Group subscribers hold active leases: outer cancellation does not disconnect source while active group subscriptions remain; last active group subscription release after outer cancellation permits teardown. Group unsubscription alone does not delete key while outer remains active. Optional duration(group) ObservableInput: its next or normal complete closes that group and removes its key, allowing later same-key recreation; an emitted duration error errors that group rather than automatically all groups (downstream composition may propagate it). A synchronously completed duration may close a group before the creating value reaches it. Optional connector changes sharing/replay behavior. No scheduling introduced. Ordinary non-reentrant delivery; default Subject, no duration or element selector in vector. Group-local sharing within one outer execution, not sharing independent outer subscriptions. Duration/connector variants explicitly qualified; no guarantee of group completion on outer cancellation alone. Completion profile (0.12.0): Default normal source completion closes all live groups then outer. Outer unsubscribe is not complete and may leave source connected while groups are observed. Optional Control Source duration next or complete closes only its group; not the outer stream.

**Select when:** For each previously unseen active key, emit a group stream and route matching values into that live group, preserving key-specific observation. On source next compute key, look up Map entry using SameValueZero keys. Create a Subject for a new active key, register it, emit GroupedObservable with key before forwarding the creating value. Each subsequent matching source value is sent to that Subject; optional element selector transforms group payload. Default group connectors are live multicast, not replay; late subscribers miss earlier values. Each outer subscription creates its own groups and source connection. Normal source completion completes existing groups then outer; source/key/element/duration-factory thrown errors notify all groups and outer. Without duration, group entries persist until source termination/teardown and can grow with distinct keys. Group subscribers hold active leases: outer cancellation does not disconnect source while active group subscriptions remain; last active group subscription release after outer cancellation permits teardown. Group unsubscription alone does not delete key while outer remains active. Optional duration(group) ObservableInput: its next or normal complete closes that group and removes its key, allowing later same-key recreation; an emitted duration error errors that group rather than automatically all groups (downstream composition may propagate it). A synchronously completed duration may close a group before the creating value reaches it. Optional connector changes sharing/replay behavior. No scheduling introduced. Ordinary non-reentrant delivery; default Subject, no duration or element selector in vector. Group-local sharing within one outer execution, not sharing independent outer subscriptions. Duration/connector variants explicitly qualified; no guarantee of group completion on outer cancellation alone. Completion profile (0.12.0): Default normal source completion closes all live groups then outer. Outer unsubscribe is not complete and may leave source connected while groups are observed. Optional Control Source duration next or complete closes only its group; not the outer stream.

**Exclude when:** Need one output value per input instead of groups, default replay for late observers, finite grouped arrays without collecting, or guaranteed source teardown immediately on outer cancellation while group subscribers remain.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `complete-groups-and-outer` |
| **Knowledge** | `data-ended-for-all-groups` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Device telemetry | distribute values into keyed live groups | Readings with device identifiers | One live group per active device key; group observers share matching readings and can have independently observed lifetimes. |

## Related behavior

- [distinct](distinct.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [mergeAll](mergeAll.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [takeUntil](takeUntil.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.
- [expand](expand.md) — contrast feedback, connection, grouping or pairing policy. Distinguish what is remembered, what activates work, which values are emitted, and what ends a lifetime.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.groupBy`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts) — implementation blob `17bbb9ab2a30ba4b8077e5e1aad789f949fe5fa6`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/groupBy-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-10 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-10 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
