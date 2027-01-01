/* ── 둘이 함께 쓰기 ──
   두 폰이 보관함 하나를 같이 봐요. 내용은 보내기 전에 폰에만 있는 열쇠로 잠가서, 보관함에는 읽을 수 없는 글자만 남아요.
   한 폰이 공유 코드를 만들면, 다른 폰이 그 코드로 열쇠를 받아 들어와요. 코드는 하루가 지나면 쓸 수 없어요. */
const CL=(()=>{
const CK='duri-gagyebu.cloud',BK='duri-gagyebu.base',ITER=600000,off=!!window.NOSHARE||!window.crypto?.subtle;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},keep=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{throw'disk'}};
/* C: 연결 정보, B: 마지막으로 맞춘 내용 {t,d} */
let C=off?null:read(CK),B=off?null:read(BK),F={},tok='',texp=0,busy=false,again=false,pend=false,mk=null,ok=0,err='',tm;

/* ── 두 폰의 내용 합치기 ── 마지막으로 맞춘 내용(b)과 견줘서 이 폰(l)과 다른 폰(r)이 고친 것을 모두 살려요. 같은 칸이면 이 폰 것 */
const can=v=>Array.isArray(v)?v.map(can):v&&typeof v=='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,can(v[k])])):v;
const str=v=>JSON.stringify(can(v)),eq=(a,b)=>a===b||str(a)===str(b);
const ID={months:m=>m.y*12+m.m,items:i=>i.u,ext:i=>i.id,acc:i=>i.id,subs:i=>i.id};
function merge(b,l,r,k){if(eq(l,r))return l;
 /* 달은 저절로 열리니, 한쪽에 없다고 지우지 않아요 */
 if(k!==undefined&&k!='months'){if(eq(b,r))return l;if(eq(b,l))return r}
 if(Array.isArray(l)&&Array.isArray(r))return ID[k]&&[...l,...r].every(x=>x&&typeof x=='object')?list(b||[],l,r,k):[...l,...r.filter(x=>!l.includes(x)&&!(b||[]).includes(x))];
 /* 한쪽이 비우는 사이 다른 쪽이 정리를 마쳤으면, 마친 내용을 통째로 */
 if(b&&l&&r&&b.items&&!b.done&&!!l.done!=!!r.done){const[f,z]=l.done?[l,r]:[r,l];if(!z.items.length&&!z.sal&&!z.bal&&!z.hold==!b.hold)return f}
 /* 한쪽은 저절로 채워진 그대로(auto)이고 다른 쪽은 사람이 고쳤으면, 고친 쪽을 써요. 저절로 채워진 쪽에서는 구독 탭과 자산 탭에서 바꾼 것만 받아요 */
 if(b&&l&&r&&b.items&&l.items&&r.items&&!l.auto!=!r.auto){const z=l.auto?l:r,at=i=>z.items.find(j=>j.u==i.u),q={...b,items:[...b.items.filter(i=>!i.sid||at(i)).map(i=>{const j=at(i);return j?.sid?j:j&&i.to&&!j.to?{...i,to:undefined,int:undefined}:i}),...z.items.filter(i=>i.sid&&!b.items.some(j=>j.u==i.u))]};if(l.auto)l=q;else r=q}
 if(l&&r&&typeof l=='object'&&typeof r=='object'){const o={};for(const x of new Set([...Object.keys(l),...Object.keys(r)])){const v=merge((b||{})[x],l[x],r[x],x);if(v!==undefined)o[x]=v}return o}
 return l}
function list(b,l,r,k){const id=ID[k],map=a=>new Map(a.map(i=>[id(i),i])),X=map(b),Y=map(l),Z=map(r),out=new Map;
 for(const i of new Set([...Y.keys(),...Z.keys()])){const x=X.get(i),y=Y.get(i),z=Z.get(i);
  /* 한쪽이 지웠어도 다른 쪽이 고쳤으면 남겨요. 새 달이 열려 저절로 옮겨진 것(mo)은 고친 게 아니에요 */
  if(y&&z)out.set(i,merge(x,y,z,''));else if(k=='months'||!x||!eq(x,'mo'in x?{...y||z,mo:x.mo}:y||z))out.set(i,y||z)}
 const seq=(a,q)=>a.map(id).filter(i=>q.has(i)).join(' '),[p,q]=seq(l,X)!=seq(b,Y)?[l,r]:[r,l],ks=p.map(id).filter(i=>out.has(i));
 q.map(id).forEach((i,n,a)=>{if(!out.has(i)||ks.includes(i))return;let w=n-1;while(w>=0&&!ks.includes(a[w]))w--;ks.splice(w<0?0:ks.indexOf(a[w])+1,0,i)});
 if(k=='months')ks.sort((a,b)=>a-b);return ks.map(i=>out.get(i))}
/* 따로 합치면 어긋나는 것 바로잡기: 한쪽이 지운 통장에 다른 쪽이 저축이나 이체를 적었으면 통장을 되살리고, 구독이 두 사람 정리에 다 들어갔으면 한쪽만 남겨요 */
function mend(d,b,l,r){d=JSON.parse(JSON.stringify(d));const sv=(o,id)=>[...o.months.flatMap(m=>W.flatMap(w=>m[w].items.filter(i=>i.to==id).map(i=>m.y*12+m.m+w+i.u))),...(o.ext||[]).filter(i=>i.to&&(i.to==id||i.ac==id)).map(i=>i.id)];
 /* 둘이 같은 이체의 통장을 따로 고쳐서 보낸 곳과 받은 곳이 같아졌으면, 한쪽이 고른 두 통장을 그대로 써요 */
 for(const i of d.ext||[])if(i.to&&i.to==i.ac){const o=[l,r].map(q=>q.ext.find(x=>x.id==i.id)).find(x=>x?.to&&x.to!=x.ac);if(o){i.ac=o.ac;i.to=o.to}}
 /* 되살린 통장에는, 지울 때 다른 통장으로 옮겨 간 남은 돈도 돌려줘요. 둘 다 지웠으면 되살리지 않아요 */
 const rest=a=>sum(b.months,m=>sum(W.filter(w=>(m.box||b.box)[w]==a.id&&m[w].done&&!m[w].hold&&(d.months.find(x=>ID.months(x)==ID.months(m))?.box||d.box)[w]!=a.id),w=>calc(m[w]).left));
 for(const a of b.acc)if(!d.acc.some(x=>x.id==a.id)&&[l,r].some(q=>q.acc.some(x=>x.id==a.id))){const z=sv(l.acc.some(x=>x.id==a.id)?r:l,a.id);if(sv(d,a.id).some(i=>!z.includes(i)))d.acc.push({...a,b:a.b+rest(a)})}
 for(const m of d.months)for(const s of d.subs){const at=w=>m[w].items.find(i=>i.sid==s.id),o=s.w=='j'?'e':'j';if(!at('j')||!at('e'))continue;const x=!m[o].done?o:!m[s.w].done?s.w:'';if(!x)continue;m[x].items=m[x].items.filter(i=>i.sid!=s.id);if(x==o&&!m[s.w].done)at(s.w).a=s.a}
 /* 한쪽이 구독으로 고르는 사이 다른 쪽이 같은 항목을 고쳤으면: 금액과 이름은 구독에도 맞추고, 저축으로 골랐어도 구독 하나로 둬요 */
 for(const m of d.months){const q=b.months.find(o=>ID.months(o)==ID.months(m));for(const w of W)for(const i of m[w].items){const x=q?.[w].items.find(o=>o.u==i.u);if(!i.sid||x?.sid)continue;delete i.to;delete i.int;const s=x&&m==d.months.at(-1)&&d.subs.find(s=>s.id==i.sid);if(s){if(s.a==x.a)s.a=i.a;if(s.n==x.n.trim())s.n=i.n}}}
 return d}
