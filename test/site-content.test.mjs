import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createSite } from '../scripts/site-content.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const cards = Object.fromEntries(readdirSync(new URL('../cards/', import.meta.url))
  .filter(name => name.endsWith('.md')).map(name => [name, read('cards/' + name)]));
const input = { cards, facets: JSON.parse(read('data/behavior-facets.json')),
  manifest: JSON.parse(read('data/source.json')), readme: read('README.md'), home: read('site/home.md') };

test('every reviewed RKU is reachable through exactly one sidebar item', () => {
  const { pages, sidebar } = createSite(input);
  assert.equal(Object.keys(pages).length, input.manifest.recordCount + 3);
  const links = sidebar.slice(1).flatMap(group => group.items.map(item => item.link));
  assert.equal(links.length, input.manifest.recordCount);
  assert.equal(new Set(links).size, links.length);
  for (const link of links) assert.ok(pages[link.slice(1).replace(/\.html$/, '.md')]);
  assert.ok(pages['cards/index.md']);
  assert.ok(pages['guide/index.md']);
  assert.deepEqual(createSite(input), createSite(input));
});

test('each website RKU preserves the exact ten-field table and behavioral contract', () => {
  const { pages } = createSite(input);
  for (const [name, source] of Object.entries(cards)) {
    if (name === 'README.md') continue;
    const card = pages['cards/' + name];
    const section = text => text.split('## Technology-neutral behavior')[1].split('## Implementation binding')[0];
    assert.equal(section(card), section(source));
    assert.match(card, /\]\(index\.md\)/);
    assert.match(card, /\]\(\.\.\/guide\/index\.md\)/);
  }
});

test('missing or unmatched card fails preparation', () => {
  const broken = { ...cards };
  delete broken[Object.keys(input.facets)[0].slice('operator.'.length) + '.md'];
  assert.throws(() => createSite({ ...input, cards: broken }));
  assert.throws(() => createSite({ ...input, cards: { ...cards, 'unmatched.md': '# Unmatched' } }));
});


test('each website RKU preserves all four canonical completion profile fields',()=>{
  const {pages}=createSite(input);
  for(const [name,source] of Object.entries(cards)){
    if(name==='README.md')continue;
    const section=text=>text.split('## Completion profile')[1]?.split('## Domain examples')[0];
    const profile=section(source);
    assert.ok(profile, name+' has a completion profile');
    for(const field of ['Origin','Condition','Action','Knowledge'])assert.ok(profile.includes('| **'+field+'** | `'),name+' includes '+field);
    assert.equal(section(pages['cards/'+name]),profile);
  }
});


test('Batch family semantic names are visible separately from RxJS implementation bindings',()=>{
 const {pages}=createSite(input);
 for(const [name,alias] of [["buffer","batchSignal"],["bufferCount","batchCount"],["bufferTime","batchTime"],["bufferToggle","batchToggle"],["bufferWhen","batchWhen"]]){
  const card=pages['cards/'+name+'.md'];
  assert.ok(card.includes('| **Variant** | '+alias+' —'));
  assert.ok(card.includes('| **Operator** | `'+name+'` |'));
 }
});


test('Chunk family semantic names and reciprocal Batch counterparts survive site rendering',()=>{
 const {pages}=createSite(input);
 for(const [name,alias,batch] of [["window","chunkSignal","buffer"],["windowCount","chunkCount","bufferCount"],["windowTime","chunkTime","bufferTime"],["windowToggle","chunkToggle","bufferToggle"],["windowWhen","chunkWhen","bufferWhen"]]){
  const card=pages['cards/'+name+'.md'];
  assert.ok(card.includes('| **Variant** | '+alias+' —'));
  assert.ok(card.includes('| **Operator** | `'+name+'` |'));
  assert.ok(card.includes(']('+batch+'.md)'));
  assert.ok(pages['cards/'+batch+'.md'].includes(']('+name+'.md)'));
 }
});

