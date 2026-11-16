import type {PavilionConfig,Point2} from './config';

export const PAVILION_STEPS={count:3,firstCentre:.47,spacing:.16,depth:.30,width:1.16,widthStep:.045,height:.055,firstHeight:.029};

/** Entrance + stair foot share an axis. The path's last segment approaches this axis. */
export function pavilionEntry(config:PavilionConfig,extra=0):Point2{
  const distance=config.platform[1]*.5+PAVILION_STEPS.firstCentre+PAVILION_STEPS.depth*.5+extra;
  return [config.position[0]+Math.sin(config.rotation)*distance,config.position[1]+Math.cos(config.rotation)*distance];
}
