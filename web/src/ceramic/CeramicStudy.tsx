import useSceneCloseupCamera from '../useSceneCloseupCamera';
import {sceneOverviewPolar,sceneOrbitMomentum} from '../scenes/sceneOverview';
import SheepFocusCamera from '../SheepFocusCamera';
import SceneCloseups,{type CloseupAngle} from '../SceneCloseups';
import WorldFirstFrame from '../WorldFirstFrame';
import SceneHeader,{WorldMapBackLink} from '../SceneHeader';
import {useEffect,useState} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import CeramicWorld from './CeramicWorld';
import {stageNames,type CeramicStage,toWorld,mainRocks,bambooGroves,creekBridge,creekCenter} from './config';
import './ceramic.css';
import CeramicLightProbe from './CeramicLightProbe';
import useSheepSignal from '../useSheepSignal';
import SheepStoryCard from '../SheepStoryCard';

type View='full'|'water'|'bamboo'|'rock';
const closeups:{id:View;label:string}[]=[{id:'water',label:'溪水'},{id:'bamboo',label:'竹林'},{id:'rock',label:'山石'}];
const closeupAngles:Record<Exclude<View,'full'>,CloseupAngle>={water:[72,26],bamboo:[62,14],rock:[90,12]};
function Camera({view,reset,onOverviewChange}:{view:View;reset:number;onOverviewChange:(changed:boolean)=>void}){
  const {size,controls}=useThree();
  const [bambooU,bambooV]=bambooGroves[0].uv;
  const targets={full:[0,.65,0],water:[...toWorld(creekCenter(creekBridge.v),creekBridge.v),.55],bamboo:[...toWorld(bambooU+.24,bambooV),3.4],rock:[...toWorld(...mainRocks[0].uv),1.4]};
  const p=targets[view],target=view==='full'?new T.Vector3(...p):new T.Vector3(p[0],p[2],p[1]);
  const az=Math.PI/4,polar=sceneOverviewPolar;
  const fit=view==='full'?[14.7*8.8/9,13*8.8/9]:view==='bamboo'?[11,7.4]:view==='water'?[7.7,4.9]:[4.4,4.5];
  useSceneCloseupCamera(view==='full'?null:view,reset,target,
    new T.Vector3(Math.sin(az)*Math.sin(polar)*24,Math.cos(polar)*24,Math.cos(az)*Math.sin(polar)*24),
    fit,view==='full'?null:closeupAngles[view],onOverviewChange);
  return <><SheepFocusCamera viewKey={view} reset={reset}/><WorldFirstFrame ready={Boolean(controls)&&size.width>0&&size.height>0}/></>;
}

export default function CeramicStudy(){
  const query=new URLSearchParams(location.search).get('stage');
  const stage:CeramicStage=stageNames.includes(query as CeramicStage)?query as CeramicStage:'complete';
  const [view,setView]=useState<View>('full'),[motion,setMotion]=useState(true),[reset,setReset]=useState(0);
  const [overviewChanged,setOverviewChanged]=useState(false);
  const resetView=()=>{setView('full');setReset(v=>v+1)};
  const {reaction,storyCue,speaker,narrator,signal,closeStory}=useSheepSignal(3.1);
  useEffect(()=>{document.title='云间寻小羊 · 青釉溪坞'},[]);
  return <div className="ceramic-study season-ceramic">
    <SceneHeader current="ceramic"/>
    <main className="creek-main">
      <Canvas orthographic shadows="soft" frameloop="demand" dpr={[1,1.5]} camera={{position:[Math.sin(sceneOverviewPolar)*24*Math.SQRT1_2,.65+Math.cos(sceneOverviewPolar)*24,Math.sin(sceneOverviewPolar)*24*Math.SQRT1_2],near:.1,far:100,zoom:60}} gl={{antialias:true,stencil:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.0}}>
        <color attach="background" args={['#edf3ed']}/><ambientLight intensity={.35}/><hemisphereLight args={['#fff7df','#718a6b',.85]}/>
        <directionalLight position={[-4,10,5]} intensity={1.95} color="#fff0cd" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-8} shadow-normalBias={.04} shadow-bias={-.0003} shadow-radius={4}/><directionalLight position={[6,5,-5]} intensity={.65} color="#cde5e6"/>
        <CeramicLightProbe/><CeramicWorld stage={stage} motion={motion} backdrop reaction={reaction} storyCue={storyCue} onCall={signal}/><OrbitControls makeDefault enablePan={false} {...sceneOrbitMomentum} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={Math.PI/4-Math.PI/3} maxAzimuthAngle={Math.PI/4+Math.PI/3} minZoom={25} maxZoom={210}/><Camera view={view} reset={reset} onOverviewChange={setOverviewChanged}/>
      </Canvas>
      <div className="creek-title"><WorldMapBackLink/><span>THE CELADON VALLEY / 03</span><h1>青釉溪坞</h1><p>竹影摇青，溪声入釉。<br/>在一方山水里，慢慢走。</p><i>雨后 · 溪谷</i></div>
      <SceneCloseups label="近看溪坞" views={closeups} selected={closeups.find(item=>item.id===view)??null} onSelect={next=>{setView(next?.id??'full')}} onOverview={resetView} overviewChanged={overviewChanged}/>
      <div className="creek-bottom"><div><span className="creek-status"/>一溪青色，两岸新篁</div><div className="creek-controls"><button aria-pressed={!motion} onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'恢复动态'}</button><span/><button onClick={resetView}>复位视角 ↺</button></div></div>
      {speaker&&narrator&&<SheepStoryCard id={speaker} name={narrator.name} onClose={closeStory}/>}
      <div className="creek-help">轻点下游的小漩涡呼唤羊羊 · 点击羊羊对话 · 拖动羊羊移动 · 拖动空白处环顾 · 滚轮缩放</div>
    </main><footer className="creek-footer"><span>青釉溪坞 · 陶瓷组</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}
