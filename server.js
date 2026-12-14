const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=__dirname, data=process.env.DATA_FILE||path.join(root,'data.json');
let db={users:{},messages:[]}; if(fs.existsSync(data)) db=JSON.parse(fs.readFileSync(data,'utf8'));
const webpush=require('web-push');
const pushKey=process.env.VAPID_PUBLIC_KEY||'';
const pushEnabled=!!(pushKey&&process.env.VAPID_PRIVATE_KEY);
if(pushEnabled)webpush.setVapidDetails('https://fa-leja.onrender.com',pushKey,process.env.VAPID_PRIVATE_KEY);
db.pushSubscriptions ||= {};
function validSubscription(s){try{const u=new URL(s.endpoint);const h=u.hostname;return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&s.endpoint.length<=2048&&(h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h==='notify.windows.com'||h.endsWith('.notify.windows.com'))&&typeof s.keys?.p256dh==='string'&&/^[A-Za-z0-9_-]{87}$/.test(s.keys.p256dh)&&typeof s.keys?.auth==='string'&&/^[A-Za-z0-9_-]{22}$/.test(s.keys.auth)}catch{return false}}
function removeEndpoint(endpoint){for(const u of Object.keys(db.pushSubscriptions)){db.pushSubscriptions[u]=db.pushSubscriptions[u].filter(s=>s.endpoint!==endpoint)}}
async function notifyMessage(u){if(!pushEnabled)return;const subscriptions=(db.pushSubscriptions[u]||[]).slice();await Promise.allSettled(subscriptions.map(async s=>{try{await webpush.sendNotification(s,JSON.stringify({title:'FA LEJA',body:'Ke pranuar një mesazh të ri.'}),{TTL:3600,urgency:'high',timeout:10000})}catch(e){if([404,410].includes(e.statusCode)){db.pushSubscriptions[u]=(db.pushSubscriptions[u]||[]).filter(x=>x.endpoint!==s.endpoint);try{await save()}catch(err){console.error('Push cleanup failed',err.message)}}else console.warn('Push delivery error',e.statusCode||e.code||'unknown')}}))}
const {Pool}=require('pg');
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):null;
const streams=new Map();
db.sessions ||= {};
let writes=Promise.resolve();
async function save(){
 const snapshot=JSON.stringify(db);
 if(!pool){fs.writeFileSync(data+'.tmp',snapshot,{mode:0o600});fs.renameSync(data+'.tmp',data);return}
 const operation=writes.catch(()=>{}).then(()=>pool.query('INSERT INTO app_state (id, payload) VALUES (1,$1::jsonb) ON CONFLICT (id) DO UPDATE SET payload=EXCLUDED.payload',[snapshot]));
 writes=operation;await operation;
}
async function initialize(){
 if(!pool){if(process.env.RENDER)throw Error('DATABASE_URL is required on Render');return}
 await pool.query('CREATE TABLE IF NOT EXISTS app_state (id integer PRIMARY KEY, payload jsonb NOT NULL)');
 const result=await pool.query('SELECT payload FROM app_state WHERE id=1');
 if(result.rows.length)db=result.rows[0].payload;else await save();
 db.sessions ||= {};db.pushSubscriptions ||= {};
}
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
function newCode(u){const code=crypto.randomBytes(16).toString('hex').toUpperCase();db.users[u].codeHash=digest(code);return code.match(/.{1,4}/g).join('-')}
function normalizeCode(s){return typeof s==='string'?s.replace(/[\s-]/g,'').toUpperCase():''}
async function loginSession(res,u,extra={}){
 const t=crypto.randomBytes(32).toString('hex');const now=Date.now();for(const k of Object.keys(db.sessions))if(db.sessions[k].until<=now)delete db.sessions[k];
 db.sessions[digest(t)]={user:u,until:now+180*86400000};await save();
 res.setHeader('Set-Cookie',`fl_session=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=15552000${process.env.SECURE_COOKIE==='1'?'; Secure':''}`);return json(res,200,{username:u,...extra});
}
const json=(res,status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
const send=(user,event,payload)=>{for(const r of streams.get(user)||[])r.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`)};
const broadcast=()=>{for(const u of streams.keys())send(u,'presence',people(u))};
const people=u=>Object.keys(db.users).filter(x=>x!==u).map(x=>({username:x,online:!!streams.get(x)?.size}));
const name=s=>typeof s==='string'?s.trim().toLowerCase():'';
const valid=s=>/^[a-z0-9_.-]{3,24}$/.test(s)&&!['__proto__','constructor','prototype'].includes(s);
const token=req=>req.headers.cookie?.match(/(?:^|;\s*)fl_session=([a-f0-9]+)/)?.[1];
const user=req=>{const t=token(req);const s=t?db.sessions[digest(t)]:null;return s&&s.until>Date.now()?s.user:null};
const hash=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
async function body(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>100000)throw Error('Kërkesa është shumë e madhe.')}return JSON.parse(raw||'{}')}
const attempts=new Map();
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://local'), p=url.pathname, method=req.method;
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Permissions-Policy','camera=(self), microphone=(self)');
 if(method==='POST'&&p.startsWith('/api/')&&!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'JSON required'});
 if(method==='POST'&&['/api/register','/api/login','/api/code/login','/api/code/create'].includes(p)){
  const ip=req.socket.remoteAddress;let a=attempts.get(ip);if(!a||a.until<Date.now())a={count:0,until:Date.now()+60000};a.count++;attempts.set(ip,a);if(a.count>30)return json(res,429,{error:'Provo përsëri pas një minute.'});
  const b=await body(req), u=name(b.username), pw=b.password;
  if(p==='/api/code/login'){
   const code=normalizeCode(b.code);if(!/^[0-9A-F]{32}$/.test(code))return json(res,401,{error:'Kodi personal nuk është i saktë.'});
   const d=digest(code);const found=Object.keys(db.users).find(x=>db.users[x].codeHash===d);if(!found)return json(res,401,{error:'Kodi personal nuk është i saktë.'});
   return await loginSession(res,found);
  }
  if(p==='/api/code/create'){
   if(!valid(u))return json(res,400,{error:'Username 3–24 karaktere.'});if(Object.hasOwn(db.users,u))return json(res,409,{error:'Ky username është i zënë.'});
   db.users[u]={};const code=newCode(u);await loginSession(res,u,{code});broadcast();return;
  }
  if(!valid(u)||typeof pw!=='string'||pw.length<8||pw.length>128)return json(res,400,{error:'Username 3–24 karaktere; fjalëkalimi 8–128 karaktere.'});
  if(p==='/api/register'){if(Object.hasOwn(db.users,u))return json(res,409,{error:'Ky username është i zënë.'});const salt=crypto.randomBytes(16).toString('hex');db.users[u]={salt,hash:hash(pw,salt)};await save();broadcast()}
  else{const record=Object.hasOwn(db.users,u)?db.users[u]:null;if(!record?.hash||!record.salt||!crypto.timingSafeEqual(Buffer.from(record.hash,'hex'),Buffer.from(hash(pw,record.salt),'hex')))return json(res,401,{error:'Username ose fjalëkalimi i gabuar.'})}
  return await loginSession(res,u);
 }
 if(p.startsWith('/api/')){
  const u=user(req);if(!u)return json(res,401,{error:'Kyçu fillimisht.'});
  if(p==='/api/me'&&method==='GET')return json(res,200,{username:u,hasCode:!!db.users[u].codeHash,iceServers:process.env.ICE_SERVERS?JSON.parse(process.env.ICE_SERVERS):[{urls:'stun:stun.l.google.com:19302'}]});
  if(p==='/api/logout'&&method==='POST'){delete db.sessions[digest(token(req))];await save();res.setHeader('Set-Cookie','fl_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(res,200,{ok:true})}
  if(p==='/api/code/generate'&&method==='POST'){if(db.users[u].codeHash)return json(res,409,{error:'Kodi është krijuar më herët.'});const code=newCode(u);await save();return json(res,200,{code})}
  if(p==='/api/push/key'&&method==='GET')return json(res,200,{enabled:pushEnabled,key:pushEnabled?pushKey:null});
  if(p==='/api/push/subscribe'&&method==='POST'){if(!pushEnabled)return json(res,503,{error:'Njoftimet ende nuk janë gati.'});const s=await body(req);if(!validSubscription(s))return json(res,400,{error:'Abonim i pavlefshëm për njoftime.'});removeEndpoint(s.endpoint);db.pushSubscriptions[u]=[...(db.pushSubscriptions[u]||[]).slice(-9),{endpoint:s.endpoint,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}}];await save();return json(res,200,{ok:true})}
  if(p==='/api/push/unsubscribe'&&method==='POST'){const b=await body(req);db.pushSubscriptions[u]=(db.pushSubscriptions[u]||[]).filter(s=>s.endpoint!==b.endpoint);await save();return json(res,200,{ok:true})}
  if(p==='/api/people'&&method==='GET')return json(res,200,people(u));
  if(p==='/api/events'&&method==='GET'){
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write(': connected\n\n');if(!streams.has(u))streams.set(u,new Set());streams.get(u).add(res);broadcast();const heartbeat=setInterval(()=>{if(!user(req)){res.end();return}res.write(': ping\n\n')},15000);res.on('close',()=>{clearInterval(heartbeat);streams.get(u)?.delete(res);if(!streams.get(u)?.size)streams.delete(u);broadcast()});return;
  }
  if(p==='/api/messages'&&method==='GET'){const v=name(url.searchParams.get('with'));return json(res,200,db.messages.filter(m=>(m.from===u&&m.to===v)||(m.from===v&&m.to===u)).slice(-500))}
  if(method==='POST'&&['/api/messages','/api/signal'].includes(p)){
   const b=await body(req), v=name(b.to);if(v===u||!Object.hasOwn(db.users,v))return json(res,404,{error:'Përdoruesi nuk u gjet.'});
   if(p==='/api/messages'){const t=typeof b.text==='string'?b.text.trim():'';if(!t||t.length>4000)return json(res,400,{error:'Mesazhi duhet të ketë 1–4000 karaktere.'});const m={id:crypto.randomUUID(),from:u,to:v,text:t,at:Date.now()};db.messages.push(m);await save();send(u,'message',m);send(v,'message',m);void notifyMessage(v);return json(res,200,m)}
   if(!['invite','accept','reject','hangup','offer','answer','ice'].includes(b.type)||typeof b.callId!=='string'||b.callId.length>100)return json(res,400,{error:'Invalid signal'});
   if(!streams.get(v)?.size)return json(res,409,{error:'Përdoruesi nuk është online.'});send(v,'signal',{from:u,type:b.type,callId:b.callId,payload:b.payload});return json(res,200,{ok:true});
  }
  return json(res,404,{error:'Not found'});
 }
 if(method!=='GET')return json(res,405,{error:'Method not allowed'});
 const file={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/manifest.webmanifest':'manifest.webmanifest','/icon.svg':'icon.svg','/sw.js':'sw.js'}[p];if(!file)return json(res,404,{error:'Not found'});
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-cache'});fs.createReadStream(path.join(root,'public',file)).pipe(res);
 }catch(e){if(!res.headersSent)json(res,400,{error:'Kërkesa nuk mund të përpunohet.'});else res.end();console.error(e.message)}});
initialize().then(()=>server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('FA LEJA ready'))).catch(e=>{console.error('Storage initialization failed:',e.code||e.name);process.exit(1)});
