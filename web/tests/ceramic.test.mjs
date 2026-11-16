import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Euler} from 'three';
import {insideOutline,boundaryDistance} from '../src/landscape/footprint.ts';
import {gardenSheepRig,gardenSheepLegPose} from '../src/landscape/gardenSheepLeg.ts';
import {ceramicSheep,creekStart,creekEnd,creekCenter,creekWidth,creekBridge,toWorld,toCreek,waterHeight,terrainHeight} from '../src/ceramic/config.ts';
import {ceramicOutline,openCreekBanks,meadowGeometry,creekRibbon} from '../src/ceramic/terrainGeometry.ts';
import {bridgePlanks,bridgeSurface,ceramicSurfaceHeight} from '../src/ceramic/bridgeGeometry.ts';
import {ceramicNavigation} from '../src/ceramic/navigation.ts';

test('ceramic meadow has an open creek notch and both banks terminate exactly on the island contour',()=>{
  const banks=openCreekBanks();
  for(const bank of banks)assert.ok(boundaryDistance(bank.points.at(-1),ceramicOutline)<1e-8);
  const g=meadowGeometry(),p=g.attributes.position;
  assert.ok([...p.array,...g.attributes.normal.array].every(Number.isFinite));
  assert.ok(p.count>1000);
  for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,[u,v]=toCreek(x,z);
    assert.ok(!(v>creekStart+.1&&v<creekEnd&&Math.abs(u-creekCenter(v))<creekWidth(v)-.04),'no grass triangles cover the creek');
  }g.dispose();
});

test('winding lower creek is clipped to the same island outline without extending into space',()=>{
  const g=creekRibbon(.35,creekEnd,waterHeight(1)),p=g.attributes.position;
  let touchesEdge=0;
  for(let i=0;i<p.count;i++){
    const point=[p.getX(i),p.getZ(i)],d=boundaryDistance(point,ceramicOutline);
    assert.ok(insideOutline(point,ceramicOutline)||d<1e-5);
    if(d<1e-5)touchesEdge++;
  }
  assert.ok(touchesEdge>3);
  const centers=[1.5,2.5,3.5,4.5,5.2].map(creekCenter);
  assert.ok(Math.max(...centers)-Math.min(...centers)>.8,'tail has a visible S bend');
  g.dispose();
});

test('wooden bridge geometry shares its exact top heights with the navigation surface',()=>{
  const g=bridgePlanks(),p=g.attributes.position;
  assert.ok([...p.array].every(Number.isFinite));
  for(let i=0;i<p.count;i+=8)for(let j=0;j<4;j++){
    const x=p.getX(i+j),z=p.getZ(i+j),[u,v]=toCreek(x,z);
    assert.ok(Math.abs(p.getY(i+j)-ceramicSurfaceHeight(x,z))<1e-5);
    assert.ok(Math.abs(p.getY(i+j)-bridgeSurface(u,v))<1e-5);
  }g.dispose();
});

test('both sheep can navigate across the bridge, and ordinary creek crossings are rejected',()=>{
  const n=ceramicNavigation(),b=creekBridge,c=creekCenter(b.v),half=b.length/2+b.ramp+.07;
  const left=toWorld(c-half,b.v),right=toWorld(c+half,b.v);
  assert.ok(n.clear(left,right));
  assert.ok(!n.clear(toWorld(-2.8,2),toWorld(2.8,2)));
  for(const sheep of ceramicSheep){
    assert.ok(n.valid(...sheep.position));let position=sheep.position,crossed=false;
    const originalSide=Math.sign(toCreek(...position)[0]-c);
    for(let i=0;i<80;i++){
      const next=n.target(position,sheep.seed+i*17);if(!next)continue;
      assert.ok(n.clear(position,next));assert.ok(n.valid(...next));position=next;
      if(Math.sign(toCreek(...position)[0]-c)!==originalSide)crossed=true;
    }
    assert.ok(crossed,'each sheep can reach the opposite bank');
  }
});

