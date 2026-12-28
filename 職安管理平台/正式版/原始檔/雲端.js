/* ---------- 正式版：和共用資料連線（取代「存在自己瀏覽器」的做法） ---------- */
const TKEY=KEY+'_key',PKEY=KEY+'_pend';
/* SV＝伺服器上的資料（每筆有版次）；SNAP＝畫面剛讀到時的內容，存檔時只送有改過的 */
let SV,SNAP,REV0=0,LN=0,LOGS=[],WV='',WBS=null,GRP={},SHEETD={},MSG='',TOK=load(TKEY,''),ADMK='',PEND=load(PKEY,null),BUSY=0,HOLD='',HOLDOK=0,READY=0,EP0=0,LERR='';
const svNew=()=>{SV={insp:new Map(),def:new Map(),vd:new Map(),kv:new Map()};REV0=LN=0;LOGS=[];WV=''};svNew();
const cp=x=>JSON.parse(JSON.stringify(x)),kv=(k,d)=>SV.kv.has(k)?cp(SV.kv.get(k).o.v):d;
function build(){const d=blank();['insp','def','vd'].forEach(t=>{d[t]=[...SV[t].values()].map(x=>cp(x.o))});d.log=LOGS.slice();d.loc=kv('loc',d.loc);d.qk=kv('qk',d.qk);d.ppl=kv('ppl',[]);d.pg=kv('pg',{});d.base=kv('base',{});
  SV.kv.forEach((x,k)=>{const m=/^(mr|duty):(.+)$/.exec(k);if(m)d[m[1]][m[2]]=cp(x.o.v)});const s=kv('dutyS',{d:{},g:{}});GRP=s.g;SHEETD=s.d;/* 網頁換過的日子（duty:日期）優先，其他照值星試算表 */d.duty=Object.assign(cp(s.d),d.duty);DB=d;SNAP=flat(d)}
function flat(d){const J=JSON.stringify,o={insp:{},def:{},vd:{},kv:{loc:J(d.loc),qk:J(d.qk),ppl:J(d.ppl),pg:J(d.pg),base:J(d.base)}};['insp','def','vd'].forEach(t=>d[t].forEach(x=>{o[t][x.id]=J(x)}));Object.keys(d.mr).forEach(k=>{o.kv['mr:'+k]=J(d.mr[k])});Object.keys(d.duty).forEach(k=>{if(!SHEETD[k]||dutyCh(k,d.duty[k]))o.kv['duty:'+k]=J(d.duty[k])});return o}
/* ---------- 值星換人：試算表有排的日子也能在網頁換，換過的以網頁為準 ---------- */
const sameW=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),dutyCh=(k,w)=>!!SHEETD[k]&&!sameW(w,SHEETD[k]);
const dutySet=(k,w)=>{w=[...new Set(w)];if(SHEETD[k]&&sameW(w,SHEETD[k]))w=cp(SHEETD[k]);if(w.length)DB.duty[k]=w;else delete DB.duty[k]};
const dutyWas=k=>dutyCh(k,DB.duty[k]||[])?`<small><b class="ng">已改</b>　原本：${E(SHEETD[k].map(dn).join('、'))}</small>`:'';
const wkD=a=>[0,1,2,3,4,5,6].map(i=>add(a,i)),wkN=a=>[...new Set(wkD(a).flatMap(x=>DB.duty[x]||[]))],wkL=()=>[0,1,2,3,4,5].map(i=>add(mon(today()),7*i)).filter(a=>wkN(a).length);
/* 先勾今天以後的日子；已經過去的日子要改，可以自己點 */
const wkFrom=n=>{ED.from=n;ED.to='';ED.days=wkD(ED.a).filter(x=>x>=today()&&(DB.duty[x]||[]).includes(n))},wkWeek=a=>{ED.a=a;const n=wkN(a);wkFrom(n.length===1?n[0]:'')};
function wkDlg(){const e=ED,t0=mon(today()),ch=(on,a,v,t)=>`<button class="chip ${on?'done':''}" aria-pressed="${!!on}" data-a="${a}" data-v="${E(v)}">${E(t)}</button>`,sec=(t,h)=>`<div><h3 class="h" style="margin:0 0 6px">${t}</h3><div class="chs">${h}</div></div>`,D=wkD(e.a).filter(x=>(DB.duty[x]||[]).includes(e.from)),busy=new Set(e.days.flatMap(x=>DB.duty[x]||[]));
  dlg('整週換人',sec('1. 哪一週',wkL().map(a=>ch(a===e.a,'wkA',a,(a===t0?'這週 ':a===add(t0,7)?'下週 ':'')+md(a)+'～'+md(add(a,6)))).join(''))+sec('2. 換掉誰',wkN(e.a).map(n=>ch(n===e.from,'wkF',n,dn(n))).join(''))
  +(e.from?sec('3. 哪幾天',D.map(x=>ch(e.days.includes(x),'wkX',x,md(x)+'（'+wd(x)+'）')).join(''))+sec('4. 換成誰',engL().filter(n=>!busy.has(n)&&n!==e.from).map(n=>ch(n===e.to,'wkT',n,dn(n))).join('')||'<span class="mu">名單上沒有其他人</span>')+'<div class="note">找不到名字的話，請先到後台管理的「檢查人」加入工程師。休假請自己看值星試算表，這裡不會提醒。</div>':'')
  +(e.to&&e.days.length?`<div class="card"><b>${e.days.map(md).join('、')}</b><br>${E(dn(e.from))} → <b>${E(dn(e.to))}</b></div>`:'')+'<button class="btn p" style="min-height:50px" data-a="wkOk">儲存</button>')}
