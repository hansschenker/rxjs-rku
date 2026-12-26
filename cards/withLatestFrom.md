# Sample auxiliary latest values on a primary trigger

**Reactive Knowledge Unit** · `operator.withLatestFrom`

> Sample current context only when a primary event occurs.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Latest values |
| **Transformation** | Primary-driven combination — enrich each admitted primary value with current auxiliary state. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | T*, A1*, …, An* — primary plus fixed auxiliary sequences. |
| **Output** | [T,A1,…,An]* — tuple or result of optional projection. |
| **Control** | Primary owns trigger; all auxiliary inputs must have supplied a value. |
| **Time dependency** | Connect auxiliaries first, then primary. Auxiliary arrivals update state without emitting; primary next triggers when ready. |
| **Internal state** | Latest slot per auxiliary, first-value flags and readiness; no primary FIFO. |
| **Sharing** | No implicit sharing or replay; state and owned connections are per subscription. Supplied inputs may themselves be shared. |
| **Cancellation** | Primary completion or downstream cancellation releases active auxiliary connections. Cancellation does not guarantee external work stops. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Store latest auxiliary values; drop primary events before readiness. After readiness emit primary plus latest auxiliary snapshot or optional projection.

**Decision:** Auxiliary value updates are data contributions, not output triggers. An auxiliary that has completed can still contribute its last value.

**Completion:** Primary completion ends output. Auxiliary completion alone does not terminate it; an empty auxiliary prevents readiness.

**Failure:** Unhandled input or projection error terminates output. In 7.8.2 zero auxiliary arguments leave readiness false, so no primary next is forwarded. Closed-child connection attempts after synchronous failure are possible.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `withLatestFrom` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Latest |
| **Variant** | Sample auxiliary latest values on a primary trigger |
| **Parameterization** | One or more auxiliary ObservableInputs for the scoped useful variant; optional final result projection (...values). No scheduler. Zero auxiliary variant characterized separately. Direct arrays are valid auxiliary inputs and each is consumed as one ObservableInput. |
| **Reviewed scope** | Ordinary non-reentrant delivery; at least one auxiliary, optional projection qualified. Zero-auxiliary behavior is a separate edge case; no implicit sharing. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect auxiliary ObservableInputs in argument order before connecting the primary. Auxiliary next stores or replaces its latest value and establishes readiness; it never triggers output alone. On primary next, suppress the value until all auxiliaries have supplied at least one next; after readiness emit a fresh tuple [primary,...latestAuxiliaries] or invoke the optional projection. Early primary values are not queued. Auxiliary completion does not complete output or invalidate a retained value; an empty auxiliary prevents readiness. Primary completion completes output and releases active auxiliaries. Any input or project error terminates output; cancellation closes owned connections. No scheduler or implicit sharing. Later subscription attempts can occur with closed child after synchronous failure. In pinned 7.8.2 the zero-auxiliary overload leaves ready false, so withLatestFrom() suppresses all primary next and only forwards termination.

**Qualification:** Connect auxiliary ObservableInputs in argument order before connecting the primary. Auxiliary next stores or replaces its latest value and establishes readiness; it never triggers output alone. On primary next, suppress the value until all auxiliaries have supplied at least one next; after readiness emit a fresh tuple [primary,...latestAuxiliaries] or invoke the optional projection. Early primary values are not queued. Auxiliary completion does not complete output or invalidate a retained value; an empty auxiliary prevents readiness. Primary completion completes output and releases active auxiliaries. Any input or project error terminates output; cancellation closes owned connections. No scheduler or implicit sharing. Later subscription attempts can occur with closed child after synchronous failure. In pinned 7.8.2 the zero-auxiliary overload leaves ready false, so withLatestFrom() suppresses all primary next and only forwards termination. Ordinary non-reentrant delivery; at least one auxiliary, optional projection qualified. Zero-auxiliary behavior is a separate edge case; no implicit sharing. Completion profile (0.11.0): Auxiliary normal completion does not terminate output; cached values remain usable. Empty auxiliary means readiness cannot be achieved. Primary normal completion ends output and releases active auxiliaries.

**Select when:** Whenever the primary source emits, combine that value with the latest values of all auxiliary inputs, once each auxiliary has emitted. Connect auxiliary ObservableInputs in argument order before connecting the primary. Auxiliary next stores or replaces its latest value and establishes readiness; it never triggers output alone. On primary next, suppress the value until all auxiliaries have supplied at least one next; after readiness emit a fresh tuple [primary,...latestAuxiliaries] or invoke the optional projection. Early primary values are not queued. Auxiliary completion does not complete output or invalidate a retained value; an empty auxiliary prevents readiness. Primary completion completes output and releases active auxiliaries. Any input or project error terminates output; cancellation closes owned connections. No scheduler or implicit sharing. Later subscription attempts can occur with closed child after synchronous failure. In pinned 7.8.2 the zero-auxiliary overload leaves ready false, so withLatestFrom() suppresses all primary next and only forwards termination. Ordinary non-reentrant delivery; at least one auxiliary, optional projection qualified. Zero-auxiliary behavior is a separate edge case; no implicit sharing. Completion profile (0.11.0): Auxiliary normal completion does not terminate output; cached values remain usable. Empty auxiliary means readiness cannot be achieved. Primary normal completion ends output and releases active auxiliaries.

**Exclude when:** Need recomputation on auxiliary updates, queued primary values before readiness, positional pairing, or identity behavior with no auxiliaries in 7.8.2.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `primary-and-auxiliary-data-sources` |
| **Condition** | `primary-completes-auxiliary-completion-ignored` |
| **Action** | `retain-auxiliary-latest-or-close-on-primary` |
| **Knowledge** | `primary-ended-or-auxiliary-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `with-variadic` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Command processing | sample auxiliary latest values on a primary trigger | Submit events and current form state | Submit triggers a snapshot of latest state once available; editing alone emits nothing. |

## Related behavior

- [combineLatestWith](combineLatestWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [zipWith](zipWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [mergeWith](mergeWith.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.
- [combineLatestAll](combineLatestAll.md) — contrast trigger, retention, activation or completion. Distinguish fixed input set, triggering input, readiness, value retention and connection lifecycle.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.withLatestFrom`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) — implementation blob `6cd7e4a85656f9a41b6a0e88d06474e89614f93d`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/withLatestFrom-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-09 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-09 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
