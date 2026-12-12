import CeramicActors from './CeramicActors';
import {useRef} from 'react';
import FixedBackdrop from '../FixedBackdrop';
import CeramicTerrain from './CeramicTerrain';
import type {CeramicStage} from './config';
import {stageRank} from './config';
import CeramicWater from './CeramicWater';
import CeramicRocks from './CeramicRocks';
import CeramicPlants from './CeramicPlants';
import CeramicBackdrop from './CeramicBackdrop';
import CeramicBridge from './CeramicBridge';
import CreekEddy from './CreekEddy';
import {creekEddySpots} from './creekEddyLayout';
import type {SheepReaction,SheepStoryCue} from '../landscape/WalkingSheep';
import type {Point2} from '../landscape/config';

export default function CeramicWorld({stage='complete',motion=true,backdrop=true,reaction,storyCue,onCall}:{stage?:CeramicStage;motion?:boolean;backdrop?:boolean;
  reaction?:SheepReaction;storyCue?:SheepStoryCue;onCall?:(target:Point2)=>void}){
  const sample=new URLSearchParams(location.search).get('sample');
  const eddy=useRef({point:creekEddySpots[0].point,strength:0});
  const showEddy=Boolean(onCall)&&stageRank(stage)>=4;
  return <group name="CeramicCreek"><CeramicTerrain/>{stageRank(stage)>=1&&<CeramicWater motion={motion} eddy={showEddy?eddy:undefined}/>} {stageRank(stage)>=2&&<><CeramicRocks clearEddy={showEddy}/><CeramicBridge/></>}{stageRank(stage)>=3&&<CeramicPlants motion={motion} sample={sample==='bamboo'||sample==='fern'?sample:undefined}/>}  {stageRank(stage)>=4&&<><CeramicActors motion={motion} reaction={reaction} storyCue={storyCue}/>{onCall&&<CreekEddy motion={motion} onRipple={onCall} eddy={eddy}/>}</>} {stageRank(stage)>=5&&backdrop&&<FixedBackdrop azimuth={Math.PI/4} polar={Math.atan2(17,10)} target={[0,.65,0]}><CeramicBackdrop motion={motion}/></FixedBackdrop>}</group>;
}
