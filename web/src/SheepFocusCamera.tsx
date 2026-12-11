import {useContext,useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MathUtils,OrthographicCamera,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';

type Orbit={target:Vector3;minZoom:number;maxZoom:number;update:()=>void};
type View={position:Vector3;target:Vector3;zoom:number};

export default function SheepFocusCamera(){
  const explorer=useContext(WorldSheepContext);
  const focused=explorer?.focused;
  const invalidate=useThree(state=>state.invalidate);
  const previous=useRef<View|null>(null);
  const lastFocus=useRef<{id:RelicSheepId;width:number;height:number}|null>(null);
  const zoomGoal=useRef<number|null>(null);
  const target=useRef(new Vector3()).current;
  const shift=useRef(new Vector3()).current;
  useEffect(()=>{invalidate()},[focused,invalidate]);

  useFrame(({camera,controls,size},delta)=>{
    const saved=previous.current;
    if(!focused&&!saved)return;
    const orbit=controls as unknown as Orbit|null;
    if(!(camera instanceof OrthographicCamera)||!orbit)return;
    const blend=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-10*Math.min(delta,.05));

    if(focused){
      const sheep=explorer?.sheepObjects.get(focused);
      if(!sheep)return;
      if(!saved)previous.current={position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};

      const last=lastFocus.current;
      if(last?.id!==focused||last.width!==size.width||last.height!==size.height){
        zoomGoal.current=MathUtils.clamp(
          Math.max(previous.current?.zoom??camera.zoom,Math.min(size.width/4.8,size.height/4.2)),
          orbit.minZoom,orbit.maxZoom,
        );
        lastFocus.current={id:focused,width:size.width,height:size.height};
      }

      sheep.getWorldPosition(target);
      target.y+=.25;
      shift.subVectors(target,orbit.target);
      const moving=shift.lengthSq()>.000001;
      if(moving){
        shift.multiplyScalar(blend);
        orbit.target.add(shift);
        camera.position.add(shift);
      }
      const goal=zoomGoal.current;
      if(goal!==null){
        const next=MathUtils.lerp(camera.zoom,goal,blend);
        zoomGoal.current=Math.abs(goal-next)<.04?null:goal;
        camera.zoom=zoomGoal.current===null?goal:next;
        camera.updateProjectionMatrix();
      }
      if(moving||goal!==null){
        orbit.update();
        if(zoomGoal.current!==null||target.distanceToSquared(orbit.target)>.000001)invalidate();
      }
      return;
    }

    if(!saved)return;
    lastFocus.current=null;
    zoomGoal.current=null;
    camera.position.lerp(saved.position,blend);
    orbit.target.lerp(saved.target,blend);
    camera.zoom=MathUtils.lerp(camera.zoom,saved.zoom,blend);
    if(camera.position.distanceToSquared(saved.position)<.000001
      &&orbit.target.distanceToSquared(saved.target)<.000001&&Math.abs(camera.zoom-saved.zoom)<.04){
      camera.position.copy(saved.position);
      orbit.target.copy(saved.target);
      camera.zoom=saved.zoom;
      previous.current=null;
    }else{
      invalidate();
    }
    camera.updateProjectionMatrix();
    orbit.update();
  });

  return null;
}
