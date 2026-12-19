import {useState,type ReactNode} from 'react';
import type catalog from './catalog.json';
import {photoPreview} from './DiscoverCarousel';
import {PatternHunt,patternHuntProgress} from './SheepChallenges';
import {archiveBody,RelicArchiveText} from './RelicArchiveText';
import './sheep-dialog.css';

export default function RelicArchive({relic,details,onFind,onOpenPattern,showName,children}:{
  relic:(typeof catalog)[number];
  details:string[];
  onFind:(id:string)=>void;
  onOpenPattern?:(id:string)=>void;
  showName?:boolean;
  children?:ReactNode;
}){
  const [portrait,setPortrait]=useState(false);
  const hasPatterns=patternHuntProgress(relic.id,details).total>0;
  const body=archiveBody(relic.text,relic.name);
  const accession=showName?body.match(/^([新故]\d+)[ \t]*(?:\r?\n[ \t]*)+/):null;
  const description=accession?body.slice(accession[0].length):body;
  const photo=<img src={hasPatterns?photoPreview(relic.id):relic.image}
    alt={relic.name+(hasPatterns?'文物照片':'文物原图')} data-portrait={portrait}
    decoding="async" draggable={false}
    onLoad={({currentTarget})=>setPortrait(currentTarget.naturalHeight>currentTarget.naturalWidth)}/>;
  return <div className="sheep-dialog-layout sheep-dialog-archive">
    {hasPatterns?<PatternHunt relic={relic} details={details} onFind={onFind} onOpenPattern={onOpenPattern} preview={photo}/>:
      <div className="sheep-archive-photo sheep-dialog-media">{photo}</div>}
    <div className="sheep-archive-information">
      <section className="sheep-archive-reading" aria-label="文物介绍" tabIndex={0}>
        {showName&&<div className="sheep-archive-heading">
          <h2 className="sheep-dialog-name">{relic.name}</h2>
          <p>{accession?.[1]??'馆藏编号待核实'}</p>
        </div>}
        <p><RelicArchiveText text={description||'文物介绍正在整理。'}/></p>
        {children}
      </section>
    </div>
  </div>;
}
