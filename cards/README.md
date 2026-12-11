# Reactive Knowledge Unit catalog

**11 canonical RKUs · RxJS 7.8.2 · registry 0.2.0**

Reviewed behavioral descriptions, not a claim of runtime verification. Each card separates the behavior from the concrete implementation binding.

Canonical snapshot: [rkus.json](https://github.com/hansschenker/rxjs-rag/blob/727085b48363ad46b98b81be1ae80c123a8ad4e1/knowledge/rkus.json) · [source manifest](../data/source.json).

| Behavior | RxJS binding | RKU ID | Status |
| --- | --- | --- | --- |
| [Queue](concatMap.md) | `concatMap` | `operator.concatMap` | reviewed |
| [Ignore while busy](exhaustMap.md) | `exhaustMap` | `operator.exhaustMap` | reviewed |
| [Select matching values](filter.md) | `filter` | `operator.filter` | reviewed |
| [Observe every teardown](finalize.md) | `finalize` | `operator.finalize` | reviewed |
| [Suppress all values](ignoreElements.md) | `ignoreElements` | `operator.ignoreElements` | reviewed |
| [Project each value](map.md) | `map` | `operator.map` | reviewed |
| [Allow overlap](mergeMap.md) | `mergeMap` | `operator.mergeMap` | reviewed |
| [Terminal accumulation](reduce.md) | `reduce` | `operator.reduce` | reviewed |
| [Incremental accumulation](scan.md) | `scan` | `operator.scan` | reviewed |
| [Only latest](switchMap.md) | `switchMap` | `operator.switchMap` | reviewed |
| [Observe without replacing](tap.md) | `tap` | `operator.tap` | reviewed |

[Project overview](../README.md)