/* 이 폰에만 새 달이 열려 있으면 견줄 내용에도 새 달을 열어요. 저마다 자기 지난달로 만들어야, 먼저 연 폰의 옛 내용이 새 달에 남지 않아요 */
const grow=d=>{const t=ID.months,z=t(M.at(-1));d=JSON.parse(JSON.stringify(d));for(let p;t(p=d.months.at(-1))<z;){p.subs=past(p,d.subs);p.box={...d.box};p.acc=snap(d.acc);d.months.push({y:Math.floor(t(p)/12),m:t(p)%12+1,j:carry(p.j,'j',d.subs,d.acc),e:carry(p.e,'e',d.subs,d.acc)})}return d};
/* 저절로 채워진 달은 두 폰이 같은 셈으로 다시 채워서 견줘요. 그래야 채워진 것이 사람이 고친 것으로 보이지 않아요 */
const full=d=>{d=JSON.parse(JSON.stringify(d));d.months.forEach((_,x)=>W.forEach(w=>fillM(d.months,x,w,d.subs,d.acc)));return d};
/* 함께 쓰는 내용. 폰마다 다른 것(쓰는 사람, 숨김, 백업한 날, 구독 계정의 아이디와 비밀번호)은 빼요. 추가 입출금은 달을 옮겨 다녀서 따로 모아요 */
function shared(){if(S.view!='pay')refill();ids();const d=JSON.parse(JSON.stringify({v:1,name:N,box:BOX,payday:P.pay,months:M,acc:AC,subs:SUBS,bill:BILL,ord:ORD}));d.ext=[];for(const s of d.subs){delete s.uid;delete s.pw}for(const m of d.months){for(const i of m.ext)d.ext.push({...i,mo:m.y*12+m.m});delete m.ext}return d}
const lower=d=>{const o=JSON.parse(JSON.stringify(d)),t=m=>m.y*12+m.m;for(const m of o.months)m.ext=[];for(const{mo,...i}of o.ext||[])(o.months.find(m=>t(m)==mo)||o.months.at(-1)).ext.push(i);delete o.ext;return o};
/* KP: 상대가 구독을 지웠다가 되돌려도 이 폰의 계정이 남게 기억해 둬요 */
const KP=new Map;
function apply(d,first){const{y,m}=M[S.mi],o=norm({...lower(d),me:P.me,hide:P.hide,bk:P.bk,stop:P.said,demo:false,open:P.open});
 /* 구독 계정은 이 폰에 적은 것을 그대로 둬요 */
 if(first)KP.clear();if(!P.demo&&!S.lost){for(const z of SUBS)KP.set(z.id,z);for(const s of o.subs){const z=KP.get(s.id);if(first&&z?.n!=s.n)continue;if(z?.uid)s.uid=z.uid;if(z?.pw)s.pw=z.pw}}
 put(o);
 const i=M.findIndex(x=>x.y==y&&x.m==m);S.mi=i<0?L:i;S.lost=0;flush();if(bad)throw'disk'}

/* ── 잠그기 ── */
const TE=new TextEncoder,AD=TE.encode('duri-gagyebu/1'),b64=u=>{let r='';for(const c of new Uint8Array(u))r+=String.fromCharCode(c);return btoa(r)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function derive(w,s,i){return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(s),iterations:i},await crypto.subtle.importKey('raw',TE.encode(w.normalize('NFKC').trim()),'PBKDF2',false,['deriveBits']),256))}
const aes=k=>crypto.subtle.importKey('raw',un(k),'AES-GCM',false,['encrypt','decrypt']);
async function seal(o,k){const iv=rnd(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AD},await aes(k),TE.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)}
async function unseal(c,k){let o;try{const u=un(c);o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12),additionalData:AD},await aes(k),u.slice(12))))}catch{throw'key'}if(o.go)o.to=o.go;if(o.v>6&&!o.to)throw'new';if(o.d)up(o.d);return o}

