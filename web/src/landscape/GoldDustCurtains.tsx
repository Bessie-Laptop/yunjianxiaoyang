import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import type {BaseConfig} from './config';
import {random} from './layout';

const fallHeight=2.97;
const alignRockSource=`
  uniform float rockDepth;
  vec3 rockSource(vec3 p){
    if(rockDepth<=0.0)return p;
    float t=clamp(.20/rockDepth,0.0,1.0);
    float a=atan(p.z,p.x);
    float relief=sin(t*3.14159265);
    float shape=1.0-pow(t,1.23)+relief*(.08*sin(a*3.0+t*5.8)+.054*cos(a*7.0-t*5.5));
    p.xz=p.xz*shape+normalize(p.xz)*(.045+relief*.18)+vec2(.46,-.28)*t*t;
    return p;
  }
`;

export default function GoldDustCurtains({base,motion}:{base:BaseConfig;motion:boolean}){
  const rockDepth=base.foundation==='rock'?base.depth+base.groundY:0;
  const uniforms=useMemo(()=>({time:{value:0},pixelRatio:{value:1},rockDepth:{value:rockDepth}}),[rockDepth]);
  const curtains=useRef<T.Group>(null);
  const time=useRef(0);
  const [width,depth]=base.size;
  const planes=useMemo(()=>[0,1,2,3].map(side=>{
    const alongX=side%2===0;
    const sign=side<2?1:-1;
    const plane=new T.PlaneGeometry(alongX?width:depth,fallHeight,96,24);
    if(!alongX)plane.rotateY(Math.PI/2);
    return plane.translate(alongX?0:sign*(width/2+.012),-fallHeight/2,alongX?sign*(depth/2+.012):0);
  }),[width,depth]);
  useEffect(()=>()=>planes.forEach(plane=>plane.dispose()),[planes]);
  const geometry=useMemo(()=>{
    const positions:number[]=[],traits:number[]=[];
    const strands=232,grains=112;
    const addStrand=(x:number,z:number,seed:number)=>{
      const length=1.75+random(seed*17+3)*1.22;
      const speed=.30+random(seed*23+9)*.19;
      for(let grain=0;grain<grains;grain++){
        const id=seed*grains+grain;
        positions.push(x,0,z);
        traits.push((grain+random(id*19+11))/grains,length,speed,random(id*31+27));
      }
    };
    for(let side=0;side<4;side++)for(let strand=0;strand<strands;strand++){
      const seed=side*strands+strand;
      const along=(strand+.15+random(seed*11+5)*.7)/strands-.5;
      const outside=.008+random(seed*13+19)*.055;
      const sign=side<2?1:-1;
      const x=side%2===0?sign*(width/2+outside):along*width;
      const z=side%2===0?along*depth:sign*(depth/2+outside);
      addStrand(x,z,seed);
    }
    const cornerStrands=12;
    for(let corner=0;corner<4;corner++)for(let strand=0;strand<cornerStrands;strand++){
      const seed=4*strands+corner*cornerStrands+strand;
      const angle=(strand+.5)/cornerStrands*Math.PI/2;
      const radius=.01+random(seed*13+19)*.075;
      const x=(corner%2?1:-1)*(width/2+Math.cos(angle)*radius);
      const z=(corner<2?1:-1)*(depth/2+Math.sin(angle)*radius);
      addStrand(x,z,seed);
    }
    const points=new T.BufferGeometry();
    points.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    points.setAttribute('traits',new T.Float32BufferAttribute(traits,4));
    return points;
  },[width,depth]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame(({gl,invalidate},dt)=>{
    if(!curtains.current)return;
    if(motion)time.current+=Math.min(dt,.05)*.62;
    const pixelRatio=gl.getPixelRatio();
    for(const child of curtains.current.children){
      const {material}=child as T.Mesh<T.BufferGeometry,T.ShaderMaterial>;
      material.uniforms.time.value=time.current;
      material.uniforms.pixelRatio.value=pixelRatio;
    }
    if(motion)invalidate();
  });

  return <group ref={curtains} name="GoldDustCurtains" position-y={base.groundY-.20}>
    {planes.map((plane,side)=>
      <mesh key={side} geometry={plane} renderOrder={-1} frustumCulled={false}>
        <shaderMaterial uniforms={uniforms} transparent depthWrite={false} side={T.DoubleSide}
          vertexShader={`${alignRockSource}
            varying vec2 curtainUv;
            void main(){
              curtainUv=uv;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(rockSource(position),1.0);
            }
          `}
          fragmentShader={`
            uniform float time;
            varying vec2 curtainUv;
            void main(){
              float fall=1.0-curtainUv.y;
              float column=curtainUv.x*170.0;
              float strand=floor(column);
              float seed=fract(sin(strand*91.73)*41753.71);
              float filament=1.0-smoothstep(.08,.43,abs(fract(column)-.5));
              float end=.60+.39*seed;
              float fade=1.0-smoothstep(end-.27,end,fall);
              float speed=5.8+seed*3.2;
              float traveling=.5+.5*sin(fall*31.0-time*speed+seed*12.0);
              float alpha=filament*fade*(.11+.10*traveling);
              vec3 gold=mix(vec3(.89,.43,.032),vec3(1.0,.92,.54),.35+traveling*.12);
              gl_FragColor=vec4(gold,alpha);
              #include <colorspace_fragment>
            }
          `}/>
      </mesh>)}
    <points geometry={geometry} frustumCulled={false}>
    <shaderMaterial uniforms={uniforms} transparent depthWrite={false}
      vertexShader={`${alignRockSource}
        attribute vec4 traits;
        uniform float time;
        uniform float pixelRatio;
        varying float density;
        varying float tracer;
        void main(){
          tracer=step(.994,traits.w);
          float age=fract(traits.x+time*traits.z*(1.0+tracer*.42));
          float fall=pow(age,1.26);
          density=smoothstep(0.0,.018,age)*(1.0-smoothstep(.32,1.0,age))*(.67+traits.w*.33);
          vec3 p=position;
          p.y-=fall*traits.y;
          gl_PointSize=pixelRatio*(2.2+fall*.72+traits.w*.85+tracer*5.0);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(rockSource(p),1.0);
        }
      `}
      fragmentShader={`
        varying float density;
        varying float tracer;
        void main(){
          vec2 p=abs(gl_PointCoord-.5);
          float core=1.0-smoothstep(.10,.49,length(p*mix(vec2(1.70,.92),vec2(4.6,1.0),tracer)));
          vec3 gold=mix(vec3(.92,.44,.025),vec3(1.0,.94,.66),min(1.0,core*.62+tracer*.30));
          gl_FragColor=vec4(gold,min(1.0,density*(1.0+tracer*.55))*core);
          #include <colorspace_fragment>
        }
      `}/>
    </points>
  </group>;
}
