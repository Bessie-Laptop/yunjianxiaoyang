import {buildSheepReference} from './sheepReferenceGeometry';
import type {RelicSheepId} from './catalogSheepProfiles';

export type SheepReferenceRequest={id:RelicSheepId;url:string;viewUrls?:[string,string,string]};
export type SheepReferenceResult={
  id:RelicSheepId;
  geometry:ReturnType<ReturnType<typeof buildSheepReference>['geometry']['toJSON']>;
  texture:ImageData;
  ends:ImageData;
  orthographic?:ImageData;
  modelHeight:number;
};

async function loadBitmap(url:string){
  const response=await fetch(url);
  if(!response.ok)throw new Error(`Reference image HTTP ${response.status}`);
  return createImageBitmap(await response.blob());
}

self.onmessage=async ({data:{id,url,viewUrls}}:MessageEvent<SheepReferenceRequest>)=>{
  const loaded=await Promise.allSettled([url,...(viewUrls??[])].map(loadBitmap));
  try {
    const [side,front,top,bottom]=loaded;
    if(side.status!=='fulfilled')throw side.reason;
    const views=front?.status==='fulfilled'&&top?.status==='fulfilled'&&bottom?.status==='fulfilled'
      ?{front:front.value,top:top.value,bottom:bottom.value}:undefined;
    const result=buildSheepReference(id,side.value,views);
    const pixels=(canvas:OffscreenCanvas)=>canvas.getContext('2d')!
      .getImageData(0,0,canvas.width,canvas.height);
    const texture=pixels(result.texture.image);
    const ends=pixels(result.ends.image);
    const orthographic=result.orthographic?pixels(result.orthographic.image):undefined;
    const data:SheepReferenceResult={id,geometry:result.geometry.toJSON(),texture,ends,orthographic,modelHeight:result.modelHeight};
    const transfer=[texture.data.buffer,ends.data.buffer];
    if(orthographic)transfer.push(orthographic.data.buffer);
    self.postMessage(data,{transfer});
  } catch {
    self.postMessage({id,error:true});
  } finally {
    for(const image of loaded)if(image.status==='fulfilled')image.value.close();
  }
};
