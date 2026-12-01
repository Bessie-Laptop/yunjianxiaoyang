import * as T from 'three';

/** Painted paving layout in island-local coordinates; continuous warm stone surface. */
export function courtyardMap(){
  const c=document.createElement('canvas');c.width=c.height=2048;
  const g=c.getContext('2d')!,n=2048,u=(v:number)=>(v/8+.5)*n;
  g.fillStyle='#e3d2b5';g.fillRect(0,0,n,n);
  // Soft painted stone variation, with no brick joints or grass patches.
  for(let i=0;i<95;i++){
    const x=(Math.sin(i*127.1)*43758.5453%1+1)%1*n,y=(Math.sin(i*71.7+9)*17321.31%1+1)%1*n;
    const r=90+i%7*29,shade=g.createRadialGradient(x,y,0,x,y,r);
    shade.addColorStop(0,i%2?'#f5eddf35':'#b3a18a18');shade.addColorStop(1,'#e3d2b500');
    g.fillStyle=shade;g.fillRect(x-r,y-r,r*2,r*2);
  }
  // Fine mineral grain and short soft scratches retain the painted stone finish.
  for(let i=0;i<105000;i++){
    const rand=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    const x=rand(i*3)*n,y=rand(i*3+1)*n,r=.5+rand(i*3+2)*1.7;
    g.fillStyle=i%3===0?'rgba(116,111,101,.15)':'rgba(242,239,229,.22)';
    g.fillRect(x,y,r,r*.7);
  }
  const route=()=>{g.beginPath();g.moveTo(u(2.4),u(4));g.bezierCurveTo(u(1.8),u(3),u(-1.7),u(2),u(-.45),u(.2));};
  // Paired pale borders enclosing an inset pebble mosaic ribbon.
  for(const offset of [-.72,.72]){
    g.save();g.translate(offset*n/8,0);route();g.strokeStyle='#baa78d';g.lineWidth=42;g.stroke();route();g.strokeStyle='#ece3d4';g.lineWidth=32;g.stroke();
    route();g.strokeStyle='#cbb89d';g.lineWidth=22;g.stroke();
    for(let i=0;i<200;i++){
      const t=i/199,mt=1-t,x=mt*mt*mt*2.4+3*mt*mt*t*1.8+3*mt*t*t*(-1.7)+t*t*t*(-.45),z=mt*mt*mt*4+3*mt*mt*t*3+3*mt*t*t*2+t*t*t*.2;
      for(let j=0;j<2;j++){g.fillStyle=j?'#efebe2':'#daceba';g.beginPath();g.ellipse(u(x)+(j?5:-5),u(z),4,7,i*.8,0,Math.PI*2);g.fill();}
    }g.restore();
  }
  // Eight-petal outlined floral roundels, as in the reference's entry paving.
  for(const [x,z,r] of [[2.05,3.35,.3],[-.3,1.4,.25],[-2.3,.2,.28]]){
    g.save();g.translate(u(x),u(z));g.strokeStyle='#b09a7e';g.lineWidth=3;
    for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.beginPath();g.ellipse(0,-r*n/16,r*n/35,r*n/18,0,0,Math.PI*2);g.stroke();g.restore();}
    for(const radius of [r*n/35,r*n/11]){g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.stroke();}g.restore();
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;return texture;
}
