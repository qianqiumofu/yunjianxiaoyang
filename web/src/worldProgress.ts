import {useEffect,useState} from 'react';
import catalog from './catalog.json';

export const worlds=[
  ['bronze','吉金古墟','青铜器'],
  ['jade','玉环牧场','玉石器'],
  ['ceramic','青釉溪坞','陶瓷'],
  ['garden','锦彩芳苑','珐琅'],
  ['stone','朴石郊原','雕塑'],
] as const;

export const sheepGuideTitle='吉羊图鉴';

const discoveriesKey='sheep-discoveries';
const legacyMetSheepKey='sheep-met-in-world';
const discoveriesChanged='sheep:discoveries';
const relicIds=new Set(catalog.map(relic=>relic.id));
export const sheepDiscoveryTotal=relicIds.size;

export function unfinishedSheepRelics(completed:readonly string[]){
  const done=new Set(completed);
  return [...relicIds].filter(id=>!done.has(id));
}

export function pickUnfinishedWorld(relics:readonly string[],current:string){
  const pending=new Set(relics);
  const candidates=worlds.filter(([, ,group])=>catalog.some(relic=>relic.group===group&&pending.has(relic.id)));
  const otherWorlds=candidates.filter(([id])=>id!==current);
  const choices=otherWorlds.length?otherWorlds:candidates;
  return choices[Math.floor(Math.random()*choices.length)]?.[0];
}
const sessionDiscoveries=new Set<string>();

function readSavedDiscoveries(key:string):string[]{
  try{
    const saved:unknown=JSON.parse(localStorage.getItem(key)??'[]');
    return Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'&&relicIds.has(id)):[];
  }catch{
    return [];
  }
}

function readDiscoveries():string[]{
  return [...new Set([
    ...readSavedDiscoveries(discoveriesKey),
    ...readSavedDiscoveries(legacyMetSheepKey),
    ...sessionDiscoveries,
  ])];
}

function recordDiscovery(id:string){
  if(!relicIds.has(id))return;
  const found=readDiscoveries();
  if(found.includes(id))return;
  const next=[...found,id];
  try{
    localStorage.setItem(discoveriesKey,JSON.stringify(next));
    sessionDiscoveries.clear();
  }catch{
    sessionDiscoveries.add(id);
  }
  window.dispatchEvent(new Event(discoveriesChanged));
}

export function useDiscoveries(){
  const [found,setFound]=useState(readDiscoveries);
  useEffect(()=>{
    const refresh=()=>setFound(readDiscoveries());
    function sync(event:StorageEvent){
      if(event.key===discoveriesKey||event.key===legacyMetSheepKey||event.key===null)refresh();
    }
    window.addEventListener(discoveriesChanged,refresh);
    window.addEventListener('storage',sync);
    refresh();
    return ()=>{
      window.removeEventListener(discoveriesChanged,refresh);
      window.removeEventListener('storage',sync);
    };
  },[]);
  return {found,recordDiscovery};
}

export function discoveryCount(found:readonly string[],group:string){
  return catalog.filter(relic=>relic.group===group&&found.includes(relic.id)).length;
}
