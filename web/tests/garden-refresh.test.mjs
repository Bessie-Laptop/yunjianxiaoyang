import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {treeParts} from '../src/landscape/greenTreeGeometry.ts';
import {lakeRockGeometry,rockDistance} from '../src/landscape/lakeRockGeometry.ts';
import {sheepNavigation} from '../src/landscape/sheepNavigation.ts';

test('tree crowns and sculpted rock produce finite volume across the configured sizes',()=>{
  for(const config of gardenStudy.greenTrees){
    const tree=treeParts(config);
    assert.ok(tree.masses.length>40);
    for(const part of [...tree.masses,...tree.leaves])assert.ok([...part.position,...part.scale].every(Number.isFinite));
    assert.ok([...tree.wood.attributes.position.array].every(Number.isFinite));tree.wood.dispose();
  }
  const rock=lakeRockGeometry(gardenStudy.lakeRocks[0]);
  assert.ok(rock.attributes.position.count>1000);
  assert.ok([...rock.attributes.position.array,...rock.attributes.normal.array].every(Number.isFinite));
  assert.ok(rock.boundingBox.min.y<.01&&rock.boundingBox.min.y>-.1);rock.dispose();
});

test('large rock opening removes volume through its full depth, with solid feet below',()=>{
  for(const v of [-.2,0,.2]){
    const x=.833*(-.10)+.553*v,z=-.553*(-.10)+.833*v;
    assert.ok(rockDistance(x,-.16,z)>0);
  }
  assert.ok(rockDistance(0,-.75,0)<0);
});

test('stone lanterns block walks while both sheep retain reachable destinations',()=>{
  const nav=sheepNavigation(gardenStudy,.72*.55);
  for(const lamp of gardenStudy.lanterns)assert.equal(nav.valid(...lamp.position),false);
  for(const sheep of gardenStudy.sheep){
    assert.ok(nav.valid(...sheep.position));
    assert.ok(Array.from({length:20},(_,i)=>nav.target(sheep.position,sheep.seed+i*17)).some(Boolean));
  }
});
