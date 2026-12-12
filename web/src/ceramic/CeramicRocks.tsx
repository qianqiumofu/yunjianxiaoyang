import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {random} from '../landscape/layout';
import {insideOutline,groundOutline} from '../landscape/footprint';
import {ceramicBase} from './config';
const outline=groundOutline(ceramicBase);
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {mainRocks,toWorld,terrainHeight,creekBridge,creekCenter,creekWidth,waterHeight,type CreekRock} from './config';
import {bridgeSurface} from './bridgeGeometry';
import {creekEddySpots,creekEddyRadius} from './creekEddyLayout';

export function weatheredRock(config:CreekRock){
  const vertices:number[]=[],indices:number[]=[],n=11;
  const rings=[[-.77,.68],[-.48,1],[.04,.95],[.51,.69],[.78,.30]];
  rings.forEach(([y,r],j)=>{for(let i=0;i<n;i++){
    const angle=i/n*Math.PI*2,rad=r*(1+.12*Math.sin(angle*3+config.seed)+.06*Math.sin(angle*5+config.seed*.3));
    const x=Math.cos(angle)*rad-.19*y,z=Math.sin(angle)*rad*.93-.08*y;
    const py=y+(j===0?0:.065*Math.sin(angle*2+config.seed));
    vertices.push(x*config.size[0]*.52,(py+.77)*config.size[1]*.61,z*config.size[2]*.52);
    if(j<rings.length-1){const a=j*n+i,b=j*n+(i+1)%n;indices.push(a,a+n,b,b,a+n,b+n)}
  }});
  const top=vertices.length/3;vertices.push(-.12*config.size[0],1.55*config.size[1]*.61,-.04*config.size[2]);
  for(let i=0;i<n;i++)indices.push(top,(rings.length-1)*n+(i+1)%n,(rings.length-1)*n+i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
  const p=g.attributes.position,colors:number[]=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)/config.size[1];
    const c=new T.Color('#a6aa9c').lerp(new T.Color('#dfd5b8'),y);
    const moss=config.moss?Math.max(0,Math.min(1,(y-.61)*3+Math.sin(x*4+z*3+config.seed)*.32)):0;
    c.lerp(new T.Color('#8da65d'),moss*.8);colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();return g;
}
function MainRock({config}:{config:CreekRock}){
  const g=useMemo(()=>weatheredRock(config),[config]),[x,z]=toWorld(...config.uv);
  useEffect(()=>()=>g.dispose(),[g]);
  return <mesh position={[x,terrainHeight(x,z)-.16,z]} rotation={[0,config.rotation,0]} geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.94} flatShading/></mesh>;
}
export function shoreRockParts(clearEddy=false){
  const rocks:PlantPart[]=[],pebbles:PlantPart[]=[];
  const overlapsEddy=(x:number,z:number,size:number)=>
    clearEddy&&creekEddySpots.some(({point:[eddyX,eddyZ]})=>Math.hypot(x-eddyX,z-eddyZ)<creekEddyRadius+size+.12);
  const bridgeU=creekCenter(creekBridge.v),bridgeHalfLength=creekBridge.length/2+creekBridge.ramp;
  for(const side of [-1,1])for(let i=0;i<23;i++){
    if(random(i*31+side*9)>.72&&i>3)continue;
    const v=-3.9+i*.38+(random(i+43)-.5)*.18,size=.16+random(i+side*79)*.25;
    const u=creekCenter(v)+side*(creekWidth(v)+size*(.15+random(i+241)*.7));
    const [x,z]=toWorld(u,v);
    if(!insideOutline([x,z],outline)||Math.max(Math.abs(x),Math.abs(z))>4.17||overlapsEddy(x,z,size*1.4))continue;
    const y=Math.max(waterHeight(v)+size*.10,terrainHeight(x,z)-size*.20);
    const deckU=T.MathUtils.clamp(u,bridgeU-bridgeHalfLength,bridgeU+bridgeHalfLength);
    const deckV=T.MathUtils.clamp(v,creekBridge.v-creekBridge.width/2,creekBridge.v+creekBridge.width/2);
    if(Math.hypot(u-deckU,v-deckV)<size*1.5){
      const deckY=bridgeSurface(deckU,deckV);
      if(deckY!==null&&y+size*.9>=deckY-.065)continue;
    }
    rocks.push({position:new T.Vector3(x,y,z),quaternion:new T.Quaternion().setFromEuler(new T.Euler((random(i+19)-.5)*.35,i*1.7,(random(i+37)-.5)*.2)),scale:new T.Vector3(size*(1+random(i+139)*.4),size*.65,size*(.7+random(i+73)*.4)),color:['#b8bcaa','#c7c7b0','#d5cfb6','#a7b19f'][i%4]});
  }
  for(let i=0;i<120;i++){
    const v=-3.7+random(i+601)*8.4,u=creekCenter(v)+(random(i+619)*2-1)*creekWidth(v)*.99;
    const [x,z]=toWorld(u,v),r=.025+random(i+653)*.075;
    if(!insideOutline([x,z],outline)||overlapsEddy(x,z,r*1.2))continue;
    const shallow=Math.abs(u-creekCenter(v))/creekWidth(v)>.65;
    pebbles.push({position:new T.Vector3(x,waterHeight(v)+(shallow?.004:-.04),z),quaternion:new T.Quaternion().setFromEuler(new T.Euler(i*.37,i*.83,i*.6)),scale:new T.Vector3(r*1.2,r*.35,r*.8),color:['#c9c9a2','#aab59b','#d4d1b2','#8ea99a'][i%4]});
  }
  return {rocks,pebbles};
}
export default function CeramicRocks({clearEddy=false}:{clearEddy?:boolean}){
  const parts=useMemo(()=>shoreRockParts(clearEddy),[clearEddy]),geometry=useMemo(()=>{
    const g=new T.SphereGeometry(1,9,5),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=1+.07*Math.sin(x*7+z*5);p.setXYZ(i,x*r,Math.max(-.7,y)*r,z*r)}
    g.computeVertexNormals();return g;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <group>{mainRocks.map(r=><MainRock key={r.id} config={r}/>)}<PlantInstances geometry={geometry} items={parts.rocks} roughness={.95} shadows/><PlantInstances geometry={geometry} items={parts.pebbles} roughness={.9}/></group>;
}
