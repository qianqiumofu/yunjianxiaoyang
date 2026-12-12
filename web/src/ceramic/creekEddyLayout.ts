import type {Point2} from '../landscape/config';
import {creekCenter,creekWidth,toWorld,waterHeight} from './config';

export const creekEddyRadius=.42;
export const creekEddyHeight=waterHeight(2.3);
export const creekWaveReach=.78;

const bankAt=(v:number,side:number)=>creekCenter(v)+side*creekWidth(v)*.985;
export const creekEddySpots=[{v:1.54,side:1},{v:2.36,side:-1},{v:3.15,side:1}].map(({v,side})=>{
  const local:Point2=[bankAt(v,side)-side*.52,v];
  return {local,point:toWorld(...local)};
});

type WaveRay={start:Point2;direction:Point2;hit?:{distance:number;point:Point2;direction:Point2}};

export function creekWaveRay(start:Point2,angle:number):WaveRay{
  const direction:Point2=[Math.cos(angle),Math.sin(angle)];
  const at=(distance:number):Point2=>[start[0]+direction[0]*distance,start[1]+direction[1]*distance];
  const wallSide=([u,v]:Point2)=>u<bankAt(v,-1)?-1:u>bankAt(v,1)?1:0;
  const steps=14;
  for(let i=1;i<=steps;i++){
    const limit=(creekWaveReach+.03)*i/steps;
    const side=wallSide(at(limit));
    if(!side)continue;
    let low=limit-(creekWaveReach+.03)/steps,high=limit;
    for(let j=0;j<12;j++){
      const mid=(low+high)/2;
      if(wallSide(at(mid)))high=mid;
      else low=mid;
    }
    const point=at(low),v=point[1];
    const slope=(bankAt(v+.02,side)-bankAt(v-.02,side))/.04;
    const normalLength=Math.hypot(1,slope);
    const nx=side/normalLength,ny=-side*slope/normalLength;
    const projection=direction[0]*nx+direction[1]*ny;
    return {start,direction,hit:{point,distance:low,direction:[
      direction[0]-2*projection*nx,direction[1]-2*projection*ny,
    ]}};
  }
  return {start,direction};
}

export function creekWavePoint(ray:WaveRay,distance:number):Point2{
  const hit=ray.hit;
  const reflected=hit&&distance>hit.distance;
  const start=reflected?hit.point:ray.start;
  const direction=reflected?hit.direction:ray.direction;
  const travel=reflected?distance-hit.distance:distance;
  const v=start[1]+direction[1]*travel;
  const u=Math.max(bankAt(v,-1),Math.min(bankAt(v,1),start[0]+direction[0]*travel));
  return toWorld(u,v);
}
