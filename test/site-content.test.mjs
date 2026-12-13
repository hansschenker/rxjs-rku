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
