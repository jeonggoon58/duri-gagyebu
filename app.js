/* 둘이가계부: 화면과 계산. 금액은 여기 없고 window.DATA로 받아요. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const won=n=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('ko-KR');
const man=n=>Math.floor(Math.abs(n)/1e4).toLocaleString('ko-KR');
const mw=n=>n%1e4?won(n)+'원':man(n)+'만원';
const num=s=>+String(s).replace(/\D/g,'')||0;
const sum=(l,f)=>l.reduce((s,x)=>s+f(x),0),copy=o=>JSON.parse(JSON.stringify(o));
const {name:N,box:BOX,months:M,acc:AC,subs:SUBS}=window.DATA,W=['j','e'];
const K={plus:'월급 말고 들어온 돈',once:'이번 달에만 쓴 돈',half:'반반 내는 돈',same:'매달 그대로',vary:'달라진 돈',save:'모으는 돈'};
const ADD={plus:'들어온 돈 추가',once:'쓴 돈 추가',half:'반반 내는 돈 추가',same:'매달 나가는 돈 추가',save:'적금 추가'};
const Q=new URLSearchParams(window.OPT||location.search),L=M.length-1;
const S={me:Q.get('me')||'j',who:'',view:'home',from:'home',pm:L,mi:L,seg:'all',more:false,edit:false,snap:'',sent:{},dm:false,sx:null,openSent:false,shown:0};
S.who=S.me;if(Q.has('after'))M[L].j.done=true;if(Q.has('fresh'))M[L].j.done=M[L].e.done=false;

/* ── 계산 ── 쓴 돈 = 저축을 뺀 모든 지출, 모은 돈 = 번 돈 − 쓴 돈 */
function calc(r){const o={sal:r.sal,plus:0,half:0,same:0,vary:0,once:0,save:0};for(const i of r.items)if(i.in)o.plus+=i.a;else o[i.k]+=i.a;
 o.earn=o.sal+o.plus;o.spent=o.half+o.same+o.vary+o.once;o.kept=o.earn-o.spent;o.left=o.kept-o.save;return o}
const flow=(r,w,id)=>id==BOX[w]?calc(r).left:sum(r.items.filter(i=>i.k=='save'&&i.id==id),i=>i.a);
const done=(m,ws=W)=>ws.filter(w=>m[w].done);
const moved=(a,ms=M)=>sum(ms,m=>sum(done(m),w=>flow(m[w],w,a.id)));
const acs=()=>AC.map((a,x)=>({...a,x,d:moved(a,[M[L]]),v:a.b+moved(a)}));
const total=()=>sum(acs(),a=>a.v);
const next=(m,n=1)=>(m.m-1+n)%12+1;
const acn=id=>(AC.find(a=>a.id==id)||{}).n,saves=r=>[...new Set(r.items.filter(i=>i.k=='save').map(i=>i.id))];
/* 월급을 정리하고 나서 옮길 돈 */
const bills=(r,w)=>{const g=(...x)=>sum(r.items.filter(i=>x.includes(i.id)),i=>i.a),l=calc(r).left;
 return[...(w=='e'?[[N.j+' 통장','대출·이자·관리비',g('loan','rent','mng')]]:[]),['모임통장','공동생활비',g('live')],...saves(r).map(id=>[acn(id),'모으는 돈',flow(r,w,id)]),...(w=='j'?[['파킹통장','남은 돈',l]]:[])].filter(b=>b[2]>0)};
/* 보낸 표시는 통장 이름과 금액으로 기억해요. 금액이 바뀌면 다시 풀려요 */
const sk=(w,b)=>w+L+b[0]+b[1],was=(w,b)=>S.sent[sk(w,b)],sentOk=(w,b)=>was(w,b)===b[2];
/* 쓴 곳 나누기: 이름만 보고 자동으로 */
const CAT=[['가족','gift',/엄마|아빠|가족|부모|축의|부의|경조|명절/],['보험','shield',/보험/],['구독','play',/구독|월회비|스포츠|챗지피티|넷플릭스|아이클라우드|유튜브/],['집','home',/대출|이자|관리비|월세/],['생활비','basket',/생활비/],['공과금·통신','bolt',/가스|수도|전기|통신/],['기부','heart',/기부|후원/],['용돈','wallet',/용돈/],['장보기·간식','bag',/장$|배달|편의점|스타벅스|커피|아이스크림|마트/],['교통·차','car',/교통|주차|주유|택시|자동차/],['병원·약','cross',/메디|병원|의원|약국|치과/],['꾸밈','spark',/꾸밈|미용/]];
const cat=n=>CAT.find(c=>c[2].test(n))||['그 밖에','dots'];

/* ── 그림 조각 ── */
const G={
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
 dots:'<circle cx="5.5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="18.5" cy="12" r="2.2"/>'};
