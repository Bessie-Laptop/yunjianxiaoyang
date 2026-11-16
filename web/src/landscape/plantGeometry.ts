import * as T from 'three';

/** Closed curved surfaces; no alpha cards or zero-thickness petals. */
export function petalGeometry(leaf=false){
  const p:number[]=[],uv:number[]=[],colors:number[]=[],ix:number[]=[],rows=10,cols=8;
  const layerSize=(rows+1)*(cols+1);
  for(let layer=0;layer<2;layer++)for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const t=j/rows,u=k/cols*2-1;
    const width=.008+(leaf?.30:.48)*Math.pow(Math.sin(Math.PI*t),leaf?.9:.62);
    const cup=leaf?.12*Math.sin(Math.PI*t)+.14*t*t:.58*t*t+.12*u*u*Math.sin(Math.PI*t);
    const ruffle=leaf?0:.016*Math.sin(u*7+t*13)*t*t;
    const y=cup+ruffle+(leaf?(1-Math.abs(u))*.045*Math.sin(Math.PI*t):0)-(layer===1?.022:0);
    p.push(u*width,y,t);uv.push(k/cols,t);
    const shade=(layer===1?.69:.8+.2*t)*(leaf&&k===2?1.07:1);
      colors.push(shade,shade*(leaf?1:.98),shade*(leaf?.95:1));
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const a=j*(cols+1)+k,b=a+cols+1;ix.push(a,b,a+1,a+1,b,b+1);
    const c=a+layerSize,d=b+layerSize;ix.push(c,c+1,d,c+1,d+1,d);
  }
  const edge:number[]=[];
  for(let j=0;j<=rows;j++)edge.push(j*(cols+1));
  for(let k=1;k<=cols;k++)edge.push(rows*(cols+1)+k);
  for(let j=rows-1;j>=0;j--)edge.push(j*(cols+1)+cols);
  for(let k=cols-1;k>0;k--)edge.push(k);
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];ix.push(a,b,a+layerSize,b,b+layerSize,a+layerSize);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function blossomGeometry(){
  const n=40,p:number[]=[],uv:number[]=[],colors:number[]=[],ix:number[]=[],layerSize=1+n*2;
  for(let layer=0;layer<2;layer++){
    p.push(0,layer===0?0:-.035,0);uv.push(.5,.5);colors.push(.85,.85,.85);
    for(let ring=1;ring<=2;ring++)for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,r=(.88+.12*Math.cos(a*5))*ring*.5;
      p.push(Math.cos(a)*r,.18*r*r-(layer===1?.035:0),Math.sin(a)*r);uv.push(.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5);
      const s=layer===1?.68:.87+ring*.065;colors.push(s,s*.98,s);
    }
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=1+i,b=1+j,c=1+n+i,d=1+n+j;
    ix.push(0,b,a,a,b,c,b,d,c);
    ix.push(layerSize,layerSize+a,layerSize+b,layerSize+a,layerSize+c,layerSize+b,layerSize+b,layerSize+c,layerSize+d);
    ix.push(c,d,c+layerSize,d,d+layerSize,c+layerSize);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function taperedBranch(points:T.Vector3[],radius:number,tip:number){
  const curve=new T.CatmullRomCurve3(points),segments=16,radial=8,g=new T.TubeGeometry(curve,segments,1,radial,false),p=g.attributes.position;
  for(let j=0;j<=segments;j++){
    const center=curve.getPointAt(j/segments),r=tip+(radius-tip)*Math.pow(1-j/segments,.75);
    for(let k=0;k<=radial;k++){const i=j*(radial+1)+k;p.setXYZ(i,center.x+(p.getX(i)-center.x)*r,center.y+(p.getY(i)-center.y)*r,center.z+(p.getZ(i)-center.z)*r);}
  }g.computeVertexNormals();return g;
}
export function plantShadow(){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!,gr=g.createRadialGradient(64,64,4,64,64,61);
  gr.addColorStop(0,'#4b5e354a');gr.addColorStop(.45,'#4b5e3525');gr.addColorStop(1,'#4b5e3500');g.fillStyle=gr;g.fillRect(0,0,128,128);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

/** Broad obovate spoon petal: a narrow attachment and a rounded, wide lip.
 * The former pointed leaf-like profile is deliberately not reused for peonies.
 */
export type PeonyPetalProfile='guard'|'middle'|'inner';
export function peonyPetalGeometry(profile:PeonyPetalProfile='middle'){
  const p:number[]=[],uv:number[]=[],colors:number[]=[],ix:number[]=[],rows=20,cols=12,stride=cols+1,layerSize=(rows+1)*stride;
  for(let layer=0;layer<2;layer++)for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const t=j/rows,u=k/cols*2-1;
    const width=.01+.65*Math.sqrt(Math.max(0,Math.sin(Math.PI*t)))*(.35+.65*t);
    const z=t*(.94+.06*Math.sqrt(Math.max(0,1-u*u)));
    const bend=profile==='guard'?.02:profile==='middle'?.25:.43;
    const edge=profile==='guard'?.09:profile==='middle'?.15:.20;
    const twist=profile==='guard'?.035:profile==='middle'?.09:-.08;
    const rim=.015*Math.sin(u*8.4+.4)*Math.pow(t,5);
    const y=bend*t*t+edge*u*u*t+.08*Math.sin(t*Math.PI)*(1-u*u)+twist*u*t*t+rim-(layer===1?.04:0);
    p.push(u*width,y,z);uv.push(k/cols,t);
    const shade=layer===1?.86:.85+.15*t;
    colors.push(shade,shade*.97,shade*.99);
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const a=j*stride+k,b=a+stride;ix.push(a,b,a+1,a+1,b,b+1);
    const c=a+layerSize,d=b+layerSize;ix.push(c,c+1,d,c+1,d+1,d);
  }
  const edges:number[]=[];
  for(let j=0;j<=rows;j++)edges.push(j*stride);
  for(let k=1;k<=cols;k++)edges.push(rows*stride+k);
  for(let j=rows-1;j>=0;j--)edges.push(j*stride+cols);
  for(let k=cols-1;k>0;k--)edges.push(k);
  for(let i=0;i<edges.length;i++){const a=edges[i],b=edges[(i+1)%edges.length];ix.push(a,b,a+layerSize,b,b+layerSize,a+layerSize);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
