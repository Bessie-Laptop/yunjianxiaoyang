import catalog from './catalog.json';

export const worlds=[
  ['bronze','吉金古墟','青铜器'],
  ['jade','玉环牧场','玉石器'],
  ['ceramic','青釉溪坞','陶瓷'],
  ['garden','锦彩芳苑','珐琅'],
  ['stone','朴石郊原','雕塑'],
] as const;

export const discoveriesKey='sheep-discoveries';
export const discoveriesToUnlock=2;

export function readDiscoveries():string[]{
  try{
    const saved:unknown=JSON.parse(localStorage.getItem(discoveriesKey)??'[]');
    return Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'):[];
  }catch{
    return [];
  }
}

export function discoveryCount(found:readonly string[],group:string){
  return catalog.filter(relic=>relic.group===group&&found.includes(relic.id)).length;
}
