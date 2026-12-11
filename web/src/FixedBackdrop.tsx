import {useMemo,useRef,type ReactNode} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';

export default function FixedBackdrop({azimuth,polar,target=[0,0,0],children}:{
  azimuth:number;
  polar:number;
  target?:[number,number,number];
  children:ReactNode;
}){
  const ref=useRef<T.Group>(null);
  const {camera,controls}=useThree();
  const [x,y,z]=target;
  const data=useMemo(()=>{
    const reference=new T.PerspectiveCamera();
    reference.position.set(Math.sin(polar)*Math.sin(azimuth),Math.cos(polar),Math.sin(polar)*Math.cos(azimuth));
    reference.lookAt(0,0,0);
    return {
      inverse:reference.quaternion.clone().invert(),
      defaultTarget:new T.Vector3(x,y,z),
      anchor:new T.Vector3(),
      direction:new T.Vector3(),
      down:new T.Vector3(),
    };
  },[azimuth,polar,x,y,z]);

  useFrame(()=>{
    const backdrop=ref.current;
    if(!backdrop)return;
    const orbit=controls as unknown as {target:T.Vector3}|null;
    data.anchor.copy(orbit?.target??data.defaultTarget);
    backdrop.quaternion.copy(camera.quaternion).multiply(data.inverse);

    if(camera instanceof T.OrthographicCamera){
      // Moving along the view axis keeps the same orthographic composition.
      // Keep scenery well behind the island even when the orbit target follows a close-up.
      const direction=data.direction.set(0,0,-1).applyQuaternion(camera.quaternion);
      const anchorDepth=direction.dot(data.anchor)-direction.dot(camera.position);
      const backdropDepth=T.MathUtils.lerp(camera.near,camera.far,2/3);
      data.anchor.addScaledVector(direction,backdropDepth-anchorDepth);
    }

    backdrop.position.copy(data.defaultTarget).applyQuaternion(backdrop.quaternion).negate().add(data.anchor);
    backdrop.position.add(data.down.set(0,-.35,0).applyQuaternion(camera.quaternion));
    backdrop.updateMatrixWorld();
  });
  return <group ref={ref} userData={{distantBackdrop:true}}>{children}</group>;
}
