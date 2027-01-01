/* 둘이가계부: 구글 시트에 기록. 한 달이 끝나면 그달의 표를 내 구글 시트에 적어요.
   표의 모양은 여기서 정하고, 시트에 넣은 코드(GS)는 받은 대로 적기만 해요. 시트 주소는 이 폰에만 저장하고 보관함에는 보내지 않아요 */
const SX=(()=>{
const GK='duri-gagyebu.sheet',AT=/https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]{20,200}\/exec/,DOC=/^https:\/\/docs\.google\.com\/spreadsheets\//;
/* G: u 시트가 받는 주소, url 시트를 여는 주소, s 달마다 마지막으로 적은 내용의 표시, last 마지막으로 적은 달, e 못 적었음 */
let G=null,busy=false,tried=0;try{G=JSON.parse(localStorage.getItem(GK))}catch{}if(!G||!AT.test(G.u)||!G.s)G=null;
const keep=()=>{try{G?localStorage.setItem(GK,JSON.stringify(G)):localStorage.removeItem(GK)}catch{}};

/* ── 그달의 표 ── 앱과 같은 검정 바탕에 카드를 놓아요. 가로 25칸: 카드 넷이 나란하고, 둘씩 묶으면 반쪽 카드, 넷을 묶으면 넓은 카드 */
const X={bg:'#000000',card:'#151618',line:'#26282C',ink:'#FFFFFF',ink2:'#C3C6CB',sub:'#92969D',ac:'#2BE07F',tint:'#0F2A1B',red:'#FF7A6B',seg:'#3A3D42',mid:'#6B7078',band:'#1E2023',bar:'#1D9156'},NUM='#,##0',PCT='0%',DAY='m"월 "d"일"',GRID=[14,104,72,98,14],WIDTH=[18,...GRID,14,...GRID,14,...GRID,14,...GRID,18];
/* 반쪽 카드에서 글이 들어가는 여섯 칸. 오른쪽 카드는 12칸 뒤예요 */
const SLOT=[3,4,5,9,10,11];
const id=m=>`${m.y}-${String(m.m).padStart(2,'0')}`,serial=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5)};
const arrow=n=>n?`${n>0?'▲':'▼'} ${won(Math.abs(n))}`:'그대로예요',tone=(n,up=1)=>!n?X.sub:n*up>0?X.ac:X.red;
/* all: 숨긴 자산도 넣어서 계산해요. 숨김만 바꿨을 때 지난달을 다시 적지 않게, 바뀌었는지 볼 때만 써요 */
function page(i,all){
 const m=M[i],pm=M[i-1],on=done(m),A=x=>acsAt(x).map(a=>({...a,off:!all&&!!a.off})),tot=x=>sum(A(x).filter(a=>!a.off),a=>a.v),T=(x,k)=>sum(done(x),w=>calc(x[w])[k]);
 const same=!!pm&&on.length>0&&W.every(w=>pm[w].done==m[w].done);

 /* 칸 채우기: g 줄마다 높이와 칸, merge 합친 칸, line 밑줄 */
 const g=[],merge=[],line=[],row=(h=27)=>g.push({h,c:WIDTH.map(()=>({v:'',s:{}}))});
 const at=(r,c,v,s={})=>{const o=g[r-1].c[c-1];o.v=v??'';Object.assign(o.s,s)},paint=(r,c,w,k)=>{for(let x=c;x<c+w;x++)g[r-1].c[x-1].s.g=k},join=(r,c,w)=>merge.push([r,c,1,w]);
 /* 카드 한 줄: c [자리, 값, 모양], h 높이, u 밑줄, m [자리, 칸 수] 합치기, g 줄 바탕 */
 const card=(lines,c0,w,slot,r0,k)=>{lines.forEach((l,x)=>{const r=r0+x;paint(r,c0,w,k||X.card);if(!l)return;if(l.g)paint(r,c0+1,w-2,l.g);for(const[s,v,f]of l.c||[])at(r,slot(s),v,f);for(const[s,n]of l.m||[])join(r,slot(s),n);if(l.u)line.push([r,c0+1,w-2])})};
 const PAD={h:12},pad=l=>[PAD,...l,PAD],gapRow=(h=14)=>row(h);
 const lay=(cards)=>{const n=Math.max(...cards.map(([l])=>l.length)),r0=g.length+1;for(let x=0;x<n;x++)row(Math.max(...cards.map(([l])=>l[x]?l[x].h||27:0)));for(const[l,c0,w,slot,k]of cards)card([...l,...Array(n-l.length).fill(null)],c0,w,slot,r0,k);gapRow();return r0};
 const half=(l,r)=>lay([[pad(l),2,11,s=>SLOT[s]],[pad(r),14,11,s=>SLOT[s]+12]]),wide=l=>lay([[pad(l),2,23,s=>s]]);
 const head=(t,s)=>({h:34,c:[[0,t,{b:1,s:13}],...s?[s]:[]]}),HD={k:X.sub,s:9},RT={a:'right'},none=t=>({c:[[0,t,{k:X.sub}]]});

 /* ── 맨 위 ── */
 const last=M.slice(Math.max(0,i-11),i+1),L0=i-last.length+1,SA=last.map((_,x)=>tot(L0+x)),SV=k=>last.map(x=>T(x,k)),spark=(l,k)=>last.length>1&&Math.max(...l)>0?{l:[...Array(12-l.length).fill(0),...l.map(v=>Math.max(0,v))],o:[['charttype','column'],['ymin',0],['color',X.seg],['lastcolor',k]]}:'',bars=(l,mx,...k)=>({l,o:[['charttype','bar'],['max',mx],...k.map((c,x)=>['color'+(x+1),c])]});
 row(20);row(22);at(2,3,'둘이가계부',{k:X.ac,b:1,s:11});at(2,23,span(m),{k:X.sub,s:11,...RT});row(48);at(3,3,`${m.y}년 ${m.m}월`,{b:1,s:26});at(3,23,i==L?'아직 끝나지 않은 달이에요':`${N.j} · ${N.e}`,{k:X.sub,...RT});gapRow(12);
 const as=A(i),bf=pm&&A(i-1),nm=x=>acn(x)||as.find(a=>a.id==x)?.n||'지운 자산';
 /* 자산: 처음 금액은 지난달의 끝 금액이에요. 정리와 입출금 말고 달라진 만큼은 직접 고친 것이에요 */
 const AL=[...as.map(a=>{const x=net(m.ext,a.id),s=bf?bf.find(b=>b.id==a.id)?.v||0:a.v-a.d;return{...a,s,p:a.d-x,x,h:a.v-s-a.d}}),...(bf||[]).filter(b=>b.v&&!as.some(a=>a.id==b.id)).map(b=>({...b,s:b.v,p:0,x:0,h:-b.v,v:0}))];
 /* 남은 돈이 쌓이는 통장을 바꾸면 두 통장에 같은 금액이 엇갈려요. 직접 고친 것이 아니라서 제자리로 돌려요 */
 for(const g of[W,['j'],['e']]){const ws=g.filter(w=>m[w].done&&!m[w].hold),a=AL.find(a=>ws.length&&a.id==bx(m,ws[0])),l=sum(ws,w=>calc(m[w]).left),o=l&&a&&ws.every(w=>bx(m,w)==a.id)&&a.h==-l&&AL.find(o=>o.h==l);if(o){a.p-=l;a.h=0;o.p+=l;o.h=0}}
 const AS=k=>sum(AL.filter(a=>!a.off),a=>a[k]),end=AS('v'),up=end-AS('s');
 const e=T(m,'sal'),b=T(m,'bal'),src=b?'들어온 돈':'월급',sp=T(m,'spent'),kp=T(m,'kept'),df=k=>T(m,k)-T(pm,k),pc=(a,b)=>`${Math.round(a/b*100)}%`,no='정리 전';
 const kpi=[['총자산',end,`이달에 ${arrow(up)}`,tone(up),SA],['이달에 모은 돈',on.length?kp:no,e+b>0?`${src}의 ${pc(kp,e+b)}`:'',kp<0?X.red:X.ac,SV('kept')],['이달에 쓴 돈',on.length?sp:no,same?`지난달보다 ${arrow(df('spent'))}`:e+b>0?`${src}의 ${pc(sp,e+b)}`:'',same?tone(df('spent'),-1):X.sub,SV('spent')],['이달의 월급',on.length?e:no,b?`+ 용돈 잔액 ${won(b)}`:same?`지난달보다 ${arrow(df('sal'))}`:'',X.sub,SV('sal')]];
 lay(kpi.map(([t,v,d,k,l],x)=>[[{h:14},{h:24,c:[[0,t,{k:x?X.sub:X.ink2}]]},{h:42,c:[[0,v,{b:1,s:20,n:NUM,a:'left',...x?{}:{k:X.ac}}]],m:[[0,3]]},{h:22,c:[[0,d,{k,s:9}]]},...last.length>1?[{h:8},{h:38,c:[[0,spark(l,x>1?X.ink2:X.ac)]],m:[[0,3]]}]:[],{h:14}],2+x*6,5,s=>3+x*6,x?X.card:X.tint]));

 /* ── 두 사람의 지출 ── */
 const who=w=>{const r=m[w],c=calc(r);if(!r.done)return[{h:36,c:[[0,N[w],{b:1,s:15}]]},none('이달을 정리하지 않았어요')];
  const s=c.in>0&&c.spent>=0&&c.kept>=0,l=[{h:36,c:[[0,N[w],{b:1,s:15}],[5,c.sal,{b:1,s:12,n:NUM,...RT}],[4,'월급',{k:X.sub,...RT}]]},...c.bal?[{h:22,c:[[5,`+ ${next(m,11)}월 용돈 잔액 ${won(c.bal)}`,{k:X.sub,s:9,...RT}]]}]:[],{h:16,c:[[0,s?bars([c.spent,c.kept],c.in,X.mid,X.ac):'']],m:[[0,9]]},{h:26,c:[[0,`쓴 돈 ${won(c.spent)}${s?` · ${pc(c.spent,c.in)}`:''}`,{k:X.ink2}],[5,`모은 돈 ${won(c.kept)}${s?` · ${pc(c.kept,c.in)}`:''}`,{k:c.kept<0?X.red:X.ac,b:1,...RT}]]},{h:22,c:[[5,`저축·원금 ${won(c.save)} + 남은 돈 ${won(c.left)}`,{k:X.sub,s:9,...RT}]]}];
  for(const k in K){const it=r.items.filter(i=>i.k==k&&i.a);if(it.length)l.push({g:X.band,c:[[0,K[k],{k:X.ink2,b:1}],[5,sum(it,i=>i.a),{k:X.ink2,b:1,n:NUM,...RT}]]},...it.map(i=>{const t=typeOf(i),d=iso(i.d,m);return{u:1,c:[[0,i.n||'이름 없음'],[2,t=='out'?'':KT[t],{k:i.to?X.ac:X.sub,s:9,...RT}],[3,i.to?`→ ${nm(i.to)}${i.int?` (이자 ${won(spOf(i))})`:''}`:d?serial(d):'',{k:X.sub,s:9,n:DAY,a:'left'}],[5,i.a,{n:NUM,...RT}]]}}))}return l};
 half(...W.map(who));

 /* ── 추가 입출금, 총자산이 달라진 까닭 ── */
 const ex=m.ext.map((i,x)=>({...i,x})).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')||a.x-b.x),xt=io=>sum(ex.filter(i=>!i.wait&&!i.to&&!!i.in==io),i=>i.a);
 half([head('추가 입출금',ex.length?[5,`들어온 돈 ${won(xt(true))}  ·  나간 돈 ${won(xt(false))}`,{k:X.sub,s:9,...RT}]:0),...ex.length?ex.map(i=>({u:1,c:[[0,i.d?serial(i.d):'',{n:DAY,a:'left',k:X.sub}],[1,N[i.w],{k:X.sub}],[2,i.to?'이체':i.n||(i.in?'추가 입금':'추가 출금')],[3,i.to?`${nm(i.ac)} → ${nm(i.to)}`:nm(i.ac)+(i.wait?' (정리하면 더해져요)':''),{k:X.sub,s:9}],[5,i.to?i.a:i.in?`+${won(i.a)}`:`-${won(i.a)}`,{n:NUM,b:1,k:i.to?X.ink2:i.in?X.ac:X.ink,...RT}]]})):[none('이달에는 없어요')]],
  [head('총자산 변화'),...[['달을 시작할 때',AS('s')],['월급 정리로 쌓인 돈',AS('p'),1],['추가 입출금',AS('x'),1],['직접 고친 금액',AS('h'),1]].map(([t,v,d])=>({u:1,c:[[0,t,{k:X.ink2}],[5,d?(v>0?'+':v<0?'-':'')+won(Math.abs(v)):v,{n:NUM,b:1,k:!d?X.ink:!v?X.sub:v>0?X.ac:X.red,...RT}]]})),{h:36,c:[[0,'달을 마칠 때',{b:1}],[4,end,{n:NUM,b:1,s:14,k:X.ac,...RT}]],m:[[4,2]]}]);

 /* ── 자산 ── */
 const top=Math.max(1,...AL.map(a=>a.v)),chg=v=>v?(v>0?'+':'-')+won(Math.abs(v)):'-',ck=v=>({k:!v?X.sub:v>0?X.ac:X.red,...RT});
 wide([{h:34,c:[[3,'자산',{b:1,s:13}]]},{h:26,u:1,c:[[5,'처음 금액'],[9,'월급 정리'],[11,'추가 입출금'],[15,'직접 고침'],[17,'끝 금액'],[23,'달라진 금액']].map(([c,t])=>[c,t,{...HD,...RT}])},
  ...AL.length?AL.map(a=>({u:1,c:[[3,a.n+(a.off?' (숨김)':''),a.off?{k:X.sub}:{}],[5,a.s,{n:NUM,k:X.sub,...RT}],[9,chg(a.p),ck(a.p)],[11,chg(a.x),ck(a.x)],[15,chg(a.h),ck(a.h)],[17,a.v,{n:NUM,b:1,...a.off?{k:X.sub}:{},...RT}],[21,bars([Math.max(0,a.v)],top,a.off?X.seg:X.bar)],[23,chg(a.v-a.s),{b:1,...ck(a.v-a.s)}]],m:[[21,2]]})):[{c:[[3,'적은 자산이 없어요',{k:X.sub}]]}],
  {h:36,c:[[3,'총자산',{b:1}],[5,AS('s'),{n:NUM,b:1,k:X.ink2,...RT}],...[[9,'p'],[11,'x'],[15,'h']].map(([c,k])=>[c,chg(AS(k)),{b:1,...ck(AS(k))}]),[16,end,{n:NUM,b:1,k:X.ac,s:12,...RT}],[23,chg(up),{b:1,...ck(up)}]],m:[[16,2]]}]);

 /* ── 통계 ── */
 gapRow(10);row(40);at(g.length,3,'통계',{b:1,s:20});gapRow(8);
 const its=x=>done(x).flatMap(w=>x[w].items.map(i=>({...i,w,s:spOf(i)})).filter(i=>i.s)),grp=l=>l.reduce((o,i)=>{const k=cat(i)[0];o[k]=(o[k]||0)+i.s;return o},{}),I=its(m),Ip=same?its(pm):[],c1=grp(I),c0=grp(Ip),part=a=>sp>0?a/sp:'';
 const cs=[...new Set([...Object.keys(c1),...Object.keys(c0)])].sort((a,b)=>(a=='그 밖에')-(b=='그 밖에')||(c1[b]||0)-(c1[a]||0)),mx=Math.max(1,...Object.values(c1)),big=[...I].sort((a,b)=>b.s-a.s).slice(0,5);
 const by=(t,f,z)=>{const a=W.map(w=>sum(I.filter(i=>i.w==w&&f(i)),i=>i.s));return{u:1,c:[[0,t,z?{k:X.sub}:{}],[2,a[0],{n:NUM,k:X.sub,...RT}],[3,a[1],{n:NUM,k:X.sub,...RT}],[4,part(a[0]+a[1]),{n:PCT,k:X.sub,...RT}],[5,a[0]+a[1],{n:NUM,b:1,...z?{k:X.ink2}:{},...RT}]]}};
 half([head('지출 분류'),{h:24,u:1,c:[[3,'금액',{...HD,...RT}],[4,'비율',{...HD,...RT}],[5,same?'지난달보다':'',{...HD,...RT}]]},...cs.length?cs.map(k=>{const a=c1[k]||0,d=a-(c0[k]||0);return{u:1,c:[[0,k],[1,bars([Math.max(0,a)],mx,X.bar)],[3,a,{n:NUM,b:1,...RT}],[4,part(a),{n:PCT,k:X.sub,...RT}],[5,!same?'':d?arrow(d):'-',{k:tone(d,-1),s:9,...RT}]],m:[[1,5]]}}):[none('쓴 돈이 없어요')]],
  [head('구분별 지출'),{h:24,u:1,c:[[2,N.j],[3,N.e],[4,'비율'],[5,'합계']].map(([c,t])=>[c,t,{...HD,...RT}])},...Object.keys(K).map(k=>by(K[k],i=>i.k==k)),by('그중 공과금',isBill,1),by('그중 구독',i=>cat(i)[0]=='구독',1),{h:16},{...head('가장 큰 지출'),h:27},...big.length?big.map((i,x)=>({u:1,c:[[0,`${x+1}  ${i.n||'이름 없음'}`],[2,N[i.w],{k:X.sub,...RT}],[3,K[i.k],{k:X.sub,s:9}],[5,i.s,{n:NUM,b:1,...RT}]]})):[none('쓴 돈이 없어요')]]);

 /* 달마다: 두 달부터 그래프도 그려요 */
 const ms=last.map((x,y)=>({x,t:SA[y],c:L0+y?SA[y]-tot(L0+y-1):'',on:done(x).length})),ok=ms.filter(o=>o.on),av=k=>Math.round(sum(ok,o=>T(o.x,k))/ok.length),charts=[];let r1=0;
 if(ms.length>1){r1=lay([[pad([head('쓴 돈과 모은 돈'),{h:220}]),2,11,s=>SLOT[s]],[pad([head('총자산'),{h:220}]),14,11,s=>SLOT[s]+12]])}
 const th=wide([{h:34,c:[[3,'월별 흐름',{b:1,s:13}]]},{h:26,u:1,c:[[3,'달',HD],...[[5,ms.some(o=>T(o.x,'bal'))?'월급 + 용돈 잔액':'월급'],[9,'쓴 돈'],[11,'모은 돈'],[17,'모은 비율'],[21,'총자산'],[23,'지난달보다']].map(([c,t])=>[c,t,{...HD,...RT}])]},
  ...ms.map(({x,t,c,on})=>{const s=T(x,'in'),n={n:NUM,...RT};return{u:1,c:[[3,`${x.y}년 ${x.m}월`,x==m?{b:1}:{}],...on?[[5,s,n],[9,T(x,'spent'),n],[11,T(x,'kept'),{...n,b:1,k:T(x,'kept')<0?X.red:X.ac}],[15,s>0?bars([Math.max(0,T(x,'kept'))],s,X.bar):''],[17,s>0?T(x,'kept')/s:'',{n:PCT,...RT}]]:[[5,no,{k:X.sub,...RT}]],[21,t,{...n,b:1}],[23,c===''?'':chg(c),c===''?{}:ck(c)]],m:[[15,2]]}}),
  ...ok.length>1?[{h:36,c:[[3,'한 달 평균',{b:1,k:X.sub}],...[[5,'in'],[9,'spent'],[11,'kept']].map(([c,k])=>[c,av(k),{n:NUM,b:1,k:X.ink2,...RT}]),[17,av('in')>0?av('kept')/av('in'):'',{n:PCT,k:X.ink2,...RT}]]}]:[]])+2;
 /* 그래프가 카드를 다 덮어요. 구글 시트가 그래프에 두르는 테두리가 카드 윤곽이 돼요. chartArea를 넣으면 구글 시트가 그래프를 그리지 않아요 */
 if(r1){const f=c=>[th,c,ms.length+1,1],text={color:X.sub,fontSize:11},opt={width:627,height:276,backgroundColor:X.card,titleTextStyle:{color:X.ink,fontSize:17,bold:true},legend:{position:'none'},hAxis:{textStyle:text}},axis={textStyle:text,gridlines:{color:X.line},baselineColor:X.seg};
  /* 총자산 선은 가장 적은 달과 많은 달 둘레만 보여줘요 */
  const lo=Math.min(...SA),hi=Math.max(...SA),u=10**Math.floor(Math.log10(Math.max(hi-lo,Math.abs(hi)/50,10))),view={min:Math.floor((lo-u/4)/u)*u,max:Math.ceil((hi+u/4)/u)*u};
  charts.push({type:'COLUMN',r:r1,c:2,from:[f(3),f(9),f(11)],opt:{...opt,title:'쓴 돈과 모은 돈',vAxis:axis,isStacked:true,bar:{groupWidth:'36%'},colors:[X.mid,X.ac],legend:{position:'top',textStyle:{color:X.ink2,fontSize:11}}}},{type:'LINE',r:r1,c:14,from:[f(3),f(21)],opt:{...opt,title:'총자산',vAxis:{...axis,viewWindow:view},colors:[X.ac],lineWidth:3,pointSize:7}})}

 /* 같은 모양끼리 번호를 붙여서 짧게 보내요 */
 const look=[],no_={},num=s=>{const k=JSON.stringify([s.g||X.bg,s.k||X.ink,s.s||10,s.b?1:0,s.a||'left',s.n||'']);return no_[k]??=look.push(JSON.parse(k))-1};
 return{id:id(m),name:`${m.y}년 ${m.m}월`,rows:g.map(r=>r.c.map(c=>c.v)),at:g.map(r=>r.c.map(c=>num(c.s))),look,merge,line,lineColor:X.line,high:g.map(r=>r.h),width:WIDTH,bg:X.bg,ink:X.ink,tab:X.ac,font:'Noto Sans KR',charts}}