/* ── 보관함과 주고받기 ── */
async function call(u,o={}){const a=new AbortController,t=setTimeout(()=>a.abort(),20000);try{const r=await fetch(u,{...o,signal:a.signal,cache:'no-store'});let j=null;try{j=await r.json()}catch{}return{s:r.status,j,e:j?.error?.status||'',m:String(j?.error?.message||'')}}catch{throw'net'}finally{clearTimeout(t)}}
const busyErr=r=>r.s==429||r.s>=500;
function signed(r){tok=r.idToken||r.id_token;texp=Date.now()+(+(r.expiresIn||r.expires_in)||3600)*1000}
/* 예전 방식(이메일 로그인)으로 이어 둔 폰은 공유 코드를 만들 때까지 그대로 맞춰요 */
async function token(c){if(tok&&Date.now()<texp-60000)return tok;
 const r=await call('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(c.k),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.rt)});
 if(r.s==200&&r.j?.id_token){signed(r.j);if(r.j.refresh_token&&r.j.refresh_token!=c.rt){c.rt=r.j.refresh_token;if(c==C)keep(CK,C)}return tok}throw/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(r.m)?'login':busyErr(r)?'net':'code'}
async function box(c,q,o={},n=0){const r=await call(`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(c.p)}/databases/(default)/documents/homes/main${q}`,{...o,headers:{...o.body?{'Content-Type':'application/json'}:{},Authorization:'Bearer '+await token(c)}});
 if(r.s==401){if(n)throw'login';tok='';return box(c,q,o,1)}if(r.s==403)throw'deny';if(busyErr(r))throw'net';return r}
/* 코드로 이은 폰의 보관함. r 집 번호, a 비밀 글자, key 여는 열쇠. 열쇠는 보내지 않아요 */
const PU='https://duri-alarm.jeonggoon58.workers.dev',cred=async c=>'Bearer '+(c.r?c.r+'.'+c.a:await token(c));
async function room(c,p,o){const body=JSON.stringify(o),r=await call(PU+p,{method:'POST',headers:{'Content-Type':'application/json',...c?{Authorization:await cred(c)}:{}},body,keepalive:body.length<60000});
 if(r.j?.error=='full')throw'full';if(busyErr(r))throw'net';if(r.j?.error=='who')throw'deny';if(r.s==403)throw'net';if(r.s==413)throw'big';if(!r.j||![200,404,409].includes(r.s))throw'code';return r}
async function get(c,q=''){if(c.r){const r=await room(c,'/get',q?{peek:1}:{});if(r.s==404)return null;if(!r.j.t)throw'code';return{t:r.j.t,c:r.j.d}}
 const r=await box(c,q);if(r.s==404)return null;if(r.s!=200||!r.j?.updateTime)throw'code';const f=r.j.fields||{};return{t:r.j.updateTime,c:f.c?.bytesValue,s:f.s?.bytesValue,i:+f.i?.integerValue}}
/* 내가 본 뒤에 다른 폰이 고쳤으면 쓰지 않고 ''을 돌려줘요. 이체가 들어 있으면 5로 보내요. 이체를 모르는 예전 화면이 출금으로 잘못 읽지 않고, 다시 열라고 알려줘요. 새 보관함으로 옮길 때도 같아서, 옮긴 곳을 to 대신 go에 적어요. 용돈 잔액이 있으면 6: 예전 화면이 잔액을 빠뜨린 채 덮어쓰지 않게 해요 */
async function write(c,d,t,w,z,to){const bal=d.months?.some(m=>W.some(w=>m[w].bal)),mv=bal||d.ext?.some(i=>i.to),x=await seal({v:bal?6:mv?5:to?4:3,by:P.me,d,w,...!to?{}:mv?{go:to}:{to}},c.key);if(x.length>1e6)throw'big';
 if(c.r){const r=await room(c,t?'/put':'/new',{d:x,...t?{t}:z});if(r.s!=200)return'';if(!r.j.t)throw'code';if(z)z.until=r.j.until;return r.j.t}
 const body=JSON.stringify({fields:{c:{bytesValue:x},s:{bytesValue:c.s},i:{integerValue:String(c.i)},v:{integerValue:'1'}}});
 const r=await box(c,'?currentDocument.'+(t?'updateTime='+encodeURIComponent(t):'exists=false'),{method:'PATCH',body,keepalive:body.length<60000});
 if(r.s==200&&r.j?.updateTime)return r.j.updateTime;if(r.s==409||r.s==404&&t||/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(r.e))return'';throw'code'}

/* ── 알림 ── 보내는 곳에는 누가 몇 월의 무엇을 고쳤는지와 정리를 마쳤는지만 알려요. 금액과 항목 이름은 보내지 않아요 */
const bells='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
let ringing=false,due=null;
const ask=async(c,p,o)=>{const r=await call(PU+p,{method:'POST',headers:{'Content-Type':'application/json',Authorization:await cred(c)},body:o=JSON.stringify({id:c.id,who:P.me,...o}),keepalive:o.length<20000});if(r.s!=200||!r.j)throw'net';return r.j};
/* 구독 결제 1주일 전과 하루 전 알림. 결제일이 같으면 하나로 묶어요. 구독 이름과 금액은 이 폰만 풀 수 있게 잠가서 맡기고, 보내는 곳은 결제일이 며칠인지만 알아요 */
const plan=()=>{const g={};for(const s of SUBS)if(s.day&&s.n.trim())(g[s.day]||=[]).push(s);return Object.keys(g).map(d=>{const l=g[d].sort((a,b)=>(a.w!=P.me)-(b.w!=P.me)),t=l.slice(0,3).map(s=>s.n.trim()+(s.a?` ${won(s.a)}원`:'')+(s.w==P.me?'':` (${N[s.w]})`)).join(' · ')+(l.length>3?` 외 ${l.length-3}개`:'');return{d:+d,w:['1주일 뒤 구독 결제예요',(d<29?d+'일 · ':'')+t],t:['내일 구독 결제예요',t]}})};
const uu=k=>un(k.replace(/-/g,'+').replace(/_/g,'/')),hkd=async(salt,key,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',key,'HKDF',false,['deriveBits']),n*8)),glue=(...a)=>Uint8Array.from(a.flatMap(x=>[...x]));
/* 웹 푸시가 정한 방식(RFC 8291)으로 잠가요 */
async function hide([title,body],{p256dh,auth}){const EC={name:'ECDH',namedCurve:'P-256'},ua=uu(p256dh),salt=rnd(16),k=await crypto.subtle.generateKey(EC,true,['deriveBits']),as=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)),sh=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',ua,EC,false,[])},k.privateKey,256));
 const ikm=await hkd(uu(auth),sh,glue(TE.encode('WebPush: info\0'),ua,as),32),key=await hkd(salt,ikm,TE.encode('Content-Encoding: aes128gcm\0'),16),iv=await hkd(salt,ikm,TE.encode('Content-Encoding: nonce\0'),12),text=JSON.stringify({web_push:8030,notification:{title,body,lang:'ko',navigate:here()}});
 return url(glue(salt,[0,0,16,0],[as.length],as,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt']),glue(TE.encode(text),[2])))))}
const ymOf=d=>{const m=d.months.at(-1);return m.y+'-'+m.m};
/* 보관함과 똑같을 때만, 이달 정리를 마쳤는지와 그 내용이 언제 것인지 */
const where=()=>{const l=shared(),m=l.months.at(-1),z=w=>!!m[w].done||w==P.me&&P.said==w+ymOf(l);return!err&&ok&&B?.t&&eq(l,B.d)?{ym:ymOf(l),j:z('j'),e:z('e'),d:l.payday||25,t:Date.parse(B.t.slice(0,19)+'Z')||0}:undefined};
/* 이 폰에서 무엇을 고쳤는지 (s 월급, i 지출, x 추가 입출금, c 자산, b 구독). 순서나 숨김만 바꾼 건 알리지 않아요. set: 이달 정리를 마쳤거나 비운 사람 */
function what(p,l){p=grow(p);const add=new Set,fix=new Set,ms=new Set,set={},sig=[];let fin=0,wipe=0;
 const cmp=(k,x,y,id,ks,ok=()=>1)=>{const X=new Map((x||[]).filter(ok).map(i=>[id(i),i]));let n=0;for(const i of(y||[]).filter(ok)){const o=X.get(id(i));X.delete(id(i));if(o&&ks.every(z=>eq(o[z]??'',i[z]??'')))continue;(o?fix:add).add(k);n=1;sig.push([k,id(i),ks.map(z=>i[z]??'')])}for(const z of X.keys()){fix.add(k);n=1;sig.push([k,z])}return n};
 for(const m of l.months){const q=p.months.find(o=>ID.months(o)==ID.months(m));if(q)for(const w of W){const x=q[w],y=m[w];if(y.auto)continue;let n=cmp('i',x.items,y.items,ID.items,['n','a','to','int'],i=>i.n||i.a);if((x.sal||0)!=(y.sal||0)){fix.add('s');n=1;sig.push([w,y.sal])}if((x.bal||0)!=(y.bal||0)){fix.add('s');n=1;sig.push([w,'b',y.bal||0])}if(!x.done!=!y.done){if(y.done)n=fin=1;if(m==l.months.at(-1))set[w]=!!y.done;sig.push([w,!!y.done])}if(!x.hold&&y.hold)wipe=1;if(n)ms.add(m.m)}}
 cmp('x',p.ext,l.ext,ID.ext,['n','a','d','ac','w','in','to']);
 /* 비우기는 자산 금액의 적는 방식만 바꾸고, 사람 이름을 고치면 통장 이름도 따라 바뀌어요 */
 cmp('c',p.acc,l.acc,ID.acc,[...eq(p.name,l.name)?['n']:[],...wipe?[]:['b']]);cmp('b',p.subs,l.subs,ID.subs,['n','a']);
 return{add:[...add],fix:[...fix],fin,set,m:ms.size>1?-1:[...ms][0]||0,sig}}
/* 보관함에 들어간 뒤에 알려요. 앱을 나가는 중이면 답을 기다릴 수 없어서 바로 알리고, 다시 보낼 때 또 알리지 않게 표시해 둬요 */
function tell(c,p,l,early){try{const{sig,...f}=what(p,l);if(!sig.length)return;const z=str(sig);let h=0;for(let i=0;i<z.length;i++)h=Math.imul(h,31)+z.charCodeAt(i)|0;h=String(h)+z.length;
  const again=c.told==h;if(early)c.told=h;else delete c.told;if(c==C)keep(CK,c);if(!again)ask(c,'/say',{...f,name:N[P.me],ym:ymOf(l)}).catch(()=>{})}catch{}}
async function ring(c,hi){rung='-';const reg=await navigator.serviceWorker.register('sw.js'),{key}=await ask(c,'/key'),K=un(key.replace(/-/g,'+').replace(/_/g,'/')),pm=reg.pushManager;await navigator.serviceWorker.ready;
 let s=await pm.getSubscription();const o=s?.options?.applicationServerKey;if(s&&o&&b64(o)!=b64(K)){await s.unsubscribe();s=null}s||=await pm.subscribe({userVisibleOnly:true,applicationServerKey:K});
 const l=plan(),j=s.toJSON(),r=await ask(c,'/on',{sub:j,st:where(),hi,due:await Promise.all(l.map(async o=>({d:o.d,w:await hide(o.w,j.keys),t:await hide(o.t,j.keys)})))});rung=str(l);return r}
/* 구독을 고치면 맡겨 둔 알림도 새로 보내요 */
let rung='',rang=0;const rering=now=>{if(!bells||!belled()||ringing||rung==str(plan())||!now&&Date.now()-rang<10000)return;rang=Date.now();ring(C).catch(()=>{})};
const belled=()=>!!C?.n&&Notification.permission=='granted';
let owe=0;const said=()=>{if(!bells||!belled()||P.said[0]!=P.me)return;owe=1;ask(C,'/say',{name:N[P.me],ym:P.said.slice(1),set:{[P.me]:true}}).then(()=>owe=0).catch(()=>{})};
/* 알림 끄기: 보내는 곳에서 이 폰을 지우고, 폰에서도 꺼요 */
function hush(c){ask(c,'/off').catch(()=>{});navigator.serviceWorker.getRegistration().then(r=>r?.pushManager.getSubscription()).then(s=>s?.unsubscribe()).catch(()=>{})}
async function bell(){if(ringing)return;const c=C;if(belled()){delete c.n;keep(CK,c);hush(c);draw(1);return toast('알림을 껐어요')}
 if(Notification.permission=='denied')return toast('아이폰 설정의 알림에서 둘이가계부를 켜 주세요');
 ringing=true;try{if(await Notification.requestPermission()!='granted')return toast('허용을 눌러야 알림을 받을 수 있어요');toast('알림을 켜는 중이에요');const r=await ring(c,1);if(c!=C)return hush(c);c.n=1;keep(CK,c);toast(r.sent=='ok'?'알림을 켰어요':'알림은 켰는데 시험 알림을 보내지 못했어요')}catch{if(c==C)toast('알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요')}finally{ringing=false;if(c==C&&S.view=='set'&&!dlg.open)draw(1)}}

/* ── 맞추기 ── */
const still=()=>!dlg.open&&S.view!='pay',undoing=()=>!$('#toast').hidden&&!!$('#toast button'),typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName),calmNow=()=>still()&&!dg&&!undoing()&&!typing();
const kick=(ms=700)=>{if(!C)return;clearTimeout(tm);tm=setTimeout(()=>sync(),ms)};
async function sync(quick){if(!C||!still())return;if(busy){again=true;return}busy=true;const c=C,e0=err;
 try{for(let n=0;n<5;n++){/* 이 폰 내용이 예시거나 깨졌으면 합치지 않고 보관함 것을 그대로 받아요 */const raw=P.demo||S.lost;let to;
   if(!quick||n||!B||raw||B.p||B.t=='-'){const h=await get(c,'?mask.fieldPaths=v');if(c!=C)return;
    if(!h){if(!B||raw)throw'code';B={...B,t:''}}
    else if(raw||!B||h.t!=B.t){const r=await get(c);if(c!=C)return;if(!r)continue;if(r.s!=c.s||r.i!=c.i)throw'key';const o=await unseal(r.c,c.key);if(c!=C)return;to=o.to;
     if(!calmNow()){again=true;return}
     /* 보냈는데 답을 못 받은 것이 들어가 있으면, 그것까지 맞춘 것으로 봐요 */
     const l=shared(),mine=B&&!raw&&B.p&&o.w?.[c.id]==B.p.n;if(mine)tell(c,B.d,B.p.d);const b=B&&!raw&&full(grow(mine?B.p.d:B.d)),g=b?full(grow(o.d)):o.d;
     const d=raw?o.d:c.f?l:B?mend(merge(b,l,g),b,l,g):merge(null,o.d,l),was=B;B={t:r.t,d:o.d,w:o.w};
     /* 합친 내용을 먼저 저장하고, 맞춘 표시는 그다음에. 중간에 꺼져도 잃는 게 없어요 */
     if(!eq(d,l)){try{apply(d)}catch(e){B=was;throw e}draw(1);/* 저절로 채운 표시만 바뀐 것은 알리지 않아요 */const na=x=>str({...x,months:x.months.map(m=>({...m,j:{...m.j,auto:0},e:{...m.e,auto:0}}))});if(na(d)!=na(l))toast(`${o.by&&o.by!=P.me?N[o.by]+' 님이':'다른 기기에서'} 고친 내용을 가져왔어요`)}
     keep(BK,B)}}
   /* 상대 폰이 새 보관함으로 옮겼으면 따라가요. 옮길 때의 내용을 맞춘 기준으로 삼아서 이 폰에만 적은 것도 남아요 */
   if(to&&!c.r){C={r:to.r,a:to.a,key:to.k,id:nid(),...c.n?{n:1}:{},...c.f?{f:1}:{}};B={t:'-',d:B.d,w:{}};tok='';mk=null;keep(BK,B);keep(CK,C);if(C.n)ring(C).catch(()=>{});kick(0);return}
   if(!still())break;const l=shared();if(B.t&&eq(l,B.d)){if(c.f){delete c.f;keep(CK,c)}break}
   const w={...B.w,[c.id]:nid()};const was=B.d;B={...B,p:{d:l,n:w[c.id]}};keep(BK,B);due=early=>tell(c,was,l,early);if(document.hidden){due(1);due=null}const t=await write(c,l,B.t,w),tl=due;due=null;if(c!=C)return;if(!t)continue;if(tl)tl();else if(c.told){delete c.told;keep(CK,c)}
   B={t,d:l,w};keep(BK,B);if(c.f){delete c.f;keep(CK,c)}if(eq(shared(),B.d))break}
  ok=Date.now();err='';if(rung)rering()}
 catch(e){err=typeof e=='string'?e:'code'}
 finally{busy=false;due=null;if(again){again=false;kick(2500)}show(e0!=err)}}
const OLDC='상대 폰에서 공유 코드를 받아 넣으면 다시 이어져요',ST={net:'인터넷이 연결되면 맞출게요',login:OLDC,key:OLDC,deny:OLDC,new:'앱을 완전히 닫았다가 다시 열어 주세요',get disk(){return`이 ${PC.dev}에 저장할 자리가 없어요`},big:'내용이 너무 많아서 보낼 수 없어요',code:'보관함에 연결하지 못했어요. 잠시 뒤에 다시 맞출게요'};
const stat=()=>{if(err)return ST[err]||ST.code;if(PC.on&&S.view=='pay')return'이 화면을 나가면 맞춰요';if(!ok)return'맞추는 중이에요';const d=new Date(ok);return Date.now()-ok<60000?'방금 맞췄어요':`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}에 맞췄어요`};
const show=ch=>{for(const e of $$('.cst'))e.textContent=stat();if(ch&&(S.view=='home'||S.view=='set')&&still()&&!dg&&!typing())draw(1)};
const stuck=()=>C&&/^(login|key|deny|new|big|disk)$/.test(err);
/* 홈 화면: 손을 봐야 할 때만 알려요 */
const notice=()=>stuck()?`<section class="card"><h2>함께 쓰기가 멈췄어요</h2><p class="why">${ST[err]}</p>${ST[err]==OLDC?'<button class="wide ac" data-lk="in">공유 코드 입력하기</button><button class="wide gy" data-lk="new">공유 코드 만들기</button>':''}</section>`:'';

/* ── 공유 코드 ── 숫자 12자리. 코드로 만든 번호만 보내고, 코드 자체는 보내지 않아요 */
const url=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),opp=w=>w=='j'?'e':'j';
const newCode=()=>[...crypto.getRandomValues(new Uint32Array(12))].map(n=>n%10).join(''),nice=n=>n.replace(/(\d{4})(?=\d)/g,'$1 ');
/* 받은 글을 통째로 붙여넣어도 코드만 골라요 */
const digits=t=>{t=t.normalize('NFKC');return(t.match(/\d{4}[ -]?\d{4}[ -]?\d{4}/)?.[0]??t).replace(/\D/g,'').slice(0,12)};
async function lock(n){const m=await derive(n,b64(TE.encode('duri-gagyebu/code/1')),ITER),h=async s=>crypto.subtle.digest('SHA-256',TE.encode(s+m));return{i:url(await h('id:')),k:b64(await h('key:'))}}
const pass=async(c,n,w)=>{const{i,k}=await lock(n);return{i,c:await seal({v:3,r:c.r,a:c.a,k:c.key,w},k)}};
const fresh=()=>({r:url(rnd(16)),a:url(rnd(32)),key:b64(rnd(32)),id:nid()});
/* 새 보관함에 올리기. 올렸는데 답을 못 받았던 거면, 들어가 있는 것에 이어요 */
async function open(c,d,n,w){const z=await pass(c,n,w),t=await write(c,d,'',{},z);let r={t,d,w:{}};
 if(!t){const g=await get(c);if(!g)throw'net';const o=await unseal(g.c,c.key);r={t:g.t,d:o.d,w:o.w};z.until=(await room(c,'/code',{i:z.i,c:z.c})).j.until}
 c.inv={n,i:z.i,w,until:z.until};return r}
/* 처음 시작하는 가계부: 이번 달과 두 사람의 통장만 있어요 */
function blank(n){const d=new Date,t=d.getFullYear()*12+d.getMonth()-(d.getDate()<25),r=()=>({sal:0,done:false,items:[]}),e='짝꿍';
 return{v:1,name:{j:n,e},box:{j:'a1',e:'a2'},payday:25,months:[{y:Math.floor(t/12),m:t%12+1,j:r(),e:r()}],acc:[{id:'a1',n:n+' 통장',b:0},{id:'a2',n:e+' 통장',b:0}],subs:[],bill:{},ord:{log:[],bill:[],subs:[]},ext:[]}}

/* ── 처음 들어오는 화면 ── 코드 → 이름 → 입장 */
const first=()=>!off&&!C&&P.demo&&!S.lost&&(!Q.has('frame')||Q.has('start')),view=v=>v=='start'&&(off||C&&!F.in)?'home':first()?'start':v;
/* 아이폰은 사파리와 홈 화면 앱의 저장 공간이 따로라서, 홈 화면에 먼저 추가해야 해요 */
const safari=()=>(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent))&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches;
const kakao=()=>/KAKAOTALK/i.test(navigator.userAgent),here=()=>location.href.split(/[?#]/)[0];
const add=()=>!P.demo||!safari()?'':`<section class="card"><h2>홈 화면에 먼저 추가해 주세요</h2>${kakao()?`<p class="why">카카오톡 안에서는 추가할 수 없어서 사파리로 열어야 해요</p><a class="wide ac" href="kakaotalk://web/openExternal?url=${encodeURIComponent(here())}">사파리로 열기</a>`:`<p class="why">사파리의 공유 버튼에서 '홈 화면에 추가'를 누르고, 새로 생긴 아이콘으로 열어 주세요</p>`}</section>`;
const top=t=>`<div class="top${t?' st':''}">${t?`<button class="back" data-lk="back" aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.3)}</button>`:'<span class="logo">둘이가계부</span>'}</div>`,ent=(h,p,b,t,k)=>`<section class="card ent"><h1>${h}</h1>${p?`<p class="why">${p}</p>`:''}${b}<p class="warn" role="alert" hidden></p><button class="go" data-lk="${k}">${t}</button></section>`;
const PAGE={
 code:()=>`${top(!first())}${add()}
 ${ent('공유 코드를 입력해 주세요','',`<label class="fd"><small>${PC.on?'폰에서 만든':'상대에게 받은'} 숫자 12자리</small><input id="sc" inputmode="numeric" autocomplete="off" maxlength="600" placeholder="0000 0000 0000" value="${nice(F.n||'')}"></label>`,'다음','next')}
 ${P.demo?`<section class="card"><h2>먼저 시작하는 사람인가요?</h2><button class="wide ac" data-lk="make">새 코드 만들기</button></section><button class="wide" data-sheet="im">백업 불러오기</button>`:''}`,
 make:()=>top(1)+ent('새 코드가 나왔어요','입장한 뒤에 상대에게 보내면 돼요',`<p class="code">${nice(F.n)}</p>`,'다음','name'),
 name:()=>PC.on&&F.o?`${top(1)}<section class="card ent"><h1>지금 누가 쓰나요?</h1>${P.demo?'':`<p class="why">지금 이 PC에 적힌 내용은 사라지고 함께 쓰는 내용으로 바뀌어요</p>`}<p class="warn" role="alert" hidden></p><div class="as">${W.map(w=>`<button class="go" data-lk="as" data-w="${w}">${esc(F.o.d.name[w])}</button>`).join('')}</div></section>`:top(1)+ent('이름을 적어 주세요',F.o?`${esc(F.o.d.name[opp(F.w)])} 님의 가계부에 들어가요${P.demo?'':'. 지금 이 '+PC.dev+'에 적힌 내용은 사라지고 함께 쓰는 내용으로 바뀌어요'}`:'',`<label class="fd"><small>내 이름</small><input id="sn" autocomplete="off" maxlength="8" enterkeyhint="done" value="${esc(F.me??(F.o&&F.o.d.name[F.w]!='짝꿍'?F.o.d.name[F.w]:''))}"></label>`,'입장하기','enter')};
