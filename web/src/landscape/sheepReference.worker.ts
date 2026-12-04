import {buildSheepReference} from './sheepReferenceGeometry';
import type {RelicSheepId} from './catalogSheepProfiles';

export type SheepReferenceRequest={id:RelicSheepId;url:string};
export type SheepReferenceResult={
  id:RelicSheepId;
  geometry:ReturnType<ReturnType<typeof buildSheepReference>['geometry']['toJSON']>;
  texture:ImageData;
  ends:ImageData;
  modelHeight:number;
};

self.onmessage=async ({data:{id,url}}:MessageEvent<SheepReferenceRequest>)=>{
  try {
    const response=await fetch(url);
    if(!response.ok)throw new Error(`Reference image HTTP ${response.status}`);
    const image=await createImageBitmap(await response.blob());
    try {
      const result=buildSheepReference(id,image);
      const pixels=(canvas:OffscreenCanvas)=>canvas.getContext('2d')!
        .getImageData(0,0,canvas.width,canvas.height);
      const texture=pixels(result.texture.image);
      const ends=pixels(result.ends.image);
      const data:SheepReferenceResult={id,geometry:result.geometry.toJSON(),texture,ends,modelHeight:result.modelHeight};
      self.postMessage(data,{transfer:[texture.data.buffer,ends.data.buffer]});
    } finally {
      image.close();
    }
  } catch {
    self.postMessage({id,error:true});
  }
};
