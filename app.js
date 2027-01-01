/* 둘이가계부: 화면과 계산. 금액은 여기 없어요. 폰에 저장된 내용이 있으면 그걸로, 없으면 window.DATA(예시)로 시작해요. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const won=n=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('ko-KR');
const man=n=>Math.floor(Math.abs(n)/1e4).toLocaleString('ko-KR');
const num=s=>+String(s).replace(/\D/g,'')||0;
const sum=(l,f)=>l.reduce((s,x)=>s+f(x),0),copy=o=>JSON.parse(JSON.stringify(o));
/* 받침에 맞춰 조사 붙이기: 지훈이, 수아가 */
const jo=(s,a,b)=>{const c=s.charCodeAt(s.length-1)-0xAC00;return s+(c>=0&&c<11172&&c%28?a:b)};
const W=['j','e'],Q=new URLSearchParams(window.OPT||location.search);
const K={same:'고정지출',half:'공동지출',vary:'변동지출',once:'일회성 지출'};
const ADD={same:'고정지출 추가',half:'공동지출 추가',vary:'변동지출 추가',once:'일회성 지출 추가'};

/* ── 담아 두는 것 ── N 이름, BOX 남은 돈이 쌓이는 통장, M 달마다의 정리, AC 자산, SUBS 구독, BILL 공과금으로 볼지, ORD 사용자가 정한 목록 순서, P 설정 */
const N={},BOX={},M=[],AC=[],SUBS=[],BILL={},ORD={log:[],bill:[],subs:[]},P={me:'j',hide:false,pay:25,bk:0,said:'',demo:false,open:['same','vary']};let L=0;
const S={who:'',view:'home',from:'home',pm:0,mi:0,seg:'all',more:false,snap:'',sx:null,shown:0,show:false,q:'',at:{},op:[]};
/* 저장된 내용이나 백업을 읽을 때 모양이 맞는 것만 골라 담아요 */
/* 항목 번호. 두 폰의 내용을 맞출 때 같은 줄을 알아봐요 */
const nid=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),ids=()=>{for(const m of M)for(const w of W)for(const i of m[w].items)if(!i.u)i.u=nid()};
/* 달을 넘길 때 그달의 자산 금액을 남겨요 */
const snap=l=>l.map(({id,n,b})=>({id,n,b}));
/* 예전 모양을 지금 모양으로: 저축 묶음에 있던 줄은 고정지출로 옮기고(쌓이는 자산은 그대로), 지난달마다 그때의 자산 금액과 통장을 남겨요 */
const up=d=>{const z=d.months.at(-1);for(const m of d.months){for(const w of W)for(const i of m[w].items){if(i.k=='save'){i.k='same';i.to=i.id||'gone'}delete i.id;/* 적다 만 저축 줄은 자산이 아직 없어요 */if(i.nw&&i.to&&!d.acc.some(a=>a.id==i.to)){const n=i.n.trim(),t=d.acc.find(a=>a.n.trim()==n);if(!n)delete i.to;else if(t)i.to=t.id;else d.acc.push({id:i.to,n:i.n,b:0})}}if(m==z){delete m.box;delete m.acc}else if(!m.box||!m.acc){m.box={...d.box};m.acc=snap(d.acc)}}return d};
function norm(d){const T=(v,n=40)=>typeof v=='string'?v.slice(0,n):'',A=v=>Math.max(-1e12,Math.min(1e12,Math.trunc(+v)||0)),I=v=>typeof v=='string'&&/^[\w-]{1,32}$/.test(v)?v:'',Z=o=>{for(const k in o)if(o[k]===''||o[k]===false||o[k]===undefined)delete o[k];return o},who=v=>v=='e'?'e':'j',D=v=>v>=1&&v<=31?Math.trunc(v):0;
 if(!d||typeof d!='object'||!d.name||!Array.isArray(d.months)||!d.months.length||!Array.isArray(d.acc))throw'백업 내용이 아니에요';
 const item=i=>({...Z({in:!!i.in,nw:!!i.nw,sid:I(i.sid),u:I(i.u),pct:A(i.pct)||'',hand:!!i.hand,bl:i.bl==null?'':i.bl?1:0,to:i.k=='save'?I(i.id)||'gone':I(i.to),int:I(i.to)&&i.int!=null?Math.max(0,A(i.int)):''}),n:T(i.n),a:A(i.a),k:i.k=='save'?'same':K[i.k]?i.k:'once',d:T(i.d,12)});
 /* 같은 번호가 둘이면 새 번호로 */
 const one=l=>{const s=new Set;for(const i of l){if(!i.u||s.has(i.u))i.u=nid();s.add(i.u)}return l};
 const xt=(i,x)=>({...Z(I(i.to)?{to:i.to}:{in:!!i.in,wait:!!i.wait}),id:I(i.id)||'x'+x,w:who(i.w),n:T(i.n),a:Math.abs(A(i.a)),d:/^\d{4}-\d\d-\d\d$/.test(i.d)?i.d:'',ac:I(i.ac)});
 const rec=r=>({...Z({hold:!!(r&&r.hold),auto:!!(r&&r.auto&&!r.done),bal:Math.max(0,A(r&&r.bal))||''}),sal:A(r&&r.sal),done:!!(r&&r.done),items:one((r&&Array.isArray(r.items)?r.items:[]).slice(0,500).map(item))});
 const sb=(s,x)=>({...Z({i:T(s.i),uid:T(s.uid,200),pw:T(s.pw,200)}),id:I(s.id)||'s'+x,n:T(s.n),a:A(s.a),w:who(s.w),day:D(s.day)});
 const seen=new Set,o={name:{j:T(d.name.j,12).trim()||'나',e:T(d.name.e,12).trim()||'짝꿍'},box:{j:I(d.box&&d.box.j),e:I(d.box&&d.box.e)},
  months:d.months.map(m=>({y:A(m.y),m:A(m.m),j:rec(m.j),e:rec(m.e),ext:(Array.isArray(m.ext)?m.ext:[]).slice(0,500).map(xt).filter(i=>i.a),...(Array.isArray(m.subs)?{subs:m.subs.map(sb).map(({id,n,a,w})=>({id,n,a,w}))}:{}),...(m.box&&Array.isArray(m.acc)?{box:{j:I(m.box.j),e:I(m.box.e)},acc:m.acc.slice(0,200).map(a=>({...Z({off:!!a.off}),id:I(a.id),n:T(a.n),b:A(a.b)})).filter(a=>a.id)}:{})})).filter(m=>m.y>2000&&m.y<2200&&m.m>0&&m.m<13&&!seen.has(m.y*12+m.m)&&seen.add(m.y*12+m.m)).sort((a,b)=>a.y*12+a.m-b.y*12-b.m),
  acc:d.acc.slice(0,200).map((a,x)=>({...Z({nw:!!a.nw,off:!!a.off}),id:I(a.id)||'a'+x,n:T(a.n),b:A(a.b)})),subs:(Array.isArray(d.subs)?d.subs:[]).slice(0,300).map(sb),bill:{},ord:{},
  pref:{me:who(d.me),hide:!!d.hide,pay:D(d.payday)||25,bk:Math.max(0,Math.min(8e15,Math.trunc(+d.bk)||0)),said:/^[je]\d{4}-\d{1,2}$/.test(d.stop)?d.stop:'',demo:!!d.demo,open:Array.isArray(d.open)?Object.keys(K).filter(k=>d.open.includes(k)):['same','vary']}};
 if(!o.months.length)throw'백업 내용이 아니에요';
 for(const k in d.bill||{})o.bill[T(k)]=!!d.bill[k];
 for(const k in ORD)o.ord[k]=[...new Set((d.ord&&Array.isArray(d.ord[k])?d.ord[k]:[]).slice(0,300).map(x=>T(x)))];
 /* 예전에 월급에 섞어 적은 들어온 돈은 추가 입출금으로 옮겨요. 정리 전이면(wait) 전처럼 정리를 마칠 때 더해서 총자산은 그대로예요 */
 for(const m of o.months)for(const w of W){m[w].items.forEach((i,x)=>{if(i.in&&i.a>0)m.ext.push({in:true,...(m[w].done?{}:{wait:true}),id:`p${w}${m.y}${m.m}-${x}`,w,n:i.n,a:i.a,d:'',ac:o.box[w]})});m[w].items=m[w].items.filter(i=>!i.in)}
 /* 구독과 월급 정리의 항목을 이름으로 한 번 이어 줘요 */
 const z=o.months.at(-1);for(const s of o.subs)if(!W.some(w=>z[w].items.some(i=>i.sid==s.id))){const i=z[s.w].items.find(i=>i.k=='same'&&!i.to&&!i.sid&&i.n==(s.i||s.n));if(i)i.sid=s.id}
 return up(o)}
const swap=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n)};
function put(o){swap(N,o.name);swap(BOX,o.box);swap(BILL,o.bill);swap(ORD,o.ord);M.splice(0,M.length,...o.months);AC.splice(0,AC.length,...o.acc);SUBS.splice(0,SUBS.length,...o.subs);Object.assign(P,o.pref);fixBox();for(const m of M)for(const i of m.ext)if(!i.ac)i.ac=BOX[i.w];roll();S.mi=S.pm=L;S.who=P.me}
const dump=()=>(ids(),{v:1,name:N,box:BOX,payday:P.pay,me:P.me,hide:P.hide,bk:P.bk,stop:P.said,demo:P.demo,open:P.open,months:M,acc:AC,subs:SUBS,bill:BILL,ord:ORD});

/* ── 이 폰에 저장 ── 고칠 때마다 저절로 저장해요. 둘이 함께 쓰기를 연결했을 때만 잠가서 보관함에 보내요(share.js) */
const KEY='duri-gagyebu.v1',OLD='duri-gagyebu.before';let last='',tm,bad=false,asked=false;
function flush(){clearTimeout(tm);if(S.off)return;const s=JSON.stringify(dump());if(s==last)return;try{localStorage.setItem(KEY,s);if(!asked){asked=true;navigator.storage?.persist?.().catch(()=>{})}last=s;bad=false;CL.kick()}catch{bad=true;if(!dlg.open)toast(`이 ${PC.dev}에 저장하지 못했어요. 백업해 두세요`,'백업하기',()=>sheet('bk'))}}
const persist=()=>{clearTimeout(tm);tm=setTimeout(flush,250)};
addEventListener('pagehide',flush);
/* 창을 두 개 열면 서로 덮어써서 적은 것이 사라질 수 있어요. 마지막에 연 창에서만 쓰고, 먼저 연 창은 저장까지 마치고 멈춰요 */
function solo(){if(Q.has('frame')||!window.BroadcastChannel)return;const c=new BroadcastChannel('duri-gagyebu'),t0=Date.now(),seen=()=>[KEY,'duri-gagyebu.cloud','duri-gagyebu.base','duri-gagyebu.quick'].map(k=>localStorage.getItem(k)).join('\n');
 c.onmessage=({data:d})=>{if(S.off)return;if(d=='ok'){if(Date.now()-t0<3000)location.reload();return}
  /* 오래 잠들어 있던 창은 옛 내용일 수 있어서 저장하지 않아요 */const a=seen();if(Date.now()-d<3000)flush();S.off=1;clearTimeout(tm);CL.halt();if(dlg.open)dlg.close();document.body.insertAdjacentHTML('beforeend','<div class="halt"><h1>다른 창에서 쓰고 있어요</h1><button class="go">여기서 쓰기</button></div>');$('.halt button').onclick=()=>location.reload();if(seen()!=a)c.postMessage('ok')};
 c.postMessage(t0)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return flush();const r=!dlg.open&&S.view!='pay'&&roll();if(r)S.mi=L;if(S.day!=today()&&!dlg.open&&/^(home|log|bill|subs)$/.test(S.view)&&asks()){S.day=today();return go('ask',0)}if(r)draw(1)});
function load(){let raw=null;try{raw=localStorage.getItem(KEY)}catch{}
 if(raw)try{put(norm(JSON.parse(raw)));last=raw;return}catch{try{localStorage.setItem(KEY+'.broken',raw)}catch{}S.lost=1}
 put(norm(window.DATA));if(Q.has('me'))P.me=Q.get('me');if(Q.has('after'))M[L].j.done=true;if(Q.has('fresh'))M[L].j.done=M[L].e.done=false;last=JSON.stringify(dump())}

/* ── 백업 ── 글자 한 덩어리로 묶어서 파일이나 복사로 꺼내요 */
const pack=pw=>{const d=copy(dump());if(!pw)for(const s of d.subs){delete s.uid;delete s.pw}let r='';for(const c of new TextEncoder().encode(JSON.stringify(d)))r+=String.fromCharCode(c);r=btoa(r);return`둘이가계부백업.${r.length}.${r}`};
const packed=(t,n)=>String(t).normalize('NFC').replace(/\s/g,'').match(new RegExp(`둘이가계부${n}\\.(\\d+)\\.([A-Za-z0-9+/=]+)`)),open64=m=>{if(m[2].length<+m[1])throw'내용이 중간에 잘렸어요. 처음부터 끝까지 다시 복사해 주세요';return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[2].slice(0,+m[1])),c=>c.charCodeAt(0))))};
function unpack(t){const m=packed(t,'백업');if(!m)throw'둘이가계부 백업이 아니에요. 백업한 내용을 그대로 넣어주세요';
 try{return norm(open64(m))}catch(e){throw typeof e=='string'&&e.startsWith('내용이')?e:'백업 내용을 읽지 못했어요. 다시 복사해 주세요'}}
