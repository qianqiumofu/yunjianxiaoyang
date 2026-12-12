import {roamingNavigation} from './roamingNavigation.ts';
import {boundaryDistance,insideOutline} from './footprint.ts';
import {meadowRubbleClearance,meadowRubblePosition,wetlandBank} from '../stone/meadowWetlandLayout.ts';
import {borderStones,jadeGrassClumps,jadeMarkers,jadeRocks,jadeShrubs,jadeTrees} from '../jade/jadeLayout.ts';

const bronzePlatforms=[
  [-2.35,-2.1,2.25,1.82],[-2.35,-.17,1.31,.50],[2.5,-2.55,2.25,.85],
  [.35,-3.55,.65,.62],[-3.45,2.45,1.2,1.1],[3.25,2.4,.96,.94],
];
export const bronzeSheepNavigation=roamingNavigation((x,z)=>
  Math.abs(x)<4.98&&Math.abs(z)<4.98&&
  bronzePlatforms.every(([cx,cz,w,d])=>Math.abs(x-cx)>w||Math.abs(z-cz)>d),
()=>.038);

const stoneObstacles=[
  [2.6,-2.6,1.82], [3.6,-1.9,1.02], [-3.1,2.6,1.25], [3.6,2.8,.94],
  [2.8,-3.8,.59],[-3.7,-3.3,.44],[4.2,-3.5,.40],
  [meadowRubblePosition[0],meadowRubblePosition[2],meadowRubbleClearance],
];
export const stoneSheepNavigation=roamingNavigation((x,z)=>
  Math.abs(x)<4.88&&Math.abs(z)<4.88&&!insideOutline([x,z],wetlandBank)&&
  boundaryDistance([x,z],wetlandBank)>.22&&
  stoneObstacles.every(([cx,cz,radius])=>Math.hypot(x-cx,z-cz)>radius),
()=>.018);

export function jadeTerrainHeight(u:number,v:number){
  return .12+.22*Math.exp(-((u+1)**2/6+(v+2.4)**2/2))+.07*Math.sin(u*.7)*Math.cos(v*.8);
}

const jadeObstacles=[
  ...jadeTrees.map(([u,v])=>[u,v,.25]),
  ...jadeShrubs.map(([u,v])=>[u,v,.39]),
  ...jadeMarkers.map(([u,v])=>[u,v,.43]),
  ...jadeRocks.map(([u,v,width])=>[u,v,width]),
  ...borderStones().map(({u,v,r})=>[u,v,r]),
  ...jadeGrassClumps().map(([u,v])=>[u,v,.22]),
];
const jadeRelicBounds=[
  [-2.25,-1.77,1.62,.40], // Upright jade ring, including the bevel and base.
  [2.45,-1.85,1.00,1.00], // Rotated jade cong, including its corners.
];
const jadeSheepClearance=.40;
const jadeLocal=(x:number,z:number)=>[(x-z)*Math.SQRT1_2,(x+z)*Math.SQRT1_2] as const;
export const jadeSheepNavigation=roamingNavigation((x,z)=>{
  const [groundU,groundV]=jadeLocal(x,z);
  // The ground is rotated, but the objects are placed using world(u,v) = [v,-u].
  const u=-z,v=x;
  return Math.abs(groundU)<4.02&&Math.abs(groundV)<4.02
    &&jadeRelicBounds.every(([a,b,halfU,halfV])=>Math.hypot(
      Math.max(0,Math.abs(u-a)-halfU),Math.max(0,Math.abs(v-b)-halfV))>jadeSheepClearance)
    &&jadeObstacles.every(([a,b,radius])=>Math.hypot(u-a,v-b)>radius+jadeSheepClearance);
},(x,z)=>jadeTerrainHeight(...jadeLocal(x,z))+.008);