const page=()=>`<div class="page">${PAGE[F.st||'code']()}</div>`;
const tell2=t=>{const e=$('.ent .warn');if(e){e.textContent=t;e.hidden=!t}};
/* 기다리는 동안 단추를 막고, 안 되면 까닭을 알려요 */
async function work(b,f,no=tell2){if(pend)return;pend=true;const t=[...b.childNodes];b.disabled=true;b.textContent='잠시만요';no==tell2&&no('');try{await f()}catch(e){no(SAY[e]||SAY.code)}finally{pend=false;if(b.isConnected){b.disabled=false;b.replaceChildren(...t)}}}
const rest=async()=>{while(busy)await new Promise(f=>setTimeout(f,150))};
document.addEventListener('input',e=>{const t=e.target;if(t.id=='sn')F.me=t.value;if(t.id!='sc')return;const k=t.value.slice(0,t.selectionEnd).replace(/\D/g,'').length,end=t.selectionEnd==t.value.length;F.n=digits(t.value);t.value=nice(F.n);const p=end?t.value.length:nice(F.n.slice(0,k)).length;t.setSelectionRange(p,p);tell2('')});
const next=b=>{if((F.n||'').length<12)return tell2('숫자 12자리를 모두 적어 주세요');const n=F.n;return work(b,async()=>{await rest();if(C&&!C.r){await sync();await rest()}const{i,k}=await lock(n),r=await room(null,'/join',{i});if(r.s!=200)throw'gone';const z=await unseal(r.j.c,k),c={r:z.r,a:z.a,key:z.k,id:nid(),inv:{n,i,w:z.w,until:r.j.until}};if(C?.r==c.r){F={};go('home');return toast('이미 함께 쓰고 있어요')}if(C&&!C.r&&!err)throw'newer';const g=await get(c);if(!g)throw'gone';F={in:1,st:'name',n,c,o:await unseal(g.c,c.key),t:g.t,w:z.w=='j'?'j':'e'};draw()})};
/* 이 폰을 보관함에 이어요. z: 보관함에 있는 내용 */
function land(c,z,me,n){const p={...P},o=C;try{localStorage.setItem(OLD,JSON.stringify(dump()))}catch{}if(o?.n)c.n=1;B=z;C=c;P.me=me;try{apply(z.d,1)}catch(e){C=B=null;keep(CK);keep(BK);Object.assign(P,p);throw e}if(N[me]!=n)rename(me,n);keep(BK,B);keep(CK,C);ok=Date.now();err='';F={};mk=null;S.shown=0;go('home');if(c.n)ring(c).catch(()=>{})}
const enter=(b,as)=>{const n=as?F.o.d.name[as]:val('sn').trim();if(!n)return tell2('이름을 적어 주세요');F.me=n;return work(b,async()=>{const f=F;
 if(!f.o){mk||={c:fresh()};P.me='j';const c=mk.c;land(c,await open(c,blank(n),f.n,'e'),'j',n);return sheet('lks')}
 /* 이미 있는 사람의 이름을 적었으면 그 사람 자리로 (폰을 바꿨거나 사파리에서 먼저 들어온 경우) */
 const d=f.o.d,me=as||(n!=d.name[f.w]&&n==d.name[opp(f.w)]?opp(f.w):f.w),s=P.demo?'':JSON.stringify(dump());norm(lower(d));
 land(f.c,{t:f.t,d,w:f.o.w},me,n);
 /* 되돌리면 연결부터 끊어요. 안 그러면 이 폰의 옛 내용이 보관함을 덮어요 */
 toast(`${N[opp(me)]} 님과 함께 써요`,s?'되돌리기':'',()=>{cut();put(norm(JSON.parse(s)));S.shown=0;draw();setTimeout(toast,0,`연결을 끊고 이 ${PC.dev}의 내용으로 되돌렸어요`)});kick(0)})};
