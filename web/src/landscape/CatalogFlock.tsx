import {useMemo} from 'react';
import catalog from '../catalog.json';
import type {RelicSheepId} from './catalogSheepProfiles';
import type {Point2,SheepConfig} from './config';
import {placeCatalogSheep,type RoamingNavigation} from './roamingNavigation';
import WalkingSheep,{type SheepReaction,type SheepStoryCue,type SheepStop} from './WalkingSheep';

const noResidents:readonly SheepConfig[]=[];

export default function CatalogFlock({category,navigation,halfWidth,motion=true,residents=noResidents,scale=.55,speedMultiplier=1,actors:sharedActors,reaction,storyCue,stop}:{
  category:string;navigation:RoamingNavigation;halfWidth:number;motion?:boolean;residents?:readonly SheepConfig[];
  scale?:number;speedMultiplier?:number;actors?:Map<string,Point2>;reaction?:SheepReaction;storyCue?:SheepStoryCue;stop?:SheepStop;
}){
  const configs=useMemo(()=>{
    const ids=catalog.filter(item=>item.group===category&&!residents.some(sheep=>sheep.relicId===item.id))
      .map(item=>item.id as RelicSheepId);
    const sizeFactor=ids.length+residents.length<=4?1.08:1;
    const existing=residents.map(sheep=>({...sheep,scale:sheep.scale*sizeFactor}));
    return [...existing,...placeCatalogSheep(ids,navigation,halfWidth,residents.map(sheep=>sheep.position),scale*sizeFactor)].map(config=>({...config,speed:config.speed*speedMultiplier}));
  },[category,navigation,halfWidth,residents,scale,speedMultiplier]);
  const actors=useMemo(()=>{
    const positions=sharedActors??new Map<string,Point2>();
    configs.forEach(config=>positions.set(config.id,config.position));
    return positions;
  },[configs,sharedActors]);

  return <group name="CatalogFlock">
    {configs.map(config=><WalkingSheep key={config.id} config={config} navigationOverride={navigation}
      actors={actors} motion={motion} driveFrames={false} reaction={reaction} storyCue={storyCue} stop={stop}/>)}
  </group>;
}
