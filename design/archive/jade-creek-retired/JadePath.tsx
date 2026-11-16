import {useMemo} from 'react';
import * as T from 'three';
import {toWorld,terrainHeight} from './config';
export default function JadePath(){const geometry=useMemo(()=>{const p:number[]=[],ix:number[]=[];for(let i=0;i<=100;i++){const v=3.9-i*.064,u=-1.8+.65*Math.sin(v);for(const side of [-1,1]){const [x,z]=toWorld(u+side*.25,v);p.push(x,terrainHeight(x,z)+.012,z);}if(i<100){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g},[]);return <mesh geometry={geometry} receiveShadow><meshStandardMaterial color="#d7c48a" roughness={1} side={T.DoubleSide}/></mesh>}