const today=(d=new Date)=>{return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
async function giveFile(t){const f=new File([t],`둘이가계부_백업_${today()}.txt`,{type:'text/plain'});
 if(!PC.on&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name=='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return true}
async function clip(t){try{await navigator.clipboard.writeText(t);return true}catch{const e=document.createElement('textarea');e.value=t;e.readOnly=true;e.style.cssText='position:fixed;top:0;opacity:0';(dlg.open?dlg:document.body).append(e);e.select();e.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}e.remove();return ok}}

/* ── 계산 ── 쓴 돈 = 자산으로 가지 않은 모든 지출, 모은 돈 = 월급 + 지난달 용돈 잔액(bal) − 쓴 돈. 용돈은 지난달에 이미 쓴 돈으로 셌으니, 남은 만큼 이번 달에 들어온 돈으로 더해요. 추가 입출금은 섞지 않아요 */
/* 항목에 쌓이는 자산(to)이 있으면 저축이에요. 대출상환은 이자(int)만 쓴 돈이고 나머지 원금이 쌓여요 */
const svOf=i=>i.to?i.a-Math.min(Math.max(i.a,0),i.int||0):0,spOf=i=>i.a-svOf(i);
function calc(r){const o={sal:r.sal,bal:r.bal||0,in:r.sal+(r.bal||0),half:0,same:0,vary:0,once:0,save:0};for(const i of r.items){o[i.k]+=i.a;o.save+=svOf(i)}
 o.spent=o.half+o.same+o.vary+o.once-o.save;o.kept=o.in-o.spent;o.left=o.kept-o.save;return o}
/* 남은 돈이 쌓이는 통장. 지난달은 그때 통장 그대로 */
const bx=(m,w)=>(m.box||BOX)[w];
const flow=(m,w,id)=>(id==bx(m,w)?calc(m[w]).left:0)+sum(m[w].items.filter(i=>i.to==id),svOf);
const done=(m,ws=W)=>ws.filter(w=>m[w].done);
/* 추가 입출금: 적자마자 고른 통장에 더하고 빼요. 이체(to)는 보낸 통장(ac)에서 빼고 받은 통장(to)에 더해요 */
const net=(l,id)=>sum(l,i=>i.wait?0:(i.ac!=id?0:i.in?i.a:-i.a)+(i.to==id?i.a:0)),xAll=()=>M.flatMap(m=>m.ext);
/* hold: 비우고 다시 적는 정리. 그 돈은 자산 금액에 이미 들어 있어서 또 더하지 않아요 */
const moved=(a,ms=M)=>sum(ms,m=>sum(done(m).filter(w=>!m[w].hold),w=>flow(m,w,a.id))+net(m.ext,a.id));
const acs=()=>AC.map((a,x)=>({...a,x,d:moved(a,[M[L]]),v:a.b+moved(a)}));
/* 숨긴 자산(off)은 목록에는 두고 총자산에서만 빼요. 지난달 총자산에서도 같이 빼서 달끼리 견줄 수 있어요 */
const total=()=>sum(acs().filter(a=>!a.off),a=>a.v);
/* 그달 마지막 날의 자산. 그 뒤에 금액을 고치거나 지워도 지난달은 그대로예요 */
const acsAt=i=>{if(i==L)return acs();const ms=M.slice(0,i+1),z=M[i].acc||[];return[...z,...AC.filter(a=>!z.some(b=>b.id==a.id)&&moved(a,ms)).map(a=>({...a,b:0}))].map(a=>({...a,n:acn(a.id)||a.n,off:(AC.find(b=>b.id==a.id)||a).off,d:moved(a,[M[i]]),v:a.b+moved(a,ms)})).filter(a=>a.v||a.b>=0)},totalAt=i=>sum(acsAt(i).filter(a=>!a.off),a=>a.v);
const next=(m,n=1)=>(m.m-1+n)%12+1;
const acn=id=>(AC.find(a=>a.id==id)||{}).n,saves=r=>[...new Set(r.items.filter(i=>i.to).map(i=>i.to))];
/* 남은 돈이 쌓이는 통장 바꾸기. 두 통장의 지금 잔액은 그대로 둬요 */
function rebox(w,id){const t=AC.find(a=>a.id==id),o=AC.find(a=>a.id==BOX[w]);if(!t||t==o)return;const v=t.b+moved(t),u=o&&o.b+moved(o);BOX[w]=id;t.b=v-moved(t);if(o)o.b=u-moved(o)}
const fixBox=()=>{for(const w of W)if(!AC.some(a=>a.id==BOX[w])){const id=new Set(M.flatMap(m=>W.flatMap(w=>saves(m[w])))),t=AC.find(a=>!a.nw&&!id.has(a.id)&&!/전세|보증금|주식|펀드/.test(a.n))||AC.find(a=>!a.nw)||AC[0];if(t)rebox(w,t.id)}
 /* 지난달 남은 돈이 지운 통장으로 가던 것도 새 통장으로 이어요. 그동안의 금액은 그대로 두고, 이제부터 고치는 만큼만 새 통장에 더해져요 */
 for(const w of W){const id=BOX[w],t=AC.find(a=>a.id==id),s={};if(!t)continue;for(const m of M){if(!m.box)continue;const o=m.box[w];if(!AC.some(a=>a.id==o)){s[o]=(s[o]||0)+(m[w].done&&!m[w].hold?calc(m[w]).left:0);m.box[w]=id}
   for(const o in s)if(s[o]){const x=m.acc.find(a=>a.id==o);let y=m.acc.find(a=>a.id==id);if(x)x.b+=s[o];if(!y)m.acc.push(y={id,n:t.n,b:0});y.b-=s[o]}}for(const o in s)t.b-=s[o]}};
/* 자산을 지우면: 아직 정리 안 한 달에 그 자산으로 가던 항목은 지출로 두고, 남은 돈은 다른 통장으로 */
function dropAcc(x){const{id,off}=AC[x];AC.splice(x,1);if(off)for(const m of M)for(const a of m.acc||[])if(a.id==id)a.off=true;for(const m of M)for(const w of W)if(!m[w].done)for(const i of m[w].items)if(i.to==id){delete i.to;delete i.int}fixBox()}
/* 한 달은 월급날부터 다음 월급날 전날까지예요. 월급날이 25일이면 12월은 12월 25일 ~ 1월 24일 */
const begin=(y,m)=>new Date(y,m-1,Math.min(P.pay,new Date(y,m,0).getDate()));
const span=m=>{const f=d=>`${d.getMonth()+1}.${d.getDate()}`,e=begin(m.y,m.m+1);e.setDate(e.getDate()-1);return`${f(begin(m.y,m.m))} ~ ${f(e)}`};
/* 일회성 지출의 날짜는 '12.03'처럼 저장해요. 날짜 칸에는 그달에서 가까운 해를 붙여서 넣어요 */
const iso=(d,m)=>{const[a,b]=(d||'').split('.').map(Number);return a>0&&a<13&&b>0&&b<32?`${m.y+(a-m.m<-6)-(a-m.m>6)}-${String(a).padStart(2,'0')}-${String(b).padStart(2,'0')}`:''};
/* 날짜가 들어가는 달. 아직 없는 달이면 가장 가까운 달 */
const inM=d=>{const[y,m,x]=d.split('-').map(Number),t=y*12+m-(x<begin(y,m).getDate());return Math.max(0,M.findLastIndex(o=>o.y*12+o.m<=t))};
const sortX=()=>{for(const m of M)for(const i of m.ext.slice()){const t=i.d?M[inM(i.d)]:m;if(t!=m){m.ext.splice(m.ext.indexOf(i),1);t.ext.push(i)}}};
/* 새 달 열기: 월급날이 되면 새 달 정리가 나와요. 일회성 지출은 넘기지 않아요 */
const subIt=s=>({n:s.i||s.n,a:s.a,k:'same',d:'',sid:s.id,u:'s'+s.id});
const carry=(r,w,SB=SUBS,AL=AC)=>{const l=[];for(const i of r.items){if(i.k=='once'||i.nw)continue;
  if(i.sid){const s=SB.find(s=>s.id==i.sid&&s.w==w);if(s)l.push({...subIt(s),k:i.k});continue}
  const{hand,...x}=i;if(!AL.find(a=>a.id==i.to)?.n){delete x.to;delete x.int}l.push({...x,a:i.pct?Math.round(r.sal*i.pct/100):i.a,d:''})}
 /* 손으로 적은 구독은 이름이 같으면 구독 탭과 이어서, 두 번 들어가지 않게 해요 */
 const q=t=>t.replace(/\s|구독료?/g,'').toLowerCase();for(const s of SB)if(s.w==w&&!l.some(i=>i.sid==s.id)){const x=l.findIndex(i=>(i.k=='same'||i.a==s.a)&&!i.to&&!i.sid&&i.n.trim()&&(q(i.n)==q(s.n)||s.i&&q(i.n)==q(s.i)));x<0?l.push(subIt(s)):l[x]=subIt(s)}return{sal:r.sal,done:false,auto:true,items:l}};
/* 아직 손대지 않은 새 달(auto)은 지난달의 지금 내용으로 다시 채워요. 지난달을 늦게 정리해도 빠지지 않아요. 구독 줄은 번호를 그대로 둬요 */
function fillM(ms,x,w,SB,AL){const m=ms[x],r=m[w];if(!x||!r.auto||r.done)return;fillM(ms,x-1,w,SB,AL);const o=r.items;Object.assign(r,carry(ms[x-1][w],w,x==ms.length-1?SB:(m.subs||[]).map(s=>({i:SB.find(y=>y.id==s.id)?.i,...s})),AL));for(const i of r.items)if(i.sid)i.u=o.find(j=>j.sid==i.sid)?.u||i.u}
const refill=()=>{ids();M.forEach((_,x)=>W.forEach(w=>fillM(M,x,w,SUBS,AC)))};
/* 지난달의 구독 기록 */
const past=(p,SB=SUBS)=>W.flatMap(w=>p[w].done&&!p[w].hold?p[w].items.filter(i=>i.sid).map(i=>({id:i.sid,n:(SB.find(s=>s.id==i.sid)||i).n,a:i.a,w})):SB.filter(s=>s.w==w).map(({id,n,a,w})=>({id,n,a,w})));
function roll(now=new Date){let n=0;for(;n<60;n++){const p=M.at(-1),t=p.y*12+p.m;if(now<begin(p.y,p.m+1))break;if(!n){ids();tidy()}
  p.subs=past(p);p.box={...BOX};p.acc=snap(AC);M.push({y:Math.floor(t/12),m:t%12+1,j:carry(p.j,'j'),e:carry(p.e,'e'),ext:[]})}L=M.length-1;sortX();return n}
/* 그달의 구독 */
const subsOf=i=>i==L?SUBS:M[i].subs||[];
/* 쓴 곳 나누기: 이름만 보고 자동으로 */
const CAT=[['가족','gift',/엄마|아빠|가족|부모|생신|칠순|환갑|돌잔치|축의|부의|경조|결혼|장례|조의|명절/],['보험','shield',/보험/],['구독','play',/구독|월회비|멤버십|스포츠|챗지피티|넷플릭스|아이클라우드|유튜브|티빙|디즈니/],['집','home',/대출|이자|관리비|월세/],['생활비','basket',/생활비/],['공과금·통신','bolt',/가스|수도|전기|난방|통신|인터넷/],['헌금·기부','heart',/헌금|십일조|기부|후원/],['용돈','wallet',/용돈/],['장보기·간식','bag',/장$|배달|편의점|스타벅스|커피|아이스크림|마트/],['교통·차','car',/교통|주차|주유|택시|자동차|세차/],['병원·약','cross',/메디|병원|의원|약국|치과/],['꾸밈','spark',/꾸밈|미용/]];
const cat=i=>i.sid?CAT[2]:i.to?CAT[3]:CAT.find(c=>c[2].test(i.n))||['그 밖에','dots'];
/* 공과금으로 볼 항목: 항목에서 고른 것(bl)이 먼저, 그다음 '항목 고르기'에서 켜고 끈 이름, 없으면 이름을 보고 정해요 */
const isBill=i=>!i.to&&!i.sid&&!!(i.bl??BILL[i.n]??/가스|수도|전기|난방|통신|인터넷/.test(i.n));
const named=n=>M.flatMap(m=>W.flatMap(w=>m[w].items.filter(i=>i.n==n)));
const billsOf=m=>done(m).flatMap(w=>m[w].items.filter(i=>i.a&&isBill(i)).map(i=>({...i,w})));
const acK=n=>(([['home',/전세|보증금|집$/],['apt',/청약|아파트/],['chart',/주식|펀드|투자|코인|연금/],['plane',/여행/],['coin',/파킹|예금|적금|비상/],['card',/통장|카드/]].find(x=>x[1].test(n)))||[])[0],acIc=n=>acK(n)||'coin';

/* ── 그림 조각 ── */
const G={
 flame:'<path fill-rule="evenodd" d="M12.600 2.300c.4 3.200 5.900 5.700 5.900 11.200A6.500 6.500 0 0 1 12 20.900a6.500 6.500 0 0 1-6.500-6.800c0-2.700 1.500-4.500 2.700-6.100.4-.5 1.200-.4 1.400.2l.6 1.500c1.200-1.700 1.800-4.200 1.500-7 0-.6.700-.9.900-.4zM12 12.500c-1.400 1.500-2.300 2.500-2.300 4a2.300 2.300 0 0 0 4.600 0c0-1.500-.9-2.500-2.300-4z"/>',
 drop:'<path d="M11.300 2.800a.9.9 0 0 1 1.400 0c2.300 2.900 6.300 7.700 6.300 11.200a7 7 0 0 1-14 0c0-3.500 4-8.300 6.300-11.200z"/>',
 phone:'<path fill-rule="evenodd" d="M8.500 2h7A2.500 2.500 0 0 1 18 4.500v15a2.500 2.500 0 0 1-2.500 2.500h-7A2.500 2.500 0 0 1 6 19.500v-15A2.500 2.500 0 0 1 8.500 2zm2 16a1 1 0 0 0 0 2h3a1 1 0 0 0 0-2z"/>',
 home:'<path d="M11.2 3.3a1.3 1.3 0 0 1 1.6 0l7.4 5.9c.5.4.8 1 .8 1.7V19a2 2 0 0 1-2 2h-4v-5.2c0-.7-.5-1.3-1.2-1.3h-3.6c-.7 0-1.2.6-1.2 1.3V21H5a2 2 0 0 1-2-2v-8.1c0-.7.3-1.3.8-1.7z"/>',
 coin:'<circle cx="12" cy="12" r="9.2"/><path d="M7.6 9l2.2 6.4L12 9.8l2.2 5.6L16.4 9M6.6 12.2h10.8" fill="none" stroke="var(--card)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
 apt:'<path fill-rule="evenodd" d="M6.5 3h7A1.5 1.5 0 0 1 15 4.5V9h3.5A1.5 1.5 0 0 1 20 10.5V21H4.9V4.6A1.6 1.6 0 0 1 6.5 3zM8 6.5v2h1.6v-2zm2.9 0v2h1.6v-2zM8 10.5v2h1.6v-2zm2.9 0v2h1.6v-2zM8 14.5v2h1.6v-2zm2.9 0v2h1.6v-2zM16 12.5v2h1.6v-2zm0 4v2h1.6v-2z"/>',
 chart:'<rect x="3.5" y="13" width="4.4" height="7.5" rx="1.5" opacity=".6"/><rect x="9.8" y="8.5" width="4.4" height="12" rx="1.5" opacity=".8"/><rect x="16.1" y="3.5" width="4.4" height="17" rx="1.5"/>',
 plane:'<path transform="rotate(45 12 12)" d="M12 1.8c1 0 1.7 1 1.7 2.3v4.7l7.6 4.6c.4.3.7.7.7 1.2v1.1l-8.3-2.5v4.6l2.3 1.7v1.5L12 19.9 8 21v-1.5l2.3-1.7v-4.6L2 15.7v-1.1c0-.5.3-.9.7-1.2l7.6-4.6V4.1c0-1.3.7-2.3 1.7-2.3z"/>',
 card:'<path fill-rule="evenodd" d="M5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4zM3 8v2.8h18V8zm3.5 6.5v1.8h5v-1.8z"/>',
 wallet:'<path fill-rule="evenodd" d="M5.5 4H17a2 2 0 0 1 2 2v1.2A2.5 2.5 0 0 1 21 9.7V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18V6.5A2.5 2.5 0 0 1 5.5 4zm0 1.9a.7.7 0 0 0 0 1.3H17V5.9zM16.5 12.3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z"/>',
 cal:'<path fill-rule="evenodd" d="M7.5 2.5c.6 0 1 .4 1 1V4h7v-.5a1 1 0 1 1 2 0V4h.5A2.5 2.5 0 0 1 20.5 6.5v12A2.5 2.5 0 0 1 18 21H6a2.5 2.5 0 0 1-2.5-2.5v-12A2.5 2.5 0 0 1 6 4h.5v-.5c0-.6.4-1 1-1zM7.5 10v2h9v-2zm0 4.5v2h6v-2z"/>',
 play:'<path fill-rule="evenodd" d="M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm4 4.9v6.2c0 .5.6.9 1.1.6l4.9-3.1c.4-.3.4-.9 0-1.2l-4.9-3.1c-.5-.3-1.1 0-1.1.6z"/>',
 basket:'<path d="M8.2 3.6a1 1 0 0 1 1.8.9L8.3 8h7.4L14 4.5a1 1 0 0 1 1.8-.9L18 8h2.2a1.3 1.3 0 0 1 1.3 1.6l-2 8.9a2.5 2.5 0 0 1-2.5 2H7a2.5 2.5 0 0 1-2.5-2l-2-8.9A1.3 1.3 0 0 1 3.8 8H6z"/>',
 bolt:'<path d="M13.6 2.5L4.8 13.2a.9.9 0 0 0 .7 1.5h5l-1.3 6.6c-.2.9.9 1.4 1.5.7l8.6-10.7a.9.9 0 0 0-.7-1.5h-4.9L15 3.2c.2-.9-.9-1.4-1.4-.7z"/>',
 shield:'<path d="M12 2.6l7.3 2.7a1 1 0 0 1 .7 1v5.2c0 4.7-3.2 8.1-8 9.9-4.8-1.8-8-5.2-8-9.9V6.3a1 1 0 0 1 .7-1z"/>',
 heart:'<path d="M12 20.5S3.5 15.6 3.5 9.5A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.5 2.8c0 6.1-8.5 11-8.5 11z"/>',
 gift:'<path d="M4 8.3h16a1 1 0 0 1 1 1V12H3V9.3a1 1 0 0 1 1-1zM4.5 13.5h6.7V21H6.5a2 2 0 0 1-2-2zM12.8 13.5h6.7V19a2 2 0 0 1-2 2h-4.7z"/><path d="M12 7.6C9 7.6 6.8 6.8 6.8 4.9 6.8 2.9 10 2.3 12 7.6c2-5.3 5.2-4.7 5.2-2.7 0 1.9-2.2 2.7-5.2 2.7z"/>',
 bag:'<path fill-rule="evenodd" d="M8 7V6a4 4 0 0 1 8 0v1h2.2a1.5 1.5 0 0 1 1.5 1.4l.8 10A2.4 2.4 0 0 1 18.1 21H5.9a2.4 2.4 0 0 1-2.4-2.6l.8-10A1.5 1.5 0 0 1 5.8 7zm1.8 0h4.4V6a2.2 2.2 0 0 0-4.4 0z"/>',
 car:'<path fill-rule="evenodd" d="M6.9 5h10.2a2 2 0 0 1 1.9 1.3l1.5 4.2a2.5 2.5 0 0 1 1 2V18a1.2 1.2 0 0 1-1.2 1.2h-1.1A1.2 1.2 0 0 1 18 18v-.8H6v.8a1.2 1.2 0 0 1-1.2 1.2H3.7A1.2 1.2 0 0 1 2.5 18v-5.5a2.5 2.5 0 0 1 1-2L5 6.3A2 2 0 0 1 6.9 5zm-.2 2.2L5.6 10h12.8l-1.1-2.8zM6.5 12.3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm11 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/>',
 cross:'<path d="M9.8 3.5h4.4a1 1 0 0 1 1 1v4.3h4.3a1 1 0 0 1 1 1v4.4a1 1 0 0 1-1 1h-4.3v4.3a1 1 0 0 1-1 1H9.8a1 1 0 0 1-1-1v-4.3H4.5a1 1 0 0 1-1-1V9.8a1 1 0 0 1 1-1h4.3V4.5a1 1 0 0 1 1-1z"/>',
 spark:'<path d="M12 2.5c.9 5.7 3.5 8.5 9.2 9.5-5.7 1-8.3 3.8-9.2 9.5-.9-5.7-3.5-8.5-9.2-9.5 5.7-1 8.3-3.8 9.2-9.5z"/>',
 cloud:'<path d="M7.2 19.2a5 5 0 0 1-.7-9.95 6.1 6.1 0 0 1 11.7.5 4.8 4.8 0 0 1-.9 9.45z"/>',
 move:'<path d="M4 8.5h14M14.500 5l3.500 3.500-3.500 3.500M20 15.500H6M9.500 12L6 15.500 9.500 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
 dots:'<circle cx="5.5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="18.5" cy="12" r="2.2"/>'};
const svg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${G[k]}</svg>`;
const line=(p,c,w=24,s=2)=>`<svg class="${c}" viewBox="0 0 ${w} 24" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const CV=line('M3 6l6 6-6 6','cv',12),CK=line('M5 12.5l4.5 4.5L19 7.5','ckm',24,2.600),PLUS=line('M12 5v14M5 12h14','pl',24,2.600);
const tile=k=>`<span class="ic">${svg(k)}</span>`;
const GR=line('M5 8h14M5 12h14M5 16h14','gp',24,2),X=line('M7 7l10 10M17 7L7 17','xx',24,2.2),MAN=line('M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500','ey',24,1.9);
/* 금액 숨김이 켜져 있으면 자산 탭에서만 점으로 보여요 */
const hid=()=>P.hide&&S.view=='home',wo=n=>hid()?'•••••':won(n)+'원',wm=n=>hid()?'••':man(n);
const SUBI=[['cloud',/클라우드|드라이브/],['spark',/챗|클로드|제미나이|지피티/],['play',/스포츠|넷플릭스|유튜브|티빙|디즈니|웨이브|왓챠/],['bag',/쿠팡|월회비|멤버십/],['dots',/묶음/]];
const mark=n=>{const m=SUBI.find(x=>x[1].test(n));return m?tile(m[0]):`<span class="ic p" aria-hidden="true">${esc([...n][0]||'')}</span>`};
const BI=[['flame',/가스|난방/],['drop',/수도/],['bolt',/전기/],['phone',/통신|인터넷/],['home',/관리비|월세/]],bIc=n=>(BI.find(x=>x[1].test(n))||['bolt'])[0];
const inp=(r,v,label)=>{v=won(v);return`<span class="n" data-v="${v}"><input data-r="${r}" inputmode="numeric" autocomplete="off" value="${v}" aria-label="${esc(label)}"></span>`};
const seg=(o,on,k)=>`<span class="seg" role="group">${o.map(([v,t,ok])=>`<button data-${k}="${v}" aria-pressed="${v==on}">${esc(t)}${ok?CK+'<span class="sr">정리함</span>':''}</button>`).join('')}</span>`;
const face=w=>`<span class="ic p" aria-hidden="true">${esc([...N[w]][0]||'')}</span>`;
/* 달 넘기기와 달마다의 막대. 기록 · 공과금 · 구독이 같이 써요 */
const mnav=()=>{const m=M[S.mi];return`<div class="mnav"><button data-step="-1" aria-label="이전 달"${S.mi?'':' disabled'}>${line('M9 6l-6 6 6 6','',12,2.3)}</button><b>${m.y}년 ${m.m}월<small>${span(m)}</small></b><button data-step="1" aria-label="다음 달"${S.mi<L?'':' disabled'}>${line('M3 6l6 6-6 6','',12,2.3)}</button></div>`};
const strip=(f,lab)=>{const v=M.map((m,i)=>f(m,i)),hi=Math.max(1,...v.map(x=>Math.abs(x??0)));
 return`<div class="mon">${M.map((x,i)=>`<button data-mi="${i}" aria-pressed="${i==S.mi}" aria-label="${x.y}년 ${x.m}월 ${v[i]==null?'정리 전':lab+' '+wo(v[i])}"><span class="${v[i]==null?'no':''}">${v[i]==null?'':`<i class="${v[i]<0?'m':'k'}" style="--h:${hid()?.6:(Math.abs(v[i])/hi).toFixed(3)}"></i>`}</span>${i&&x.m==1?String(x.y).slice(2)+'년 ':''}${x.m}월</button>`).join('')}${Array.from({length:Math.max(0,6-M.length)},(_,i)=>`<div aria-hidden="true"><span class="no"></span>${next(M[L],i+1)}월</div>`).join('')}</div>`};
/* 목록 순서: 사용자가 정한 순서가 먼저, 없으면 금액이 큰 순서 */
const ordered=(k,l,f)=>{const p=x=>{const i=ORD[k].indexOf(f(x));return i<0?1e9:i};return l.sort((a,b)=>p(a)-p(b)||b.a-a.a)},mvb=k=>`<button class="tx" data-sheet="o:${k}">순서 바꾸기</button>`;
/* 추가 입출금 카드. 이체는 합계에 넣지 않고, 두 사람 사이의 이체는 두 사람 모두에게 보여요 */
const xAmt=i=>`${hid()||i.to?'':i.in?'+':'−'}${wo(i.a)}`,md=d=>d?`${+d.slice(5,7)}.${+d.slice(8)}`:'';
const xCard=(mi,ws)=>{const l=M[mi].ext.filter(i=>ws.includes(i.w)||i.to&&[i.ac,i.to].some(a=>ws.includes(own(a)))).reverse().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),two=[true,false].map(k=>l.filter(i=>!i.to&&!!i.in==k)),f=(t,l,k)=>l.length?`<span>${t} <b${k?' class="up"':''}>${xAmt({in:k,a:sum(l,i=>i.a)})}</b></span>`:'';
 return`<section class="card"><h2>추가 입출금<button class="tx" data-sheet="ext:new">적기</button></h2>${l.length?`${l.length>1&&l.some(i=>!i.to)?`<p class="why xs">${f('입금',two[0],true)}${f('출금',two[1],false)}</p>`:''}${l.map(i=>`<button class="li" data-sheet="ext:${i.id}">${tile(i.to?'move':cat(i)[1])}<span><b${i.in?' class="up"':''}>${xAmt(i)}</b><small>${esc((i.to?[`${acn(i.ac)||'지운 자산'} → ${acn(i.to)||'지운 자산'}`,md(i.d)]:[i.n,md(i.d),i.wait?'정리하면 더해져요':acn(i.ac)]).filter(Boolean).join(' · '))}</small></span>${CV}</button>`).join('')}`:'<p class="why">경조사비나 받은 용돈처럼 월급과 따로 오간 돈을 적어요</p>'}</section>`};
const goPay=(w,i,t)=>`<button class="go" data-pay="${w}" data-m="${i}">${t}</button>`;

/* ── 화면 ── */
const rec=()=>M[S.pm][S.who];
/* 차례로 물어보기: 지난달에 적은 게 있고 아직 정리 전이면, 묶음마다 지난달 내역을 보여주고 바뀐 게 있는지 물어요. S.q가 비면 마지막에 모아 보는 화면이에요 */
/* 이름만 적다 만 줄은 빼고 세요. 지난달 용돈 잔액과 월급을 먼저 묻고, 지출 묶음을 차례로 물어요 */
const QK=['bal','sal',...Object.keys(K)];
const real=i=>!i.nw||i.a,prev=()=>S.pm?M[S.pm-1][S.who]:null,steps=()=>{const p=prev(),r=rec(),has=(o,k)=>o.items.some(i=>i.k==k&&real(i));return!p||r.done||!p.items.some(real)?[]:QK.filter(k=>k!='half'||S.q==k||has(p,k)||has(r,k))},at=()=>S.q&&steps().length?S.q:'';
const hop=n=>{const a=QK,q=at(),x=q?a.indexOf(q):a.length,l=steps();return(n>0?l.filter(k=>a.indexOf(k)>x)[0]:l.filter(k=>a.indexOf(k)<x).at(-1))||''},qk=()=>S.who+M[S.pm].y+'-'+M[S.pm].m,turn=q=>{/* 두 번 눌려도 다음 질문까지 넘어가지 않게 */S.tp=performance.now()+600;S.at[qk()]=[S.q=q,JSON.stringify(prev())];go('pay')};
/* 나갔다 오면 묻던 데서 이어요. 그 사이 지난달이 바뀌었으면 처음부터 */
const ready=()=>{refill();S.op=[];S.bal='';const a=S.at[qk()];S.q='';S.q=a&&a[1]==JSON.stringify(prev())?a[0]:steps()[0]??''},opn=()=>PC.on?Object.keys(K):steps().length?S.op:P.open;
/* 지난달의 같은 항목과, 금액이 달라졌을 때 보여줄 글자 */
const was=i=>{const l=prev().items;return l.find(o=>i.u&&o.u==i.u||i.sid&&o.sid==i.sid)||l.find(o=>o.k==i.k&&o.n.trim()==i.n.trim())},old=i=>{const o=i.k!='once'&&steps().length&&was(i);return o===false||!steps().length||i.k=='once'?'':!o?i.nw?'':'새로 추가':o.a!=i.a?`${M[S.pm-1].m}월 ${won(o.a)}원`:''};
const keep=k=>{const l=rec().items.filter(i=>i.k==k);return l.length==prev().items.filter(i=>i.k==k&&real(i)).length&&l.every(i=>{const o=was(i);return o&&o.a==i.a&&o.to==i.to&&o.int==i.int&&!o.sid==!i.sid&&isBill(o)==isBill(i)&&o.n==i.n})};
/* 지난달 일회성 지출 가운데 이번 달에 아직 넣지 않은 것 */
const ones=()=>{const l=rec().items.filter(i=>i.k=='once'),n=l.filter(i=>!prev().items.some(o=>o.u==i.u)).map(i=>i.n.trim());return prev().items.map((i,x)=>({...i,x})).filter(i=>{if(i.k!='once'||i.sid||!i.a||l.some(o=>o.u==i.u))return false;const x=n.indexOf(i.n.trim());if(x>=0)n.splice(x,1);return x<0})};
/* 적금 통장에 실제로 쌓인 돈과, 이대로 넣었을 때의 앞날 */
function grow(){const f=M.findLastIndex(m=>done(m).length==2);if(f<0)return'';const m=M[f],reg=r=>r.items.filter(i=>i.to&&i.int==null&&i.k!='once'&&acIc(acn(i.to)||'')!='home'),ids=[...new Set(W.flatMap(w=>reg(m[w]).map(i=>i.to)))],per=sum(W,w=>sum(reg(m[w]),i=>i.a)),bal=i=>sum(acsAt(i).filter(a=>ids.includes(a.id)),a=>a.v),now=bal(L),/* 한 사람만 정리한 달의 적금은 앞날 계산에서 한 번만 세요 */pre=sum(M.slice(f+1),x=>sum(done(x),w=>sum(reg(x[w]).filter(i=>ids.includes(i.to)),i=>i.a)));if(now<=0)return'';
 const c=[];for(let i=Math.max(0,f-2);i<=f;i++)c.push({m:M[i].m,v:Math.max(0,bal(i)),on:i==f});const z=c.length;for(let i=1;c.length<6;i++)c.push({m:next(m,i),v:Math.max(0,now-pre+per*i),f:1});const end=c[5],hi=Math.max(1,...c.map(x=>x.v));
 return`<section class="card"><h2 class="tight">적금이 ${wm(now)}만원 쌓였어요</h2><p class="why">${per?`매달 ${wm(per)}만원씩 넣으면 ${end.m}월엔 ${wm(end.v)}만원이에요`:'이번 달엔 넣은 돈이 없어요'}</p><div class="bars" role="img" aria-label="${m.m}월 ${wm(c[z-1].v)}만원, ${end.m}월 예상 ${wm(end.v)}만원">${c.map(x=>`<span class="${x.on?'on':x.f?'f':''}"><i style="--h:${(x.v/hi).toFixed(3)}"></i>${x.m}월</span>`).join('')}</div></section>`}
/* 함께 쓰는 폰에서, 이 폰을 쓰는 사람이 이달 정리를 아직 안 했을 때만 물어봐요. '이미 했어요'를 누른 달에는 다시 묻지 않아요 */
const ymL=()=>P.me+M[L].y+'-'+M[L].m,asks=()=>CL.on&&!P.demo&&!S.lost&&!M[L][P.me].done&&P.said!=ymL()&&(!Q.has('frame')||Q.has('ask'));
/* 묶음 하나를 물어보는 화면 */
const qs=q=>{const w=S.who,r=rec(),m=M[S.pm].m,b=M[S.pm-1].m,l=steps(),x=l.indexOf(q),n=w==P.me?'':esc(N[w])+' ',had=prev().items.some(i=>i.k==q&&real(i)),o=q=='once'?ones():[];
 return`<div class="pay qs"><div class="top"><button class="back" data-back aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.3)}</button><span class="qn" role="img" aria-label="질문 ${l.length}개 중 ${x+1}번째">${l.map((_,i)=>`<i${i<=x?' class="on"':''}></i>`).join('')}</span><button class="tx" data-quit>나중에</button></div>
 <h1 class="say">${q=='bal'?`${n}${b}월 용돈 잔액이 있나요?`:q=='sal'?`${n}${m}월 월급은 얼마인가요?`:q!='once'&&r.items.some(i=>i.k==q)?`${n}${had?b:m}월 ${K[q]}이에요<br>여기서 바뀐 항목이 있나요?`:`${n}${m}월에는<br>${K[q]}이 있나요?`}</h1>
 ${q=='bal'||q=='sal'?`<div class="qin">${q=='bal'?inp('b',r.bal||0,`${b}월 용돈 잔액`):inp('s',r.sal,`${m}월 월급`)}<button class="go" data-next></button></div>`:grp(q,r,1)}${o.length?`<section class="card grp"><h2>${b}월 일회성 지출<b>${won(sum(o,i=>i.a))}원</b></h2>${o.map(i=>`<div class="row"><span>${esc(i.n)}${i.d?`<small>${esc(i.d)}</small>`:''}</span><b>${won(i.a)}원</b><button class="pill" data-bring="${i.x}" aria-label="${esc(i.n)} ${m}월에 넣기"><i>넣기</i></button></div>`).join('')}</section>`:''}</div>${q=='bal'||q=='sal'?'':'\n <div class="foot"><button class="go" data-next></button></div>'}`};
const UI={
/* 처음 들어오는 화면 (share.js) */
start:()=>CL.page(),
/* 앱이 먼저 물어보는 화면 */
ask:()=>{const m=M[L].m,pay=`<button class="go" data-ask="pay">${m}월 월급 정리</button>`;return`<div class="page ask"><div>${tile('cal')}`+(S.sure==ymL()?`<h1>앱에는 아직<br>${m}월 정리가 없어요</h1><p>${m}월에는 그만 물어볼까요?</p></div><button class="back" data-ask="back" aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.3)}</button>${pay}<button class="go soft" data-ask="stop">네, 그만 물어보세요</button><i class="wide"></i>`/* 두 번 눌려도 '그만'이 눌리지 않게 아래 칸은 비워 둬요 */:`<h1>월급 정리는 하셨나요?</h1></div>${pay}<button class="go soft" data-ask="later">나중에 할게요</button><button class="wide" data-ask="said">이미 했어요</button>`)+'</div>'},
home(){const at=S.mi,now=at==L,m=M[at],me=P.me,ot=me=='j'?'e':'j',mine=m[me].done,both=mine&&m[ot].done,got=sum(done(m),w=>calc(m[w]).kept),all=totalAt(at),df=at?all-totalAt(at-1):null;
 const say=!now?df==null?'':Math.abs(df)<1e4?'지난달과 비슷해요':`지난달보다 <b>${wm(df)}만원</b> ${df>0?'늘었어요':'줄었어요'}`:both?`이번 달 ${W.some(w=>m[w].bal)?'':'월급에서 '}<b>${wo(Math.abs(got))}</b> ${got<0?'줄었어요':'모았어요'}`:mine?`${esc(N[ot])} 월급이 아직 빠져 있어요`:m[ot].done?`${esc(N[me])} 월급이 아직 빠져 있어요`:`${m.m}월 월급을 정리할 차례예요`;
 const late=!now?[]:M.flatMap((x,i)=>i<L?W.filter(w=>!x[w].done).map(w=>[i,w]):[]).slice(-3);
 return`<div class="page"><div class="top"><span class="logo">둘이가계부</span><span class="tools"><button class="hd" data-hide role="switch" aria-checked="${!P.hide}" aria-label="금액 표시"><span>금액</span><i>${P.hide?'숨김':'표시'}</i></button><button data-set aria-label="프로필과 설정">${MAN}</button></span></div>
 <section class="card hero">${mnav()}<p>${now?'우리':m.m+'월'} 총자산</p><h1${now?` aria-label="${wo(all)}" data-tot`:''}>${now?'':wo(all)}</h1>${say?`<p>${say}</p>`:''}${L?strip((x,i)=>totalAt(i),'총자산'):''}${!now||mine?'':goPay(me,L,`${m.m}월 월급 정리하기`)}</section>
 ${now?CL.notice():''}${now&&P.demo?`<section class="card"><h2>지금은 예시 화면이에요<button class="tx" data-demo>닫기</button></h2><p class="why">백업해 둔 내용을 불러오면 우리 집 숫자로 바뀌고, 이 ${PC.dev}에 계속 저장돼요</p><button class="wide ac" data-sheet="im">내 데이터 불러오기</button></section>`:''}
 ${late.map(([i,w])=>`<button class="card fold" data-pay="${w}" data-m="${i}">${esc(N[w])} ${M[i].m}월 정리가 남아 있어요${CV}</button>`).join('')}
 <section class="card"><h2>${m.m}월에 모은 돈${now&&both?`<small>다음 정리 ${next(m)}월 ${begin(m.y,m.m+1).getDate()}일</small>`:''}</h2>${W.map(w=>{const c=calc(m[w]);return`<div class="li">${face(w)}<span>${m[w].done?`<b>${wo(c.kept)}</b>`:'<b>정리 전</b>'}<small>${esc(N[w])}</small></span>${m[w].done||w!=me||!now?`<button class="pill" data-pay="${w}" data-m="${at}" aria-label="${esc(N[w])} ${m.m}월 ${m[w].done?'내역 보고 고치기':'정리하기'}"><i>${m[w].done?'내역':'정리'}</i></button>`:''}</div>`}).join('')}</section>
 <section class="card" data-col="1"><h2>자산 목록${now?'<button class="tx" data-sheet="ac">편집</button>':''}</h2>${acsAt(at).map(a=>{const h=`${tile(acIc(a.n))}<span><b>${wo(a.v)}</b><small>${esc(a.n)}${a.off?' · 숨김':''}</small></span>${a.d?`<em class="${a.d<0?'dn':''}">${a.d>0&&!P.hide?'+':''}${wo(a.d)}</em>`:''}`;return now?`<div class="la${a.off?' off':''}"><button class="li" data-sheet="ac">${h}</button><button class="ox" data-off="${a.id}" role="switch" aria-checked="${!a.off}" aria-label="${esc(a.n)} 총자산에 포함"><i></i></button></div>`:`<div class="li${a.off?' off':''}">${h}</div>`}).join('')||`<p class="why">${now?'아직 자산이 없어요. 편집을 눌러 추가해 주세요':'이때는 자산이 없었어요'}</p>`}</section>
 ${now?grow():''}</div>`},

pay(){const w=S.who,r=rec(),m=M[S.pm],ks=Object.keys(K),all=opn().length==ks.length;if(at())return qs(at());
 return`<div class="pay"><div class="top"><button class="back" data-back aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.3)}</button>${seg(W.map(x=>[x,N[x],m[x].done]),w,'who')}</div>
 <h1 class="say">${S.pm<L?m.m+'월 ':''}${w!=P.me?esc(N[w])+' ':''}월급 ${inp('s',r.sal,N[w]+' 월급')}${r.bal||S.bal==qk()?`과<br>용돈 잔액 ${inp('b',r.bal||0,`${next(m,11)}월 용돈 잔액`)}`:''}에서<br><b id="kp"></b> <span id="vb"></span></h1>
 <div class="opt"><button class="tx" data-sheet="memo">메모 붙여넣기</button>${r.bal||S.bal==qk()?'':'<button class="tx" data-bal>용돈 잔액 넣기</button>'}<button class="tx" data-fold="all">${all?'모두 접기':'모두 펼치기'}</button></div>
 ${ks.map(k=>grp(k,r)).join('')}<section class="card grp kept" id="ks"></section></div>
 <div class="foot"><button class="go" data-finish>${r.done?'고친 대로 저장하기':w==P.me?'이대로 정리하기':esc(N[w])+' 월급 정리하기'}</button></div>`},

log(){const m=M[S.mi],ws=S.seg=='all'?W:[S.seg],on=done(m,ws),off=ws.filter(w=>!m[w].done),T=(x,k)=>sum(done(x,ws),w=>calc(x[w])[k]);
 const head=`<div class="top"><span class="ttl">기록</span>${seg([['all','둘이'],...W.map(w=>[w,N[w]])],S.seg,'seg')}</div>`,bars=strip(x=>done(x,ws).length?T(x,'kept'):null,'모은 돈');
 if(!on.length)return`<div class="page">${head}<section class="card hero">${mnav()}<p>모은 돈</p><h1>정리 전이에요</h1>${bars}${off.map(w=>goPay(w,S.mi,`${esc(N[w])} ${m.m}월 월급 정리하기`)).join('')}</section>${xCard(S.mi,ws)}</div>`;
 const kp=T(m,'kept'),sp=T(m,'spent'),earn=T(m,'sal'),left=T(m,'bal'),pv=M[S.mi-1],df=pv&&done(pv,ws).length==on.length?kp-T(pv,'kept'):null,all=on.flatMap(w=>m[w].items.map(i=>({...i,a:spOf(i)})).filter(i=>i.a));
 const by=ordered('log',Object.values(all.reduce((o,i)=>{const c=cat(i);(o[c[0]]??={c,a:0}).a+=i.a;return o},{})),x=>x.c[0]),cut=S.more||by.length<7?by:by.slice(0,5);
 return`<div class="page">${head}
 <section class="card hero">${mnav()}<p>${kp<0?`${left?'들어온 돈':'월급'}보다 더 쓴 돈`:'모은 돈'}</p><h1${kp<0?' class="neg"':''}>${wo(Math.abs(kp))}</h1><p>${off.length?`${esc(N[off[0]])} 월급은 아직 빠져 있어요`:df!=null&&Math.abs(df)>=1e4?`지난달보다 ${wm(df)}만원 ${df>0?'더':'덜'} 모았어요`:df!=null?'지난달과 비슷하게 모았어요':kp<0?'다음 달엔 조금만 아껴봐요':earn+left?`${left?'들어온 돈':'월급'}의 ${Math.round(kp/(earn+left)*100)}%를 모았어요`:''}</p>${bars}
 <div class="more"><button data-sheet="in">월급<b>${wo(earn)}</b>${CV}</button>${left?`<button data-sheet="in">${next(m,11)}월 용돈 잔액<b>${wo(left)}</b>${CV}</button>`:''}<button data-sheet="c:">쓴 돈<b>${wo(sp)}</b>${CV}</button></div></section>
 ${xCard(S.mi,ws)}
 <section class="card" data-col="1"><h2>쓴 곳${by.length>1?mvb('log'):''}</h2>${cut.map(({c,a})=>`<button class="li" data-sheet="c:${c[0]}">${tile(c[1])}<span><b>${wo(a)}</b><small>${c[0]}</small></span><em class="dn">${Math.round(a/sp*100)||'1 미만'}%</em></button>`).join('')||'<p class="why">쓴 돈이 없어요</p>'}${cut.length<by.length?`<button class="wide" data-more>${by.length-cut.length}개 더 보기</button>`:''}</section></div>`},

/* 공과금: 월급 정리에 적은 금액이 저절로 넘어와요 */
bill(){const m=M[S.mi],l=billsOf(m),t=sum(l,i=>i.a),off=W.filter(w=>!m[w].done),pv=M[S.mi-1],pl=pv?billsOf(pv):[],same=pv&&W.every(w=>pv[w].done==m[w].done),df=pl.length&&same?t-sum(pl,i=>i.a):null,g={};
 for(const i of l)(g[i.n]??={n:i.n,a:0,w:new Set}).a+=i.a,g[i.n].w.add(i.w);
 const bars=strip(x=>done(x).length?sum(billsOf(x),i=>i.a):null,'공과금');
 return`<div class="page"><div class="top"><span class="ttl">공과금</span><button class="tx pick" data-sheet="bi">항목 고르기</button></div>
 <section class="card hero">${mnav()}<p>이달의 공과금</p><h1>${off.length==2?'정리 전이에요':wo(t)}</h1>${off.length||df!=null?`<p>${off.length==2?'월급을 정리하면 저절로 채워져요':off.length?`${esc(N[off[0]])} 월급은 아직 빠져 있어요`:Math.abs(df)<1000?'지난달과 비슷해요':`지난달보다 ${wo(Math.abs(df))} ${df>0?'더':'덜'} 나왔어요`}</p>`:''}${bars}${off.length==2?goPay(P.me,S.mi,`${m.m}월 월급 정리하기`):''}</section>
 ${off.length==2?'':`<section class="card"><h2>항목별${Object.keys(g).length>1?mvb('bill'):''}</h2>${ordered('bill',Object.values(g),x=>x.n).map(x=>{const p=same?sum(pl.filter(i=>i.n==x.n),i=>i.a):0,d=p?x.a-p:0;return`<button class="li" data-sheet="b:${esc(x.n)}">${tile(bIc(x.n))}<span><b>${wo(x.a)}</b><small>${esc(x.n)}${x.w.size>1?' · 둘이 합쳐서':''}</small></span>${d?`<em class="dn">${d>0?'+':''}${won(d)}원</em>`:CV}</button>`}).join('')||'<p class="why">이달에 적은 공과금이 없어요</p>'}</section>`}</div>`},

subs(){const now=S.mi==L,l=ordered('subs',subsOf(S.mi).map((s,x)=>({...s,x:now?x:SUBS.findIndex(y=>y.id==s.id)})),s=>s.id),t=sum(l,s=>s.a);
 return`<div class="page"><div class="top"><span class="ttl">구독</span></div>
 <section class="card hero">${mnav()}<p>이달의 구독료</p><h1>${wo(t)}</h1><p>1년이면 <b>${wo(t*12)}</b>이에요</p>${strip((m,i)=>sum(subsOf(i),s=>s.a),'구독료')}</section>
 <section class="card"><h2>구독 ${l.length}개${l.length>1&&SUBS.length>1?mvb('subs'):''}</h2>${l.map(s=>{const h=`${mark(s.n)}<span><b>${wo(s.a)}</b><small>${esc(s.n)}</small></span>`;return s.x<0?`<div class="li">${h}</div>`:`<button class="li" data-sheet="s:${s.x}">${h}${CV}</button>`}).join('')}${now?`<button class="wide ac" data-sheet="se:new">${PLUS}구독 추가</button>`:''}</section>
 <p class="cap">${now?'여기서 고치면 다음 월급 정리에 채워져요':'지난달 구독료는 그때 금액 그대로 남겨 둬요'}</p></div>`},

set(){const b=P.bk?new Date(P.bk):0;return`<div class="page"><div class="top st"><button class="back" data-back aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.3)}</button><span class="ttl">설정</span></div>
 <section class="card" data-col="1"><h2>프로필</h2>${W.map(w=>`<label class="li">${face(w)}<span class="pf"><small>${w=='j'?'첫 번째 사람':'두 번째 사람'}</small><input data-name="${w}" value="${esc(N[w])}" maxlength="8" autocomplete="off" aria-label="${w=='j'?'첫':'두'} 번째 사람 이름" enterkeyhint="done"></span></label>`).join('')}
 <div class="rowx"><span>이 ${PC.on?'PC를':'폰을'} 쓰는 사람</span>${seg(W.map(w=>[w,N[w]]),P.me,'me')}</div></section>
 <section class="card md" data-col="1"><div class="rowx"><b>화면 모드</b>${seg([['dark','다크'],['light','화이트']],MODE.v,'th')}</div></section>
 ${CL.card()}
 <section class="card" data-col="1"><h2>데이터</h2><p class="why">${CL.on?'적은 내용은 이 '+(PC.on?'PC와':'폰과')+' 보관함에 저장돼요. 그래도 가끔 백업해 주세요':'적은 내용은 이 '+PC.dev+'에 저절로 저장돼요. '+(PC.on?'인터넷 사용 기록':'홈 화면에서 앱')+'을 지우면 같이 지워지니 가끔 백업해 주세요'}</p><div class="more"><button data-sheet="bk">백업하기<b class="sm">${b?`${b.getMonth()+1}월 ${b.getDate()}일에 했어요`:'아직 안 했어요'}</b>${CV}</button><button data-sheet="im">백업 불러오기${CV}</button>${SX.row()}${SUBS.length?`<button data-sheet="cs">구독 모두 비우기${CV}</button>`:''}</div></section></div>`}};
/* 정리 화면에서 금액을 고칠 때마다 바뀌는 글자 */
function live(){if(S.view!='pay')return;const c=calc(rec());for(const e of $$('[data-out]')){const k=e.dataset.out,v=c[k],none=!v&&e.dataset.no;e.textContent=none?'없어요':won(v)+'원';e.className=none?'no':''}
 for(const e of $$('[data-kt]')){const i=rec().items[e.dataset.kt];if(i){e.firstChild.innerHTML=kindOf(i);e.classList.toggle('on',!!i.to&&!i.sid);e.lastChild.textContent=old(i)}}
 for(const e of $$('[data-day]')){const d=rec().items[e.dataset.day]?.d||'',v=iso(d,M[S.pm]);e.previousElementSibling.textContent=d||'날짜';e.parentNode.classList.toggle('on',!!d);if(e!=document.activeElement&&e.value!=v)e.value=v}
 {const q=at(),b=$('[data-next]');if(b&&(q=='bal'||q=='sal')){b.textContent=q=='bal'?c.bal?'다음':'없어요':!c.sal?'없어요':c.sal==prev().sal?`${M[S.pm-1].m}월과 같아요`:'다음';return tot()}if(b){const n=rec().items.some(i=>i.k==q);b.textContent=q=='once'?n?'다음':'없어요':!keep(q)?'다음':n?'바뀐 게 없어요':'없어요';return tot()}}$('#ks').innerHTML=keptBy();
 $('#kp').textContent=won(Math.abs(c.kept))+'원';$('#vb').textContent=c.kept<0?'더 썼어요':'모았어요';tot()}
/* 비어 있는 새 줄은 지우고, 이름이 빈 줄엔 이름을 붙여요. 정리 전이면 이름만 적은 줄은 남겨 둬요 */
/* 저축 이름과 맞는 자산 찾기: '여행'이라고만 적어도 여행통장으로, '청약저축'은 주택청약으로 */
const like=n=>{const z=s=>s.replace(/\s|통장/g,''),k=z(n),l=AC.filter(a=>k.length>1&&z(a.n).includes(k));return AC.find(a=>a.n.trim()==n.trim())||(l.length==1?l[0]:only(a=>/home|apt|chart|plane/.test(acK(n))&&acK(a.n)==acK(n)))},only=f=>{const l=AC.filter(f);return l.length==1?l[0]:undefined};
const guess=(t,n)=>(t=='loan'?only(a=>/전세|보증금/.test(a.n))||only(a=>acK(a.n)=='home'):like(n))?.id||'';
const tidy=()=>{for(const m of M)for(const w of W){const l=m[w].items=m[w].items.filter(i=>i.k!='once'&&!i.nw||i.a||i.nw&&i.n.trim()&&!m[w].done);for(const i of l){if(i.nw&&!i.a)continue;if(!i.n.trim())i.n='새 항목';if(i.k!='once')delete i.nw}}for(let i=AC.length;i--;)if(AC[i].nw&&!AC[i].n.trim()&&!AC[i].b&&!moved(AC[i]))AC.splice(i,1);else{delete AC[i].nw;if(!AC[i].n.trim())AC[i].n='새 자산'}for(const id of MK){const x=AC.findIndex(a=>a.id==id);if(x<0||AC[x].b||moved(AC[x])||W.some(w=>BOX[w]==id)||xAll().some(i=>i.ac==id||i.to==id)||M.some(m=>W.some(w=>m[w].items.some(i=>i.to==id))))continue;AC.splice(x,1);MK.delete(id)}fixBox()};

/* ── 그리기 ── */
const app=$('#app'),nav=$('#nav'),dlg=$('#dlg'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;dlg.addEventListener('click',()=>{});/* 아이폰은 이게 있어야 창 바깥을 누른 걸 알려줘요 */
function draw(keep){/* 월급날이 되면 다음 화면을 그릴 때 새 달을 열어요 */if(!dlg.open&&S.view!='pay'&&roll()||S.mi>L)S.mi=L;if(S.pm>L)S.pm=L;/* 정리하는 중에는 막 추가한 빈 줄을 지우지 않아요 */if(!dlg.open&&!(keep&&S.view=='pay'))tidy();S.view=CL.view(S.view);if(S.view=='ask'&&!asks()){S.view='home';S.mi=L}document.body.dataset.view=S.view;app.innerHTML=UI[S.view]();if(PC.on)PC.dress();else{nav.hidden=/^(pay|set|start|ask)$/.test(S.view);
 nav.innerHTML=[['home','자산','wallet'],['log','기록','cal'],['bill','공과금','bolt'],['subs','구독','play']].map(([v,t,i])=>`<button data-tab="${v}"${v==S.view?' aria-current="page"':''}>${svg(i)}${t}</button>`).join('')}
 live();if(!keep)scrollTo(0,0);{const e=$('.mon');if(e){e.scrollLeft=keep&&S.sx!=null?S.sx:1e6;e.onscroll=()=>S.sx=e.scrollLeft;S.sx=e.scrollLeft;const on=$('[aria-pressed=true]',e);if(on&&(on.offsetLeft<e.scrollLeft||on.offsetLeft+on.offsetWidth>e.scrollLeft+e.clientWidth))e.scrollLeft=on.offsetLeft-e.clientWidth/2}}if(S.view=='home'&&S.mi==L)count();persist()}
function render(){document.startViewTransition&&!calm&&S.ready?document.startViewTransition(()=>draw()):draw();S.ready=1}
/* 총자산이 바뀐 만큼만 숫자가 올라가요 */
let raf;function count(){const to=total(),from=S.shown||to,el=$('[data-tot]'),pt=v=>el.textContent=wo(v);S.shown=to;cancelAnimationFrame(raf);pt(to);if(calm||P.hide||from==to)return;pt(from);const t0=performance.now()+260,f=t=>{const x=Math.min(Math.max((t-t0)/1100,0),1);pt(from+(to-from)*(1-(1-x)**4));if(x<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function go(v,push=1){S.sure='';if(v=='home'&&!/pay|set/.test(S.view))S.mi=L;S.view=v;if(push)try{history.pushState({v,q:S.q},'','#'+v)}catch{}render()}
const undo=s=>()=>{restore(s);draw(1)};
/* 이미 끝낸 정리를 고치고 나가면 고친 대로 두고, 되돌릴 수 있게 알려줘요 */
function leave(){if(S.view!='pay')return;tidy();const s=S.snap;if(s&&M[S.pm][S.who].done&&state()!=s)toast('고친 대로 저장했어요','되돌리기',undo(s));S.snap=''}
const pay=(w,m)=>{if(dlg.open){via='x';shut()}const was=S.view=='pay';if(was)leave();S.who=w;S.pm=m;S.from=S.view=='pay'?S.from:S.view;ready();S.snap=state();S.tp=performance.now()+600;go('pay',!was);/* PC에서 달이나 사람만 바꿀 때는 뒤로 가기 한 번이면 나가게 */if(was)try{history.replaceState({v:'pay',q:S.q},'','#pay')}catch{}};
addEventListener('popstate',()=>{if(dlg.open)out();if(dlg.open){via='x';shut()}leave();const v=location.hash.slice(1);if(v=='pay'&&M[S.pm]){refill();S.q=history.state?.q??S.q;S.snap=state();/* 끝낸 달은 같은 화면이 여러 번 나오지 않게 */if(S.q&&rec().done)return history.back()}go(UI[v]?v:'home',0)});
let tt;const toast=(s,label,fn)=>{const t=$('#toast');t.innerHTML=`<span>${esc(s)}</span>${label?`<button>${label}</button>`:''}`;t.hidden=false;if(label)$('button',t).onclick=()=>{t.hidden=true;fn()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,label?6000:2600)};

/* ── 아래에서 올라오는 창 ── */
const two=(ok='완료',x='<button data-cancel>취소</button>')=>`<div class="two">${x}<button class="ok" ${ok=='완료'||ok=='닫기'?'data-close':'data-ok'}>${ok}</button></div>`;
/* 이름과 금액을 바로 고치고, x로 지우는 줄 */
const grip=n=>`<button class="grip" aria-label="${esc(n||'새 항목')} 순서 옮기기">${GR}</button>`;
/* 일회성 지출은 이름, 날짜, 금액이 한 줄에 들어가고, 구분은 다른 묶음처럼 아래에 보여요 */
const knd=i=>`<button class="kn${i.to&&!i.sid?' on':''}" data-sheet="kd:${i.kt}" data-kt="${i.kt}"><span>${kindOf(i)}</span>${CV}<em></em></button>`,day=i=>`<label class="dt"><span></span><input type="date" data-day="${i.kt}" aria-label="${esc(i.n||'새 항목')} 날짜"></label>`,one=i=>i.kt!=null&&i.k=='once';
const rows=l=>l.map(i=>`<div class="row${one(i)?' one':''}"${i.g?` data-k="${i.x}"`:''}>${i.g?grip(i.n):''}<span class="nw"><input class="nm" data-nm="${i.r}" placeholder="${i.ph}" aria-label="이름" autocomplete="off" maxlength="40" value="${esc(i.n)}">${i.d&&i.k!='once'?`<small>${esc(i.d)}</small>`:''}</span>${one(i)?day(i):''}${inp(i.r,i.a,(i.n||'새 항목')+' 금액')}<button class="x" data-rm="${i.r}" aria-label="${esc(i.n||'새 항목')} 지우기">${X}</button>${i.kt==null?'':knd(i)}</div>`).join('');
/* 항목의 구분 */
const typeOf=i=>i.sid?'sub':i.to?i.int!=null?'loan':'save':isBill(i)?'bill':'out',KT={out:'지출',sub:'구독',bill:'공과금',save:'저축',loan:'대출상환'};
const kindOf=i=>{const t=typeOf(i);return KT[t]+(!i.to||i.sid?'':!acn(i.to)?' · 지운 자산':t=='loan'?` · 원금 ${won(svOf(i))}원 · 이자 ${won(spOf(i))}원`:` · ${esc(acn(i.to))}`)};
/* 보기만 하는 줄. 누르면 그 사람의 그달 정리로 가요 */
const look=l=>l.map(i=>`<button class="row" data-pay="${i.w}" data-m="${i.m??S.mi}"><span>${esc(i.n)}${i.d?`<small>${esc(i.d)}</small>`:''}</span><b>${wo(i.a)}</b>${CV}</button>`).join('');
const add=(at,t)=>`<div class="add"><button ${at}>${PLUS}${t}</button></div>`;
/* 월급 정리의 한 묶음: 접으면 이름만, 펼치면 그 자리에서 고쳐요 */
const grp=(k,r,q)=>{const l=r.items.map((i,x)=>({...i,r:'i'+x,ph:'이름',kt:x})).filter(i=>i.k==k),on=q||opn().includes(k),nm=l.map(i=>i.n.trim()||'새 항목');
 return`<section class="card grp" data-g="${k}">${q?l.length?`<h2>합계<b data-out="${k}"></b></h2>`:'':`<h2><button data-fold="${k}" aria-expanded="${on}"><span>${K[k]}</span><b data-out="${k}"${l.length?'':' data-no="1"'}></b>${CV}${!on&&nm.length?`<small>${esc(nm.slice(0,3).join(' · '))}${nm.length>3?` 외 ${nm.length-3}개`:''}</small>`:''}</button></h2>`}${on?`${k=='half'&&l.length?`<p class="why">${S.who==P.me?'내':esc(N[S.who])} 몫이에요. 둘이 합치면 <span id="hf"></span>원이에요</p>`:''}${rows(l)}${add(`data-add="${k}"`,ADD[k])}`:''}</section>`};
/* 모은 돈이 쌓이는 곳 */
const keptBy=()=>{const r=rec(),c=calc(r),li=(n,t,a)=>`<div class="row"><span>${esc(n)}${t?`<small>${t}</small>`:''}</span><b>${won(a)}원</b></div>`,l=saves(r).map(id=>[acn(id)||'지운 자산','',sum(r.items.filter(i=>i.to==id),svOf)]).filter(x=>x[2]);return`<h2>모은 돈<b>${won(c.kept)}원</b></h2>${[...l,[acn(bx(M[S.pm],S.who))||'통장',c.left<0?'모자란 돈':'쓰고 남은 돈',c.left]].map(x=>li(...x)).join('')}`};
const fd=(id,t,v,at='')=>`<label class="fd"><small>${t}</small><input id="${id}" autocomplete="off" value="${esc(v)}" ${at}></label>`,raw='autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="200"';
const who=()=>done(M[S.mi],S.seg=='all'?W:[S.seg]),peek=(t,l)=>`<h2>${esc(t)}<b>${wo(sum(l,i=>i.a))}</b></h2>${l.length?`<p class="why">줄을 누르면 월급 정리에서 고칠 수 있어요</p>${look(l)}`:'<p class="why">적은 내용이 없어요</p>'}${two('닫기','')}`;
const opts=w=>AC.filter(a=>a.n.trim()||a.id==BOX[w]).map(a=>`<option value="${esc(a.id)}"${a.id==BOX[w]?' selected':''}>${esc(a.n)}</option>`).join('');
/* 순서를 바꿀 목록들: 지금 보는 달에 없는 것도 뒤에 같이 보여줘요 */
const OL={
 log:()=>{const g={},ws=who();M.forEach((m,x)=>{for(const w of done(m))for(const i of m[w].items)if(spOf(i)){const c=cat(i);(g[c[0]]??={k:c[0],n:c[0],i:tile(c[1]),a:0}).a+=x==S.mi&&ws.includes(w)?spOf(i):0}});return ordered('log',Object.values(g),x=>x.k)},
 bill:()=>{const g={};M.forEach((m,x)=>{for(const i of billsOf(m))(g[i.n]??={k:i.n,n:i.n,i:tile(bIc(i.n)),a:0}).a+=x==S.mi?i.a:0});return ordered('bill',Object.values(g),x=>x.k)},
 subs:()=>ordered('subs',SUBS.map(s=>({k:s.id,n:s.n,i:mark(s.n),a:s.a})),x=>x.k)};
const SH={
 kd:x=>{const i=rec().items[x],t=typeOf(i),g=!i.to?guess(t,i.n):acn(i.to)?i.to:'';return`<h2>${esc(i.n.trim()||'새 항목')}</h2><div class="kk">${seg(Object.entries(KT),t,'kk')}</div><div id="kw" data-t="${t}"><p class="why" id="kh"></p>${i.n.trim()?'':fd('kx','이름','','maxlength="40"')}${i.a?'':fd('kz','한 달 금액','','data-r="f" inputmode="numeric" placeholder="0"')}${fd('ka','원금',t=='loan'?won(svOf(i)):'','data-r="f" inputmode="numeric" placeholder="0"')}${fd('ki','이자',t=='loan'?won(spOf(i)):'','data-r="f" inputmode="numeric" placeholder="0"')}<label class="fd sg"><small>쌓이는 자산</small><select id="kb"${i.to?' data-me="1"':''}>${[{id:'',n:'골라주세요'},...AC.filter(a=>a.n.trim()),{id:'+',n:'새 자산 만들기'}].map(a=>`<option value="${esc(a.id)}"${a.id==g?' selected':''}>${esc(a.n)}</option>`).join('')}</select></label><p class="cap" id="kr"></p></div>${two('저장')}`},
 memo:()=>`<h2>메모 붙여넣기</h2><p class="why">메모장 내용을 그대로 붙여넣으면 항목에 맞춰 채워요</p><textarea id="memo" aria-label="메모" placeholder="월급 3,000,000&#10;가스요금 50,000&#10;택시비 12,000" autocomplete="off" spellcheck="false">${esc(S.memo||'')}</textarea>${two('채우기')}`,
 ac:()=>`<h2>자산 편집<b id="acs"></b></h2><p class="why">눌러서 고치고, 왼쪽 손잡이를 끌어 순서를 바꿔요</p>${add('data-addac','자산 추가')}<div class="ol" data-ol="ac">${rows(acs().map(a=>({n:a.n,g:1,x:a.x,a:a.v,d:[a.off?'숨김':'',W.some(w=>BOX[w]==a.id)?W.filter(w=>BOX[w]==a.id).map(w=>N[w]).join('·')+' 남은 돈이 쌓여요':''].filter(Boolean).join(' · '),r:'a'+a.x,ph:'자산 이름'})))}</div>${AC.length?`<h3>월급에서 남은 돈이 쌓이는 곳</h3>${W.map(w=>`<label class="row"><span>${esc(N[w])}</span><select data-box="${w}" aria-label="${esc(N[w])} 남은 돈이 쌓이는 통장">${opts(w)}</select></label>`).join('')}`:''}${two()}`,
 o:k=>`<h2>순서 바꾸기${ORD[k].length?`<button class="tx" data-auto="${k}">금액 큰 순으로</button>`:''}</h2><p class="why">왼쪽 손잡이를 위아래로 끌어 옮기세요</p><div class="ol" data-ol="${k}">${OL[k]().map(x=>`<div class="row" data-k="${esc(x.k)}">${grip(x.k==x.n?x.k:x.n)}${x.i}<span>${esc(x.n)}</span></div>`).join('')}</div>${two()}`,
 in:()=>{const m=M[S.mi];const l=who(),z=l.filter(w=>m[w].bal);return peek(`${m.m}월 월급${z.length?'과 용돈 잔액':''}`,[...l.map(w=>({n:N[w]+' 월급',a:m[w].sal,w})),...z.map(w=>({n:`${N[w]} ${next(m,11)}월 용돈 잔액`,a:m[w].bal,w}))])},
 ext:id=>{const f=xAll().find(i=>i.id==id),i=f||{n:'',a:0,d:S.view=='log'&&S.mi<L?today(begin(M[S.mi].y,M[S.mi].m)):today(),ac:BOX[S.view=='log'&&S.seg!='all'?S.seg:P.me]},ot=AC.filter(a=>a.id!=i.ac),to=i.to||(ot.length==1?ot[0].id:''),pk=(id,v,l)=>`<select id="${id}">${[...!v||AC.some(a=>a.id==v)?[]:[{id:v,n:'지운 자산'}],...l].map(a=>`<option value="${esc(a.id)}"${a.id==v?' selected':''}>${esc(a.n)}</option>`).join('')}</select>`;return`<h2>추가 입출금 ${f?'고치기':'적기'}${f?'<button class="tx del" data-xdel>삭제</button>':''}</h2><div class="fd sg"><small>종류</small>${seg([['out','출금'],['in','입금'],['to','이체']],i.to?'to':i.in?'in':'out','io')}</div>${fd('xa','금액',i.a?won(i.a):'','data-r="f" inputmode="numeric" placeholder="0"')}${fd('xn','이름',i.to?'':i.n,'placeholder="친구 결혼식" maxlength="40"')}${fd('xd','날짜',i.d,'type="date"')}<label class="fd sg"><small>통장</small>${pk('xb',i.ac,AC)}</label><label class="fd sg"><small>받은 통장</small>${pk('xt',to,[{id:'',n:'골라주세요'},...AC])}</label><p class="cap" id="xc"></p>${two('저장')}`},
 cs:()=>`<h2>구독 ${SUBS.length}개를 비울까요?</h2><div class="row"><span>지워져요</span><b>구독 · 적어둔 계정</b></div><div class="row"><span>그대로예요</span><b>자산 금액 · 지난 기록</b></div>${CL.on?'<p class="why">함께 쓰는 폰에서도 지워져요</p>':''}<button class="wide gy" data-sheet="bk">먼저 백업하기</button>${two('비우기')}`,
 c:k=>{const m=M[S.mi];return peek(k||`${m.m}월에 쓴 돈`,who().flatMap(w=>m[w].items.filter(i=>spOf(i)&&(!k||cat(i)[0]==k)).map(i=>({n:i.n,a:spOf(i),w,d:[S.seg=='all'?N[w]:'',i.d,i.to?'이자':''].filter(Boolean).join(' ')}))).sort((a,b)=>b.a-a.a))},
 b:n=>{const l=M.flatMap((m,x)=>billsOf(m).filter(i=>i.n==n).map(i=>({n:`${m.y}년 ${m.m}월`,a:i.a,d:N[i.w],w:i.w,m:x}))).reverse();return`<h2>${esc(n)}</h2><p class="why">달마다 나온 금액이에요. 줄을 누르면 그달 정리에서 고칠 수 있어요</p>${look(l)}${two('닫기','')}`},
 bi:()=>{const l=[...new Set(M.flatMap(m=>W.flatMap(w=>m[w].items.filter(i=>!i.to&&(i.k!='once'||i.n in BILL||isBill(i))&&!i.sid&&i.n).map(i=>i.n))))];return`<h2>공과금으로 볼 항목</h2><p class="why">켜 둔 항목만 공과금 탭에 모아요</p>${l.map(n=>`<button class="row sw" data-bill="${esc(n)}" role="switch" aria-checked="${named(n).some(isBill)}"><span>${esc(n)}</span><i></i></button>`).join('')}${two()}`},
 s:x=>{const s=SUBS[x];return`<h2>${esc(s.n)}<b>${wo(s.a)}</b></h2><div class="row"><span>결제 명의</span><b>${esc(N[s.w])}</b></div><div class="row"><span>카드 결제일</span>${s.day?`<b>매달 ${s.day}일</b>`:`<button class="tx" data-sheet="se:${x}">적어두기</button>`}</div>${s.day&&CL.remind?.()||''}<button class="wide ac" data-sheet="k:${x}">계정</button>${two('닫기',`<button data-sheet="se:${x}">고치기</button>`)}`},
 se:x=>{const s=SUBS[x]||{n:'',a:0,w:P.me,day:0};return`<h2>${SUBS[x]?'구독 고치기':'구독 추가'}${SUBS[x]?`<button class="tx del" data-del="${x}">삭제</button>`:''}</h2>${fd('sn','이름',s.n,'placeholder="넷플릭스" maxlength="40"')}${fd('sa','한 달 금액',s.a?won(s.a):'','data-r="f" inputmode="numeric" placeholder="0"')}<div class="fd sg"><small>결제 명의</small>${seg(W.map(w=>[w,N[w]]),s.w,'own')}</div>${fd('sd','카드 결제일 (며칠)',s.day||'','inputmode="numeric" placeholder="15" maxlength="2"')}${two('저장')}`},
 k:x=>{const s=SUBS[x];return`<h2>${esc(s.n)} 계정</h2>${[['uid','아이디'],['pw','비밀번호']].map(([f,t])=>`<div class="fd ac2"><span><small>${t}</small><b>${!s[f]?'없어요':f=='pw'&&!S.show?'••••••••':esc(s[f])}</b></span>${f=='pw'&&s.pw?`<button data-eye>${S.show?'가리기':'보기'}</button>`:''}${s[f]?`<button data-copy="${f}">복사</button>`:''}</div>`).join('')}<p class="cap">이 ${PC.dev}에만 저장돼요</p>${two('닫기',`<button data-sheet="ke:${x}">고치기</button>`)}`},
 ke:x=>{const s=SUBS[x];return`<h2>${esc(s.n)} 계정</h2><p class="why">한 번 적어두면 다음부터 복사해서 붙여넣을 수 있어요. 이 ${PC.dev}에만 저장돼요</p>${fd('lu','아이디',s.uid||'',raw)}${fd('lp','비밀번호',s.pw||'',raw)}${two('저장')}`},
 bk:()=>`<h2>백업하기</h2><p class="why">파일로 저장하면 '파일' 앱이나 카카오톡 나에게 보내기에 둘 수 있어요. 실제 금액이 들어 있으니 다른 사람에게는 보내지 마세요</p><button class="row sw" data-pwx role="switch" aria-checked="${!!S.pwx}"><span>구독 아이디·비밀번호도 넣기</span><i></i></button><button class="wide ac" data-file>파일로 저장</button><button class="wide gy" data-clip>글자로 복사</button>${two('닫기','')}`,
 im:()=>`<h2>백업 불러오기</h2><p class="why">백업한 파일을 고르거나, 복사한 내용을 붙여넣어 주세요</p><label class="wide ac fl">파일 고르기<input type="file" id="bf" accept=".txt,text/plain" class="sr"></label><textarea id="bt" class="sh1" aria-label="백업 내용" placeholder="여기에 붙여넣기" autocomplete="off" spellcheck="false"></textarea>${two('불러오기')}`,
 im2:()=>{const d=S.imp,z=d.months.at(-1);return`<h2>이 내용으로 바꿀까요?</h2><div class="row"><span>이름</span><b>${esc(d.name.j)} · ${esc(d.name.e)}</b></div><div class="row"><span>월급 정리</span><b>${z.y}년 ${z.m}월까지 ${d.months.length}달</b></div><div class="row"><span>자산 · 구독</span><b>${d.acc.length}개 · ${d.subs.length}개</b></div><p class="why">${P.demo?(S.view=='start'?'백업한 내용으로 시작해요':'지금 보이는 예시는 사라지고 이 내용이 저장돼요'):CL.on?'함께 쓰는 폰과 PC의 내용이 모두 이걸로 바뀌어요':`지금 이 ${PC.dev}에 있는 내용은 이걸로 바뀌어요`}</p>${two('바꾸기')}`}};
let kind='',back='',via='';
const state=()=>JSON.stringify([M,AC,SUBS,BOX,BILL,ORD]);
function sheet(k){const i=k.indexOf(':'),a=i<0?k:k.slice(0,i),b=i<0?'':k.slice(i+1);if(a=='k'&&!SUBS[b].uid&&!SUBS[b].pw)return sheet('ke:'+b);if(kind!=k)S.show=false;kind=k;$('#toast').hidden=true;dlg.className=a;dlg.innerHTML=`<div class="sh" tabindex="-1" autofocus><i class="gr" aria-hidden="true"></i>${SH[a](b)}</div>`;dlg.setAttribute('aria-label',$('h2',dlg).firstChild.textContent);if(!dlg.open){back=state();dlg.showModal();dlg.scrollTop=0}live();tot()}
/* 추가 입출금 창: 이체를 고르면 이름 대신 받은 통장을 물어봐요 */
const xTo=()=>$('[data-io=to]',dlg)?.getAttribute('aria-pressed')=='true',xBad=()=>{const t=$('#xt');return!xTo()?'':!t.value?'받은 통장을 골라주세요':t.value==$('#xb').value?'보낸 통장과 받은 통장이 같아요':''};
const xForm=()=>{if(!$('#xt'))return;const to=xTo(),f=s=>$(s).closest('.fd'),d=f('#xd'),at=f(to?'#xt':'#xn');f('#xn').hidden=to;f('#xt').hidden=!to;if(at.nextElementSibling!=d)at.after(d);$('small',f('#xb')).textContent=to?'보낸 통장':'통장';
 const[a,b]=['#xb','#xt'].map(s=>AC.find(x=>x.id==$(s).value)),h=b?.off?b:a,x=xAll().find(i=>i.id==kind.slice(4));$('#xc').textContent=!to?'이 통장 잔액만 바뀌고, 월급으로 모은 돈은 그대로예요':[$('#xb').value,$('#xt').value,x?.ac,x?.to].some(v=>v&&!acn(v))?'지운 자산이 있어서, 고치면 총자산도 바뀌어요':a&&b&&!a.off!=!b.off?`${jo(h.n,'은','는')} 숨긴 자산이라 총자산이 ${h==b?'줄어요':'늘어요'}`:'총자산은 그대로예요'};
const tot=()=>{xForm();const e=$('#acs');if(e)e.textContent=won(total())+'원';const h=$('#hf');if(h)h.textContent=won(sum(W,w=>calc(M[S.pm][w]).half));
 const k=$('#kw');if(k){const t=k.dataset.t,r=rec(),i=r.items[kind.slice(3)],a=num($('#ka').value)+num($('#ki').value);$('#kh').textContent={out:'월급에서 빠져나가 쓴 돈이 돼요',sub:i.k=='once'?'구독 탭에도 적히고, 다음 달부터는 고정지출에 나와요':'구독 탭에도 적혀요',bill:r.done?'공과금 탭에도 나와요':'이달 정리를 마치면 공과금 탭에도 나와요',save:'월급에서 빠지지만 없어지지 않고 자산에 쌓여요',loan:'원금은 자산에 쌓이고, 이자는 쓴 돈이 돼요'}[t];$('#kr').textContent=[t=='loan'&&a?`합쳐서 ${won(a)}원이 월급에서 빠져요`:'',i.sid&&t!='sub'?'구독 탭에서는 지워져요':''].filter(Boolean).join('. ')}};
/* 고른 구분을 항목에 적어요. 빠진 게 있으면 알려주고 아무것도 바꾸지 않아요 */
const MK=new Set;
function putK(){const x='i'+kind.slice(3),i=rec().items[kind.slice(3)],t=$('#kw').dataset.t,b=$('#kb'),A=$('#ka'),V=$('#ki'),X=$('#kx'),Z=$('#kz'),a=num(A.value),v=num(V.value),tab=t=='sub'||t=='bill',own=t=='save'||t=='loan';
 if(tab&&X&&!X.value.trim())return['이름을 적어주세요',X];if(t=='sub'&&Z&&!num(Z.value))return['금액을 적어주세요',Z];
 if(t=='loan'){if(!A.value||!a&&!v)return['원금을 적어주세요',A];if(!V.value)return['이자를 적어주세요. 이자가 없으면 0을 적어요',V]}if(own&&!b.value)return['쌓이는 자산을 골라주세요',b];
 if(tab&&X)setn(x,X.value.trim());if(t=='sub'&&Z)setv(x,num(Z.value));if(i.sid&&t!='sub')unSub(i);
 if(!own){delete i.to;delete i.int;if(t=='sub')toSub(i);else i.bl=t=='bill'?1:0;return}delete i.bl;
 if(b.value=='+'){const id='n'+Date.now();AC.push({id,n:i.n.trim()||'새 자산',b:0});MK.add(id);i.to=id}else i.to=b.value;if(t=='loan'){setv(x,a+v);i.int=v}else delete i.int}
/* 항목을 구독 탭에 적기. 이름이 같은 구독이 이미 있으면 새로 만들지 않고 이어요 */
function toSub(i){/* 구독 탭에서 지운 구독이면 다시 골랐을 때만 새로 적어요 */if(i.sid&&(S.pm<L||SUBS.some(s=>s.id==i.sid)||!$('#kw').dataset.c))return;delete i.pct;delete i.hand;delete i.bl;const w=S.who,m=M[S.pm],n=i.n.trim();let s=SUBS.find(s=>s.w==w&&(s.n.trim()==n||s.i==n)&&!mate(s,m[w])),neu=!s;if(neu){/* 번호를 항목에서 따와서, 두 폰이 같은 항목을 골라도 구독은 하나예요 */const id='k'+(i.u??=nid());SUBS.push(s={id:id.length>28||SUBS.some(s=>s.id==id)?'n'+Date.now():id,n,a:i.a,w,day:0})}i.sid=s.id;if(S.pm==L){s.a=i.a;return}
 /* 지난달에서 골랐으면 그달 구독 기록에도 적고, 이번 달 정리에도 넣어요 */
 const l=m.subs??=[],e={id:s.id,n:s.n,a:i.a,w},x=l.findIndex(y=>y.id==s.id),r=M[L][w];x<0?l.push(e):l[x]=e;for(let y=S.pm+1;y<L;y++){const z=M[y].subs??=[];if(M[y][w].auto&&!z.some(o=>o.id==s.id))z.push({...e})}if(!neu||r.done)return;const j=r.items.find(j=>j.k!='once'&&!j.to&&!j.sid&&j.n.trim()==n);if(j){j.sid=s.id;if(r.auto)j.a=s.a;else s.a=j.a}else r.items.push(subIt(s))}
/* 구독에서 빼기. 지난달이면 그달 기록만 고쳐요 */
function unSub(i){const m=M[S.pm],id=i.sid;delete i.sid;if(S.pm==L){const x=SUBS.findIndex(s=>s.id==id);if(x>=0)SUBS.splice(x,1)}else if(m.subs)m.subs=m.subs.filter(s=>s.id!=id)}
const restore=s=>{const[m,a,u,b,g,o]=JSON.parse(s);M.splice(0,M.length,...m);AC.splice(0,AC.length,...a);SUBS.splice(0,SUBS.length,...u);swap(BOX,b);swap(BILL,g);swap(ORD,o);L=M.length-1};
/* 바깥을 누르거나 밀어서 닫으면 고친 대로 두고, 되돌릴 수 있게 알려줘요 */
function out(){const k=kind.split(':')[0];if(k=='se'){const n=$('#sn').value.trim(),a=num($('#sa').value);if(n&&a)putSub();else if((n||a)&&!$('.warn',dlg))return save()}if(k=='ext'&&num($('#xa').value)){const e=xBad();if(!e)putX();else if($('.warn',dlg)?.textContent!=e)return save()}if(k=='kd'&&$('#kw').dataset.c&&putK()&&!$('.warn',dlg))return save();if(k=='ke')putAcct();if(k=='memo')S.memo=$('#memo').value;shut()}
dlg.addEventListener('cancel',e=>{if(e.target!=dlg)return;/* 파일 고르기를 취소한 것 */e.preventDefault();out()});
/* 닫자마자 정리해서, 바로 다른 창을 열어도 내용이 지워지지 않게 해요 */
const shut=()=>{dlg.close();closed()};dlg.addEventListener('close',()=>{if(!dlg.open&&dlg.innerHTML)closed()});
function closed(){if(dg){cancelAnimationFrame(dg.raf);dg=null}dlg.style.transform='';if(S.view!='pay')tidy();if(!via&&state()!=back)toast('고친 대로 저장했어요','되돌리기',undo(back));via='';S.show=S.pwx=false;dlg.innerHTML='';draw(1)}
/* 창을 아래로 밀어서 닫기 */
let y0=null;dlg.addEventListener('touchstart',e=>{y0=!dg&&dlg.scrollTop<=0&&!e.target.closest('textarea,.grip')?e.touches[0].clientY:null},{passive:true});
dlg.addEventListener('touchmove',e=>{if(y0==null||dg)return;const d=e.touches[0].clientY-y0;dlg.style.transform=d>0?`translateY(${d}px)`:''},{passive:true});
dlg.addEventListener('touchend',e=>{if(y0==null)return;const d=e.changedTouches[0].clientY-y0;y0=null;if(d>110)out();if(d<=110||dlg.open)dlg.style.transform='';if(d>110&&dlg.open)setTimeout(()=>$('.warn',dlg)?.scrollIntoView({block:'nearest'}),450)});
/* ── 손잡이를 끌어서 순서 바꾸기 ── 끄는 줄은 그대로 두고 이웃한 줄을 옮겨요 */
let dg=null;const keysOf=b=>[...b.children].map(e=>e.dataset.k);
function slide(){if(dg.re){dg.re=false;dg.gap=dg.y-dg.row.getBoundingClientRect().top}const{box,row,y,gap}=dg,h=row.offsetHeight,t=Math.max(-6,Math.min(box.offsetHeight-h+6,y-gap-box.getBoundingClientRect().top)),mv=(e,d)=>calm||e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:150,easing:'ease-out'});
 for(let n;(n=row.nextElementSibling)&&t+h>n.offsetTop+n.offsetHeight/2;){box.insertBefore(n,row);mv(n,h)}
 for(let p;(p=row.previousElementSibling)&&t<p.offsetTop+p.offsetHeight/2;){box.insertBefore(p,row.nextSibling);mv(p,-h)}
 dg.d=t-row.offsetTop;row.style.transform=`translateY(${dg.d}px)`}
/* 창의 위아래 끝으로 끌면 목록이 따라 움직여요 */
function glide(){if(!dg)return;const r=dlg.getBoundingClientRect(),a=r.top+70-dg.y,b=dg.y-(r.bottom-$('.two',dlg).offsetHeight-44),v=a>0?-a:b>0?b:0;
 if(v&&Math.abs(dg.y-dg.y0)>8){dlg.scrollTop+=Math.sign(v)*Math.min(14,Math.ceil(Math.abs(v)/4));slide()}dg.raf=requestAnimationFrame(glide)}
function settle(box,d=0,i=-1){const k=box.dataset.ol,ks=keysOf(box);if(k=='ac')AC.splice(0,AC.length,...ks.map(x=>AC[x]));else ORD[k]=[...ks,...ORD[k].filter(x=>!ks.includes(x))];
 sheet(kind);persist();const e=$$('.ol .row',dlg)[i];if(e&&d&&!calm)e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:170,easing:'ease-out'});return e}
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip');if(!g||dg||e.button)return;e.preventDefault();y0=null;const row=g.closest('.row'),box=row.parentNode;document.activeElement?.blur();try{g.setPointerCapture(e.pointerId)}catch{}
 dg={id:e.pointerId,box,row,y:e.clientY,y0:e.clientY,gap:e.clientY-row.getBoundingClientRect().top,d:0,was:keysOf(box).join('\n')};row.classList.add('drag');dg.raf=requestAnimationFrame(glide)});