const wkRe=()=>keepY(wkDlg);
function diffOps(){const N=flat(DB),L=[];Object.keys(N).forEach(t=>{const rev=id=>SV[t].has(id)?SV[t].get(id).rev:0;Object.keys(N[t]).forEach(id=>{if(N[t][id]!==SNAP[t][id])L.push({t,id,rev:rev(id),o:t==='kv'?{v:JSON.parse(N[t][id])}:JSON.parse(N[t][id])})});Object.keys(SNAP[t]).forEach(id=>{if(!(id in N[t]))L.push({t,id,rev:rev(id),o:null})})});return L}
function apply(r){WV=r.wv||'';if(r.same)return false;Object.keys(r.d).forEach(t=>r.d[t].forEach(([id,rev,o])=>{if(o)SV[t].set(id,{rev,o});else SV[t].delete(id)}));LOGS=LOGS.concat(r.log);LN=r.ln;REV0=r.rev;WBS=r.wb;build();return true}
/* 呼叫後端；app＝後端說不行（有原因），沒有 app＝網路問題 */
const call=(a,p,ms)=>new Promise((ok,no)=>{const T=setTimeout(()=>no(Error('連線太久沒有回應')),ms||90000),end=f=>x=>{clearTimeout(T);f(x)};if(navigator.onLine===false)return end(no)(Error('現在沒有網路'));
  google.script.run.withSuccessHandler(end(s=>{let o;try{o=JSON.parse(s)}catch(e){return no(Error('回應不完整'))}o.ok?ok(o):no(Object.assign(Error(o.err),{app:1,code:o.code}))})).withFailureHandler(end(()=>no(Error('連不上網路或 Google')))).api(JSON.stringify(Object.assign({a,k:TOK},p)))});
const wait=n=>new Promise(r=>setTimeout(r,n)),since=()=>({rev:REV0,ln:LN,wv:WV});
/* ---------- 存檔：只送有改的，存成功才顯示完成 ---------- */
function lay(h){let e=$('.sav');if(!h){if(e)e.remove();['#app','#dlg'].forEach(s=>{$(s).inert=false});return}if(!e){e=document.createElement('div');e.className='sav';e.setAttribute('role','alertdialog');e.setAttribute('aria-live','assertive');document.body.appendChild(e)}e.innerHTML='<div class="savb">'+h+'</div>';['#app','#dlg'].forEach(s=>{$(s).inert=true});const f=e.querySelector('button');if(f)f.focus()}
function save(){if(BUSY)return true;const ops=diffOps(),lg=DB.log.slice(LOGS.length).map(l=>({ref:l.ref,act:l.act,txt:l.txt}));if(!ops.length&&!lg.length)return true;
  PEND={rid:Date.now().toString(36)+Math.random().toString(36).slice(2,10).padEnd(8,'0'),ops,log:lg,who:ME.name,dr:DR?cp(DR):null};try{localStorage.setItem(PKEY,JSON.stringify(PEND))}catch(e){}HOLD='';HOLDOK=0;run();return true}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function small(b){const u=URL.createObjectURL(b);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,360/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await cvBlob(c)}finally{URL.revokeObjectURL(u)}}