/* 적은 뒤로 달라졌는지 */
const mark=i=>{const s=JSON.stringify(page(i,1).rows);let h=0;for(let x=0;x<s.length;x++)h=Math.imul(h,31)+s.charCodeAt(x)|0;return h.toString(36)+'.'+s.length};

/* ── 보내기 ── */
async function post(u,o){const a=new AbortController,t=setTimeout(()=>a.abort(),60000);let j;try{j=await(await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({app:'duri-gagyebu',...o}),signal:a.signal,credentials:'omit',referrerPolicy:'no-referrer'})).json()}catch{throw'net'}finally{clearTimeout(t)}
 if(!j?.ok||!DOC.test(j.url))throw'code';return j}
const calmly=()=>!document.hidden&&!dlg.open&&S.view!='pay'&&Date.now()-tried>6e5;
/* 끝난 달 가운데 아직 안 적었거나 적은 뒤로 달라진 달을 적어요. now: 지금 달까지 바로 */
async function run(now){const g=G;if(!g||busy||S.off||P.demo||S.lost||CL.wait||!now&&!calmly())return;
 /* 직접 누르면 시트에서 지운 달도 다시 적어요 */
 if(now&&L){busy=true;try{const j=await post(g.u,{});if(g!=G)return;if(Array.isArray(j.have))for(const k in g.s)if(!j.have.includes(k))delete g.s[k]}finally{busy=false}}
 const l=M.map((m,i)=>({i,m:m.m,k:id(m),h:i<L?mark(i):''})).filter(o=>o.i<L?g.s[o.k]!=o.h:now).map(o=>({...o,p:page(o.i)}));if(!l.length)return;busy=true;
 try{for(const o of l){const j=await post(g.u,{page:o.p});if(g!=G)return;g.url=j.url;if(o.h)g.s[o.k]=o.h;g.last={m:o.m,t:Date.now()};delete g.e;keep()}
  if(!now&&/^(home|log|bill|subs)$/.test(S.view)&&!dlg.open&&$('#toast').hidden)toast(`${l.at(-1).m}월 내역을 구글 시트에 적었어요`)}
 catch(e){if(g==G){g.e=1;keep();tried=Date.now()}if(now)throw e}
 finally{busy=false;if(!now&&S.view=='set'&&!dlg.open&&document.activeElement?.tagName!='INPUT')draw(1)}}

