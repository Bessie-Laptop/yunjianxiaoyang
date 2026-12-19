import {useEffect,useRef} from 'react';

const textureSource=new URL('./map-materials.webp',import.meta.url).href;
type Rect=readonly [x:number,y:number,width:number,height:number];

// Rectangular swatches sampled inside the original 1536 × 1024 material regions.
const swatches={
  bronze:[6,6,541,463],
  jade:[561,6,411,462],
  porcelain:[986,6,544,463],
  stone:[6,575,758,443],
  enamel:[777,575,753,443],
} as const satisfies Record<string,Rect>;

function drawMaterial(
  context:CanvasRenderingContext2D,texture:HTMLImageElement,shape:Path2D,
  [x,y,width,height]:Rect,[sourceX,sourceY,sourceWidth,sourceHeight]:Rect,
){
  const scale=Math.max(width/sourceWidth,height/sourceHeight);
  const cropWidth=width/scale;
  const cropHeight=height/scale;
  context.save();
  context.clip(shape);
  context.drawImage(texture,
    sourceX+(sourceWidth-cropWidth)/2,sourceY+(sourceHeight-cropHeight)/2,
    cropWidth,cropHeight,x,y,width,height);
  context.restore();
}

function paintBackdrop(context:CanvasRenderingContext2D,texture:HTMLImageElement,width:number,height:number){
  const divider=Math.round(height*.525);
  const lowerSeam=Math.round(width*.502);
  const leftTop=width*.277,leftBottom=width*.3613,leftControl=width*.315;
  const rightTop=width*.737,rightBottom=width*.638,rightControl=width*.68;
  const curveHeight=divider*.53;

  const stone=new Path2D();
  stone.rect(0,divider,lowerSeam,height-divider);
  drawMaterial(context,texture,stone,[0,divider,lowerSeam,height-divider],swatches.stone);

  const enamel=new Path2D();
  enamel.rect(lowerSeam,divider,width-lowerSeam,height-divider);
  drawMaterial(context,texture,enamel,[lowerSeam,divider,width-lowerSeam,height-divider],swatches.enamel);

  // Paint jade first, under the adjoining edges, so the curved boundaries have no gaps.
  const jade=new Path2D();
  jade.rect(leftTop,0,rightTop-leftTop,divider);
  drawMaterial(context,texture,jade,[leftTop,0,rightTop-leftTop,divider],swatches.jade);
  const jadeTint=context.createLinearGradient(width*.51,0,width*.69,0);
  jadeTint.addColorStop(0,'#68865f00');
  jadeTint.addColorStop(1,'#68865f33');
  context.save();
  context.globalCompositeOperation='multiply';
  context.fillStyle=jadeTint;
  context.fill(jade);
  context.restore();

  const bronze=new Path2D();
  bronze.moveTo(0,0);
  bronze.lineTo(leftTop,0);
  bronze.quadraticCurveTo(leftControl,curveHeight,leftBottom,divider);
  bronze.lineTo(0,divider);
  bronze.closePath();
  drawMaterial(context,texture,bronze,[0,0,leftBottom,divider],swatches.bronze);

  const porcelain=new Path2D();
  porcelain.moveTo(rightTop,0);
  porcelain.lineTo(width,0);
  porcelain.lineTo(width,divider);
  porcelain.lineTo(rightBottom,divider);
  porcelain.quadraticCurveTo(rightControl,curveHeight,rightTop,0);
  porcelain.closePath();
  drawMaterial(context,texture,porcelain,[rightBottom,0,width-rightBottom,divider],swatches.porcelain);
}

export default function MapMaterialBackdrop({onReady}:{onReady:()=>void}){
  const backdrop=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const layer=backdrop.current;
    const surface=document.createElement('canvas');
    const context=surface.getContext('2d');
    if(!layer||!context){
      onReady();
      return;
    }
    const texture=new Image();
    let ready=false;

    function signalReady(){
      if(ready)return;
      ready=true;
      onReady();
    }

    function draw(){
      if(!texture.naturalWidth||!layer||!context)return;
      const ratio=Math.min(window.devicePixelRatio||1,1.5);
      const width=Math.round(layer.clientWidth*ratio);
      const height=Math.round(layer.clientHeight*ratio);
      if(!width||!height)return;
      surface.width=width;
      surface.height=height;
      paintBackdrop(context,texture,width,height);
      layer.style.backgroundImage=`url("${surface.toDataURL('image/webp',.87)}")`;
      signalReady();
    }

    const observer=new ResizeObserver(draw);
    observer.observe(layer);
    texture.onload=draw;
    texture.onerror=signalReady;
    texture.src=textureSource;
    return ()=>{
      observer.disconnect();
      texture.onload=null;
      texture.onerror=null;
    };
  },[onReady]);

  return <div ref={backdrop} className="portal-map-materials" aria-hidden="true"/>;
}
