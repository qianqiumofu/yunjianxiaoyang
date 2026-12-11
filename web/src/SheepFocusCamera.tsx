import {useContext,useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MathUtils,OrthographicCamera,Spherical,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import {angleDelta,chooseSheepFocusAngle,type SheepFocusAngle} from './sheepFocusView';

type OrbitLimits={minAzimuthAngle:number;maxAzimuthAngle:number;maxPolarAngle:number};
type Orbit=OrbitLimits&{target:Vector3;minZoom:number;maxZoom:number;update:()=>void};
type View={position:Vector3;target:Vector3;zoom:number;orbit:Orbit;limits:OrbitLimits};

export default function SheepFocusCamera(){
  const explorer=useContext(WorldSheepContext);
  const focused=explorer?.focused;
  const invalidate=useThree(state=>state.invalidate);
  const previous=useRef<View|null>(null);
  const lastFocus=useRef<{id:RelicSheepId;width:number;height:number}|null>(null);
  const zoomGoal=useRef<number|null>(null);
  const angleGoal=useRef<SheepFocusAngle|null>(null);
  const scanAfter=useRef(0);
  const target=useRef(new Vector3()).current;
  const shift=useRef(new Vector3()).current;
  const cameraArc=useRef(new Spherical()).current;
  useEffect(()=>{invalidate()},[focused,invalidate]);
  useEffect(()=>()=>{const saved=previous.current;if(saved)Object.assign(saved.orbit,saved.limits)},[]);

  useFrame(({camera,controls,scene,size,clock},delta)=>{
    const saved=previous.current;
    if(!focused&&!saved)return;
    const orbit=controls as unknown as Orbit|null;
    if(!(camera instanceof OrthographicCamera)||!orbit)return;
    const blend=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-10*Math.min(delta,.05));

    if(focused){
      const sheep=explorer?.sheepObjects.get(focused);
      if(!sheep)return;
      if(!saved){
        const {minAzimuthAngle,maxAzimuthAngle,maxPolarAngle}=orbit;
        previous.current={
          position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom,
          orbit,limits:{minAzimuthAngle,maxAzimuthAngle,maxPolarAngle},
        };
        orbit.minAzimuthAngle=-Infinity;
        orbit.maxAzimuthAngle=Infinity;
        orbit.maxPolarAngle=Math.PI/2-MathUtils.degToRad(3);
      }

      const last=lastFocus.current;
      cameraArc.setFromVector3(shift.subVectors(camera.position,orbit.target));
      if(last?.id!==focused||clock.elapsedTime>=scanAfter.current){
        angleGoal.current=chooseSheepFocusAngle(scene,sheep,cameraArc.radius,camera.layers.mask,
          last?.id===focused&&angleGoal.current
            ?angleGoal.current
            :{yaw:cameraArc.theta,pitch:Math.PI/2-cameraArc.phi});
        scanAfter.current=clock.elapsedTime+.48;
      }

      if(last?.id!==focused||last.width!==size.width||last.height!==size.height){
        zoomGoal.current=MathUtils.clamp(
          Math.max(previous.current?.zoom??camera.zoom,Math.min(size.width/4.8,size.height/4.2)),
          orbit.minZoom,orbit.maxZoom,
        );
        lastFocus.current={id:focused,width:size.width,height:size.height};
      }

      sheep.object.getWorldPosition(target);
      target.y+=sheep.scale*.52;
      const moving=target.distanceToSquared(orbit.target)>.000001;
      const angle=angleGoal.current;
      const yawError=angle?angleDelta(cameraArc.theta,angle.yaw):0;
      const pitchError=angle?Math.PI/2-angle.pitch-cameraArc.phi:0;
      const turning=Math.abs(yawError)>.001||Math.abs(pitchError)>.001;
      if(moving||turning){
        orbit.target.lerp(target,blend);
        cameraArc.theta+=yawError*blend;
        cameraArc.phi+=pitchError*blend;
        camera.position.copy(orbit.target).add(shift.setFromSpherical(cameraArc));
      }
      const goal=zoomGoal.current;
      if(goal!==null){
        const next=MathUtils.lerp(camera.zoom,goal,blend);
        zoomGoal.current=Math.abs(goal-next)<.04?null:goal;
        camera.zoom=zoomGoal.current===null?goal:next;
        camera.updateProjectionMatrix();
      }
      if(moving||turning||goal!==null){
        orbit.update();
        if(turning||zoomGoal.current!==null||target.distanceToSquared(orbit.target)>.000001)invalidate();
      }
      return;
    }

    if(!saved)return;
    lastFocus.current=null;
    zoomGoal.current=null;
    angleGoal.current=null;
    camera.position.lerp(saved.position,blend);
    orbit.target.lerp(saved.target,blend);
    camera.zoom=MathUtils.lerp(camera.zoom,saved.zoom,blend);
    if(camera.position.distanceToSquared(saved.position)<.000001
      &&orbit.target.distanceToSquared(saved.target)<.000001&&Math.abs(camera.zoom-saved.zoom)<.04){
      camera.position.copy(saved.position);
      orbit.target.copy(saved.target);
      camera.zoom=saved.zoom;
      Object.assign(saved.orbit,saved.limits);
      previous.current=null;
    }else{
      invalidate();
    }
    camera.updateProjectionMatrix();
    orbit.update();
  });

  return null;
}
