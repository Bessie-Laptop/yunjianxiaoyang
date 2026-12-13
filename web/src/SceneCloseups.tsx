export type SceneCloseup={
  label:string;
  target:[number,number,number];
  fit:[number,number];
};

export default function SceneCloseups<View extends {label:string}>({label,views,selected,onSelect}:{
  label:string;
  views:readonly View[];
  selected:View|null;
  onSelect:(view:View|null)=>void;
}){
  return <details className="creek-inspector">
    <summary>{label} <span aria-hidden="true">＋</span></summary>
    <div>
      <div className="creek-view-buttons" role="group" aria-label="场景近景">
        <button type="button" className={selected===null?'active':undefined}
          aria-pressed={selected===null} onClick={()=>onSelect(null)}>全景</button>
        {views.map(view=><button key={view.label} type="button"
          className={selected===view?'active':undefined} aria-pressed={selected===view}
          onClick={()=>onSelect(selected===view?null:view)}>{view.label}</button>)}
      </div>
    </div>
  </details>;
}