/* 이 폰의 내용으로 코드 만들기. 이미 코드로 이었으면 쓰던 코드를 보여 주고, 다 됐을 때만 새로 만들어요 */
const share=(b,again)=>{if(!C&&P.demo)return CLICK.in();return work(b,async()=>{await rest();if(C&&!C.r){await sync();await rest()}const n=newCode(),o=C,dead=ST[err]==OLDC;
 if(o?.r&&!dead){if(!again&&o.inv?.w==opp(P.me)){const r=await room(o,'/code',{i:o.inv.i});if(o!=C)return;if(r.s==200&&r.j.until>Date.now()+6e5){o.inv.until=r.j.until;return sheet('lks')}}
  const z=await pass(o,n,opp(P.me)),r=await room(o,'/code',{...z,...again?{}:{add:1}});if(r.s!=200)throw'code';if(o!=C)return;o.inv={n,i:z.i,w:opp(P.me),until:r.j.until};keep(CK,o);return sheet('lks')}
 /* 예전 방식으로 이은 폰은 마지막으로 한 번 맞춘 다음 새 보관함으로 옮겨요 */
 if(o&&!dead&&(err||!B?.t||!eq(shared(),B.d)))throw err||'code';
 busy=true;
 try{mk||={c:fresh()};const c=mk.c,z=await open(c,shared(),n,opp(P.me));if(o!=C)return;
  /* 상대 폰도 예전 방식이면 저절로 따라오게, 예전 보관함에 새 보관함을 적어 둬요 */
  if(o&&!dead){if(!eq(z.d,B.d)){const t=await write(c,B.d,z.t,{});if(!t)throw'code';Object.assign(z,{t,d:B.d,w:{}})}if(o!=C)return;if(!await write(o,B.d,B.t,B.w,0,{r:c.r,a:c.a,k:c.key}))throw'code'}if(o!=C)return;if(o?.n)c.n=1;tok='';C=c;B=z;mk=null;keep(BK,B);keep(CK,C);ok=Date.now();err=''}finally{busy=false}
 if(C.n)ring(C).catch(()=>{});draw(1);sheet('lks');kick(0)},t=>dlg.open?warn(t):toast(t))};
