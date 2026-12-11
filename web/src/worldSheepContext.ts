import {createContext} from 'react';
import type {Object3D} from 'three';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';

export const WorldSheepContext=createContext<{
  highlighted:RelicSheepId|null;
  focused:RelicSheepId|null;
  sheepObjects:Map<RelicSheepId,Object3D>;
  meet:(id:RelicSheepId)=>void;
}|null>(null);
