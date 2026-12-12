import {useEffect,useMemo,useRef,useState,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import type {Point2} from '../landscape/config';
import {plantShadow} from '../landscape/plantGeometry';
import {stoneLanding,wetlandWaterHeight,type StoneLanding} from './stoneLanding';
import InteractionMarker from '../InteractionMarker';
import {playMeadowStoneSound} from './meadowStoneSounds';
import {meadowRubblePosition as pile} from './meadowWetlandLayout';

export type WaterImpact={point:Point2;time:number};
const stoneSize=.13;
const dropTime=.52;
const rollTime=.84;
const sinkTime=1.2;
const splashTime=.78;
const rubble=Array.from({length:15},(_,i)=>{
  const angle=i*2.399;
  const distance=.08+Math.sqrt(i)*.085;
  const size=.072+(i%4)*.019;
  return {x:Math.sin(angle)*distance,z:Math.cos(angle)*distance,size};
});
const droplets=Array.from({length:17},(_,i)=>({
  angle:i*2.399,
  speed:.6+(i%5)*.16,
  lift:1.55+(i%4)*.33,
  size:.024+(i%3)*.008,
}));

export default function MeadowStoneThrow({waterImpact,onImpact}:{
  waterImpact:RefObject<WaterImpact|null>;
  onImpact:(point:Point2,water:boolean)=>void;
}){
  const {gl,camera}=useThree();
  const [mode,setMode]=useState<'pile'|'held'|'falling'>('pile');
  const stone=useRef<T.Mesh>(null);
  const marker=useRef<T.Mesh>(null);
  const contactShadow=useRef<T.Mesh<T.CircleGeometry,T.MeshBasicMaterial>>(null);
  const shadowTexture=useMemo(plantShadow,[]);
  const splash=useRef<T.InstancedMesh>(null);
  const target=useRef<StoneLanding>(stoneLanding([pile[0],pile[2]]));
  const drop=useRef<{plan:StoneLanding;start:number;initialY:number;rolled:boolean;impacted:boolean}|null>(null);
  const readyToPick=useRef(true);
  const scratch=useMemo(()=>({
    plane:new T.Plane(new T.Vector3(0,1,0),-wetlandWaterHeight),
    ray:new T.Raycaster(),pointer:new T.Vector2(),point:new T.Vector3(),
    particle:new T.Object3D(),
  }),[]);

  useEffect(()=>()=>shadowTexture.dispose(),[shadowTexture]);

  function pickUp(){
    if(!readyToPick.current)return;
    readyToPick.current=false;
    target.current=stoneLanding([pile[0],pile[2]]);
    playMeadowStoneSound('pickup');
    setMode('held');
  }

  useEffect(()=>{
    if(mode!=='held')return;
    const canvas=gl.domElement;
    let press:[number,number]|null=null;
    function aim(event:PointerEvent|MouseEvent){
      const rect=canvas.getBoundingClientRect();
      scratch.pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
      scratch.ray.setFromCamera(scratch.pointer,camera);
      if(!scratch.ray.ray.intersectPlane(scratch.plane,scratch.point))return;
      const {x,z}=scratch.point;
      if(Math.abs(x)>5.27||Math.abs(z)>5.27)return;
      target.current=stoneLanding([x,z]);
      return target.current;
    }
    function start(event:PointerEvent){
      press=[event.clientX,event.clientY];
    }
    function release(event:MouseEvent){
      if(drop.current||!press||Math.hypot(event.clientX-press[0],event.clientY-press[1])>6)return;
      const plan=aim(event);
      if(!plan)return;
      event.stopPropagation();
      drop.current={plan,start:performance.now()/1000,initialY:Math.max(.78,plan.height+.6),rolled:false,impacted:false};
      setMode('falling');
    }
    function move(event:PointerEvent){aim(event)}
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerdown',start);
    canvas.addEventListener('click',release,true);
    return ()=>{
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerdown',start);
      canvas.removeEventListener('click',release,true);
    };
  },[camera,gl,mode,scratch]);

  useFrame(()=>{
    const pebble=stone.current;
    if(!pebble)return;
    const now=performance.now()/1000;
    const {point:[tx,tz],height}=target.current;
    if(mode==='held'){
      pebble.position.set(tx,Math.max(.78,height+.6),tz);
      pebble.rotation.set(.27,now*1.3,.36);
      marker.current?.position.set(tx,height+.013,tz);
    }
    const shadow=contactShadow.current;
    if(shadow)shadow.visible=false;
    const active=drop.current;
    if(active){
      const {plan,start,initialY}=active;
      const elapsed=now-start;
      const [x,z]=plan.point;
      const duration=dropTime+(plan.rolls?rollTime:0);
      if(elapsed<dropTime){
        const t=elapsed/dropTime;
        pebble.position.set(x,T.MathUtils.lerp(initialY,plan.height+stoneSize,t*t),z);
        pebble.rotation.set(.4+t*2,.5,t*1.7);
      }else if(plan.rolls&&plan.water&&elapsed<duration){
        if(!active.rolled){
          active.rolled=true;
          playMeadowStoneSound('roll');
        }
        const [wx,wz]=plan.water;
        const t=(elapsed-dropTime)/rollTime;
        const roll=t*t;
        const lift=Math.abs(Math.sin(roll*Math.PI*3))*.07*(1-t);
        pebble.position.set(
          T.MathUtils.lerp(x,wx,roll),
          T.MathUtils.lerp(plan.height,wetlandWaterHeight,roll)+stoneSize+lift,
          T.MathUtils.lerp(z,wz,roll),
        );
        pebble.rotation.set(2.4+(wz-z)*roll/stoneSize,.5,1.7-(wx-x)*roll/stoneSize);
      }else{
        const point=plan.water??plan.point;
        const water=Boolean(plan.water);
        if(!active.impacted){
          active.impacted=true;
          if(water)waterImpact.current={point,time:now};
          playMeadowStoneSound(water?'water':'ground');
          onImpact(point,water);
        }
        const t=T.MathUtils.smoothstep(elapsed-duration,0,water ? .45 : sinkTime);
        const surface=water?wetlandWaterHeight:plan.height;
        pebble.position.set(point[0],surface+stoneSize-t*.32,point[1]);
        if(t===1){
          drop.current=null;
          pebble.position.set(...pile);
          pebble.rotation.set(0,0,0);
          readyToPick.current=true;
          setMode('pile');
        }
      }
      if(shadow&&!plan.water&&elapsed>.34&&drop.current){
        const aboveGround=Math.max(0,pebble.position.y-plan.height-stoneSize);
        const sink=pebble.position.y<plan.height+stoneSize
          ?T.MathUtils.clamp((pebble.position.y-plan.height+stoneSize)/(2*stoneSize),0,1):1;
        shadow.visible=true;
        shadow.position.set(x,plan.height+.004,z);
        shadow.scale.setScalar(1+aboveGround);
        shadow.material.opacity=.8*Math.max(0,1-aboveGround/.42)*sink;
      }
    }
    const effect=waterImpact.current,particles=splash.current;
    if(!particles)return;
    const age=effect?now-effect.time:Infinity;
    particles.visible=Boolean(effect&&age<splashTime);
    if(!effect||age>=splashTime)return;
    const [x,z]=effect.point;
    const particle=scratch.particle;
    droplets.forEach(({angle,speed,lift,size},i)=>{
      const t=Math.max(0,age-(i%3)*.025);
      const y=lift*t-3.9*t*t;
      particle.position.set(x+Math.cos(angle)*speed*t,wetlandWaterHeight+Math.max(0,y),z+Math.sin(angle)*speed*t);
      particle.scale.setScalar(y>0?size*Math.max(0,1-age/splashTime):0);
      particle.updateMatrix();
      particles.setMatrixAt(i,particle.matrix);
    });
    particles.instanceMatrix.needsUpdate=true;
  });

  return <>
    <group position={pile} onClick={event=>{
      if(mode!=='pile'||event.delta>5)return;
      event.stopPropagation();
      pickUp();
    }}>
      {rubble.map(({x,z,size},i)=><mesh key={i}
        position={[x,.018+size*.65-pile[1],z]} rotation={[.24,i*1.31,.11]} scale={[1,.72,.84]} castShadow receiveShadow>
        <dodecahedronGeometry args={[size,0]}/>
        <meshStandardMaterial color={['#ac9780','#baa685','#978670'][i%3]} roughness={.84}
          emissive="#d1a852" emissiveIntensity={.20}/>
      </mesh>)}
      <mesh position={[0,.024-pile[1],0]} rotation={[-Math.PI/2,0,0]} raycast={()=>{}}>
        <ringGeometry args={[.41,.425,40]}/>
        <meshBasicMaterial color="#f2ce72" transparent opacity={.38} depthWrite={false}/>
      </mesh>
      {mode==='pile'&&<InteractionMarker foreground height={.35} action={{label:'拿起碎石',activate:pickUp}}/>}
    </group>
    <mesh ref={stone} position={pile} scale={[1,.8,.9]} visible={mode!=='pile'}>
      <dodecahedronGeometry args={[stoneSize,0]}/>
      <meshStandardMaterial color="#bea98b" roughness={.87}/>
    </mesh>
    <mesh ref={contactShadow} visible={false} rotation={[-Math.PI/2,0,0]}>
      <circleGeometry args={[.165,28]}/>
      <meshBasicMaterial map={shadowTexture} transparent opacity={0} depthWrite={false} polygonOffset polygonOffsetFactor={-1}/>
    </mesh>
    {mode==='held'&&<mesh ref={marker} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.19,.235,36]}/><meshBasicMaterial color="#f6e4a4" transparent opacity={.8} depthWrite={false}/>
    </mesh>}
    <instancedMesh ref={splash} args={[undefined,undefined,droplets.length]} visible={false} frustumCulled={false}>
      <sphereGeometry args={[1,7,5]}/><meshBasicMaterial color="#e3f6ed" toneMapped={false}/>
    </instancedMesh>
  </>;
}