document.addEventListener('pointermove',e=>{if(dg?.id===e.pointerId){dg.y=e.clientY;if(dg.on||=Math.abs(dg.y-dg.y0)>4)slide()}});
const drop=e=>{if(dg?.id!==e.pointerId)return;const{box,row,d,was,raf}=dg;dg=null;cancelAnimationFrame(raf);dlg.style.transform='';row.classList.remove('drag');row.style.transform='';if(box.isConnected&&keysOf(box).join('\n')!=was)settle(box,d,[...box.children].indexOf(row))};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('keydown',e=>{const g=e.target.closest?.('.grip'),up=e.key=='ArrowUp';if(!g||!up&&e.key!='ArrowDown')return;e.preventDefault();const row=g.closest('.row'),box=row.parentNode,o=up?row.previousElementSibling:row.nextElementSibling;if(!o)return;box.insertBefore(up?row:o,up?o:row);$('.grip',settle(box,0,[...box.children].indexOf(row))).focus()});
/* 자판이 올라오면 창도 같이 올라가요 */
window.visualViewport?.addEventListener('resize',()=>document.documentElement.style.setProperty('--kb',Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px'));
/* 끄는 중에 자판이 닫혀 목록이 밀리면, 손가락 자리를 다시 맞춰요 */
for(const t of['resize','scroll'])window.visualViewport?.addEventListener(t,()=>{if(dg)dg.re=true});

/* ── 메모 읽기 ── */
const INC=/성과급|상여|보너스|인센티브|환급|들어온|받은|입금/;
function parse(t){const o=[];let sal=null;const A=t.split('\n').map(s=>s.trim()).filter(Boolean);
 A.forEach((l,i)=>{if(/^[<(]|합계|⇒|지출\s*정리|지출$/.test(l))return;
  if(l[0]=='↳'){for(const m of l.matchAll(/([\d,]{3,})\s*\(([^)]+)\)/g))o.push({n:m[2],a:num(m[1])});return}
  if(A[i+1]?.[0]=='↳')return;l=l.replace(/^[-–•·]\s*/,'');
  l=l.replace(/(\d[\d,]*(?:\.\d+)?)\s*만\s*원?(?!\d)/g,(_,a)=>won(a.replace(/,/g,'')*1e4)).replace(/\s\+\s+(?=\d)/,' +').replace(/([^\d\s,.:+−-])(\d{1,3}(?:,\d{3})+|\d{3,})/,'$1 $2');let m=l.match(/^(?:(?:\d{1,2}월\s*)?(?:월급|급여)\D*)?([\d,]{5,})\s*원?(?:\s*\(.*)?$/);if(m&&sal==null){sal=num(m[1]);return}
  let d='';l=l.replace(/^(\d{1,2})[./](\d{1,2})\s+/,(_,a,b)=>{d=a+'.'+b;return''});
  m=l.match(/^(.+?)(?:[\s:]+|(?=[-−]\s*\d|\+\d))([-−]|\+(?=\d))?\s*(\d{1,3}(?:,\d{3})+|\d{3,}|0)(?![\d월일만시.])\s*원?(.*)$/);if(!m)return;
  let a=num(m[3]);const x=m[4].match(/\(\+\s*(.+?)\s*([\d,]{4,})\s*원?\)/);if(x){a-=num(x[2]);o.push({n:x[1],a:num(x[2])})}o.push({n:m[1].trim(),a,d,up:m[2]=='+',in:m[2]=='+'||m[2]!='-'&&m[2]!='−'&&INC.test(m[1])})});return{sal,o}}
function fill(t){const p=rec(),{sal,o}=parse(t),z=s=>s.replace(/[\s·()]/g,''),used=new Set;if(!o.length&&sal==null)return false;
 if(sal!=null){p.sal=sal;for(const i of p.items)if(i.pct&&!i.hand)i.a=Math.round(sal*i.pct/100)}const base=p.items.slice();let hit=0,neu=0,inc=0;const put=(i,r)=>{used.add(i);hit++;r.ok=1;i.a=r.a;if(r.d&&!i.d&&i.k=='once')i.d=r.d;if(i.pct)i.hand=true};
 for(let x=o.length;x--;)if(/용돈\s*(잔액|남은)|남은\s*용돈/.test(o[x].n)){const[r]=o.splice(x,1);hit++;if(r.a>0)p.bal=r.a}
 /* 메모에 적힌 들어온 돈은 추가 입출금으로 */
 const had=xAll();for(const r of o)if(r.in){const e=!r.up&&base.find(i=>!used.has(i)&&i.k!='once'&&z(i.n)==z(r.n));if(e){put(e,r);continue}r.ok=1;hit++;const m=M[S.pm],d=iso(r.d,m),h=had.findIndex(i=>i.in&&i.w==S.who&&z(i.n)==z(r.n)&&i.a==r.a&&(i.d&&d?i.d==d:m.ext.includes(i)||i.id.endsWith('-'+(m.y*12+m.m))));if(h>=0){had.splice(h,1);continue}m.ext.push({in:true,id:`x${Date.now()}-${inc++}-${m.y*12+m.m}`,w:S.who,n:r.n,a:r.a,d,ac:BOX[S.who]})}sortX();
 /* 날짜까지 같은 것부터 맞추고, 그다음에 날짜가 빈 것 */for(const r of o){if(r.ok||!r.d)continue;const i=base.find(i=>!used.has(i)&&i.k=='once'&&i.d&&i.a==r.a&&z(i.n)==z(r.n)&&iso(i.d,M[S.pm])==iso(r.d,M[S.pm]));if(i)put(i,r)}
 for(const r of o){if(r.ok)continue;const i=base.find(i=>!used.has(i)&&z(i.n)==z(r.n)&&(i.k!='once'||i.a==r.a&&(!i.d||!r.d||iso(i.d,M[S.pm])==iso(r.d,M[S.pm]))));if(i)put(i,r)}
 for(const r of o){if(r.ok)continue;const a=z(r.n),i=a.length>1&&base.find(i=>!used.has(i)&&z(i.n)&&i.k!='once'&&(z(i.n).includes(a)||a.includes(z(i.n))||/^관리비/.test(i.n)&&a.startsWith('관리비')));if(i)put(i,r);else{p.items.push({n:r.n,a:r.a,k:'once',d:r.d||''});neu++}}
 if(S.pm==L)for(const s of SUBS){const i=s.w==S.who&&mate(s,p);if(i&&used.has(i))s.a=i.a}
 return[hit,neu,inc]}
/* 묶음까지 나눠 둔 한 달 정리: 두 사람 것을 한 번에 채워요. 이름이 같은 항목은 금액만 바꾸고, 적어 둔 다른 항목과 자산 금액은 그대로예요 */
function fillAll(p){let d;try{d=open64(p);if(!Array.isArray(d.who))throw 0}catch(e){throw typeof e=='string'?e:'내용을 읽지 못했어요. 다시 복사해 주세요'}
 const m=M.find(m=>m.y==d.y&&m.m==d.m),l=d.who.map(p=>({p,w:W.find(w=>N[w].trim()==p.n)||p.w})),A=v=>Math.max(0,Math.min(1e12,Math.trunc(+v)||0)),z=s=>s.replace(/[\s·()]/g,''),miss=new Set;let sub=0;
 if(!m)throw`${+d.m}월 정리가 이 ${PC.dev}에 없어요`;if(l.some(({w})=>!W.includes(w))||new Set(l.map(o=>o.w)).size<l.length)throw'누구의 정리인지 알 수 없어요. 설정에서 이름을 확인해 주세요';
 const say=l.map(({p,w})=>{const r=m[w],base=r.items.slice(),used=new Set;let c=0;delete r.auto;r.sal=A(p.sal);if(A(p.bal))r.bal=A(p.bal);
  for(const[x,i]of p.items.entries()){const n=String(i.n).slice(0,40),/* 두 폰에 똑같이 넣어도 같은 줄로 알아보게 */u=`d${w}${m.y}${m.m}-${x}`,k=K[i.k]?i.k:'once',dt=/^\d\d\.\d\d$/.test(i.d)?i.d:'';/* 구독 탭에 적은 구독은 그대로 넣고, 묶음에는 나머지만 남겨요 */let a=A(i.a);if(i.sub){if(m==M[L])for(const s of SUBS)if(s.w==w&&!r.items.some(b=>b.sid==s.id))r.items.push(subIt(s));const l=r.items.filter(b=>b.sid);if(l.length){sub=1;a-=sum(l,b=>b.a);if(a<=0)continue}}
   const t=i.to&&(AC.find(a=>z(a.n)==z(i.to))||AC.find(a=>a.id==guess(i.int!=null?'loan':'save',i.to)));if(i.to&&!t)miss.add(i.to);let o=base.find(b=>!used.has(b)&&z(b.n)==z(n)&&(k=='once'?b.k==k&&b.a==a&&(!b.d||b.d==dt):b.k!='once'));c++;
   if(o){used.add(o);if(o.sid)continue;o.a=a;if(o.k=='once'&&dt)o.d=dt}else r.items.push(o={...(r.items.some(b=>b.u==u)?{}:{u}),n,a,k,d:dt,...(i.pct?{pct:A(i.pct)}:{})});
   if(t&&(!o.to||i.int!=null)){delete o.bl;o.to=t.id;if(i.int!=null)o.int=Math.min(a,A(i.int));else delete o.int}}
  return`${N[w]} ${c}개`});
 return`${say.join(', ')}를 채웠어요${sub?'. 구독 탭에 적은 구독은 구독료에서 뺐어요':''}${miss.size?`. ${[...miss].join(', ')} 자산이 없어서 지출로 넣었어요`:''}`}

/* ── 누르기와 쓰기 ── */
const flash=(b,t)=>{b._o??=b.textContent;clearTimeout(b._t);b.textContent=t;b.classList.add('yes');b._t=setTimeout(()=>{b.textContent=b._o;b.classList.remove('yes')},1500)};
/* 창 안에서 글자를 끌어 고르다 밖에서 놓은 것은 닫기가 아니에요 */
let down;addEventListener('pointerdown',e=>down=e.target,true);
document.addEventListener('click',e=>{if(e.target==dlg){if(!down||down==dlg)out();return}const b=e.target.closest('button');if(!b||b.closest('#toast'))return;$('#toast').hidden=true;const d=b.dataset,has=k=>k in d;if(e.isTrusted&&performance.now()<S.tp&&(has('next')||has('finish')||d.bring||d.add))return;if(S.view=='pay'&&!has('back')&&!has('quit')&&!has('next')&&!has('bal')&&!d.fold&&!d.who&&!b.closest('nav,.mnav'))delete rec().auto;
 if(has('close')){via='ok';shut()}
 else if(has('cancel')){via='x';S.memo='';if(!/^(im|bk)/.test(kind))restore(back);shut()}
 else if(has('ok'))save();
 else if(d.tab){if(S.view=='pay'&&d.tab!='pay')leave();if(d.tab==S.view)scrollTo({top:0,behavior:calm?'auto':'smooth'});else if(d.tab=='pay'){roll();pay(P.me,L)}else{S.mi=L;S.more=false;go(d.tab)}}
 else if(d.ask=='said'||d.ask=='back'){S.sure=d.ask=='said'?ymL():'';render()}
 else if(d.ask){S.day=today();S.view='home';S.mi=L;if(d.ask=='pay')return pay(P.me,L);if(d.ask=='stop'){P.said=ymL();CL.said()}go('home');if(d.ask=='stop')toast(`${M[L].m}월에는 다시 묻지 않을게요`)}
 else if(d.pay)pay(d.pay,+(d.m??L));
 else if(has('back')){const q=S.view=='pay'&&hop(-1);if(q)return turn(q);leave();go(S.view=='set'?'home':S.from)}
 else if(has('bal')){S.bal=qk();draw(1);$('[data-r=b]').focus()}
 else if(has('quit')){leave();go(S.from)}
 else if(has('next')){const f=()=>{if(S.view=='pay'&&at()&&!blank(f,'빼고 넘어가기',at()))turn(hop(1))};f()}
 else if(d.bring){S.tp=performance.now()+400;const i=copy(prev().items[d.bring]);delete i.hand;if(rec().items.some(o=>o.u==i.u))delete i.u;i.d='';i.nw=true;if(!acn(i.to)){delete i.to;delete i.int}rec().items.push(i);draw(1)}
 else if(has('set'))go('set');
 else if(d.lk)CL.click(d.lk,b);
 else if(d.gs)SX.click(d.gs,b);
 else if(has('demo')){P.demo=false;draw(1)}
 else if(has('hide')){P.hide=!P.hide;draw(1);const h=$('[data-hide]');h.setAttribute('aria-checked',P.hide);h.offsetWidth;h.setAttribute('aria-checked',!P.hide);h.focus({preventScroll:true})}
 else if(d.off){const a=AC.find(a=>a.id==d.off);if(a.off)delete a.off;else a.off=true;draw(1);const h=$(`[data-off="${a.id}"]`);if(h){h.setAttribute('aria-checked',!!a.off);h.offsetWidth;h.setAttribute('aria-checked',!a.off);h.focus({preventScroll:true})}toast(a.off?`${jo(a.n,'은','는')} 총자산에서 뺐어요`:`${jo(a.n,'을','를')} 총자산에 다시 넣었어요`)}
 else if(d.auto){ORD[d.auto]=[];sheet(kind)}
 else if(d.me){P.me=d.me;if(S.view=='pay')pay(d.me,S.pm);else draw(1)}
 else if(d.th){MODE.set(d.th);draw(1)}
 else if(d.who&&PC.on)pay(d.who,S.pm);
 else if(d.who){S.who=d.who;ready();draw()}
 else if(d.seg){S.seg=d.seg;draw(1)}
 else if(d.mi||d.step){S.mi=Math.max(0,Math.min(L,d.mi?+d.mi:S.mi+ +d.step));S.more=false;draw(1)}
 else if(has('more')){S.more=true;draw(1)}
 else if(d.sheet)sheet(d.sheet);
 else if(d.fold&&PC.on);
 else if(d.fold){const k=d.fold,ks=Object.keys(K),o=opn(),z=k!='all'?ks.filter(x=>o.includes(x)!=(x==k)):o.length<ks.length?ks:[];if(o==S.op)S.op=z;else P.open=z;draw(1);$(`[data-fold=${k}]`).focus({preventScroll:true})}
 else if(d.add){const k=d.add;rec().items.push({n:'',a:0,k,d:'',nw:true});draw(1);$$(`[data-g=${k}] .nm`).at(-1).focus()}
 else if(d.rm){const s=state(),x=+d.rm.slice(1),n=(d.rm[0]=='a'?AC:rec().items)[x].n||'새 항목',sid=d.rm[0]=='i'&&rec().items[x].sid;if(d.rm[0]=='a')dropAcc(x);else rec().items.splice(x,1);if(dlg.open)sheet(kind);else{draw(1);toast(sid?`${jo(n,'은','는')} 이번 정리에서만 뺐어요`:`${jo(n,'을','를')} 지웠어요`,'되돌리기',undo(s))}}
 else if(has('addac')){AC.unshift({id:'n'+Date.now(),n:'',b:0,nw:true});sheet('ac');$('.nm',dlg).focus()}
 else if(d.bill){const l=named(d.bill);BILL[d.bill]=!l.some(isBill);for(const i of l)delete i.bl;b.setAttribute('aria-checked',BILL[d.bill])}
 else if(d.kk){const k=$('#kw'),s=$('#kb');for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o==b);k.dataset.t=d.kk;k.dataset.c=1;if(!s.dataset.me)s.value=guess(d.kk,rec().items[kind.slice(3)].n);$('.warn',dlg)?.remove();tot()}
 else if(d.own||d.io){for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o==b);if(d.io){$('.warn',dlg)?.remove();tot()}}
 else if(has('xdel')){const s=state(),id=kind.slice(4),i=xAll().find(i=>i.id==id);for(const m of M)m.ext=m.ext.filter(i=>i.id!=id);via='ok';shut();toast(`${jo(i.n,'을','를')} 지웠어요`,'되돌리기',undo(s))}
 else if(has('eye')){S.show=!S.show;sheet(kind)}
 else if(d.copy)clip(SUBS[kind.split(':')[1]][d.copy]).then(ok=>flash(b,ok?'복사했어요':'다시 눌러주세요'));
 else if(has('pwx')){S.pwx=!S.pwx;b.setAttribute('aria-checked',S.pwx)}
 else if(has('file'))giveFile(pack(S.pwx)).then(ok=>{if(ok){P.bk=Date.now();flash(b,'백업했어요');persist()}});
 else if(has('clip'))clip(pack(S.pwx)).then(ok=>{if(ok){P.bk=Date.now();persist()}flash(b,ok?'복사했어요':'다시 눌러주세요')});
 else if(d.del){const s=state(),x=SUBS[d.del],n=x.n,r=M[L][x.w],i=mate(x,r);if(i&&!r.done)r.items.splice(r.items.indexOf(i),1);SUBS.splice(d.del,1);via='ok';shut();toast(`${n} 구독을 지웠어요`,'되돌리기',undo(s))}
 else if(has('finish'))finish()});
/* 이름만 적고 금액을 비운 줄이 있으면 한 번 물어봐요 */
function blank(f,t,q){const x=rec().items.findIndex(i=>i.nw&&i.n.trim()&&!i.a&&(!q||i.k==q));if(x<0)return false;const i=rec().items[x],k=i.k,o=opn();if(!q&&!o.includes(k)){if(o==S.op)S.op=[...o,k];else P.open=[...o,k]}draw(1);$(`[data-r=i${x}]`).focus();toast(`${i.n} 금액이 비어 있어요`,t,()=>{if(S.view!='pay')return;const l=rec().items;if(l.includes(i))l.splice(l.indexOf(i),1);draw(1);f()});return true}
function finish(){if(blank(finish,'빼고 정리하기'))return;
 tidy();const r=rec(),re=r.done,s=S.snap;S.snap='';r.done=true;delete r.auto;for(const i of M[S.pm].ext)if(i.w==S.who&&i.wait){delete i.wait;if(!acn(i.ac))i.ac=BOX[i.w]}if(re){const c=state()!=s;go(S.from);if(c)toast('고친 내용을 저장했어요','되돌리기',undo(s))}else{S.mi=L;go('home');toast(`${N[S.who]} ${M[S.pm].m}월 정리를 저장했어요`,'백업하기',()=>sheet('bk'))}}
function save(){const k=kind.split(':')[0],x=kind.split(':')[1];if(CL.has(k))return CL.save(k);if(SX.has(k))return SX.save(k);
 if(k=='memo'){const s=back,p=packed($('#memo').value,'정리');if(p){let t;try{t=fillAll(p)}catch(e){restore(s);return warn(typeof e=='string'?e:'내용을 읽지 못했어요. 다시 복사해 주세요')}via='ok';S.memo='';shut();return toast(t,'되돌리기',undo(s))}const r=fill($('#memo').value);if(!r)return $('#memo').value.trim()?warn('금액을 찾지 못했어요. 한 줄에 하나씩 "이름 금액"으로 적어주세요'):$('#memo').focus();via='ok';S.memo='';shut();return toast(`${r[0]}개를 채웠어요${r[1]?`. 새로운 ${r[1]}개는 일회성 지출에 넣었어요`:''}${r[2]?`. 들어온 돈 ${r[2]}개는 추가 입출금에 적었어요`:''}`,'되돌리기',undo(s))}
 if(k=='kd'){const s=back,i=rec().items[x],o=i.sid,n=SUBS.length,e=putK();if(e){warn(e[0]);return e[1].focus()}via='ok';shut();if(o!=i.sid||SUBS.length>n)toast(i.sid?`${jo(i.n,'을','를')} 구독 탭에도 적었어요`:`${jo(i.n,'을','를')} 구독 탭에서 지웠어요`,'되돌리기',undo(s));return}
 if(k=='ext'){const s=back;if(!num($('#xa').value)){warn('금액을 적어주세요');return $('#xa').focus()}const e=xBad();if(e){warn(e);return $('#xt').focus()}const i=putX(),t=!i.wait&&acn(i.to||i.ac);via='ok';shut();const m=M.find(m=>m.ext.includes(i));return toast(t?`${m==M[S.view=='log'?S.mi:L]?'':m.m+'월 · '}${i.to?`${won(i.a)}원을 ${t}에 옮겼어요`:`${t}${i.in?'에':'에서'} ${won(i.a)}원 ${i.in?'넣었어요':'뺐어요'}`}`:'저장했어요','되돌리기',undo(s))}
 if(k=='cs'){flush();const s=state(),n=SUBS.length;try{localStorage.setItem(OLD,JSON.stringify(dump()))}catch{}for(const x of SUBS){const r=M[L][x.w],i=mate(x,r);if(i&&!r.done)r.items.splice(r.items.indexOf(i),1)}SUBS.length=0;via='ok';shut();return toast(`구독 ${n}개를 비웠어요`,'되돌리기',undo(s))}
 if(k=='im')return read($('#bt').value);
 if(k=='im2'){flush();const s=JSON.stringify(dump()),h=P.hide,bk=P.bk;try{localStorage.setItem(OLD,s)}catch{}put(S.imp);S.at={};P.demo=false;P.hide=h;P.bk=Math.max(P.bk,bk);CL.force();S.imp=null;S.shown=0;via='ok';shut();flush();go('home');return toast(bad?`불러왔지만 이 ${PC.dev}에 저장하지 못했어요`:`불러왔어요. 이제 이 ${PC.dev}에 계속 저장돼요`,'되돌리기',()=>{put(norm(JSON.parse(s)));CL.force(0);S.shown=0;draw()})}
 if(k=='ke'){putAcct();back=state();return sheet('k:'+x)}
 const n=$('#sn').value.trim(),a=num($('#sa').value),dd=$('#sd').value.trim();if(!n){warn('이름을 적어주세요');return $('#sn').focus()}if(!a){warn('금액을 적어주세요');return $('#sa').focus()}if(dd&&!(num(dd)>=1&&num(dd)<=31)){warn('결제일은 1부터 31 사이로 적어주세요');return $('#sd').focus()}
 putSub();if(x=='new'){via='ok';shut();return dd&&CL.nudge?.()}back=state();sheet('s:'+x)}
/* 붙여넣거나 고른 백업을 읽어서, 바꾸기 전에 한 번 보여줘요 */
function read(t){if(!t.trim())return warn('백업한 내용을 붙여넣거나 파일을 골라주세요');try{S.imp=unpack(t)}catch(m){return warn(String(m))}sheet('im2')}
document.addEventListener('change',e=>{const t=e.target;
 if(t.id=='bf'&&t.files[0])t.files[0].text().then(read,()=>warn('파일을 읽지 못했어요'));
 else if(t.id=='kb'){t.dataset.me=$('#kw').dataset.c=1;tot()}
 else if(t.id=='xb'||t.id=='xt'){$('.warn',dlg)?.remove();tot()}
 else if(t.dataset.box){rebox(t.dataset.box,t.value);sheet('ac')}
 else if(t.dataset.name)t.value=N[t.dataset.name]});
/* 한 사람의 통장이면 그 사람 것으로 봐요 */
const own=ac=>BOX.j==BOX.e?'':W.find(w=>BOX[w]==ac);
/* 추가 입출금 한 건 저장. 새로 적으면 지금 보는 달에 넣어요 */
function putX(){const id=kind.slice(4),o=xAll().find(i=>i.id==id),io=$('[data-io][aria-pressed=true]',dlg).dataset.io=='in',ac=$('#xb').value,to=xTo()?$('#xt').value:'',i=o||{id:'x'+Date.now()},w=own(ac)||to&&own(to);
 Object.assign(i,{w:w||o?.w||(S.view=='log'&&S.seg!='all'?S.seg:P.me),n:to?'이체':$('#xn').value.trim()||(io?'추가 입금':'추가 출금'),a:num($('#xa').value),d:$('#xd').value,ac});if(io)i.in=true;else delete i.in;if(to)i.to=to;else delete i.to;if(!o)M[S.view=='log'?S.mi:L].ext.push(i);sortX();if(i.wait&&(!io||M.find(m=>m.ext.includes(i))[i.w].done))delete i.wait;return i}
/* 구독과 월급 정리의 금액을 맞춘다. 이미 끝낸 달은 건드리지 않아요 */
const mate=(s,r)=>r.items.find(i=>i.sid==s.id);
function putSub(){const o=SUBS[kind.split(':')[1]],w=$('[data-own][aria-pressed=true]',dlg).dataset.own,dd=num($('#sd').value),v={n:$('#sn').value.trim(),a:num($('#sa').value),w,day:dd>=1&&dd<=31?dd:0};
 const old=o&&!M[L][o.w].done&&mate(o,M[L][o.w]);if(old&&o.w!=w&&!M[L][w].done)M[L][o.w].items=M[L][o.w].items.filter(i=>i!=old);
 const s=Object.assign(o||{id:'n'+Date.now()},v);if(!o)SUBS.push(s);const r=M[L][w];if(!o){const i=r.items.find(i=>i.k=='same'&&!i.to&&!i.sid&&i.n==s.n);if(i)i.sid=s.id}if(r.done)return;const it=mate(s,r);if(it)Object.assign(it,{n:s.i||s.n,a:s.a});else if(!o||old)r.items.push(subIt(s))}
function putAcct(){const s=SUBS[kind.split(':')[1]],u=$('#lu').value.trim(),p=$('#lp').value;if(u)s.uid=u;else delete s.uid;if(p)s.pw=p;else delete s.pw}
const warn=s=>{let w=$('.warn',dlg);if(!w){w=document.createElement('p');w.className='warn';w.setAttribute('role','alert');$('.two',dlg).before(w)}w.textContent=s;w.scrollIntoView({block:'nearest'})};
/* 이번 달 정리에서 구독 항목을 고치면 구독 탭도 같이 바뀌어요 */
const twin=i=>S.pm==L&&i.sid&&SUBS.find(s=>s.id==i.sid);
const setv=(r,v)=>{const p=rec(),x=+r.slice(1);if(r=='s'){p.sal=v;for(const t of p.items)if(t.pct&&!t.hand)t.a=Math.round(v*t.pct/100)}else if(r=='b'){if(v)p.bal=v;else delete p.bal}else if(r[0]=='i'){const i=p.items[x],s=twin(i);i.a=v;if(s)s.a=v;if(i.pct)i.hand=true}else if(r[0]=='a'){AC[x].b=v-moved(AC[x])}};
let rn={};const setn=(r,v)=>{const x=+r.slice(1);if(r[0]=='a'){AC[x].n=v;return}const i=rec().items[x],o=i.n,s=twin(i),mk=MK.has(i.to)&&AC.find(a=>a.id==i.to);if(mk&&mk.n==(o.trim()||'새 자산'))mk.n=v.trim()||'새 자산';i.n=v;if(s){if(s.i)s.i=v;else s.n=v}if(o in BILL&&v){BILL[v]=BILL[o]}
 /* 이름을 고쳐도 공과금 목록의 자리는 그대로: 한 글자씩 고치는 동안은 처음 이름을 기준으로 해요 */
 const k=S.who+S.pm+r,b=ORD.bill;if(rn.k!=k||rn.v!=o||rn.s!=b.join('\n'))rn={k,o,l:[...b]};const l=[...rn.l],z=l.indexOf(rn.o);if(z>=0&&v&&!l.includes(v))l.splice(z,M.some(m=>W.some(w=>m[w].items.some(j=>j.n==rn.o)))?0:1,v);b.splice(0,b.length,...l);rn.v=v;rn.s=b.join('\n')};
/* 이름을 바꾸면 '지훈 통장'처럼 이름이 붙은 통장도 따라 바꿔요 */
const rename=(w,v)=>{const o=N[w];N[w]=v;for(const a of AC)if(a.n==o+' 통장')a.n=v+' 통장'};
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;$('#toast').hidden=true;if(S.view=='pay')delete rec().auto;
 if(d.name){const v=t.value.trim();if(v){rename(d.name,v);t.closest('.li').querySelector('.ic').textContent=[...v][0];for(const e of $$(`[data-me=${d.name}]`))e.textContent=v}return persist()}
 if(d.nm){setn(d.nm,t.value);if(!dlg.open)live();if(d.nm[0]=='a')for(const s of $$('[data-box]',dlg))s.innerHTML=opts(s.dataset.box);return persist()}
 if(d.day){const v=t.value;rec().items[d.day].d=v&&`${+v.slice(-5,-3)}.${v.slice(-2)}`;live();return persist()}if(!d.r)return;
 const tail=t.value.length-t.selectionEnd,v=Math.min(num(t.value),99999999999);t.value=d.r=='f'&&!t.value?'':won(v);const p=Math.max(t.value.length-tail,0);t.setSelectionRange(p,p);if(t.parentNode.dataset.v!=null)t.parentNode.dataset.v=t.value;if(d.r!='f')setv(d.r,v);else if($('#kw'))$('#kw').dataset.c=1;if(d.r=='s')rec().items.forEach((i,x)=>{const e=i.pct&&!i.hand&&$(`[data-r=i${x}]`);if(e)e.value=e.parentNode.dataset.v=won(i.a)});live();tot();persist()});
document.addEventListener('focusin',e=>{if(e.target.dataset?.r)setTimeout(()=>e.target.select(),0)});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!='Enter'&&e.keyCode!=13&&!(e.isComposing&&e.code=='Enter')||t.tagName!='INPUT')return;if(!PC.on)return t.blur();if(!e.repeat)/* 한글을 쓰던 중이면 글자가 다 들어간 다음에 */setTimeout(()=>PC.enter(t)||t.blur(),e.isComposing?30:0)});
if(Q.has('frame'))document.documentElement.classList.add('frame');
load();{const v=location.hash.slice(1);S.view=UI[v]&&v!='pay'||v=='pay'&&Q.has('frame')?v:'home';if(Q.get('who'))S.who=Q.get('who');S.day=today();if(asks())S.view='ask';render()}
solo();CL.start();SX.start();
if(S.lost)toast('저장된 내용을 읽지 못해서 예시를 보여드려요. 백업을 불러와 주세요','불러오기',()=>sheet('im'));
/* 처음 뜨는 타이틀 화면은 잠깐 보여주고 치워요 */
{const t=$('#title');if(t){if(Q.has('frame')&&!Q.has('title'))t.remove();else setTimeout(()=>t.remove(),1750)}}
