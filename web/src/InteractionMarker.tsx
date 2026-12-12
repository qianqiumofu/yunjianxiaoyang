import {Html} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useEffect,useState} from 'react';
import './interaction-marker.css';

export default function InteractionMarker({height,depth=0,foreground=false,action}:{height:number;depth?:number;foreground?:boolean;action?:{label:string;activate:()=>void}}) {
  const canvas=useThree(state=>state.gl.domElement);
  const [portal,setPortal]=useState<HTMLElement|null>(null);

  useEffect(()=>{
    if (!foreground) return;
    setPortal(canvas.parentElement);
  },[canvas,foreground]);

  if (foreground&&!portal) return null;
  return <Html center position={[0,height,depth]} portal={foreground&&portal?{current:portal}:undefined} wrapperClass="interaction-marker-anchor" zIndexRange={[2,1]}>
    {action?<button type="button" className="interaction-marker-button" aria-label={action.label}
      onPointerDown={event=>event.stopPropagation()}
      onClick={event=>{event.stopPropagation();action.activate()}}>
      <span className="interaction-marker" aria-hidden="true"/>
    </button>:<span className="interaction-marker" aria-hidden="true"/>}
  </Html>;
}
