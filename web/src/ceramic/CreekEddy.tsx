import {useEffect,useMemo,useRef,useState,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import type {Point2} from '../landscape/config';
import InteractionMarker from '../InteractionMarker';
import {playCreekRippleSound} from '../sheepSignalSounds';
import {creekEddyHeight,creekEddyRadius,creekEddySpots,creekWavePoint,creekWaveRay,creekWaveReach} from './creekEddyLayout';

const visibleFor=10;
const restFor=3;
const fadeFor=.72;
const rippleDuration=1.5;
const rippleInterval=.19;
const wavesPerClick=3;
const maxRippleBatches=6;
const batchDuration=rippleDuration+rippleInterval*(wavesPerClick-1);
const waveSegments=56;
const surface=creekEddyHeight+.01;
const blades=[
  {radius:.34,angle:.18,speed:1.74,length:.105,color:'#c9b763'},
  {radius:.56,angle:2.13,speed:1.45,length:.135,color:'#91a954'},
  {radius:.81,angle:4.02,speed:1.12,length:.157,color:'#b7c079'},
  {radius:.91,angle:1.22,speed:1.03,length:.12,color:'#a2b668'},
  {radius:.69,angle:5.42,speed:1.32,length:.109,color:'#cebd70'},
];

function waveGeometry(){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(waveSegments*4*3),3).setUsage(T.DynamicDrawUsage));
  geometry.setIndex(Array.from({length:waveSegments},(_,i)=>{
    const a=i*4;
    return [a,a+1,a+2,a+1,a+3,a+2];
  }).flat());
  return geometry;
}

export default function CreekEddy({motion,onRipple,eddy}:{
  motion:boolean;onRipple:(point:Point2)=>void;eddy:RefObject<{point:Point2;strength:number}>;
}){
  const [visible,setVisible]=useState(true);
  const root=useRef<T.Group>(null);
  const waves=useRef<T.Group>(null);
  const leaves=useRef<T.Group>(null);
  const cycle=useRef({index:Math.floor(Math.random()*creekEddySpots.length),elapsed:0,time:0,visible:true});
  const impacts=useMemo(()=>Array.from({length:maxRippleBatches},()=>({start:-Infinity,index:0})),[]);
  const {invalidate}=useThree();
  const rays=useMemo(()=>creekEddySpots.map(({local})=>Array.from({length:waveSegments},
    (_,i)=>creekWaveRay(local,i*Math.PI*2/waveSegments))),[]);
  const geometries=useMemo(()=>Array.from({length:maxRippleBatches*wavesPerClick},waveGeometry),[]);
  useEffect(()=>()=>geometries.forEach(geometry=>geometry.dispose()),[geometries]);
  useEffect(()=>()=>{eddy.current.strength=0},[eddy]);

  useFrame((_,delta)=>{
    const state=cycle.current;
    if(motion){
      const step=Math.min(delta,.08);
      state.elapsed+=step;
      state.time+=step;
      if(state.elapsed>=visibleFor+restFor){
        state.elapsed=0;
        state.index=(state.index+1+Math.floor(Math.random()*(creekEddySpots.length-1)))%creekEddySpots.length;
      }
    }
    const active=state.elapsed<visibleFor;
    const strength=active?Math.min(1,(state.elapsed+.08)/fadeFor,(visibleFor-state.elapsed)/fadeFor):0;
    const {point}=creekEddySpots[state.index];
    eddy.current.point=point;
    eddy.current.strength=strength;
    root.current?.position.set(point[0],surface,point[1]);
    if(active!==state.visible){
      state.visible=active;
      setVisible(active);
    }
    leaves.current?.children.forEach((leaf,index)=>{
      const {radius,angle,speed}=blades[index];
      const phase=angle-state.time*speed;
      const distance=radius*creekEddyRadius;
      const hollow=1-T.MathUtils.smoothstep(radius,0,1);
      const raisedEdge=.015*(1-T.MathUtils.smoothstep(Math.abs(radius-.78),0,.19));
      leaf.position.set(Math.cos(phase)*distance,(-.086*hollow*hollow+raisedEdge)*strength+.012,Math.sin(phase)*distance);
      leaf.rotation.y=-phase-Math.PI/2;
      leaf.scale.setScalar(Math.min(1,strength*2));
    });
    const now=performance.now();
    waves.current?.children.forEach((object,index)=>{
      const wave=object as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;
      const batch=impacts[Math.floor(index/wavesPerClick)];
      const waveIndex=index%wavesPerClick;
      const age=(now-batch.start)/1000;
      const progress=(age-waveIndex*rippleInterval)/rippleDuration;
      wave.visible=progress>=0&&progress<1;
      if(!wave.visible)return;
      const reach=.36+(creekWaveReach-.36)*progress;
      const wallRays=rays[batch.index];
      const positions=wave.geometry.getAttribute('position');
      for(let i=0;i<wallRays.length;i++){
        const left=wallRays[i],right=wallRays[(i+1)%wallRays.length];
        const split=(reach>(left.hit?.distance??Infinity))!==(reach>(right.hit?.distance??Infinity));
        const points=split?Array<Point2>(4).fill(creekWavePoint(left,reach)):[
          creekWavePoint(left,reach-.025),creekWavePoint(right,reach-.025),
          creekWavePoint(left,reach+.025),creekWavePoint(right,reach+.025),
        ];
        points.forEach(([x,z],j)=>positions.setXYZ(i*4+j,x,surface+.012+waveIndex*.002,z));
      }
      positions.needsUpdate=true;
      wave.material.opacity=Math.min(1,progress*18)*(1-progress**1.6)*.96;
    });
    if(impacts.some(({start})=>(now-start)/1000<batchDuration))invalidate();
  });

  return <>
    <group ref={root} position={[eddy.current.point[0],surface,eddy.current.point[1]]}>
      {visible&&<>
        <InteractionMarker foreground height={.31}/>
        <mesh position-y={.013} rotation={[-Math.PI/2,0,0]} onClick={event=>{
          if(event.delta>5)return;
          event.stopPropagation();
          const state=cycle.current;
          const now=performance.now();
          const batch=impacts.find(({start})=>(now-start)/1000>=batchDuration);
          if(batch){
            state.elapsed=Math.min(state.elapsed,visibleFor-batchDuration-fadeFor);
            batch.start=now;
            batch.index=state.index;
          }
          playCreekRippleSound();
          onRipple(creekEddySpots[state.index].point);
          invalidate();
        }}>
          <circleGeometry args={[creekEddyRadius+.10,48]}/><meshBasicMaterial visible={false} side={T.DoubleSide}/>
        </mesh>
        <group ref={leaves}>
          {blades.map(({length,color},index)=><group key={index}>
            <mesh rotation={[-Math.PI/2,0,0]} scale={[length*.49,length*.16,1]}>
              <circleGeometry args={[1,6]}/>
              <meshBasicMaterial color={color} side={T.DoubleSide}/>
            </mesh>
          </group>)}
        </group>
      </>}
    </group>
    <group ref={waves}>
      {geometries.map((geometry,index)=><mesh key={index} geometry={geometry} visible={false} renderOrder={2} frustumCulled={false}>
        <meshBasicMaterial color={index%wavesPerClick===1?'#86cbb8':'#c5f4d8'} transparent opacity={0} depthWrite={false} side={T.DoubleSide}/>
      </mesh>)}
    </group>
  </>;
}