const svg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${G[k]}</svg>`;
const line=(p,c,w=24,s=2)=>`<svg class="${c}" viewBox="0 0 ${w} 24" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const CV=line('M3 6l6 6-6 6','cv',12),CK=line('M5 12.5l4.5 4.5L19 7.5','ckm',24,2.600),PLUS=line('M12 5v14M5 12h14','pl',24,2.600);
const tile=k=>`<span class="ic">${svg(k)}</span>`;
const SUBI=[['cloud',/클라우드|드라이브/],['spark',/챗|클로드|제미나이|지피티/],['play',/스포츠|넷플릭스|유튜브|티빙|디즈니|웨이브|왓챠/],['bag',/쿠팡|월회비|멤버십/],['dots',/묶음/]];
const mark=n=>{const m=SUBI.find(x=>x[1].test(n));return m?tile(m[0]):`<span class="ic p" aria-hidden="true">${esc([...n][0]||'')}</span>`};
const inp=(r,v,label,ro)=>{v=won(v);return ro?`<span class="n ro">${v}</span>`:`<span class="n" data-v="${v}"><input data-r="${r}" inputmode="numeric" autocomplete="off" value="${v}" aria-label="${esc(label)}"></span>`};
const seg=(o,on,k)=>`<span class="seg" role="group">${o.map(([v,t,ok])=>`<button data-${k}="${v}" aria-pressed="${v==on}">${t}${ok?CK+'<span class="sr">정리함</span>':''}</button>`).join('')}</span>`;

/* ── 화면 ── */
const rec=()=>M[S.pm][S.who],wait=()=>!rec().done&&S.who!=S.me&&!S.edit,lock=()=>(rec().done||S.who!=S.me)&&!S.edit;
/* 적금 통장에 실제로 쌓인 돈과, 이대로 넣었을 때의 앞날 */
function grow(){const f=M.findLastIndex(m=>done(m).length==2);if(f<0)return'';const m=M[f],ids=[...new Set(W.flatMap(w=>saves(m[w])))],per=sum(W,w=>calc(m[w]).save),bal=i=>sum(AC.filter(a=>ids.includes(a.id)),a=>a.b+moved(a,M.slice(0,i+1))),now=bal(f);if(now<=0)return'';
 const c=[];for(let i=Math.max(0,f-2);i<=f;i++)c.push({m:M[i].m,v:bal(i),on:i==f});const z=c.length;for(let i=1;c.length<6;i++)c.push({m:next(m,i),v:now+per*i,f:1});const end=c[5],hi=Math.max(...c.map(x=>x.v));
 return`<section class="card"><h2 class="tight">적금이 ${man(now)}만원 쌓였어요</h2><p class="why">${per?`매달 ${man(per)}만원씩 넣으면 ${end.m}월엔 ${man(end.v)}만원이에요`:'이번 달엔 넣은 돈이 없어요'}</p><div class="bars" role="img" aria-label="${m.m}월 ${man(now)}만원, ${end.m}월 예상 ${man(end.v)}만원">${c.map(x=>`<span class="${x.on?'on':x.f?'f':''}"><i style="--h:${(x.v/hi).toFixed(3)}"></i>${x.m}월</span>`).join('')}</div></section>`}
