import {useContext,useEffect,useRef,useState} from 'react';
import catalog from './catalog.json';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import type {Point2} from './landscape/config';
import type {SheepReaction,SheepStoryCue} from './landscape/WalkingSheep';

export default function useSheepSignal(){
  const sheep=useContext(WorldSheepContext)?.sheepObjects;
  const [cue,setCue]=useState<{id:RelicSheepId;reaction:SheepReaction}|null>(null);
  const [speaker,setSpeaker]=useState<RelicSheepId|null>(null);
  const previous=useRef<RelicSheepId|null>(null);
  const heard=useRef(new Set<RelicSheepId>());
  const lastSignal=useRef(-Infinity);

  useEffect(()=>{
    if(!cue)return;
    const timer=window.setTimeout(()=>setCue(null),8000);
    return ()=>window.clearTimeout(timer);
  },[cue]);

  function signal(target:Point2){
    const now=performance.now();
    if(speaker||now-lastSignal.current<3000||!sheep?.size)return;
    const ids=[...sheep.keys()];
    const alternatives=ids.filter(id=>id!==previous.current);
    const eligible=alternatives.length?alternatives:ids;
    const unplayed=eligible.filter(id=>!heard.current.has(id));
    const pool=unplayed.length?unplayed:eligible;
    const id=pool[Math.floor(Math.random()*pool.length)];
    lastSignal.current=now;
    previous.current=id;
    setCue({id,reaction:{target,until:now+1600}});
  }

  const candidate=catalog.find(relic=>relic.id===cue?.id);
  const narrator=catalog.find(relic=>relic.id===speaker);
  const storyCue:SheepStoryCue|undefined=cue&&candidate?{id:cue.id,name:candidate.name,open:()=>{
    heard.current.add(cue.id);
    setCue(null);
    setSpeaker(cue.id);
  }}:undefined;
  return {reaction:cue?.reaction,storyCue,speaker,narrator,signal,closeStory:()=>setSpeaker(null)};
}
