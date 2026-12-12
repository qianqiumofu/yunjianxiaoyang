import {useContext,useEffect,useMemo,useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Html,Line} from '@react-three/drei';
import * as T from 'three';
import {WorldSheepContext} from '../worldSheepContext';
import {catalogSheepProfiles,type RelicSheepId} from '../landscape/catalogSheepProfiles';
import type {SheepStop} from '../landscape/WalkingSheep';
import {jadeSheepNavigation} from '../landscape/worldSheepNavigation';
import {mapleLeaf,mapleLeafOutline} from './MapleTree';
import {playLeafSound} from './leafSounds';
import './golden-story-leaf.css';

const fallDuration=7.8;
const flightDuration=1.8;
const landingDuration=1.35;
const fadeDuration=.65;
const leafSize=.48;
const outline=[...mapleLeafOutline,mapleLeafOutline[0]].map(([x,z])=>new T.Vector3(x,.035,z-.46));

export default function GoldenStoryLeaf({enabled,stop,heard,onArrive}:{
  enabled:boolean;stop:SheepStop;heard:ReadonlySet<RelicSheepId>;onArrive:(id:RelicSheepId)=>void;
}){
  const sheep=useContext(WorldSheepContext)?.sheepObjects;
  const {invalidate}=useThree();
  const [flying,setFlying]=useState(false);
  const leaf=useRef<T.Group>(null);
  const shape=useRef<T.Group>(null);
  const button=useRef<HTMLButtonElement>(null);
  const hitArea=useRef<T.Mesh>(null);
  const birth=useRef<number|null>(null);
  const flight=useRef<{id:RelicSheepId;started:number;arrived:boolean}|null>(null);
  const geometry=useMemo(()=>mapleLeaf().translate(0,0,-.46),[]);
  const path=useMemo(()=>new T.CubicBezierCurve3(new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()),[]);
  const sideways=useMemo(()=>new T.Vector3(),[]);
  const reducedMotion=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);

  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useEffect(()=>()=>{
    if(stop.current===flight.current?.id)stop.current=null;
  },[stop]);

  function sendLeaf(){
    if(!enabled||button.current?.disabled||flight.current||!leaf.current||!sheep?.size)return;
    const available=[...sheep];
    const unheard=available.filter(([id])=>!heard.has(id));
    const pool=unheard.length?unheard:available;
    const [id,{object,scale}]=pool[Math.floor(Math.random()*pool.length)];
    stop.current=id;

    const head=catalogSheepProfiles[id].headHeight;
    path.v0.copy(leaf.current.position);
    path.v3.set(0,scale*head*.86,scale*.94);
    object.localToWorld(path.v3);
    path.v1.copy(path.v0).lerp(path.v3,.25);
    path.v2.copy(path.v0).lerp(path.v3,.76);
    path.v1.y+=.32;
    path.v2.y+=.26;
    sideways.set(path.v3.z-path.v0.z,0,path.v0.x-path.v3.x).normalize();
    flight.current={id,started:performance.now()/1000,arrived:false};
    setFlying(true);
    playLeafSound('wind',flightDuration+landingDuration+fadeDuration);
    invalidate();
  }

  useFrame(({camera})=>{
    const group=leaf.current,sprite=shape.current;
    if(!group||!sprite)return;
    const now=performance.now()/1000;
    const active=flight.current;
    const aspectScale=camera instanceof T.OrthographicCamera?T.MathUtils.clamp(60/camera.zoom,.35,1.8):1;
    group.visible=enabled||active!==null;
    group.quaternion.copy(camera.quaternion);
    sprite.rotation.set(-Math.PI/2,0,0);
    if(!group.visible){
      birth.current=null;
      return;
    }

    if(!active){
      birth.current??=now;
      const elapsed=(now-birth.current)%(fallDuration+fadeDuration);
      const t=Math.min(1,elapsed/fallDuration);
      const sway=reducedMotion?0:Math.sin(t*Math.PI*3);
      const x=.5+sway*.55,z=-.9+t*1.75;
      const ground=jadeSheepNavigation.height(x,z)+.025;
      group.position.set(x,T.MathUtils.lerp(3.75,ground,t),z);
      const visibility=Math.min(1,elapsed/.4,1-Math.max(0,elapsed-fallDuration)/fadeDuration);
      sprite.scale.setScalar(leafSize*aspectScale*visibility);
      hitArea.current?.scale.setScalar(.47*aspectScale);
      group.rotateZ(sway*.43);
      if(button.current)button.current.disabled=visibility<.15;
      return;
    }

    const elapsed=now-active.started;
    const progress=Math.min(1,elapsed/flightDuration);
    const eased=1-(1-progress)**1.7;
    const loop=eased*Math.PI*4;
    const radius=reducedMotion?0:Math.sin(eased*Math.PI)*.27;
    path.getPoint(eased,group.position);
    group.position.addScaledVector(sideways,Math.sin(loop)*radius);
    group.position.y+=(1-Math.cos(loop))*radius;
    group.rotateZ(reducedMotion?0:eased*Math.PI*4);

    const landing=Math.max(0,elapsed-flightDuration);
    const ground=jadeSheepNavigation.height(path.v3.x,path.v3.z)+.025;
    if(progress===1){
      const t=T.MathUtils.smoothstep(landing,0,landingDuration);
      group.position.y=T.MathUtils.lerp(path.v3.y,ground,t);
      group.rotateZ(reducedMotion?0:Math.sin(t*Math.PI*2)*.38);
      if(!active.arrived){
        active.arrived=true;
        onArrive(active.id);
      }
    }
    const fade=1-T.MathUtils.smoothstep(landing,landingDuration,landingDuration+fadeDuration);
    sprite.scale.setScalar(leafSize*aspectScale*fade);
    if(fade===0){
      flight.current=null;
      birth.current=null;
      setFlying(false);
    }
  });

  return <group ref={leaf} position={[.5,3.75,-.9]}>
    <group ref={shape} scale={0}>
      <mesh geometry={geometry} renderOrder={3}>
        <meshBasicMaterial color="#c87527" side={T.DoubleSide} toneMapped={false} depthTest={false} depthWrite={false}/>
      </mesh>
      <Line points={outline} color="#ffda62" lineWidth={2.2} depthTest={false} depthWrite={false} renderOrder={4} />
    </group>
    {enabled&&!flying&&<>
      <mesh ref={hitArea} onClick={event=>{
        if(event.delta>5)return;
        event.stopPropagation();
        sendLeaf();
      }}>
        <planeGeometry args={[2,2]}/>
        <meshBasicMaterial visible={false}/>
      </mesh>
      <Html center zIndexRange={[8,6]}>
        <button ref={button} className="golden-story-leaf" type="button" aria-label="接住金色枫叶"
          onPointerDown={event=>{
            event.stopPropagation();
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onClick={event=>{event.stopPropagation();sendLeaf()}}/>
      </Html>
    </>}
  </group>;
}