test('OP-19 aliases appear on canonical cards and in catalog without duplicate behavior pages',()=>{
 const {pages}=createSite(input);
 for(const [alias,canonical] of [['combineAll','combineLatestAll'],['exhaust','exhaustAll'],['flatMap','mergeMap']]){
  assert.ok(pages['cards/'+canonical+'.md'].includes('Exact historical API aliases'));
  assert.ok(pages['cards/'+canonical+'.md'].includes('`'+alias+'`'));
  assert.ok(pages['cards/index.md'].includes('`'+alias+'` (alias)'));
  assert.ok(!Object.hasOwn(pages,'cards/'+alias+'.md'));
 }
 assert.ok(pages['cards/repeatWhen.md']);
 assert.ok(pages['cards/timeoutWith.md']);
});

test('OP-20 five explicit activation cards preserve distinct connector policies',()=>{
 const {pages}=createSite(input);
 for(const [name,connector] of [['multicast','configurable-subject'],['publish','live-subject'],['publishBehavior','behavior-subject'],['publishLast','async-subject'],['publishReplay','replay-subject']]){
  const card=pages['cards/'+name+'.md'];
  assert.ok(card.includes('| **Activation** | `explicit-connect` |'));
  assert.ok(card.includes('| **Connector** | `'+connector+'` |'));
  assert.ok(card.includes('OP-20 explicit activation analysis'));
 }
});

test('SRC-01 keeps source routes independent of pipeable names and exposes production and evidence', () => {
  const { pages, sidebar } = createSite(input)
  const group = sidebar.find(section => section.text === 'Source creation')
  assert.ok(group)
  for (const name of ['of', 'from', 'defer', 'generate', 'range']) {
    const path = 'cards/source-' + name
    const card = pages[path + '.md']
    assert.ok(group.items.some(item => item.link === '/' + path + '.html'))
    assert.ok(pages['cards/index.md'].includes('](source-' + name + '.md)'))
    assert.ok(card.includes('| **Source** | `rxjs:' + name + '` |'))
    assert.ok(card.includes('0 → 1 external data-flow ports'))
    assert.ok(card.includes('## Source production'))
    assert.match(card, /\| \*\*Cancellation policy\*\* \| `[a-z-]+` \|/)
    assert.doesNotMatch(card, /\*\*(Adapter kind|Callback convention|Zero-argument result)\*\*/)
    assert.ok(card.includes('/' + input.manifest.commit + '/docs/SRC-01.md'))
    assert.ok(card.includes('/' + input.manifest.commit + '/test/sources.test.ts'))
    assert.ok(card.includes('/spec/observables/' + name + '-spec.ts'))
  }
  assert.ok(pages['cards/source-of.md'].includes('](source-from.md)'))
  assert.ok(pages['cards/source-from.md'].includes('](source-of.md)'))
})

test('SRC-02 source cards link to the adapter report and the matching tests at the pinned revision', () => {
  const { pages, sidebar } = createSite(input)
  const snapshot = `https://github.com/${input.manifest.repository}/blob/${input.manifest.commit}`
  for (const [name, kind, suite] of [
    ['fromEvent', 'event', 'events'],
    ['fromEventPattern', 'event', 'events'],
    ['bindCallback', 'callback', 'callbacks'],
    ['bindNodeCallback', 'callback', 'callbacks'],
    ['using', 'resource', 'using']
  ]) {
    const path = 'cards/source-' + name
    const card = pages[path + '.md']
    assert.ok(sidebar.some(group => group.items.some(item => item.link === '/' + path + '.html')), name)
    assert.ok(pages['cards/index.md'].includes('](source-' + name + '.md)'))
    assert.ok(card.includes('| **Source** | `rxjs:' + name + '` |'), name)
    assert.ok(card.includes('| **Adapter kind** | `' + kind + '` |'), name)
    assert.match(card, /\| \*\*Cancellation policy\*\* \| `[a-z-]+` \|/, name)
    assert.ok(card.includes('](' + snapshot + '/docs/SRC-02.md)'), name)
    assert.ok(card.includes('](' + snapshot + '/test/' + suite + '.test.ts)'), name)
    assert.doesNotMatch(card, /\/docs\/SRC-01\.md|\/test\/sources\.test\.ts/, name)
  }
})

