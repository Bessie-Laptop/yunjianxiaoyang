import * as T from 'three';

/** A folded, closed lanceolate leaf. Root is at origin and tip along +Z. */
export function creekLeaf(fern=false){
  const p:number[]=[],colors:number[]=[],indices:number[]=[],rows=12,cols=2,count=(rows+1)*(cols+1);
  for(let layer=0;layer<2;layer++)for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const t=j/rows,u=k/cols*2-1,w=.005+.23*Math.pow(Math.sin(t*Math.PI),.8)*(fern?.84+.16*Math.cos(t*Math.PI*11):1);
    p.push(u*w,.05*Math.sin(t*Math.PI)*(1-Math.abs(u))+.025*t*t-layer*.009,t);
    const shade=(layer===1?.80:.84+t*.16);colors.push(shade,shade,shade*.97);
    if(j<rows&&k<cols){const a=layer*count+j*(cols+1)+k,b=a+cols+1;if(layer===0)indices.push(a,b,a+1,a+1,b,b+1);else indices.push(a,a+1,b,a+1,b+1,b)}
  }
  const edge:number[]=[];for(let j=0;j<=rows;j++)edge.push(j*(cols+1));for(let k=1;k<=cols;k++)edge.push(rows*(cols+1)+k);for(let j=rows-1;j>=0;j--)edge.push(j*(cols+1)+cols);for(let k=cols-1;k>0;k--)edge.push(k);
  for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];indices.push(a,b,a+count,b,b+count,a+count)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
