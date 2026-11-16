import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isWalkable,pathIsClear,findRoute} from '../src/movement.ts';

test('keeps sheep on land and outside the pavilion, pond and tree trunks',()=>{
  assert.equal(isWalkable(0,0),true);
  assert.equal(isWalkable(2.1,1.25),false);
  assert.equal(isWalkable(-1.9,-2.2),false);
  assert.equal(isWalkable(-3,2.3),false);
  assert.equal(isWalkable(3.3,0),false);
});
test('rejects paths crossing water even when both endpoints are on land',()=>{
  assert.equal(isWalkable(0,2.9),true);
  assert.equal(isWalkable(3.2,-1.6),true);
  assert.equal(pathIsClear(0,2.9,3.2,-1.6),false);
});
test('allows an unobstructed path across the central lawn',()=>{
  assert.equal(pathIsClear(-1,0,0,1),true);
});
test('summons find a safe detour around the pond',()=>{
  const route=findRoute(0,2.9,3.2,-1.6);
  assert.ok(route.length>1);
  let current=[0,2.9];
  for(const next of route){assert.ok(pathIsClear(...current,...next));current=next;}
  assert.deepEqual(current,[3.2,-1.6]);
  assert.deepEqual(findRoute(0,0,2.1,1.25),[]);
});