test('SRC-02 records the value before result selection and counts Node results after removing the error slot', () => {
  const { pages } = createSite(input)
  for (const [name, result] of [
    ['fromEvent', 'undefined-value'],
    ['fromEventPattern', 'empty-array'],
    ['bindCallback', 'undefined-value'],
    ['bindNodeCallback', 'undefined-value']
  ]) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(card.includes('| **Zero-argument result** | `' + result + '` |'), name)
    assert.match(card, /before any result selector/, name)
    if (name === 'bindNodeCallback') assert.match(card, /remove the error slot before counting result arguments/)
    else assert.doesNotMatch(card, /remove the error slot/)
  }
  const using = pages['cards/source-using.md']
  assert.doesNotMatch(using, /\*\*(Callback convention|Zero-argument result)\*\*|before any result selector/)
})

test('SRC-02 callback adapters share only within each invocation and keep their own error convention', () => {
  const { pages } = createSite(input)
  for (const [name, convention] of [
    ['bindCallback', 'all-arguments-as-data'],
    ['bindNodeCallback', 'error-first-non-nullish']
  ]) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(card.includes('| **Callback convention** | `' + convention + '` |'), name)
    assert.ok(card.includes('| **State lifetime** | `per-bound-invocation` |'), name)
    assert.ok(card.includes('## Sharing profile'), name)
    assert.match(card, /Subscriptions to that Observable share one execution/)
    assert.match(card, /does not abort the underlying work/)
    assert.doesNotMatch(card, /one input and one output|\/docs\/OP-17\.md/)
  }
  assert.ok(pages['cards/share.md'].includes('OP-17 sharing analysis'))
  assert.doesNotMatch(pages['cards/share.md'], /## Source production|per-bound-invocation/)
})

test('lifetime and synchronous boundaries are visible in the rendered contract', () => {
  const { pages } = createSite(input)
  for (const [name, marker] of [
    ['refCount', 'per-existing-connectable'],
    ['share', 'per-composed-shared-instance'],
    ['switchMap', 'Both branches can deliver'],
    ['take', 'A, error, then teardown'],
    ['throttle', 'A, A, B, B'],
    ['sample', 'already closed subscriber'],
    ['sequenceEqual', 'false positive']
  ]) assert.ok(pages['cards/' + name + '.md'].includes(marker), name)
  for (const card of Object.values(cards)) {
    assert.doesNotMatch(card, /Re-run pending|authored native verification pending|npm registry DNS unavailable/i)
  }
})

test('SRC-03 exposes each source with its pinned report, runtime suite and upstream spec', () => {
  const {pages} = createSite(input)
  const snapshot = 'https://github.com/' + input.manifest.repository + '/blob/' + input.manifest.commit
  for (const [name, suite, spec] of [
    ['interval', 'time-sources', 'observables/interval'],
    ['timer', 'time-sources', 'observables/timer'],
    ['animationFrames', 'animation-frames', 'observables/dom/animationFrames'],
    ['scheduled', 'scheduled', 'scheduled/scheduled'],
    ['iif', 'iif', 'observables/if']
  ]) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(card.includes('| **Source** | `rxjs:' + name + '` |'), name)
    assert.ok(card.includes('](' + snapshot + '/docs/SRC-03.md)'), name)
    assert.ok(card.includes('](' + snapshot + '/test/' + suite + '.test.ts)'), name)
    assert.ok(card.includes('](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/' + spec + '-spec.ts)'), name)
    assert.doesNotMatch(card, /\*\*(Adapter kind|Callback convention|Zero-argument result)\*\*|## Sharing profile/)
  }
})

