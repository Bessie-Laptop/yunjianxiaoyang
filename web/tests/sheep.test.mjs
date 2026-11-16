import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {sheepNavigation} from '../src/landscape/sheepNavigation.ts';

test('both original sheep start on safe ground and can choose clear walks',()=>{
  assert.deepEqual(gardenStudy.sheep.map(s=>s.model),['blue-enamel','white-enamel']);
  for(const sheep of gardenStudy.sheep){
    const n=sheepNavigation(gardenStudy,.72*sheep.scale);
    let position=sheep.position;
    assert.ok(n.valid(...position));
    for(let i=0;i<60;i++){
      const target=n.target(position,sheep.seed+i*17);
      if(target){assert.ok(n.clear(position,target));assert.ok(n.valid(...target));position=target;}
    }
    assert.ok(!n.valid(20,20));
    for(const lake of gardenStudy.lakes)assert.ok(!n.valid(...lake.position));
    for(const pavilion of gardenStudy.pavilions)assert.ok(!n.valid(...pavilion.position));
  }
});
