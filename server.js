const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=__dirname, data=process.env.DATA_FILE||path.join(root,'data.json');
let db={users:{},messages:[]}; if(fs.existsSync(data)) db=JSON.parse(fs.readFileSync(data,'utf8'));
const webpush=require('web-push');
const pushKey=process.env.VAPID_PUBLIC_KEY||'';
const pushEnabled=!!(pushKey&&process.env.VAPID_PRIVATE_KEY);
if(pushEnabled)webpush.setVapidDetails('https://fa-leja.onrender.com',pushKey,process.env.VAPID_PRIVATE_KEY);
db.pushSubscriptions ||= {};
db.couples ||= {};db.pairInvites ||= {};db.media ||= {};
const mediaDir=process.env.MEDIA_DIR||path.join(path.dirname(data),'private-media');fs.mkdirSync(mediaDir,{recursive:true,mode:0o700});
const coupleOf=u=>Object.values(db.couples).find(c=>c.members.includes(u));
const loveQuotes=["Me ty, edhe një ditë e zakonshme bëhet kujtim.","Buzëqeshja jote është pjesa ime e preferuar e ditës.","Sa herë mendoj për të ardhmen, të shoh edhe ty aty.","Pranë teje, heshtja ka kuptim.","Dashuria jonë rritet në gjërat e vogla.","Nuk më duhet një ditë perfekte, vetëm pak kohë me ty.","Ti je përqafimi ku dua të kthehem.","Çdo bisedë me ty ma zbukuron ditën.","Më pëlqen bota kur e shohim bashkë.","Edhe largësia nuk ma ndryshon dëshirën për të të parë.","Me ty dua të krijoj kujtime që nuk plaken.","Një mesazh nga ti më bën të buzëqesh pa arsye.","Lumturia ime ka shumë momente me ty.","Kur jemi bashkë, koha fluturon.","Më pëlqen mënyra si më kupton.","Ti i jep ngrohtësi ditëve të mia.","Dashuria është të kujdesemi për njëri-tjetrin, çdo ditë.","Me ty, rruga është po aq e bukur sa destinacioni.","Edhe sot, jam mirënjohës që të kam njohur.","Një përqafim yti vlen sa një mijë fjalë.","Më pëlqen të dëgjoj historitë e tua.","Prania jote e bën botën pak më të qetë.","Çdo kujtim me ty ka ngjyrën e vet.","Dua t'i festojmë edhe fitoret më të vogla bashkë.","Nuk lodhem duke zbuluar gjëra të reja për ty.","Më merr malli për ato të qeshurat tona.","Dashuria jonë meriton kohë dhe kujdes.","Ti je arsyeja e shumë buzëqeshjeve të mia.","Dua të jem pranë teje edhe kur dita nuk shkon mirë.","Më pëlqen kur bëjmë plane pa fund.","Zemra ime gëzohet kur dëgjon zërin tënd.","Sa bukur është të kemi dikë me të cilin mund të ndajmë ditën.","Me ty, një shëtitje e thjeshtë bëhet aventurë.","Më pëlqen sinqeriteti që ndajmë.","Dua të të shoh duke realizuar ëndrrat e tua.","Ti më kujton sa rëndësi kanë gjërat e vogla.","Çdo mëngjes sjell një mundësi të re për të të dashur.","Më pëlqen të jem vetvetja pranë teje.","Për ty ruaj gjithmonë pak kohë në ditën time.","Kujtimet tona janë një thesar i vogël.","Më bën të qesh edhe kur nuk e pres.","Dua që dashuria jonë të jetë një vend i sigurt për të dy.","Çdo ditë me ty më mëson diçka të bukur.","Më pëlqen mënyra si i bëjmë gjërat bashkë.","Ti je një kapitull i bukur i jetës sime.","Edhe një kafe me ty bëhet moment i veçantë.","Më pëlqen të dëgjoj çfarë të bën të lumtur.","Me ty, nuk më duhet të nxitoj.","Nuk ka dhuratë më të bukur se koha që ndajmë.","Dua të të kujtoj sa shumë të vlerësoj.","Udhëtimi ynë vazhdon, dhe ende kam shumë për të të thënë.","Më pëlqen kur qeshim me të njëjtën gjë.","Çdo takim me ty është një arsye për t'u gëzuar.","Dashuria është të dëgjosh me zemër.","Ti i bën kujtimet e mia më të ëmbla.","Dua të kujdesemi për ëndrrat e njëri-tjetrit.","Më pëlqen kur më tregon si të ka shkuar dita.","Edhe një përshëndetje e jotja më ngroh zemrën.","Sa shumë histori kemi ende për të shkruar.","Më pëlqen qetësia e momenteve tona.","Ti je një nga surprizat më të bukura të jetës.","Dua të kemi gjithmonë arsye për të qeshur.","Me ty, edhe shiu mund të jetë romantik.","Çdo herë që të takoj, më duket si një fillim i bukur.","Më pëlqen të ndaj me ty gjërat që dua.","Dua të jem personi që të dëgjon kur ke nevojë.","Dashuria jonë është e bukur sepse është e jona.","Edhe sot, doja vetëm të të bëja të buzëqeshje.","Një kujtim i ri me ty është gjithmonë i mirëpritur.","Më pëlqen kur kuptohemi vetëm me një shikim.","Ti ma zbukuron edhe fundin e një dite të gjatë.","Dua të të falenderoj për gjithë momentet tona.","Me ty, ndjej se mund të flasim për gjithçka.","Çdo përqafim është një kujtim i vogël.","Më pëlqen mënyra si më bën të ndihem i vlerësuar.","Dua të mbështesim njëri-tjetrin në çdo hap.","Dashuria e vërtetë ka vend edhe për ditë të vështira.","Me ty dua të zbuloj vende të reja.","Më pëlqen të kujtoj takimet tona të para.","Nuk ka rëndësi ku jemi, por çfarë ndajmë.","Zëri yt më sjell një ndjenjë të bukur.","Dua të të shoh duke buzëqeshur sot.","Çdo ditë është një faqe e re e historisë sonë.","Me ty, gjej bukuri edhe në rutinë.","Më pëlqen kur më surprizon me gjëra të vogla.","Dua të ruajmë kuriozitetin për njëri-tjetrin.","Dashuria është një zgjedhje që ushqehet me kujdes.","Ti je pjesë e shumë ëndrrave të mia të bukura.","Më pëlqen të ndajmë edhe momentet e qeta.","Dua të të kujtoj se je i rëndësishëm për mua.","Me ty, çdo stinë ka diçka të veçantë.","Më pëlqen kur kujtojmë sa larg kemi ardhur.","Dua të kemi kohë për ne, edhe në ditët e ngarkuara.","Çdo thënie është e vogël krahasuar me gjithë çfarë ndiej.","Më pëlqen që mund të rritemi bashkë.","Ti meriton dashuri, respekt dhe mirëkuptim.","Dua që kujtimet tona të na bëjnë të buzëqeshim edhe pas shumë vitesh.","Kemi ende shumë momente të bukura përpara.","Edhe një ditë, edhe një arsye për të të dashur.","Historia jonë vazhdon, një ditë dashurie pas tjetrës. ♡"];
const loveDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function loveState(c,u){const l=c.love||{opened:0,lastDay:null,lastBy:null};const count=l.opened||0,day=loveDay(),partner=c.members.find(x=>x!==u);return {opened:count,total:loveQuotes.length,day,lastDay:l.lastDay,lastBy:l.lastBy,quote:count?loveQuotes[(count-1)%loveQuotes.length]:null,nextBy:l.lastBy?c.members.find(x=>x!==l.lastBy):null,canOpen:l.lastDay!==day&&l.lastBy!==u,partner,complete:false}}
const dailyQuestions=["Cili është kujtimi yt i preferuar nga ne?","Çfarë të bën të ndihesh më i dashur?","Ku do të doje të udhëtonim bashkë?","Çfarë do të doje të bënim më shpesh?","Cila gjë e vogël nga unë të bën të buzëqeshësh?","Si e imagjinon një ditë perfekte me ne?","Çfarë të pëlqen më shumë në lidhjen tonë?","Cila këngë të kujton ne të dy?","Çfarë do të doje të mësojmë bashkë?","Cila ishte përshtypja jote e parë për mua?","Çfarë do të doje të festonim sot?","Cili është një synim që do ta realizojmë bashkë?","Çfarë të qetëson pas një dite të vështirë?","Cili moment ynë të bën të qeshësh?","Çfarë dëshiron të mbajmë gjithmonë në lidhjen tonë?","Çfarë të bën krenar për ne?","Cila surprizë do të të gëzonte?","Çfarë të pëlqen të bëjmë në një fundjavë?","Cila është një ëndërr që do të ndash me mua?","Çfarë do të doje të më thoje sot?","Çfarë do të bëje për takimin tonë të ardhshëm?","Cili zakon ynë të duket i ëmbël?","Çfarë të bën të ndihesh i dëgjuar?","Cili është një vend ku do të doje të rikthehemi?","Si mund ta bëjmë ditën e nesërme më të bukur?","Çfarë do të doje të provojmë për herë të parë?","Cili film të kujton lidhjen tonë?","Për çfarë je mirënjohës sot?","Cili është një kompliment që do të doje të dëgjoje?","Çfarë dëshiron të kujtojmë pas dhjetë vitesh?"],dailyGames=[["Pushime ideale","Det","Male"],["Një mbrëmje perfekte","Film në shtëpi","Darkë jashtë"],["Pija e preferuar","Kafe","Çaj"],["Stina e preferuar","Verë","Dimër"],["Surpriza ideale","Dhuratë","Përvojë bashkë"],["Mëngjesi ideal","Herët","Vonë"],["Udhëtim spontan","Qytet","Natyrë"],["Takim romantik","Piknik","Restorant"],["Muzikë","E qetë","Me ritëm"],["Ëmbëlsirë","Çokollatë","Akullore"],["Fundjavë","Aventurë","Relaks"],["Fotot","Spontane","Të planifikuara"],["Mënyra e pushimit","Lexim","Film"],["Ushqimi","I ëmbël","I kripur"]];
const moods=['I lumtur','I qetë','Më mungon','I lodhur','I stresuar','Kam nevojë për përqafim'];
const dayIndex=()=>Math.floor(Date.parse(loveDay()+'T00:00:00Z')/86400000);
const hearts=new Map();
function activities(c){return c.activities ||= {letters:[],bucket:[],mood:{},greetings:{},callLogs:[]}}
function dailyRecord(a,key){const day=loveDay();if(a[key]?.day!==day)a[key]={day,answers:{}};return a[key]}
function pairedAnswers(record,c,u){const v=c.members.find(x=>x!==u),mine=record.answers[u],other=record.answers[v],both=mine!==undefined&&other!==undefined;return {mine:mine??null,partnerAnswered:other!==undefined,both,other:both?other:null}}
function activityState(c,u){
 const a=activities(c),day=loveDay(),v=c.members.find(x=>x!==u),q=dailyRecord(a,'question'),g=dailyRecord(a,'game');
 const photos=(c.memories||[]).map(id=>db.media[id]).filter(m=>m?.dailyPhoto===day&&m.members.includes(u)).map(mediaInfo);
 return {day,partner:v,question:{prompt:dailyQuestions[dayIndex()%dailyQuestions.length],...pairedAnswers(q,c,u)},game:{prompt:dailyGames[dayIndex()%dailyGames.length][0],options:dailyGames[dayIndex()%dailyGames.length].slice(1),...pairedAnswers(g,c,u)},moods:c.members.map(n=>({username:n,value:a.mood[n]?.day===day?a.mood[n].value:null})),moodOptions:moods,letters:a.letters.map(l=>({id:l.id,from:l.from,open:l.open,title:l.open<=day?l.title:'Letër e vulosur',text:l.open<=day?l.text:null})),bucket:a.bucket,photos,greetings:a.greetings[u]?.day===day?a.greetings[u].sent:[],countdown:(c.events||[]).filter(e=>e.date>=day).sort((x,y)=>x.date.localeCompare(y.date))[0]||null};
}
function activityNotice(c,u,kind){const v=c.members.find(x=>x!==u);send(v,'activity',{kind,from:u});void notifyMessage(v,{kind:'couple-activity',activity:kind,from:u},3600)}
function heartUpdate(c,u,held){const key=c.members.slice().sort().join(':'),now=Date.now();let h=hearts.get(key);if(!h){h={until:{},matched:false};hearts.set(key,h)}if(c.members.some(n=>(h.until[n]||0)<now))h.matched=false;h.until[u]=held?now+2600:0;const both=c.members.every(n=>h.until[n]>now);const match=both&&!h.matched;h.matched=both;if(match)for(const n of c.members)send(n,'heart-match',{at:now});return {both,partnerHeld:h.until[c.members.find(n=>n!==u)]>now}}
setInterval(()=>{for(const [k,h] of hearts)if(Object.values(h.until).every(t=>t<Date.now()))hearts.delete(k)},10000).unref();
function dateKey(at){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at))}
function wrapped(c,period){const day=loveDay(),prefix=period==='year'?day.slice(0,4):day.slice(0,7),a=activities(c),inPeriod=at=>dateKey(at).startsWith(prefix),msgs=db.messages.filter(m=>c.members.includes(m.from)&&c.members.includes(m.to)&&inPeriod(m.at)),mem=(c.memories||[]).map(id=>db.media[id]).filter(m=>m&&inPeriod(m.at)),calls=a.callLogs.filter(l=>inPeriod(l.at));return {period,prefix,messages:msgs.length,memories:mem.length,calls:calls.length,minutes:Math.round(calls.reduce((sum,l)=>sum+l.seconds,0)/60),daysTogether:c.since?Math.max(0,Math.floor((Date.parse(day)-Date.parse(c.since))/86400000)):null,love:c.love?.opened||0}}
const coupleData=u=>{const c=coupleOf(u);return c?{partner:c.members.find(x=>x!==u),since:c.since||'',events:c.events||[],love:loveState(c,u)}:null};
function validSubscription(s){try{const u=new URL(s.endpoint);const h=u.hostname;return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&s.endpoint.length<=2048&&(h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h==='notify.windows.com'||h.endsWith('.notify.windows.com'))&&typeof s.keys?.p256dh==='string'&&/^[A-Za-z0-9_-]{87}$/.test(s.keys.p256dh)&&typeof s.keys?.auth==='string'&&/^[A-Za-z0-9_-]{22}$/.test(s.keys.auth)}catch{return false}}
function removeEndpoint(endpoint){for(const u of Object.keys(db.pushSubscriptions)){db.pushSubscriptions[u]=db.pushSubscriptions[u].filter(s=>s.endpoint!==endpoint)}}
const chatPushPending=new Map();
async function notifyMessage(u,payload={kind:'message'},ttl=3600){if(!pushEnabled)return;let subscriptions=(db.pushSubscriptions[u]||[]).slice();
 if(subscriptions.length&&['message','missyou'].includes(payload.kind)&&typeof payload.messageId==='string'&&streams.get(u)?.size){
  const key=u+':'+payload.messageId, pending={endpoints:new Set(subscriptions.map(s=>s.endpoint)),ack:new Set()};chatPushPending.set(key,pending);
  try{await new Promise(resolve=>setTimeout(resolve,1200));subscriptions=(db.pushSubscriptions[u]||[]).filter(s=>!pending.ack.has(s.endpoint));}finally{chatPushPending.delete(key)}
 }
 await Promise.allSettled(subscriptions.map(async s=>{try{await webpush.sendNotification(s,JSON.stringify(payload),{TTL:ttl,urgency:'high',timeout:10000})}catch(e){if([404,410].includes(e.statusCode)){db.pushSubscriptions[u]=(db.pushSubscriptions[u]||[]).filter(x=>x.endpoint!==s.endpoint);try{await save()}catch(err){console.error('Push cleanup failed',err.message)}}else console.warn('Push delivery error',e.statusCode||e.code||'unknown')}}))}