const UI={
home(){const m=M[L],me=S.me,ot=me=='j'?'e':'j',mine=m[me].done,both=mine&&m[ot].done,got=sum(done(m),w=>calc(m[w]).kept);
 const say=both?`이번 달에 <b>${won(Math.abs(got))}원</b> ${got<0?'줄었어요':'모았어요'}`:mine?`${N[ot]} 월급이 아직 빠져 있어요`:m[ot].done?`${N[me]} 월급이 아직 빠져 있어요`:`${m.m}월 월급을 정리할 차례예요`;
 const b=mine?bills(m[me],me):[],left=b.filter(x=>!sentOk(me,x)).length;
 return`<div class="page"><div class="top"><span class="logo">둘이가계부</span></div>
 <section class="card hero"><p>우리 총자산</p><h1 aria-label="${won(total())}원"><span data-tot></span>원</h1><p>${say}</p>${mine?'':`<button class="go" data-pay="${me}">${m.m}월 월급 정리하기</button>`}</section>
 ${!b.length?'':left||S.openSent?`<section class="card"><h2>${N[me]}${me=='j'?'이':'가'} 보낼 돈<small>${left?left+'곳 남음':'다 보냈어요'}</small></h2>${b.map((x,i)=>{const[n,t,a]=x,p=was(me,x);return`<button class="li ck" data-sent="${i}" aria-pressed="${p===a}"><span class="box">${CK}</span><span><b>${won(a)}원</b><small>${esc(n)} · ${p&&p!==a?won(p)+'원에서 바뀌었어요':t}</small></span></button>`}).join('')}</section>`
  :`<button class="card fold" data-unfold><span class="box on">${CK}</span>보낼 돈을 다 보냈어요${CV}</button>`}
 <section class="card"><h2>${m.m}월에 모은 돈${both?`<small>다음 정리 ${next(m)}월 ${window.DATA.payday}일</small>`:''}</h2>${W.map(w=>{const c=calc(m[w]);return`<div class="li"><span class="ic p" aria-hidden="true">${N[w][0]}</span><span>${m[w].done?`<b>${won(c.kept)}원</b>`:'<b>정리 전</b>'}<small>${N[w]}</small></span>${m[w].done?`<button class="pill" data-pay="${w}" aria-label="${N[w]} ${m.m}월 내역"><i>내역</i></button>`:''}</div>`}).join('')}</section>
 <section class="card"><h2>자산 목록<button class="tx" data-sheet="ac">금액 고치기</button></h2>${acs().map(a=>`<div class="li">${tile(a.ic)}<span><b>${won(a.v)}원</b><small>${esc(a.n)}</small></span>${a.d?`<em class="${a.d<0?'dn':''}">${a.d>0?'+':''}${won(a.d)}원</em>`:''}</div>`).join('')}</section>
 ${grow()}
 ${window.DATA.note?`<p class="cap">${window.DATA.note}</p>`:''}</div>`},

pay(){const w=S.who,r=rec(),ro=lock(),c=calc(r),m=M[S.pm],V=r.items.map((i,x)=>({...i,x})).filter(i=>i.k=='vary');
 return`<div class="pay"><div class="top"><button class="back" data-back aria-label="뒤로">${line('M10 3L2 12l8 9','',12,2.300)}</button>${seg(W.map(x=>[x,N[x],m[x].done]),w,'who')}</div>
 ${wait()?`<h1 class="say">${N[w]}${w=='j'?'은':'는'} 아직<br>월급 정리 전이에요</h1>`:`<h1 class="say">${S.pm<L?m.m+'월 ':''}${w!=S.me?N[w]+' ':''}월급 ${inp('s',r.sal,N[w]+' 월급',ro)}에서<br><b id="kp"></b> <span id="vb"></span></h1><button class="to" data-sheet="save"><span id="to"></span>${CV}</button>`}
 <h2>${wait()?'미리 채워 둔 금액':ro?'달마다 달라지는 돈':'달라진 것만 고쳐요'}${ro?'':'<button class="tx" data-sheet="memo">메모 붙여넣기</button>'}</h2>
 <div class="tiles">${V.map(i=>`<${ro?'div':'label'} class="tile"><small>${esc(i.n)}</small><span>${inp('i'+i.x,i.a,i.n,ro)}원</span></${ro?'div':'label'}>`).join('')}${ro?'':`<button class="tile plus" data-add="once">${PLUS}쓴 돈 추가</button>`}</div>
 <div class="more">${ro&&!c.plus?'':`<button data-sheet="plus">${K.plus}<b${c.plus?' class="up"':''}>${c.plus?'+'+won(c.plus)+'원':'없어요'}</b>${CV}</button>`}${['once','half','same'].map(k=>`<button data-sheet="${k}">${K[k]}<b><span data-out="${k}"></span>원</b>${CV}</button>`).join('')}</div></div>
 <div class="foot">${ro?`<button class="go soft" data-again>${wait()?N[w]+' 대신 정리하기':'다시 고치기'}</button>`:`<button class="go" data-finish>${r.done?'고친 대로 저장하기':'이대로 정리하기'}</button>`}</div>`},

log(){const m=M[S.mi],ws=S.seg=='all'?W:[S.seg],on=done(m,ws),off=ws.filter(w=>!m[w].done),T=(x,k)=>sum(done(x,ws),w=>calc(x[w])[k]);
 const head=`<div class="top"><span class="ttl">기록</span>${seg([['all','둘이'],...W.map(w=>[w,N[w]])],S.seg,'seg')}</div>`;
 const show=M,pad=Math.max(0,6-M.length),yr=m.y!=M.at(-1).y?m.y+'년 ':'',hi=Math.max(1,...show.map(x=>Math.max(T(x,'earn'),T(x,'spent'))));
 const bars=`<div class="mon">${show.map((x,i)=>{const sp=T(x,'spent'),kp=Math.max(0,T(x,'kept')),none=!done(x,ws).length;return`<button data-mi="${i}" aria-pressed="${i==S.mi}" aria-label="${x.m}월${none?' 정리 전':`, 쓴 돈 ${won(sp)}원, 모은 돈 ${won(T(x,'kept'))}원`}"><span class="${none?'no':''}">${kp?`<i class="k" style="--h:${(kp/hi).toFixed(3)}"></i>`:''}<i class="s" style="--h:${(sp/hi).toFixed(3)}"></i></span>${i&&x.m==1?String(x.y).slice(2)+'년 ':''}${x.m}월</button>`}).join('')}${Array.from({length:pad},(_,i)=>`<div aria-hidden="true"><span class="no"></span>${next(M[L],i+1)}월</div>`).join('')}</div>`;
 if(!on.length)return`<div class="page">${head}<section class="card hero"><p>${yr}${m.m}월에 쓴 돈</p><h1>정리 전이에요</h1>${M.some(x=>done(x,ws).length)?bars:''}${off.includes(S.me)&&S.mi==L?`<button class="go" data-pay="${S.me}">${m.m}월 월급 정리하기</button>`:''}</section></div>`;
 const sp=T(m,'spent'),pv=M[S.mi-1],df=pv&&done(pv,ws).length==on.length?sp-T(pv,'spent'):null,ex=T(m,'plus'),all=on.flatMap(w=>m[w].items.filter(i=>i.k!='save'&&!i.in&&i.a));
 const by=Object.values(all.reduce((o,i)=>{const c=cat(i.n);(o[c[0]]??={c,a:0,n:0}).a+=i.a;o[c[0]].n++;return o},{})).sort((a,b)=>b.a-a.a),cut=S.more||by.length<7?by:by.slice(0,5),earn=T(m,'earn');
 return`<div class="page">${head}
 <section class="card hero"><p><i class="dot s"></i>${yr}${m.m}월에 쓴 돈</p><h1>${won(sp)}원</h1><p>${off.length?`${N[off[0]]} 월급은 아직 빠져 있어요`:df==null?(sp>earn?'번 돈보다 더 썼어요':`번 돈의 ${Math.round(sp/earn*100)}%를 썼어요`):Math.abs(df)<1e4?'지난달과 비슷해요':`지난달보다 ${man(df)}만원 ${df>0?'더':'덜'} 썼어요`}</p>${bars}
 <div class="more"><div>${T(m,'kept')<0?'번 돈보다 더 쓴 돈':'<i class="dot k"></i>모은 돈'}<b>${won(Math.abs(T(m,'kept')))}원</b></div><button data-sheet="in">번 돈<b>${won(earn)}원</b>${CV}</button>${ex?`<button data-sheet="in">${K.plus}<b>${won(ex)}원</b>${CV}</button>`:`<div>${K.plus}<b>없어요</b></div>`}</div></section>
 <section class="card"><h2>쓴 곳</h2>${cut.map(({c,a,n})=>`<button class="li" data-sheet="c:${c[0]}">${tile(c[1])}<span><b>${won(a)}원</b><small>${c[0]}</small></span><em class="dn">${Math.round(a/sp*100)||'1 미만'}%</em></button>`).join('')}${cut.length<by.length?`<button class="wide" data-more>${by.length-cut.length}개 더 보기</button>`:''}</section>
 <section class="card"><h2>정리한 내용</h2><div class="more in">${on.map(w=>`<button data-pay="${w}" data-m="${S.mi}">${N[w]} ${m.m}월 정리${CV}</button>`).join('')}</div></section>
 ${window.DATA.note&&M.length>1?`<p class="cap">${window.DATA.note}</p>`:''}</div>`},

subs(){const l=SUBS.map((s,x)=>({...s,x})).sort((a,b)=>b.a-a.a),t=sum(l,s=>s.a);
 return`<div class="page"><div class="top"><span class="ttl">구독</span></div>
 <section class="card hero"><p>한 달 구독료</p><h1>${won(t)}원</h1><p>1년이면 <b>${won(t*12)}원</b>이에요</p></section>
 <section class="card"><h2>구독 ${l.length}개</h2>${l.map(s=>`<button class="li" data-sheet="s:${s.x}">${mark(s.n)}<span><b>${won(s.a)}원</b><small>${esc(s.n)}</small></span>${CV}</button>`).join('')}<button class="wide ac" data-sheet="s:new">${PLUS}구독 추가</button></section>
 <p class="cap">여기서 고치면 다음 월급 정리에 채워져요</p></div>`}};
