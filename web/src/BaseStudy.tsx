import useSceneCloseupCamera from './useSceneCloseupCamera';
import {sceneOverviewPolar,sceneOrbitMomentum} from './scenes/sceneOverview';
import SheepFocusCamera from './SheepFocusCamera';
import SceneCloseups,{type CloseupAngle} from './SceneCloseups';
import WorldFirstFrame from './WorldFirstFrame';
import SceneHeader,{WorldMapBackLink} from './SceneHeader';
import GardenLighting from './landscape/GardenLighting';
import GardenSky from './landscape/GardenSky';
import {useEffect,useState} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import './ceramic/ceramic.css';
import './base-study.css';
import Landscape from './landscape/Landscape';
import {gardenStudy} from './landscape/config';
import {worldPoint} from './landscape/layout';
import useSheepSignal from './useSheepSignal';
import SheepStoryCard from './SheepStoryCard';

const AZ=Math.PI/4, MAX_POLAR=1.38;
type StudyView='full'|'lake'|'pavilion'|'peony';
const closeups:{id:StudyView;label:string}[]=[{id:'peony',label:'牡丹'},{id:'pavilion',label:'亭子'},{id:'lake',label:'湖石'}];
const closeupAngles:Record<Exclude<StudyView,'full'>,CloseupAngle>={peony:[55,34],pavilion:[55,11],lake:[39,28]};
function CameraRig({angle,view,reset,onOverviewChange}:{angle:number,view:StudyView,reset:number,onOverviewChange:(changed:boolean)=>void}){
  const {size,controls}=useThree();
  const lake=gardenStudy.lakes[0];
  const pavilion=gardenStudy.pavilions?.[0];
  const bed=gardenStudy.peonyBeds?.find(item=>item.id==='rear-corner-peonies');
  const local:[number,number,number]=view==='peony'&&bed
    ?[bed.position[0],gardenStudy.base.groundY+.78,bed.position[1]]
    :view==='pavilion'&&pavilion?[pavilion.position[0],gardenStudy.base.groundY+1.05,pavilion.position[1]]
    :view==='lake'&&lake?[lake.position[0],gardenStudy.base.groundY+.17,lake.position[1]]
    :[0,.15,0];
  const target=new T.Vector3(...worldPoint(gardenStudy,local)),az=AZ+angle*Math.PI/180,r=18;
  if(view==='full')target.set(0,.65,0);
  const fit=view==='peony'?[3.6,2.35]:view==='pavilion'?[7.9,5.1]:view==='lake'?[8,4.9]:[14.7*8/9,13*8/9];
  const polar=sceneOverviewPolar;
  useSceneCloseupCamera(view==='full'?null:view,reset,target,
    new T.Vector3(r*Math.sin(polar)*Math.sin(az),r*Math.cos(polar),r*Math.sin(polar)*Math.cos(az)),
    fit,view==='full'?null:closeupAngles[view],onOverviewChange);
  return <><SheepFocusCamera viewKey={view} reset={reset}/><WorldFirstFrame ready={Boolean(controls)&&size.width>0&&size.height>0}/></>;
}
export default function BaseStudy(){
  const [angle,setAngle]=useState(0),[view,setView]=useState<StudyView>('full'),[reset,setReset]=useState(0),[motion,setMotion]=useState(true),[reservations,setReservations]=useState(false);
  const [overviewChanged,setOverviewChanged]=useState(false);
  const resetView=()=>{setAngle(0);setView('full');setReset(v=>v+1)};

  const {reaction,storyCue,speaker,narrator,signal,closeStory}=useSheepSignal();

  return <div className="base-study">
    <SceneHeader current="garden"/>
    <main className="study-main">
      <Canvas style={{filter:"saturate(1.50)"}} orthographic shadows="percentage" frameloop="demand" dpr={[1,1.5]} camera={{position:[Math.sin(sceneOverviewPolar)*18*Math.SQRT1_2,.65+Math.cos(sceneOverviewPolar)*18,Math.sin(sceneOverviewPolar)*18*Math.SQRT1_2],near:.1,far:80,zoom:65}} gl={{antialias:true,stencil:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.16}}>
        <color attach="background" args={['#f5f1e7']}/><ambientLight intensity={.58}/><hemisphereLight args={['#fff6dd','#a2a88f',.86]}/><GardenLighting/><directionalLight position={[5,3,-5]} intensity={.35} color="#eef5ef"/>
        <GardenSky motion={motion}/><Landscape config={gardenStudy} motion={motion} showReservations={reservations} reaction={reaction} storyCue={storyCue} onWindChime={signal}/><OrbitControls makeDefault target={[0,-.55,0]} enablePan={false} {...sceneOrbitMomentum} minPolarAngle={.25} maxPolarAngle={MAX_POLAR} minAzimuthAngle={AZ-Math.PI/3} maxAzimuthAngle={AZ+Math.PI/3} minZoom={Math.min(35,window.innerHeight/15)} maxZoom={200}/><CameraRig angle={angle} view={view} reset={reset} onOverviewChange={setOverviewChanged}/>
      </Canvas>
      <div className="creek-title"><WorldMapBackLink/><span>THE ENAMEL GARDEN / 04</span><h1>锦彩芳苑</h1><p>一池春水，几枝花影。<br/>沿着小径，遇见珐琅小羊。</p><i>暖春 · 珐琅</i></div>
      <SceneCloseups label="近看芳苑" views={closeups} selected={closeups.find(item=>item.id===view)??null} onSelect={next=>{setView(next?.id??'full')}} onOverview={resetView} overviewChanged={overviewChanged||angle!==0}/><button className="reservation-toggle" aria-pressed={reservations} onClick={()=>setReservations(v=>!v)}>{reservations?'隐藏预留位置':'查看预留位置'}</button>
      <div className="study-controls" role="group" aria-label="场景观察角度"><button onClick={()=>{setAngle(-35);setReset(v=>v+1)}}>左侧</button><button onClick={()=>{setAngle(0);setReset(v=>v+1)}}>正面</button><button onClick={()=>{setAngle(35);setReset(v=>v+1)}}>右侧</button><span/><button className={view==='pavilion'?'selected':''} onClick={()=>view==='pavilion'?resetView():setView('pavilion')}>{view==='pavilion'?'回到全景':'亭子'}</button><button className={view==='lake'?'selected':''} onClick={()=>setView(v=>v==='lake'?'full':'lake')}>湖边</button><button aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'恢复动态'}</button><button onClick={resetView} aria-label="复位视角">↺</button></div>
      {speaker&&narrator&&<SheepStoryCard id={speaker} name={narrator.name} onClose={closeStory}/>}
      <div className="study-help">摇动亭下风铃 · 点击青蛙跳荷叶 · 点击羊羊对话 · 拖动羊羊移动 · 拖动空白处环顾 · 滚轮缩放</div>
    </main><footer className="study-footer"><span>锦彩芳苑 · 珐琅组</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}
