// Dimensions match the existing white sheep; only the hip is moved inside the torso.
export function whiteSheepLegPose({x,z,phase,walking,scale,yaw,rootX,rootZ,rootY,bob,roll,height}:{x:number;z:number;phase:number;walking:boolean;scale:number;yaw:number;rootX:number;rootZ:number;rootY:number;bob:number;roll:number;height:(x:number,z:number)=>number}){
  const angle=walking?Math.sin(phase)*.28:0,c=Math.cos(angle),s=Math.sin(angle),cr=Math.cos(roll),sr=Math.sin(roll);
  // Rotated hoof ellipsoid: compensate its lowest surface, not just its centre.
  const fy=-.43*c-.015*s,fz=-.43*s+.015*c;
  const footX=(cr*x-sr*(.5+fy))*scale,footZ=(z+fz)*scale;
  const wx=rootX+Math.cos(yaw)*footX+Math.sin(yaw)*footZ,wz=rootZ-Math.sin(yaw)*footX+Math.cos(yaw)*footZ;
  const support=Math.hypot(sr*.105,cr*c*.075,cr*s*.125);
  const lift=walking?Math.max(0,Math.cos(phase))*.035:0;
  const y=((height(wx,wz)-rootY-bob)/scale+support+lift-sr*x)/cr-fy;
  return {angle,y};
}