async function run(){if(BUSY)return;BUSY=1;EP0++;const P=PEND;lay('<div class="spin"></div><b>儲存中…</b>');try{
    const ids=[...new Set(P.ops.filter(o=>o.t==='def'&&o.o).flatMap(o=>allP(o.o)))],up=[];for(const i of ids){const b=await ph('readonly',s=>s.get(i)).catch(()=>null);if(b)up.push([i,b])}
    for(const[n,[i,b]]of up.entries()){lay(`<div class="spin"></div><b>上傳照片 ${n+1}／${up.length}</b><span>請不要關掉網頁</span>`);const s=await small(b);await call('phUp',{id:i,f:await b64(b),s:await b64(s)});await ph('readwrite',o=>{o.put(b,'c:'+i);o.put(s,'t:'+i);o.delete(i)}).catch(()=>{})}
    if(up.length)lay('<div class="spin"></div><b>儲存中…</b>');let r;for(let n=0;;n++)try{r=await call('commit',Object.assign({rid:P.rid,ops:P.ops,log:P.log,who:P.who,ka:ADMK},since()));break}catch(e){if(e.code!=='busy'||n>2)throw e;await wait(1500)}
    apply(r);pendEnd();if(!$('.mask'))render();if(HOLD)toast(HOLD);if(HOLDOK)okShow();bg()
  }catch(e){BUSY=0;fail(e)}}
function pendEnd(){PEND=null;try{localStorage.removeItem(PKEY)}catch(e){}BUSY=0;lay('')}
async function fail(e){
  if(e.code==='login'){lay('');TOK='';put(TKEY,'');close();LERR='登入時間到了，請再輸入一次密碼，剛剛的資料會接著存。';return render()}
  if(e.code==='safe'){ADM=false;ADMK=''}
  if(e.app&&e.code!=='busy'){const m=e.message;try{apply(await call('pull',since()))}catch(x){}return lay(`<b>這次沒有存進去</b><span>${E(m)}</span><button class="btn p" data-sv="no">知道了</button>`)}
  lay(`<b>還沒有存進去</b><span>${E(e.message)}。資料還留在這台裝置，網路好了再按一次。</span><button class="btn p" data-sv="go">再試一次</button><button class="btn d" data-sv="no">放棄這次修改</button>`)}