/* 정리 화면에서 금액을 고칠 때마다 바뀌는 글자 */
function live(){if(S.view!='pay')return;const c=calc(rec());$$('[data-out]').forEach(e=>e.textContent=won(c[e.dataset.out]));
 if(!$('#kp'))return;$('#kp').textContent=won(Math.abs(c.kept))+'원';$('#vb').textContent=c.kept<0?'더 썼어요':'모았어요';
 const r=rec(),g=[...saves(r).map(id=>[(acn(id)||r.items.find(i=>i.id==id).n||'새 적금').replace(/통장|주택/g,'')||'적금',flow(r,S.who,id)]),[S.who=='j'?'파킹':'통장',c.left]],up=g.filter(x=>x[1]>0).map(([n,a])=>`${n} ${mw(a)}`).join(', '),dn=c.left<0?`${g.at(-1)[0]}에서 ${mw(-c.left)} 빼요`:'';
 $('#to').textContent=[up&&up+(dn?' 넣고':' 넣어요'),dn].filter(Boolean).join(' ')||'옮길 돈이 없어요'}
/* 비어 있거나 0원인 새 줄은 지운다 */
const tidy=()=>{for(const m of M)for(const w of W){const l=m[w].items=m[w].items.filter(i=>i.k!='once'&&!i.nw||i.a);for(const i of l)if(i.nw){if(!i.n.trim())i.n=i.in?'들어온 돈':i.k=='save'?'새 적금':'새 항목';if(i.k=='save'&&!acn(i.id))AC.push({id:i.id,n:i.n,b:0,ic:'coin'});if(i.k!='once')delete i.nw}}for(let i=AC.length;i--;)if(AC[i].nw&&!AC[i].b)AC.splice(i,1);else if(AC[i].nw&&!AC[i].n.trim())AC[i].n='새 자산'};

