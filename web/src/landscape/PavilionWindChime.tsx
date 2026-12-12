import {Outlines} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useMemo,useRef} from 'react';
import {Group,MathUtils,Vector3} from 'three';
import type {Point2} from './config';
import {playSheepSignalSound,startSheepSignalWhenReady} from '../sheepSignalSounds';
import InteractionMarker from '../InteractionMarker';

const lowerBy=.30;

const tubes=[
  {x:-.043,z:.012,length:.235},
  {x:.044,z:.018,length:.315},
  {x:0,z:-.043,length:.271},
];

export default function PavilionWindChime({position,onRing}:{
  position:[number,number,number];onRing:(target:Point2)=>void;
}){
  const anchor=useRef<Group>(null);
  const hanging=useRef<Group>(null);
  const clapper=useRef<Group>(null);
  const swing=useRef({angle:0,speed:0,striker:0,strikerSpeed:0,lastHit:-Infinity});
  const location=useMemo(()=>new Vector3(),[]);
  const {invalidate}=useThree();
  function ring(){
    startSheepSignalWhenReady(shake);
  }

  function shake(){
    if(!anchor.current)return;
    anchor.current.getWorldPosition(location);
    const state=swing.current;
    const direction=Math.sign(state.strikerSpeed)||Math.sign(-state.striker)||1;
    state.speed=MathUtils.clamp(state.speed+direction*1.9,-3.7,3.7);
    state.strikerSpeed=MathUtils.clamp(state.strikerSpeed+direction*3.9,-6.5,6.5);
    onRing([location.x,location.z]);
    invalidate();
  }
  useFrame((_,delta)=>{
    if(!hanging.current||!clapper.current)return;
    const state=swing.current;
    const dt=Math.min(delta,.033);
    const before=state.striker;
    state.speed=(state.speed-state.angle*92*dt)*Math.exp(-2.8*dt);
    state.angle+=state.speed*dt;
    state.strikerSpeed=(state.strikerSpeed-state.striker*151*dt)*Math.exp(-3.25*dt);
    state.striker+=state.strikerSpeed*dt;

    const contact=.15;
    if(Math.abs(before)<contact&&Math.abs(state.striker)>=contact){
      const now=performance.now();
      if(now-state.lastHit>=72){
        state.lastHit=now;
        const volume=MathUtils.clamp(Math.abs(state.strikerSpeed)/5.4,.19,1);
        playSheepSignalSound('chime',volume,state.striker>0?0:1);
      }
    }

    hanging.current.rotation.z=state.angle;
    hanging.current.rotation.x=state.striker*.16;
    clapper.current.rotation.z=state.striker;
    if(Math.abs(state.angle)+Math.abs(state.striker)+Math.abs(state.speed)+Math.abs(state.strikerSpeed)>.003){
      invalidate();
    }
  });
  return <group ref={anchor} position={position}>
    <InteractionMarker foreground height={-.19} depth={.065}/>
    <mesh position={[0,.006,0]}>
      <cylinderGeometry args={[.018,.018,.046,12]}/><meshStandardMaterial color="#866530" metalness={.5}/>
    </mesh>
    <group ref={hanging}>
      <mesh position={[0,-(.075+lowerBy/2),0]}>
        <cylinderGeometry args={[.005,.005,.154+lowerBy,8]}/><meshStandardMaterial color="#725234"/>
      </mesh>
      <group onClick={event=>{
        if(event.delta>5)return;
        event.stopPropagation();
        ring();
      }}>
        <mesh position={[0,-.31-lowerBy,0]} scale={[.17,.225,.17]}>
          <sphereGeometry args={[1,12,8]}/>
          <meshBasicMaterial visible={false}/>
        </mesh>
        <mesh position={[0,-.162-lowerBy,0]}>
          <cylinderGeometry args={[.046,.059,.023,16]}/>
          <meshStandardMaterial color="#dfb352" emissive="#e4af43" emissiveIntensity={.36} metalness={.51} roughness={.31}/>
          <Outlines color="#ffe297" thickness={1.35}/>
        </mesh>
        {tubes.map(({x,z,length})=><group key={x} position={[x,-.177-lowerBy,z]}>
          <mesh position={[0,-.025,0]}>
            <cylinderGeometry args={[.0035,.0035,.05,6]}/><meshStandardMaterial color="#73502e"/>
          </mesh>
          <mesh position={[0,-.05-length/2,0]}>
            <cylinderGeometry args={[.008,.008,length,12]}/>
            <meshStandardMaterial color="#f2c66a" emissive="#edb744" emissiveIntensity={.48} metalness={.5} roughness={.32}/>
            <Outlines color="#fff1b1" thickness={1.15}/>
          </mesh>
        </group>)}
        <group ref={clapper} position={[0,-.164-lowerBy,0]}>
          <mesh position={[0,-.207,0]}>
            <cylinderGeometry args={[.004,.004,.414,8]}/><meshStandardMaterial color="#7f5530"/>
          </mesh>
          <mesh position={[0,-.447,0]} rotation={[0,0,.07]}>
            <boxGeometry args={[.024,.084,.010]}/><meshStandardMaterial color="#a95236" roughness={.66}/>
          </mesh>
        </group>
      </group>
    </group>
  </group>;
}
