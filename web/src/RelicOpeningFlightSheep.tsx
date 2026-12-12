import {Suspense,useEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {Group,MathUtils,OrthographicCamera,Vector2} from 'three';
import ReferenceSheep from './landscape/ReferenceSheep';
import GardenSheep from './landscape/GardenSheep';

type FlightProps={
  turning:boolean;
  flying:boolean;
  turnTime:number;
  onReady:()=>void;
};

function FlightBody({turning,flying,turnTime,onReady}:FlightProps){
  const sheep=useRef<Group>(null);
  const legs=useRef<Group>(null);
  const gait=useMemo(()=>new Vector2(),[]);
  const {invalidate}=useThree();
  const firstFrame=useRef<number|null>(null);
  const turnStarted=useRef(0);
  const flightStarted=useRef(0);
  const rearAngle=-Math.PI+.21;

  useEffect(()=>{
    if(turning)turnStarted.current=performance.now();
    if(flying)flightStarted.current=performance.now();
    invalidate();
  },[flying,invalidate,turning]);
  useEffect(()=>()=>{if(firstFrame.current!==null)cancelAnimationFrame(firstFrame.current)},[]);

  useFrame(()=>{
    if(firstFrame.current===null)firstFrame.current=requestAnimationFrame(onReady);
    const model=sheep.current;
    if(!model)return;
    const now=performance.now();
    const turn=turning?MathUtils.smoothstep(now-turnStarted.current,0,turnTime):0;
    const lift=flying?MathUtils.smoothstep(now-flightStarted.current,0,680):0;
    const yaw=flying?rearAngle:MathUtils.lerp(-.84,rearAngle,turn);
    model.rotation.set(-lift*.095,yaw,lift*.018,'YXZ');
    model.position.y=lift*.049;
    const rear=flying?1:turn;
    model.scale.set(1+rear*.085,1-rear*.035,1);
    if((flying&&lift<1)||(turning&&turn<1))invalidate();
  });

  return <group ref={sheep} rotation={[0,-.84,0]}>
    <ReferenceSheep id="r0" gait={gait} fallback={<GardenSheep white={false} legs={legs}/>}/>
  </group>;
}

export default function RelicOpeningFlightSheep(props:FlightProps){
  return <Canvas orthographic frameloop="demand" dpr={[1,1.35]} camera={{position:[0,1.60,5],zoom:112,near:.1,far:30}}
    gl={{alpha:true,antialias:true}}>
    <hemisphereLight args={['#fff7df','#8c8171',2.15]}/>
    <directionalLight position={[-2,4,3]} intensity={2.05} color="#fff5d9"/>
    <CameraAim/>
    <Suspense fallback={null}><FlightBody {...props}/></Suspense>
  </Canvas>;
}

function CameraAim(){
  const {camera,size}=useThree();
  useEffect(()=>{
    if(!(camera instanceof OrthographicCamera))return;
    camera.zoom=Math.min(size.width,size.height)/1.81;
    camera.lookAt(0,.68,0);
    camera.updateProjectionMatrix();
  },[camera,size.height,size.width]);
  return null;
}
