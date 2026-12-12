import {boundaryDistance,insideOutline} from '../landscape/footprint';
import type {Point2} from '../landscape/config';
import {wetlandIslands,wetlandWater} from './meadowWetlandLayout';

export const stoneHearingRadius=2.3;
export const wetlandWaterHeight=.034;

export type StoneLanding={
  point:Point2;
  height:number;
  water?:Point2;
  rolls:boolean;
};

function rollIntoWater(point:Point2):Point2{
  let closest=Infinity;
  let closestIndex=0;
  wetlandWater.forEach(([x,z],index)=>{
    const distance=(x-point[0])**2+(z-point[1])**2;
    if(distance<closest){closest=distance;closestIndex=index}
  });
  const [x,z]=wetlandWater[closestIndex];
  const [ax,az]=wetlandWater[(closestIndex+wetlandWater.length-1)%wetlandWater.length];
  const [bx,bz]=wetlandWater[(closestIndex+1)%wetlandWater.length];
  const length=Math.hypot(bx-ax,bz-az);
  const nx=(bz-az)*.17/length,nz=(ax-bx)*.17/length;
  const inside:Point2=[x+nx,z+nz];
  return insideOutline(inside,wetlandWater)?inside:[x-nx,z-nz];
}

export function stoneLanding(point:Point2):StoneLanding{
  const [x,z]=point;
  const island=wetlandIslands.find(({x:cx,z:cz,rx,rz})=>((x-cx)/rx)**2+((z-cz)/rz)**2<=1);
  if(island){
    const dx=(x-island.x)/island.rx,dz=(z-island.z)/island.rz;
    const radius=Math.hypot(dx,dz);
    const angle=radius>.08?Math.atan2(dz,dx):Math.PI/2;
    const water:Point2=[
      island.x+Math.cos(angle)*(island.rx+.17),
      island.z+Math.sin(angle)*(island.rz+.17),
    ];
    return {point,height:wetlandWaterHeight+.1*Math.sqrt(Math.max(0,1-radius**2)),
      water:insideOutline(water,wetlandWater)?water:rollIntoWater(point),rolls:true};
  }
  if(insideOutline(point,wetlandWater))return {point,height:wetlandWaterHeight,water:point,rolls:false};
  if(boundaryDistance(point,wetlandWater)<=.39)return {point,height:.025,water:rollIntoWater(point),rolls:true};
  return {point,height:.018,rolls:false};
}