/* ── 설정 화면과 창 ── */
const nextDay=()=>{const m=M[L],d=begin(m.y,m.m+1);return`${d.getMonth()+1}월 ${d.getDate()}일`};
const row=()=>P.demo?'':`<button data-sheet="gs">구글 시트에 기록<b class="sm">${!G?'':G.e?'아직 못 적었어요':`${nextDay()}에 적어요`}</b>${CV}</button>`;
const SAY={busy:'지금 적고 있어요. 잠시 뒤에 다시 눌러 주세요',wait:'함께 쓰는 내용을 아직 맞추지 못했어요. 이 창을 닫고 잠시 뒤에 다시 눌러 주세요',open:'시트에 닿지 못했어요. 인터넷 연결과 주소, 배포할 때 액세스 권한을 ‘모든 사용자’로 골랐는지 확인해 주세요',net:'시트에 닿지 못했어요. 인터넷 연결과 주소를 확인해 주세요',code:'시트가 받지 못했어요. 시트에 넣은 코드를 확인해 주세요'};
const SHEETS={gs:()=>G?`<h2>구글 시트에 기록</h2><div class="row"><span>마지막 기록</span><b>${G.last?(d=>`${d.getMonth()+1}월 ${d.getDate()}일`)(new Date(G.last.t)):'아직 없어요'}</b></div><div class="row"><span>다음 기록</span><b>${nextDay()}</b></div>${G.e?`<p class="warn">지난번에 못 적었어요. 앱을 열어 두면 다시 해 볼게요</p>`:''}<button class="wide ac" data-gs="now">지금 기록하기</button><button class="wide gy" data-gs="open">시트 열기</button>${two('닫기','<button data-gs="off">연결 끊기</button>')}`
 :`<h2>구글 시트에 기록</h2><p class="why">한 달이 끝나면 지출, 입출금, 자산, 통계를 표로 적어요</p><button class="wide gy" data-gs="copy">시트에 넣을 코드 복사</button>${fd('gu','웹 앱 주소','',raw+' inputmode="url" placeholder="https://script.google.com/"')}${two('연결하기')}`};