const streams=new Map(), calls=new Map();
db.sessions ||= {};
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const CALL_TTL=60000;
const inviteEvent=c=>({from:c.from,type:'invite',callId:c.id,payload:{video:c.video,expiresAt:c.expiresAt}});
const pendingCalls=u=>[...calls.values()].filter(c=>c.to===u&&c.state==='ringing'&&c.expiresAt>Date.now()).map(inviteEvent);
function finishCall(c,missed=false){clearTimeout(c.timer);if(!calls.delete(c.id))return;if(c.connectedAt){const pair=coupleOf(c.from);if(pair?.members.includes(c.to)){const a=activities(pair);a.callLogs.push({at:c.connectedAt,seconds:Math.max(0,Math.min(14400,Math.round((Date.now()-c.connectedAt)/1000)))});a.callLogs=a.callLogs.slice(-10000);void save().catch(()=>{})}}if(missed){send(c.from,'signal',{from:c.to,type:'hangup',callId:c.id,payload:{reason:'Nuk pati përgjigje.'}});send(c.to,'signal',{from:c.from,type:'hangup',callId:c.id,payload:{reason:'Thirrje e humbur.'}});void notifyMessage(c.to,{kind:'missed',from:c.from,callId:c.id},3600)}}
function scheduleCall(c,delay,missed){clearTimeout(c.timer);c.timer=setTimeout(()=>finishCall(c,missed),delay);c.timer.unref?.()}
const {Pool}=require('pg');
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:10000}):null;
if(pool)pool.on('error',e=>console.error('Database connection interrupted',e.code||e.name));
let writes=Promise.resolve(),storageFailed=false;
function defaults(){for(const key of ['users','sessions','pushSubscriptions','couples','pairInvites','media'])db[key] ||= {};db.messages ||= []}
function save(change){
 const snapshot=JSON.stringify(db);
 if(!pool){fs.writeFileSync(data+'.tmp',snapshot,{mode:0o600});fs.renameSync(data+'.tmp',data);if(change?.remove)try{fs.unlinkSync(path.join(mediaDir,change.remove))}catch{}return Promise.resolve()}
 if(storageFailed)return Promise.reject(Error('Storage unavailable'));
 const job=writes.then(async()=>{if(storageFailed)throw Error('Storage unavailable');const client=await pool.connect();try{await client.query('BEGIN');if(change?.add)await client.query('INSERT INTO us_media(id,content) VALUES($1,$2)',[change.add.id,change.add.buf]);if(change?.remove)await client.query('DELETE FROM us_media WHERE id=$1',[change.remove]);await client.query('INSERT INTO us_state(id,payload) VALUES(1,$1::jsonb) ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload',[snapshot]);await client.query('COMMIT')}catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}finally{client.release()}});
 writes=job.catch(e=>{storageFailed=true;console.error('Storage write failed',e.code||e.name);setTimeout(()=>process.exit(1),1000).unref?.()});return job;
}
async function initialize(){
 if(!pool){if(process.env.RENDER)throw Error('DATABASE_URL required on Render');return}
 await pool.query('CREATE TABLE IF NOT EXISTS us_state(id integer PRIMARY KEY,payload jsonb NOT NULL)');
 await pool.query('CREATE TABLE IF NOT EXISTS us_media(id uuid PRIMARY KEY,content bytea NOT NULL)');
 const r=await pool.query('SELECT payload FROM us_state WHERE id=1');
 if(r.rows.length){db=r.rows[0].payload;defaults();return}
 defaults();const client=await pool.connect();try{await client.query('BEGIN');for(const [id,m] of Object.entries(db.media)){if(!/^[a-f0-9-]{36}$/i.test(id))continue;const filename=path.join(mediaDir,id);if(fs.existsSync(filename)){await client.query('INSERT INTO us_media(id,content) VALUES($1,$2) ON CONFLICT DO NOTHING',[id,fs.readFileSync(filename)])}}await client.query('INSERT INTO us_state(id,payload) VALUES(1,$1::jsonb)',[JSON.stringify(db)]);await client.query('COMMIT')}catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}finally{client.release()}
}
const json=(res,status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
const send=(user,event,payload)=>{for(const r of streams.get(user)||[])r.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`)};
const broadcast=()=>{for(const u of streams.keys())send(u,'presence',people(u))};
const avatarVersion=u=>db.users[u]?.avatar?.version||null;
const people=u=>{const v=coupleData(u)?.partner;return v?[{username:v,online:!!streams.get(v)?.size,avatarVersion:avatarVersion(v)}]:[]};
const name=s=>typeof s==='string'?s.trim().toLowerCase():'';
const valid=s=>/^[a-z0-9_.-]{3,24}$/.test(s)&&!['__proto__','constructor','prototype'].includes(s);
const token=req=>req.headers.cookie?.match(/(?:^|;\s*)fl_session=([a-f0-9]+)/)?.[1];
const user=req=>{const t=token(req);const s=t?db.sessions[digest(t)]:null;return s&&s.until>Date.now()&&Object.hasOwn(db.users,s.user)?s.user:null};
const hash=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
async function body(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>100000)throw Error('Kërkesa është shumë e madhe.')}return JSON.parse(raw||'{}')}
const MEDIA_MAX=12*1024*1024, MEDIA_TOTAL=300*1024*1024, MEDIA_PAIR=100*1024*1024;
const mediaTypes=new Set(['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','audio/mp4','audio/webm','audio/ogg','audio/mpeg','audio/wav','audio/x-wav']);
function mediaSignature(b,type){if(b.length<12)return false;const head=b.subarray(0,12);if(type==='image/jpeg')return head[0]===255&&head[1]===216&&head[2]===255;if(type==='image/png')return head.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));if(type==='image/gif')return /^GIF8[79]a/.test(head.toString('ascii'));if(type==='image/webp')return head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WEBP';if(type.endsWith('/webm'))return head.readUInt32BE(0)===0x1a45dfa3;if(['video/mp4','audio/mp4','video/quicktime'].includes(type))return head.toString('ascii',4,8)==='ftyp';if(type==='audio/ogg')return head.toString('ascii',0,4)==='OggS';if(type==='audio/mpeg')return head.toString('ascii',0,3)==='ID3'||(head[0]===255&&(head[1]&224)===224);if(['audio/wav','audio/x-wav'].includes(type))return head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WAVE';return false}
async function readMedia(req){const parts=[];let total=0,tooBig=false;for await(const chunk of req){total+=chunk.length;if(total>MEDIA_MAX){tooBig=true;continue}parts.push(chunk)}return tooBig?null:Buffer.concat(parts)}
const mediaInfo=m=>({id:m.id,type:m.type,kind:m.type.split('/')[0],at:m.at,owner:m.owner,caption:m.caption||''});
async function serveMedia(req,res,m){const loc=path.join(mediaDir,m.id);let bytes;if(pool){const r=await pool.query('SELECT content FROM us_media WHERE id=$1',[m.id]);bytes=r.rows[0]?.content;if(!bytes)return json(res,404,{error:'Ky skedar nuk është më i disponueshëm.'})}else if(!fs.existsSync(loc))return json(res,404,{error:'Ky skedar nuk është më i disponueshëm.'});const size=bytes?bytes.length:fs.statSync(loc).size;const headers={'Content-Type':m.type,'Cache-Control':'private, no-store','Accept-Ranges':'bytes','Content-Disposition':'inline','X-Content-Type-Options':'nosniff'};let start=0,end=size-1;const range=req.headers.range;if(range){const r=/^bytes=(\d*)-(\d*)$/.exec(range);if(!r||(!r[1]&&!r[2])){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}if(!r[1]){start=Math.max(0,size-Number(r[2]))}else{start=Number(r[1]);if(r[2])end=Math.min(end,Number(r[2]))}if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}headers['Content-Range']='bytes '+start+'-'+end+'/'+size}headers['Content-Length']=end-start+1;res.writeHead(range?206:200,headers);if(bytes)return res.end(bytes.subarray(start,end+1));const read=fs.createReadStream(loc,{start,end});read.on('error',()=>res.destroy());res.on('close',()=>read.destroy());read.pipe(res)}
const attempts=new Map();
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://local'), p=url.pathname, method=req.method;
 if(storageFailed)return json(res,503,{error:'Ruajtja nuk është e disponueshme. Provo përsëri më vonë.'});
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Permissions-Policy','camera=(self), microphone=(self), picture-in-picture=(self)');
 if(method==='POST'&&p.startsWith('/api/')&&p!=='/api/media/upload'&&!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'Kërkohet formati JSON.'});
 if(method==='POST'&&['/api/register','/api/login'].includes(p)){
  const ip=req.socket.remoteAddress;let a=attempts.get(ip);if(!a||a.until<Date.now())a={count:0,until:Date.now()+60000};a.count++;attempts.set(ip,a);if(a.count>30)return json(res,429,{error:'Provo përsëri pas një minute.'});
  const b=await body(req), u=name(b.username), pw=b.password;
  if(!valid(u)||typeof pw!=='string'||pw.length<8||pw.length>128)return json(res,400,{error:'Emri i përdoruesit 3–24 karaktere; fjalëkalimi 8–128 karaktere.'});
  if(p==='/api/register'){if(Object.hasOwn(db.users,u))return json(res,409,{error:'Ky emër përdoruesi është i zënë.'});const salt=crypto.randomBytes(16).toString('hex');db.users[u]={salt,hash:hash(pw,salt)};await save();broadcast()}
  else{const record=Object.hasOwn(db.users,u)?db.users[u]:null;if(!record||!crypto.timingSafeEqual(Buffer.from(record.hash,'hex'),Buffer.from(hash(pw,record.salt),'hex')))return json(res,401,{error:'Emri i përdoruesit ose fjalëkalimi është i gabuar.'})}
  const t=crypto.randomBytes(32).toString('hex');for(const k of Object.keys(db.sessions))if(db.sessions[k].until<=Date.now())delete db.sessions[k];db.sessions[digest(t)]={user:u,until:Date.now()+180*86400000};await save();res.setHeader('Set-Cookie',`fl_session=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=15552000${process.env.SECURE_COOKIE==='1'?'; Secure':''}`);return json(res,200,{username:u});
 }
 if(p.startsWith('/api/')){
  const u=user(req);if(!u)return json(res,401,{error:'Kyçu fillimisht.'});
  if(p==='/api/me'&&method==='GET')return json(res,200,{username:u,avatarVersion:avatarVersion(u),iceServers:process.env.ICE_SERVERS?JSON.parse(process.env.ICE_SERVERS):[{urls:'stun:stun.l.google.com:19302'}]});
  if(p==='/api/profile/photo'&&method==='POST'){
   const b=await body(req);if(typeof b.photo!=='string'||b.photo.length>90000||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b.photo))return json(res,400,{error:'Fotografia nuk është e vlefshme.'});
   const bytes=Buffer.from(b.photo,'base64');if(bytes.length>65536||!mediaSignature(bytes,'image/jpeg')||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return json(res,400,{error:'Zgjidh një fotografi tjetër.'});
   const used=Object.entries(db.users).reduce((sum,[key,r])=>sum+(key===u?0:(r.avatar?.data?.length||0)),0);
   if(used+b.photo.length>12*1024*1024)return json(res,413,{error:'Kufiri i fotografive të profilit është arritur.'});
   db.users[u].avatar={version:crypto.randomUUID(),data:b.photo};await save();broadcast();return json(res,200,{avatarVersion:avatarVersion(u)});
  }
  if(p==='/api/profile/photo/remove'&&method==='POST'){delete db.users[u].avatar;await save();broadcast();return json(res,200,{avatarVersion:null})}
  if(p==='/api/profile/photo'&&method==='GET'){
   const target=name(url.searchParams.get('user'));if(!valid(target)||(target!==u&&coupleData(u)?.partner!==target))return json(res,404,{error:'Fotografia nuk u gjet.'});
   const avatar=db.users[target]?.avatar;if(!avatar||avatar.version!==url.searchParams.get('v'))return json(res,404,{error:'Fotografia nuk u gjet.'});
   const bytes=Buffer.from(avatar.data,'base64');res.writeHead(200,{'Content-Type':'image/jpeg','Content-Length':bytes.length,'Cache-Control':'private, no-store','Content-Disposition':'inline'});return res.end(bytes);
  }
  if(p==='/api/logout'&&method==='POST'){delete db.sessions[digest(token(req))];await save();res.setHeader('Set-Cookie','fl_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(res,200,{ok:true})}
  if(p==='/api/push/chat-visible'&&method==='POST'){
   const b=await body(req);if(typeof b.messageId!=='string'||typeof b.endpoint!=='string'||b.endpoint.length>2048)return json(res,400,{error:'Kërkesë e pavlefshme.'});
   const pending=chatPushPending.get(u+':'+b.messageId);if(pending?.endpoints.has(b.endpoint)&&(db.pushSubscriptions[u]||[]).some(s=>s.endpoint===b.endpoint))pending.ack.add(b.endpoint);
   return json(res,200,{ok:true});
  }
  if(p==='/api/push/key'&&method==='GET')return json(res,200,{enabled:pushEnabled,key:pushEnabled?pushKey:null});
  if(p==='/api/push/subscribe'&&method==='POST'){if(!pushEnabled)return json(res,503,{error:'Njoftimet ende nuk janë gati.'});const s=await body(req);if(!validSubscription(s))return json(res,400,{error:'Abonim i pavlefshëm për njoftime.'});removeEndpoint(s.endpoint);db.pushSubscriptions[u]=[...(db.pushSubscriptions[u]||[]).slice(-9),{endpoint:s.endpoint,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}}];await save();return json(res,200,{ok:true})}
  if(p==='/api/push/unsubscribe'&&method==='POST'){const b=await body(req);db.pushSubscriptions[u]=(db.pushSubscriptions[u]||[]).filter(s=>s.endpoint!==b.endpoint);await save();return json(res,200,{ok:true})}
  if(p==='/api/calls/pending'&&method==='GET')return json(res,200,pendingCalls(u));
  if(p==='/api/media/upload'&&method==='POST'){
   const c=coupleOf(u),v=coupleData(u)?.partner;if(!c||!v)return json(res,403,{error:'Lidhu fillimisht me partnerin.'});
   const scope=url.searchParams.get('scope'),type=(req.headers['content-type']||'').split(';')[0].toLowerCase();
   if(!['chat','album','daily'].includes(scope)||!mediaTypes.has(type)||(scope==='album'&&type.startsWith('audio/'))||(scope==='daily'&&!type.startsWith('image/')))return json(res,415,{error:'Ky format nuk mbështetet.'});
   if(Number(req.headers['content-length'])>MEDIA_MAX)return json(res,413,{error:'Madhësia maksimale e skedarit është 12 MB.'});
   const buf=await readMedia(req);if(!buf)return json(res,413,{error:'Madhësia maksimale e skedarit është 12 MB.'});if(!mediaSignature(buf,type))return json(res,415,{error:'Formati i skedarit nuk mund të verifikohej.'});
   if(coupleOf(u)!==c)return json(res,403,{error:'Lidhu fillimisht me partnerin.'});
   if(scope==='daily'&&(c.memories||[]).some(id=>db.media[id]?.dailyPhoto===loveDay()&&db.media[id]?.owner===u))return json(res,409,{error:'E ke shtuar foton e sotme.'});
   const all=Object.values(db.media);if(all.reduce((n,m)=>n+m.size,0)+buf.length>MEDIA_TOTAL||all.filter(m=>m.members.includes(u)).reduce((n,m)=>n+m.size,0)+buf.length>MEDIA_PAIR)return json(res,413,{error:'Është arritur kufiri i ruajtjes së mediave.'});
   const id=crypto.randomUUID(),m={id,type,size:buf.length,owner:u,members:[u,v],scope:scope==='daily'?'album':scope,at:Date.now(),...(scope==='daily'?{dailyPhoto:loveDay()}: {})};if(!pool)fs.writeFileSync(path.join(mediaDir,id),buf,{mode:0o600,flag:'wx'});db.media[id]=m;
   if(scope==='chat'){const message={id:crypto.randomUUID(),from:u,to:v,text:'',media:mediaInfo(m),at:m.at};db.messages.push(message);await save({add:{id,buf}});send(u,'message',message);send(v,'message',message);void notifyMessage(v,{kind:'message',from:u,messageId:message.id});return json(res,200,{message})}
   c.memories ||= [];c.memories.push(id);await save({add:{id,buf}});send(v,'couple',{updated:true});if(scope==='daily')activityNotice(c,u,'photo');return json(res,200,{media:mediaInfo(m)});
  }
  if(p==='/api/memories'&&method==='GET'){const c=coupleOf(u);return json(res,200,(c?.memories||[]).map(id=>db.media[id]).filter(m=>m&&m.members.includes(u)).map(mediaInfo).reverse())}
  if(/^\/api\/media\/[a-f0-9-]{36}$/.test(p)&&method==='GET'){const id=p.split('/').pop(),m=db.media[id];if(!m||!m.members.includes(u)||!m.members.includes(coupleData(u)?.partner))return json(res,404,{error:'Skedari nuk u gjet.'});return await serveMedia(req,res,m)}
  if(p==='/api/memories/delete'&&method==='POST'){const c=coupleOf(u);const b=await body(req),m=db.media[b.id];if(!c||!m||m.owner!==u||m.scope!=='album'||!c.memories?.includes(m.id))return json(res,404,{error:'Kujtimi nuk u gjet.'});c.memories=c.memories.filter(id=>id!==m.id);delete db.media[m.id];await save({remove:m.id});send(coupleData(u).partner,'couple',{updated:true});return json(res,200,{ok:true})}
  if(p==='/api/couple/activities'&&method==='GET'){const c=coupleOf(u);return json(res,200,{activities:c?activityState(c,u):null})}
  if(p==='/api/couple/wrapped'&&method==='GET'){const c=coupleOf(u);if(!c)return json(res,409,{error:'Lidhu fillimisht me partnerin.'});return json(res,200,wrapped(c,url.searchParams.get('period')==='year'?'year':'month'))}
  if(p==='/api/calls/connected'&&method==='POST'){const b=await body(req),c=calls.get(b.id);if(!c||c.state!=='accepted'||![c.from,c.to].includes(u))return json(res,409,{error:'Thirrja nuk është aktive.'});c.connectedUsers ||= new Set();c.connectedUsers.add(u);if(c.connectedUsers.size===2&&!c.connectedAt)c.connectedAt=Date.now();return json(res,200,{ok:true})}
  if(p==='/api/couple'&&method==='GET')return json(res,200,{couple:coupleData(u)});
  if(p==='/api/couple/invite'&&method==='POST'){if(coupleOf(u))return json(res,409,{error:'Je tashmë i lidhur me partnerin.'});for(const k of Object.keys(db.pairInvites))if(db.pairInvites[k].user===u||db.pairInvites[k].until<Date.now())delete db.pairInvites[k];const code=crypto.randomBytes(8).toString('hex').toUpperCase();db.pairInvites[digest(code)]={user:u,until:Date.now()+15*60000};await save();return json(res,200,{code})}
  if(p==='/api/couple/connect'&&method==='POST'){const b=await body(req);const code=typeof b.code==='string'?b.code.trim().toUpperCase():'';if(!/^[A-F0-9]{16}$/.test(code))return json(res,400,{error:'Kodi i ftesës është i pavlefshëm.'});const key=digest(code),invite=db.pairInvites[key];if(!invite||invite.until<Date.now()||invite.user===u||!Object.hasOwn(db.users,invite.user))return json(res,400,{error:'Ftesa është e pavlefshme ose ka skaduar.'});if(coupleOf(u)||coupleOf(invite.user))return json(res,409,{error:'Njëra llogari është tashmë e lidhur.'});const c={members:[u,invite.user],since:'',events:[]};db.couples[crypto.randomUUID()]=c;delete db.pairInvites[key];await save();send(invite.user,'couple',{updated:true});broadcast();return json(res,200,{couple:coupleData(u)})}
  if(p.startsWith('/api/couple/')&&method==='POST'){
   const c=coupleOf(u);if(!c)return json(res,409,{error:'Lidhu fillimisht me partnerin.'});const partner=c.members.find(x=>x!==u);
   if(p==='/api/couple/activity'){
    const b=await body(req),a=activities(c),day=loveDay(),kind=b.kind;
    const clean=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
    if(kind==='heart')return json(res,200,heartUpdate(c,u,b.held===true));
    if(kind==='question'){const q=dailyRecord(a,'question'),answer=clean(b.answer,600);if(!answer||b.day!==day||q.answers[u]!==undefined)return json(res,409,{error:'Përgjigjja e sotme është ruajtur ose dita ka ndryshuar.'});q.answers[u]=answer}
    else if(kind==='game'){const g=dailyRecord(a,'game');if(b.day!==day||g.answers[u]!==undefined||![0,1].includes(b.mine)||![0,1].includes(b.guess))return json(res,409,{error:'Loja e sotme është plotësuar ose dita ka ndryshuar.'});g.answers[u]={mine:b.mine,guess:b.guess}}
    else if(kind==='mood'){if(!moods.includes(b.value))return json(res,400,{error:'Zgjidh një disponim.'});a.mood[u]={day,value:b.value}}
    else if(kind==='letter'){const title=clean(b.title,80),text=clean(b.text,4000);if(!title||!text||typeof b.open!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.open)||!Number.isFinite(Date.parse(b.open))||new Date(b.open).toISOString().slice(0,10)!==b.open||b.open<=day||a.letters.length>=200)return json(res,400,{error:'Shkruaj letrën dhe cakto një datë në të ardhmen.'});a.letters.push({id:crypto.randomUUID(),from:u,title,text,open:b.open})}
    else if(kind==='bucket-add'){const title=clean(b.title,160);if(!title||a.bucket.length>=200)return json(res,400,{error:'Shkruaj një dëshirë.'});a.bucket.push({id:crypto.randomUUID(),title,done:false,by:u})}
    else if(kind==='bucket-toggle'){const item=a.bucket.find(i=>i.id===b.id);if(!item)return json(res,404,{error:'Dëshira nuk u gjet.'});item.done=b.done===true}
    else if(kind==='bucket-remove'){const item=a.bucket.find(i=>i.id===b.id&&i.by===u);if(!item)return json(res,404,{error:'Vetëm krijuesi mund ta largojë.'});a.bucket=a.bucket.filter(i=>i.id!==b.id)}
    else if(kind==='greeting'){if(!['morning','night'].includes(b.value))return json(res,400,{error:'Përshëndetje e pavlefshme.'});if(a.greetings[u]?.day!==day)a.greetings[u]={day,sent:[]};if(a.greetings[u].sent.includes(b.value))return json(res,409,{error:'E ke dërguar sot.'});a.greetings[u].sent.push(b.value)}
    else return json(res,400,{error:'Veprim i panjohur.'});
    await save();if(['question','game','mood','letter','greeting'].includes(kind))activityNotice(c,u,kind==='greeting'?b.value:kind);else send(partner,'activity',{kind,from:u});return json(res,200,{activities:activityState(c,u)})
   }
   if(p==='/api/couple/since'){const b=await body(req);if(typeof b.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!Number.isFinite(Date.parse(b.date))||b.date>new Date().toISOString().slice(0,10))return json(res,400,{error:'Zgjidh një datë të vlefshme.'});c.since=b.date;await save();send(partner,'couple',{updated:true});return json(res,200,{couple:coupleData(u)})}
   if(p==='/api/couple/event'){const b=await body(req);const title=typeof b.title==='string'?b.title.trim():'';if(!title||title.length>100||typeof b.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!Number.isFinite(Date.parse(b.date)))return json(res,400,{error:'Shkruaj titullin dhe zgjidh datën.'});c.events ||= [];if(c.events.length>=200)return json(res,400,{error:'Kalendari është plot.'});c.events.push({id:crypto.randomUUID(),title,date:b.date});await save();send(partner,'couple',{updated:true});return json(res,200,{couple:coupleData(u)})}
   if(p==='/api/couple/love'){const state=loveState(c,u);if(!state.canOpen)return json(res,409,{error:state.lastDay===state.day?'Thënia e sotme është hapur.':'Sot është radha e partnerit.'});c.love={opened:state.opened+1,lastDay:state.day,lastBy:u};await save();send(partner,'daily-love',{from:u});send(u,'couple',{updated:true});void notifyMessage(partner,{kind:'daily-love',from:u},86400);return json(res,200,{couple:coupleData(u)})}
   if(p==='/api/couple/miss'){if(c.lastMiss&&Date.now()-c.lastMiss<15000)return json(res,429,{error:'Provo përsëri pas disa sekondash.'});c.lastMiss=Date.now();const m={id:crypto.randomUUID(),from:u,to:partner,text:'Më mungon ♡',at:Date.now()};db.messages.push(m);await save();send(u,'message',m);send(partner,'message',m);void notifyMessage(partner,{kind:'missyou',from:u,messageId:m.id},3600);return json(res,200,{ok:true})}
  }
  if(p==='/api/people'&&method==='GET')return json(res,200,people(u));
  if(p==='/api/events'&&method==='GET'){
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write(': connected\n\n');if(!streams.has(u))streams.set(u,new Set());streams.get(u).add(res);broadcast();const heartbeat=setInterval(()=>{if(!user(req)){res.end();return}res.write(': ping\n\n')},15000);res.on('close',()=>{clearInterval(heartbeat);streams.get(u)?.delete(res);if(!streams.get(u)?.size)streams.delete(u);broadcast()});return;
  }
  if(p==='/api/messages'&&method==='GET'){const v=name(url.searchParams.get('with'));if(coupleData(u)?.partner!==v)return json(res,403,{error:'Lidhu fillimisht me partnerin.'});return json(res,200,db.messages.filter(m=>(m.from===u&&m.to===v)||(m.from===v&&m.to===u)).slice(-500))}
  if(method==='POST'&&['/api/messages','/api/signal'].includes(p)){
   const b=await body(req), v=name(b.to);if(v===u||!Object.hasOwn(db.users,v)||coupleData(u)?.partner!==v)return json(res,403,{error:'Lidhu fillimisht me partnerin.'});
   if(p==='/api/messages'){const t=typeof b.text==='string'?b.text.trim():'';if(!t||t.length>4000)return json(res,400,{error:'Mesazhi duhet të ketë 1–4000 karaktere.'});const m={id:crypto.randomUUID(),from:u,to:v,text:t,at:Date.now()};db.messages.push(m);await save();send(u,'message',m);send(v,'message',m);void notifyMessage(v,{kind:'message',from:u,messageId:m.id});return json(res,200,m)}
   if(!['invite','accept','reject','hangup','offer','answer','ice'].includes(b.type)||typeof b.callId!=='string'||b.callId.length>100)return json(res,400,{error:'Sinjal i pavlefshëm'});
   const id=b.callId;
   if(!/^[a-f0-9-]{36}$/i.test(id))return json(res,400,{error:'Identifikues i pavlefshëm i thirrjes'});
   if(b.type==='invite'){
    if(calls.has(id))return json(res,409,{error:'Thirrja ekziston.'});
    if([...calls.values()].some(c=>[c.from,c.to].includes(u)||[c.from,c.to].includes(v)))return json(res,409,{error:'Njëri përdorues është në një thirrje.'});
    if(!streams.get(v)?.size&&!(pushEnabled&&db.pushSubscriptions[v]?.length))return json(res,409,{error:'Personi nuk është në linjë dhe nuk i ka aktivizuar njoftimet.'});
    const c={id,from:u,to:v,video:b.payload?.video===true,state:'ringing',expiresAt:Date.now()+CALL_TTL};calls.set(id,c);scheduleCall(c,CALL_TTL,true);
    send(v,'signal',inviteEvent(c));void notifyMessage(v,{kind:'call',from:u,video:c.video,callId:id,expiresAt:c.expiresAt},60);
    return json(res,200,{ok:true,expiresAt:c.expiresAt});
   }
   const c=calls.get(id);
   if(!c||!((c.from===u&&c.to===v)||(c.from===v&&c.to===u)))return json(res,409,{error:'Thirrja ka përfunduar.'});
   if(b.type==='accept'){
    if(u!==c.to||c.state!=='ringing'||Date.now()>=c.expiresAt)return json(res,409,{error:'Thirrja nuk është më aktive.'});
    if(!streams.get(v)?.size)return json(res,409,{error:'Personi që po të telefonon nuk është më në linjë.'});
    c.state='accepted';scheduleCall(c,4*60*60*1000,false);
   }else if(b.type==='reject'){if(u!==c.to||c.state!=='ringing')return json(res,409,{error:'Thirrja nuk është më aktive.'});finishCall(c)}
   else if(b.type==='hangup'){const missed=c.state==='ringing'&&u===c.from;finishCall(c,missed)}
   else if(c.state!=='accepted')return json(res,409,{error:'Thirrja nuk është pranuar.'});
   send(v,'signal',{from:u,type:b.type,callId:id,payload:b.payload});return json(res,200,{ok:true});
  }
  return json(res,404,{error:'Nuk u gjet'});
 }
 if(method!=='GET')return json(res,405,{error:'Metoda nuk lejohet'});
 const file={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/manifest.webmanifest':'manifest.webmanifest','/icon.svg':'icon.svg','/sw.js':'sw.js'}[p];if(!file)return json(res,404,{error:'Nuk u gjet'});
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-cache'});fs.createReadStream(path.join(root,'public',file)).pipe(res);
 }catch(e){if(!res.headersSent)json(res,400,{error:'Kërkesa nuk mund të përpunohet.'});else res.end();console.error(e.message)}});
initialize().then(()=>server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('FA ready; storage '+(pool?'postgres':'local')))).catch(e=>{console.error('Storage initialization failed:',e.code||e.name);process.exit(1)});
