import {Box3,InstancedMesh,MathUtils,Mesh,Quaternion,Raycaster,Vector3,type Object3D} from 'three';
import type {SceneSheep} from './worldSheepContext';

export type SheepFocusAngle={yaw:number;pitch:number};

const viewingAngles=[-30,30,0,-55,55,-80,80,-110,110,-145,145,180].map(MathUtils.degToRad);
const viewingHeights=[5,12,22,34].map(MathUtils.degToRad);

export function angleDelta(from:number,to:number){
  return Math.atan2(Math.sin(to-from),Math.cos(to-from));
}

function obstaclesFor(scene:Object3D,sheep:Object3D,layers:number){
  const obstacles:{mesh:Mesh;bounds:Box3}[]=[];
  function visit(object:Object3D){
    if(!object.visible||object===sheep||object.userData.distantBackdrop||object.userData.isSheepGoldOutline)return;
    if(object instanceof Mesh&&(object.layers.mask&layers)){
      const materials=Array.isArray(object.material)?object.material:[object.material];
      if(materials.some(material=>material.visible&&(!material.transparent||material.opacity>=.7))){
        const shape=object instanceof InstancedMesh?object:object.geometry;
        if(!shape.boundingBox)shape.computeBoundingBox();
        if(shape.boundingBox&&!shape.boundingBox.isEmpty()){
          obstacles.push({mesh:object,bounds:shape.boundingBox.clone().applyMatrix4(object.matrixWorld)});
        }
      }
    }
    object.children.forEach(visit);
  }
  visit(scene);
  return obstacles;
}

export function chooseSheepFocusAngle(scene:Object3D,sheep:SceneSheep,distance:number,layers:number,previous:SheepFocusAngle){
  scene.updateMatrixWorld();
  const position=sheep.object.getWorldPosition(new Vector3());
  const rotation=sheep.object.getWorldQuaternion(new Quaternion());
  const forward=new Vector3(0,0,1).applyQuaternion(rotation);
  const heading=Math.atan2(forward.x,forward.z);
  const probes=[
    {point:new Vector3(0,.78,.24),weight:3},
    {point:new Vector3(0,.45,0),weight:2},
    {point:new Vector3(0,.19,-.18),weight:1},
  ].map(({point,weight})=>({point:point.multiplyScalar(sheep.scale).applyQuaternion(rotation).add(position),weight}));
  const obstacles=obstaclesFor(scene,sheep.object,layers);
  const raycaster=new Raycaster();
  const ray=raycaster.ray;
  const direction=new Vector3(),intersection=new Vector3();
  const hits:Parameters<Mesh['raycast']>[1]=[];
  raycaster.far=distance-.025;
  raycaster.layers.mask=layers;

  let best=previous,bestScore=Infinity;
  function consider(yaw:number,pitch:number){
    const faceAngle=Math.abs(angleDelta(heading,yaw));
    const turning=Math.abs(angleDelta(previous.yaw,yaw));
    let score=pitch*2.5+Math.abs(faceAngle-Math.PI/6)*.95+turning*.37;
    if(score>=bestScore)return;

    direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    ray.direction.copy(direction).negate();
    for(const {point,weight} of probes){
      ray.origin.copy(point).addScaledVector(direction,distance);
      for(const {mesh,bounds} of obstacles){
        if(!bounds.containsPoint(ray.origin)
          &&(!ray.intersectBox(bounds,intersection)||intersection.distanceToSquared(ray.origin)>raycaster.far**2))continue;
        hits.length=0;
        mesh.raycast(raycaster,hits);
        if(hits.some(hit=>{
          const material=Array.isArray(mesh.material)?mesh.material[hit.face?.materialIndex??0]:mesh.material;
          return material?.visible&&(!material.transparent||material.opacity>=.7);
        })){
          score+=weight*10;
          break;
        }
      }
      if(score>=bestScore)return;
    }
    best={yaw,pitch};
    bestScore=score;
  }

  consider(previous.yaw,previous.pitch);
  for(const pitch of viewingHeights){
    for(const offset of viewingAngles)consider(heading+offset,pitch);
  }
  return best;
}
