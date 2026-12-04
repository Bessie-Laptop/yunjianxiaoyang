import {prefetchSceneSheep} from './sceneSheepImages';
import SiteBrand from './SiteBrand';
import {ChallengeStatus,PatternHunt,useSheepChallenges} from './SheepChallenges';
import RoundClose from './RoundClose';
import Intro from './Intro';
import HomeBackdrop from './HomeBackdrop';
import {lazy,Suspense,useEffect,useRef,useState,type ReactNode} from 'react';
import catalog from './catalog.json';
import ArchiveKeywords from './ArchiveKeywords';
import DiscoverCarousel, {loadDiscoverPreviews,photoPreview,sheepArt} from './DiscoverCarousel';
import './portal.css';
import './sheep-world-map.css';
import {migratePatternProgress,patternPreview,patternStickers} from './patternStickers';
import {PatternLibrary,type Sticker} from './Patterns';
const groups=['青铜器','玉石器','陶瓷','珐琅','雕塑'];
import {discoveriesKey,discoveriesToUnlock,discoveryCount,readDiscoveries,worlds} from './worldProgress';

const loadWorldMap=()=>import('./SheepWorldMap');
const SheepWorldMap=lazy(loadWorldMap);
const Workshop=lazy(()=>import('./Workshop'));

function useWarmPortal(){
  useEffect(()=>{
    const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    if(connection?.saveData||connection?.effectiveType?.endsWith('2g'))return;
    let active=true;
    async function warm(){
      const patterns=patternStickers.map(({id})=>{
        const image=new Image();
        image.fetchPriority='low';
        image.src=patternPreview(id);
        return image.decode();
      });
      await Promise.allSettled([loadDiscoverPreviews('low'),...patterns]);
      if(active)void loadWorldMap().catch(()=>{});
    }
    const timer=window.setTimeout(()=>void warm(),300);
    return ()=>{active=false;window.clearTimeout(timer)};
  },[]);
}

function PortalModule({children,preload}:{children:ReactNode;preload?:()=>Promise<unknown>}){
  const content=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let active=true;
    const images=Array.from(content.current?.querySelectorAll('img')??[]);
    // Decode the mounted images in parallel and let a failed image settle too.
    const decoding=images.map(image=>{
      image.loading='eager';
      return image.decode();
    });
    void Promise.allSettled(preload?[...decoding,preload()]:decoding).then(()=>{if(active)setReady(true)});
    return ()=>{active=false};
  },[preload]);
  return <>{!ready&&<p className="portal-module-status" role="status">正在加载图片…</p>}<div ref={content}
    className={`portal-module ${ready?'portal-module-ready':'portal-module-loading'}`}
    aria-busy={!ready} inert={!ready}>{children}</div></>;
}

function ArchiveArticle({name,preview,children}:{name:string;preview:string;children:ReactNode}){
  const article=useRef<HTMLElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let active=true;
    const images=Array.from(article.current?.querySelectorAll('img')??[]);
    void Promise.allSettled(images.map(image=>image.decode())).then(()=>{if(active)setReady(true)});
    return ()=>{active=false};
  },[]);
  return <>
    {!ready&&<div className="portal-archive-preview" role="status">
      <img src={preview} alt=""/>
      <p>正在加载文物原图…</p>
    </div>}
    <article ref={article} role="dialog" aria-modal="true" aria-label={name}
      className={ready?'portal-archive-ready':'portal-archive-loading'}
      aria-busy={!ready} inert={!ready} onClick={event=>event.stopPropagation()}>{children}</article>
  </>;
}

function archiveBody(text:string,name:string){
  const firstBreak=text.indexOf('\n');
  if(firstBreak<0)return text;
  const firstLine=text.slice(0,firstBreak).trim();
  const baseName=name.replace(/（[^）]+）$/,'');
  return firstLine===name||firstLine===baseName
    ?text.slice(firstBreak+1).replace(/^(?:[ \t]*\r?\n)+/,'')
    :text;
}

