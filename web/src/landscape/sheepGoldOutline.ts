import {useLayoutEffect,type RefObject} from 'react';
import * as T from 'three';

export function useSheepGoldOutline(group:RefObject<T.Group|null>,geometry?:T.BufferGeometry){
  useLayoutEffect(()=>{
    const meshes:T.Mesh[]=[];
    group.current?.traverse(object=>{if(object instanceof T.Mesh)meshes.push(object)});
    const cleanup=meshes.flatMap(mesh=>{
      const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
      for(const material of materials){
        material.stencilWrite=true;
        material.stencilRef=1;
        material.stencilZPass=T.ReplaceStencilOp;
      }
      return [[.068,.105],[.032,.42]].map(([width,opacity],index)=>{
        const material=new T.MeshBasicMaterial({
          color:'#ffc344',transparent:true,opacity,side:T.BackSide,depthWrite:false,toneMapped:false,
          stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,
        });
        const depth=mesh.customDepthMaterial;
        material.customProgramCacheKey=()=>`sheep-gold-outline-${index}-${depth?.customProgramCacheKey()??'static'}`;
        material.onBeforeCompile=(shader,renderer)=>{
          depth?.onBeforeCompile(shader,renderer);
          shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
            #include <project_vertex>
            vec2 sheepOutlineNormal=(normalMatrix*normal).xy;
            mvPosition.xy+=sheepOutlineNormal/max(length(sheepOutlineNormal),.3)*${width};
            gl_Position=projectionMatrix*mvPosition;
          `);
        };
        const outline=new T.Mesh(mesh.geometry,material);
        outline.userData.isSheepGoldOutline=true;
        outline.visible=false;
        outline.renderOrder=2+index;
        outline.raycast=()=>{};
        mesh.add(outline);
        return ()=>{
          mesh.remove(outline);
          material.dispose();
        };
      });
    });
    return ()=>cleanup.forEach(remove=>remove());
  },[group,geometry]);
}