test('SRC-03 keeps the optional timer period separate from single-tick completion', () => {
  const {pages} = createSite(input)
  for (const [name, first, repeat, scheduled] of [
    ['interval', 'after-one-period', 'every-period', 'counter-ticks'],
    ['timer', 'relative-delay-or-date', 'optional-period', 'counter-ticks'],
    ['animationFrames', 'next-host-frame', 'request-next-frame', 'host-frame-request']
  ]) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(card.includes('| **First due time** | `' + first + '` |'), name)
    assert.ok(card.includes('| **Repeat capability** | `' + repeat + '` |'), name)
    assert.ok(card.includes('| **Scheduled work** | `' + scheduled + '` |'), name)
    assert.equal(card.includes('first-tick-delivered'), name === 'timer')
    assert.equal(card.includes('nonnegative repeat period, including zero'), name === 'timer')
  }
  assert.match(pages['cards/source-scheduled.md'], /input-protocol-dependent/)
  assert.match(pages['cards/source-iif.md'], /choose-input-on-subscription/)
  assert.doesNotMatch(pages['cards/source-iif.md'], /\*\*(Scheduled work|First due time|Repeat capability)\*\*/)
})

const staticNames = ['combineLatest', 'forkJoin', 'zip', 'merge', 'concat']

test('SRC-04 indexes static and pipeable bindings separately with stable routes', () => {
  const {pages, sidebar} = createSite(input)
  const group = sidebar.find(section => section.text === 'Static coordination')
  assert.ok(group)
  const index = pages['cards/index.md']
  for (const name of staticNames) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(group.items.some(item => item.link === '/cards/source-' + name + '.html'), name)
    assert.ok(index.includes('](source-' + name + '.md) | `rxjs:' + name + '` | `source.' + name + '` |'), name)
    assert.ok(card.includes('| **Static combinator** | `rxjs:' + name + '` |'), name)
    assert.ok(card.includes('| **Topology** | N → 1 external data-flow ports |'), name)
    if (name === 'forkJoin') {
      assert.ok(!pages['cards/forkJoin.md'])
      continue
    }
    const pipeable = pages['cards/' + name + '.md']
    assert.ok(index.includes('](' + name + '.md) | `rxjs/operators:' + name + '` | `operator.' + name + '` |'), name)
    assert.ok(pipeable.includes('| **Operator** | `rxjs/operators:' + name + '` |'), name)
    assert.ok(pipeable.includes('OP-21 pipeable combination analysis'), name)
    assert.doesNotMatch(pipeable, /## Static coordination/)
  }
})

test('SRC-04 related behavior links identify both same-name bindings and the With form', () => {
  const {pages} = createSite(input)
  for (const name of ['combineLatest', 'zip', 'merge', 'concat']) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(card.includes('[rxjs/operators:' + name + '](' + name + '.md)'), name)
    assert.ok(card.includes('](' + name + 'With.md)'), name)
    for (const pipeable of [name, name + 'With']) {
      assert.ok(pages['cards/' + pipeable + '.md'].includes('[rxjs:' + name + '](source-' + name + '.md)'), pipeable)
    }
  }
})

