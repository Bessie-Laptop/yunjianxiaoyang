import catalog from './catalog.json';
import {sheepArt} from './DiscoverCarousel';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import {worlds} from './worldProgress';

const images = new Map<RelicSheepId, Promise<HTMLImageElement>>();

export function sceneSheepIds(scene: string) {
  const category = worlds.find(([id]) => id === scene)?.[2];
  return catalog.filter(relic => relic.group === category).map(relic => relic.id as RelicSheepId);
}

export function loadSheepImage(id: RelicSheepId) {
  let request = images.get(id);
  if (!request) {
    const image = new Image();
    image.src = sheepArt(id);
    request = image.decode().then(() => image).catch(error => {
      images.delete(id);
      throw error;
    });
    images.set(id, request);
  }
  return request;
}

export function prefetchSceneSheep(scene: string) {
  for (const id of sceneSheepIds(scene)) {
    void loadSheepImage(id).catch(() => {});
  }
}
