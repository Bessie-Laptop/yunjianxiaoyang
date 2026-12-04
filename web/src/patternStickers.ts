import patterns from './patterns.json';
import variants from './patternVariants.json';

export const patternPreview=(id:string)=>`./previews/patterns/${id}.webp`;
export const fullPatternImage=(src:string)=>src.replace('./patterns/','./patterns/full/').replace(/\.png$/,'.webp');

export const patternStickers=variants.map(variant=>{
  const parent=patterns.find(pattern=>pattern.id===variant.parent)!;
  return {...parent,...variant};
});

// Keep saved artwork that used a category-level sticker intact.
export const savedStickerCatalog=[...patternStickers,...patterns];

export function migratePatternProgress(ids:string[]){
  return [...new Set(ids.flatMap(id=>{
    const sticker=patternStickers.find(pattern=>pattern.id===id||pattern.parent===id);
    return sticker?[sticker.id]:[];
  }))];
}

// Offsets compensate for uneven transparent margins in the source artwork.
export const motifOffsets:Record<string,[number,number]>={
 v0:[0,-1.2],v1:[0,1.9],v2:[0,-1.1],v4:[-2,-2.2],v5:[1.2,-2.7],v6:[-3.2,-2.3],
 v7:[0.7,-7.2],v8:[0.4,-1.1],v9:[0.7,4.1],v10:[0.4,5.7],v11:[1.3,-4],
 v12:[-6.6,0.3],v13:[0.3,-0.7],v14:[-8.4,1.7],v15:[6.8,2.1],v16:[-0.5,-1.1],
 v17:[0.4,0],v18:[-9.2,0],v19:[-1.1,-3.7],v20:[7.3,0],
};