test('SRC-04 renders coordination policies, completion and pinned evidence for every static combinator', () => {
  const {pages} = createSite(input)
  const snapshot = 'https://github.com/' + input.manifest.repository + '/blob/' + input.manifest.commit
  const suites = {
    combineLatest: 'latest-join', forkJoin: 'latest-join', zip: 'static-zip',
    merge: 'static-flatten', concat: 'static-flatten'
  }
  for (const name of staticNames) {
    const card = pages['cards/source-' + name + '.md']
    assert.doesNotMatch(card, /## Source production|The SRC family|OP-21 pipeable combination analysis/)
    const profile = card.split('## Static coordination')[1].split('## Completion profile')[0]
    assert.ok(profile.includes('| **Input set** | `fixed-static-inputs` |'), name)
    for (const field of ['Readiness', 'Emission trigger', 'Value retention', 'Subscription order',
      'Parameterization capability', 'Empty input policy', 'Single array argument', 'Cancellation policy']) {
      assert.ok(profile.includes('| **' + field + '** | `'), name + ' ' + field)
    }
    assert.doesNotMatch(profile, /`(undefined|not-classified)`/)
    assert.ok(card.includes('An input can finish while the output stays open.'), name)
    for (const path of ['docs/SRC-04.md', 'test/' + suites[name] + '.test.ts', 'test/static-coordination.test.ts']) {
      assert.ok(profile.includes('](' + snapshot + '/' + path + ')'), name + ' ' + path)
    }
  }
})

test('SRC-05 preserves root bindings, topologies and the verification links for all five cards', () => {
  const { pages } = createSite(input)
  const snapshot = 'https://github.com/' + input.manifest.repository + '/blob/' + input.manifest.commit
  for (const [name, strategy, topology, suite] of [
    ['race', 'COO.Race', 'N → 1', 'static-routing'],
    ['partition', 'VAL.Select', '1 → 2', 'static-routing'],
    ['onErrorResumeNext', 'ERR.Resume', 'N → 1', 'static-errors'],
    ['connectable', 'SHR.Connection', '1 → 1', 'connectable'],
    ['throwError', 'SRC.Error', '0 → 1', 'static-errors']
  ]) {
    const card = pages['cards/source-' + name + '.md']
    assert.ok(pages['cards/index.md'].includes('](source-' + name + '.md) | `rxjs:' + name + '` | `source.' + name + '` |'), name)
    assert.ok(card.includes('| **Topology** | ' + topology + ' external data-flow ports |'), name)
    assert.ok(card.includes('| **Strategy** | ' + strategy + ' |'), name)
    assert.ok(card.includes('](' + snapshot + '/docs/SRC-05.md)'), name)
    assert.ok(card.includes('](' + snapshot + '/test/' + suite + '.test.ts)'), name)
    assert.ok(card.includes('](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/' + name + '-spec.ts)'), name)
    assert.equal(card.includes('## Source production'), name === 'throwError', name)
    assert.doesNotMatch(card, /Five-way comparison|static-coordination\.test\.ts|\| `(undefined|not-classified)` \|/, name)
  }
})

test('SRC-05 same-name pipeables and the historical resume alias link to their canonical cards', () => {
  const { pages } = createSite(input)
  const index = pages['cards/index.md']
  for (const name of ['race', 'partition', 'onErrorResumeNext']) {
    const alias = name === 'onErrorResumeNext'
    const canonical = alias ? 'onErrorResumeNextWith' : name
    const binding = 'rxjs/operators:' + name
    const root = pages['cards/source-' + name + '.md']
    const pipeable = pages['cards/' + canonical + '.md']
    assert.ok(root.includes('[' + binding + '](' + canonical + '.md)'), name)
    assert.ok(pipeable.includes('[rxjs:' + name + '](source-' + name + '.md)'), name)
    assert.ok(pipeable.includes('`' + binding + '`'), name)
    assert.ok(index.includes('`' + binding + '`' + (alias ? ' (alias)' : '') + ' | `operator.' + canonical + '` |'), name)
  }
  assert.ok(!pages['cards/onErrorResumeNext.md'])
  assert.doesNotMatch(pages['cards/source-onErrorResumeNext.md'], /Exact historical API aliases/)
})

test('SRC-05 separates the first winner, independent branches, continuation, manual sharing and failure', () => {
  const { pages } = createSite(input)
  const card = name => pages['cards/source-' + name + '.md']
  for (const name of ['race', 'onErrorResumeNext']) {
    for (const field of ['Readiness', 'Emission trigger', 'Subscription order', 'Empty input policy', 'Single array argument']) {
      assert.ok(card(name).includes('| **' + field + '** | `'), name + ' ' + field)
    }
  }
  assert.doesNotMatch(card('race'), /An input can finish while the output stays open/)
  assert.match(card('partition'), /## Static routing/)
  assert.doesNotMatch(card('partition'), /## Sharing profile|## Static coordination/)
  assert.match(card('onErrorResumeNext'), /## Recovery and repetition profile/)
  assert.match(card('onErrorResumeNext'), /\| \*\*Trigger\*\* \| `error-or-complete` \|/)
  assert.match(card('connectable'), /## Sharing profile/)
  assert.match(card('connectable'), /\| \*\*Activation\*\* \| `explicit-connect` \|/)
  assert.match(card('connectable'), /`resetOnDisconnect: false`/)
  assert.doesNotMatch(card('connectable'), /bound function|first subscription that reaches the producer|OP-20 explicit activation analysis/)
  assert.match(card('throwError').split('## Completion profile')[1], /no normal completion/)
})

test('SRC-06 indexes the qualified package exports and pins their own report, test suites and upstream specs', () => {
  const { pages } = createSite(input)
  const snapshot = 'https://github.com/' + input.manifest.repository + '/blob/' + input.manifest.commit
  for (const [binding, strategy, suite, spec] of [
    ['rxjs/ajax:ajax', 'XhrRequest', 'ajax', 'dom/ajax'],
    ['rxjs/fetch:fromFetch', 'FetchRequest', 'from-fetch', 'dom/fetch'],
    ['rxjs/webSocket:webSocket', 'SocketSession', 'web-socket', 'dom/webSocket'],
    ['rxjs:empty', 'Empty', 'silent-sources', 'empty'],
    ['rxjs:never', 'Never', 'silent-sources', 'never']
  ]) {
    const name = binding.split(':')[1]
    const file = 'source-' + name + '.md'
    const card = pages['cards/' + file]
    assert.ok(pages['cards/index.md'].includes('](' + file + ') | `' + binding + '` | `source.' + name + '` |'), binding)
    assert.ok(card.includes('| **Source** | `' + binding + '` |'), binding)
    assert.ok(card.includes('| **Strategy** | SRC.' + strategy + ' |'), binding)
    assert.ok(card.includes('| **Topology** | 0 → 1 external data-flow ports |'), binding)
    assert.ok(card.includes('](' + snapshot + '/docs/SRC-06.md)'), binding)
    assert.ok(card.includes('](' + snapshot + '/test/' + suite + '.test.ts)'), binding)
    assert.ok(card.includes('](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/' + spec + '-spec.ts)'), binding)
    assert.doesNotMatch(card, /Exact historical API aliases|\| `(undefined|not-classified)` \|/, binding)
  }
})

test('SRC-06 separates the three response policies and reserves live connection sharing for the socket', () => {
  const { pages } = createSite(input)
  const policies = new Set()
  for (const [name, adapter] of [['ajax', 'xhr'], ['fromFetch', 'fetch'], ['webSocket', 'web-socket']]) {
    const card = pages['cards/source-' + name + '.md']
    const production = card.split('## Source production')[1].split('## Completion profile')[0]
    assert.ok(production.includes('| **Adapter kind** | `' + adapter + '` |'), name)
    const policy = production.match(/\| \*\*Response policy\*\* \| `([^`]+)` \|/)
    assert.ok(policy, name)
    policies.add(policy[1])
    assert.doesNotMatch(production, /\*\*(Callback convention|Zero-argument result)\*\*/, name)
    assert.equal(card.includes('## Sharing profile'), name === 'webSocket', name)
  }
  assert.equal(policies.size, 3)
  const sharing = pages['cards/source-webSocket.md'].split('## Sharing profile')[1].split('## Domain examples')[0]
  assert.match(sharing, /WebSocketSubject/)
  assert.doesNotMatch(sharing, /bound function|replay its successful result|does not abort the underlying work/)
  for (const label of ['Activation', 'Zero-consumer policy', 'Replay policy']) {
    assert.ok(sharing.includes('| **' + label + '** | `'), label)
  }
})

test('SRC-06 distinguishes deprecated silent factories from their constants and limits upstream NEVER evidence', () => {
  const { pages } = createSite(input)
  for (const name of ['empty', 'never']) {
    const card = pages['cards/source-' + name + '.md']
    const production = card.split('## Source production')[1].split('## Completion profile')[0]
    assert.match(production, /deprecated/i)
    assert.ok(production.includes('`' + name + '()`'))
    assert.ok(production.includes('`' + name.toUpperCase() + '`'))
    assert.doesNotMatch(production, /\*\*(Adapter kind|Response policy)\*\*/)
    assert.equal(production.includes('`scheduled([], scheduler)`'), name === 'empty')
  }
  const reference = pages['cards/source-never.md'].split('## Provenance')[1]
    .split('\n').find(line => line.includes('/observables/never-spec.ts'))
  assert.ok(reference?.includes('`NEVER`') && reference.includes('`never()`'))
})

test('SRC-07 keeps constant card routes distinct on case-insensitive filesystems and preserves exact bindings', () => {
  const { pages, sidebar } = createSite(input)
  const links = sidebar.slice(1).flatMap(group => group.items.map(item => item.link.toLowerCase()))
  assert.equal(new Set(links).size, links.length)
  const snapshot = 'https://github.com/' + input.manifest.repository + '/blob/' + input.manifest.commit
  for (const [name,file,strategy,spec] of [
    ['pairs','source-pairs.md','ObjectEntries','pairs'],
    ['EMPTY','source-constant-empty.md','EmptyConstant','empty'],
    ['NEVER','source-constant-never.md','NeverConstant','never']
  ]) {
    const card = pages['cards/' + file]
    const kind = name === 'pairs' ? 'Source' : 'Source constant'
    assert.ok(card.includes('| **' + kind + '** | `rxjs:' + name + '` |'))
    assert.ok(pages['cards/index.md'].includes('](' + file + ') | `rxjs:' + name + '` | `source.' + name + '` |'))
    assert.ok(card.includes('| **Strategy** | SRC.' + strategy + ' |'))
    assert.ok(card.includes('](' + snapshot + '/docs/SRC-07.md)'))
    assert.ok(card.includes('](' + snapshot + '/test/compatibility-sources.test.ts)'))
    assert.ok(card.includes('](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/' + spec + '-spec.ts)'))
    assert.doesNotMatch(card, /Exact historical API aliases|\| `(undefined|not-classified)` \|/)
  }
  assert.ok(pages['cards/source-empty.md'].includes('](source-constant-empty.md)'))
  assert.ok(pages['cards/source-never.md'].includes('](source-constant-never.md)'))
})

test('SRC-07 teaches capture timing, cancellation and constant completion independently', () => {
  const { pages } = createSite(input)
  const pair = pages['cards/source-pairs.md']
  assert.match(pair, /Object\.entries\(obj\).*factory call/)
  assert.match(pair, /shallow/)
  assert.match(pair, /before an Observable is returned/)
  assert.match(pair, /defer\(\(\) => from\(Object\.entries\(obj\)\)\)/)
  assert.match(pair, /\| \*\*Production policy\*\* \| `snapshot-object-entries` \|/)
  const empty = pages['cards/source-constant-empty.md']
  const never = pages['cards/source-constant-never.md']
  assert.match(empty, /\| \*\*Condition\*\* \| `immediate-on-subscription` \|/)
  assert.match(never, /\| \*\*Condition\*\* \| `notApplicable` \|/)
  for (const card of [empty,never]) {
    assert.match(card, /without parentheses/)
    assert.doesNotMatch(card, /## Sharing profile|## Temporal behavior profile/)
  }
  assert.match(empty, /\]\(source-constant-never\.md\)/)
  assert.match(never, /\]\(source-constant-empty\.md\)/)
})
