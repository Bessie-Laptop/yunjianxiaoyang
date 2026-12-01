import {useState} from 'react';
import SceneNav from './SceneNav';
import SheepDialogue from './SheepDialogue';
import SiteBrand from './SiteBrand';
import './scene-header.css';

export default function SceneHeader({current}: {current: string}) {
  const [showMarkers,setShowMarkers]=useState(()=>localStorage.getItem('sheep-interaction-markers')!=='hidden');
  return <><header className="creek-header scene-header">
    <SiteBrand/>
    <SceneNav current={current}/>
    <div className="scene-header-actions">
      <button type="button" className="scene-marker-toggle" aria-label="显示互动光标"
        aria-pressed={showMarkers} title={showMarkers?'隐藏互动光标':'显示互动光标'}
        onClick={()=>{
          const next=!showMarkers;
          setShowMarkers(next);
          localStorage.setItem('sheep-interaction-markers',next?'visible':'hidden');
        }}>
        <span aria-hidden="true">{showMarkers?'◆':'◇'}</span> 光标
      </button>
      <a className="scene-home" href="/?tab=worlds">返回云间 ↗</a>
    </div>
  </header><SheepDialogue/></>;
}
