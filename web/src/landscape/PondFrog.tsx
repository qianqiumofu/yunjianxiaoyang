import InteractionMarker from '../InteractionMarker';
import {useMemo,useRef,useEffect} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import type {LandscapeConfig} from './config';
import {pondPads,frogHopPosition} from './pondLayout';
function Part({p,s,c}:{p:[number,number,number];s:[number,number,number];c:string}){return <mesh position={p} scale={s}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={c} roughness={.53}/></mesh>}
export default function PondFrog({config,motion}:{config:LandscapeConfig;motion:boolean}){const lake=config.lakes[0],pads=useMemo(()=>pondPads(lake).filter(p=>p.scale>.9&&p.id!==1&&p.id!==9).sort((a,b)=>Number(b.id===8)-Number(a.id===8)),[lake]),root=useRef<T.Group>(null),legs=useRef<T.Group>(null),{invalidate}=useThree();const state=useRef({index:0,to:0,t:1,sequence:0});
 useEffect(()=>{if(!motion)return;const id=setInterval(invalidate,1000/30);return()=>clearInterval(id)},[motion,invalidate]);
 useFrame((_,delta)=>{const s=state.current;if(!root.current)return;if(motion&&s.t<1){s.t=Math.min(1,s.t+Math.min(delta,.05)/.75);if(s.t===1)s.index=s.to}const a=pads[s.index],b=pads[s.to],pos=frogHopPosition(a,b,s.t);root.current.position.set(...pos);if(s.t<1)root.current.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);if(legs.current)legs.current.rotation.x=-Math.sin(s.t*Math.PI)*.35;});
 const jump=()=>{const s=state.current;if(!motion||s.t<1)return;const a=pads[s.index],options=pads.map((p,i)=>({i,d:Math.hypot(p.x-a.x,p.z-a.z)})).filter(p=>p.i!==s.index&&p.d>.22&&p.d<1.3).sort((a,b)=>a.d-b.d);if(!options.length)return;s.to=options[(s.sequence++)%Math.min(3,options.length)].i;s.t=0;invalidate()};
 return <group position={[lake.position[0],config.base.groundY-.07,lake.position[1]]} rotation={[0,lake.rotation,0]}><group name="GardenPondFrog" ref={root} position={[pads[0].x,pads[0].y,pads[0].z]} onClick={e=>{if(e.delta>5)return;e.stopPropagation();jump()}}>
 <InteractionMarker height={.3}/><Part p={[0,.065,-.015]} s={[.085,.06,.10]} c="#6a9a43"/><Part p={[0,.055,.065]} s={[.077,.048,.047]} c="#d5d99b"/><Part p={[0,.09,.045]} s={[.09,.052,.067]} c="#79ab4f"/>{[-1,1].map(side=><group key={side}><Part p={[side*.056,.134,.068]} s={[.027,.029,.026]} c="#98ba65"/><Part p={[side*.057,.140,.087]} s={[.019,.020,.011]} c="#eee6b6"/><Part p={[side*.057,.140,.097]} s={[.010,.014,.005]} c="#26382a"/><Part p={[side*.06,.026,.066]} s={[.018,.025,.045]} c="#689b42"/></group>)}<group ref={legs}>{[-1,1].map(side=><group key={side}><Part p={[side*.083,.038,-.068]} s={[.047,.035,.059]} c="#608c3d"/><Part p={[side*.105,.013,-.012]} s={[.044,.012,.038]} c="#87aa56"/></group>)}</group><mesh position={[0,.07,0]}><sphereGeometry args={[.20,10,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh></group></group>
}


