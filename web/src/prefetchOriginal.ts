const requested=new Set<string>();

export function prefetchOriginal(src:string){
  if(requested.has(src))return;
  requested.add(src);
  const image=new Image();
  image.fetchPriority='high';
  image.onerror=()=>requested.delete(src);
  image.src=src;
}
