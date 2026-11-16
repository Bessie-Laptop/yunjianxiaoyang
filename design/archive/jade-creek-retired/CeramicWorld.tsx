import JadePath from './JadePath';
import CeramicTerrain from './CeramicTerrain';
import type {CeramicStage} from './config';
import {stageRank} from './config';
import CeramicWater from './CeramicWater';
import CeramicRocks from './CeramicRocks';
import CeramicPlants from './JadePlants';
import CeramicActors from './CeramicActors';
import CeramicBackdrop from './CeramicBackdrop';


export default function CeramicWorld({stage='complete',motion=true,backdrop=true}:{stage?:CeramicStage;motion?:boolean;backdrop?:boolean}){

  return <group name="CeramicCreek"><CeramicTerrain/><JadePath/>{stageRank(stage)>=1&&<CeramicWater motion={motion}/>} {stageRank(stage)>=2&&<><CeramicRocks/></>}{stageRank(stage)>=3&&<CeramicPlants/>} {stageRank(stage)>=4&&<CeramicActors motion={motion}/>} {stageRank(stage)>=5&&backdrop&&<CeramicBackdrop motion={motion}/>}</group>;
}




