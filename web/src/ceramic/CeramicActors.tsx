import {useMemo} from 'react';
import type {Point2} from '../landscape/config';
import type {SheepReaction,SheepStoryCue} from '../landscape/WalkingSheep';
import CatalogFlock from '../landscape/CatalogFlock';
import {ceramicSheep} from './config';
import {ceramicNavigation} from './navigation';

export default function CeramicActors({motion,reaction,storyCue}:{motion:boolean;reaction?:SheepReaction;storyCue?:SheepStoryCue}){
  const actors=useMemo(()=>new Map<string,Point2>(ceramicSheep.map(s=>[s.id,s.position])),[]),navigation=useMemo(()=>ceramicNavigation(.72*.60,actors),[actors]);
  return <CatalogFlock category="陶瓷" navigation={navigation} residents={ceramicSheep}
    halfWidth={5} actors={actors} motion={motion} reaction={reaction} storyCue={storyCue}/>;
}
