import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

const vertexShader=/* glsl */`
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;

const fragmentShader=/* glsl */`
  uniform float time;
  varying vec2 vUv;

  float ripple(vec2 p,float freq,float speed){
    float a=atan(p.y,p.x);
    return sin(length(p)*freq-time*speed+sin(a*7.0)*1.6);
  }

  void main(){
    vec2 p=vUv*2.0-1.0;
    float r=clamp(length(p),0.0,1.0);

    vec3 deep=vec3(0.04,0.19,0.21);
    vec3 mid=vec3(0.115,0.395,0.385);
    vec3 shallow=vec3(0.41,0.625,0.52);

    vec3 col=mix(deep,mid,smoothstep(0.0,0.72,r));
    col=mix(col,shallow,smoothstep(0.66,1.0,r));

    float band=smoothstep(0.55,1.0,ripple(p,44.0,1.35));
    col+=vec3(0.045,0.06,0.045)*band*0.5;

    float glint=pow(max(0.0,sin(p.x*13.0+time*0.8)*sin(p.y*15.0-time*0.55)),26.0);
    col+=vec3(1.0,0.96,0.82)*glint*0.30;

    float edge=smoothstep(0.90,0.995,r);
    float foam=smoothstep(0.45,0.95,ripple(p,70.0,2.4));
    col=mix(col,vec3(0.71,0.82,0.70),edge*(0.22+foam*0.26));

    gl_FragColor=vec4(col,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function FineWater(){
  const mat=useRef<T.ShaderMaterial>(null);
  useFrame(({clock})=>{if(mat.current)mat.current.uniforms.time.value=clock.elapsedTime;});
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.032,0]} receiveShadow>
    <circleGeometry args={[1.3,96]}/>
    <shaderMaterial ref={mat} uniforms={{time:{value:0}}} vertexShader={vertexShader} fragmentShader={fragmentShader}/>
  </mesh>;
}
