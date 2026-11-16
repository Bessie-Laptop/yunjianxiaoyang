export const TREE_POSITIONS = [[-3,-2.7],[2.8,-2.9],[-3,2.3],[3,-.8]];

export function isWalkable(x:number,z:number){
  if(Math.abs(x)>3.25||Math.abs(z)>3.25)return false;
  if(Math.hypot(x-2.1,z-1.25)<1.75)return false;
  if(x> -3.4 && x< -.3 && z> -3.1 && z< -.05)return false;
  if(x>-.9&&x<3&&z< -1.7)return false;
  if(Math.hypot(x-2.75,z+.4)<.85)return false;
  return !TREE_POSITIONS.some(([tx,tz])=>Math.hypot(x-tx,z-tz)<.65);
}

export function pathIsClear(x:number,z:number,tx:number,tz:number){
  const count=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.1));
  for(let i=0;i<=count;i++)if(!isWalkable(x+(tx-x)*i/count,z+(tz-z)*i/count))return false;
  return true;
}

// Small garden: a fixed navigation grid keeps summons predictable around water.
export function findRoute(x:number,z:number,tx:number,tz:number):[number,number][]{
  if(!isWalkable(x,z)||!isWalkable(tx,tz))return [];
  if(pathIsClear(x,z,tx,tz))return [[tx,tz]];
  const step=.25, nodes:[number,number][]=[];
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++)if(isWalkable(i*step,j*step))nodes.push([i*step,j*step]);
  const nearest=(px:number,pz:number)=>nodes.map((p,i)=>({i,d:Math.hypot(p[0]-px,p[1]-pz)})).sort((a,b)=>a.d-b.d).find(({i})=>pathIsClear(px,pz,...nodes[i]))?.i;
  const start=nearest(x,z),end=nearest(tx,tz);if(start===undefined||end===undefined)return [];
  const ids=new Map(nodes.map((p,i)=>[p.join(','),i])),queue=[start],prev=new Map<number,number>([[start,-1]]);
  for(let q=0;q<queue.length;q++){
    const id=queue[q];if(id===end)break;const [px,pz]=nodes[id];
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const next=ids.get([px+dx*step,pz+dz*step].join(','));
      if(next!==undefined&&!prev.has(next)&&pathIsClear(px,pz,...nodes[next])){prev.set(next,id);queue.push(next);}
    }
  }
  if(!prev.has(end))return [];
  const route:[number,number][]=[[tx,tz]];for(let id=end;id!==-1;id=prev.get(id)!)route.unshift(nodes[id]);
  const result:[number,number][]=[];let current:[number,number]=[x,z];
  while(route.length){let far=0;for(let i=0;i<route.length;i++)if(pathIsClear(...current,...route[i]))far=i;current=route[far];result.push(current);route.splice(0,far+1);}
  return result;
}