async function send(b){const t=`둘이가계부에서 같이 써요\n${here()}\n\n공유 코드 ${nice(C.inv.n)}`;if(navigator.share&&!PC.on)try{return await navigator.share({text:t})}catch(e){if(e.name=='AbortError')return}flash(b,await clip(t)?'복사했어요':'복사하지 못했어요')}

/* ── 앱을 열지 않고 적기 ── 아이폰 단축어가 보관함에 맡긴 입금·출금을 앱이 열려 있을 때 가져와 기록에 적어요.
   A: a 이 폰만 아는 글자, b 단축어에 넣는 주소(a로 만들어요. 새로 적기만 돼요), got 기록에 적었고 보관함에서 지울 것 */
const AK='duri-gagyebu.quick';let A=off?null:read(AK),picking=false;
const OUTS=['식비·배달','커피·간식','마트·장보기','교통비','쇼핑','병원·약국','경조사','용돈','기타'],INS=['용돈','환급금','중고 판매','축의금','이자','기타'];
/* 단축어에서 고를 목록. 내 통장이 맨 위, 같은 이름이 있으면 뒤에 번호를 붙여요 */
const lists=()=>{const s=new Set,p=a=>a.id==BOX[P.me]?0:a.id==BOX[opp(P.me)]?1:2;return{통장:AC.filter(a=>a.n.trim()).sort((a,b)=>p(a)-p(b)).slice(0,40).map(a=>{const o=a.n.trim().replace(/\s+/g,' ');let n=o;for(let k=2;s.has(n);k++)n=o+' '+k;s.add(n);return[n,a.id]}),out:OUTS,in:INS}};
const quick=async(q,o)=>{const r=await call(PU+'/pick',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:q.a,...o})});if(r.j?.error=='full')throw'full';if(busyErr(r))throw'net';if(r.s!=200||!r.j)throw'code';return r.j};
/* 가져와서 저장한 다음에 보관함에서 지워요. 중간에 꺼져도 잃거나 두 번 적지 않아요. 다 가져왔으면 true */
async function pick(end){const ok=()=>end?dlg.open&&kind=='qx':calmNow();if(!A||picking||P.demo||S.lost||!ok())return false;const q=A,l=lists();if(!l.통장.length)return false;picking=true;
 try{for(let n=0;n<3;n++){const{d}=await quick(q,{l,got:q.got||[]});if(q!=A)return false;
   if(!d.length){if(q.got){delete q.got;keep(AK,q)}return true}
   if(!ok())return false;
   const neu=d.filter(i=>!xAll().some(x=>x.id=='q'+i.i));
   for(const i of neu){/* 다른 가계부에 들어가면 번호가 겹칠 수 있어서 이름을 먼저 봐요 */const y=l.통장,ac=(y.find(x=>x[1]==i.ac&&x[0]==i.an)||y.find(x=>x[0]==i.an)||y.find(x=>x[1]==i.ac))?.[1]||BOX[P.me],io=i.k=='in';M[L].ext.push({id:'q'+i.i,w:own(ac)||P.me,n:i.n||(io?'추가 입금':'추가 출금'),a:i.a,d:today(new Date(i.t)),ac,...io?{in:true}:{}})}
   sortX();flush();if(bad)return false;q.got=d.map(i=>i.i);keep(AK,q);
   if(neu.length){draw(1);toast(neu.length>1?`적어 둔 ${neu.length}건을 기록에 넣었어요`:`적어 둔 ${jo(neu[0].n||(neu[0].k=='in'?'입금':'출금'),'을','를')} 기록에 넣었어요`)}}}
 catch{}finally{picking=false}return false}
