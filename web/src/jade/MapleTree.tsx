import InteractionMarker from '../InteractionMarker';
import FallingLeaves,{leafRainDuration,maxRainLeaves,type LeafBurst} from './FallingLeaves';
import {useMemo,useEffect,useRef} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {taperedBranch} from '../landscape/plantGeometry';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';
import {playLeafSound} from './leafSounds';

export const mapleLeafOutline=[[-.025,0],[-.19,.12],[-.48,.16],[-.38,.28],[-.56,.38],[-.34,.41],[-.42,.60],[-.22,.52],[-.26,.78],[-.10,.66],[0,1],[.10,.66],[.26,.78],[.22,.52],[.42,.60],[.34,.41],[.56,.38],[.38,.28],[.48,.16],[.19,.12],[.025,0]];

/** Five pointed, serrated lobes; each leaf is a folded mesh with raised veins. No crown masses. */
export function mapleLeaf(){
 const points=mapleLeafOutline;
 const p:number[]=[],ix:number[]=[],colors:number[]=[];p.push(0,.018,.37);colors.push(1,1,1);
 points.forEach(([x,z])=>{p.push(x,.015+Math.sin(z*Math.PI)*.04-Math.abs(x)*.055,z);colors.push(.88+z*.12,.88+z*.12,.88+z*.12)});
 for(let i=0;i<points.length;i++)ix.push(0,1+i,1+(i+1)%points.length);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();
 const veins=[[-.47,.35],[-.24,.71],[0,.95],[.24,.71],[.47,.35]].map(([x,z])=>{const a=new T.Vector3(0,.03,.06),b=new T.Vector3(x,.06,z);const v=taperedBranch([a,a.clone().lerp(b,.45),b],.007,.002);const c:number[]=[];for(let i=0;i<v.attributes.position.count;i++)c.push(1,.86,.56);v.setAttribute('color',new T.Float32BufferAttribute(c,3));return v.toNonIndexed()});
 const all=[g.toNonIndexed(),...veins].map(a=>{a.deleteAttribute('uv');return a});const merged=mergeGeometries(all,false)!;all.forEach(a=>a.dispose());g.dispose();return merged;
}
export default function MapleTree({position,height,spread,seed,crownScale=1}:{position:[number,number,number];height:number;spread:number;seed:number;crownScale?:number}){
 const burst=useRef<LeafBurst>({start:-Infinity,until:-Infinity,count:0}); const data=useMemo(()=>{const rand=(n:number)=>random(seed+n),wood:T.BufferGeometry[]=[],leaves:PlantPart[]=[];
 const trunk=[new T.Vector3(0,0,0),new T.Vector3(-.08,height*.20,.04),new T.Vector3(.13,height*.43,-.03),new T.Vector3(-.06,height*.67,0)];wood.push(taperedBranch(trunk,height*.052,.025));
 for(let k=0;k<15;k++){const angle=k*2.399,level=.43+(k%4)*.13,r=spread*(.25+rand(k+30)*.17),end=new T.Vector3(Math.cos(angle)*r,height*level,Math.sin(angle)*r*.8),start=trunk[1].clone().lerp(trunk[3],(level-.35)*1.1),fork=start.clone().lerp(end,.65).add(new T.Vector3(0,height*.06,0));wood.push(taperedBranch([start,fork,end],.04*(1-level)+.012,.007));
 for(let j=0;j<3;j++){const tip=end.clone().add(new T.Vector3(Math.cos(angle+j)*spread*.13,height*(.04+j*.025),Math.sin(angle+j)*spread*.12));wood.push(taperedBranch([fork,end,tip],.009,.002));}
 for(let i=0;i<(seed===58?330:440);i++){const a=rand(k*410+i)*Math.PI*2,ny=rand(k*730+i+44)*2-1,rr=Math.cbrt(rand(k*930+i+21)),rad=Math.sqrt(1-ny*ny)*rr;const pos=end.clone().add(new T.Vector3(Math.cos(a)*rad*spread*.27,ny*rr*height*.155,Math.sin(a)*rad*spread*.24));const len=.115+rand(i+k*111)*.075;
 leaves.push({position:pos,quaternion:new T.Quaternion().setFromEuler(new T.Euler((rand(i+27+k)-.5)*1.3,rand(i+k*331)*6.28,(rand(i+k+51)-.5)*1.1)),scale:new T.Vector3(len,len,len),color:['#a94016','#c8581c','#dc7625','#e1963c','#b84b1b'][Math.floor(rand(i+k*49)*5)]});}
 }
 const extensions=seed===57?[new T.Vector3(-.08,height*.56,spread*.36)]:seed===58?[new T.Vector3(.04,height*.49,spread*.49),new T.Vector3(-.06,height*1.02,spread*.05)]:[];
 for(const [k,end] of extensions.entries()){const start=new T.Vector3(0,height*.38,0),fork=start.clone().lerp(end,.58).add(new T.Vector3(0,height*.05,0));wood.push(taperedBranch([start,fork,end],.035,.007));for(let j=0;j<3;j++){const tip=end.clone().add(new T.Vector3(Math.cos(j*2.4)*.12,.06,Math.sin(j*2.4)*.12));wood.push(taperedBranch([fork,end,tip],.012,.003));}for(let i=0;i<(seed===58?360:480);i++){const a=rand(i+k*617+1931)*6.283,ny=rand(i+k*317+2101)*2-1,r=Math.cbrt(rand(i+k*911+2141)),rad=Math.sqrt(1-ny*ny)*r,len=.115+rand(i+421)*.075;leaves.push({position:end.clone().add(new T.Vector3(Math.cos(a)*rad*spread*.25,ny*r*height*.14,Math.sin(a)*rad*spread*.24)),quaternion:new T.Quaternion().setFromEuler(new T.Euler((rand(i+27)-.5)*1.3,a,(rand(i+51)-.5)*1.1)),scale:new T.Vector3(len,len,len),color:['#a94016','#c8581c','#dc7625','#e1963c','#b84b1b'][i%5]});}}
 // Fill the interior of each branch fan so no exposed twigs break the canopy.
 const foliage=leaves.slice();for(let i=0;i<foliage.length;i+=10){const l=foliage[i],p=l.position.clone();p.x*=.9;p.z*=.9;p.y=height*.62+(p.y-height*.62)*.96;leaves.push({...l,position:p,quaternion:l.quaternion.clone(),scale:l.scale.clone().multiplyScalar(1.02)});}
 for(const l of leaves){if(seed===58)l.position.y=height*.45+(l.position.y-height*.45)*.8;l.position.x*=crownScale;l.position.z*=crownScale;l.position.y=height*.65+(l.position.y-height*.65)*(1+(crownScale-1)*.5);l.scale.multiplyScalar(1+(crownScale-1)*.5);}if(seed===58){for(const g of wood.slice(1)){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*crownScale,height*.65+(height*.45+(p.getY(i)-height*.45)*.8-height*.65)*(1+(crownScale-1)*.5),p.getZ(i)*crownScale);g.computeVertexNormals();}}const geometry=mergeGeometries(wood,false)!;wood.forEach(g=>g.dispose());return {wood:geometry,leaves};},[height,spread,seed,crownScale]);const leaf=useMemo(mapleLeaf,[]);useEffect(()=>()=>{data.wood.dispose();leaf.dispose()},[data,leaf]);
 function extendLeafRain(){
   const now=performance.now()/1000;
   const rain=burst.current;
   if(now>=rain.until){
     rain.start=now;
     rain.count=240;
   }else{
     rain.count=Math.min(maxRainLeaves,rain.count+64);
   }
   rain.until=now+leafRainDuration;
   playLeafSound('rustle',leafRainDuration);
 }
 return <group position={position} onClick={e=>{if(e.delta>5)return;e.stopPropagation();extendLeafRain();}}><InteractionMarker height={height*1.19} foreground/><mesh geometry={data.wood} castShadow receiveShadow><meshStandardMaterial color="#735039" roughness={.94}/></mesh><PlantInstances geometry={leaf} items={data.leaves} vertexColors shadows roughness={.83}/><FallingLeaves geometry={leaf} sources={data.leaves.map(l=>l.position)} root={position} seed={seed} burst={burst}/></group>;
}