const wait=async(b,t,f)=>{if(b.disabled)return;const o=b.textContent;b.disabled=true;b.textContent=t;$('.warn',dlg)?.remove();try{await f()}catch(e){if(b.isConnected)warn(SAY[e]||SAY.code)}finally{if(b.isConnected){b.disabled=false;b.textContent=o}}};
const save=()=>{const u=$('#gu').value.normalize('NFKC').replace(/\s/g,'').match(AT)?.[0],b=$('.ok',dlg);if(!u){warn('구글 시트에서 받은 웹 앱 주소를 넣어 주세요');return $('#gu').focus()}
 return wait(b,'잠시만요',async()=>{const j=await post(u,{}).catch(e=>{throw e=='net'?'open':e});if(!b.isConnected)return;G={u,url:j.url,s:{}};tried=0;keep();sheet('gs')})};
const CLICK={async copy(b){flash(b,await clip(GS)?'복사했어요':'다시 눌러주세요')},
 now:b=>wait(b,'적는 중이에요',async()=>{if(busy)throw'busy';if(CL.wait)throw'wait';await run(1);if(b.isConnected){sheet('gs');flash($('[data-gs=now]',dlg),'적었어요')}}),
 open(){if(DOC.test(G.url))window.open(G.url,'_blank','noopener')},
 off(){const g=G;G=null;keep();via='ok';shut();toast('구글 시트 연결을 끊었어요','되돌리기',()=>{G=g;keep();draw(1)})}};
