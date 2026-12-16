import {useState} from 'react';

export type CloseupAngle=readonly [azimuthDegrees:number,elevationDegrees:number];

export type SceneCloseup={
  label:string;
  target:[number,number,number];
  fit:[number,number];
  angle:CloseupAngle;
};

export default function SceneCloseups<View extends {label:string}>({label,views,selected,onSelect,onOverview,overviewChanged}:{
  label:string;
  views:readonly View[];
  selected:View|null;
  onSelect:(view:View|null)=>void;
  onOverview:()=>void;
  overviewChanged:boolean;
}){
  const [overviewSelected,setOverviewSelected]=useState(false);
  const overviewActive=overviewSelected&&selected===null;

  return <details className="creek-inspector">
    <summary>{label} <span aria-hidden="true">＋</span></summary>
    <div>
      <div className="creek-view-buttons" role="group" aria-label="场景近景">
        <button type="button" className={overviewActive?'active':undefined}
          aria-pressed={overviewActive} disabled={selected===null&&!overviewChanged}
          onClick={()=>{setOverviewSelected(true);onOverview()}}>全景</button>
        {views.map(view=><button key={view.label} type="button"
          className={selected===view?'active':undefined} aria-pressed={selected===view}
          onClick={()=>{setOverviewSelected(false);onSelect(selected===view?null:view)}}>{view.label}</button>)}
      </div>
    </div>
  </details>;
}
