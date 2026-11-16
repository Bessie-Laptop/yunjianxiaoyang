import FixedBackdrop from './FixedBackdrop';
import GardenBackdrop from './landscape/GardenBackdrop';
import GardenLighting from './landscape/GardenLighting';
import GardenSky from './landscape/GardenSky';
import {useEffect,useState,useMemo} from 'react';
import {Canvas,useThree,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import './base-study.css';
import Landscape from './landscape/Landscape';
import {gardenStudy,studyCamera} from './landscape/config';
import {worldPoint} from './landscape/layout';
import {pathCurve} from './landscape/pathGeometry';
import {corridorPlacement} from './landscape/corridorLayout';

const AZ=studyCamera.azimuth, POLAR=studyCamera.polar;
type StudyView='full'|'lake'|'path'|'pavilion'|'corridor'|'blossom'|'peony'|'green'|'rock'|'sheep';
type PeonyAngle='normal'|'top'|'low'|'back';
function inspectionCamera(view:StudyView,peonyAngle:PeonyAngle){

  return {azimuth:AZ+(peonyAngle==='back'?Math.PI:0),polar:peonyAngle==='top'?.28:peonyAngle==='low'?1.32:peonyAngle==='back'?1:POLAR};
}
function CameraRig({angle,view,reset,peonyAngle}:{angle:number,view:StudyView,reset:number;peonyAngle:PeonyAngle}){
  const {camera,size,controls,scene}=useThree();
  const follow=useMemo(()=>({position:new T.Vector3(),delta:new T.Vector3()}),[]);
  useFrame((_,dt)=>{
    if(view!=='sheep')return;const sheep=gardenStudy.sheep?.[0];if(!sheep)return;
    const object=scene.getObjectByName(`Sheep_${sheep.id}`),ctrl=controls as unknown as {target:T.Vector3;update:()=>void}|null;if(!object||!ctrl)return;
    object.getWorldPosition(follow.position);follow.position.y+=.4;
    follow.delta.copy(follow.position).sub(ctrl.target).multiplyScalar(1-Math.exp(-Math.min(dt,.1)*4));camera.position.add(follow.delta);ctrl.target.add(follow.delta);ctrl.update();
  });
  useEffect(()=>{
    const cam=camera as T.OrthographicCamera,ctrl=controls as unknown as {target:T.Vector3;update:()=>void}|null;
    const lake=gardenStudy.lakes[0],path=gardenStudy.paths?.[0],midpoint=path?pathCurve(path).getPointAt(.5):null;
    const pavilion=gardenStudy.pavilions?.[0];
    const corridor=gardenStudy.corridors?.[0],connection=pavilion&&corridor?corridorPlacement(pavilion,corridor):null;
    const tree=gardenStudy.blossomTrees?.[0],bed=gardenStudy.peonyBeds?.[0],plant=bed?.plants[gardenStudy.peonyStudy?.plantIndex??0];
    const green=gardenStudy.greenTrees?.[0],rock=gardenStudy.lakeRocks?.[0],sheep=gardenStudy.sheep?.[0];
    const local:[number,number,number]=view==='sheep'&&sheep?[sheep.position[0],.4,sheep.position[1]]:view==='green'&&green?[green.position[0],green.height*.60,green.position[1]]:view==='rock'&&rock?[rock.position[0],rock.size[1]*.5,rock.position[1]]:view==='blossom'&&tree?[tree.position[0],tree.height*.6,tree.position[1]]:view==='peony'&&bed&&plant?[bed.position[0]+plant.position[0],plant.height,bed.position[1]+plant.position[1]]:view==='corridor'&&connection&&corridor?[connection.position[0]+connection.outward[0]*corridor.length*.45,1.1,connection.position[1]+connection.outward[1]*corridor.length*.45]:view==='pavilion'&&pavilion?[pavilion.position[0],gardenStudy.base.groundY+1.3,pavilion.position[1]]:view==='lake'&&lake?[lake.position[0],gardenStudy.base.groundY-.074,lake.position[1]]:view==='path'&&midpoint?[midpoint.x,gardenStudy.base.groundY,midpoint.z]:[0,.15,0];
    const pose=inspectionCamera(view,peonyAngle),target=new T.Vector3(...worldPoint(gardenStudy,local)),az=pose.azimuth+angle*Math.PI/180,r=18;
    const fit=view==='sheep'?[3.8,3.4]:view==='rock'?[4.4,4.4]:view==='green'?[5.5,6.2]:view==='peony'?[3.1,3.0]:view==='blossom'?[5.5,5.8]:view==='corridor'?[7,6.6]:view==='pavilion'?[6.4,6.8]:view==='lake'?[6.3,5.5]:view==='path'?[7.6,7.3]:[14.3,11.7];
    cam.position.set(target.x+r*Math.sin(pose.polar)*Math.sin(az),target.y+r*Math.cos(pose.polar),target.z+r*Math.sin(pose.polar)*Math.cos(az));cam.lookAt(target);cam.zoom=Math.min(size.width/fit[0],size.height/fit[1]);cam.updateProjectionMatrix();ctrl?.target.copy(target);ctrl?.update();
  },[angle,view,reset,peonyAngle,camera,size.width,size.height,controls]);return null;
}
export default function BaseStudy(){
  const [angle,setAngle]=useState(0),[view,setView]=useState<StudyView>('full'),[reset,setReset]=useState(0),[motion,setMotion]=useState(true),[reservations,setReservations]=useState(false);
  const [peonyAngle,setPeonyAngle]=useState<PeonyAngle>('normal');
  const cameraPose=inspectionCamera(view,peonyAngle);
  return <div className="base-study">
    <header className="study-header"><a className="study-brand">云间寻小羊<span>花影入水，羊自悠游</span></a><a className="study-stage" href="?scene=ceramic" style={{textDecoration:'none'}}>前往青釉溪坞 ↗</a></header>
    <main className="study-main"><div className="study-title"><span>THE ENAMEL GARDEN / 04</span><h1>锦彩芳苑</h1><p>一池春水，几枝花影。<br/>沿着小径，遇见珐琅小羊。</p></div>
      <Canvas style={{filter:"saturate(1.45)"}} orthographic frameloop="demand" dpr={[1,1.5]} camera={{position:[10,12,12],near:.1,far:80,zoom:65}} gl={{antialias:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.12}}>
        <color attach="background" args={['#f5f1e7']}/><ambientLight intensity={.85}/><hemisphereLight args={['#fff6dd','#a2a88f',1.1]}/><GardenLighting/><directionalLight position={[5,3,-5]} intensity={.35} color="#eef5ef"/>
        <FixedBackdrop azimuth={AZ} polar={POLAR} target={[0,.15,0]}><GardenBackdrop/></FixedBackdrop><GardenSky motion={motion}/><Landscape config={gardenStudy} motion={motion} showReservations={reservations}/><OrbitControls makeDefault target={[0,-.55,0]} enablePan={false} enableDamping={false} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={cameraPose.azimuth-Math.PI/3} maxAzimuthAngle={cameraPose.azimuth+Math.PI/3} minZoom={Math.min(35,window.innerHeight/15)} maxZoom={200}/><CameraRig angle={angle} view={view} reset={reset} peonyAngle={peonyAngle}/>
      </Canvas>
      <div className="study-caption"><i/>花木扶疏 · 湖石听水</div>
      <details className="study-inspector"><summary>细看庭院 <span>＋</span></summary><div className="inspection-content"><div className="plant-detail-buttons"><button className={view==='blossom'?'selected':''} onClick={()=>setView(v=>v==='blossom'?'full':'blossom')}>花树近景</button><button className={view==='peony'?'selected':''} onClick={()=>{setView(v=>v==='peony'?'full':'peony');setPeonyAngle('normal')}}>牡丹近景</button><button className={view==='green'?'selected':''} onClick={()=>{setView(v=>v==='green'?'full':'green');setPeonyAngle('normal')}}>绿树近景</button><button className={view==='rock'?'selected':''} onClick={()=>{setView(v=>v==='rock'?'full':'rock');setPeonyAngle('normal')}}>湖石近景</button><button className={view==='sheep'?'selected':''} onClick={()=>setView(v=>v==='sheep'?'full':'sheep')}>小羊近景</button></div>
      {<div className="peony-angle-controls" role="group" aria-label="观察方向">{([['normal','常规'],['top','俯视'],['low','低角度'],['back','背面']] as [PeonyAngle,string][]).map(([value,label])=><button key={value} className={peonyAngle===value?'selected':''} onClick={()=>{setPeonyAngle(value);setAngle(0)}}>{label}</button>)}</div>}
      </div></details><button className="reservation-toggle" aria-pressed={reservations} onClick={()=>setReservations(v=>!v)}>{reservations?'隐藏预留位置':'查看预留位置'}</button>
      <div className="study-controls" role="group" aria-label="场景观察角度"><button onClick={()=>{setAngle(-35);setPeonyAngle('normal');setReset(v=>v+1)}}>左侧</button><button onClick={()=>{setAngle(0);setPeonyAngle('normal');setReset(v=>v+1)}}>正面</button><button onClick={()=>{setAngle(35);setPeonyAngle('normal');setReset(v=>v+1)}}>右侧</button><span/><button className={view==='pavilion'?'selected':''} onClick={()=>setView(v=>v==='pavilion'?'full':'pavilion')}>{view==='pavilion'?'回到全景':'亭子近景'}</button><button className={view==='corridor'?'selected':''} onClick={()=>setView(v=>v==='corridor'?'full':'corridor')}>回廊近景</button><button className={view==='path'?'selected':''} onClick={()=>setView(v=>v==='path'?'full':'path')}>小径近景</button><button className={view==='lake'?'selected':''} onClick={()=>setView(v=>v==='lake'?'full':'lake')}>湖边近景</button><button aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'恢复动态'}</button><button onClick={()=>{setAngle(0);setView('full');setPeonyAngle('normal');setReset(v=>v+1)}} aria-label="复位视角">↺</button></div>
      <div className="study-help">点击青蛙跳荷叶 · 拖动环顾与俯仰 · 滚轮缩放</div>
    </main><footer className="study-footer"><span>花木 / 湖石 / 珐琅 / 春水</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}




