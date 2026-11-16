import type {BaseConfig,LakeConfig,LandscapeConfig,Point2,Point3} from './config';

export const random=(n:number)=>{const s=Math.sin(n*127.1+71.7)*43758.5453;return s-Math.floor(s);};
export function basePoint(base:BaseConfig,t:number,scale=1):Point2{
  if(base.cornerPower===0){const a=t*Math.PI*2,c=Math.cos(a),s=Math.sin(a),m=Math.max(Math.abs(c),Math.abs(s));return [c/m*base.size[0]*.5*scale,s/m*base.size[1]*.5*scale];}
  const a=t*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=base.smoothOutline?1:1+.005*Math.sin(a*13)+.003*Math.sin(a*29);
  return [Math.sign(c)*Math.pow(Math.abs(c),base.cornerPower)*base.size[0]*.5*r*scale,
    Math.sign(s)*Math.pow(Math.abs(s),base.cornerPower)*base.size[1]*.5*r*scale];
}
export function shorelineRadius(lake:LakeConfig,a:number){
  const [a3,a5,a9]=lake.shoreline;return 1+a3*Math.sin(a*3+.5)+a5*Math.cos(a*5-1)+a9*Math.sin(a*9);
}
export function lakePoint(lake:LakeConfig,t:number,scale=1):Point2{
  const a=t*Math.PI*2,r=shorelineRadius(lake,a)*scale;
  const x=Math.cos(a)*lake.radii[0]*r,z=Math.sin(a)*lake.radii[1]*r,c=Math.cos(lake.rotation),s=Math.sin(lake.rotation);
  // Matches Three.js group.rotation.y; all lake parts use this same transform.
  return [lake.position[0]+c*x+s*z,lake.position[1]-s*x+c*z];
}
export function lakeUV(lake:LakeConfig,x:number,z:number):Point2{
  const dx=x-lake.position[0],dz=z-lake.position[1],c=Math.cos(lake.rotation),s=Math.sin(lake.rotation);
  return [(c*dx-s*dz)/(lake.radii[0]*2.3)+.5,(s*dx+c*dz)/(lake.radii[1]*2.3)+.5];
}
export function worldPoint(scene:LandscapeConfig,[x,y,z]:Point3):Point3{
  const c=Math.cos(scene.rotation),s=Math.sin(scene.rotation);
  return [scene.position[0]+c*x+s*z,scene.position[1]+y,scene.position[2]-s*x+c*z];
}
function contains(polygon:Point2[],[x,z]:Point2){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [xi,zi]=polygon[i],[xj,zj]=polygon[j];
    if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
  }return inside;
}
export function validateLandscape(scene:LandscapeConfig){
  const ids=new Set<string>(),holes:Point2[][]=[];
  const footprint=Array.from({length:192},(_,i)=>basePoint(scene.base,i/192,.999));
  if(scene.base.size.some(v=>v<=0)||scene.base.depth<=0)throw new Error('基座尺寸和厚度必须大于零');
  for(const lake of scene.lakes){
    if(ids.has(lake.id))throw new Error(`湖泊标识重复：${lake.id}`);ids.add(lake.id);
    if(lake.radii.some(v=>v<=0)||lake.depth<=0||lake.openingScale<=1)throw new Error(`湖泊尺寸、深度或岸坡范围无效：${lake.id}`);
    if(lake.depth>=scene.base.depth)throw new Error(`湖泊深度超过基座厚度：${lake.id}`);
    if(lake.grass.clumps<0||lake.grass.bladesPerClump<0||!lake.grass.colors.length||!lake.stones.colors.length)throw new Error(`湖边装饰配置无效：${lake.id}`);
    const bank=Array.from({length:160},(_,i)=>lakePoint(lake,i/160,lake.openingScale));
    if(bank.some(p=>!contains(footprint,p)))throw new Error(`湖岸超出基座范围：${lake.id}`);
    if(holes.some(other=>bank.some(p=>contains(other,p))||other.some(p=>contains(bank,p))))throw new Error(`湖岸互相重叠：${lake.id}`);
    holes.push(bank);
  }
}