const addr=k=>`${PU}/w/${A.b}/${k}`;
const make=b=>A?sheet('qk'):work(b,async()=>{const a=url(rnd(32)),q={a,b:url(await crypto.subtle.digest('SHA-256',TE.encode(a)))},l=lists();if(!l.통장.length)throw'acc';await quick(q,{l});keep(AK,q);A=q;draw(1);sheet('qk')},toast);
/* 기다리던 것까지 기록에 넣은 다음에 지워요 */
const quit=b=>work(b,async()=>{const q=A;for(let n=0;n<4;n++){while(picking)await new Promise(f=>setTimeout(f,100));if(!await pick(1))break;const r=await quick(q,{off:1});if(r.ok){A=null;keep(AK);return done('이제 이 주소로는 적을 수 없어요')}}throw'net'},warn);
/* 단축어 만드는 차례: [동작 이름, 할 일] */
const STEP=[['입력 요청','텍스트를 숫자로 바꾸고, 프롬프트에 얼마예요?'],['URL','출금 주소 붙여넣기'],['URL 콘텐츠 가져오기','그대로 두기'],['사전 값 가져오기','키에 통장'],['목록에서 선택','그대로 두기'],['사전 값 가져오기','키에 항목, 맨 앞 칸은 3번의 URL 콘텐츠'],['목록에서 선택','그대로 두기'],['URL 콘텐츠 가져오기','맨 앞 칸은 2번의 URL<br>더 보기를 눌러 GET을 POST로 바꾸고, 본문 요청은 JSON<br>새로운 필드 추가로 텍스트 3개를 만들어요<br>금액 = 1번의 제공된 입력<br>통장 = 5번의 선택된 항목<br>항목 = 7번의 선택된 항목'],['시스템 알림 보기','글을 지우고 8번의 URL 콘텐츠']];
const HOW=()=>`<h2>버튼 만드는 방법</h2><div class="cp"><button class="wide ac" data-lk="out">출금 주소 복사</button><button class="wide ac" data-lk="inn">입금 주소 복사</button></div><h3>출금 적기</h3><p class="why">단축어 앱에서 +를 누르고, 아래 동작을 차례대로 넣어요. 설명을 쓰는 칸이 먼저 나오면 줄 세 개 버튼을 눌러요</p><ol class="how">${STEP.map(([n,t])=>`<li><b>${n}</b><small>${t}</small></li>`).join('')}</ol><h3>입금 적기</h3><p class="why">출금 적기를 복제해서 이름을 바꾸고, 2번에 입금 주소를 붙여넣어요</p><h3>상대 폰</h3><p class="why">주소는 폰마다 달라요. 상대 폰에서도 시작하기를 누르고 그 폰의 주소를 넣어요</p><h3>홈 화면에 놓기</h3><p class="why">홈 화면을 길게 눌러 위젯 추가에서 단축어를 골라요. 처음 쓸 때 묻는 창은 항상 허용을 눌러요</p>${two('닫기','')}`;
const qcard=()=>P.demo||PC.on?'':`<section class="card"><h2>앱 안 열고 적기</h2>${A?`<div class="more"><button data-sheet="qk">버튼 만드는 방법${CV}</button><button data-sheet="qx">그만 쓰기${CV}</button></div>`:`<p class="why">홈 화면의 버튼으로 입금과 출금을 적어요. 통장 이름과 적은 내용은 잠기지 않은 채 보관함을 거쳐요</p><button class="wide ac" data-lk="make2">시작하기</button>`}</section>`;