test('bridge traffic yields to an existing crossing rather than sending both sheep head on',()=>{
  const b=creekBridge,c=creekCenter(b.v),half=b.length/2+b.ramp+.07;
  const a=toWorld(c-half,b.v),z=toWorld(c+half,b.v),actors=new Map([['a',a],['b',z]]),n=ceramicNavigation(.43,actors);
  const first=n.target(a,1);assert.ok(Math.hypot(first[0]-z[0],first[1]-z[1])<1e-8);
  actors.set('a',toWorld(c,b.v));
  const next=n.target(z,1);
  if(next){const [u]=toCreek(...next);assert.ok(u>c,'the opposite sheep waits on its own bank');}
  actors.set('a',z);actors.set('b',a);
  const again=n.target(a,1);assert.ok(Math.hypot(again[0]-z[0],again[1]-z[1])<1e-8,'bridge becomes available again after the crossing');
});

test('short-legged sheep keep rigid hooves supported on both bridge ramps and the arched deck',()=>{
  const rig=gardenSheepRig,b=creekBridge,c=creekCenter(b.v);
  for(const u of [-2.05,-1.75,-.8,0,.8,1.75,2.05])for(let i=0;i<24;i++)for(const [x,z] of rig.hips){
    const [rootX,rootZ]=toWorld(c+u,b.v),rootY=ceramicSurfaceHeight(rootX,rootZ),phase=i/24*Math.PI*2,scale=.6,yaw=Math.PI*.75,roll=Math.sin(phase)*.012,bob=(1-Math.cos(phase*2))*.004;
    const pose=gardenSheepLegPose({x,z,phase,walking:true,scale,yaw,rootX,rootZ,rootY,bob,roll,height:ceramicSurfaceHeight});
    assert.ok(pose.reach>.24&&pose.reach<.67);
    const hoof=new Vector3(0,-pose.reach,rig.hoofZ).applyEuler(new Euler(pose.angle,0,0)).add(new Vector3(x,rig.hipY,z)).applyEuler(new Euler(0,0,roll));
    const wx=rootX+scale*(Math.cos(yaw)*hoof.x+Math.sin(yaw)*hoof.z),wz=rootZ+scale*(-Math.sin(yaw)*hoof.x+Math.cos(yaw)*hoof.z);
    const support=Math.hypot(Math.sin(roll)*.105,Math.cos(roll)*Math.cos(pose.angle)*.075,Math.cos(roll)*Math.sin(pose.angle)*.125);
    const actual=(hoof.y-support)*scale+rootY+bob,lift=Math.max(0,Math.cos(phase))*.018*scale;
    assert.ok(Math.abs(actual-ceramicSurfaceHeight(wx,wz)-lift)<.0001,'hooves follow the ramp and bridge surface');
  }
});

test('continuous two-sheep walks complete bridge crossings with mutual avoidance enabled',()=>{
  const actors=new Map(ceramicSheep.map(s=>[s.id,[...s.position]])),n=ceramicNavigation(.432,actors);
  const states=ceramicSheep.map(s=>({...s,p:[...s.position],target:null,wait:1.2,sequence:s.seed,crossed:false,side:Math.sign(toCreek(...s.position)[0]-creekCenter(creekBridge.v))}));
  const dt=1/24;
  for(let frame=0;frame<24*240;frame++)for(const s of states){
    if(!s.target){s.wait-=dt;if(s.wait<=0){s.target=n.target(s.p,s.sequence+=17);if(!s.target)s.wait=1.2;}}
    if(s.target){
      const dx=s.target[0]-s.p[0],dz=s.target[1]-s.p[1],distance=Math.hypot(dx,dz);
      if(distance<.035){s.target=null;s.wait=1.5;}
      else{
        const step=Math.min(distance,s.speed*dt),next=[s.p[0]+dx/distance*step,s.p[1]+dz/distance*step];
        if(n.valid(...next)&&![...actors].some(([id,p])=>id!==s.id&&Math.hypot(next[0]-p[0],next[1]-p[1])<.78))s.p=next;
        else{s.target=null;s.wait=.7;}
      }
    }
    actors.set(s.id,s.p);
    const [u,v]=toCreek(...s.p);
    if(Math.sign(u-creekCenter(creekBridge.v))!==s.side&&Math.abs(v-creekBridge.v)<.2)s.crossed=true;
  }
  for(const s of states)assert.ok(s.crossed,`${s.id} completes a real crossing instead of stalling at the ramp`);
});


test('all rounded island corners meet the sod rim without an elevated floating meadow edge',()=>{
  for(const [x,z] of ceramicOutline)assert.ok(Math.abs(terrainHeight(x,z)-.045)<1e-8);
});