/* 放棄：畫面回到伺服器上的內容；還沒送出的巡檢會回到暫存，不用重打 */
function giveUp(){const d=PEND&&PEND.dr;pendEnd();build();if(d&&!DR){DR=d;saveDR()}close();if(DR&&d)UI.tab='fill';render()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-sv]');if(!b)return;b.dataset.sv==='go'?run():giveUp()});
/* ---------- 讀取最新資料 ---------- */
const idle=()=>READY&&TOK&&!BUSY&&!PEND&&!ED&&!AN&&!$('.mask')&&document.visibilityState==='visible';
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
async function sync(a,p){const ep=EP0;const r=await call(a,Object.assign(since(),p));if(ep!==EP0||BUSY||ED||AN||$('.mask'))return null;const ch=!r.busy&&apply(r);if(a==='bg'&&!r.busy)MSG=r.msg||'';if(ch&&UI.tab!=='fill'&&!typing())render();return r}
let bgT;async function bg(p,n){clearTimeout(bgT);n=n||0;try{const r=await sync('bg',p||{});if(n<20&&(!r||r.busy||r.wb&&r.wb.wait))bgT=setTimeout(()=>bg(p,n+1),r&&!r.busy?800:4000);/* 滿 7 天就請後端備份，不影響畫面 */if(r&&r.bk)call('bk',{},36e4).catch(()=>{});return r}catch(e){expired(e)}}
function expired(e){if(e.code==='login'&&TOK){TOK='';put(TKEY,'');LERR=e.message;close();render()}}
const poll=()=>{if(idle())sync('pull').catch(expired)};setInterval(poll,60000);document.addEventListener('visibilitychange',poll);
async function boot(){render();if(!TOK)return;try{svNew();apply(await call('pull',{rev:0,ln:0}));READY=1;LERR='';render();trim();if(PEND)lay('<b>上次有資料還沒送出</b><span>可能是網路中斷或網頁被關掉。</span><button class="btn p" data-sv="go">現在送出</button><button class="btn d" data-sv="no">放棄這次修改</button>');else bg()}catch(e){if(e.code==='login'){expired(e);return}LERR=e.message;render()}}
/* ---------- 登入 ---------- */
function vLogin(){return TOK&&!LERR?'<div class="load">讀取資料中…</div>':`<div class="lgn"><div class="card stack"><h1>職安管理平台 ${EYES}</h1><div class="note">B・C基地　安衛巡檢</div>${LERR?`<div class="warn">${E(LERR)}</div>`:''}${TOK?'<button class="btn p" data-a="again">重新讀取</button>':'<label class="lb"><span class="req">密碼</span><input class="in" id="lp" type="password" autocomplete="current-password" autocapitalize="off"></label><button class="btn p" data-a="lgIn">進入</button><div class="note">不知道密碼請問職安人員。</div>'}</div></div>`}
let lgB=0;async function pwAsk(sel,need){const e=$(sel),v=e.value;if(!v)return toast('請輸入密碼')||null;if(lgB)return null;lgB=1;e.disabled=true;try{return(await call('login',{pw:v,need},40000)).k}catch(x){toast(x.message);return null}finally{lgB=0;if(e.isConnected){e.disabled=false;e.value='';e.focus()}}}
/* ---------- 照片：先看這台裝置有沒有，沒有才下載；畫面上用小圖，放大和列印用原圖 ---------- */
const INF={};
async function getPh(ids,s){const need=[],pre=s?'t:':'c:',K=i=>s?'t:'+i:i;for(const i of ids){if(urls[K(i)])continue;let b=await ph('readonly',o=>o.get(i)).catch(()=>null);if(!b)b=await ph('readonly',o=>o.get(pre+i)).catch(()=>null);if(b)urls[K(i)]=URL.createObjectURL(b);else if(TOK)need.push(i)}
  const W=[];for(const i of need)if(INF[K(i)])W.push(INF[K(i)]);const L=need.filter(i=>!INF[K(i)]),n=s?10:3;for(let a=0;a<L.length;a+=n){const G=L.slice(a,a+n),p=call('phGet',{ids:G,s:s?1:0}).then(async r=>{for(const i of G)if(r.ph[i]){const b=await(await fetch('data:image/jpeg;base64,'+r.ph[i])).blob();urls[K(i)]=URL.createObjectURL(b);await ph('readwrite',o=>{o.put(b,pre+i)}).catch(()=>{})}}).catch(()=>{}).finally(()=>G.forEach(i=>{delete INF[K(i)]}));G.forEach(i=>{INF[K(i)]=p});W.push(p)}await Promise.all(W)}
async function phUrl(id){if(!urls[id])await getPh([id],0);return urls[id]||''}
async function hydrate(root){const L=[...root.querySelectorAll('img[data-ph]')].filter(i=>!i.src);if(!L.length)return;const s=root.id!=='prt',K=i=>s?'t:'+i:i,ids=[...new Set(L.map(i=>i.dataset.ph))];const put1=async im=>{const u=urls[K(im.dataset.ph)];if(u&&!im.src){im.src=u;await im.decode().catch(()=>{})}};
  await Promise.all(ids.map((_,i)=>i%10?0:getPh(ids.slice(i,i+10),s).then(()=>Promise.all(L.map(put1)))));L.forEach(i=>{if(!i.src)i.replaceWith('照片讀不到')})}
