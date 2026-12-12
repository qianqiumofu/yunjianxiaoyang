import CeramicActors from './CeramicActors';
import FixedBackdrop from '../FixedBackdrop';
import CeramicTerrain from './CeramicTerrain';
import type {CeramicStage} from './config';
import {stageRank} from './config';
import CeramicWater from './CeramicWater';
import CeramicRocks from './CeramicRocks';
import CeramicPlants from './CeramicPlants';
import CeramicBackdrop from './CeramicBackdrop';
import CeramicBridge from './CeramicBridge';
import CreekWhistle from './CreekWhistle';
import type {SheepReaction,SheepStoryCue} from '../landscape/WalkingSheep';
import type {Point2} from '../landscape/config';

export default function CeramicWorld({stage='complete',motion=true,backdrop=true,reaction,storyCue,onCall}:{stage?:CeramicStage;motion?:boolean;backdrop?:boolean;
  reaction?:SheepReaction;storyCue?:SheepStoryCue;onCall?:(target:Point2)=>void}){
  const sample=new URLSearchParams(location.search).get('sample');
  return <group name="CeramicCreek"><CeramicTerrain/>{stageRank(stage)>=1&&<CeramicWater motion={motion}/>} {stageRank(stage)>=2&&<><CeramicRocks/><CeramicBridge/></>}{stageRank(stage)>=3&&<CeramicPlants motion={motion} sample={sample==='bamboo'||sample==='fern'?sample:undefined}/>}  {stageRank(stage)>=4&&<><CeramicActors motion={motion} reaction={reaction} storyCue={storyCue}/>{onCall&&<CreekWhistle onCall={onCall}/>}</>} {stageRank(stage)>=5&&backdrop&&<FixedBackdrop azimuth={Math.PI/4} polar={Math.atan2(17,10)} target={[0,.65,0]}><CeramicBackdrop motion={motion}/></FixedBackdrop>}</group>;
}