/* ── 설정 화면과 창 ── */
const bellRow=()=>bells&&!PC.on?`<button class="sw" data-lk="bell" role="switch" aria-checked="${belled()}">알림 받기<b class="sm">고쳤을 때 · ${P.pay}일 저녁 · 구독 결제 전</b><i></i></button>`:'';
const card=()=>off?'':both()+qcard(),both=()=>C?`<section class="card"><h2>둘이 함께 쓰기</h2><p class="why cst" id="cst" role="status">${stat()}</p><div class="more">${bellRow()}<button data-lk="share">${C.r?'공유 코드 보기':'공유 코드 만들기'}${CV}</button><button data-lk="in">공유 코드 입력하기${CV}</button><button data-sheet="lkx">연결 끊기${CV}</button></div></section>`
 :`<section class="card"><h2>둘이 함께 쓰기</h2><p class="why">두 폰과 PC에서 같은 내용을 보고, 한쪽에서 적으면 다른 쪽에도 보여요</p><button class="wide ac" data-lk="share">공유 코드 만들기</button><button class="wide gy" data-lk="in">공유 코드 입력하기</button></section>`;
const SHEETS={
 lks:()=>`<h2>공유 코드<button class="tx" data-lk="new">새로 만들기</button></h2><p class="why">상대 폰이나 PC에서 앱을 열고 이 코드를 넣으면 함께 써요. ${left()}까지 쓸 수 있어요</p><p class="code">${nice(C.inv.n)}</p><div class="two"><button data-close>닫기</button><button class="ok" data-lk="send">링크와 코드 ${PC.on?'복사하기':'보내기'}</button></div>`,
 qk:()=>HOW(),
 qx:()=>`<h2>그만 쓸까요?</h2><p class="why">홈 화면의 버튼으로 더 적을 수 없어요. 이미 기록에 들어온 것은 그대로예요</p>${two('그만 쓰기')}`,
 lkx:()=>`<h2>연결을 끊을까요?</h2><p class="why">이 ${PC.dev}의 내용은 그대로 남고, 앞으로 서로 맞추지 않아요. 다시 이으려면 상대 폰의 공유 코드가 필요해요</p>${two('연결 끊기')}`};
const left=()=>{const d=new Date(C.inv.until),h=d.getHours();return`${d.getDate()==new Date().getDate()?'오늘':'내일'} ${h<12?'오전':'오후'} ${h%12||12}시${d.getMinutes()?' '+d.getMinutes()+'분':''}`};
const SAY={net:'인터넷 연결을 확인하고 다시 눌러 주세요',gone:'맞는 코드가 없어요. 숫자를 확인하거나 상대에게 새 코드를 받아 주세요',key:'맞는 코드가 없어요. 숫자를 확인해 주세요',get newer(){return`이 ${PC.dev}의 내용이 더 새로워요. 이 ${PC.dev}에서 공유 코드를 만들어 보내 주세요`},full:'지금은 새로 만들 수 없어요. 내일 다시 해 주세요',deny:'보관함을 열 수 없어요. 상대에게 새 코드를 받아 주세요',new:ST.new,disk:ST.disk,big:ST.big,acc:'자산에 통장을 먼저 추가해 주세요',code:'잠시 뒤에 다시 해 주세요'};
const val=id=>$('#'+id)?.value??'';
const cut=()=>{if(C?.n)hush(C);C=B=mk=null;tok='';err='';clearTimeout(tm);keep(CK);keep(BK)};
const done=t=>{via='ok';shut();toast(t)};
const save=k=>{if(k=='lkx'){cut();done('연결을 끊었어요')}if(k=='qx')return quit($('.ok',dlg))};
const CLICK={make2:make,async out(b){flash(b,await clip(addr('out'))?'복사했어요':'다시 눌러주세요')},async inn(b){flash(b,await clip(addr('in'))?'복사했어요':'다시 눌러주세요')},bell:()=>C&&bell(),bell2(){via='ok';shut();if(C&&!belled())bell()},share,new:b=>share(b,1),send,next,enter:b=>enter(b),as:b=>enter(b,b.dataset.w),in(){F={in:1};go('start')},make(){F={st:'make',n:newCode()};draw()},name(){F.st='name';draw()},back(){if(pend)return;if(!F.st||F.st=='code'){F={};return go('set')}F=F.st=='name'&&!F.o?{...F,st:'make'}:{in:1,n:F.st=='make'?'':F.n};draw()}};
const click=(k,b)=>CLICK[k]?.(b);
function start(){if(off)return;Object.assign(SH,SHEETS);for(const d of[B?.d,B?.p?.d])if(d)up(d);if(C)sync().then(()=>bells&&belled()&&ring(C)).catch(()=>{});setInterval(()=>{if(document.hidden)return;if(C&&!stuck())sync();pick()},10000);pick();document.addEventListener('visibilitychange',()=>document.hidden||pick());
 addEventListener('online',()=>{kick(0);pick();if(owe)said()});document.addEventListener('visibilitychange',()=>{if(!C)return;if(document.hidden&&due){due(1);due=null}if(!document.hidden){sync();if(owe)said()}else{if(rung)rering(1);if(still()&&B&&!eq(shared(),B.d))sync(true)}})}
/* 결제일을 적었는데 알림이 꺼져 있으면 한 번 물어봐요 */
let asked2=false;const could=()=>!off&&bells&&!PC.on&&!!C,nudge=()=>{if(!could()||belled()||asked2)return;asked2=true;toast('결제 전에 알려 드릴까요?','알림 받기',()=>C&&!belled()&&bell())};
const remind=()=>could()?`<div class="row"><span>결제 알림</span>${belled()?'<b>1주일 전 · 하루 전</b>':'<button class="tx" data-lk="bell2">알림 받기</button>'}</div>`:'';
/* 다른 창에서 열어서 멈출 때: 저장된 것은 두고 이 창만 손을 떼요 */
const halt=()=>{C=B=A=null;clearTimeout(tm)};
return{halt,get stat(){return stat()},kick,notice,card,view,page,save,click,start,said,nudge,remind,get wait(){return!!C&&!ok&&!stuck()},has:k=>!off&&k in SHEETS,get on(){return!!C},force(on=1){if(C){if(on)C.f=1;else delete C.f;try{keep(CK,C)}catch{}}},_:{plan,hide,ring,pick,lists,get A(){return A},what,where,can,tell,merge,mend,shared,lower,sync,derive,seal,unseal,lock,digits,nice,blank,eq,get C(){return C},get B(){return B},get err(){return err}}}})();
