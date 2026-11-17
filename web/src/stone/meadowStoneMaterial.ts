import * as T from 'three';
export function meadowStoneMaterial(){
    const m=new T.MeshStandardMaterial({color:'#c6bca8',vertexColors:true,roughness:.96});
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 stonePosition;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstonePosition=position;');
      shader.fragmentShader=`varying vec3 stonePosition;
float stoneHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float stoneNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(stoneHash(i),stoneHash(i+vec3(1,0,0)),f.x),mix(stoneHash(i+vec3(0,1,0)),stoneHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(stoneHash(i+vec3(0,0,1)),stoneHash(i+vec3(1,0,1)),f.x),mix(stoneHash(i+vec3(0,1,1)),stoneHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float stoneVein(vec3 p){return pow(abs(sin(p.x*17.+p.z*11.+stoneNoise(vec3(p.x*4.,p.y*1.1,p.z*4.))*2.)),12.);}
`+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
float mineral=stoneNoise(stonePosition*28.);
float vein=stoneVein(stonePosition);
diffuseColor.rgb*=.95-vein*.18+(mineral-.5)*.13;
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.88,.92),vein*.28);`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
float relief=.009*stoneNoise(stonePosition*22.)+.014*stoneVein(stonePosition);
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
vec3 r1=cross(sy,normal),r2=cross(normal,sx);
float determinant=dot(sx,r1);
normal=normalize(abs(determinant)*normal-sign(determinant)*(dFdx(relief)*r1+dFdy(relief)*r2));`);
    };m.customProgramCacheKey=()=> 'meadow-weathered-stone-v1';return m;

}
