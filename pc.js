/* ── PC 화면 ── 넓은 창에서 열면 왼쪽 메뉴와 두 칸짜리 화면으로 바꿔요. 계산, 저장, 맞추기는 폰과 똑같이 app.js와 share.js가 해요 */
const PC=(()=>{
const mq=matchMedia('(min-width:1000px)');
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
const TAB=[['home','자산','wallet'],['pay','월급 정리','coin'],['log','기록','cal'],['bill','공과금','bolt'],['subs','구독','play']],GEAR=()=>line('M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 13.500l1.600 1.300-2 3.400-2-.8a7.500 7.500 0 0 1-2.100 1.200L14.600 21h-4l-.4-2.300a7.500 7.500 0 0 1-2.100-1.200l-2 .8-2-3.400 1.700-1.300a7.600 7.600 0 0 1 0-3L4.100 9.300l2-3.400 2 .8a7.500 7.500 0 0 1 2.100-1.200L10.600 3h4l.3 2.500a7.500 7.500 0 0 1 2.100 1.200l2-.8 2 3.400-1.600 1.200a7.600 7.600 0 0 1 0 3z','',24,1.8);
const tab=(v,t,i)=>`<button data-tab="${v}"${v==S.view?' aria-current="page"':''}>${i}<span>${t}</span></button>`;
const side=()=>`<span class="logo">둘이가계부</span>${TAB.map(([v,t,i])=>tab(v,t,svg(i))).join('')}<div class="sd"><small>지금 쓰는 사람</small>${seg(W.map(w=>[w,N[w]]),P.me,'me')}${tab('set','설정',GEAR())}${CL.on?`<p class="cst">${CL.stat}</p>`:'<button class="lk" data-lk="in">폰과 연결하기</button>'}</div>`;
/* 정리하는 달 넘기기 */
const mon=()=>{const m=M[S.pm],b=(n,t,p)=>`<button data-pay="${S.who}" data-m="${S.pm+n}" aria-label="${t}"${M[S.pm+n]?'':' disabled'}>${line(p,'',12,2.3)}</button>`;return`<span class="ttl">월급 정리</span><span class="mnav">${b(-1,'이전 달','M9 6l-6 6 6 6')}<b>${m.y}년 ${m.m}월</b>${b(1,'다음 달','M3 6l6 6-6 6')}</span>`};
function dress(){const v=S.view,a=document.activeElement,f=nav.contains(a)&&(a.dataset.tab||a.dataset.me);
 nav.hidden=/^(start|ask)$/.test(v);nav.innerHTML=side();if(f)$(`[data-tab="${f}"],[data-me="${f}"]`,nav)?.focus({preventScroll:true});
 const h=$('.hero',app),n=$('.mon',app);if(h&&n){const l=el('div','hl',...[...h.children].filter(e=>e!=n));h.append(l,n);n.style.setProperty('--c',Math.min(12,Math.max(6,M.length)))}
 const p=$('.page',app);if(p&&v=='home')$('.logo',p).replaceWith(el('span','ttl','자산'));
 if(p&&/^(home|log|set)$/.test(v)){const c=[...p.children].filter(e=>!e.matches('.top,.hero')),l=c.filter(e=>e.dataset.col),r=c.filter(e=>!e.dataset.col);if(l.length&&r.length)p.append(el('div','cols',el('div','',...l),el('div','',...r)))}
 if(v!='pay')return;
 const y=$('.pay',app),t=$('.foot',app);
 if(y.matches('.qs')){if(t)y.append(t);const i=$('.qin input',y);if(i&&!dlg.open)setTimeout(()=>i.isConnected&&i.focus({preventScroll:true}));return}
 const k=$('.back',y);if(!steps().length)k.remove();$('.seg',y).insertAdjacentHTML('beforebegin',mon());
 for(const b of $$('[data-fold]',y))b.tabIndex=-1;
 const s=el('aside','ps',el('section','card sum',$('.say',y),$('#ks')),t,$('.opt',y));y.append(el('div','pg',el('div','pm',...$$('.grp:not(.kept)',y)),s))}
/* 엔터를 누르면 다음 칸으로 */
function enter(t){const b=t.closest('.ent')?$('.ent .go'):t.closest('.qin')?$('[data-next]'):0;if(b){/* 두 번 눌려도 다음 질문까지 넘어가지 않게 */if(!(performance.now()<S.tp))b.click();return true}
 const r=t.closest('.grp .row'),g=r?.closest('.grp');if(!r&&!t.closest('.sum'))return false;if(t.dataset.nm||t.dataset.day){$('[data-r]',r).focus();return true}
 const l=[...$$('.sum [data-r]'),...$$('.pay .grp:not(.kept) [data-r]')],n=l[l.indexOf(t)+1];if(g&&n?.closest('.grp')!=g&&rec().items[t.dataset.r.slice(1)]?.nw&&num(t.value))$('[data-add]',g).click();else if(n)n.focus();else($('[data-next]')||t)[$('[data-next]')?'focus':'blur']();return true}
mq.addEventListener('change',()=>draw(1));
return{dress,enter,get on(){return mq.matches},get dev(){return mq.matches?'PC':'폰'}}})();
