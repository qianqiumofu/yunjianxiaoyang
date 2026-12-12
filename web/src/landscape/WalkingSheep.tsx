import {Suspense,useContext,useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import * as T from 'three';
import type {LandscapeConfig,SheepConfig,Point2} from './config';
import {random} from './layout';
import {sheepNavigation} from './sheepNavigation';
import GardenSheep from './GardenSheep';
import ReferenceSheep from './ReferenceSheep';
import {catalogSheepProfiles,type RelicSheepId} from './catalogSheepProfiles';
import {gardenSheepLegPose,gardenSheepRig} from './gardenSheepLeg';
import {plantShadow} from './plantGeometry';
import {greetSheep} from '../SheepDialogue';
import {WorldSheepContext} from '../worldSheepContext';
import '../sheep-story-marker.css';

type Navigation=ReturnType<typeof sheepNavigation>;
type NavigationProps={landscape:LandscapeConfig;navigationOverride?:Navigation}|{landscape?:never;navigationOverride:Navigation};
const lastHoverRefresh=new WeakMap<HTMLCanvasElement,number>();

export type SheepStoryCue={id:RelicSheepId;name:string;open:()=>void};
export type SheepStop={current:RelicSheepId|null};

export type SheepReaction={
  target:Point2;
  until:number;
  radius?:number;
  story?:SheepStoryCue;
};

export default function WalkingSheep(props:NavigationProps&{
  config:SheepConfig;motion?:boolean;driveFrames?:boolean;actors:Map<string,Point2>;reaction?:SheepReaction;storyCue?:SheepStoryCue;stop?:SheepStop;
}){
  const {config,motion=true,driveFrames=true,actors,reaction,storyCue,stop}=props;
  const explorer=useContext(WorldSheepContext);
  const sheepObjects=explorer?.sheepObjects;
  const highlighted=Boolean(config.relicId&&explorer?.highlighted===config.relicId);
  const root=useRef<T.Group>(null),body=useRef<T.Group>(null),legs=useRef<T.Group|null>(null);
  const gait=useMemo(()=>new T.Vector2(),[]);
  const {landscape,navigationOverride}=props;
  const navigation=useMemo<Navigation>(()=>landscape
    ?navigationOverride??sheepNavigation(landscape,.72*config.scale)
    :navigationOverride,[landscape,config.scale,navigationOverride]),shadow=useMemo(plantShadow,[]),{invalidate}=useThree();
  const profile=config.relicId?catalogSheepProfiles[config.relicId]:null;
  const cue=storyCue??reaction?.story;
  const story=cue?.id===config.relicId?cue:undefined;
  const isStopped=()=>stop?.current!=null&&stop.current===config.relicId;
  const storyButton=useRef<HTMLButtonElement>(null);
  const moves=motion&&!(profile&&('resting' in profile||'stationary' in profile));
  const state=useRef({x:config.position[0],z:config.position[1],target:null as Point2|null,wait:.5+random(config.seed)*1.8,phase:0,sequence:config.seed,yaw:config.relicId?random(config.seed+11)*Math.PI*2:0});
  const {get}=useThree();
  const drag=useRef<{pointer:number;plane:T.Plane;point:T.Vector3;offset:Point2;finish:()=>void}|null>(null);
  const press=useRef({x:0,y:0,moved:false});
  const hovered=useRef(false);
  const dragged=useRef(false);
  useEffect(()=>()=>drag.current?.finish(),[]);
  const clearance=config.relicId?Math.max(.45,config.scale*1.18):.78;

  useEffect(()=>{
    const id=config.relicId,object=root.current;
    if(!id||!object||!sheepObjects)return;
    sheepObjects.set(id,{object,scale:config.scale});
    invalidate();
    return ()=>{
      if(sheepObjects.get(id)?.object===object)sheepObjects.delete(id);
    };
  },[config.relicId,config.scale,invalidate,sheepObjects]);

  function showOutline(visible:boolean){
    body.current?.traverse(object=>{
      if(object.userData.isSheepGoldOutline)object.visible=visible||highlighted;
    });
    invalidate();
  }
  function openInteraction(){
    if(!config.relicId)return;
    explorer?.meet(config.relicId);
    if(story)story.open();
    else greetSheep(config.relicId);
  }
  useEffect(()=>{
    body.current?.traverse(object=>{
      if(object.userData.isSheepGoldOutline)object.visible=hovered.current||highlighted;
    });
    invalidate();
  },[highlighted,invalidate]);

  function beginDrag(event:ThreeEvent<PointerEvent>){
    const parent=root.current?.parent;
    if(!parent||event.button!==0||!event.isPrimary||drag.current)return;
    event.stopPropagation();
    if(isStopped()){
      press.current={x:event.clientX,y:event.clientY,moved:false};
      return;
    }
    press.current={x:event.clientX,y:event.clientY,moved:false};
    dragged.current=false;
    const pointer=event.pointerId;
    const surface=event.nativeEvent.target;
    const s=state.current;
    const hit=parent.worldToLocal(event.point.clone());
    const controls=get().controls as {enabled:boolean}|null;
    const wasEnabled=controls?.enabled;
    if(controls)controls.enabled=false;
    function finish(){
      drag.current=null;
      s.wait=1.1;
      if(controls&&wasEnabled!==undefined)controls.enabled=wasEnabled;
      window.removeEventListener('pointerup',end);
      window.removeEventListener('pointercancel',end);
      window.removeEventListener('blur',finish);
      surface?.removeEventListener('lostpointercapture',finish);
      invalidate();
    }
    function end(e:PointerEvent){if(e.pointerId===pointer)finish()}
    drag.current={
      pointer,plane:new T.Plane(new T.Vector3(0,1,0),-event.point.y),
      point:new T.Vector3(),offset:[s.x-hit.x,s.z-hit.z],finish,
    };
    (event.target as Element).setPointerCapture(pointer);
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
    window.addEventListener('blur',finish);
    surface?.addEventListener('lostpointercapture',finish);
    s.target=null;
    invalidate();
  }

  function moveDrag(event:ThreeEvent<PointerEvent>){
    const active=drag.current,parent=root.current?.parent;
    if(!active||active.pointer!==event.pointerId||!parent||isStopped())return;
    event.stopPropagation();
    const start=press.current;
    if(Math.hypot(event.clientX-start.x,event.clientY-start.y)>5)start.moved=true;
    if(!start.moved)return;
    if(!event.ray.intersectPlane(active.plane,active.point))return;
    const point=parent.worldToLocal(active.point),s=state.current;
    const x=point.x+active.offset[0],z=point.z+active.offset[1];
    if(!navigation.clear([s.x,s.z],[x,z]))return;
    if([...actors].some(([id,p])=>id!==config.id&&Math.hypot(x-p[0],z-p[1])<clearance
      &&Math.hypot(x-p[0],z-p[1])<Math.hypot(s.x-p[0],s.z-p[1])))return;
    s.x=x;
    s.z=z;
    if(!dragged.current&&config.relicId){
      dragged.current=true;
      explorer?.meet(config.relicId);
    }
    actors.set(config.id,[x,z]);
    invalidate();
  }
  useEffect(()=>()=>{actors.delete(config.id)},[actors,config.id]);
  useEffect(()=>{if(!moves||!driveFrames)return;const timer=window.setInterval(invalidate,1000/24);return()=>clearInterval(timer);},[moves,driveFrames,invalidate]);
  useEffect(()=>()=>{shadow.dispose();},[shadow]);
  useFrame(({camera,gl,events},delta)=>{
    const marker=storyButton.current;
    if(marker&&camera instanceof T.OrthographicCamera){
      const pixels=Math.round(T.MathUtils.clamp(30*Math.sqrt(camera.zoom/60*config.scale/.65),24,46));
      const size=`${pixels}px`;
      if(marker.style.getPropertyValue('--story-question-size')!==size)marker.style.setProperty('--story-question-size',size);
    }
    const r=root.current,b=body.current;if(!r||!b)return;const s=state.current,dt=Math.min(delta,.05);
    let distanceWalked=0;
    const stopped=isStopped();
    if(stopped){
      drag.current?.finish();
      s.target=null;
      s.wait=.45;
    }else if(reaction&&performance.now()<reaction.until
      &&(reaction.radius===undefined||Math.hypot(reaction.target[0]-s.x,reaction.target[1]-s.z)<=reaction.radius)){
      const [x,z]=reaction.target;
      const heading=Math.atan2(x-s.x,z-s.z);
      const difference=heading-s.yaw;
      s.yaw+=Math.atan2(Math.sin(difference),Math.cos(difference))*Math.min(1,dt*9);
      s.target=null;
      s.wait=.45;
    }else if(moves&&!drag.current){
      if(!s.target){s.wait-=dt;if(s.wait<=0){s.target=navigation.target([s.x,s.z],s.sequence+=17);if(!s.target)s.wait=1.2;}}
      if(s.target){
        const dx=s.target[0]-s.x,dz=s.target[1]-s.z,distance=Math.hypot(dx,dz);
        if(distance<.035){s.target=null;s.wait=1.4+random(s.sequence+7)*2.1;}
        else{
          const step=Math.min(distance,dt*config.speed*.78),nx=s.x+dx/distance*step,nz=s.z+dz/distance*step;
          if(navigation.valid(nx,nz)&&![...actors].some(([id,p])=>id!==config.id&&Math.hypot(nx-p[0],nz-p[1])<clearance)){s.x=nx;s.z=nz;distanceWalked=step;const desired=Math.atan2(dx,dz);s.yaw+=Math.atan2(Math.sin(desired-s.yaw),Math.cos(desired-s.yaw))*Math.min(1,dt*5);}
          else{s.target=null;s.wait=.7;}
        }
      }
      s.phase=(s.phase+distanceWalked*Math.PI*2/(.54*config.scale))%(Math.PI*2);
    }
    actors.set(config.id,[s.x,s.z]);
    const strength=T.MathUtils.damp(gait.y,distanceWalked>0?1:0,14,dt);
    gait.set(s.phase,strength);
    r.position.set(s.x,navigation.height(s.x,s.z),s.z);r.rotation.y=s.yaw;
    if(distanceWalked>0&&events.update){
      const canvas=gl.domElement,now=performance.now();
      if(now-(lastHoverRefresh.get(canvas)??-Infinity)>=32){
        lastHoverRefresh.set(canvas,now);
        // Recheck after the frame has applied every sheep's new world transform.
        if(canvas.matches(':hover'))queueMicrotask(()=>events.update?.());
      }
    }
    b.position.y=(1-Math.cos(s.phase*4))*.0025*strength;b.rotation.z=Math.sin(s.phase)*.018*strength;
    legs.current?.children.forEach((leg,i)=>{
      const phase=s.phase+[Math.PI*.5,Math.PI*1.5,0,Math.PI][i];
      const pose=gardenSheepLegPose({x:leg.position.x,z:leg.position.z,phase,walking:strength>.001,strength,stanceFraction:.76,scale:config.scale,yaw:s.yaw,rootX:s.x,rootZ:s.z,rootY:r.position.y,bob:b.position.y,roll:b.rotation.z,height:navigation.height});
      leg.rotation.x=pose.angle;
      const [shin,hoof]=leg.children;
      shin.position.y=(gardenSheepRig.rootOverlap-pose.reach)/2;
      shin.scale.y=pose.reach+gardenSheepRig.rootOverlap;
      hoof.position.y=-pose.reach;
    });
  });
  const fallbackSheep=<GardenSheep white={config.model==='white-enamel'||config.model==='blue-white'} legs={legs}
    finish={config.model==='celadon'?'celadon':config.model==='blue-white'?'porcelain':'enamel'}/>;
  return <group ref={root} name={`Sheep_${config.id}`} userData={{relicId:config.relicId}} position={[config.position[0],navigation.height(...config.position),config.position[1]]}>
    {story&&<Html center position={[0,config.scale*((profile?.headHeight??1)+.34),0]}
      wrapperClass="sheep-story-marker" zIndexRange={[6,4]}>
      <button ref={storyButton} type="button" className="sheep-story-question" title={`听${story.name}讲故事`}
        aria-label={`听${story.name}讲故事`} onPointerDown={event=>event.stopPropagation()}
        onClick={event=>{event.stopPropagation();openInteraction()}}>?</button>
    </Html>}
    <mesh position={[0,.003,-.03]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.65,.95]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>
    {highlighted&&<mesh position={[0,.035,0]} rotation={[-Math.PI/2,0,0]} renderOrder={1}>
      <ringGeometry args={[config.scale*.92,config.scale*1.05,48]}/>
      <meshBasicMaterial color="#ffe08a" toneMapped={false}/>
    </mesh>}
    <group ref={body} scale={config.scale} onPointerDown={beginDrag} onPointerMove={moveDrag}
      onPointerOver={event=>{
        if(event.nativeEvent.pointerType!=='mouse')return;
        event.stopPropagation();
        hovered.current=true;
        showOutline(true);
      }}
      onPointerOut={()=>{hovered.current=false;showOutline(false)}}
      onPointerCancel={()=>{hovered.current=false;showOutline(false)}}
      onClick={event=>{
        if(!config.relicId)return;
        event.stopPropagation();
        if(!press.current.moved&&event.delta<=5)openInteraction();
      }}>
      {config.relicId?<Suspense fallback={null}><ReferenceSheep id={config.relicId} gait={gait} fallback={fallbackSheep}/></Suspense>
        :fallbackSheep}
    </group>
  </group>;
}
