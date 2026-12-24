/* 工程師每日安全回報（單機測試版）：資料存在瀏覽器 localStorage，照片存在 IndexedDB，不上傳、不連接 AI */
(function(){
'use strict';
const VER='v0.3 · 2026/12/24',KEY='engr_test_v1',DKEY=KEY+'_draft',UKEY=KEY+'_me',PW='5678',PJ='平實安居（二期）';
const WX=['晴','多雲','陰','雨','大雨'],GEN='一般作業';
/* ---------- 預設清單（都可以在「後台管理」增減） ---------- */
const DP=['王○○','李○○','張○○','陳○○','林○○','黃○○','吳○○','周○○'],DV=['甲廠商','乙廠商','丙廠商','丁廠商'];
const DL=['B基地 第1區','B基地 第2區','B基地 第3區','C基地 第1區','C基地 第2區','C基地 第3區','鋼筋加工區','材料堆置區','大門出入口'];
/* 作業類型：[名稱, 檢查項目, 主要危害]；第一個是一般作業，其他都算高風險。內容是初稿，正式使用前要由職安確認 */
const DH=[
[GEN,['個人防護具（安全帽、安全鞋等）','作業環境整理、通道暢通','機具及延長線無破損'],'跌倒／刺割擦傷'],
['開挖及擋土支撐作業',['地盤及擋土設施','支撐構件與連接','監測數值及異常','開挖邊緣防護','上下設備','地下管線及鄰近構造物'],'墜落、滾落／物體倒塌、崩塌／衝撞'],
['吊掛作業',['吊車合格證、操作人員證照','吊具及鋼索檢查','吊鉤防滑舌片','吊掛範圍圈圍','指揮人員與警示'],'物體飛落／被撞／被夾'],
['高處作業／墜落風險作業',['工作平台及護欄','開口護蓋','安全網','安全帶及錨錠／母索','上下設備','工具及材料防掉落'],'墜落、滾落／物體飛落'],
['施工架組拆作業',['作業主管在場','構件無變形、鏽蝕','安全帶及母索','拆組範圍圈圍','繫牆桿或防倒措施'],'墜落、滾落／物體倒塌、崩塌'],
['動火作業（電焊、切割）',['動火許可','滅火器及監火人員','可燃物清除或隔離','氣體鋼瓶固定','電焊機防電擊裝置','護目鏡及防護手套'],'火災／爆炸／感電／灼傷'],
['局限空間作業',['進入許可','氣體測定（氧氣、可燃性及有害氣體）','持續通風','監視人員','救援設備','人員進出登記'],'缺氧／中毒／爆炸'],
['電氣作業',['斷電、上鎖掛牌','驗電確認','漏電斷路器','電線架高、無破損','絕緣防護具'],'感電／火災']];
/* 常用工項：[名稱, 作業類型, 示意圖, 機具, 安全設施重點] */
const DJ=[
['土方開挖出土','開挖及擋土支撐作業','dig','挖土機、卡車','作業區域管制、車輛進出引導'],
['鋼支撐吊放','吊掛作業','lift','吊車','吊掛範圍禁止人員進入'],
['連續壁施工','吊掛作業','wall','抓斗機、吊車','槽溝開口防護、作業區域管制'],
['鋼筋綁紮',GEN,'rebar','鋼筋彎曲機、切斷機','裸露鋼筋設保護套'],
['模板組立','高處作業／墜落風險作業','form','電鋸、手工具','工作平台及護欄'],
['混凝土澆置',GEN,'pour','泵浦車、振動棒','泵浦車支撐穩固、作業區域管制'],
['施工架搭設','施工架組拆作業','high','手工具','安全帶勾掛、下方圈圍'],
['電焊、切割','動火作業（電焊、切割）','hot','電焊機','滅火器放在作業點旁'],
['臨時電配線','電氣作業','elec','手工具','先斷電、掛牌再作業'],
['人孔、水箱內作業','局限空間作業','conf','送風機、氣體偵測器','先測氣體、全程通風'],
['防水、裝修',GEN,'fit','合梯、手工具','合梯符合規定、保持通風']];
const LI={jb:'常用工項',hz:'作業檢查項目',loc:'施工區域',vd:'工班（廠商）',ppl:'工程師'};
/* ---------- 小工具 ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>('0'+n).slice(-2),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const today=()=>iso(new Date()),D=s=>new Date(s+'T00:00:00'),add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>'日一二三四五六'[D(s).getDay()],md=s=>+s.slice(5,7)+'/'+ +s.slice(8),mdw=s=>md(s)+'（'+wd(s)+'）',roc=(s,k)=>s.slice(0,4)-1911+(k||'/')+s.slice(5).replace('-',k||'/');
const hm=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())},uid=()=>'J'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* ---------- 資料 ---------- */
const lists=()=>({ppl:DP.slice(),vd:DV.slice(),loc:DL.slice(),hz:DH.map(x=>({n:x[0],c:x[1].slice(),d:x[2]})),jb:DJ.map(x=>({n:x[0],r:x[1],a:x[2],m:x[3],k:x[4]}))});
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch(e){return f}};
const seed=d=>{if(d.seed)return d;d.seed=1;const mk=(i,z,t,p,e,o)=>{const x=DJ[i],h=DH.find(q=>q[0]===x[1]);return Object.assign({id:uid(),n:x[0],a:x[2],z,t,p,m:x[3],r:x[1],h:h[2],k:x[4],e,c:h[1].map(q=>({t:q,s:1})),f:'',fd:false},o)};
  const days=[];for(let s=add(today(),-1);days.length<3;s=add(s,-1))if(D(s).getDay())days.push(s);
  days.reverse().forEach((s,i)=>{const J=[mk(0,DL[2],DV[3],6+i,DP[0]),mk(1,DL[1],DV[1],5,DP[1]),mk(3,DL[4],DV[2],8,DP[4])];J[0].c[5].s=2;if(i===0)J.splice(1,1);
    if(i===1){J[1].c[3].s=0;J[1].f='吊掛範圍還沒圈圍';J[1].fd=true}
    d.rep[s]={wx:WX[i%3],who:DP[0],jobs:J,out:{t:'08:0'+(3+i),sig:''}};d.rep[s].out.sig=sig(d.rep[s])});return d};
const sig=r=>JSON.stringify([r.wx,r.who,r.jobs]);
const readDB=()=>seed(Object.assign({v:1,rep:{}},lists(),load(KEY,{})));
let DB=readDB(),DR=load(DKEY,null),ME=load(UKEY,{name:'',zoom:1}),ADM=false,ED=null;
const UI={tab:'home',d:'',av:'jb',chk:0,lim:60};
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('存不進去：瀏覽器的儲存空間不足或被關閉');return false}}
const save=()=>put(KEY,DB),saveDR=()=>DR?put(DKEY,DR):localStorage.removeItem(DKEY);
const day=()=>UI.d||today(),canEd=()=>day()>=today()||ADM;
/* 下一個工作天：通常是明天；明天是星期日就跳到星期一 */
const nx=()=>{const d=add(today(),1);return D(d).getDay()?d:add(d,1)},nxL=()=>nx()===add(today(),1)?'明天':'下週一',fut=d=>d>today();
const rep=d=>DB.rep[d]||{wx:'',who:DB.ppl.includes(ME.name)?ME.name:'',jobs:[]},mkRep=d=>DB.rep[d]||(DB.rep[d]=rep(d));
const hz=n=>DB.hz.find(x=>x.n===n),isR=j=>j.r!==GEN;
/* 工項狀態：有還沒改善的缺失→缺失；有沒確認的項目→未完成；全部不適用→不適用；其他→合格 */
const left=j=>j.c.filter(x=>!x.s).length,ok=j=>j.c.length-left(j),bad=j=>!!j.f&&!j.fd;
const st=j=>bad(j)?'f':left(j)||!j.c.length?'u':j.c.every(x=>x.s===2)?'n':'o';
const stT=j=>({f:'缺失待改善',u:j.c.length?'還有 '+left(j)+' 項沒確認':'沒有檢查項目',n:'不適用',o:'合格'}[st(j)]);
const sum=r=>{const n=k=>r.jobs.filter(j=>st(j)===k).length;return{p:r.jobs.reduce((a,j)=>a+ +j.p,0),n:r.jobs.length,r:r.jobs.filter(isR).length,b:r.jobs.filter(bad).length,o:n('o'),f:n('f'),u:n('u'),x:n('n')}};
const sumA=s=>'施工 '+s.p+' 人｜工項 '+s.n+' 項｜高風險 '+s.r+' 項｜待改善缺失 '+s.b+' 項',sumB=s=>'檢查：合格 '+s.o+'、缺失 '+s.f+'、未完成 '+s.u+'、不適用 '+s.x;
const defs=r=>r.jobs.filter(j=>j.f).map(j=>j.n+'－'+j.f+(j.fd?'（已改善）':'（待改善）'));
const outOk=r=>r.out&&r.out.sig===sig(r);
/* 同一天、同一區有兩個以上工項（只比對區域名稱，空格不算） */
const same=r=>{const M=new Map();r.jobs.forEach(j=>{const k=j.z.replace(/\s/g,'');M.has(k)?M.get(k).push(j):M.set(k,[j])});return[...M.values()].filter(L=>L.length>1).map(L=>L[0].z+'－'+L.map(j=>j.n+(isR(j)?'（'+j.r+'）':'')).join('、'))};
/* 最近一次有工項的回報，給「沿用」用 */
const prevD=()=>Object.keys(DB.rep).filter(d=>d<day()&&DB.rep[d].jobs.length).sort().pop();
const todo=(p,r)=>DB.rep[p].jobs.filter(j=>!r.jobs.some(x=>x.src===j.id||x.n===j.n&&x.z===j.z));
/* ---------- 照片（IndexedDB，做法和職安平台一樣） ---------- */
let idbP=null;const urls={};
const idb=()=>idbP||(idbP=new Promise((yes,no)=>{const q=indexedDB.open(KEY,1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error)}));
const phx=(m,f)=>idb().then(db=>new Promise((yes,no)=>{const t=db.transaction('p',m),q=f(t.objectStore('p'));t.oncomplete=()=>yes(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
async function phUrl(id){if(!urls[id]){const b=await phx('readonly',o=>o.get(id)).catch(()=>null);if(!b)return'';if(!urls[id])urls[id]=URL.createObjectURL(b)}return urls[id]}
/* 照片讀不到時，換回示意圖 */
const hydrate=root=>Promise.all([...root.querySelectorAll('img[data-ph]')].filter(i=>!i.src).map(async i=>{const u=await phUrl(i.dataset.ph);try{if(!u)throw 0;i.src=u;await i.decode()}catch(e){const t=i.parentNode&&i.parentNode.querySelector('.ptag');if(t)t.remove();i.outerHTML=ARTS.svg(i.dataset.art,i.dataset.sq)}}));
const pic=(j,sq)=>j.ph?`<img data-ph="${E(j.ph)}" data-art="${E(j.a)}"${sq?' data-sq="1"':''} alt="現場照片">`:ARTS.svg(j.a,sq);
async function shrink(file){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return await new Promise((yes,no)=>c.toBlob(b=>b?yes(b):no(Error('jpg')),'image/jpeg',.8))}finally{URL.revokeObjectURL(u)}}
/* 清掉沒有人用的照片；10 分鐘內的先留著，避免刪到另一個分頁正在填的 */
function phGC(){const T=(localStorage.getItem(KEY)||'')+(localStorage.getItem(DKEY)||'');phx('readwrite',o=>{const q=o.getAllKeys();q.onsuccess=()=>q.result.forEach(id=>{if(!T.includes('"'+id+'"')&&Date.now()-parseInt(id.slice(1,9),36)>6e5)o.delete(id)});return q}).catch(()=>{})}
/* ---------- 小元件 ---------- */
let tT;function toast(m){$$('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=m;document.body.appendChild(e);clearTimeout(tT);tT=setTimeout(()=>e.remove(),3200)}
let back=null,onYes=null,onPw=null;
function dlg(title,body,wide){const nw=!$('.mask');if(nw)back=document.activeElement;$('#dlg').innerHTML=`<div class="mask${nw?' mvin':''}"><div class="dlg${wide?' w':''}" role="dialog" aria-modal="true" aria-label="${E(title)}"><div class="dhd"><h2>${E(title)}</h2><button class="btn" data-a="close">✕ 關閉</button></div><div class="stack">${body}</div></div></div>`;hydrate($('#dlg'));const f=$('#dlg .af');if(f)f.focus()}
function close(){if(PV){URL.revokeObjectURL(PV.u);PV=null}$('#dlg').innerHTML='';ED=null;if(back&&back.isConnected)back.focus();back=null}
function ask(msg,yes,label,danger){onYes=yes;dlg('請確認',`<p style="margin:0;white-space:pre-wrap;font-size:16px;line-height:1.6">${E(msg)}</p><div class="acts"><button class="btn" data-a="close">取消</button><button class="btn ${danger?'d':'p'}" data-a="yes">${E(label||'確定')}</button></div>`)}
function needPw(fn){if(ADM)return fn();onPw=fn;dlg('輸入後台密碼',`<div class="note">後台管理、修改以前的回報要輸入密碼（測試版密碼：5678）。</div><input class="in af" id="pw" type="password" inputmode="numeric" autocomplete="off" aria-label="後台密碼"><button class="btn p" data-a="pw">確定</button>`)}
function saveFile(b,n){const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);toast('已下載 '+n)}
const opt=(L,v,first)=>(first!=null?`<option value="">${E(first)}</option>`:'')+L.map(x=>{const a=Array.isArray(x)?x:[x,x];return`<option value="${E(a[0])}"${a[0]===v?' selected':''}>${E(a[1])}</option>`}).join('');
/* 下拉選單：清單裡沒有的舊名字也要看得到；最後一項可以自己輸入 */
const pick=(L,v)=>opt((v&&!L.includes(v)?[v]:[]).concat(L),v,'請選擇')+'<option value="__new">＋ 自己輸入…</option>';
/* ---------- 畫面 ---------- */
const MOB=()=>matchMedia('(max-width:760px)').matches;
const tag=j=>`<span class="tag ${{f:'t-open',u:'t-late',n:'t-mu',o:'t-done'}[st(j)]}">${E(stT(j))}${j.c.length?' '+ok(j)+'/'+j.c.length:''}</span>`;
const sameBox=r=>same(r).map(x=>{const i=x.indexOf('－');return`<div class="wz"><b>${E(x.slice(0,i))} 同一天有 ${r.jobs.filter(j=>j.z.replace(/\s/g,'')===x.slice(0,i).replace(/\s/g,'')).length} 個工項</b><br>${E(x.slice(i+1))}<br>請先協調作業時間和管制範圍。</div>`}).join('');
function vHome(){const d=day(),r=rep(d),s=sum(r),T=d===today(),N=fut(d),ready0=T&&r.plan&&!r.out&&r.jobs.length&&r.jobs.every(j=>j.c.every(c=>!c.s)),ed=canEd(),p0=ed&&prevD(),p=p0&&todo(p0,r).length?p0:'',jobs=r.jobs.map(j=>`<button class="card eit" data-a="open" data-v="${E(j.id)}"><span class="pw">${pic(j)}</span><span><b>${E(j.n)}</b><small>${E(j.z)}｜${+j.p} 人｜${E(j.e)}</small>${N?'<span class="tag t-mu">當天早上再檢查</span>':tag(j)}</span></button>`).join('');
  const W=e=>UI.chk&&!e?' e':'';
  return`${T||N?`<div class="sg3">${[['','今天'],[nx(),nxL()]].map(x=>`<button class="${(x[0]||today())===d?'on':''}" aria-pressed="${(x[0]||today())===d}" data-a="goN" data-v="${x[0]}">${x[1]}${x[0]&&rep(x[0]).jobs.length?'（'+rep(x[0]).jobs.length+' 項）':''}</button>`).join('')}</div>`:''}<div class="card today"><div><b>${roc(d)}（${wd(d)}）</b><p>${N?(r.jobs.length?nxL()+'的工項排好了':'先排'+nxL()+'的工項'):!T?'以前的回報':ready0?'已先排好 '+r.jobs.length+' 個工項':!r.jobs.length?'今天還沒有工項':outOk(r)?'今天已產生回報 '+E(r.out.t):r.out?'內容有改過，請重新產生回報':'今天還沒產生回報'}</p><span class="note">${ready0?'請逐項確認檢查，再產生回報':'工項 '+s.n+' 項・施工 '+s.p+' 人・高風險 '+s.r+' 項'}</span></div><div class="acts">${T||N?'':'<button class="btn" data-a="toToday">回到今天</button>'}${N?'<button class="btn p" data-a="copyN">複製預告文字</button>':'<button class="btn p" data-a="tab" data-v="out">產生回報</button>'}</div></div>
  ${T||ed?'':'<div class="warn">以前的回報只能看，也可以重新產生。要修改請按這裡 <button class="lnk" data-a="unlock">輸入密碼</button></div>'}
  ${N?'':`<div class="card fg"><label class="lb"><span class="req">回報人</span><select class="in${W(r.who)}" data-r="who"${ed?'':' disabled'}>${pick(DB.ppl,r.who)}</select></label><label class="lb"><span class="req">天候</span><select class="in${W(r.wx)}" data-r="wx"${ed?'':' disabled'}>${opt(WX,r.wx,'請選擇')}</select></label></div>`}
  ${p?`<button class="btn" style="min-height:50px;font-size:16px" data-a="carry">沿用 ${mdw(p)} 的工項（${todo(p,r).length} 項）</button>`:''}
  ${sameBox(r)}<h3 class="h">${T?'今天':N?nxL():md(d)+' '}的工項${ed&&!MOB()?'<button class="btn p" data-a="addJ">＋ 加工項</button>':''}</h3>
  ${jobs?`<div class="ejs">${jobs}</div>`:`<div class="card empty">還沒有工項。${ed?'<br>按「沿用」帶入上一次的工項，或按「＋」新增。':''}</div>`}`}
function vJob(){const j=DR.j,W=e=>DR.chk&&!e?' e':'',F=(k,l,L,q)=>`<label class="lb"><span class="${q?'req':''}">${l}</span><select class="in${W(j[k])}" data-f="${k}">${pick(L,j[k])}</select></label>`,I=(k,l,n,q,x)=>`<label class="lb w"><span class="${q?'req':''}">${l}</span><input class="in${q?W(j[k]):''}" data-f="${k}" maxlength="${n}" value="${E(j[k])}"${x||''}></label>`;
  const N=fut(DR.date);return`${DR.date===today()?'':`<div class="warn">這是 ${mdw(DR.date)} 的工項${N?'，檢查和照片當天早上再做':''}</div>`}<div class="card fg">${DR.id?'':`<label class="lb w">從常用工項帶入<select class="in" data-jb>${opt(DB.jb.map((x,i)=>[String(i),x.n]),DR.jb,'請選擇（也可以直接在下面打字）')}</select></label>`}
  ${I('n','工項名稱',30,1)}${F('z','施工區域',DB.loc,1)}${F('t','工班（廠商）',DB.vd,1)}
  <label class="lb"><span class="req">人數</span><input class="in${W(+j.p>0)}" data-f="p" inputmode="numeric" maxlength="3" value="${E(j.p)}"></label>${F('e','主辦工程師',DB.ppl,1)}
  <label class="lb w"><span class="req">高風險作業</span><select class="in" data-f="r">${opt((hz(j.r)?[]:[j.r]).concat(DB.hz.map(x=>x.n)).map(n=>[n,n===GEN?'無（一般作業）':n]),j.r)}</select></label></div>
  ${N?'':`<div class="card phb"><span class="pw">${pic(j)}</span><div><b>現場照片</b><div class="note">${j.ph?'會取代圖卡和看板上的示意圖':'可以不放，會用示意圖'}</div><div class="acts"><label class="btn pick">${j.ph?'換一張':'拍照或選照片'}<input type="file" accept="image/*" data-pho></label>${j.ph?'<button class="btn d" data-a="phX">移除</button>':''}</div></div></div>`}
  <button class="card fold" data-a="fold" aria-expanded="${!!DR.op}"><span><b>其他資料</b><small>${DR.op?'機具、安全重點、主要危害、示意圖':E([j.m&&'機具：'+j.m,j.k&&'安全重點：'+j.k,j.h&&'主要危害：'+j.h].filter(Boolean).join('・')||'還沒填，可以不填')}</small></span><em>${DR.op?'收起 ▴':'展開 ▾'}</em></button>
  ${DR.op?`<div class="card fg">${I('m','施工機具',60)}${I('k','安全設施重點（會印在 A3 看板）',80)}${I('h','主要危害',80)}<label class="lb w">示意圖${j.ph?'（已放照片，不會用到）':''}<select class="in" data-f="a">${opt(ARTS.list,j.a)}</select></label></div>`:''}
  <h3 class="h">${E(isR(j)?j.r:'管制重點')}檢查${N?'<span class="tag t-mu">當天早上再檢查</span>':`<span class="tag ${left(j)||!j.c.length?'t-late':'t-done'}">${ok(j)}/${j.c.length}</span>`}</h3>
  <div class="card">${j.c.map((c,i)=>`<div class="eq"><span>${E(c.t)}${c.x?` <button class="lnk" data-a="cDel" data-v="${i}">刪除</button>`:''}</span>${N?'':`<button class="chip${c.s===1?' done':''}" aria-pressed="${c.s===1}" aria-label="${E(c.t)}：確認" data-a="ck" data-v="${i}">✔</button><button class="chip${c.s===2?' na':''}" aria-pressed="${c.s===2}" data-a="na" data-v="${i}">不適用</button>`}</div>`).join('')}
  <div class="eadd"><input class="in" id="cx" maxlength="60" placeholder="自己加一項檢查" aria-label="自己加一項檢查"><button class="btn" data-a="cAdd">加入</button></div></div>
  <div class="card fg"><label class="lb w">缺失（沒有就空白）<input class="in" data-f="f" maxlength="80" value="${E(j.f)}"></label><label class="ck w" id="fdb"${j.f.trim()?'':' hidden'}><input type="checkbox" data-fd${j.fd?' checked':''}>這個缺失已經改善</label></div>
  ${DR.id?'<button class="btn d" style="min-height:48px" data-a="jDel">刪除這個工項</button>':''}
  <div class="acts stick"><button class="btn" data-a="drop">取消</button><button class="btn p" data-a="jOk">儲存工項</button></div>`}
/* 還缺什麼就先說清楚；沒確認完仍然可以回報，只是會寫在圖卡上 */
function vOut(){const d=day(),r=rep(d),u=r.jobs.filter(j=>left(j)||!j.c.length),b=r.jobs.filter(bad);
  if(!r.jobs.length)return`<div class="card empty">${d===today()?'今天':mdw(d)}還沒有工項，先加工項才能產生回報。</div><button class="btn p" style="min-height:52px" data-a="tab" data-v="home">回到工項</button>`;
  return`${u.length||b.length?`<div class="warn">${u.map(j=>'「'+E(j.n)+'」'+E(j.c.length?'還有 '+left(j)+' 項沒確認':'沒有檢查項目')).concat(b.map(j=>'「'+E(j.n)+'」有缺失待改善')).join('<br>')}<br>可以先回報，圖卡和文字會寫清楚。</div>`:''}${outOk(r)?`<div class="note">${mdw(d)} 已在 ${E(r.out.t)} 產生過，內容沒有變動。</div>`:''}
  ${[['圖卡','一張圖，傳到 LINE 群組','製作','card'],['文字','貼到 LINE，內容和圖卡一樣','複製','copy'],['A3 看板','印出來，工程師親自簽名'+(r.jobs.length>11?'（共 '+Math.ceil(r.jobs.length/11)+' 張）':''),'列印','a3']].map((x,i)=>`<div class="card eo"><span class="tag t-done">${i+1}</span><div><b>${x[0]}</b><small>${x[1]}</small></div><button class="btn p" data-a="${x[3]}">${x[2]}</button></div>`).join('')}
  ${sameBox(r)}<h3 class="h">文字預覽</h3><div class="card etx">${E(txt(d,r))}</div>`}
function vLog(){const L=Object.keys(DB.rep).filter(d=>DB.rep[d].jobs.length).sort().reverse();if(!L.length)return'<div class="card empty">還沒有回報紀錄</div>';
  return`<div class="li">${L.slice(0,UI.lim).map(d=>{const r=DB.rep[d],s=sum(r);return`<button data-a="goD" data-v="${d}"><span class="x"><b>${roc(d)}（${wd(d)}）</b><small>工項 ${s.n} 項・${s.p} 人・高風險 ${s.r} 項・回報人 ${E(r.who)||'未填'}</small></span>${s.b?`<span class="tag t-open">缺失 ${s.b}</span>`:s.u&&!fut(d)?`<span class="tag t-late">未完成 ${s.u}</span>`:''}<span class="tag ${fut(d)?'t-mu':outOk(r)?'t-done':'t-wait'}">${fut(d)?'預排':outOk(r)?'已產生':'未產生'}</span></button>`}).join('')}</div>${L.length>UI.lim?'<button class="btn" data-a="moreL">顯示更多</button>':''}`}
const vMore=()=>`<div class="li"><button data-a="tab" data-v="adm"><span class="x"><b>後台管理</b><small>增減工項、檢查項目、區域、廠商、工程師（要密碼）</small></span>›</button><button data-a="tools"><span class="x"><b>工具</b><small>字體大小、版本</small></span>›</button></div><h3 class="h">測試資料</h3><div class="note">現在的工程師、廠商和前 3 天的回報都是假的，只是讓你試用。</div><button class="btn d" style="min-height:50px" data-a="wipe">清除回報，重新放示範資料</button>`;
function vAdm(){const k=UI.av,L=DB[k];return`<div class="qk">${Object.keys(LI).map(x=>`<button class="chip${k===x?' done':''}" data-a="av" data-v="${x}">${LI[x]}</button>`).join('')}</div>
  <div class="note">${{jb:'選了常用工項，會自動帶入作業類型、機具和安全重點。',hz:'選了高風險作業，會自動帶出這裡的檢查項目。目前內容是初稿，正式使用前請職安確認。',loc:'填工項時可以選的區域。',vd:'填工項時可以選的工班或廠商。',ppl:'回報人和主辦工程師都從這裡選。'}[k]}修改清單不會影響以前的回報。</div>
  <button class="btn p" style="min-height:50px" data-a="aEd" data-v="-1">＋ 新增${LI[k]}</button>
  <div class="li adm">${L.map((x,i)=>{const o=typeof x==='object',f=k==='hz'&&i===0;return`<div><span class="x"><b>${E(o?x.n:x)}</b>${o?`<small>${E(k==='hz'?x.c.length+' 項檢查':x.r)}</small>`:''}</span><span class="ab">${f?'':`<button class="btn" aria-label="往上移" data-a="aUp" data-v="${i}"${i<(k==='hz'?2:1)?' disabled':''}>↑</button>`}<button class="btn" data-a="aEd" data-v="${i}">修改</button>${f?'':`<button class="btn d" data-a="aDel" data-v="${i}">刪除</button>`}</span></div>`}).join('')}</div><button class="btn" data-a="lock">登出後台</button>`}
function admDlg(){const k=ED.k,v=ED.v,nw=ED.i<0;dlg((nw?'新增':'修改')+LI[k],`<label class="lb"><span class="req">名稱</span><input class="in af" id="an" maxlength="${k==='ppl'?12:30}" value="${E(v.n)}"${k==='hz'&&ED.i===0?' disabled':''}></label>${k==='hz'?`<label class="lb"><span class="req">檢查項目（一行寫一項）</span><textarea class="in" id="ac" rows="7">${E(v.c.join('\n'))}</textarea></label><label class="lb">主要危害<input class="in" id="ad" maxlength="80" value="${E(v.d)}"></label>`:k==='jb'?`<label class="lb">高風險作業<select class="in" id="ar">${opt(DB.hz.map(x=>[x.n,x.n===GEN?'無（一般作業）':x.n]),v.r)}</select></label><label class="lb">示意圖<select class="in" id="aa">${opt(ARTS.list,v.a)}</select></label><label class="lb">施工機具<input class="in" id="am" maxlength="60" value="${E(v.m)}"></label><label class="lb">安全設施重點<input class="in" id="ak" maxlength="80" value="${E(v.k)}"></label>`:''}<button class="btn p" style="min-height:50px" data-a="aOk">儲存</button>`)}
const V={home:vHome,job:vJob,out:vOut,log:vLog,more:vMore,adm:vAdm},TT={home:'每日回報',job:'填工項',out:'產生回報',log:'回報紀錄',more:'更多',adm:'後台管理'};
const IC={home:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',log:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h6"/>',out:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',more:'<path d="M5 12v.01M12 12v.01M19 12v.01" stroke-width="3.5"/>'};
/* ---------- 動態效果（和職安平台一樣） ---------- */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const EYES='<span class="eyes" aria-hidden="true"><span class="eye"><span class="pup"></span></span><span class="eye"><span class="pup"></span></span></span>';
let lastV='',inT;
function motion(){const go=UI.tab!==lastV;lastV=UI.tab;clearTimeout(inT);$('#app').classList.toggle('mvin',go);if(go)inT=setTimeout(()=>$('#app').classList.remove('mvin'),800);eyeQ()}
function okShow(){if(calm())return;$$('.okv').forEach(x=>x.remove());const e=document.createElement('div');e.className='okv';e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 48 48"><path d="M14 25l7 7 14-15"/></svg>';document.body.appendChild(e);setTimeout(()=>e.remove(),1100)}
let EP=null,eR=0,eT;
function eyeLook(){$$('.eye').forEach(e=>{const p=e.firstElementChild;if(!EP){p.style.animation='';p.style.transform='';return}const b=e.getBoundingClientRect(),dx=EP[0]-(b.left+b.width/2),dy=EP[1]-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(4.5,d/12);p.style.animation='none';p.style.transform='translate('+(dx/d*k).toFixed(1)+'px,'+(dy/d*k).toFixed(1)+'px)'})}
function eyeQ(){if(!eR)eR=requestAnimationFrame(()=>{eR=0;eyeLook()})}
const eyeAt=ev=>{clearTimeout(eT);EP=[ev.clientX,ev.clientY];eyeQ();if(ev.pointerType!=='mouse')eT=setTimeout(()=>{EP=null;eyeQ()},1500)};
document.addEventListener('pointermove',eyeAt);document.addEventListener('pointerdown',eyeAt);
document.documentElement.addEventListener('mouseleave',()=>{EP=null;eyeQ()});
document.addEventListener('touchstart',()=>{},{passive:true}); /* iPhone 要有這行，按下的效果才會出現 */
function render(){if(UI.tab==='job'&&!DR||UI.tab==='adm'&&!ADM)UI.tab='home';if(UI.d===today()||UI.d>nx())UI.d='';const m=MOB(),t=UI.tab,on=t==='job'?'home':t;document.body.classList.toggle('m',m);
  $('#app').innerHTML=`<div class="test">${m?'測試版：資料只存在這支手機':'單機測試版：資料只存在這台裝置的瀏覽器，不會上傳'}</div>
  <header class="full"><b style="font-size:19px;color:#0b5f66">工程師每日安全回報</b>${EYES}<span class="sub">B・C基地</span><div style="flex:1"></div><button class="hb" data-a="tools">工具 ⋯</button></header>
  <div class="mh"><div class="mt"><span class="tt">${t==='job'&&!DR.id?'加工項':TT[t]}</span>${EYES}<button class="tl" data-a="tools">工具 ⋯</button></div></div>
  <nav>${['home','log','out','more'].map(x=>`<button class="tab ${on===x||x==='more'&&on==='adm'?'on':''}" data-a="tab" data-v="${x}">${TT[x]}</button>`).join('')}</nav><main class="stack" style="zoom:${ME.zoom||1}">${V[t]()}</main>
  <div class="mnav"${t==='job'?' hidden':''}>${[['home','今日'],['log','紀錄'],['add','加工項'],['out','回報'],['more','更多']].map(x=>{if(x[0]==='add')return`<button class="plus${rep(today()).jobs.length?'':' go'}" data-a="addJ"><i aria-hidden="true">＋</i>${DR?'繼續填':x[1]}</button>`;const o=on===x[0]||x[0]==='more'&&on==='adm';return`<button class="${o?'on':''}"${o?' aria-current="page"':''} data-a="tab" data-v="${x[0]}"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[x[0]]}</svg></span>${x[1]}</button>`}).join('')}</div>`;hydrate($('#app'));motion()}
/* ---------- 工項 ---------- */
const items=n=>{const h=hz(n);return h?h.c.map(t=>({t,s:0})):[]};
/* 換作業類型：自己加的項目留著；換回來時，剛剛勾的還在 */
function setR(n){const j=DR.j;if(n===j.r)return;const h=hz(n),o=hz(j.r);DR.cc=DR.cc||{};DR.cc[j.r]=j.c.filter(x=>!x.x);j.c=(DR.cc[n]||items(n)).concat(j.c.filter(x=>x.x));if(!j.h||o&&j.h===o.d)j.h=h?h.d:'';j.r=n}
function setJb(i){const x=DB.jb[i],j=DR.j;DR.jb=String(i);if(!x)return;j.n=x.n;j.a=x.a;j.m=x.m;j.k=x.k;setR(hz(x.r)?x.r:GEN)}
const clone=o=>JSON.parse(JSON.stringify(o));
/* 沿用：每天都要重新檢查，所以勾選全部清掉；檢查項目用最新的清單；還沒改善的缺失會跟著帶過來 */
const again=j=>{const n=clone(j),x=j.c.filter(c=>c.x);n.src=j.id;n.id=uid();delete n.ph;n.c=(hz(j.r)?items(j.r):j.c.filter(c=>!c.x)).concat(x).map(c=>Object.assign({},c,{s:0}));if(!bad(j)){n.f='';n.fd=false}return n};
/* ---------- 產出 1、2：文字 ---------- */
function txt(d,r){const s=sum(r),K=x=>['□','✓','－'][x.s]+' '+x.t+(x.s===2?'（不適用）':''),L=['【每日工地安全回報】'+mdw(d),PJ+'　天候：'+(r.wx||'未填'),sumA(s),sumB(s),'','▌施工工項明細'];
  r.jobs.forEach((j,i)=>{L.push((i+1)+'. '+j.n,'　工班：'+j.t+'｜人數：'+j.p+' 人｜施工區域：'+j.z);if(j.m)L.push('　機具：'+j.m);if(j.h)L.push('　主要危害：'+j.h);L.push('　高風險作業：'+(isR(j)?j.r:'無'),'　'+(isR(j)?'高風險檢查':'管制重點')+'（已確認 '+ok(j)+'/'+j.c.length+'）：');j.c.forEach(c=>L.push('　　'+K(c)));if(j.k)L.push('　安全設施重點：'+j.k);L.push('　檢查結果：'+stT(j),'　主辦工程師：'+j.e,'')});
  const R=r.jobs.filter(isR);L.push('▌高風險作業一覽');if(R.length)R.forEach(j=>L.push('・'+j.r+'：'+j.n+'（'+j.z+'／主辦 '+j.e+'）'));else L.push('無');const Z=same(r);if(Z.length)L.push('','▌同區作業提醒',...Z.map(x=>'・'+x),'請協調作業時間和管制範圍');const f=defs(r);L.push('','▌缺失及改善');if(f.length)f.forEach(x=>L.push('・'+x));else L.push('無');L.push('','回報人：'+(r.who||'未填'));return L.join('\n')}
/* 前一天的預告：還沒檢查，所以不寫檢查結果 */
function txtN(d,r){const s=sum(r),L=['【施工預告】'+mdw(d),PJ,'預計施工 '+s.p+' 人｜工項 '+s.n+' 項｜高風險 '+s.r+' 項',''];r.jobs.forEach((j,i)=>{L.push((i+1)+'. '+j.n,'　工班：'+j.t+'｜人數：'+j.p+' 人｜施工區域：'+j.z);if(j.m)L.push('　機具：'+j.m);L.push('　高風險作業：'+(isR(j)?j.r:'無'));if(j.k)L.push('　安全設施重點：'+j.k);L.push('　主辦工程師：'+j.e,'')});const Z=same(r);if(Z.length)L.push('▌同區作業提醒',...Z.map(x=>'・'+x),'請協調作業時間和管制範圍','');L.push('※ 這是預告，安全檢查結果以當天回報為準');return L.join('\n')}
async function copyT(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();let k=false;try{k=document.execCommand('copy')}catch(e2){}a.remove();return k}}
/* ---------- 產出 1：圖卡（自己畫在畫布上，手機、電腦都一樣） ---------- */
const FF="'Microsoft JhengHei','PingFang TC','Noto Sans TC','Noto Sans CJK TC',sans-serif",CG='#0b5f66';
function wrap(g,t,w){const L=[];let c='';for(let k of String(t).match(/[\w.*#~+\-'%]+|[\s\S]/gu)||[]){while(k){if(g.measureText(c+k).width<=w){c+=k;break}if(!c){let n=k.length;while(n>1&&g.measureText(k.slice(0,n)).width>w)n--;L.push(k.slice(0,n));k=k.slice(n);continue}if(/^[、，。；：）」／｜！？]$/.test(k)&&[...c].length>1){const q=[...c],z=q.pop();L.push(q.join(''));c=z;continue}L.push(c);c='';if(k===' ')break}}if(c||!L.length)L.push(c);return L}
const imgOf=k=>new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=()=>no(Error('art'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ARTS.svg(k))});
const phImg=async id=>{const u=await phUrl(id);if(!u)return null;try{const im=new Image();im.src=u;await im.decode();return im}catch(e){return null}};
async function cardPng(d,r){const IM={},PH={};await Promise.all([...new Set(r.jobs.map(j=>j.a))].map(async k=>{IM[k]=await imgOf(k)}).concat(r.jobs.filter(j=>j.ph).map(async j=>{PH[j.id]=await phImg(j.ph)})));
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),s=sum(r),C=r.jobs.length===4?2:Math.min(3,r.jobs.length),W=C===1?900:C===2?1180:1700,M=18,cw=C===1?W-2*M:(W-2*M-(C-1)*14)/C;let DRAW=false;
  const font=(z,b)=>{g.font=(b?'bold ':'')+z+'px '+FF},rect=(x,y,w,h,c)=>{if(DRAW){g.fillStyle=c;g.fillRect(x,y,w,h)}};
  /* 寫字（會自動換行），回傳用掉的高度 */
  const T=(t,x,y,w,z,b,c,al)=>{font(z,b);const lh=Math.round(z*1.38),L=wrap(g,t,w);if(DRAW){g.fillStyle=c||'#1b2a3a';g.textAlign=al||'left';g.textBaseline='middle';L.forEach((l,i)=>g.fillText(l,al==='center'?x+w/2:al==='right'?x+w:x,y+lh*(i+.5)))}return L.length*lh};
  const line=(x,y,w,h)=>rect(x,y,w,h||1,'#d5dbe0');
  const mark=(v,x,y)=>{if(!DRAW)return;g.lineCap=g.lineJoin='round';g.beginPath();if(v===1){g.strokeStyle='#15803d';g.lineWidth=4;g.moveTo(x-9,y);g.lineTo(x-3,y+7);g.lineTo(x+10,y-8)}else if(v===2){g.strokeStyle='#7a8890';g.lineWidth=3;g.moveTo(x-8,y);g.lineTo(x+8,y)}else{g.strokeStyle='#b45309';g.lineWidth=2.5;g.rect(x-8,y-8,16,16)}g.stroke()};
  const pin=(x,y)=>{if(!DRAW)return;g.fillStyle='#c8231b';g.beginPath();g.arc(x,y-4,8,Math.PI*.9,Math.PI*2.1);g.lineTo(x,y+13);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y-4,3,0,7);g.fill()};
  const band=(t,x,y,w,c,al)=>{font(18,1);const h=wrap(g,t,w-20).length*25+10;rect(x,y,w,h,c);T(t,x+10,y+5,w-20,18,1,CG,al);return h};
  const job=(j,x,y0)=>{let y=y0,h;font(26,1);h=wrap(g,j.n,cw-20).length*36+12;rect(x,y,cw,h,CG);T(j.n,x+10,y+6,cw-20,26,1,'#fff','center');y+=h;y+=band(isR(j)?j.r:GEN,x,y,cw,'#dcefee','center');
    const ah=Math.round(cw/(C===1?2.6:2));if(DRAW){const q=PH[j.id];if(q){/* 橫的照片填滿，直的照片整張放進去，不切掉 */const iw=q.naturalWidth,ih=q.naturalHeight,f=(iw/ih<1.2?Math.min:Math.max)(cw/iw,ah/ih);rect(x,y,cw,ah,'#dfe6e4');g.save();g.beginPath();g.rect(x,y,cw,ah);g.clip();g.drawImage(q,x+(cw-iw*f)/2,y+(ah-ih*f)/2,iw*f,ih*f);g.restore()}else{const im=IM[j.a],sw=800,sh=Math.min(400,sw*ah/cw);g.drawImage(im,0,400-sh,sw,sh,x,y,cw,ah)}g.fillStyle='#fff';g.fillRect(x+cw-66,y+8,58,28);T(q?'現場':'示意',x+cw-66,y+11,58,16,1,'#1b2a3a','center')}y+=ah+8;
    font(20,1);h=wrap(g,'施工區域：'+j.z,cw-60).length*28+14;if(DRAW){g.fillStyle='#fff3cd';g.strokeStyle='#e8b93c';g.lineWidth=1.5;g.fillRect(x+8,y,cw-16,h);g.strokeRect(x+8,y,cw-16,h)}pin(x+25,y+h/2);T('施工區域：'+j.z,x+42,y+7,cw-60,20,1);y+=h+8;
    y+=T('工班：'+j.t+'｜'+j.p+' 人'+(j.m?'｜機具：'+j.m:''),x+12,y,cw-24,19,1);y+=T('檢查：'+stT(j),x+12,y,cw-24,19,1,{o:'#15803d',n:'#5b6b75'}[st(j)]||'#b42318')+6;
    y+=band((isR(j)?j.r:'管制重點')+'　'+ok(j)+'/'+j.c.length,x,y,cw,'#dcefee');
    j.c.forEach(c=>{const t=c.t+(c.s===2?'（不適用）':'');font(18);h=wrap(g,t,cw-66).length*25+12;mark(c.s,x+24,y+h/2);line(x+47,y,1,h);T(t,x+56,y+6,cw-66,18,0,c.s?'#1b2a3a':'#b42318');y+=h;line(x,y,cw)});
    [['安全重點',j.k],['主要危害',j.h],['缺失',j.f&&j.f+(j.fd?'（已改善）':'（待改善）')]].forEach(q=>{if(!q[1])return;font(17);h=wrap(g,q[1],cw-120).length*23+14;rect(x,y,98,h,'#eef5f4');T(q[0],x,y+h/2-11,98,16,1,'','center');T(q[1],x+108,y+7,cw-120,17,0,q[0]==='缺失'?'#b42318':'');y+=h;line(x,y,cw)});
    y+=8;y+=T('主辦工程師：'+j.e,x+12,y,cw-24,19,1);y+=T('簽名：於當日 A3 看板紙本親簽',x+12,y,cw-24,15,0,'#5b6b75')+8;return y-y0};
  const box=(x,y,w,h)=>{if(DRAW){g.strokeStyle=CG;g.lineWidth=2.5;g.strokeRect(x,y,w,h)}};
  const all=()=>{let y=0,h;const info=mdw(d)+'｜'+PJ+'｜天候：'+(r.wx||'未填'),two=W<1300;h=two?116:84;rect(0,0,W,h,CG);T('每日工地安全回報',M,16,500,38,1,'#fff');if(DRAW)[M+330,M+366].forEach(x=>{g.fillStyle='#fff';g.beginPath();g.arc(x,42,16,0,7);g.fill();g.fillStyle='#1b2a3a';g.beginPath();g.arc(x+5,46,7,0,7);g.fill()});two?T(info,M,72,W-2*M,22,0,'#fff'):T(info,W-M-1000,27,1000,23,0,'#fff','right');y=h;
    const a=sumA(s),b=sumB(s);h=two?70:48;rect(0,y,W,h,'#ffe08a');T(a,M,y+(two?7:10),W-2*M,20,1);two?T(b,M,y+35,W-2*M,20,1):T(b,W-M-800,y+10,800,20,1,'','right');y+=h+14;
    for(let i=0;i<r.jobs.length;i+=C){const R=r.jobs.slice(i,i+C),H=HS.length>i?HS.slice(i,i+C):R.map(j=>job(j,0,0));if(!DRAW)HS.push(...H);else R.forEach((j,n)=>{const x=M+n*(cw+14);job(j,x,y);box(x,y,cw,H[n])});y+=Math.max(...H)+14}
    const Z=same(r);if(Z.length){const zt='同區作業提醒：'+Z.join('；')+'。請協調作業時間和管制範圍。';font(20,1);h=wrap(g,zt,W-2*M).length*28+20;rect(0,y,W,h,'#fdebd3');T(zt,M,y+10,W-2*M,20,1,'#8f3f00');y+=h}const f=defs(r);const ft='缺失及改善：'+(f.join('；')||'無');font(20,1);h=wrap(g,ft,W-2*M).length*28+20;rect(0,y,W,h,CG);T(ft,M,y+10,W-2*M,20,1,'#fff');y+=h;T('回報人（'+(r.who||'未填')+'）',M,y+13,400,20,1);T('※ 本圖卡供回報傳閱，簽名以當日 A3 看板紙本為準',W-M-460,y+16,460,16,0,'#5b6b75','right');return y+54};
  const HS=[];const H=Math.ceil(all());/* 手機瀏覽器的畫布有大小上限，太長時縮小 */const k=Math.min(1.5,Math.sqrt(15e6/(W*H)),8000/H);cv.width=Math.round(W*k);cv.height=Math.round(H*k);g.scale(k,k);DRAW=true;rect(0,0,W,H,'#fff');all();
  return new Promise((yes,no)=>cv.toBlob(b=>b?yes(b):no(Error('png')),'image/png'))}
let PV=null;
/* ---------- 產出 3：A3 看板 ---------- */
function a3Html(d,r){const Z=same(r),P=Math.ceil(r.jobs.length/11),ln='<span class="ln"></span>',cell=j=>j?`<div class="c3"><h3>${E(j.n)}</h3><div class="b3"><div class="p3a">${pic(j,1)}${j.ph?'<span class="ptag">現場</span>':''}</div><div class="t3"><div class="z3">施工區域：${E(j.z)}</div><div>工班：${E(j.t)}｜${+j.p} 人</div>${isR(j)?`<div class="r3">高風險：${E(j.r)}</div>`:''}<div><b><u>A</u>施工機具：</b>${E(j.m)||'無'}</div><div><b><u>B</u>安全設施重點：</b>${E(j.k)||'—'}</div>${bad(j)?`<div class="r3">缺失待改善：${E(j.f)}</div>`:''}</div></div><div class="s3"><u>C</u>主辦工程師（${E(j.e)}）確認簽名：${ln}</div></div>`:`<div class="c3 bk"><h3>工項：＿＿＿＿＿＿＿</h3><div class="b3"><div>${ARTS.svg('none',1)}</div><div class="t3"><div>施工區域：${ln}</div><div><u>A</u>施工機具：${ln}</div><div><u>B</u>安全設施重點：${ln}</div></div></div><div class="s3"><u>C</u>主辦工程師確認簽名：${ln}</div></div>`;
  return Array.from({length:P},(_,n)=>`<div class="a3"><div class="top"><span class="dt3">回報日期：${roc(d,'.')}</span><span class="ti">${PJ}<em>每日安全回報</em><span class="ey3"><i></i><i></i></span></span><span class="pg">${P>1?'第 '+(n+1)+' 張／共 '+P+' 張':''}</span></div><div class="ylw">作業工項＋主辦安全檢查重點＋主辦工程師確認簽名（定時回報：每日／工作項目異動）</div><div class="st3">本日作業工項安全設施重點</div>${Z.length?`<div class="w3"><b>同區作業提醒：</b>${E(Z.join('；'))}。請協調作業時間和管制範圍。</div>`:''}<div class="g3">${Array.from({length:11},(_,i)=>cell(r.jobs[n*11+i])).join('')}<div class="c3"><h3>查核與督導確認欄</h3><div class="q3"><div>回報人（${E(r.who)}）：${ln}</div><div>工地負責人：${ln}</div><div>安衛人員：${ln}</div></div></div></div><div class="bot">定時回報：每日／工作項目異動・遵守安衛規定・平安順利完工</div></div>`).join('')}
/* 字太多時自動縮小，不能把字切掉 */
function a3Fit(){const p=$('#prt');p.classList.add('a3fit');$$('#prt .w3').forEach(e=>{let z=12;while(e.offsetHeight>50&&z>7)e.style.fontSize=(z-=.5)+'pt'});$$('#prt .t3').forEach(e=>{const F=m=>{let z=13;e.style.fontSize='';while(e.scrollHeight>e.clientHeight+1&&z>m)e.style.fontSize=(z-=.5)+'pt'};F(8);if(e.scrollHeight>e.clientHeight+1){e.parentNode.classList.add('nar');F(6)}});$$('#prt h3').forEach(e=>{let z=14;while(e.scrollWidth>e.clientWidth+1&&z>7)e.style.fontSize=(z-=.5)+'pt'});$$('#prt .s3,#prt .q3 div').forEach(e=>{let z=11;while(e.scrollWidth>e.clientWidth+1&&z>7)e.style.fontSize=(z-=.5)+'pt'});p.classList.remove('a3fit')}
/* 列印內容不能在 afterprint 收掉：iPhone 一打開列印畫面就會送出 afterprint，之後選印表機還會再排版一次。
   留著不影響螢幕畫面（只有列印時才看得到），等使用者再碰到網頁時才收 */
function prtEnd(){if(!document.body.classList.contains('prt'))return;document.body.classList.remove('prt');$('#prt').innerHTML='';}
document.addEventListener('pointerdown',prtEnd,true);document.addEventListener('keydown',prtEnd,true);
/* 產生前要有的資料 */
function ready(){if(fut(day()))UI.d='';const d=day(),r=rep(d);if(!r.jobs.length){toast('還沒有工項');return}const m=[!r.who&&'回報人',!r.wx&&'天候'].filter(Boolean);if(m.length){UI.chk=1;UI.tab='home';render();scrollTo(0,0);toast('請先選'+m.join('和'));return}return[d,r]}
function markOut(d){const r=DB.rep[d];if(!r)return;r.out={t:(d===today()?'':md(today())+' ')+hm(),sig:sig(r)};save()}
/* ---------- 動作 ---------- */
const nameNew=(k,cb)=>{ED={k:'new',l:k,cb};dlg('新增'+LI[k],`<label class="lb">名稱（會加進清單，下次可以直接選）<input class="in af" id="nw" maxlength="${k==='ppl'?12:30}"></label><button class="btn p" style="min-height:50px" data-a="nwOk">加入並選用</button>`)};
const lk={z:'loc',t:'vd',e:'ppl'};
const A={
  tab(v){if(v==='adm'&&!ADM)return needPw(()=>A.tab(v));if(v==='home'&&UI.tab==='home'||v==='out'&&fut(day()))UI.d='';UI.tab=v;close();render();scrollTo(0,0)},
  close(){close()},yes(){const f=onYes;close();f()},
  pw(){if($('#pw').value!==PW){$('#pw').value='';$('#pw').focus();return toast('密碼不對')}ADM=true;const f=onPw;close();f()},lock(){ADM=false;UI.tab='more';render();toast('已登出後台')},unlock(){needPw(()=>{render();toast('可以修改了')})},
  goN(v){UI.d=v;UI.chk=0;render()},async copyN(){const d=day(),r=rep(d);if(!r.jobs.length)return toast('還沒有工項');toast(await copyT(txtN(d,r))?'已複製，到 LINE 貼上就可以':'複製失敗，請再試一次')},
  fold(){DR.op=!DR.op;saveDR();render()},phX(){delete DR.j.ph;saveDR();render()},
  toToday(){UI.d='';render()},goD(v){UI.d=v===today()?'':v;UI.chk=0;UI.tab='home';render();scrollTo(0,0)},moreL(){UI.lim+=60;render()},
  addJ(){/* 前幾天沒存完的新工項：改算今天的，並重新檢查 */if(DR&&!DR.id&&DR.date!==today()&&!ADM){DR.date=today();DR.j.c.forEach(c=>{c.s=0});DR.cc={};saveDR()}if(DR){UI.tab='job';render();scrollTo(0,0);return}if(!canEd())UI.d='';const w=rep(day()).who;DR={date:day(),id:'',jb:'',j:{id:uid(),n:'',a:'gen',z:'',t:'',p:'',m:'',r:GEN,h:hz(GEN)?hz(GEN).d:'',k:'',e:w,c:items(GEN),f:'',fd:false}};saveDR();UI.tab='job';render();scrollTo(0,0)},
  open(v){const d=day(),j=rep(d).jobs.find(x=>x.id===v);if(!j)return;if(!canEd())return dlg(j.n,`${j.ph?`<div class="pw">${pic(j)}</div>`:''}<div class="etx">${E(txt(d,Object.assign({},rep(d),{jobs:[j]})).split('▌施工工項明細\n')[1].split('\n\n▌')[0].replace(/^1\. .*\n/,''))}</div>`);const go=()=>{DR={date:d,id:v,j:clone(j)};saveDR();UI.tab='job';render();scrollTo(0,0)};if(DR&&!(DR.id===v&&DR.date===d))return ask('「'+(DR.j.n||'還沒取名的工項')+'」還沒儲存。要放棄它，改開這一個嗎？',go,'放棄並打開',1);if(DR){UI.tab='job';render();scrollTo(0,0);return}go()},
  ck(v){const c=DR.j.c[+v];c.s=c.s===1?0:1;saveDR();render()},na(v){const c=DR.j.c[+v];c.s=c.s===2?0:2;saveDR();render()},
  cAdd(){const t=$('#cx').value.trim();if(!t)return toast('請先輸入檢查項目');if(DR.j.c.some(c=>c.t===t))return toast('已經有這一項');DR.j.c.push({t,s:0,x:1});saveDR();render()},cDel(v){DR.j.c.splice(+v,1);saveDR();render()},
  drop(){ask('要放棄這次填的內容嗎？'+(DR.id?'\n原本存好的工項不會改變。':''),()=>{DR=null;saveDR();UI.tab='home';render()},'放棄',1)},
  jOk(){const j=DR.j;['n','m','h','k','f'].forEach(k=>{j[k]=j[k].trim()});const m=[!j.n&&'工項名稱',!j.z&&'施工區域',!j.t&&'工班',!(+j.p>0)&&'人數',!j.e&&'主辦工程師'].filter(Boolean);if(m.length){DR.chk=1;render();const e=$('.in.e');if(e)e.scrollIntoView({block:'center'});return toast('還沒填：'+m.join('、'))}if(DR.date<today()&&!ADM)return needPw(()=>A.jOk());
    if(!j.f)j.fd=false;const o=DB.rep[DR.date]?clone(DB.rep[DR.date]):null,r=mkRep(DR.date),i=r.jobs.findIndex(x=>x.id===j.id);if(i<0)r.jobs.push(j);else r.jobs[i]=j;const N=fut(DR.date);if(N)r.plan=1;if(!save()){if(o)DB.rep[DR.date]=o;else delete DB.rep[DR.date];return}UI.d=DR.date===today()?'':DR.date;DR=null;saveDR();UI.tab='home';render();scrollTo(0,0);okShow();phGC();toast(N?'已排好，當天早上再檢查':left(j)?'已儲存，還有 '+left(j)+' 項沒確認':'已儲存')},
  jDel(){ask('要刪除「'+DR.j.n+'」嗎？不能復原。',()=>{const r=DB.rep[DR.date];if(r)r.jobs=r.jobs.filter(x=>x.id!==DR.id);DR=null;saveDR();save();UI.tab='home';render();toast('已刪除')},'刪除',1)},
  carry(){const p=prevD(),r=mkRep(day()),L=todo(p,r);if(!L.length)return toast('這些工項都已經有了');r.jobs.push(...L.map(again));if(fut(day()))r.plan=1;save();render();toast('已帶入 '+L.length+' 個工項，'+(fut(day())?'當天早上再檢查':'檢查項目要重新確認'))},
  async card(v,b){const q=ready();if(!q)return;b.disabled=true;try{const bl=await cardPng(...q),n='每日安全回報_'+q[0].replace(/-/g,'')+'.png',f=new File([bl],n,{type:'image/png'}),sh=!!(navigator.canShare&&navigator.canShare({files:[f]}));close();PV={b:bl,n,f,d:q[0],u:URL.createObjectURL(bl)};dlg('圖卡做好了',`<div class="acts">${sh?'<button class="btn p" data-a="cShare">分享到 LINE…</button>':''}<button class="btn ${sh?'':'p'}" data-a="cSave">下載圖片</button></div><div class="note">手機也可以長按下面的圖，選「儲存圖片」。</div><img class="eimg" alt="每日安全回報圖卡" src="${PV.u}">`,1)}catch(e){toast('圖卡產生失敗，請改用「文字」')}finally{b.disabled=false}},
  cSave(){const d=PV.d;saveFile(PV.b,PV.n);markOut(d);render()},cShare(){const p=PV;navigator.share({files:[p.f]}).then(()=>{markOut(p.d);render()}).catch(e=>{if(e.name!=='AbortError')toast('這支手機不能直接分享，請按「下載圖片」')})},
  async copy(){const q=ready();if(!q)return;if(await copyT(txt(...q))){markOut(q[0]);render();toast('已複製，到 LINE 貼上就可以')}else toast('複製失敗，請長按下面的文字自己選取')},
  a3(){const q=ready();if(!q)return;ask('印表機請選 A3、橫向，並打開「背景圖形」。\n沒有 A3 印表機，可以選 A4 並「縮放到紙張大小」。',async()=>{prtEnd();$('#prt').innerHTML=a3Html(...q);await hydrate($('#prt'));a3Fit();markOut(q[0]);render();$$('.toast').forEach(x=>x.remove());document.body.classList.add('prt');window.print()},'列印')},
  tools(){dlg('工具',`<div class="lb">字體大小<div class="acts"><button class="btn" data-a="zm" data-v="-1">A−</button><button class="btn" data-a="zm" data-v="1">A＋</button></div></div><div class="note">版本 ${VER}<br>測試版資料只存在這台裝置的瀏覽器，不會上傳。</div>`)},zm(v){ME.zoom=Math.min(1.4,Math.max(.9,Math.round(((ME.zoom||1)+v*.1)*10)/10));put(UKEY,ME);render()},
  wipe(){ask('會清除這台裝置上的所有回報和照片，再放回 3 天的假資料，不能復原。\n（後台設定的清單會保留）',()=>{phx('readwrite',o=>o.clear()).catch(()=>{});DB.rep={};DB.seed=0;seed(DB);DR=null;saveDR();save();UI.d='';UI.tab='home';render();toast('已重新放好示範資料')},'清除',1)},
  nwOk(){const v=$('#nw').value.trim(),e=ED;if(!v||v.startsWith('__'))return toast('請輸入名稱');if(!DB[e.l].includes(v))DB[e.l].push(v);if(!save())return;close();e.cb(v);render()},
  av(v){UI.av=v;render()},aEd(v){const k=UI.av,i=+v,x=DB[k][i];ED={k,i,v:i<0?{n:'',c:[],d:'',r:GEN,a:'gen',m:'',k:''}:typeof x==='object'?clone(x):{n:x}};admDlg()},
  aOk(){const k=ED.k,i=ED.i,L=DB[k],n=$('#an').value.trim();if(!n||n.startsWith('__'))return toast('請輸入名稱');if(L.some((x,q)=>q!==i&&(x.n||x)===n))return toast('清單裡已經有了');let v=n;if(k==='hz'){const c=[...new Set($('#ac').value.split('\n').map(x=>x.trim().slice(0,60)).filter(Boolean))];if(!c.length)return toast('至少要有一項檢查');v={n,c,d:$('#ad').value.trim()};if(i>=0&&L[i].n!==n)DB.jb.forEach(j=>{if(j.r===L[i].n)j.r=n})}if(k==='jb')v={n,r:$('#ar').value,a:$('#aa').value,m:$('#am').value.trim(),k:$('#ak').value.trim()};if(i<0)L.push(v);else L[i]=v;if(save()){close();render();toast('已儲存')}},
  aDel(v){const k=UI.av,L=DB[k],n=L[+v].n||L[+v];if(k==='hz'&&DB.jb.some(j=>j.r===n))return toast('有常用工項在用這個類型，請先修改那些工項');ask('要把「'+n+'」從清單刪除嗎？以前的回報不會改變。',()=>{L.splice(+v,1);save();render();toast('已刪除')},'刪除',1)},aUp(v){const L=DB[UI.av],x=L.splice(+v,1)[0];L.splice(+v-1,0,x);save();render()}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b){const f=A[b.dataset.a];if(f)f(b.dataset.v,b)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('.mask'))close();if(ev.key==='Enter'&&!ev.isComposing){const k={pw:'pw',nw:'nwOk',cx:'cAdd'}[ev.target.id];if(k){ev.preventDefault();A[k]()}}});
document.addEventListener('input',ev=>{const t=ev.target,k=t.dataset.f;if(!k||!DR||t.tagName==='SELECT')return;if(k==='p')t.value=t.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\D/g,'').replace(/^0+/,'');DR.j[k]=t.value;if(t.value.trim())t.classList.remove('e');if(k==='f')$('#fdb').hidden=!t.value.trim();saveDR()});
document.addEventListener('change',async ev=>{const t=ev.target,s=t.dataset;
  if(s.pho!=null){const f=t.files[0],d0=DR;if(!f||!DR)return;toast('正在處理照片…');let b;try{b=await shrink(f)}catch(e){return toast('這個檔案不是可以讀的照片')}const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{await phx('readwrite',o=>{o.put(b,id)})}catch(e){return toast('照片存不進去：瀏覽器空間不足')}if(DR!==d0)return;DR.j.ph=id;saveDR();if(UI.tab==='job')render();return toast('已放入照片')}
  if(s.r){const d=day(),set=v=>{mkRep(d)[s.r]=v;if(s.r==='who'){ME.name=v;put(UKEY,ME)}save();render()};if(t.value==='__new'){t.value=rep(d).who;return nameNew('ppl',set)}return set(t.value)}
  if(!DR)return;if(s.jb!=null){if(t.value!=='')setJb(+t.value);saveDR();return render()}if(s.fd!=null){DR.j.fd=t.checked;return saveDR()}
  if(s.f&&t.tagName==='SELECT'){const k=s.f;if(t.value==='__new'){t.value=DR.j[k];return nameNew(lk[k],v=>{DR.j[k]=v;saveDR()})}if(k==='r')setR(t.value);else DR.j[k]=t.value;saveDR();render()}});
/* 同一台裝置開兩個分頁時，另一頁有存檔就重新讀取，避免互相蓋掉 */
addEventListener('storage',ev=>{if(ev.key===KEY){DB=readDB();if(!$('.mask')&&UI.tab!=='job')render()}});
/* 隔天再打開同一頁，日期要換成新的一天 */
let td=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&td!==today()){td=today();if(!$('.mask')&&UI.tab!=='job')render()}});
let wm=MOB();addEventListener('resize',()=>{if(wm!==MOB()){wm=MOB();render()}});
render();phGC();
})();
