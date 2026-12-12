import {createContext} from 'react';
import type {Object3D} from 'three';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';

export type SceneSheep={object:Object3D;scale:number};

export const WorldSheepContext=createContext<{
  highlighted:RelicSheepId|null;
  focused:RelicSheepId|null;
  setStoryFocus:(id:RelicSheepId|null)=>void;
  sheepObjects:Map<RelicSheepId,SceneSheep>;
  meet:(id:RelicSheepId)=>void;
}|null>(null);