/* 存在這台裝置的照片太多時，清掉已經在雲端的，還沒送出的不會動 */
const trim=()=>ph('readonly',s=>s.getAllKeys()).then(K=>{const c=(K||[]).filter(k=>/^[ct]:/.test(k));if(c.length>800)return ph('readwrite',s=>{c.forEach(k=>s.delete(k))})}).catch(()=>{});
/* ---------- 寫回原本試算表的狀態 ---------- */
const wbBar=()=>WBS&&WBS.fail.length?`<div class="wbn">有 ${WBS.fail.length} 次巡檢還沒寫回原本的試算表（這裡的資料已經存好）<button class="btn" data-a="wbL">看原因</button></div>`:'';
const wbDlg=()=>dlg('還沒寫回原本的試算表',`<div class="note">這裡的資料都存好了，只是原本的試算表還沒寫進去。</div><div class="li">${WBS.fail.map(f=>`<div><span class="x"><b>${E(f.t)}</b><small>${E(f.m)}</small></span><button class="btn" data-a="wbX" data-v="${E(f.id)}">改人工處理</button></div>`).join('')||'<div>全部都寫回了</div>'}</div><button class="btn p" style="min-height:50px" data-a="wbGo">全部重新寫回</button>`);
/* 後台的「試算表」：連結要職安密碼才拿得到，登出就清掉 */
let SHT=null,SHTB=0;const lnkB=(u,t,c)=>`<a class="btn ${c||''} abtn" href="${E(u)}" target="_blank" rel="noopener">${t}</a>`;
async function shtGet(){if(SHTB)return;SHTB=1;try{SHT=await call('wbLink',{ka:ADMK})}catch(e){SHT={err:e.message};if(e.code==='safe'){ADM=false;ADMK='';SHT=null;UI.tab='home';toast('請重新輸入職安密碼')}}SHTB=0;if(!$('.mask'))render()}
function vSht(){if(!SHT){shtGet();return'<div class="card empty">讀取中…</div>'}if(SHT.err)return`<div class="card stack"><b class="ng">${E(SHT.err)}</b><button class="btn" data-a="shtRe">重新讀取</button></div>`;const w=WBS,f=w?w.fail:[];
  return`<div class="card stack"><b>缺失改善統計表</b><div class="note">網頁填的巡檢會自動寫到「巡檢次數紀錄」。匯入的舊資料修改後不會寫過去。</div>${!SHT.src?'<div>還沒有連結</div>':(!w?'<div>自動寫回還沒有開啟</div>':f.length?`<div><b class="ng">有 ${f.length} 次還沒寫回</b></div><div class="li">${f.map(x=>`<div><span class="x"><b>${E(x.t)}</b><small>${E(x.m)}</small></span></div>`).join('')}</div>`:w.wait?`<div>正在寫回，還有 ${w.wait} 次</div>`:`<div><b style="color:#1f7a46">✓ 都寫回了</b></div>`)+(w&&w.last?`<div class="note">最近一次寫回：${E(w.last)}</div>`:'')+lnkB(SHT.src,'打開試算表','p')+(f.length?'<button class="btn" style="min-height:50px" data-a="wbGo">全部重新寫回</button>':'')}</div>
  <div class="card stack"><b>值星表</b><div class="note">只讀取。網頁上換的值星，還不會寫到這份表。</div>${SHT.duty?lnkB(SHT.duty,'打開試算表','p'):'<div>還沒有連結</div>'}</div>`}
/* 巡檢內容：這次寫到原表第幾列 */
const wbAt=i=>{if(!WBS||i.old)return'';const f=WBS.fail.find(x=>x.id===i.id),r=WBS.ok[i.id];return`<div class="wbr"><span>${f?'<b class="ng">還沒寫回原表</b>：'+E(f.m):r?'✓ 已寫回原表第 '+r+' 列':'等待寫回原表'}</span>${r&&!f?`<button class="btn" data-a="wbV" data-v="${i.id}">看原表</button>`:''}</div>`};
async function wbSee(id){dlg('看原表','<div class="empty">讀取中…</div>');const m=$('.mask .stack');let h;try{const r=await call('wbLink',{ka:ADMK,id});h=(r.row?`<div>這次巡檢在「巡檢次數紀錄」第 <b>${r.row}</b> 列。</div>`:'<div>找不到是哪一列，可能被刪除了，請打開試算表看看。</div>')+(r.src?lnkB(r.src,r.row?'打開原表第 '+r.row+' 列':'打開試算表','p'):'')}catch(e){if(e.code==='safe'){ADM=false;ADMK=''}h=`<b class="ng">${E(e.message)}</b>`}if(m&&m.isConnected)m.innerHTML=h}
async function wbSet(id,skip){lay('<div class="spin"></div><b>處理中…</b>');BUSY=1;let m='';try{await call('wbSet',{id,skip,ka:ADMK,who:ME.name})}catch(e){m=e.message;if(e.code==='safe'){ADM=false;ADMK=''}}BUSY=0;lay('');close();if(m)return toast(m);toast(skip?'已改成人工處理':'正在重新寫回…');bg()}
