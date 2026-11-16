/** Shared by the new garden mesh and gait; historical sheep keep their own rig. */
export const gardenSheepRig={
  bodyDrop:.09,
  hipY:.52,
  rootOverlap:.07,
  hoofZ:.015,
  hoofRadii:[.105,.075,.125] as const,
  hips:[[-.20,-.28],[.20,-.28],[-.20,.20],[.20,.20]] as const,
};

export function gardenSheepLegPose({x,z,phase,walking,scale,yaw,rootX,rootZ,rootY,bob,roll,height}:{x:number;z:number;phase:number;walking:boolean;scale:number;yaw:number;rootX:number;rootZ:number;rootY:number;bob:number;roll:number;height:(x:number,z:number)=>number}){
  const {hipY,hoofZ,hoofRadii:[rx,ry,rz]}=gardenSheepRig;
  const angle=walking?Math.sin(phase)*.22:0,c=Math.cos(angle),s=Math.sin(angle),cr=Math.cos(roll),sr=Math.sin(roll);
  const support=Math.hypot(sr*rx,cr*c*ry,cr*s*rz);
  const lift=walking?Math.max(0,Math.cos(phase))*.018:0;
  let reach=hipY-ry;
  // Terrain is sampled at the moving hoof, including yaw and body sway.
  // Keep the hip fixed; only the shin length and rigid hoof position change.
  for(let i=0;i<8;i++){
    const fy=hipY-reach*c-hoofZ*s,fz=z-reach*s+hoofZ*c;
    const footX=(cr*x-sr*fy)*scale,footZ=fz*scale;
    const wx=rootX+Math.cos(yaw)*footX+Math.sin(yaw)*footZ;
    const wz=rootZ-Math.sin(yaw)*footX+Math.cos(yaw)*footZ;
    reach=(sr*x+cr*(hipY-hoofZ*s)+(rootY+bob-height(wx,wz))/scale-support-lift)/(cr*c);
  }
  return {angle,reach};
}
