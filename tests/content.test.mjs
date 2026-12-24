// node --import tsx --test tests/content.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceLinks} from '../src/data/sourceLinks.ts';
import {examCatalog} from '../src/data/examCatalog.ts';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('study links resolve to a single existing HTTPS resource',()=>{
 const all=[...sourceLinks,...examCatalog];
 const keys=[...read('Study.tsx').matchAll(/\["((?:official-|review-)[^"]+)"/g)].map(m=>m[1]);
 assert.equal(keys.length,10);
 for(const key of keys){
  const matches=all.filter(x=>x.id===key);
  assert.equal(matches.length,1,key);
  assert.equal(new URL(matches[0].url).protocol,'https:');
 }
 for(const group of [sourceLinks,examCatalog])assert.equal(new Set(group.map(x=>x.id)).size,group.length);
});
test('planner keeps private file references out of the site',()=>{
 for(const path of ['data/portfolioLinks.ts','Study.tsx','App.tsx'])
  assert.doesNotMatch(read(path),/drive\.google\.com|ownerFullName|coverImageUrl/);
});
