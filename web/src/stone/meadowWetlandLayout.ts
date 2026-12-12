import {CatmullRomCurve3,Vector3} from 'three';
import type {Point2} from '../landscape/config';

export const meadowRubblePosition:[number,number,number]=[-3.18,.12,-2.72];
export const meadowRubbleClearance=1.25;

export const wetlandRippleDirection:Point2=[1,0];

const shoreline=[
  [-2.9,-2.25],[-1.9,-2.65],[-1.35,-3.55],[-.55,-3.8],[.08,-3.28],
  [-.22,-2.47],[.62,-1.8],[.58,-.98],[1.18,-.38],[1.44,.62],
  [1.02,1.2],[.35,1.31],[.62,2.1],[-.1,2.65],[-.93,2.48],
  [-1.65,1.51],[-2.53,.9],[-2.8,-.02],[-3.52,-.72],[-3.65,-1.51],
];
const curve=new CatmullRomCurve3(shoreline.map(([x,z])=>new Vector3(x,0,z)),true);
export const wetlandWater:Point2[]=curve.getPoints(120).slice(0,-1).map(({x,z})=>[x,z]);
const signedArea=wetlandWater.reduce((area,[x,z],i)=>{
  const [nx,nz]=wetlandWater[(i+1)%wetlandWater.length];
  return area+x*nz-nx*z;
},0);
export const wetlandBank:Point2[]=wetlandWater.map(([x,z],i)=>{
  const count=wetlandWater.length;
  const [px,pz]=wetlandWater[(i+count-1)%count];
  const [nx,nz]=wetlandWater[(i+1)%count];
  const dx=nx-px,dz=nz-pz;
  const offset=Math.sign(signedArea)*.16/Math.hypot(dx,dz);
  return [x+dz*offset,z-dx*offset];
});

export const wetlandIslands=[{x:-1.22,z:-.92,rx:.62,rz:.39},{x:-.65,z:1.04,rx:.43,rz:.28}];
