import * as T from 'three';
/** Reference silhouette: root behind forehead, thick rounded upper arch, tapered inner curl. */
export function clayHornGeometry(side:number){
 // The reference has a broad outer arch above the skull, then a compact inward curl.
 // Root begins on the lower inner side, behind the forehead; it never passes across the face.
 const profile:[number,number,number][]=[
  [-.16,-.20,-.045],[-.23,.015,-.035],[-.17,.23,-.02],
  [.015,.315,0],[.215,.24,.015],[.29,.055,.025],
  [.225,-.12,.035],[.075,-.175,.045],[-.035,-.085,.055],
  [-.025,.035,.065],[.065,.075,.075],[.11,.015,.08]
 ];
 const points=profile.map(([x,y,z])=>new T.Vector3(side*x,y,z)); const curve=new T.CatmullRomCurve3(points),segments=96,radial=24;
 const tube=new T.TubeGeometry(curve,segments,.15,radial,false),position=tube.attributes.position;
 for(let i=0;i<position.count;i++){
  const t=Math.floor(i/(radial+1))/segments,center=curve.getPointAt(t);
  const radius=.155*Math.pow(1-t,.62)+.018*t;
  const vertex=new T.Vector3().fromBufferAttribute(position,i).sub(center).multiplyScalar(radius/.15).add(center);
  position.setXYZ(i,vertex.x,vertex.y,vertex.z);
 }
 const vertices=Array.from(position.array),indices=Array.from(tube.index!.array);
 // Seal both cut ends. The broad planar root is slightly embedded in the head.
 for(const end of [0,1]){
  const center=curve.getPointAt(end),index=vertices.length/3;vertices.push(center.x,center.y,center.z);
  const start=end*segments*(radial+1);
  for(let j=0;j<radial;j++)if(end===0)indices.push(index,start+j+1,start+j);else indices.push(index,start+j,start+j+1);
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingBox();tube.dispose();return geometry;
}






