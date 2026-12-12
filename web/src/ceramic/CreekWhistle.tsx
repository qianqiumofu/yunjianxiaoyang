import {useFrame,useThree} from '@react-three/fiber';
import {useRef} from 'react';
import {Group,MathUtils} from 'three';
import InteractionMarker from '../InteractionMarker';
import type {Point2} from '../landscape/config';
import {playSheepSignalSound} from '../sheepSignalSounds';
import {creekBridge,creekCenter,terrainHeight,toWorld} from './config';

const position=toWorld(creekCenter(creekBridge.v)+creekBridge.length/2+creekBridge.ramp+.13,
  creekBridge.v+creekBridge.width/2+.22);
const [x,z]=position;

export default function CreekWhistle({onCall}:{onCall:(target:Point2)=>void}){
  const whistle=useRef<Group>(null);
  const started=useRef(-Infinity);
  const {invalidate}=useThree();
  function call(){
    started.current=performance.now();
    playSheepSignalSound('whistle');
    onCall(position);
    invalidate();
  }
  useFrame(()=>{
    if(!whistle.current)return;
    const elapsed=performance.now()-started.current;
    const t=MathUtils.clamp(elapsed/680,0,1);
    whistle.current.rotation.z=Math.sin(t*Math.PI*4)*.19*(1-t);
    if(elapsed<1650)invalidate();
  });
  return <group position={[x,terrainHeight(x,z)+.01,z]} rotation={[0,.38,0]} onClick={event=>{
    if(event.delta>5)return;
    event.stopPropagation();
    call();
  }}>
    <mesh position={[0,.105,0]} castShadow receiveShadow>
      <cylinderGeometry args={[.23,.29,.21,8]}/>
      <meshStandardMaterial color="#a49f88" roughness={.91}/>
    </mesh>
    <group ref={whistle} position={[0,.24,0]}>
      <mesh scale={[.16,.09,.09]} castShadow>
        <sphereGeometry args={[1,20,14]}/>
        <meshPhysicalMaterial color="#8eb8a2" roughness={.24} clearcoat={.5}/>
      </mesh>
      <mesh position={[.12,.06,0]} scale={[.080,.071,.065]}>
        <sphereGeometry args={[1,16,12]}/>
        <meshPhysicalMaterial color="#a2cbb1" roughness={.24} clearcoat={.5}/>
      </mesh>
      <mesh position={[.205,.045,0]} rotation={[0,0,-Math.PI/2]}>
        <coneGeometry args={[.026,.072,10]}/><meshStandardMaterial color="#9b7548" roughness={.58}/>
      </mesh>
      <mesh position={[.148,.08,.054]}>
        <sphereGeometry args={[.013,10,8]}/><meshStandardMaterial color="#344c43"/>
      </mesh>
      <mesh position={[-.16,.011,0]} rotation={[0,0,.52]}>
        <boxGeometry args={[.13,.053,.075]}/><meshStandardMaterial color="#84b298" roughness={.36}/>
      </mesh>
      <mesh position={[-.06,.069,.052]} rotation={[-Math.PI/2,0,0]}>
        <circleGeometry args={[.021,16]}/><meshBasicMaterial color="#406951"/>
      </mesh>
    </group>
    <InteractionMarker foreground height={.48} action={{label:'吹陶哨呼唤羊羊',activate:call}}/>
  </group>;
}
