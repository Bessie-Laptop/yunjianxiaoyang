const fs=require('fs'),path=require('path');const root=process.cwd(),out=path.join(root,'web/public/catalog');fs.mkdirSync(out,{recursive:true});const groups=['青铜器','玉石器','陶瓷','珐琅','雕塑'];const rows=[];for(const group of groups){const dir=path.join(root,'relics',group);for(const entry of fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory())){const folder=path.join(dir,entry.name);const imgs=fs.readdirSync(folder).filter(n=>/\.(png|jpg|jpeg|webp)$/i.test(n));if(!imgs.length)continue;const id='r'+rows.length,ext=path.extname(imgs[0]);fs.copyFileSync(path.join(folder,imgs[0]),path.join(out,id+ext));const introDir=path.join(root,'Introduction',group);let text='';if(fs.existsSync(introDir)){const names=fs.readdirSync(introDir);const file=names.find(n=>n.includes(entry.name)&&/\.txt$/i.test(n));if(file)text=fs.readFileSync(path.join(introDir,file),'utf8')}rows.push({id,name:entry.name,group,image:'/catalog/'+id+ext,text});}}fs.writeFileSync('web/src/catalog.json',JSON.stringify(rows,null,2));for(const [folder,name] of [['01-古玉牧场-玉石器','jade'],['02-吉金古墟-青铜器','bronze'],['03-青釉溪坞-陶瓷','ceramic'],['04-锦彩芳苑-珐琅','garden'],['05-朴石郊原-雕塑','stone']])fs.copyFileSync(path.join(root,'design/scenes',folder,'reference.png'),path.join(out,name+'.png'));console.log('文物卡片',rows.length);
// Keep the second member of the stone-sheep pair at a stable ID, without renumbering existing cards.
const pairFile=path.join(root,'relics','雕塑','石羊','全（石羊2）.jpg');
if(fs.existsSync(pairFile)){
 const first=rows.find(r=>r.id==='r22');if(first)first.name='石羊（一）';
 fs.copyFileSync(pairFile,path.join(out,'r28.jpg'));
 const secondIntro=fs.readFileSync(path.join(root,'Introduction','雕塑','石羊2.txt'),'utf8')
  .replace(/^【石羊】/,'石羊').replace(/^(新\d+)[ \t]+简介[ \t]*$/m,'$1').trimEnd();
 if(!rows.some(r=>r.id==='r28'))rows.splice(rows.indexOf(first)+1,0,{
  id:'r28',name:'石羊（二）',group:'雕塑',image:'/catalog/r28.jpg',text:secondIntro,
 });
 fs.writeFileSync('web/src/catalog.json',JSON.stringify(rows,null,2));
 console.log('含成对石羊的文物卡片',rows.length);
}
