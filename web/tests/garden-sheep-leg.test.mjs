import test from 'node:test';
import assert from 'node:assert/strict';
import {Euler,Vector3} from 'three';
import {gardenSheepLegPose,gardenSheepRig} from '../src/landscape/gardenSheepLeg.ts';
import {gardenStudy} from '../src/landscape/config.ts';
import {sheepNavigation} from '../src/landscape/sheepNavigation.ts';

test('new sheep keep their hips inside the lowered torso and shins overlap the body',()=>{
  const rig=gardenSheepRig;
  for(const [x,z] of rig.hips){
    const inside=(y)=> (x/.35)**2+((y-(.69-rig.bodyDrop))/.34)**2+((z+.075)/.48)**2;
    assert.ok(inside(rig.hipY)<.8,'pivot stays well inside the torso');
    for(let i=0;i<120;i++){
      const a=Math.sin(i/120*Math.PI*2)*.22;
      const top=new Vector3(0,rig.rootOverlap,0).applyEuler(new Euler(a,0,0)).add(new Vector3(x,rig.hipY,z));
      const volume=(top.x/.35)**2+((top.y-(.69-rig.bodyDrop))/.34)**2+((top.z+.075)/.48)**2;
      assert.ok(volume<.8,'upper shin stays buried throughout the stride');
    }
  }
});

test('new rigid hooves contact flat ground, slopes and actual path edges for both sheep',()=>{
  const rig=gardenSheepRig,nav=sheepNavigation(gardenStudy);
  const grounds=[{at:[0,0],height:()=>0},{at:[0,0],height:(x,z)=>.10*x+.05*z},{at:[.65,2.7],height:nav.height},{at:[.65,3.1],height:nav.height}];
  for(const sheep of gardenStudy.sheep)for(const {at:[rootX,rootZ],height} of grounds)for(const yaw of [0,.8,2.4])for(const [x,z] of rig.hips)for(let i=0;i<24;i++){
    const phase=i/24*Math.PI*2,roll=Math.sin(phase)*.012,bob=(1-Math.cos(phase*2))*.004,scale=sheep.scale,rootY=height(rootX,rootZ);
    const pose=gardenSheepLegPose({x,z,phase,walking:true,scale,yaw,rootX,rootZ,rootY,bob,roll,height});
    assert.ok(pose.reach>.24&&pose.reach<.62,'leg extension remains within the hidden overlap');
    const hoof=new Vector3(0,-pose.reach,rig.hoofZ).applyEuler(new Euler(pose.angle,0,0)).add(new Vector3(x,rig.hipY,z)).applyEuler(new Euler(0,0,roll));
    const wx=rootX+scale*(Math.cos(yaw)*hoof.x+Math.sin(yaw)*hoof.z),wz=rootZ+scale*(-Math.sin(yaw)*hoof.x+Math.cos(yaw)*hoof.z);
    // Sample the rigid hoof surface independently of the pose solver.
    let bottom=Infinity;
    for(let a=0;a<=20;a++)for(let b=0;b<40;b++){
      const u=a/20*Math.PI,v=b/40*Math.PI*2;
      const p=new Vector3(.105*Math.sin(u)*Math.cos(v),.075*Math.cos(u),.125*Math.sin(u)*Math.sin(v)).applyEuler(new Euler(pose.angle,0,0)).applyEuler(new Euler(0,0,roll));
      bottom=Math.min(bottom,(hoof.y+p.y)*scale+bob+rootY);
    }
    const lift=Math.max(0,Math.cos(phase))*.018*scale;
    assert.ok(Math.abs(bottom-height(wx,wz)-lift)<.00035,'support hoof stays on its local ground');
  }
});

test('paused sheep settle every hoof without a residual raised step',()=>{
  for(const [x,z] of gardenSheepRig.hips){
    const pose=gardenSheepLegPose({x,z,phase:1,walking:false,scale:.55,yaw:0,rootX:0,rootZ:0,rootY:0,bob:0,roll:0,height:()=>0});
    assert.equal(pose.angle,0);
    assert.ok(Math.abs(gardenSheepRig.hipY-pose.reach-.075)<1e-10);
  }
});
