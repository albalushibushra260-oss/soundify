const express=require('express'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const PIN=process.env.PIN||'7171',DATA=process.env.DATA_DIR||path.join(__dirname,'data'),M=path.join(DATA,'media'),LIB=path.join(DATA,'library.json');
fs.mkdirSync(M,{recursive:true});
const load=()=>{try{return JSON.parse(fs.readFileSync(LIB))}catch{return[]}},save=l=>fs.writeFileSync(LIB,JSON.stringify(l));
const app=express();app.use((q,r,n)=>{r.set({'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'x-pin,content-type','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS'});q.method==='OPTIONS'?r.sendStatus(204):n()});app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));
app.use('/media',express.static(M,{index:false}));
app.use('/api',(q,r,n)=>q.get('x-pin')===PIN?n():r.status(401).json({error:'رمز غلط'}));
app.get('/api/library',(q,r)=>r.json(load().sort((a,b)=>b.added-a.added)));
app.post('/api/download',(q,r)=>{
 const{url,video}=q.body;if(!/^https?:\/\//.test(url||''))return r.status(400).json({error:'الرابط غير صحيح'});
 const a=['--no-playlist','--no-simulate','--write-thumbnail','--convert-thumbnails','jpg','--print','after_move:%(.{id,title,uploader})j','-o',M+'/%(id)s.%(ext)s'];
 a.push(...(video?['-f','bv*[height<=720]+ba/b','--merge-output-format','mp4']:['-x','--audio-format','mp3','--audio-quality','0']),url);
 let out='',err='';const p=spawn('yt-dlp',a);
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);
 p.on('close',c=>{if(c)return r.status(500).json({error:err.slice(-300)||'فشل التنزيل'});
  try{const m=JSON.parse(out.trim().split('\n').pop()),l=load();let t=l.find(x=>x.id===m.id);
   if(!t){t={id:m.id,title:m.title,artist:m.uploader||'',added:Date.now()};l.push(t)}
   t[video?'video':'audio']=true;save(l);r.json(t)}catch(e){r.status(500).json({error:'تعذر قراءة النتيجة'})}});
});
app.delete('/api/track/:id',(q,r)=>{const id=q.params.id.replace(/[^\w-]/g,'');
 fs.readdirSync(M).filter(f=>f.startsWith(id+'.')).forEach(f=>fs.unlinkSync(path.join(M,f)));
 save(load().filter(t=>t.id!==id));r.json({ok:1})});
app.listen(process.env.PORT||3000,()=>console.log('Soundify on'));
