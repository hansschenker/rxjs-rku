# Reactive Knowledge Unit catalog

**143 canonical RKUs · RxJS 7.8.2 · registry 0.31.0**

Reviewed behavioral descriptions, not a claim of runtime verification. Each card separates the behavior from the concrete implementation binding.

Canonical snapshot: [rkus.json](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) · [source manifest](../data/source.json).

| Behavior | RxJS binding | RKU ID | Status |
| --- | --- | --- | --- |
| [Track a request through the final download](source-ajax.md) | `rxjs/ajax:ajax` | `source.ajax` | reviewed |
| [Measure elapsed time on each animation frame](source-animationFrames.md) | `rxjs:animationFrames` | `source.animationFrames` | reviewed |
| [Release latest value at the active interval boundary](audit.md) | `audit` | `operator.audit` | reviewed |
| [Release latest at a data-activated time boundary](auditTime.md) | `auditTime` | `operator.auditTime` | reviewed |
| [Share one callback result](source-bindCallback.md) | `rxjs:bindCallback` | `source.bindCallback` | reviewed |
| [Separate a callback failure from its result](source-bindNodeCallback.md) | `rxjs:bindNodeCallback` | `source.bindNodeCallback` | reviewed |
| [Collect until an external release signal](buffer.md) | `buffer` | `operator.buffer` | reviewed |
| [Collect values in count-based batches](bufferCount.md) | `bufferCount` | `operator.bufferCount` | reviewed |
| [Collect values in scheduled time batches](bufferTime.md) | `bufferTime` | `operator.bufferTime` | reviewed |
| [Collect between independently signaled openings and closings](bufferToggle.md) | `bufferToggle` | `operator.bufferToggle` | reviewed |
| [Collect with a regenerated closing signal](bufferWhen.md) | `bufferWhen` | `operator.bufferWhen` | reviewed |
| [Replace a failed execution](catchError.md) | `catchError` | `operator.catchError` | reviewed |
| [Coordinate latest values with optional result projection](combineLatest.md) | `rxjs/operators:combineLatest` | `operator.combineLatest` | reviewed |
| [Refresh a snapshot whenever any input changes](source-combineLatest.md) | `rxjs:combineLatest` | `source.combineLatest` | reviewed |
| [Collect inner inputs then combine their latest values](combineLatestAll.md) | `combineLatestAll` / `combineAll` (alias) | `operator.combineLatestAll` | reviewed |
| [Combine latest values from all inputs](combineLatestWith.md) | `combineLatestWith` | `operator.combineLatestWith` | reviewed |
| [Connect ordered inputs with optional admission scheduling](concat.md) | `rxjs/operators:concat` | `operator.concat` | reviewed |
| [Connect one input after another](source-concat.md) | `rxjs:concat` | `source.concat` | reviewed |
| [Flatten inner inputs sequentially](concatAll.md) | `concatAll` | `operator.concatAll` | reviewed |
| [Queue](concatMap.md) | `concatMap` | `operator.concatMap` | reviewed |
| [Queue subscriptions to a fixed inner description](concatMapTo.md) | `concatMapTo` | `operator.concatMapTo` | reviewed |
| [Connect fixed inputs in sequence](concatWith.md) | `concatWith` | `operator.concatWith` | reviewed |
| [Distribute one execution within a selector scope](connect.md) | `connect` | `operator.connect` | reviewed |
| [Start one shared run on command](source-connectable.md) | `rxjs:connectable` | `source.connectable` | reviewed |
| [Count eligible values](count.md) | `count` | `operator.count` | reviewed |
| [Release the latest value after its selected quiet boundary](debounce.md) | `debounce` | `operator.debounce` | reviewed |
| [Release the latest value after fixed silence](debounceTime.md) | `debounceTime` | `operator.debounceTime` | reviewed |
| [Supply a default on empty completion](defaultIfEmpty.md) | `defaultIfEmpty` | `operator.defaultIfEmpty` | reviewed |
| [Choose an input at connection](source-defer.md) | `rxjs:defer` | `source.defer` | reviewed |
| [Shift every occurrence by a fixed duration or due date](delay.md) | `delay` | `operator.delay` | reviewed |
| [Release each occurrence on its selected Control Source](delayWhen.md) | `delayWhen` | `operator.delayWhen` | reviewed |
| [Decode notification values into protocol signals](dematerialize.md) | `dematerialize` | `operator.dematerialize` | reviewed |
| [Suppress previously seen keys](distinct.md) | `distinct` | `operator.distinct` | reviewed |
| [Suppress unchanged emitted keys](distinctUntilChanged.md) | `distinctUntilChanged` | `operator.distinctUntilChanged` | reviewed |
| [Suppress unchanged property values](distinctUntilKeyChanged.md) | `distinctUntilKeyChanged` | `operator.distinctUntilKeyChanged` | reviewed |
| [Select a positional value](elementAt.md) | `elementAt` | `operator.elementAt` | reviewed |
| [Finish without sending a value](source-empty.md) | `rxjs:empty` | `source.empty` | reviewed |
| [Finish without sending a value — constant](source-constant-empty.md) | `rxjs:EMPTY` | `source.EMPTY` | reviewed |
| [Append configured values after normal completion](endWith.md) | `endWith` | `operator.endWith` | reviewed |
| [Check whether every value satisfies a predicate](every.md) | `every` | `operator.every` | reviewed |
| [Ignore inner inputs while busy](exhaustAll.md) | `exhaustAll` / `exhaust` (alias) | `operator.exhaustAll` | reviewed |
| [Ignore while busy](exhaustMap.md) | `exhaustMap` | `operator.exhaustMap` | reviewed |
| [Recursively expand emitted values](expand.md) | `expand` | `operator.expand` | reviewed |
| [Select matching values](filter.md) | `filter` | `operator.filter` | reviewed |
| [Observe every teardown](finalize.md) | `finalize` | `operator.finalize` | reviewed |
| [Find the first matching value](find.md) | `find` | `operator.find` | reviewed |
| [Find the position of the first match](findIndex.md) | `findIndex` | `operator.findIndex` | reviewed |
| [Select the first eligible value](first.md) | `first` | `operator.first` | reviewed |
| [Report final values when every input finishes](source-forkJoin.md) | `rxjs:forkJoin` | `source.forkJoin` | reviewed |
| [Read an existing input](source-from.md) | `rxjs:from` | `source.from` | reviewed |
| [Listen for a named event](source-fromEvent.md) | `rxjs:fromEvent` | `source.fromEvent` | reviewed |
| [Register a handler with a custom API](source-fromEventPattern.md) | `rxjs:fromEventPattern` | `source.fromEventPattern` | reviewed |
| [Receive a response or follow its selected result](source-fromFetch.md) | `rxjs/fetch:fromFetch` | `source.fromFetch` | reviewed |
| [Generate values from state](source-generate.md) | `rxjs:generate` | `source.generate` | reviewed |
| [Distribute values into keyed live groups](groupBy.md) | `groupBy` | `operator.groupBy` | reviewed |
| [Suppress all values](ignoreElements.md) | `ignoreElements` | `operator.ignoreElements` | reviewed |
| [Choose one branch on connection](source-iif.md) | `rxjs:iif` | `source.iif` | reviewed |
| [Count after each period](source-interval.md) | `rxjs:interval` | `source.interval` | reviewed |
| [Determine whether a sequence is empty](isEmpty.md) | `isEmpty` | `operator.isEmpty` | reviewed |
| [Select the last eligible value](last.md) | `last` | `operator.last` | reviewed |
| [Project each value](map.md) | `map` | `operator.map` | reviewed |
| [Project every occurrence to a fixed value](mapTo.md) | `mapTo` | `operator.mapTo` | reviewed |
| [Encode protocol notifications as data](materialize.md) | `materialize` | `operator.materialize` | reviewed |
| [Determine the maximum value](max.md) | `max` | `operator.max` | reviewed |
| [Connect inputs with configurable concurrent capacity](merge.md) | `rxjs/operators:merge` | `operator.merge` | reviewed |
| [Forward each value from overlapping inputs](source-merge.md) | `rxjs:merge` | `source.merge` | reviewed |
| [Flatten inner inputs with overlap](mergeAll.md) | `mergeAll` | `operator.mergeAll` | reviewed |
| [Allow overlap](mergeMap.md) | `mergeMap` / `flatMap` (alias) | `operator.mergeMap` | reviewed |
| [Overlap subscriptions to a fixed inner description](mergeMapTo.md) | `mergeMapTo` | `operator.mergeMapTo` | reviewed |
| [Accumulate state through overlapping inner computations](mergeScan.md) | `mergeScan` | `operator.mergeScan` | reviewed |
| [Forward values from concurrently connected inputs](mergeWith.md) | `mergeWith` | `operator.mergeWith` | reviewed |
| [Determine the minimum value](min.md) | `min` | `operator.min` | reviewed |
| [Distribute through a configurable connector](multicast.md) | `multicast` | `operator.multicast` | reviewed |
| [Stay open without sending a value](source-never.md) | `rxjs:never` | `source.never` | reviewed |
| [Stay open without sending a value — constant](source-constant-never.md) | `rxjs:NEVER` | `source.NEVER` | reviewed |
| [Schedule downstream notification delivery](observeOn.md) | `observeOn` | `operator.observeOn` | reviewed |
| [Emit the supplied values intact](source-of.md) | `rxjs:of` | `source.of` | reviewed |
| [Move on after success or failure](source-onErrorResumeNext.md) | `rxjs:onErrorResumeNext` | `source.onErrorResumeNext` | reviewed |
| [Advance through sources on termination](onErrorResumeNextWith.md) | `onErrorResumeNextWith` / `rxjs/operators:onErrorResumeNext` (alias) | `operator.onErrorResumeNextWith` | reviewed |
| [Deliver captured object entries](source-pairs.md) | `rxjs:pairs` | `source.pairs` | reviewed |
| [Pair adjacent values](pairwise.md) | `pairwise` | `operator.pairwise` | reviewed |
| [Describe complementary conditional branches](partition.md) | `rxjs/operators:partition` | `operator.partition` | reviewed |
| [Offer matching and remaining values separately](source-partition.md) | `rxjs:partition` | `source.partition` | reviewed |
| [Project a fixed nested property path](pluck.md) | `pluck` | `operator.pluck` | reviewed |
| [Broadcast live with explicit activation](publish.md) | `publish` | `operator.publish` | reviewed |
| [Broadcast initial and current values with explicit activation](publishBehavior.md) | `publishBehavior` | `operator.publishBehavior` | reviewed |
| [Broadcast final successful value with explicit activation](publishLast.md) | `publishLast` | `operator.publishLast` | reviewed |
| [Broadcast retained history with explicit activation](publishReplay.md) | `publishReplay` | `operator.publishReplay` | reviewed |
| [Select first-notifying source with list normalization](race.md) | `rxjs/operators:race` | `operator.race` | reviewed |
| [Follow the first input to send a value](source-race.md) | `rxjs:race` | `source.race` | reviewed |
| [Mirror the first-notifying source](raceWith.md) | `raceWith` | `operator.raceWith` | reviewed |
| [Count consecutive integers](source-range.md) | `rxjs:range` | `source.range` | reviewed |
| [Terminal accumulation](reduce.md) | `reduce` | `operator.reduce` | reviewed |
| [Reference-counted connection lifetime](refCount.md) | `refCount` | `operator.refCount` | reviewed |
| [Reconnect to the same source after completion](repeat.md) | `repeat` | `operator.repeat` | reviewed |
| [Repeat a completed execution on control permission](repeatWhen.md) | `repeatWhen` | `operator.repeatWhen` | reviewed |
| [Reconnect to the same source after error](retry.md) | `retry` | `operator.retry` | reviewed |
| [Reconnect on error under persistent control](retryWhen.md) | `retryWhen` | `operator.retryWhen` | reviewed |
| [Release fresh latest value on an external signal](sample.md) | `sample` | `operator.sample` | reviewed |
| [Release fresh latest value on periodic clock ticks](sampleTime.md) | `sampleTime` | `operator.sampleTime` | reviewed |
| [Incremental accumulation](scan.md) | `scan` | `operator.scan` | reviewed |
| [Schedule an existing input](source-scheduled.md) | `rxjs:scheduled` | `source.scheduled` | reviewed |
| [Compare ordered sequences](sequenceEqual.md) | `sequenceEqual` | `operator.sequenceEqual` | reviewed |
| [Distribute live values across consumers](share.md) | `share` | `operator.share` | reviewed |
| [Distribute execution with retained history](shareReplay.md) | `shareReplay` | `operator.shareReplay` | reviewed |
| [Require exactly one eligible value](single.md) | `single` | `operator.single` | reviewed |
| [Skip a prefix](skip.md) | `skip` | `operator.skip` | reviewed |
| [Skip a suffix](skipLast.md) | `skipLast` | `operator.skipLast` | reviewed |
| [Skip until a signal](skipUntil.md) | `skipUntil` | `operator.skipUntil` | reviewed |
| [Skip while a condition holds](skipWhile.md) | `skipWhile` | `operator.skipWhile` | reviewed |
| [Prepend configured values](startWith.md) | `startWith` | `operator.startWith` | reviewed |
| [Schedule the upstream connection](subscribeOn.md) | `subscribeOn` | `operator.subscribeOn` | reviewed |
| [Flatten only the latest inner input](switchAll.md) | `switchAll` | `operator.switchAll` | reviewed |
| [Only latest](switchMap.md) | `switchMap` | `operator.switchMap` | reviewed |
| [Replace the active subscription with a fixed inner description](switchMapTo.md) | `switchMapTo` | `operator.switchMapTo` | reviewed |
| [Accumulate state through the latest inner computation](switchScan.md) | `switchScan` | `operator.switchScan` | reviewed |
| [Take a prefix](take.md) | `take` | `operator.take` | reviewed |
| [Take a suffix](takeLast.md) | `takeLast` | `operator.takeLast` | reviewed |
| [Take until a signal](takeUntil.md) | `takeUntil` | `operator.takeUntil` | reviewed |
| [Take while a condition holds](takeWhile.md) | `takeWhile` | `operator.takeWhile` | reviewed |
| [Observe without replacing](tap.md) | `tap` | `operator.tap` | reviewed |
| [Limit emissions with a selected suppression interval](throttle.md) | `throttle` | `operator.throttle` | reviewed |
| [Limit emissions with a fixed suppression duration](throttleTime.md) | `throttleTime` | `operator.throttleTime` | reviewed |
| [Signal a failure on subscription](source-throwError.md) | `rxjs:throwError` | `source.throwError` | reviewed |
| [Require a nonempty sequence](throwIfEmpty.md) | `throwIfEmpty` | `operator.throwIfEmpty` | reviewed |
| [Measure elapsed time between data occurrences](timeInterval.md) | `timeInterval` | `operator.timeInterval` | reviewed |
| [Enforce a temporal deadline](timeout.md) | `timeout` | `operator.timeout` | reviewed |
| [Switch to a fixed replacement on a missed deadline](timeoutWith.md) | `timeoutWith` | `operator.timeoutWith` | reviewed |
| [Wait until a due time and optionally repeat](source-timer.md) | `rxjs:timer` | `source.timer` | reviewed |
| [Annotate data occurrences with observation time](timestamp.md) | `timestamp` | `operator.timestamp` | reviewed |
| [Collect all values into one array](toArray.md) | `toArray` | `operator.toArray` | reviewed |
| [Tie a resource to a connection](source-using.md) | `rxjs:using` | `source.using` | reviewed |
| [Exchange messages over one live connection](source-webSocket.md) | `rxjs/webSocket:webSocket` | `source.webSocket` | reviewed |
| [Expose live chunks separated by an external signal](window.md) | `window` | `operator.window` | reviewed |
| [Expose live chunks by count and starting stride](windowCount.md) | `windowCount` | `operator.windowCount` | reviewed |
| [Expose live chunks over scheduled durations](windowTime.md) | `windowTime` | `operator.windowTime` | reviewed |
| [Expose independently opened and closed live chunks](windowToggle.md) | `windowToggle` | `operator.windowToggle` | reviewed |
| [Expose live chunks with regenerated closing controls](windowWhen.md) | `windowWhen` | `operator.windowWhen` | reviewed |
| [Sample auxiliary latest values on a primary trigger](withLatestFrom.md) | `withLatestFrom` | `operator.withLatestFrom` | reviewed |
| [Pair positions with optional result projection](zip.md) | `rxjs/operators:zip` | `operator.zip` | reviewed |
| [Pair the next unused value from every input](source-zip.md) | `rxjs:zip` | `source.zip` | reviewed |
| [Collect inner inputs then pair their values by position](zipAll.md) | `zipAll` | `operator.zipAll` | reviewed |
| [Pair input values by position](zipWith.md) | `zipWith` | `operator.zipWith` | reviewed |

[Project overview](../README.md)