/* ── 그리기 ── */
const app=$('#app'),nav=$('#nav'),dlg=$('#dlg'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;dlg.addEventListener('click',()=>{});/* 아이폰은 이게 있어야 창 바깥을 누른 걸 알려줘요 */
function draw(keep){if(!dlg.open)tidy();document.body.dataset.view=S.view;app.innerHTML=UI[S.view]();nav.hidden=S.view=='pay';
 nav.innerHTML=[['home','자산','wallet'],['log','기록','cal'],['subs','구독','play']].map(([v,t,i])=>`<button data-tab="${v}"${v==S.view?' aria-current="page"':''}>${svg(i)}${t}</button>`).join('');
 live();if(!keep)scrollTo(0,0);{const e=$('.mon');if(e){e.scrollLeft=keep&&S.sx!=null?S.sx:1e6;e.onscroll=()=>S.sx=e.scrollLeft;S.sx=e.scrollLeft}}if(S.view=='home')count()}
function render(){document.startViewTransition&&!calm&&S.ready?document.startViewTransition(()=>draw()):draw();S.ready=1}
/* 총자산이 바뀐 만큼만 숫자가 올라가요 */
let raf;function count(){const to=total(),from=S.shown||to,el=$('[data-tot]'),put=v=>el.textContent=won(v);S.shown=to;cancelAnimationFrame(raf);put(to);if(calm||from==to)return;put(from);const t0=performance.now()+260,f=t=>{const x=Math.min(Math.max((t-t0)/1100,0),1);put(from+(to-from)*(1-(1-x)**4));if(x<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function go(v,push=1){S.view=v;if(push)try{history.pushState({v},'','#'+v)}catch{}render()}
/* 이미 끝낸 정리를 고치다가 저장하지 않고 나가면 원래대로 */
function leave(){if(!S.edit)return;S.edit=false;if(state()!=S.snap){restore(S.snap);toast('저장하지 않아서 원래대로 두었어요')}}
const pay=(w,m)=>{S.who=w;S.pm=m;S.from=S.view=='pay'?S.from:S.view;S.edit=false;go('pay')};
addEventListener('popstate',()=>{if(dlg.open){if(S.edit)via='x';out()}leave();const v=location.hash.slice(1);go(UI[v]?v:'home',0)});
let tt;const toast=(s,label,fn)=>{const t=$('#toast');t.innerHTML=`<span>${esc(s)}</span>${label?`<button>${label}</button>`:''}`;t.hidden=false;if(label)$('button',t).onclick=()=>{t.hidden=true;fn()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,label?6000:2600)};

/* ── 아래에서 올라오는 창 ── */
const two=(ok='완료',x='<button data-cancel>취소</button>')=>`<div class="two">${x}<button class="ok" ${ok=='완료'||ok=='닫기'?'data-close':'data-ok'}>${ok}</button></div>`;
const rows=(l,ro)=>l.map(i=>S.dm&&!ro?`<div class="row"><span>${esc(i.n||'이름 없음')}<small>${won(i.a)}원</small></span>${i.keep?'<small>월급 정리에 쓰여요</small>':`<button class="rm" data-rm="${i.r}" aria-label="${esc(i.n)} 지우기">지우기</button>`}</div>`:`<${ro?'div':'label'} class="row">${i.nw&&!ro?`<input class="nm" data-nm="${i.r}" placeholder="${i.ph}" aria-label="이름" autocomplete="off" value="${esc(i.n)}">`:`<span>${esc(i.n)}${i.d?`<small>${esc(i.d)}</small>`:''}</span>`}${inp(i.r,i.a,i.n||'금액',ro)}</${ro?'div':'label'}>`).join('');
const bar=(at,t,n)=>`<div class="add">${S.dm?'':`<button ${at}>${PLUS}${t}</button>`}${n?`<button class="q" data-dm>${S.dm?'다 지웠어요':'지우기'}</button>`:''}</div>`;
const used=id=>Object.values(BOX).includes(id)||M.some(m=>W.some(w=>m[w].items.some(i=>i.id==id)));
const SH={
 memo:()=>`<h2>메모 붙여넣기</h2><p class="why">메모장 내용을 그대로 붙여넣으면 항목에 맞춰 채워요</p><textarea id="memo" aria-label="메모" placeholder="월급 3,000,000&#10;가스요금 50,000&#10;택시비 12,000" autocomplete="off" spellcheck="false">${esc(S.memo||'')}</textarea>${two('채우기')}`,
 ac:()=>`<h2>자산 금액<b id="acs"></b></h2>${bar('data-addac','자산 추가',1)}${rows(acs().map(a=>({...a,a:a.v,d:'',r:'a'+a.x,ph:'자산 이름',keep:used(a.id)})).sort((a,b)=>!!b.nw-!!a.nw||(a.nw?b.x-a.x:0)))}${two()}`,
 in:()=>{const m=M[S.mi],on=done(m,S.seg=='all'?W:[S.seg]);return`<h2>${m.m}월에 번 돈<b>${won(sum(on,w=>calc(m[w]).earn))}원</b></h2>${rows(on.flatMap(w=>[{n:N[w]+' 월급',a:m[w].sal},...m[w].items.filter(i=>i.in).map(i=>({n:i.n,a:i.a,d:N[w]}))]),1)}${two('닫기','')}`},
 c:k=>{const m=M[S.mi],l=done(m,S.seg=='all'?W:[S.seg]).flatMap(w=>m[w].items.filter(i=>i.k!='save'&&!i.in&&i.a&&cat(i.n)[0]==k).map(i=>({n:i.n,a:i.a,d:[S.seg=='all'?N[w]:'',i.d].filter(Boolean).join(' ')}))).sort((a,b)=>b.a-a.a);return`<h2>${k}<b>${won(sum(l,i=>i.a))}원</b></h2>${rows(l,1)}${two('닫기','')}`},
 s:x=>{const s=SUBS[x]||{n:'',a:0};return`<h2>${SUBS[x]?'구독 고치기':'구독 추가'}${SUBS[x]?`<button class="tx del" data-del="${x}">삭제</button>`:''}</h2><label class="fd"><small>이름</small><input id="sn" autocomplete="off" value="${esc(s.n)}" placeholder="넷플릭스"></label><label class="fd"><small>한 달 금액</small><input id="sa" data-r="f" inputmode="numeric" autocomplete="off" value="${s.a?won(s.a):''}" placeholder="0"></label>${two('저장')}`}};
const list=k=>()=>{const r=rec(),ro=lock(),l=r.items.map((i,x)=>({...i,r:'i'+x,x,ph:i.in?'성과급, 용돈':k=='save'?'적금 이름':'이름'})).filter(i=>k=='plus'?i.in:i.k==k&&!i.in).sort((a,b)=>!!b.nw-!!a.nw||(a.nw?b.x-a.x:0)),c=calc(r);
 return`<h2>${K[k]}<b><span data-out="${k=='save'?'kept':k}"></span>원</b></h2>${k=='half'?`<p class="why">${S.who==S.me?'내':N[S.who]} 몫이에요. 둘이 합치면 <span id="hf"></span>원이에요</p>`:''}${ro?'':bar(`data-add="${k}"`,ADD[k],l.length)}${rows(l,ro)}${k=='save'?`<div class="row"><span>${S.who=='j'?'파킹통장':N.e+' 통장'}<small>남은 돈 자동</small></span><span class="n ro" id="lf">${won(c.left)}</span></div>`:''}${ro?two('닫기',''):two()}`};
for(const k in K)SH[k]=list(k);
let kind='',back='',via='';
const state=()=>JSON.stringify([M,AC,SUBS]);
function sheet(k){const[a,b]=k.split(':');kind=k;if(!dlg.open)S.dm=false;dlg.className=a+(a=='in'||a=='c'||K[a]&&lock()?' look':'');dlg.innerHTML=`<div class="sh" tabindex="-1" autofocus><i class="gr" aria-hidden="true"></i>${SH[a](b)}</div>`;dlg.setAttribute('aria-label',$('h2',dlg).firstChild.textContent);if(!dlg.open){back=state();dlg.showModal();dlg.scrollTop=0}live();tot()}
const tot=()=>{const e=$('#acs');if(e)e.textContent=won(total())+'원';const f=$('#lf');if(f)f.textContent=won(calc(rec()).left);const h=$('#hf');if(h)h.textContent=won(sum(W,w=>calc(M[S.pm][w]).half))};
const restore=s=>{const[m,a,u]=JSON.parse(s);M.splice(0,M.length,...m);AC.splice(0,AC.length,...a);SUBS.splice(0,SUBS.length,...u)};
/* 바깥을 누르거나 밀어서 닫으면 고친 대로 두고, 되돌릴 수 있게 알려줘요 */
function out(){if(kind.startsWith('s:')){const n=$('#sn').value.trim(),a=num($('#sa').value);if(n&&a)putSub();else if((n||a)&&!$('.warn',dlg))return save()}if(kind=='memo')S.memo=$('#memo').value;dlg.close()}
dlg.addEventListener('cancel',e=>{e.preventDefault();out()});
dlg.addEventListener('close',()=>{dlg.style.transform='';tidy();if(!via&&state()!=back){const s=back;toast('고친 대로 저장했어요','되돌리기',()=>{restore(s);draw(1)})}via='';draw(1)});
/* 창을 아래로 밀어서 닫기 */
let y0=null;dlg.addEventListener('touchstart',e=>{y0=dlg.scrollTop<=0&&!e.target.closest('textarea')?e.touches[0].clientY:null},{passive:true});
dlg.addEventListener('touchmove',e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;dlg.style.transform=d>0?`translateY(${d}px)`:''},{passive:true});
dlg.addEventListener('touchend',e=>{if(y0==null)return;const d=e.changedTouches[0].clientY-y0;y0=null;if(d>110)out();else dlg.style.transform=''});
/* 자판이 올라오면 창도 같이 올라가요 */
window.visualViewport?.addEventListener('resize',()=>document.documentElement.style.setProperty('--kb',Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px'));

/* ── 메모 읽기 ── */
const INC=/성과급|상여|보너스|인센티브|환급|들어온|받은|입금/;
function parse(t){const o=[];let sal=null;const A=t.split('\n').map(s=>s.trim()).filter(Boolean);
 A.forEach((l,i)=>{if(/^[<(]|합계|⇒|지출\s*정리|지출$/.test(l))return;
  if(l[0]=='↳'){for(const m of l.matchAll(/([\d,]{3,})\s*\(([^)]+)\)/g))o.push({n:m[2],a:num(m[1])});return}
  if(A[i+1]?.[0]=='↳')return;l=l.replace(/^[-–•·]\s*/,'');
  l=l.replace(/(\d[\d,]*(?:\.\d+)?)\s*만\s*원?(?!\d)/g,(_,a)=>won(a.replace(/,/g,'')*1e4)).replace(/\s\+\s+(?=\d)/,' +').replace(/([^\d\s,.:+−-])(\d{1,3}(?:,\d{3})+|\d{3,})/,'$1 $2');let m=l.match(/^(?:(?:\d{1,2}월\s*)?(?:월급|급여)\D*)?([\d,]{5,})\s*원?(?:\s*\(.*)?$/);if(m&&sal==null){sal=num(m[1]);return}
  let d='';l=l.replace(/^(\d{1,2})[./](\d{1,2})\s+/,(_,a,b)=>{d=a+'.'+b;return''});
  m=l.match(/^(.+?)(?:[\s:]+|(?=[-−]\s*\d|\+\d))([-−]|\+(?=\d))?\s*(\d{1,3}(?:,\d{3})+|\d{3,}|0)(?![\d월일만시.])\s*원?(.*)$/);if(!m)return;
  let a=num(m[3]);const x=m[4].match(/\(\+\s*(.+?)\s*([\d,]{4,})\s*원?\)/);if(x){a-=num(x[2]);o.push({n:x[1],a:num(x[2])})}o.push({n:m[1].trim(),a,d,in:m[2]=='+'||m[2]!='-'&&m[2]!='−'&&INC.test(m[1])})});return{sal,o}}
function fill(t){const p=rec(),{sal,o}=parse(t),z=s=>s.replace(/[\s·()]/g,''),used=new Set;if(!o.length&&sal==null)return false;
 if(sal!=null)p.sal=sal;p.items=p.items.filter(i=>i.k!='once'||i.nw);const base=p.items.slice();let hit=0,neu=0;const put=(i,r)=>{used.add(i);hit++;r.ok=1;i.a=r.a;};
 for(const r of o){const i=base.find(i=>!used.has(i)&&z(i.n)==z(r.n));if(i)put(i,r)}
 for(const r of o){if(r.ok)continue;const a=z(r.n),i=a.length>1&&base.find(i=>!used.has(i)&&(z(i.n).includes(a)||a.includes(z(i.n))||i.id=='mng'&&a.startsWith('관리비')));if(i)put(i,r);else{p.items.push({n:r.n,a:r.a,k:'once',id:'',d:r.d||'',in:!!r.in});neu++}}
 if(S.pm==L)for(const s of SUBS){const i=s.w==S.who&&mate(s,p);if(i)s.a=i.a}
 return[hit,neu]}

/* ── 누르기와 쓰기 ── */
document.addEventListener('click',e=>{if(e.target==dlg)return out();const b=e.target.closest('button');if(!b||b.closest('#toast'))return;$('#toast').hidden=true;const d=b.dataset,has=k=>k in d;
 if(has('close')){const z=[...(S.view=='pay'?rec().items:AC)].find(i=>i.nw&&i.n.trim()&&!(i.a??i.b));if(z&&!$('.warn',dlg))return warn(`'${z.n}' 금액이 비어 있어요. 이대로 완료하면 지워져요`);via='ok';dlg.close()}
 else if(has('cancel')){via='x';S.memo='';restore(back);dlg.close()}
 else if(has('ok'))save();
 else if(d.tab){if(d.tab==S.view)scrollTo({top:0,behavior:calm?'auto':'smooth'});else{S.mi=L;go(d.tab)}}
 else if(d.pay)pay(d.pay,+(d.m??L));
 else if(has('back')){leave();go(S.from)}
 else if(d.who){leave();S.who=d.who;draw()}
 else if(d.seg){S.seg=d.seg;draw(1)}
 else if(d.mi){S.mi=+d.mi;S.more=false;draw(1)}
 else if(has('more')){S.more=true;draw(1)}
 else if(d.sent){const x=bills(M[L][S.me],S.me)[d.sent],on=!sentOk(S.me,x);S.sent[sk(S.me,x)]=on?x[2]:0;S.openSent=false;b.setAttribute('aria-pressed',on);setTimeout(()=>S.view=='home'&&draw(1),260)}
 else if(has('unfold')){S.openSent=true;draw(1)}
 else if(d.sheet)sheet(d.sheet);
 else if(d.add){const k=d.add;if(!dlg.open)sheet(k);rec().items.push({n:'',a:0,k:k=='plus'?'once':k,id:k=='save'?'n'+Date.now():'',d:'',nw:1,in:k=='plus'});sheet(k);$('.nm').focus()}
 else if(has('dm')){S.dm=!S.dm;sheet(kind)}
 else if(d.rm){(d.rm[0]=='a'?AC:rec().items).splice(+d.rm.slice(1),1);sheet(kind);if(!$('.rm',dlg)){S.dm=false;sheet(kind)}}
 else if(has('addac')){AC.push({id:'n'+Date.now(),n:'',b:0,ic:'coin',nw:1});sheet('ac');$('.nm').focus()}
 else if(d.del){const s=state(),x=SUBS[d.del],n=x.n,r=M[L][x.w],i=mate(x,r);if(i&&!r.done)r.items.splice(r.items.indexOf(i),1);SUBS.splice(d.del,1);via='ok';dlg.close();toast(`${n} 구독을 지웠어요`,'되돌리기',()=>{restore(s);draw(1)})}
 else if(has('again')){S.edit=true;S.snap=state();draw(1)}
 else if(has('finish')){const ed=S.edit,old=rec().done,s=S.snap;tidy();rec().done=true;S.edit=false;go(ed&&old?S.from:'home');if(ed)old?toast('고친 내용을 저장했어요'):toast(`${N[S.who]} 월급을 대신 정리했어요`,'되돌리기',()=>{restore(s);draw(1)})}});
function save(){if(kind=='memo'){const s=back,r=fill($('#memo').value);if(!r)return $('#memo').value.trim()?warn('금액을 찾지 못했어요. 한 줄에 하나씩 "이름 금액"으로 적어주세요'):$('#memo').focus();via='ok';S.memo='';dlg.close();return toast(`${r[0]}개를 채웠어요${r[1]?`. 새로운 ${r[1]}개는 이번 달에만 쓴 돈에 넣었어요`:''}`,'되돌리기',()=>{restore(s);draw(1)})}
 const n=$('#sn').value.trim(),a=num($('#sa').value);if(!n){warn('이름을 적어주세요');return $('#sn').focus()}if(!a){warn('금액을 적어주세요');return $('#sa').focus()}putSub();via='ok';dlg.close()}
/* 구독과 월급 정리의 금액을 맞춘다. 이미 끝낸 달은 건드리지 않아요 */
const mate=(s,r)=>r.items.find(i=>i.k=='same'&&i.n==(s.i||s.n));
function putSub(){const o=SUBS[kind.split(':')[1]],v={n:$('#sn').value.trim(),a:num($('#sa').value),w:o?o.w:S.me},it=o&&mate(o,M[L][o.w]);
 const s=Object.assign(o||{},v);if(!o)SUBS.push(s);const r=M[L][s.w];if(r.done)return;if(it)Object.assign(it,{n:s.i||s.n,a:s.a});else r.items.push({n:s.i||s.n,a:s.a,k:'same',id:'',d:''})}
const warn=s=>{let w=$('.warn',dlg);if(!w){w=document.createElement('p');w.className='warn';w.setAttribute('role','alert');$('.two',dlg).before(w)}w.textContent=s};
const setv=(r,v)=>{const p=rec(),x=+r.slice(1);if(r=='s'){p.sal=v;}else if(r[0]=='i'){p.items[x].a=v;const s=S.pm==L&&SUBS.find(s=>s.w==S.who&&mate(s,p)==p.items[x]);if(s)s.a=v;}else if(r[0]=='a')AC[x].b=v-moved(AC[x])};
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;$('#toast').hidden=true;
 if(d.nm){const x=+d.nm.slice(1);(d.nm[0]=='a'?AC:rec().items)[x].n=t.value;return}if(!d.r)return;
 const tail=t.value.length-t.selectionEnd,v=Math.min(num(t.value),99999999999);t.value=d.r=='f'&&!t.value?'':won(v);const p=Math.max(t.value.length-tail,0);t.setSelectionRange(p,p);if(t.parentNode.dataset.v!=null)t.parentNode.dataset.v=t.value;setv(d.r,v);live();tot()});
document.addEventListener('focusin',e=>{if(e.target.dataset?.r)setTimeout(()=>e.target.select(),0)});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT')e.target.blur()});
if(Q.has('frame'))document.documentElement.classList.add('frame');
{const v=location.hash.slice(1);S.view=UI[v]?v:'home';if(Q.get('who'))S.who=Q.get('who');render()}
