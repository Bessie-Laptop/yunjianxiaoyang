import {Box3,InstancedMesh,MathUtils,Matrix4,Mesh,Quaternion,Raycaster,Vector3,type Object3D} from 'three';
import type {SceneSheep} from './worldSheepContext';

export type SheepFocusAngle={yaw:number;pitch:number};
export type SheepFocusLimits={minAzimuthAngle:number;maxAzimuthAngle:number;minPolarAngle:number;maxPolarAngle:number};

export function angleDelta(from:number,to:number){
  return Math.atan2(Math.sin(to-from),Math.cos(to-from));
}

export function sheepFocusBounds(sheep:SceneSheep){
  sheep.object.updateWorldMatrix(true,true);
  const inverse=new Matrix4().copy(sheep.object.matrixWorld).invert();
  const transform=new Matrix4(),meshBounds=new Box3(),bounds=new Box3();
  sheep.body.traverseVisible(object=>{
    if(!(object instanceof Mesh)||object.userData.isSheepGoldOutline)return;
    const geometry=object.geometry;
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    if(geometry.boundingBox)bounds.union(meshBounds.copy(geometry.boundingBox)
      .applyMatrix4(transform.multiplyMatrices(inverse,object.matrixWorld)));
  });
  if(bounds.isEmpty()){
    bounds.min.set(-.35,0,-.5).multiplyScalar(sheep.scale);
    bounds.max.set(.35,1,.5).multiplyScalar(sheep.scale);
  }
  return bounds;
}

function obstaclesFor(scene:Object3D,sheep:Object3D,layers:number){
  const obstacles:{mesh:Mesh;bounds:Box3}[]=[];
  function visit(object:Object3D){
    if(!object.visible||object===sheep||object.userData.distantBackdrop||object.userData.isSheepGoldOutline)return;
    if(object instanceof Mesh&&(object.layers.mask&layers)){
      const materials=Array.isArray(object.material)?object.material:[object.material];
      if(materials.some(material=>material.visible&&(!material.transparent||material.opacity>=.7))){
        const shape=object instanceof InstancedMesh?object:object.geometry;
        if(!shape.boundingBox)shape.computeBoundingBox();
        if(shape.boundingBox&&!shape.boundingBox.isEmpty()){
          obstacles.push({mesh:object,bounds:shape.boundingBox.clone().applyMatrix4(object.matrixWorld)});
        }
      }
    }
    object.children.forEach(visit);
  }
  visit(scene);
  return obstacles;
}

export function chooseSheepFocusAngle(
  scene:Object3D,sheep:SceneSheep,bounds:Box3,distance:number,layers:number,
  previous:SheepFocusAngle,limits:SheepFocusLimits,keepClearAngle=false,
){
  scene.updateMatrixWorld();
  const rotation=sheep.object.getWorldQuaternion(new Quaternion());
  const forward=new Vector3(0,0,1).applyQuaternion(rotation);
  const heading=Math.atan2(forward.x,forward.z);
  const {min,max}=bounds;
  const probes=[
    [.5,.88,.72],[.5,.72,.86],
    [.3,.55,.25],[.7,.55,.25],[.25,.57,.55],[.75,.57,.55],[.5,.67,.34],
    [.32,.16,.28],[.68,.16,.28],[.32,.16,.69],[.68,.16,.69],
  ].map(([x,y,z])=>new Vector3(
    MathUtils.lerp(min.x,max.x,x),MathUtils.lerp(min.y,max.y,y),MathUtils.lerp(min.z,max.z,z),
  ).applyMatrix4(sheep.object.matrixWorld));
  const obstacles=obstaclesFor(scene,sheep.object,layers);
  const raycaster=new Raycaster();
  const ray=raycaster.ray;
  const direction=new Vector3(),intersection=new Vector3();
  const hits:Parameters<Mesh['raycast']>[1]=[];
  raycaster.far=distance-.025;
  raycaster.layers.mask=layers;

  const minYaw=limits.minAzimuthAngle,maxYaw=limits.maxAzimuthAngle;
  const minPitch=Math.PI/2-limits.maxPolarAngle,maxPitch=Math.PI/2-limits.minPolarAngle;
  const current={
    yaw:MathUtils.clamp(previous.yaw,minYaw,maxYaw),
    pitch:MathUtils.clamp(previous.pitch,minPitch,maxPitch),
  };
  function countBlocked({yaw,pitch}:SheepFocusAngle,threshold:number){
    let blocked=0;
    direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    ray.direction.copy(direction).negate();
    for(const point of probes){
      ray.origin.copy(point).addScaledVector(direction,distance);
      for(const {mesh,bounds} of obstacles){
        if(!bounds.containsPoint(ray.origin)
          &&(!ray.intersectBox(bounds,intersection)||intersection.distanceToSquared(ray.origin)>raycaster.far**2))continue;
        hits.length=0;
        mesh.raycast(raycaster,hits);
        if(hits.some(hit=>{
          const material=Array.isArray(mesh.material)?mesh.material[hit.face?.materialIndex??0]:mesh.material;
          return material?.visible&&(!material.transparent||material.opacity>=.7);
        })){
          blocked++;
          break;
        }
      }
      if(blocked>=threshold)return blocked;
    }
    return blocked;
  }

  const currentBlocked=countBlocked(current,Infinity);
  if(keepClearAngle&&currentBlocked===0)return current;
  const preference=({yaw,pitch}:SheepFocusAngle)=>{
    const faceAngle=Math.abs(angleDelta(heading,yaw));
    const turning=Math.abs(angleDelta(current.yaw,yaw));
    return Math.abs(pitch-MathUtils.degToRad(20))*1.3+Math.abs(faceAngle-Math.PI/4)*.95+turning*.55;
  };
  const yawSteps=Math.max(1,Math.ceil((maxYaw-minYaw)/MathUtils.degToRad(15)));
  const pitchSteps=Math.max(1,Math.ceil((maxPitch-minPitch)/MathUtils.degToRad(12)));
  const candidates=[current];
  for(let y=0;y<=yawSteps;y++){
    const yaw=MathUtils.lerp(minYaw,maxYaw,y/yawSteps);
    for(let p=0;p<=pitchSteps;p++){
      candidates.push({yaw,pitch:MathUtils.lerp(minPitch,maxPitch,p/pitchSteps)});
    }
  }
  candidates.sort((a,b)=>preference(a)-preference(b));
  let best=current,bestBlocked=Infinity;
  for(const angle of candidates){
    const blocked=angle===current?currentBlocked:countBlocked(angle,bestBlocked);
    if(blocked>=bestBlocked)continue;
    if(blocked===0)return angle;
    best=angle;
    bestBlocked=blocked;
  }
  return best;
}