function RelicArchiveText({text}:{text:string}){
  const keywordLine=text.match(/\r?\n关键词[：:]([^\r\n]*)\s*$/);
  if(!keywordLine)return <>{text}</>;

  const introduction=text.slice(0,keywordLine.index);
  const keywords=keywordLine[1].trim().replace(/\s+/g,' ');
  return <><ArchiveKeywords text={introduction} keywords={keywords}/>{keywordLine[0]}</>;
}

const tabs=['寻羊揭谜','羊羊世界','陶艺羊羊工坊','我的收藏','纹样图鉴'];
const titles=['寻羊揭谜・纹里寻羊','羊羊世界・云间漫游','陶艺羊羊工坊・塑新吉祥','我的收藏','纹样图鉴・观形识纹'];
const intro=['在软软的云间小世界里，藏着来自千百年前的吉羊纹样。','你可以先在【寻羊揭谜】里翻开纹样卡片，揭开古羊的秘密档案；','再踏入【羊羊世界】，跟着流云溪水，和慢悠悠游荡的文物小羊碰面；','最后走进【陶艺羊羊工坊】，亲手捏一只属于自己的祥瑞小羊，把古老纹样变成独属于你的小宝藏。','来和古小羊打个招呼，在云间，慢慢遇见吉祥。'];
function read<T,>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}catch{return fallback}}
type Work={id:number;name:string;color:string;horn:number;stickers?:Sticker[]};
function Lamb({color,horn}:{color:string;horn:number}){return <svg viewBox="0 0 400 300" role="img" aria-label="吉羊创作草稿"><ellipse cx="205" cy="253" rx="105" ry="14" fill="#cad2b1" opacity=".4"/><g stroke="#6e795d" strokeWidth="3"><path d="M148 201v43m40-37v40m61-43v40m31-48v45" strokeWidth="13" strokeLinecap="round"/><ellipse cx="211" cy="175" rx="85" ry="62" fill={color}/><ellipse cx="141" cy="123" rx="44" ry="48" fill={color}/><ellipse cx="104" cy="143" rx="26" ry="19" fill={color}/><path d="M116 88q-40-38-48-8q-6 25 25 23" fill="none" stroke="#d5b77d" strokeWidth={10+horn*2}/><path d="M166 88q37-39 44-7q4 24-23 22" fill="none" stroke="#d5b77d" strokeWidth={10+horn*2}/><circle cx="125" cy="121" r="4" fill="#465941" stroke="none"/><path d="M185 161q-24-30-37-6q-8 23 18 22m66-18q-24-30-37-6q-8 23 18 22m47 12q-24-30-37-6q-8 23 18 22" fill="none" stroke="#ffffff" strokeOpacity=".65"/></g></svg>}
export default function Portal(){useWarmPortal();const {progress,record}=useSheepChallenges();const params=new URLSearchParams(location.search);const returningToWorlds=params.get('tab')==='worlds';const linkedRelic=params.get('tab')==='discover'?catalog.find(item=>item.id===params.get('relic')):undefined;const [showIntro,setShowIntro]=useState(!returningToWorlds&&!linkedRelic);const [introFinished,setIntroFinished]=useState(false);const [tab,setTab]=useState(linkedRelic?0:returningToWorlds?1:-1),[group,setGroup]=useState(linkedRelic?.group??'青铜器'),[found,setFound]=useState<string[]>(readDiscoveries),[selected,setSelected]=useState<typeof catalog[number]|null>(linkedRelic??null),[works,setWorks]=useState<Work[]>(()=>read('sheep-works',[])),[cardJump,setCardJump]=useState({id:'',version:0}),[patternJump,setPatternJump]=useState<string>(),[learned,setLearned]=useState<string[]>(()=>migratePatternProgress(read<string[]>('sheep-patterns',[])));useEffect(()=>{localStorage.setItem('sheep-patterns',JSON.stringify(learned))},[learned]);const unlocked=learned;const openPattern=(id:string)=>{setSelected(null);setPatternJump(id);setTab(4);window.scrollTo(0,0)};const library=(relic?:string)=><PatternLibrary relic={relic} initialPattern={relic?undefined:patternJump} onOpenPattern={openPattern} foundDetails={progress.details} onCardClose={()=>setPatternJump(undefined)} learned={learned} onLearn={id=>setLearned(v=>v.includes(id)?v:[...v,id])} onExplore={()=>{setPatternJump(undefined);setTab(0);window.scrollTo(0,0)}} onFind={id=>{const r=catalog.find(r=>r.id===id);if(r){setPatternJump(undefined);setSelected(null);setGroup(r.group);setTab(0);setCardJump(jump=>({id:r.id,version:jump.version+1}));window.scrollTo(0,0)}}}/>;useEffect(()=>{document.title='云间寻小羊｜云里慢悠悠，去找古小羊';},[]);useEffect(()=>{localStorage.setItem(discoveriesKey,JSON.stringify(found))},[found]);useEffect(()=>{localStorage.setItem('sheep-works',JSON.stringify(works))},[works]);const open=(r:typeof catalog[number])=>{setSelected(r);setFound(f=>f.includes(r.id)?f:[...f,r.id])};const count=(g:string)=>discoveryCount(found,g);const cards=(list:typeof catalog)=><div className="portal-cards">{list.map(r=><button className="portal-relic" key={r.id} onClick={()=>open(r)}><div className={'portal-photo '+(!found.includes(r.id)?'unfound':'')}>{found.includes(r.id)?<img src={sheepArt(r.id)} alt={r.name+'的创意羊羊'} loading="lazy"/>:<><span className="portal-mystery"><Lamb color="#c6ceb9" horn={2}/></span><b>?</b></>}</div><small>{r.group} · {found.includes(r.id)?'已发现':'待揭晓'}</small><h3>{found.includes(r.id)?r.name:'纹样里，藏着谁？'}</h3><span>{found.includes(r.id)?'再读文物档案 ↗':'翻开秘密档案 ↗'}</span></button>)}</div>;
const selectedWorld=worlds.find(([, , worldGroup])=>worldGroup===selected?.group);
const worldLockDialog=useRef<HTMLDialogElement>(null);const sourcesDialog=useRef<HTMLDialogElement>(null);
const selectedWorldCount=selectedWorld?count(selectedWorld[2]):0;
return <div className={"portal portal-tab-"+tab+(introFinished?" portal-intro-finished":"")}>{showIntro&&<Intro onDone={()=>{setIntroFinished(true);setShowIntro(false)}}/>}<header className="portal-header"><SiteBrand/><nav aria-label="主要模块"><button aria-label="首页" title="首页" aria-current={tab===-1?'page':undefined} onClick={()=>{setTab(-1)}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></svg></button>{[4,0,1].map(i=><button key={tabs[i]} onClick={()=>{setTab(i)}} aria-current={tab===i?'page':undefined}>{tabs[i]}</button>)}</nav><div className="portal-header-progress"><ChallengeStatus progress={progress}/></div></header><main className="portal-main">{tab===-1&&<section className="portal-hero"><HomeBackdrop/><div className="portal-hero-copy"><h1 className="home-title"><span className="home-title-first">云里慢悠悠</span><span className="home-title-second">去找古小羊<span className="home-title-sheep">🐑</span></span></h1><p>{intro[0]}</p><button className="portal-cta" onClick={()=>{setPatternJump(undefined);setTab(4);window.scrollTo(0,0)}}>开启云间小旅程 →</button><p className="home-english">A LITTLE WANDER&nbsp;&nbsp; A LITTLE WONDER</p></div></section>}{tab!==-1&&<section className="portal-section" id="portal-gallery"><div className="portal-section-title"><div><small>0{tab===4?3:tab+1} / {['DISCOVER','WANDER','CREATE','COLLECT','PATTERNS'][tab]}</small><h2>{titles[tab]}</h2></div><p>{['翻开一张卡片，让千百年前的小羊与你相遇。','五方小境，五种材质，收藏不同的吉祥。','从一只素坯开始，把你的心意捏成小羊。','把亲手制作的小羊，好好珍藏起来。','从一笔一画里，认识古人的巧思。'][tab]}</p></div><PortalModule key={tab} preload={tab===0?loadDiscoverPreviews:undefined}>{tab===4&&library()}{tab===0&&<><div className="portal-filters">{groups.map(g=><button className={group===g?'active':''} key={g} onClick={()=>{if(g!==group){setGroup(g);setCardJump(jump=>({...jump,id:''}))}}}>{g}<small>{count(g)} / {catalog.filter(r=>r.group===g).length}</small></button>)}</div><DiscoverCarousel key={group+cardJump.version} initialRelicId={cardJump.id} items={catalog.filter(r=>r.group===group)} found={found} onDiscover={r=>setFound(f=>f.includes(r.id)?f:[...f,r.id])} onDetails={open}/><p className="portal-note">揭晓羊羊即记录发现进度。每组发现2件，开放对应世界入口。</p></>}{tab===1&&<Suspense fallback={<div className="sheep-world-map"><p className="portal-module-status" role="status">正在加载地图…</p></div>}><SheepWorldMap found={found}/></Suspense>}{tab===2&&<Suspense><Workshop unlocked={unlocked} onSave={w=>{localStorage.setItem("sheep-works",JSON.stringify([w,...works]));setWorks(v=>[w,...v])}} onQuiz={()=>setTab(4)}/></Suspense>}</PortalModule></section>}</main>{tab!==2&&<footer className="portal-footer"><span>云里慢悠悠，去找古小羊🐑</span><button type="button" className="portal-sources-button" aria-haspopup="dialog" onClick={()=>sourcesDialog.current?.showModal()}>数据来源</button><dialog ref={sourcesDialog} className="portal-data-sources" aria-labelledby="portal-sources-title"><h2 id="portal-sources-title">数据来源</h2><p><strong>文物资料</strong><br/><a href="https://www.dpm.org.cn/explore/collections.html" target="_blank" rel="noopener">故宫博物院官网 · 藏品</a></p><p><strong>纹样资料</strong><br/>黄清穗编著，《中国经典纹样图鉴》，北京：人民邮电出版社，2021年1月。</p><form method="dialog"><button type="submit" autoFocus>关闭</button></form></dialog></footer>}{selected&&<div className="portal-modal" onClick={()=>setSelected(null)}><ArchiveArticle key={selected.id} name={selected.name} preview={photoPreview(selected.id)}><RoundClose className="portal-close" aria-label="关闭档案" onClick={()=>setSelected(null)}/><div className="portal-relic-media"><img src={selected.image} alt={selected.name} fetchPriority="high"/><PatternHunt key={selected.id} relic={selected} details={progress.details} onFind={id=>record("details",id)}/></div><div><h2>{selected.name}</h2><p className="portal-record">{selected.text?<RelicArchiveText text={archiveBody(selected.text,selected.name)}/>:'本地图片已归档，正式介绍正在整理。'}</p>{library(selected.id)}{selectedWorld&&(selectedWorldCount>=discoveriesToUnlock?<a className="portal-cta onward-button" href={'?scene='+selectedWorld[0]} onPointerEnter={()=>prefetchSceneSheep(selectedWorld[0])} onPointerDown={()=>prefetchSceneSheep(selectedWorld[0])} onFocus={()=>prefetchSceneSheep(selectedWorld[0])}>前往羊羊世界 →</a>:<><button type="button" className="portal-cta onward-button" onClick={()=>worldLockDialog.current?.showModal()}>前往羊羊世界 →</button><dialog ref={worldLockDialog} className="portal-world-lock" aria-labelledby="portal-world-lock-title" aria-describedby="portal-world-lock-message" onClick={e=>e.stopPropagation()}><h3 id="portal-world-lock-title">{selectedWorld[1]}尚未解锁</h3><p id="portal-world-lock-message">在「寻羊揭谜」中发现 {discoveriesToUnlock} 件{selectedWorld[2]}文物后即可进入。当前已发现 {selectedWorldCount} 件。</p><form method="dialog"><button className="portal-cta" autoFocus>知道了</button></form></dialog></>)}</div></ArchiveArticle></div>}</div>}