function start(){Object.assign(SH,SHEETS);const go=()=>setTimeout(run,5000);go();setInterval(run,60000);addEventListener('online',()=>{tried=0;go()});document.addEventListener('visibilitychange',()=>document.hidden||go())}

/* ── 구글 시트의 Apps Script에 붙여넣는 코드 ── */
const GS=`/**
 * 둘이가계부가 보낸 월말 기록을 이 시트에 적어요. 다른 파일은 보지 않아요.
 * @OnlyCurrentDoc
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = JSON.parse(e.postData.contents), book = SpreadsheetApp.getActiveSpreadsheet();
    if (p.app !== 'duri-gagyebu') throw 'form';
    if (p.page) write(book, p.page);
    return reply({ ok: true, url: book.getUrl(), have: book.getSheets().map(s => tag(s)).filter(Boolean) });
  } catch (x) {
    return reply({ ok: false, error: String(x) });
  } finally {
    lock.releaseLock();
  }
}
function doGet() { return reply({ ok: true }); }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

const memo = (s, k) => s.getDeveloperMetadata().find(d => d.getKey() === k), tag = s => { const d = memo(s, 'duri'); return d ? d.getValue() : ''; };
/* 글자는 늘 글자로만 적어요. 수식이나 날짜로 바뀌지 않아요 */
const spark = (l, o) => '=SPARKLINE({' + l.map(Number).join(',') + '},{' + o.map(x => '"' + x[0] + '",' + (typeof x[1] === 'number' ? x[1] : '"' + x[1] + '"')).join(';') + '})';
const cell = v => typeof v === 'number' ? v : typeof v === 'string' ? (v ? "'" + v : '') : spark(v.l, v.o);

function write(book, p) {
  const w = p.width.length, n = p.rows.length, all = book.getSheets();
  let s = all.find(x => tag(x) === p.id);
  if (!s) {
    /* 새 달이 맨 앞에 와요 */
    const older = all.findIndex(x => tag(x) && tag(x) < p.id), mine = all.map(tag);
    const at = older >= 0 ? older : mine.some(Boolean) ? mine.findLastIndex(Boolean) + 1 : 0;
    s = book.insertSheet(book.getSheetByName(p.name) ? p.name + ' 둘이가계부' : p.name, at);
    s.addDeveloperMetadata('duri', p.id);
    s.setHiddenGridlines(true);
    s.setTabColor(p.tab);
    s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).setBackground(p.bg).setFontColor(p.ink);
  }
  if (s.getMaxRows() < n) s.insertRowsAfter(s.getMaxRows(), n - s.getMaxRows());
  if (s.getMaxColumns() < w) s.insertColumnsAfter(s.getMaxColumns(), w - s.getMaxColumns());
  /* 표가 있는 칸만 새로 써요. 표 아래와 오른쪽에 따로 적은 메모와 그래프는 그대로 있어요 */
  const was = memo(s, 'duri-rows'), end = Math.min(s.getMaxRows(), Math.max(n, was ? Number(was.getValue()) : 0));
  if (was) was.setValue(String(n)); else s.addDeveloperMetadata('duri-rows', String(n));
  s.getCharts().filter(c => c.getContainerInfo().getAnchorColumn() <= w && c.getContainerInfo().getAnchorRow() <= end).forEach(c => s.removeChart(c));
  s.getRange(1, 1, end, w).breakApart().clear().setBackground(p.bg).setFontColor(p.ink);
  /* look: [바탕, 글자색, 크기, 굵게, 맞춤, 숫자 모양] */
  const look = f => p.at.map(r => r.map(x => f(p.look[x])));
  s.getRange(1, 1, n, w).setFontFamily(p.font).setVerticalAlignment('middle')
    .setBackgrounds(look(x => x[0])).setFontColors(look(x => x[1])).setFontSizes(look(x => x[2]))
    .setFontWeights(look(x => x[3] ? 'bold' : 'normal')).setHorizontalAlignments(look(x => x[4]))
    .setNumberFormats(look(x => x[5] || 'General')).setValues(p.rows.map(r => r.map(cell)));
  p.merge.forEach(x => s.getRange(x[0], x[1], x[2], x[3]).merge());
  p.line.forEach(x => s.getRange(x[0], x[1], 1, x[2]).setBorder(null, null, true, null, null, null, p.lineColor, SpreadsheetApp.BorderStyle.SOLID));
  p.width.forEach((x, i) => s.setColumnWidth(i + 1, x));
  for (let i = 0, k; i < n; i = k) {
    for (k = i + 1; k < n && p.high[k] === p.high[i]; k++);
    s.setRowHeightsForced(i + 1, k - i, p.high[i]);
  }
  p.charts.forEach(c => {
    const b = s.newChart().setChartType(Charts.ChartType[c.type]).setNumHeaders(1).setPosition(c.r, c.c, 0, 0);
    c.from.forEach(x => b.addRange(s.getRange(x[0], x[1], x[2], x[3])));
    Object.keys(c.opt).forEach(k => b.setOption(k, c.opt[k]));
    s.insertChart(b.build());
  });
  SpreadsheetApp.flush();
}
`;
return{row,start,save,run,has:k=>k in SHEETS,click:(k,b)=>CLICK[k]?.(b),_:{page,mark,GS,get G(){return G},set tried(v){tried=v}}}})();
