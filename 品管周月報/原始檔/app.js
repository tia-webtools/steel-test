/* 品管周月報（單機測試版）：資料是假資料，設定存在瀏覽器 localStorage，不上傳 */
(()=>{
const VER='v2.5 · 2026/12/28',KEY='qc_test_v1';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- 日期 ---------- */
const iso=d=>d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
const today=()=>iso(new Date()),add=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
const slash=s=>s?s.replace(/-/g,'/'):'',roc=s=>s?(s.slice(0,4)-1911)+'/'+s.slice(5,7)+'/'+s.slice(8):'',rocN=s=>(s.slice(0,4)-1911)+s.slice(5,7)+s.slice(8);
const lastSat=t=>add(t,-((new Date(t+'T00:00:00').getDay()+1)%7));
const okD=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T00:00:00'));
const fmt=n=>typeof n==='number'?n.toLocaleString('en-US'):n;
/* 民國或西元日期文字 → yyyy-mm-dd（例：115/2/2 備忘錄、2026/02/02） */
const pDate=s=>{const m=/(\d{2,4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/.exec(String(s||''));if(!m)return'';let y=+m[1];if(y<1911)y+=1911;return y+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2)};
/* ---------- 設定（起始累計、工程項目、標題） ---------- */
const DEF_ITEMS=[['土建','材料','假設工程','假設',33,0,0],['土建','材料','連續壁工程','連續壁',43,1,1],['土建','材料','安全監測工程','安全監測',9,0,0],['土建','材料','安全支撐工程','安全支撐',5,0,0],['土建','材料','土方開挖工程','土方',0,0,0],
  ['土建','施工','假設工程','假設',31,3,3],['土建','施工','測量放樣工程','測量',24,0,0],['土建','施工','連續壁工程','連續壁',370,16,16],['土建','施工','安全監測工程','安全監測',577,0,0],['土建','施工','安全支撐工程','安全支撐',135,0,0],['土建','施工','土方開挖工程','土方',5,0,0],
  ...['材料','施工'].flatMap(t=>[['假設工程','假設',t==='材料'?4:14],['接地工程','接地',0],['配管工程','配管',0],['電氣工程','電氣',0],['給排水工程','給排水',0],['弱電工程','弱電',0],['空調通風工程','空調',0],['其他','(其他)',0]].map(x=>['機電',t,x[0],x[1],x[2],0,0]))];
const blankCfg=()=>({base:'2026-10-31',items:DEF_ITEMS.map(x=>({pro:x[0],typ:x[1],name:x[2],kw:x[3],c:x[4],d:x[5],f:x[6],note:''})),title:{},log:[],me:'',box:{},part:{}});
const myName=()=>{try{return localStorage.getItem(KEY+'_me')||''}catch(e){return''}};
let CFG=Object.assign(blankCfg(),{me:myName()});
const fixCfg=v=>v&&v.items?Object.assign(blankCfg(),v,{me:CFG.me}):null;
/* 存設定：一次送一個，照順序送；失敗會提醒 */
let saveQ=Promise.resolve();
/* 設定密碼：改大家共用的設定要先解鎖（真正的檢查在後端） */
const ADM=()=>!BACK.admOk||BACK.admOk();
function save(){if(!ADM()){toast('要改設定請先到「設定」頁輸入設定密碼');return false}const c=JSON.parse(JSON.stringify(CFG));delete c.me;saveQ=saveQ.then(()=>BACK.saveCfg(c)).catch(e=>{if(e.code==='adm'){BACK.admOut();render()}toast('設定沒有存到：'+e.message+(e.code==='adm'?'':'（請重新讀取後再改一次）'))});return true}
const log=(what,txt)=>{CFG.log.push({t:new Date().toLocaleString('zh-TW',{hour12:false}),who:CFG.me,what,txt});if(CFG.log.length>300)CFG.log.splice(0,CFG.log.length-300)};
/* ---------- 資料 ---------- */
let DATA=null,ERR='';
/*__BACK__*/
async function loadData(){const r=await BACK.data();DATA={src:r.src,sub:r.sub,warn:r.warn||[],at:new Date().toLocaleString('zh-TW',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})};const c=fixCfg(r.cfg);if(c)CFG=c;await useLogo(r.logo);assign()}
/* 讀資料；登入過期就回到登入畫面 */
async function boot(){if(!BACK.tok()){UI.login=false;render();return}$('#app').innerHTML='<div class="wrap"><div class="card">正在讀取試算表…</div></div>';
  try{await loadData();UI.login=true;ERR=''}catch(e){if(e.code==='login'){BACK.logout();UI.login=false;ERR=e.message}else{UI.login=false;ERR='讀取失敗：'+e.message}}render()}
/* 每一筆自檢資料歸到哪個工程項目：同專業、同類型，工項名稱含關鍵字的第一個；都沒有就歸「(其他)」 */
function assign(){const I=CFG.items;DATA.src.forEach(r=>{r.k=-1;let o=-1;I.forEach((it,i)=>{if(r.k>=0||it.pro!==r.pro||it.typ!==r.typ)return;if(it.kw==='(其他)'){if(o<0)o=i}else if(it.kw&&r.item.toLowerCase().includes(it.kw.toLowerCase()))r.k=i});if(r.k<0)r.k=o})}
/* ---------- 期間 ---------- */
const UI={tab:'chk',a:'',b:'',q:'all',lab:'auto',subAll:false,sq:'',sp:'',ss:'',lim:200,login:false,setup:false,tools:false,perOpen:false,ed:{}};
/* 字體大小：照中間樁網頁，80%～150%，每次 10%，記在這台裝置（只放大網頁內容，簡報和圖片不受影響） */
let ZOOM=(()=>{try{return Math.min(1.5,Math.max(.8,+localStorage.getItem(KEY+'_zoom')||1))}catch(e){return 1}})();
function setQ(q){const t=today(),s=lastSat(t);UI.q=q;if(q==='w'){UI.a=add(s,-6);UI.b=s}else if(q==='pw'){UI.a=add(s,-13);UI.b=add(s,-7)}else if(q==='m'){UI.a=t.slice(0,8)+'01';UI.b=t}else if(q==='pm'){const d=new Date(t.slice(0,8)+'01T00:00:00');d.setDate(0);UI.b=iso(d);UI.a=UI.b.slice(0,8)+'01'}}
setQ('w');
const span=()=>Math.round((new Date(UI.b)-new Date(UI.a))/864e5)+1;
const nowLab=()=>UI.lab!=='auto'?UI.lab:span()<=7?'本週':'本月';
const perTxt=()=>slash(UI.a)+' ～ '+slash(UI.b);
/* ---------- 計算（照原試算表的公式） ----------
   本期：期間內的自檢次數、缺失數；合格＝檢查－不合格；改善完成＝不合格
   累計：起始累計＋基準日之後到期間結束；改善完成＝起始改善＋（累計不合格－起始不合格） */
/* 自檢部分：從「檢查項目」整理出細項。單元編號 → 連續壁工程 (42.14.58)；樁號 → 構台樁鑽掘 H35～H50；其他列名稱，(第N次) 合併寫在後面 */
const runs=a=>a.reduce((o,n)=>{const l=o[o.length-1];if(l&&n===l[1]+1)l[1]=n;else o.push([n,n]);return o},[]);
function partOf(R){const by={};R.forEach(r=>{(by[r.site]=by[r.site]||[]).push(r)});
  return Object.keys(by).sort().map(s=>{const L=by[s].slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0),unit={},pile={},plain=[],rounds=new Set();
    L.forEach(r=>{let n=String(r.name).normalize('NFKC').replace(/\s+/g,''),m;n=n.replace(/\(第(\d+)次\)/g,(x,k)=>{rounds.add(+k);return''}).replace(/\([^)]*\)/g,'').replace(/[-－+＋、,，.。]+$/,'');
      if((m=/^([A-Z]*\d+[A-Z]?)[公母]*單?元/.exec(n))){const k=r.item||'單元';unit[k]=unit[k]||[];if(!unit[k].includes(m[1]))unit[k].push(m[1]);return}
      if((m=/^(.*?[^A-Z\d])([A-Z]{1,3})-?(\d+)$/.exec(n))){const P=pile[m[1]]=pile[m[1]]||{};(P[m[2]]=P[m[2]]||new Set()).add(+m[3]);return}
      n=n.replace(/檢測$/,'');if(n&&!plain.includes(n))plain.push(n)});
    const seg=Object.entries(unit).map(([k,v])=>k+' ('+v.join('.')+')').concat(Object.entries(pile).map(([st,P])=>st+' '+Object.entries(P).map(([p,v])=>runs([...v].sort((a,b)=>a-b)).map(([a,b])=>a===b?p+a:p+a+'～'+p+b).join('、')).join('、')));
    if(plain.length)seg.push(plain.join('、'));const rd=rounds.size?'（第'+runs([...rounds].sort((a,b)=>a-b)).map(([a,b])=>a===b?a:a+'～'+b).join('、')+'次）':'';
    return s+'基地-'+seg.join('；')+rd}).join('\n')}
function itemStat(i,a,b){const it=CFG.items[i],o={c:0,d:0,C:+it.c||0,D:+it.d||0,recs:[]};
  DATA.src.forEach(r=>{if(r.k!==i)return;if(r.date>=a&&r.date<=b){o.c+=r.cnt;o.d+=r.def;o.recs.push(r)}if(r.date>CFG.base&&r.date<=b){o.C+=r.cnt;o.D+=r.def}});
  o.ok=o.c-o.d;o.f=o.d;o.OK=o.C-o.D;o.F=(+it.f||0)+(o.D-(+it.d||0));o.part=partOf(o.recs);return o}
const grpStat=(pro,typ)=>{const s={c:0,ok:0,d:0,f:0,C:0,OK:0,D:0,F:0};CFG.items.forEach((it,i)=>{if(it.pro!==pro||it.typ!==typ)return;const o=itemStat(i,UI.a,UI.b);Object.keys(s).forEach(k=>s[k]+=o[k])});return s};
/* ---------- 表格模型 ----------
   列＝格子陣列（像 HTML：被合併掉的格子不用寫）；格子＝{t 文字, cs 跨欄, rs 跨列, k 樣式}
   樣式：h 表頭、l 淺表頭、n 項次底色、L 靠左、r 紅字、y 黃底、x 紅底 */
const C=(t,k,cs,rs)=>({t:t==null?'':String(t),k:k||'',cs:cs||1,rs:rs||1});
const num=(v,red)=>C(fmt(v),red&&v>0?'r':'');
/* 自主檢查的表格：8 個數字欄每欄一樣寬（7.5%），每張表都一樣；左邊文字欄合計 40% */
const N8=Array(8).fill(7.5);
const H4=['檢查\n次數','合格\n次數','不合格\n次數','改善完成\n次數'];
/* 紅字照範本：這段期間有檢查的列，本期四格紅字；累計那四格，對應的本期數字不是 0 才紅字 */
const statCells=s=>{const R=(v,on)=>C(fmt(v),on?'r':'');return[R(s.c,s.c>0),R(s.ok,s.c>0),R(s.d,s.c>0),R(s.f,s.c>0),R(s.C,s.c>0),R(s.OK,s.ok>0),R(s.D,s.d>0),R(s.F,s.f>0)]};
/* 範本配色：表頭和項次 #b0bcde 白字、小表頭 #e4e7f3、內容一列淺一列深交錯；「本期」那一塊外面加黑色實線框 */
const zebra=b=>b.map((r,i)=>r.map(c=>c.k.split(' ').some(z=>FILL[z])?c:Object.assign({},c,{k:(c.k+' '+(i%2?'T':'S')).trim()})));
const SC=o=>Object.assign(o,{body:zebra(o.body),box:[o.head[0].length-2,4],fs:20,hs:.75,rk:2.1,pad:.4,top:String(o.sub).includes('\n')?172:152});
const headPC=(first)=>[[...first,C(nowLab(),'Q',4),C('累計','Q',4)],[...H4,...H4].map(t=>C(t,'T'))];
/* 每一塊：id、預設標題、副標、做表格（回傳一頁或多頁） */
const CHK=[['土建','材料','1.土建-材料自主檢查'],['土建','施工','2.土建-施工自主檢查'],['機電','材料','3.機電-材料自主檢查'],['機電','施工','4.機電-施工自主檢查']];
const blocks={
  sum:()=>SC({id:'sum',band:'三、施工及材料品質管制(一)',sub:'(一)營造自主檢查\n　(土建+機電)',per:1,w:[6,10,24,...N8],
    head:headPC([C('項次','Q',1,2),C('類別','Q',1,2),C('項目名稱','Q',1,2)]),
    body:CHK.map(([p,t],i)=>[C(i+1,'q'),...(i%2?[]:[C(p,'',1,2)]),C(t+'自主檢查'),...statCells(grpStat(p,t))])}),
  ...Object.fromEntries(CHK.map(([p,t,lab],j)=>['d'+j,()=>{const L=CFG.items.map((it,i)=>[it,i]).filter(x=>x[0].pro===p&&x[0].typ===t);
    return SC({id:'d'+j,band:'三、施工及材料品質管制('+['二','三','四','五'][j]+')',sub:(j?'':'(二)統計項目\n　')+lab,per:1,w:[4,15,4,17,...N8],
      head:headPC([C('項次','Q',1,2),C('工程項目','Q',1,2),C('單位','Q',1,2),C('自檢部分','Q',1,2)]),
      body:L.map(([it,i],n)=>{const o=itemStat(i,UI.a,UI.b),key='d'+j+'|'+it.name+'|'+UI.a+'|'+UI.b,v=CFG.part&&CFG.part[key];return[C(n+1,'q'),C(it.name),C('次'),Object.assign(C(v!=null?v:o.part,'L'+(v!=null?' ed':'')),{ed:key,auto:o.part}),...statCells(o)]}),note:'「自檢部分」是自動整理的，輸入設定密碼後，按「✎ 改自檢部分的字」就可以點格子改字（改過的格子是淡黃色；整格清空＝恢復自動）。'})}])),
};
/* ---------- 送審管制 ---------- */
const subBlocks=()=>{const S=DATA.sub,o={};
  o.sub0=()=>{const one=S.st.map((r,i)=>/一階/.test(r[9])?i:-1).filter(i=>i>=0);return{id:'sub0',band:'五、送審進度說明-送審管制總表',sub:'',note:'更新日期：'+S.upd+'（簡報上照範本不放更新日期）',per:0,w:[4.5,17.5,6.5,6.5,6.5,6.5,6.5,6.5,6.5,6.5,25.5],fs:16,rk:1.5,pad:.2,top:228,
    frames:[...(one.length?[{c:[0,11],r:[1+one[0],one.length]}]:[]),{bar:1,c:[8,0]}],
    head:[['項次','項目','總件數','至本月\n應提送','已送審','營造\n修正','監造\n審查','專管\n審查','業主\n核定','逾期\n未送','說明'].map((t,i)=>C(t,i>=5&&i<=7?'P':'G'))],
    body:S.st.map((r,i)=>[C(i+1),C(r[0],'L'),...r.slice(1,9).map((v,j)=>num(v,j===7)),C(r[9],'L')]).concat([[C(''),C('數量統計'),...[0,1,2,3,4,5,6,7].map(j=>num(S.st.reduce((a,r)=>a+(+r[j+1]||0),0),j===7)),C('')]])}};
  o.sub1=()=>({id:'sub1',band:'五、送審進度說明-送審管制總表',sub:S.wkLabel+'與累計',per:0,fs:14,rk:1.6,pad:.3,w:[4.5,15,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,9],
    head:[[C('項次','G',1,2),C('類別','G',1,2),C(S.wkLabel,'G',5),C('累計','G',8),C('說明','G',1,2)],['營造\n修正','監造\n審查','專管\n審查','監造\n審定','專管\n核定','總件數','至本月\n應提送','已送審','逾期\n件數','營造\n修正','審核/\n備查中','監造\n審定','專管\n核定'].map((t,i)=>C(t,[0,1,2,9,10].includes(i)?'P':'G'))],
    body:S.wk.map((r,i)=>[C(i+1),C(r[0],'L'),...r.slice(1,14).map((v,j)=>num(v,j===8)),C(r[14])])});
  /* 明細：簡報和圖片照範本（序號、文件編號、送審項目、內控啟動日期、預定送審日期、是否廠驗、第一～三次、備查文號、備註；
     一階整列綠底、二階粉橘底；這段期間內的日期紅字；一張 9 列）。網頁、圖片、簡報都一樣。只列已經送過、或統計期末往後 30 天內要送的 */
  const lim=(()=>{const d=new Date(UI.b+'T00:00:00');d.setDate(d.getDate()+30);return iso(d)})(),inP=v=>{const t=pDate(v);return!!t&&t>=UI.a&&t<=UI.b},T=v=>String(v==null?'':v).replace(/\s*\n\s*/g,'\n').trim(),D1=v=>T(v).split('\n')[0],RS=v=>String(v||'').replace(/\s+/g,''),ZH='一二三四五六七八';
  [...new Set(S.det.map(d=>d.cat))].forEach((cat,j)=>{o['sd'+j]=()=>{const hd=(S.hd||{})[cat]||{ref:'備查文號',start:false,fac:false,n:3};let cur=/一階/.test(cat)?'G':/二階/.test(cat)?'P':'';
    const L=S.det.filter(d=>d.cat===cat).map(d=>{if(/一階/.test(d.note))cur='G';else if(/二階/.test(d.note))cur='P';return{d,bg:d.bg!=null?'':cur,hx:d.bg!=null?d.bg||'#ffffff':''}}),soon=d=>{const t=pDate(d.plan);return!!t&&t<=lim},pick=UI.subAll?L:L.filter(({d})=>d.R.length||soon(d));
    const n=Math.max(3,...pick.map(({d})=>d.R.length)),dw=Math.min(5.35,52/(3*n)),fix=2.4+3.6+4.6+(hd.start?4.4:0)+(hd.fac?4.3:0),rest=100-fix-3*n*dw,rounds=[...Array(n)].map((_,i)=>i);
    const w=[2.4,3.6,rest*.3,...(hd.start?[4.4]:[]),4.6,...(hd.fac?[4.3]:[]),...Array(3*n).fill(dw),rest*.42,rest*.28],R3=k=>C(k,'B'),ref=String(hd.ref||'備查文號');
    return{id:'sd'+j,band:'五、送審進度說明-'+cat,sub:'',per:0,w,fs:10.5*dw/5.35,rows:9,top:BAND+12,
      head:[[R3('序號'),R3('文件\n編號'),R3('送審項目'),...(hd.start?[R3('內控\n啟動日期')]:[]),R3('預定送審\n日期'),...(hd.fac?[C('是否\n廠驗','B')]:[]),...rounds.map(i=>C('第'+ZH[i]+'次','B',3)),R3(ref.replace(/備查文號$/,'\n備查文號')),R3('備註')].map(c=>c.cs>1||c.t==='是否\n廠驗'?c:Object.assign(c,{rs:3})),
        [...(hd.fac?[C('廠驗\n日期','B',1,2)]:[]),...rounds.flatMap(()=>['送審','回復','審核'].map(t=>C(t,'B')))],rounds.flatMap(()=>['日期','日期','結果'].map(t=>C(t,'B')))],
      body:pick.map(({d,bg,hx})=>{const k=x=>(bg+' '+x).trim(),Cc=(t,kk)=>hx?Object.assign(C(t,kk),{bg:hx}):C(t,kk);return[Cc(T(d.no),k('')),Cc(T(d.code),k('')),Cc(T(d.name),k('L')),...(hd.start?[Cc(T(d.start),k(''))]:[]),Cc(T(d.plan),k('')),...(hd.fac?[Cc(T(d.fac),k(''))]:[]),
        ...rounds.flatMap(i=>{const r=d.R[i]||['','',''],a=inP(r[0]),b=inP(r[1]);return[Cc(T(r[0]),k(a?'r':'')),Cc(T(r[1]),k(b?'r':'')),Cc(T(r[2]),k(a||b?'r':''))]}),Cc(T(d.ref),k('L'+(inP(d.ref)?' r':''))),Cc(T(d.note),k('L'))]}),
      note:'照範本格式：一階綠底、二階粉橘底、統計期間內的日期紅字、一張 9 列。'+(UI.subAll?'列出全部 '+L.length+' 件':'只列已經送過、或 '+roc(lim)+' 以前要送的（共 '+pick.length+' 件，另有 '+(L.length-pick.length)+' 件還很久才送，沒有列）'),empty:'這段期間沒有要列的件數'}}});
  return o};
/* ---------- 安全監測（PDF）：把報告的表格直接截圖，配上配置示意圖和粉紅框，拼成簡報頁 ---------- */
const MON=[];let PDFJS=null;
function loadPdfjs(){if(PDFJS)return PDFJS;PDFJS=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=()=>{PDFJS=null;no(Error('net'))};document.head.appendChild(s)});return PDFJS}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
async function pageCanvas(pg,scale){const vp=pg.getViewport({scale}),c=cv(vp.width,vp.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;return{c,vp}}
/* 轉 k×90 度（順時針），點的座標一起換 */
function rot(c,k){k=((k%4)+4)%4;if(!k)return{c,f:(x,y)=>[x,y]};const W=c.width,H=c.height,o=k%2?cv(H,W):cv(W,H),x=o.getContext('2d');x.translate(o.width/2,o.height/2);x.rotate(k*Math.PI/2);x.drawImage(c,-W/2,-H/2);
  return{c:o,f:k===1?(a,b)=>[H-b,a]:k===2?(a,b)=>[W-a,H-b]:(a,b)=>[b,W-a]}}
/* 非白色的範圍 */
function inkBox(c,x0,y0,x1,y1){const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,W=c.width;let a=1e9,b=1e9,e=-1,f=-1;x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(c.width,x1|0);y1=Math.min(c.height,y1|0);
  for(let y=y0;y<y1;y+=1)for(let x=x0;x<x1;x+=1){const i=(y*W+x)*4;if(d[i]+d[i+1]+d[i+2]<690){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}}return e<0?null:[a,b,e+1,f+1]}
/* 一頁儀器表格 → 裁好的圖（拿掉空白列） */
async function shotOf(lib,pg,items){const S=3,{c,vp}=await pageCanvas(pg,S);
  const T=items.filter(it=>it.str.trim()).map(it=>{const m=lib.Util.transform(vp.transform,it.transform),l=Math.hypot(m[0],m[1])||1;return{s:it.str.normalize('NFKC').trim(),x:m[4],y:m[5],u:[m[0]/l,m[1]/l],fs:Math.hypot(m[2],m[3])||l,w:(it.width||0)*S}});
  const key=T.find(t=>t.s==='日期')||T[0];if(!key)return null;const[ux,uy]=key.u,k=Math.abs(ux)>=Math.abs(uy)?(ux>0?0:2):(uy<0?1:3),R=rot(c,k),C=R.c;
  const tk=T.map(t=>{const[x,y]=R.f(t.x,t.y);return{s:t.s,x,y,fs:t.fs,w:t.w}});
  /* 頁碼（底下單獨一個數字）不算 */
  const Hh=C.height,body=tk.filter(t=>!(/^\d{1,3}$/.test(t.s)&&t.y>Hh*.93));if(!body.length)return null;
  let x0=Math.min(...body.map(t=>t.x)),x1=Math.max(...body.map(t=>t.x+t.w)),y0=Math.min(...body.map(t=>t.y-t.fs)),y1=Math.max(...body.map(t=>t.y+t.fs*.3));const pad=C.width*.02;
  const bx=inkBox(C,x0-pad,y0-pad,x1+pad,y1+pad)||[x0,y0,x1,y1];const[X0,Y0,X1,Y1]=[bx[0]-6,bx[1]-6,bx[2]+6,bx[3]+6].map(Math.round);
  /* 找表格的橫線、直線（一整排有一半以上是深色），沒有字的列、欄拿掉 */
  const W=X1-X0,H=Y1-Y0,d=C.getContext('2d',{willReadFrequently:true}).getImageData(X0,Y0,W,H).data,dk=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11<200;
  const segs=(n,len,at)=>{const L=[],cnt=[];for(let a=0;a<n;a++){let c=0;for(let b=0;b<len;b++)if(at(a,b))c++;cnt.push(c)}const mx=Math.max(...cnt,1);for(let a=0;a<n;a++){if(cnt[a]>Math.max(mx*.6,len*.1)){const l=L[L.length-1];if(l&&a-l[1]<=1)l[1]=a;else L.push([a,a])}}return L};
  const lines=segs(H,W,(y,x)=>dk((y*W+x)*4)),tok=tk.filter(t=>!/^([-–—_.]+|#N\/A)$/i.test(t.s)).map(t=>({x:t.x-X0,x2:t.x-X0+t.w,cx:t.x-X0+t.w/2,cy:t.y-Y0-t.fs*.35,s:t.s,fs:t.fs}));
  let cutC=[],top=0,cutR=[];if(lines.length>1){top=lines[0][0];const t0=lines[0][0],t1=lines[lines.length-1][1],th=t1-t0,cols=segs(W,th,(x,y)=>dk(((y+t0)*W+x)*4));
    /* 看格子裡有沒有深色的點（不算格線），沒有就是空白列／空白欄（有些空格子裡有白色的字，所以看圖不看字） */
    const vm=new Uint8Array(W),hm=new Uint8Array(H);cols.forEach(([a,b])=>{for(let x=Math.max(0,a-2);x<=Math.min(W-1,b+2);x++)vm[x]=1});lines.forEach(([a,b])=>{for(let y=Math.max(0,a-2);y<=Math.min(H-1,b+2);y++)hm[y]=1});
    const xl=cols.length>1?cols[0][0]:0,xr=cols.length>1?cols[cols.length-1][1]:W;
    for(let i=0;i+1<lines.length;i++){const a=lines[i][1],b=lines[i+1][0];if(b-a<8)continue;let n=0;for(let y=a+1;y<b;y++){if(hm[y])continue;for(let x=xl;x<xr;x++)if(!vm[x]&&dk((y*W+x)*4))n++}if(n<(xr-xl)*.01)cutR.push([a+1,lines[i+1][1]+1])}
    for(let i=0;i+1<cols.length;i++){const a=cols[i][1],b=cols[i+1][0];if(b-a<8)continue;let n=0;for(let x=a+1;x<b;x++){if(vm[x])continue;for(let y=t0;y<t1;y++)if(!hm[y]&&dk((y*W+x)*4))n++}if(n<th*.01)cutC.push([a+1,cols[i+1][1]+1])}}
  const keepOf=(cut,n)=>{const k=[];let p=0;cut.forEach(([a,b])=>{if(a>p)k.push([p,a]);p=b});k.push([p,n]);return k};
  /* 表格上面只留「工程名稱」那一行（監測廠商、觀測項目不要） */
  const eng=tok.find(t=>t.cy<top&&/^工程名稱/.test(t.s)),pv=eng&&tok.filter(t=>t.cy<eng.cy-eng.fs*.5).sort((a,b)=>b.cy-a.cy)[0],hs=eng?Math.max(0,Math.round(pv?Math.max((pv.cy+eng.cy)/2,eng.cy-eng.fs*.9):eng.cy-eng.fs*.7)):top;
  /* 一頁裡的幾組表格：每組從「日期」那列開始；註解 (1)(2)… 在最後 */
  const lineAbove=y=>{let r=null;lines.forEach(l=>{if(l[1]<y)r=l[0]});return r},G=tok.filter(t=>t.s==='日期'&&t.cy>top).map(t=>lineAbove(t.cy)).filter(v=>v!=null).filter((v,i,A)=>A.indexOf(v)===i).sort((a,b)=>a-b);
  const fn=tok.filter(t=>t.cy>top&&/^\(\d+\)/.test(t.s)).sort((a,b)=>a.cy-b.cy)[0],fs0=fn?lineAbove(fn.cy):null,fst=fs0!=null&&(!G.length||fs0>G[G.length-1])?fs0:H;
  const chunks=[];if(G.length>2)for(let i=0;i<G.length;i+=2)chunks.push([G[i],i+2<G.length?G[i+2]:fst]);else chunks.push([G.length?G[0]:top,fst]);
  const KR0=keepOf(cutR,H),KC=keepOf(cutC,W),nw=KC.reduce((s,[a,b])=>s+b-a,0),un=tok.find(t=>t.cy<top&&t.cy>hs&&/^單位/.test(t.s)),
    /* 照範本：表格上面的「工程名稱」那行不放，單位另外寫在投影片右上角 */
    unit=un?tok.filter(t=>t.cy<top&&Math.abs(t.cy-un.cy)<un.fs*.9&&t.x>=un.x-2).sort((a,b)=>a.x-b.x).map(t=>t.s).join('').replace(/\s+/g,'').replace(/^單位[:：]?/,'單位：').replace(/cm2\b/,'cm²'):'';
  const cut=(R)=>R.flatMap(([a,b])=>KR0.map(([c,e])=>[Math.max(a,c),Math.min(b,e)]).filter(([c,e])=>e>c));
  return chunks.map(([g0,g1])=>{const R=cut([[g0,g1]].concat(fst<H?[[fst,H]]:[])),nh=R.reduce((s,[a,b])=>s+b-a,0),o=cv(nw,nh),ox=o.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,nw,nh);o.unit=unit;
    let oy=0;R.forEach(([a,b])=>{if(b<=top&&cutC.length){/* 表格上面的字：右邊的「單位」靠右放 */const u=tok.find(t=>t.cy>a&&t.cy<b&&/^單位/.test(t.s));const ux=u?Math.max(0,u.x-8):W,lw=Math.min(ux,nw-(W-ux));ox.drawImage(C,X0,Y0+a,lw,b-a,0,oy,lw,b-a);if(u)ox.drawImage(C,X0+ux,Y0+a,W-ux,b-a,nw-(W-ux),oy,W-ux,b-a)}
      else{let ox0=0;KC.forEach(([c,e])=>{ox.drawImage(C,X0+c,Y0+a,e-c,b-a,ox0,oy,e-c,b-a);ox0+=e-c})}oy+=b-a});return o})}
/* 粉紅框的預設位置（照 B、C 基地的配置示意圖量的；比例座標 x,y,寬,高；pg＝第幾張配置圖） */
const BOX0={C:{TI:{pg:0,r:[[.088,.325,.05,.08],[.165,.385,.05,.07],[.24,.47,.05,.07],[.345,.64,.048,.065],[.408,.68,.048,.065],[.436,.65,.048,.065],[.593,.655,.045,.065],[.683,.66,.045,.06],[.793,.665,.045,.065],[.825,.65,.045,.06],[.869,.65,.045,.065]]},
    SM:{pg:0,r:[[.09,.15,.83,.075],[.075,.28,.095,.28],[.13,.595,.815,.075],[.87,.28,.09,.27]]},
    RB:{pg:1,r:[[.245,.185,.165,.07],[.58,.185,.145,.07],[.84,.32,.085,.14],[.07,.44,.075,.135],[.255,.685,.155,.07],[.585,.685,.14,.07]],
      /* 鋼筋計每 2 組一頁，右邊放大的局部（v＝範圍）和紅點（d） */
      z:[{v:[.03,.12,.42,.5],d:[[.337,.241],[.136,.524]]},{v:[.55,.12,.42,.5],d:[[.67,.241],[.856,.41]]},{v:[.03,.58,.94,.3],d:[[.34,.703],[.67,.703]]}]},
    OW:{pg:1,r:[[.065,.22,.075,.045],[.855,.665,.075,.05]]}},
  B:{TI:{pg:0,r:[[.54,.19,.045,.055],[.545,.285,.045,.055],[.66,.255,.045,.055],[.49,.26,.045,.055],[.57,.905,.045,.055],[.62,.905,.045,.055]]},
    SM:{pg:0,r:[[.14,.16,.075,.56],[.77,.13,.075,.75],[.14,.83,.69,.06]]}}};
const boxOf=(s,code)=>(CFG.box&&CFG.box[s]&&CFG.box[s][code])||(BOX0[s]&&BOX0[s][code])||{pg:0,r:[]};
const PINK='#e4007f';
/* 配置圖畫上粉紅框，裁掉標題和白邊 */
function mapWith(m,b){const src=m.c,c=cv(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);x.strokeStyle=PINK;x.lineWidth=Math.max(3,src.width/300);
  b.r.forEach(([a,y,w,h])=>x.strokeRect(a*c.width,y*c.height,w*c.width,h*c.height));
  const bx=m.ink||(m.ink=inkBox(src,0,src.height*.1,src.width,src.height)||[0,0,src.width,src.height]),o=cv(bx[2]-bx[0]+20,bx[3]-bx[1]+20),ox=o.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,o.width,o.height);ox.drawImage(c,bx[0]-10,bx[1]-10,o.width,o.height,0,0,o.width,o.height);return o}
/* 拼成一頁的內容區（比例和簡報內容區一樣）。照範本：表格放大到約一半寬、拉高到約七成高，靠上放；
   mode：R＝表格左、圖右；L＝圖左、表格右；很扁的圖＝表格在上、圖在下 */
const fitIn=(c,w,h)=>{const k=Math.min(w/c.width,h/c.height);return[c.width*k,c.height*k]};
function compose(tab,map,mode){const W=2424,H=1136,g=50,o=cv(W,H),x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
  const wide=map&&map.width/map.height>2.6,s=Math.min(W*.55/tab.width,.8,H/tab.height),tw=tab.width*s,th=Math.max(tab.height*s,Math.min(tab.height*s*1.7,H*(wide?.55:.7)));
  if(!map){x.drawImage(tab,(W-tw)/2,0,tw,th);return o}
  if(wide){x.drawImage(tab,(W-tw)/2,0,tw,th);const[mw,mh]=fitIn(map,W,H-th-g);x.drawImage(map,(W-mw)/2,th+g,mw,mh);return o}
  const[mw,mh]=fitIn(map,W-tw-g,th),my=(th-mh)/2;
  if(mode==='L'){x.drawImage(map,0,my,mw,mh);x.drawImage(tab,W-tw,0,tw,th)}else{x.drawImage(tab,0,0,tw,th);x.drawImage(map,W-mw,my,mw,mh)}return o}
/* 只有一張圖（整張配置圖、位置圖）：放大到整個內容區 */
function fitImg(c){const W=2424,H=1136,o=cv(W,H),x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);const[w,h]=fitIn(c,W,H);x.drawImage(c,(W-w)/2,0,w,h);return o}
const toImg=async c=>{const b=await new Promise(ok=>c.toBlob(ok,'image/png'));return{b,w:c.width,h:c.height,url:URL.createObjectURL(b)}};
/* 放大的局部配置圖，畫紅點 */
function zoomMap(m,z){const src=m.c,[x,y,w,h]=z.v,o=cv(w*src.width,h*src.height),ox=o.getContext('2d');ox.drawImage(src,x*src.width,y*src.height,o.width,o.height,0,0,o.width,o.height);ox.fillStyle='#e00000';
  (z.d||[]).forEach(([a,b])=>{ox.beginPath();ox.arc((a-x)*src.width,(b-y)*src.height,Math.max(8,src.width*.009),0,Math.PI*2);ox.fill()});return o}
/* 水位觀測井：表格疊在配置圖中間 */
function composeOver(tab,map){const W=2424,H=1136,o=cv(W,H),x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);const s=Math.min(W/map.width,H/map.height),mw=map.width*s,mh=map.height*s,ml=(W-mw)/2,mt=(H-mh)/2;x.drawImage(map,ml,mt,mw,mh);
  const t=Math.min(mw*.5/tab.width,mh*.62/tab.height),tw=tab.width*t,th=tab.height*t,tl=ml+mw*.45-tw/2,tt=mt+mh*.5-th/2;x.fillStyle='#fff';x.fillRect(tl-12,tt-12,tw+24,th+24);x.drawImage(tab,tl,tt,tw,th);return o}
async function buildMon(r){r.ov={};if(r.site0)URL.revokeObjectURL(r.site0.url);r.site0=r.mapC[0]?await toImg(fitImg(mapWith(r.mapC[0],{r:[]}))):null;for(const sh of r.shots){const code=(/\(([A-Z]+)\)/.exec(sh.type)||[])[1]||'',b=boxOf(r.site,code),m=r.mapC[b.pg]||r.mapC[0],z=b.z||(BOX0[r.site]&&BOX0[r.site][code]&&BOX0[r.site][code].z);if(sh.img)URL.revokeObjectURL(sh.img.url);
    let c;if(!m)c=compose(sh.c,null);else if(code==='OW')c=composeOver(sh.c,mapWith(m,b));else if(z&&sh.of>1){c=compose(sh.c,zoomMap(m,z[sh.k%z.length]),sh.k%2?'R':'L');if(!r.ov[code])r.ov[code]=await toImg(fitImg(mapWith(m,b)))}else c=compose(sh.c,mapWith(m,b),'R');
    sh.img=await toImg(c)}}
async function readPdf(f){const lib=await loadPdfjs(),doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,pages=[];
  for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);pages.push({n:i,items:(await pg.getTextContent()).items})}
  const r=monParse(pages);r.file=f.name;r.mapC=[];for(const n of r.maps)r.mapC.push(await pageCanvas(await doc.getPage(n),2.4));
  const out=[];for(const sh of r.shots){const L=await shotOf(lib,await doc.getPage(sh.n),pages[sh.n-1].items)||[];L.forEach((c,k)=>out.push(Object.assign({},sh,{c,k,of:L.length,unit:c.unit||''})))}r.shots=out;await buildMon(r);return r}
async function addPdfs(files){let bad=0,net=0;for(const f of files){try{const r=await readPdf(f);if(!r.site||!r.from||!r.shots.length){bad++;continue}const i=MON.findIndex(x=>x.site===r.site&&x.from===r.from);if(i>=0)MON.splice(i,1,r);else MON.push(r)}catch(e){console.error(e);if(e.message==='net'){net=1;break}bad++}}
  MON.sort((a,b)=>a.site<b.site?-1:a.site>b.site?1:a.from<b.from?-1:1);render();
  toast(net?'讀 PDF 的工具載入失敗：可能是網路擋住了外部網址（cdnjs.cloudflare.com）':bad?bad+' 份 PDF 看不懂格式，沒有加入':'已讀入 PDF')}
const monIn=()=>MON.filter(m=>m.to>=UI.a&&m.from<=UI.b);
/* 每種儀器一塊；期間內有幾份 PDF 就有幾頁。順序照範本：TI → SM → RB（含平面圖）→ OW */
const MORD=t=>{const i=['TI','SM','RB','OW'].indexOf((/\(([A-Z]+)\)/.exec(t)||[])[1]);return i<0?9:i};
function monBlocks(){const o={};[...new Set(monIn().map(m=>m.site))].forEach(s=>{const L=monIn().filter(m=>m.site===s),types=[...new Set(L.flatMap(m=>m.shots.map(x=>x.type)))].sort((a,b)=>MORD(a)-MORD(b)),band='三、上週進度說明('+s+'基地-安全監測)',per=m=>'觀測日期 '+roc(m.from)+'～'+roc(m.to)+'，'+m.file;
  /* 照範本：每個基地第一張是整張配置圖 */
  o['mt'+s+'0']=()=>L.filter(m=>m.site0).map(m=>({id:'mt'+s+'0',band,sub:'',src:'配置圖（'+per(m)+'）',img:[m.site0]}));
  types.forEach(ty=>{const code=(/\(([A-Z]+)\)/.exec(ty)||[])[1]||ty;o['mt'+s+code]=()=>L.flatMap(m=>{const S=m.shots.filter(x=>x.type===ty&&x.img);
    return(m.ov&&m.ov[code]?[{id:'mt'+s+code,band,sub:'',src:ty+' 位置圖（'+per(m)+'）',img:[m.ov[code]]}]:[]).concat(S.map((x,j)=>({id:'mt'+s+code,band,sub:ty,unit:x.unit,src:per(m)+(S.length>1?'，第 '+(j+1)+'/'+S.length+' 張':''),img:[x.img]})))})})});return o}
/* 調整粉紅框：在配置圖上拖曳畫框，點框框刪掉 */
const BXU={s:'',code:'',pg:0};
function vBox(){const S=[...new Set(MON.map(m=>m.site))];if(!S.length)return'';if(!ADM())return'<div class="card note">要調整配置圖上的粉紅框，請先到「設定」頁輸入設定密碼。</div>';if(!S.includes(BXU.s))BXU.s=S[0];const m=MON.filter(x=>x.site===BXU.s).pop(),codes=[...new Set(m.shots.map(x=>(/\(([A-Z]+)\)/.exec(x.type)||[])[1]).filter(Boolean))];
  if(!codes.includes(BXU.code))BXU.code=codes[0]||'';const b=boxOf(BXU.s,BXU.code),pg=Math.min(b.pg,m.mapC.length-1),mc=m.mapC[pg];if(!mc)return'';if(!mc.url)mc.url=mc.c.toDataURL('image/jpeg',.85);
  const own=!!(CFG.box&&CFG.box[BXU.s]&&CFG.box[BXU.s][BXU.code]);
  return`<details class="card"${UI.boxOpen?' open':''} data-boxd><summary><b>調整配置圖的粉紅框</b> <span class="mu">（每週的配置圖一樣，框好一次之後都會照這個位置）</span></summary>
  <div class="flt">${S.map(x=>`<button class="btn${x===BXU.s?' on':''}" data-a="bxS" data-v="${x}">${x}基地</button>`).join('')}<span class="mu">儀器：</span>${codes.map(x=>`<button class="btn${x===BXU.code?' on':''}" data-a="bxC" data-v="${x}">${x}</button>`).join('')}
  ${m.mapC.length>1?`<span class="mu">用第幾張配置圖：</span>${m.mapC.map((_,i)=>`<button class="btn${i===pg?' on':''}" data-a="bxP" data-v="${i}">${i+1}</button>`).join('')}`:''}<button class="btn" data-a="bxR">${own?'恢復預設位置':'（目前是預設位置）'}</button></div>
  <div class="note">在圖上<b>按住拖曳</b>畫一個新框；<b>點一下框框</b>刪掉它。改完會自動存起來，同事也會看到。</div>
  <div class="bxw" data-bxw><img src="${mc.url}" alt="配置示意圖" draggable="false">${b.r.map((q,i)=>`<i class="bx" data-bxi="${i}" style="left:${q[0]*100}%;top:${q[1]*100}%;width:${q[2]*100}%;height:${q[3]*100}%"></i>`).join('')}</div></details>`}
async function boxSave(b,what){CFG.box=CFG.box||{};CFG.box[BXU.s]=CFG.box[BXU.s]||{};if(b)CFG.box[BXU.s][BXU.code]=b;else delete CFG.box[BXU.s][BXU.code];log('改粉紅框',BXU.s+'基地 '+BXU.code+'：'+what);save();
  for(const m of MON)if(m.site===BXU.s)await buildMon(m);render()}
let drag=null;
document.addEventListener('pointerdown',e=>{const w=e.target.closest('[data-bxw]');if(!w)return;const bi=e.target.closest('[data-bxi]'),R=w.getBoundingClientRect();
  if(bi){const b=JSON.parse(JSON.stringify(boxOf(BXU.s,BXU.code)));b.r.splice(+bi.dataset.bxi,1);needMe(()=>boxSave(b,'刪掉一個框'));return}
  e.preventDefault();const el=document.createElement('i');el.className='bx new';w.appendChild(el);drag={w,R,el,x:(e.clientX-R.left)/R.width,y:(e.clientY-R.top)/R.height,q:null}});
document.addEventListener('pointermove',e=>{if(!drag)return;const{R,el}=drag,x=Math.min(1,Math.max(0,(e.clientX-R.left)/R.width)),y=Math.min(1,Math.max(0,(e.clientY-R.top)/R.height)),q=[Math.min(x,drag.x),Math.min(y,drag.y),Math.abs(x-drag.x),Math.abs(y-drag.y)];drag.q=q;
  Object.assign(el.style,{left:q[0]*100+'%',top:q[1]*100+'%',width:q[2]*100+'%',height:q[3]*100+'%'})});
document.addEventListener('pointerup',()=>{if(!drag)return;const q=drag.q;drag.el.remove();drag=null;if(!q||q[2]<.005||q[3]<.005)return;const b=JSON.parse(JSON.stringify(boxOf(BXU.s,BXU.code)));b.r.push(q.map(v=>Math.round(v*1000)/1000));needMe(()=>boxSave(b,'加一個框'))});
/* ---------- 每塊的標題（可以自己改，記在這台裝置） ---------- */
const pages=f=>{const r=f();return(Array.isArray(r)?r:[r]).map(p=>Object.assign({},p,{band:CFG.title[p.id]||p.band}))};
/* 表格切頁：一頁最多 n 列資料，不會把合併的格子切開；超過的頁加「（續）」 */
function split(p){if(p.img)return p.img.map((m,i)=>Object.assign({},p,{img:[m],sub:p.sub+(p.img.length>1?'（'+(i+1)+'/'+p.img.length+'）':'')}));
  const lines=r=>Math.max(1,...r.map(c=>c.t.split('\n').length/(c.rs||1))),max=p.rows||p.max||(p.fs&&p.fs<13?14:10),out=[];let cur=[],n=0,hold=0;
  p.body.forEach(r=>{const L=p.rows?1:lines(r)>2?1.6:1;if(n+L>max&&!hold&&cur.length){out.push(cur);cur=[];n=0}cur.push(r);n+=L;hold=Math.max(hold-1,...r.map(c=>c.rs-1))});if(cur.length||!out.length)out.push(cur);
  return out.map((b,i)=>Object.assign({},p,{body:b,band:p.band+(i&&!p.rows?'（續）':''),foot:i===out.length-1||p.rows?p.foot:'',unit:p.chip?p.chip(b):p.unit,sub:p.sub+(p.rows&&out.length>1?'（第 '+(i+1)+'/'+out.length+' 頁）':'')}))}
/* ---------- 版面計算（簡報、圖片共用）：1280×720 像素＝13.333×7.5 吋 ---------- */
const SW=1280,SH=720,TX=34,TW=1212,TY=142,BAND=84,TBX=14,TBW=SW-28;/* 表格照範本幾乎滿版寬 */
/* 範本右上角的 QR code 和公司 logo：正式版的圖存在 Google，登入後才由後端傳來（不寫在網頁檔裡）；測試版沒有圖。LW×LH 是放在投影片上的大小 */
let LOGO='',LW=Math.round(74*681/148),LX=SW-6-LW;const LH=74;
const titleFs=t=>Math.min(43,(LX-24-24)/Math.max(1,tw(t,1)*1.08));
const tw=(s,fs)=>[...s].reduce((a,c)=>a+(c<'\u0100'?.52:1),0)*fs;
function wrap(s,w,fs){const out=[];String(s).split('\n').forEach(line=>{let cur='';for(const ch of line){if(cur&&tw(cur+ch,fs)>w){out.push(cur);cur=ch}else cur+=ch}out.push(cur)});return out}
function grid(rows,nc){const G=rows.map(()=>Array(nc).fill(null));rows.forEach((r,y)=>{let x=0;r.forEach(c=>{while(x<nc&&G[y][x])x++;if(x>=nc)return;for(let j=0;j<c.rs;j++)for(let i=0;i<c.cs;i++)if(G[y+j]&&x+i<nc)G[y+j][x+i]=j||i?{by:c,h:j===0,v:j>0}:{c};x+=c.cs})});return G}
function layout(p){const rows=p.head.concat(p.body),nc=p.w.length,G=grid(rows,nc),sum=p.w.reduce((a,b)=>a+b,0),W=p.w.map(x=>x/sum*TBW),X=[TBX];W.forEach(w=>X.push(X[X.length-1]+w));
  let fs=(p.fs||(p.body.length>8||nc>12?13:15))*96/72;const ty=p.top||TY,avail=SH-ty-(p.foot?84:34),hs=p.hs||1,rk=p.rk||2.3,nh=p.head.length,F=y=>y<nh?fs*hs:fs;let H;
  for(let k=0;k<8;k++){H=G.map((r,y)=>{const f=F(y),lh=f*1.25,pad=f*(p.pad||.55);return Math.max(f*rk,...r.map((g,x)=>{if(!g||!g.c||g.c.rs>1)return 0;const w=W.slice(x,x+g.c.cs).reduce((a,b)=>a+b,0)-8;return wrap(g.c.t,w,f).length*lh+pad*2}))});
    G.forEach((r,y)=>r.forEach((g,x)=>{if(!g||!g.c||g.c.rs<2)return;const f=F(y),w=W.slice(x,x+g.c.cs).reduce((a,b)=>a+b,0)-8,need=wrap(g.c.t,w,f).length*f*1.25+f*2*(p.pad||.55),have=H.slice(y,y+g.c.rs).reduce((a,b)=>a+b,0);if(need>have)H[y+g.c.rs-1]+=need-have}));
    const tot=H.reduce((a,b)=>a+b,0);if(tot<=avail||fs<=11)break;fs-=1.3}
  /* 一張固定幾列的表（送審明細）：照範本把列拉高，填滿投影片 */
  if(p.rows){const hh=H.slice(0,p.head.length).reduce((a,b)=>a+b,0),rh=(avail-hh-14)/p.rows;for(let y=p.head.length;y<H.length;y++)H[y]=Math.max(H[y],Math.min(rh,fs*5))}
  const Y=[ty];H.forEach(h=>Y.push(Y[Y.length-1]+h));return{G,W,X,H,Y,fs,hs,nh,F}}
/* 統計期間：照範本，兩個日期各一個黃框，中間「~」，放在表格右上方 */
function perGeo(p){const f=15,[a,b]=perTxt().split(' ～ '),y=(p.top||TY)-28,w=t=>tw(t,f)+18,w2=w(b),x2=TBX+TBW-w2,tx=x2-12,w1=w(a),x1=tx-12-w1;return{f,y,tx,lx:x1-8,d:[{t:a,x:x1,w:w1},{t:b,x:x2,w:w2}]}}
/* 加粗的框線（範本的黑框、粗線）：box＝自主檢查「本期」那一塊；frames＝其他（送審總表） */
function frameRects(p,L){const{X,Y}=L,R=[];if(p.box){const[a,n]=p.box;R.push({x:X[a],y:Y[0],w:X[a+n]-X[a],h:Y[Y.length-1]-Y[0]})}
  (p.frames||[]).forEach(f=>{const r0=f.r?f.r[0]:0,rn=f.r?f.r[1]:Y.length-1;if(f.bar)R.push({bar:1,x:X[f.c[0]]-1.5,y:Y[r0],w:3,h:Y[r0+rn]-Y[r0]});else R.push({x:X[f.c[0]],y:Y[r0],w:X[f.c[0]+f.c[1]]-X[f.c[0]],h:Y[r0+rn]-Y[r0]})});return R}
/* ---------- 存成圖片：SVG 畫好再轉 PNG ---------- */
const FONT="'DFKai-SB','BiauKai','標楷體','KaiTi','AR PL UKai TW','Noto Serif TC',serif";
const FILL={Q:'#b0bcde',q:'#b0bcde',S:'#f2f4f9',T:'#e4e7f3',h:'#4f6fa8',l:'#7d95c4',n:'#4f6fa8',y:'#fff59d',x:'#ffcdd2',B:'#dae3f3',G:'#e2efda',P:'#fce4d6',Y:'#fff4c2'};
/* 網頁上的投影片和「存成圖片」不放 logo 和 QR code，只有下載的簡報（pptx）有（使用者 12-27 決定） */
function svgOf(p,L){const o=[`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" font-family="${FONT}"><rect width="${SW}" height="${SH}" fill="#fff"/><rect width="${SW}" height="${BAND}" fill="#eef2f5"/><text x="24" y="57" font-size="${titleFs(p.band)}" fill="#000">${E(p.band)}</text>`];
  String(p.sub||'').split('\n').forEach((t,i)=>o.push(`<text x="${TX}" y="${118+i*24}" font-size="20" font-weight="bold" xml:space="preserve">${E(t)}</text>`));
  if(p.per){const g=perGeo(p);o.push(`<text x="${g.lx}" y="${g.y+17}" font-size="${g.f}" text-anchor="end">統計期間</text><text x="${g.tx}" y="${g.y+17}" font-size="${g.f}" text-anchor="middle">~</text>`);g.d.forEach(d=>o.push(`<rect x="${d.x}" y="${g.y}" width="${d.w}" height="23" fill="#fff2cc"/><text x="${d.x+d.w/2}" y="${g.y+17}" font-size="${g.f}" text-anchor="middle" fill="#0000ff">${E(d.t)}</text>`))}
  if(p.unit)o.push(`<text x="${SW-TX}" y="120" font-size="20" text-anchor="end">${E(p.unit)}</text>`);
  if(p.img){const m=p.img[0],k=Math.min(TW/m.w,(SH-TY-20)/m.h),w=m.w*k,h=m.h*k;o.push(`<image href="${m.data||m.url}" x="${(SW-w)/2}" y="${TY}" width="${w}" height="${h}"/>`)}
  else{L=L||layout(p);const{G,W,X,Y}=L;
    G.forEach((r,y)=>r.forEach((g,x)=>{if(!g||!g.c)return;const c=g.c,w=W.slice(x,x+c.cs).reduce((a,b)=>a+b,0),h=Y[y+c.rs]-Y[y],k=c.k.split(' ').find(z=>FILL[z]),fill=c.bg||(k?FILL[k]:'#fff'),dark=['h','l','n','Q','q'].includes(k);
      o.push(`<rect x="${X[x]}" y="${Y[y]}" width="${w}" height="${h}" fill="${fill}" stroke="#5a6f96" stroke-width="1.2"/>`);if(c.bar)o.push(`<rect x="${X[x]}" y="${Y[y]}" width="6" height="${h}" fill="${c.bar}"/>`);
      const fs=L.F(y),ln=wrap(c.t,w-8,fs),left=/L/.test(c.k),lh=fs*1.25,y0=Y[y]+h/2-(ln.length-1)*lh/2+fs*.36;
      ln.forEach((t,i)=>{const c2=i>0&&c.c2,col=c2?c.c2:dark?'#fff':/r/.test(c.k)?'#ff0000':c.col||'#000';if(c2&&c.pill){const pw=tw(t,fs)+fs*.9;o.push(`<rect x="${(left?X[x]+6:X[x]+w/2-pw/2)}" y="${y0+i*lh-fs*.95}" width="${pw}" height="${fs*1.3}" rx="${fs*.65}" fill="${c2}" fill-opacity=".14"/>`)}
        o.push(`<text x="${left?X[x]+6:X[x]+w/2}" y="${y0+i*lh}" font-size="${c2&&!c.pill?fs*.82:fs}" text-anchor="${left?'start':'middle'}" fill="${col}"${k==='Q'?' font-weight="bold"':''}>${E(t)}</text>`)})}));
    frameRects(p,L).forEach(r=>o.push(r.bar?`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#000"/>`:`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="#000" stroke-width="3"/>`));
    if(p.foot){const fl=wrap(p.foot,TW-20,15).slice(0,4);fl.forEach((t,i)=>o.push(`<text x="${TX}" y="${SH-70+i*19}" font-size="15">${E(t)}</text>`))}}
  return o.join('')+'</svg>'}
async function pngOf(p){if(p.img&&!p.img[0].data)p.img[0].data=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(p.img[0].b)});
  const u=URL.createObjectURL(new Blob([svgOf(p)],{type:'image/svg+xml'}));try{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=SW*1.5;c.height=SH*1.5;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('png')),'image/png'))}finally{setTimeout(()=>URL.revokeObjectURL(u),2e4)}}
/* ---------- 簡報檔（.pptx）：PowerPoint 原生表格，可以再改字 ---------- */
const EM=px=>Math.round(px*9525),LOGOB=()=>{const b=atob(LOGO.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:'image/png'})};
/* 換 logo 圖：縮成高 148 像素的 PNG 存到 Google */
async function useLogo(d){LOGO=d||'';if(LOGO)await new Promise(ok=>{const im=new Image();im.onload=()=>{LW=Math.round(LH*im.naturalWidth/im.naturalHeight);LX=SW-6-LW;ok()};im.onerror=ok;im.src=LOGO});SLC.clear()}
async function setLogo(f){try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const h=148,w=Math.min(1200,Math.round(im.naturalWidth*h/im.naturalHeight)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#eef2f5';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
  const d=c.toDataURL('image/png');await BACK.saveLogo(d);await useLogo(d);render();toast('logo 已換好')}catch(e){console.error(e);toast('logo 沒有存到：'+e.message)}}
function pptx(P,name){const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',O='http://schemas.openxmlformats.org/',N=`xmlns:a="${O}drawingml/2006/main" xmlns:r="${O}officeDocument/2006/relationships" xmlns:p="${O}presentationml/2006/main"`,RT=O+'officeDocument/2006/relationships/',CT='application/vnd.openxmlformats-officedocument.';
  const X=s=>E(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')),rel=L=>H+`<Relationships xmlns="${O}package/2006/relationships">${L.map((x,i)=>`<Relationship Id="rId${i+1}" Type="${RT+x[0]}" Target="${x[1]}"/>`).join('')}</Relationships>`,sf=c=>`<a:solidFill><a:srgbClr val="${c}"/></a:solidFill>`,ft='<a:latin typeface="標楷體"/><a:ea typeface="標楷體"/><a:cs typeface="標楷體"/>';
  const ROOT='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  let sid=10;const box=(x,y,w,h,fill,line)=>`<p:sp><p:nvSpPr><p:cNvPr id="${++sid}" name="框 ${sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(x)}" y="${EM(y)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${fill?sf(fill):'<a:noFill/>'}${line?`<a:ln w="38100">${sf(line)}</a:ln>`:'<a:ln><a:noFill/></a:ln>'}</p:spPr></p:sp>`;
  const tb=(x,y,w,h,txt,sz,o={})=>`<p:sp><p:nvSpPr><p:cNvPr id="${++sid}" name="文字 ${sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(x)}" y="${EM(y)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${o.anc||'ctr'}"/><a:lstStyle/>${String(txt).split('\n').map(t=>`<a:p><a:pPr algn="${o.al||'l'}"/><a:r><a:rPr lang="zh-TW" sz="${Math.round(sz*100)}"${o.b?' b="1"':''}>${sf(o.c||'000000')}${ft}</a:rPr><a:t>${X(t)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`;
  const media=LOGO?[LOGOB()]:[],slides=P.map((p,si)=>{const sp=[tb(24,0,LX-30,BAND,p.band,titleFs(p.band)*.75),tb(TX,104,800,String(p.sub||'').split('\n').length*24+4,p.sub||'',15,{b:1,anc:'t'})];if(p.per){const g=perGeo(p);sp.push(tb(g.lx-200,g.y,200,23,'統計期間',g.f*.75,{al:'r'}),tb(g.tx-10,g.y,20,23,'~',g.f*.75,{al:'ctr'}));g.d.forEach(d=>sp.push(box(d.x,g.y,d.w,23,'FFF2CC',''),tb(d.x,g.y,d.w,23,d.t,g.f*.75,{al:'ctr',c:'0000FF'})))}if(p.unit)sp.push(tb(SW-TX-420,100,420,30,p.unit,15,{al:'r'}));let rels=[['slideLayout','../slideLayouts/slideLayout1.xml']];
    if(p.img){const m=p.img[0],k=Math.min(TW/m.w,(SH-TY-20)/m.h),w=m.w*k,h=m.h*k;media.push(m.b);rels.push(['image','../media/image'+media.length+'.png']);
      sp.push(`<p:pic><p:nvPicPr><p:cNvPr id="${++sid}" name="圖片 ${sid}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${EM((SW-w)/2)}" y="${EM(TY)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`)}
    else{const L=layout(p),{G,W,H:RH}=L,ln=['lnL','lnR','lnT','lnB'].map(k=>`<a:${k} w="12700">${sf('5A6F96')}</a:${k}>`).join('');
      const cell=(c,at,y)=>{const pt=L.F(y)*72/96,k=c?c.k.split(' ').find(z=>FILL[z]):'',dark=['h','l','n','Q','q'].includes(k),red=c&&/r/.test(c.k),hx=v=>v.slice(1).toUpperCase(),lnC=c&&c.bar?ln.replace(/<a:lnL w="12700"><a:solidFill><a:srgbClr val="5A6F96"\/><\/a:solidFill><\/a:lnL>/,`<a:lnL w="57150">${sf(hx(c.bar))}</a:lnL>`):ln;
        return`<a:tc${at}><a:txBody><a:bodyPr/><a:lstStyle/>${(c?c.t:'').split('\n').map((t,li)=>`<a:p><a:pPr algn="${c&&/L/.test(c.k)?'l':'ctr'}"/>${t?`<a:r><a:rPr lang="zh-TW" sz="${Math.round(pt*100*(li&&c.c2&&!c.pill?.82:1))}"${li&&c.pill||k==='Q'?' b="1"':''}>${sf(li&&c.c2?hx(c.c2):dark?'FFFFFF':red?'FF0000':c&&c.col?hx(c.col):'000000')}${ft}</a:rPr><a:t>${X(t)}</a:t></a:r>`:`<a:endParaRPr lang="zh-TW" sz="${Math.round(pt*100)}"/>`}</a:p>`).join('')}</a:txBody><a:tcPr marL="45720" marR="45720" marT="22860" marB="22860" anchor="ctr">${lnC}${sf(c&&c.bg?hx(c.bg):k?FILL[k].slice(1).toUpperCase():'FFFFFF')}</a:tcPr></a:tc>`};
      const tr=G.map((r,y)=>`<a:tr h="${EM(RH[y])}">${r.map(g=>!g?cell(null,'',y):g.c?cell(g.c,(g.c.rs>1?` rowSpan="${g.c.rs}"`:'')+(g.c.cs>1?` gridSpan="${g.c.cs}"`:''),y):cell(null,(g.v?' vMerge="1"':'')+(g.h||g.v&&g.by.cs>1&&r.indexOf(g)>0&&r[r.indexOf(g)-1]&&r[r.indexOf(g)-1].by===g.by?' hMerge="1"':''),y)).join('')}</a:tr>`).join('');
      sp.push(`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${++sid}" name="表格 ${sid}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${EM(TBX)}" y="${EM(L.Y[0])}"/><a:ext cx="${EM(TBW)}" cy="${EM(RH.reduce((a,b)=>a+b,0))}"/></p:xfrm><a:graphic><a:graphicData uri="${O}drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="0"/><a:tblGrid>${W.map(w=>`<a:gridCol w="${EM(w)}"/>`).join('')}</a:tblGrid>${tr}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`);
      frameRects(p,L).forEach(r=>sp.push(r.bar?box(r.x,r.y,r.w,r.h,'000000',''):box(r.x,r.y,r.w,r.h,'','000000')));
      if(p.foot)sp.push(tb(TX,SH-84,TW,74,p.foot,11.5,{anc:'t'}))}
    if(LOGO){rels.push(['image','../media/image1.png']);sp.push(`<p:pic><p:nvPicPr><p:cNvPr id="${++sid}" name="logo ${sid}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId${rels.length}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${EM(LX)}" y="${EM(5)}"/><a:ext cx="${EM(LW)}" cy="${EM(LH)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`)}
    sp.push(box(SW-62,SH-38,1.3,26,'7F7F7F',''),`<p:sp><p:nvSpPr><p:cNvPr id="${++sid}" name="頁碼 ${sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(SW-58)}" y="${EM(SH-38)}"/><a:ext cx="${EM(46)}" cy="${EM(26)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="l"/><a:fld id="{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}" type="slidenum"><a:rPr lang="zh-TW" sz="1400">${sf('000000')}${ft}</a:rPr><a:t>${si+1}</a:t></a:fld></a:p></p:txBody></p:sp>`);
    return[H+`<p:sld ${N}><p:cSld><p:spTree>${ROOT}${sp.join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`,rel(rels)]});
  const band=`<p:sp><p:nvSpPr><p:cNvPr id="2" name="標題底色"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="${EM(BAND)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="EEF2F5"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="zh-TW"/></a:p></p:txBody></p:sp>`;
  const theme=H+`<a:theme xmlns:a="${O}drawingml/2006/main" name="品管"><a:themeElements><a:clrScheme name="品管">${[['dk1','000000'],['lt1','FFFFFF'],['dk2','44546A'],['lt2','EEF1F5'],['accent1','4F6FA8'],['accent2','C0504D'],['accent3','9BBB59'],['accent4','8064A2'],['accent5','4BACC6'],['accent6','F79646'],['hlink','0563C1'],['folHlink','954F72']].map(x=>`<a:${x[0]}><a:srgbClr val="${x[1]}"/></a:${x[0]}>`).join('')}</a:clrScheme><a:fontScheme name="品管"><a:majorFont><a:latin typeface="標楷體"/><a:ea typeface="標楷體"/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="標楷體"/><a:ea typeface="標楷體"/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="品管"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
  const F=[['[Content_Types].xml',H+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="${CT}presentationml.presentation.main+xml"/>${slides.map((s,i)=>`<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="${CT}presentationml.slide+xml"/>`).join('')}<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${CT}presentationml.slideLayout+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${CT}presentationml.slideMaster+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="${CT}theme+xml"/></Types>`],
    ['_rels/.rels',rel([['officeDocument','ppt/presentation.xml']])],
    ['ppt/presentation.xml',H+`<p:presentation ${N}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((s,i)=>`<p:sldId id="${256+i}" r:id="rId${i+3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`],
    ['ppt/_rels/presentation.xml.rels',rel([['slideMaster','slideMasters/slideMaster1.xml'],['theme','theme/theme1.xml'],...slides.map((s,i)=>['slide','slides/slide'+(i+1)+'.xml'])])],
    ...slides.flatMap((s,i)=>[['ppt/slides/slide'+(i+1)+'.xml',s[0]],['ppt/slides/_rels/slide'+(i+1)+'.xml.rels',s[1]]]),
    ['ppt/slideLayouts/slideLayout1.xml',H+`<p:sldLayout ${N} type="blank" preserve="1"><p:cSld name="空白"><p:spTree>${ROOT}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`],['ppt/slideLayouts/_rels/slideLayout1.xml.rels',rel([['slideMaster','../slideMasters/slideMaster1.xml']])],
    ['ppt/slideMasters/slideMaster1.xml',H+`<p:sldMaster ${N}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${ROOT}${band}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`],['ppt/slideMasters/_rels/slideMaster1.xml.rels',rel([['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml']])],
    ['ppt/theme/theme1.xml',theme]];
  return Promise.all(media.map(b=>b.arrayBuffer())).then(B=>{B.forEach((b,i)=>F.push(['ppt/media/image'+(i+1)+'.png',new Uint8Array(b)]));saveFile(zip(F,CT+'presentationml.presentation'),name+'.pptx')})}
/* ---------- 壓縮檔（.pptx、.xlsx 都是 zip） ---------- */
const CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c>>>0}return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^c>>>8;return(c^-1)>>>0}})();
function zip(F,ty){const en=new TextEncoder(),out=[],cd=[];let off=0,cs=0;const h=(sig,a)=>{const b=new Uint8Array(4+a.reduce((n,x)=>n+x[0],0)),v=new DataView(b.buffer);v.setUint32(0,sig,true);let p=4;a.forEach(([n,x])=>{n===2?v.setUint16(p,x,true):v.setUint32(p,x,true);p+=n});return b};
  F.forEach(([n,s])=>{const nm=en.encode(n),d=typeof s==='string'?en.encode(s):s,c=CRC(d),m=[[2,20],[2,2048],[2,0],[2,0],[2,33],[4,c],[4,d.length],[4,d.length],[2,nm.length],[2,0]],l=h(0x04034b50,m),e=h(0x02014b50,[[2,20]].concat(m,[[2,0],[2,0],[2,0],[4,0],[4,off]]));out.push(l,nm,d);cd.push(e,nm);off+=l.length+nm.length+d.length;cs+=e.length+nm.length});
  return new Blob(out.concat(cd,[h(0x06054b50,[[2,0],[2,0],[2,F.length],[2,F.length],[4,cs],[4,off],[2,0]])]),{type:ty||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function xlsx(S,name){const X=s=>E(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',N='http://schemas.openxmlformats.org/',W=N+'spreadsheetml/2006/main',R=N+'officeDocument/2006/relationships',P=N+'package/2006/';
  const sh=rows=>{const w=[];rows.forEach(r=>r.forEach((c,i)=>{w[i]=Math.min(50,Math.max(w[i]||9,String(c==null?'':c).length*2+2))}));return H+`<worksheet xmlns="${W}"><cols>${w.map((x,i)=>`<col min="${i+1}" max="${i+1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map(r=>'<row>'+r.map(c=>typeof c==='number'?`<c><v>${c}</v></c>`:`<c t="inlineStr"><is><t xml:space="preserve">${X(c==null?'':c)}</t></is></c>`).join('')+'</row>').join('')}</sheetData></worksheet>`};
  const b=zip([['[Content_Types].xml',H+`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${S.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],['_rels/.rels',H+`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],['xl/workbook.xml',H+`<workbook xmlns="${W}" xmlns:r="${R}"><sheets>${S.map((s,i)=>`<sheet name="${X(s[0])}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],['xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="${P}relationships">${S.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`]].concat(S.map((s,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',sh(s[1])])));
  saveFile(b,name+'.xlsx')}
function saveFile(b,n){const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);toast('已下載 '+n)}
/* 表格攤平成一般的列（試算表、純文字用）：合併的格子只在第一格寫字 */
const flat=p=>{const G=grid(p.head.concat(p.body),p.w.length);return G.map(r=>r.map(g=>g&&g.c?(/^-?[\d,]+$/.test(g.c.t)&&g.c.t!==''?+g.c.t.replace(/,/g,''):g.c.t.replace(/\n/g,'')):''))};
/* 複製表格：貼到 PowerPoint、Word、Excel 都是表格 */
async function copyTbl(P){const st='border:1px solid #5a6f96;padding:3px 6px;text-align:center;font-family:標楷體',html=P.filter(p=>!p.img).map(p=>`<p><b>${E(p.band)}</b>　${E(p.sub||'')}${p.per?'　統計期間 '+E(perTxt()):''}</p><table style="border-collapse:collapse">${p.head.concat(p.body).map((r,y)=>'<tr>'+r.map(c=>{const k=c.k.split(' ').find(z=>FILL[z]),dark=['h','l','n','Q','q'].includes(k);return`<td${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} style="${st};${c.bg?'background:'+c.bg+';':k?'background:'+FILL[k]+';':''}${dark?'color:#fff;':/r/.test(c.k)?'color:#ff0000;':''}${/L/.test(c.k)?'text-align:left;':''}">${E(c.t).replace(/\n/g,'<br>')}</td>`}).join('')+'</tr>').join('')}</table>`).join(''),
  txt=P.filter(p=>!p.img).map(p=>flat(p).map(r=>r.join('\t')).join('\n')).join('\n\n');
  try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})]);toast('已複製，可以貼到 PowerPoint、Word 或 Excel')}
  catch(e){try{await navigator.clipboard.writeText(txt);toast('已複製（純文字），貼到 Excel 會分好格子')}catch(e2){toast('這個瀏覽器不能複製，請改用下載')}}}
/* ---------- 畫面 ---------- */
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;t.setAttribute('role','status');document.body.appendChild(t);setTimeout(()=>t.remove(),3200)}
const TABS=[['chk','自主檢查'],['sub','送審管制'],['mon','安全監測'],['set','設定']];
const htmlTbl=p=>{const sw=p.w.reduce((a,b)=>a+b,0),G=p.box?grid(p.head.concat(p.body),p.w.length):null,nr=G?G.length:0,bx=(c,y)=>{if(!G)return'';const x=G[y].findIndex(g=>g&&g.c===c),[a,n]=p.box;if(x<0||x+c.cs<=a||x>=a+n)return'';return(x===a?' bxl':'')+(x+c.cs===a+n?' bxr':'')+(y===0?' bxt':'')+(y+c.rs===nr?' bxb':'')};return`<div class="tw"><table class="t fx"><colgroup>${p.w.map(w=>`<col style="width:${(w/sw*100).toFixed(2)}%">`).join('')}</colgroup>${p.head.map((r,y)=>'<tr>'+r.map(c=>`<th${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} class="${c.k}${bx(c,y)}">${E(c.t).replace(/\n/g,'<br>')}</th>`).join('')+'</tr>').join('')}${p.body.length?p.body.map((r,y)=>'<tr>'+r.map(c=>`<td${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} class="${c.k}${bx(c,y+p.head.length)}"${c.bar||c.col||c.bg?` style="${c.bar?'border-left:6px solid '+c.bar+';':''}${c.col?'color:'+c.col+';':''}${c.bg?'background:'+c.bg+';':''}"`:''}>${c.ed?`<textarea class="pe" data-part="${E(c.ed)}" data-auto="${E(c.auto)}" rows="${Math.max(1,c.t.split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil(l.length/22)),0))}" aria-label="自檢部分"${ADM()?'':' readonly title="要改字請先到「設定」頁輸入設定密碼"'}>${E(c.t)}</textarea>`:c.c2?c.t.split('\n').map((t,i)=>i?`<br><span class="pl" style="color:${c.c2}">${E(t)}</span>`:E(t)).join(''):E(c.t).replace(/\n/g,'<br>')}</td>`).join('')+'</tr>').join(''):`<tr><td colspan="${p.w.length}" class="mu">${E(p.empty||'沒有資料')}</td></tr>`}</table></div>`};
function card(id,f,sl){let P;try{P=pages(f)}catch(e){console.error(e);return`<div class="card"><b>這一塊算不出來</b><div class="note">${E(e.message)}</div></div>`}
  const p=P[0],n=P.reduce((a,q)=>a+split(q).length,0);
  /* 自主檢查：平常顯示整張投影片的縮圖；有「自檢部分」的，按「改自檢部分的字」才換回表格改字 */
  const hasEd=sl==='auto'&&P.some(q=>!q.img&&q.body.some(r=>r.some(c=>c.ed)));if(sl==='auto')sl=!UI.ed[id];
  return`<section class="card blk"><div class="bh"><div class="bt"><input class="in tt" data-title="${E(p.id)}" value="${E(p.band)}" aria-label="簡報標題（可以改）" title="${ADM()?'簡報上方的標題，可以直接改':'要改標題請先到「設定」頁輸入設定密碼'}"${ADM()?'':' readonly'}><div class="sub">${E(p.sub||'')}${p.src?'<span class="mu">（'+E(p.src)+'）</span>':''}</div></div>
    <div class="acts"><label class="ck" title="勾起來的才會放進「下載合併簡報」"><input type="checkbox" data-a="inAll" data-v="${E(id)}"${inAll(id)?' checked':''}> 放進合併簡報</label><button class="btn p" data-a="ppt" data-v="${id}">下載簡報頁 .pptx</button>${p.img?'':`<button class="btn" data-a="cp" data-v="${id}">複製表格</button>`}<button class="btn" data-a="png" data-v="${id}">存成圖片</button>${hasEd?`<button class="btn${UI.ed[id]?' p':''}" data-a="edT" data-v="${id}">${UI.ed[id]?'✓ 改好了':'✎ 改自檢部分的字'}</button>`:''}</div></div>
    ${sl?`<div class="sls">${[...Array(n)].map((_,i)=>`<img class="sl" data-sl="${E(id)}" data-i="${i}" alt="第 ${i+1} 張投影片">`).join('')}</div>`:P.map(q=>q.img?`<div class="imgs">${q.img.map(m=>`<img src="${m.url}" alt="${E(q.sub)}">`).join('')}</div>`:(P.length>1?`<div class="note">${E(q.sub)}</div>`:'')+htmlTbl(q)).join('')}
    ${p.note?`<div class="note">${E(p.note)}</div>`:''}${p.foot&&!sl?`<div class="foot">${E(p.foot).replace(/\n/g,'<br>')}</div>`:''}<div class="note">簡報會是 ${n} 頁</div></section>`}
let REG={};
const INA=(()=>{try{return JSON.parse(localStorage.getItem(KEY+'_inall')||'{}')}catch(e){return{}}})(),inAll=id=>id in INA?INA[id]:true;
function cards(o,sl){REG=Object.assign(REG,o);return Object.entries(o).map(([k,f])=>card(k,f,sl)).join('')}
/* 網頁上直接顯示整張投影片（和「存成圖片」、下載的簡報一樣），做好的圖先記起來 */
const SLC=new Map();
async function fillSlides(){for(const im of document.querySelectorAll('img[data-sl]')){let p;try{p=allPages(im.dataset.sl)[+im.dataset.i]}catch(e){continue}if(!p)continue;
  const key=p.img?['I',p.img[0].url,p.band,p.sub,p.unit].join('|'):svgOf(p);let u=SLC.get(key);
  if(!u){try{u=URL.createObjectURL(await pngOf(p))}catch(e){console.error(e);continue}SLC.set(key,u);if(SLC.size>300){const[k0,u0]=SLC.entries().next().value;SLC.delete(k0);URL.revokeObjectURL(u0)}}
  if(im.isConnected&&im.getAttribute('src')!==u)im.src=u}}
function vWarn(){return DATA.warn&&DATA.warn.length?`<div class="card r">${DATA.warn.map(E).join('<br>')}</div>`:''}
function vPeriod(){const Q=[['w','最近一週（日～六）'],['pw','上一週'],['m','本月'],['pm','上個月']];
  const qt=(Q.find(x=>x[0]===UI.q)||[])[1];
  return`<div class="card per${UI.perOpen?'':' fold'}"><div class="pms"><b>統計期間</b><span>${E(slash(UI.a).slice(5))}～${E(slash(UI.b).slice(5))}${qt?'（'+E(qt.replace('（日～六）',''))+'）':''}</span><button class="hb" data-a="perT" aria-expanded="${UI.perOpen}">${UI.perOpen?'收起 ▴':'更改 ▾'}</button></div><b class="pt">統計期間</b>${Q.map(([k,t])=>`<button class="btn${UI.q===k?' on':''}" data-a="q" data-v="${k}">${t}</button>`).join('')}<span class="mu or">或自己選：</span><input type="date" class="in" data-d="a" value="${UI.a}" aria-label="開始日期"><span>到</span><input type="date" class="in" data-d="b" value="${UI.b}" aria-label="結束日期">
    <label class="mu">欄位寫<select class="in" data-lab>${[['auto','自動（'+(span()<=7?'本週':'本月')+'）'],['本週','本週'],['本月','本月'],['本期','本期']].map(([v,t])=>`<option value="${v}"${UI.lab===v?' selected':''}>${t}</option>`).join('')}</select></label>
    <button class="btn p" data-a="pptAll" title="自主檢查 → 安全監測 → 送審管制，合成一份">下載合併簡報 .pptx</button><span class="mu rt">資料讀取：${E(DATA.at)}　<button class="lnk" data-a="reload">重新讀取</button></span></div>`}
function vChk(){const L=DATA.src.filter(r=>r.date>=UI.a&&r.date<=UI.b&&(!UI.sp||r.pro===UI.sp)&&(!UI.ss||r.site===UI.ss)&&(!UI.sq||(r.item+r.name).includes(UI.sq))).sort((a,b)=>a.date<b.date?1:-1);
  return cards(blocks,'auto')+`<section class="card"><div class="bh"><b>明細查詢（期間內的原始資料）</b><div class="acts"><button class="btn" data-a="xlList">下載試算表 (.xlsx)</button></div></div>
    <div class="flt"><select class="in" data-f="sp"><option value="">全部專業</option>${['土建','機電'].map(x=>`<option${UI.sp===x?' selected':''}>${x}</option>`).join('')}</select><select class="in" data-f="ss"><option value="">全部基地</option>${['B','C'].map(x=>`<option value="${x}"${UI.ss===x?' selected':''}>${x}基地</option>`).join('')}</select><input class="in" data-f="sq" value="${E(UI.sq)}" placeholder="🔍 搜尋工項、檢查項目"></div>
    <div class="note">共 ${L.length} 筆，自檢次數 ${fmt(L.reduce((a,r)=>a+r.cnt,0))}、缺失 ${L.reduce((a,r)=>a+r.def,0)}</div>
    <div class="tw"><table class="t"><tr><th>日期</th><th>專業</th><th>類型</th><th>基地</th><th>工項</th><th>檢查項目</th><th>次數</th><th>缺失</th><th>歸到</th></tr>${L.slice(0,UI.lim).map(r=>`<tr><td>${slash(r.date)}</td><td>${r.pro}</td><td>${r.typ}</td><td>${r.site}</td><td>${E(r.item)}</td><td class="L">${E(r.name)}</td><td>${r.cnt}</td><td class="${r.def?'r':''}">${r.def}</td><td>${r.k>=0?E(CFG.items[r.k].name):'<span class="r">沒有對應的工程項目</span>'}</td></tr>`).join('')}</table></div>${L.length>UI.lim?'<button class="btn" data-a="more">再顯示 200 筆</button>':''}</section>`}
function vSub(){return`<div class="card per"><label><input type="checkbox" data-a="subAll"${UI.subAll?' checked':''}> 明細列出全部（不勾：只列已經送過、或 30 天內要送的）</label><span class="mu rt">統計期間內的日期是紅字；底色照送審試算表</span></div>`+cards(subBlocks(),1)}
function vMon(){const L=monIn();return`<div class="card per"><b>廠商的監測 PDF</b><label class="btn p">選 PDF（可以一次選好幾份）<input type="file" accept="application/pdf" multiple data-pdf hidden></label><span class="mu">PDF 只在這台電腦讀，不會上傳。重新整理網頁後要再選一次。</span></div>
  ${MON.length?`<div class="card"><b>已讀入</b><div class="li">${MON.map((m,i)=>`<div>${m.site}基地　${roc(m.from)}～${roc(m.to)}　<span class="mu">${E(m.file)}</span>${m.to>=UI.a&&m.from<=UI.b?'':' <span class="mu">（不在統計期間）</span>'}<button class="lnk" data-a="monX" data-v="${i}">移除</button></div>`).join('')}</div></div>`:''}
  ${MON.length&&!L.length?'<div class="card empty">已讀入的 PDF 都不在選的統計期間裡，請改統計期間。</div>':''}${cards(monBlocks(),1)}${vBox()}`}
function vSet(){if(!ADM())return`<section class="card stack" style="max-width:560px"><b>設定密碼</b><div class="note">改起始累計、工程項目、簡報標題、自檢部分、粉紅框、logo 和密碼，要先輸入設定密碼。${BACK.ahint?'<br>'+BACK.ahint:''}</div><div class="flt"><input class="in" id="apw" type="password" autocomplete="off" aria-label="設定密碼"><button class="btn p" data-a="admIn">解鎖</button></div></section>
  <section class="card stack"><b>其他</b><div class="flt"><button class="btn d" data-a="lock">登出</button></div><div class="note">品管周月報 ${BACK.name} ${VER}｜${E(BACK.about)}</div></section>`;return vSetOpen()+vPw()}
const vPw=()=>`<section class="card stack"><b>密碼</b><div class="note">改登入密碼後，所有已登入的電腦都要用新密碼重新登入。設定密碼解鎖後 8 小時內有效，關掉這個分頁就要重新輸入。</div>
  <div class="flt"><b>登入密碼</b><input class="in" id="pl1" type="password" autocomplete="new-password" placeholder="新的登入密碼（至少 4 個字）"><input class="in" id="pl2" type="password" autocomplete="new-password" placeholder="再輸入一次"><button class="btn" data-a="pwSet" data-v="login">改登入密碼</button></div>
  <div class="flt"><b>設定密碼</b><input class="in" id="pa1" type="password" autocomplete="new-password" placeholder="新的設定密碼（至少 6 個字）"><input class="in" id="pa2" type="password" autocomplete="new-password" placeholder="再輸入一次"><button class="btn" data-a="pwSet" data-v="adm">改設定密碼</button></div>
  <div class="flt"><button class="btn" data-a="admLock">鎖上設定</button><span class="note">不用的時候可以先鎖上</span></div></section>`;
function vSetOpen(){const I=CFG.items;return(BACK.saveLogo?`<section class="card stack"><b>簡報右上角的 logo 和 QR code</b><div class="note">圖存在 Google（不在網頁檔裡），輸入密碼登入後才會出現在簡報上。</div><div class="flt">${LOGO?`<img src="${LOGO}" alt="目前的 logo" style="height:48px">`:'<span class="mu">目前沒有圖</span>'}<label class="btn p">${LOGO?'換一張圖':'選圖片'}<input type="file" accept="image/png,image/jpeg" data-logo hidden></label>${LOGO?'<button class="btn" data-a="logoDel">拿掉</button>':''}</div></section>`:'')+`<section class="card stack"><b>起始累計</b><div class="note">累計＝這裡填的起始數字＋<b>基準日之後</b>原表的資料。基準日（含）以前的原表資料不會再算，避免重複。合格＝檢查－不合格，自動算。</div>
  <div class="flt"><label>基準日 <input type="date" class="in" data-base value="${CFG.base}"></label><button class="btn" data-a="pull">從原表帶入（加總到基準日）</button></div>
  <div class="tw"><table class="t set"><tr><th>專業</th><th>類型</th><th>工程項目</th><th>比對關鍵字</th><th>檢查次數</th><th>不合格次數</th><th>改善完成</th><th>備註</th><th></th></tr>
  ${I.map((it,i)=>`<tr><td>${it.pro}</td><td>${it.typ}</td><td><input class="in" data-it="${i}" data-k="name" value="${E(it.name)}" maxlength="20"></td><td><input class="in" data-it="${i}" data-k="kw" value="${E(it.kw)}" maxlength="20"></td>${['c','d','f'].map(k=>`<td><input class="in n" type="number" min="0" data-it="${i}" data-k="${k}" value="${E(it[k])}"></td>`).join('')}<td><input class="in" data-it="${i}" data-k="note" value="${E(it.note)}" maxlength="60" placeholder="例：依週報 1151103-V2"></td><td><button class="lnk r" data-a="itX" data-v="${i}">刪除</button></td></tr>`).join('')}</table></div>
  <div class="flt"><select class="in" id="np"><option>土建</option><option>機電</option></select><select class="in" id="nt"><option>材料</option><option>施工</option></select><input class="in" id="nn" placeholder="新的工程項目名稱" maxlength="20"><input class="in" id="nk" placeholder="比對關鍵字" maxlength="20"><button class="btn" data-a="itAdd">新增工程項目</button></div>
  <div class="note">關鍵字：原表「工項」欄有這幾個字，就算在這個工程項目。寫「(其他)」＝同專業、同類型裡，其他關鍵字都沒對到的。改完會自動存在這台裝置。</div></section>
  <section class="card stack"><b>修改紀錄</b>${CFG.log.length?`<div class="tw"><table class="t lg"><tr><th>時間</th><th>誰</th><th>動作</th><th>內容</th></tr>${CFG.log.slice().reverse().slice(0,100).map(l=>`<tr><td>${E(l.t)}</td><td>${E(l.who)}</td><td>${E(l.what)}</td><td class="L">${E(l.txt)}</td></tr>`).join('')}</table></div>`:'<div class="note">還沒有修改</div>'}</section>
  <section class="card stack"><b>其他</b><div class="flt"><label>你的名字（記在修改紀錄）<input class="in" data-me value="${E(CFG.me)}" maxlength="20"></label><button class="btn" data-a="tReset">簡報標題全部恢復預設</button><button class="btn d" data-a="lock">登出</button></div><div class="note">品管周月報 ${BACK.name} ${VER}｜${E(BACK.about)}</div></section>`}
function vLogin(){if(UI.setup)return vSetup();return`<div class="login card stack"><h2>品管周月報</h2><div class="note">這個網頁只給品管和主管使用，請輸入密碼。${BACK.hint?'<br>'+BACK.hint:''}</div>${ERR?`<div class="r">${E(ERR)}</div>`:''}<input class="in" id="pw" type="password" autocomplete="off" aria-label="密碼"><button class="btn p" data-a="login">進入</button>${BACK.doSetup?'<button class="lnk" data-a="setupGo">第一次設定／換密碼、換試算表</button>':''}</div>`}
const SRCS=[['cb','土建 B基地 自主檢查統計表'],['cc','土建 C基地 自主檢查統計表'],['eb','機電 B基地 自主檢查統計表'],['ec','機電 C基地 自主檢查統計表'],['sub','送審管制總表']];
function vSetup(){return`<div class="login card stack" style="max-width:560px"><h2>設定</h2><div class="note">需要「設定碼」才能改。試算表連結只要第一次填；之後只想換密碼，連結可以空白（會沿用原本的）。</div>${ERR?`<div class="r">${E(ERR)}</div>`:''}
  <label class="col">設定碼<input class="in" id="sc" autocomplete="off"></label><label class="col">新的密碼（至少 4 個字）<input class="in" id="np1" type="password" autocomplete="new-password"></label><label class="col">再輸入一次<input class="in" id="np2" type="password" autocomplete="new-password"></label>
  ${SRCS.map(([k,t])=>`<label class="col">${t} 的連結<input class="in" id="src_${k}" placeholder="整串網址貼上"></label>`).join('')}
  <div class="acts"><button class="btn" data-a="setupX">取消</button><button class="btn p" data-a="setupOk">儲存設定</button></div></div>`}
function render(){const app=$('#app');if(!UI.login){app.innerHTML=vLogin();const p=$('#pw');if(p)p.focus();return}
  REG={};const body=UI.tab==='chk'?vChk():UI.tab==='sub'?vSub():UI.tab==='mon'?vMon():vSet(),y=scrollY;
  app.innerHTML=`<header class="hd"><h1>品管周月報${EYES}${fz()}<button class="mtl${UI.tools?' on':''}" data-a="mTools" aria-expanded="${UI.tools}">${UI.tools?'收起 ▴':'工具 ⋯'}</button></h1>${UI.tools?`<div class="mtools"><div class="row">字體大小 ${fz()}</div><div class="note">品管周月報 ${BACK.name} ${VER}</div></div>`:''}<nav class="tabs" role="tablist">${TABS.map(([k,t])=>`<button role="tab" class="${UI.tab===k?'on':''}" data-a="tab" data-v="${k}">${t}</button>`).join('')}</nav></header><main class="wrap" style="zoom:${ZOOM}">${vWarn()}${UI.tab==='set'?'':vPeriod()}${body}</main>
  <nav class="mnav" aria-label="分頁">${TABS.map(([k,t])=>`<button class="${UI.tab===k?'on':''}"${UI.tab===k?' aria-current="page"':''} data-a="tab" data-v="${k}"><span class="ic"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg></span>${t}</button>`).join('')}</nav>`;scrollTo(0,y);fillSlides()}
/* 標題旁的眼睛（和其他網頁一樣）、手機下方分頁列的小圖、字體大小按鈕 */
const EYES='<span class="eyes" aria-hidden="true"><span class="eye"><span class="pup"></span></span><span class="eye"><span class="pup"></span></span></span>';
const ICON={chk:'<path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/><path d="M11 3h2a2 2 0 0 1 0 4h-2a2 2 0 0 1 0 -4z"/><path d="M9 14l2 2l4 -4"/>',sub:'<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"/><path d="M12 11v6M9.5 13.5l2.5 -2.5l2.5 2.5"/>',mon:'<path d="M3 12h4l3 8l4 -16l3 8h4"/>',set:'<path d="M12 15a3 3 0 1 0 0 -6a3 3 0 0 0 0 6z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06 .06a2 2 0 1 1 -2.83 2.83l-.06 -.06a1.65 1.65 0 0 0 -1.82 -.33a1.65 1.65 0 0 0 -1 1.51v.17a2 2 0 1 1 -4 0v-.09a1.65 1.65 0 0 0 -1.08 -1.51a1.65 1.65 0 0 0 -1.82 .33l-.06 .06a2 2 0 1 1 -2.83 -2.83l.06 -.06a1.65 1.65 0 0 0 .33 -1.82a1.65 1.65 0 0 0 -1.51 -1h-.17a2 2 0 1 1 0 -4h.09a1.65 1.65 0 0 0 1.51 -1.08a1.65 1.65 0 0 0 -.33 -1.82l-.06 -.06a2 2 0 1 1 2.83 -2.83l.06 .06a1.65 1.65 0 0 0 1.82 .33h.08a1.65 1.65 0 0 0 1 -1.51v-.17a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51a1.65 1.65 0 0 0 1.82 -.33l.06 -.06a2 2 0 1 1 2.83 2.83l-.06 .06a1.65 1.65 0 0 0 -.33 1.82v.08a1.65 1.65 0 0 0 1.51 1h.17a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0 -1.51 1z"/>'};
const fz=()=>`<span class="fz"><button class="hb" data-a="zm" data-v="-1" aria-label="字體縮小">A−</button><b>${Math.round(ZOOM*100)}%</b><button class="hb" data-a="zm" data-v="1" aria-label="字體放大">A＋</button></span>`;
/* 眼睛跟著滑鼠或手指看（照中間樁網頁） */
let EYE_PT=null,eyeRaf=0;
function eyeLook(){$$('.eye').forEach(e=>{const p=e.querySelector('.pup');if(!p)return;if(!EYE_PT){p.style.animation='';p.style.transform='';return}
  const b=e.getBoundingClientRect(),dx=EYE_PT[0]-(b.left+b.width/2),dy=EYE_PT[1]-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(3.5,d/12);
  p.style.animation='none';p.style.transform='translate('+(dx/d*k).toFixed(1)+'px,'+(dy/d*k).toFixed(1)+'px)'})}
const eyeQ=()=>{if(!eyeRaf)eyeRaf=requestAnimationFrame(()=>{eyeRaf=0;eyeLook()})};
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){EYE_PT=[e.clientX,e.clientY];eyeQ()}});
document.addEventListener('pointerdown',e=>{EYE_PT=[e.clientX,e.clientY];eyeQ()});
/* ---------- 動作 ---------- */
const fname=p=>(p.sub||p.band).replace(/[\\/:*?"<>|\s（）()]/g,'').slice(0,24)+'_'+rocN(UI.a)+'-'+rocN(UI.b);
const allPages=id=>pages(REG[id]).flatMap(split);
const A={
  async admIn(){const v=($('#apw')||{}).value||'';if(!v)return toast('請輸入設定密碼');const b=$('[data-a=admIn]');b.disabled=true;b.textContent='確認中…';try{await BACK.adm(v);render();toast('已解鎖，可以改設定了')}catch(e){b.disabled=false;b.textContent='解鎖';if(e.code==='login'){BACK.logout();UI.login=false;ERR=e.message;render()}else toast(e.message)}},
  admLock(){BACK.admOut();render();toast('設定已鎖上')},
  async pwSet(k){const L=k==='login',a=$(L?'#pl1':'#pa1').value,b2=$(L?'#pl2':'#pa2').value;if(!a)return toast('請輸入新密碼');if(a!==b2)return toast('兩次輸入的密碼不一樣');if(a.length<(L?4:6))return toast(L?'登入密碼至少 4 個字':'設定密碼至少 6 個字');
    if(!confirmBox(L?'確定要改登入密碼？所有已登入的電腦都要用新密碼重新登入。':'確定要改設定密碼？'))return;
    try{const r=await BACK.setPw(k,a);if(L){BACK.logout();BACK.admOut();UI.login=false;ERR=r.msg||'登入密碼改好了，請用新密碼登入';render()}else{BACK.admOut();render();toast(r.msg||'設定密碼改好了')}}catch(e){if(e.code==='adm'){BACK.admOut();render()}toast('沒有改成：'+e.message)}},
  tab(v){UI.tab=v;UI.lim=200;render();scrollTo(0,0)},
  mTools(){UI.tools=!UI.tools;render()},
  edT(v){UI.ed[v]=!UI.ed[v];render()},
  perT(){UI.perOpen=!UI.perOpen;render()},
  zm(v){ZOOM=Math.min(1.5,Math.max(.8,Math.round((ZOOM+v*.1)*10)/10));try{localStorage.setItem(KEY+'_zoom',ZOOM)}catch(e){}render()},
  q(v){setQ(v);render()},
  async reload(){toast('正在重新讀取…');try{await loadData();render();toast('已重新讀取')}catch(e){if(e.code==='login'){BACK.logout();UI.login=false;ERR=e.message;render()}else toast('讀取失敗：'+e.message)}},
  more(){UI.lim+=200;render()},
  async logoDel(){try{await BACK.saveLogo('');await useLogo('');render();toast('logo 已拿掉')}catch(e){toast('沒有拿掉：'+e.message)}},
  inAll(v){INA[v]=!inAll(v);try{localStorage.setItem(KEY+'_inall',JSON.stringify(INA))}catch(e){}},
  async pptAll(){try{const P=[blocks,monBlocks(),subBlocks()].flatMap(o=>Object.entries(o).filter(([k])=>inAll(k)).flatMap(([k,f])=>{try{return pages(f).flatMap(split)}catch(e){console.error(e);return[]}}));if(!P.length)return toast('沒有可以放進簡報的內容');
    await pptx(P,'品管月會簡報_'+rocN(UI.a)+'-'+rocN(UI.b));if(!MON.length)toast('安全監測還沒選 PDF，這次的合併簡報沒有安全監測')}catch(e){console.error(e);toast('簡報產生失敗：'+e.message)}},
  async ppt(v){try{const P=allPages(v);await pptx(P,fname(P[0]))}catch(e){console.error(e);toast('簡報產生失敗：'+e.message)}},
  cp(v){copyTbl(pages(REG[v]))},
  async png(v){try{const P=allPages(v);for(let i=0;i<P.length;i++)saveFile(await pngOf(P[i]),fname(P[0])+(P.length>1?'_'+(i+1):'')+'.png')}catch(e){console.error(e);toast('圖片產生失敗')}},
  xlList(){const L=DATA.src.filter(r=>r.date>=UI.a&&r.date<=UI.b).sort((a,b)=>a.date<b.date?-1:1);xlsx([['明細',[['日期','專業','類型','基地','工項','檢查項目','自檢次數','缺失','歸到']].concat(L.map(r=>[slash(r.date),r.pro,r.typ,r.site,r.item,r.name,r.cnt,r.def,r.k>=0?CFG.items[r.k].name:'']))]],'自主檢查明細_'+rocN(UI.a)+'-'+rocN(UI.b))},
  subAll(){UI.subAll=!UI.subAll;render()},
  monX(v){MON.splice(+v,1);render()},
  bxS(v){BXU.s=v;render()},bxC(v){BXU.code=v;render()},
  bxP(v){const b=JSON.parse(JSON.stringify(boxOf(BXU.s,BXU.code)));if(b.pg===+v)return;b.pg=+v;b.r=[];needMe(()=>boxSave(b,'改用第 '+(+v+1)+' 張配置圖'))},
  bxR(){if(!(CFG.box&&CFG.box[BXU.s]&&CFG.box[BXU.s][BXU.code]))return;needMe(()=>boxSave(null,'恢復預設位置'))},
  async login(){const v=$('#pw').value;if(!v)return toast('請輸入密碼');const b=$('[data-a=login]');b.disabled=true;b.textContent='確認中…';try{await BACK.login(v);ERR='';await boot()}catch(e){ERR=e.message;render()}},
  lock(){BACK.logout();UI.login=false;ERR='';render()},
  setupGo(){UI.setup=true;ERR='';render()},setupX(){UI.setup=false;ERR='';render()},
  async setupOk(){const o={code:$('#sc').value.trim(),pw:$('#np1').value,src:{}};if(o.pw!==$('#np2').value){ERR='兩次密碼不一樣';return render()}SRCS.forEach(([k])=>{const v=$('#src_'+k).value.trim();if(v)o.src[k]=v});
    const b=$('[data-a=setupOk]');b.disabled=true;b.textContent='檢查試算表中…';try{const r=await BACK.doSetup(o);UI.setup=false;ERR='';toast(r.msg||'設定好了，請用新密碼登入');render()}catch(e){ERR=e.message;render()}},
  pull(){if(!confirmBox('會把每一項的起始數字，換成原表加總到基準日的數字（原本填的會被蓋掉，舊數字會留在修改紀錄）。確定嗎？'))return;const b=CFG.base,txt=[];CFG.items.forEach((it,i)=>{let c=0,d=0;DATA.src.forEach(r=>{if(r.k===i&&r.date<=b){c+=r.cnt;d+=r.def}});if(it.c!=c||it.d!=d){txt.push(it.pro+it.typ+it.name+' '+it.c+'/'+it.d+'→'+c+'/'+d);it.c=c;it.d=d;it.f=d}});
    if(!txt.length)return toast('和原表加總一樣，不用改');needMe(()=>{log('從原表帶入','基準日 '+slash(b)+'：'+txt.join('；'));save();render();toast('已帶入 '+txt.length+' 項，可以再自己改')})},
  itX(v){const it=CFG.items[+v];if(!confirmBox('刪除「'+it.pro+it.typ+'－'+it.name+'」？'))return;needMe(()=>{CFG.items.splice(+v,1);log('刪除工程項目',it.pro+it.typ+'－'+it.name);save();assign();render()})},
  itAdd(){const n=$('#nn').value.trim(),k=$('#nk').value.trim();if(!n||!k)return toast('請填名稱和關鍵字');needMe(()=>{const it={pro:$('#np').value,typ:$('#nt').value,name:n,kw:k,c:0,d:0,f:0,note:''};let at=CFG.items.length;CFG.items.forEach((x,i)=>{if(x.pro===it.pro&&x.typ===it.typ)at=i+1});CFG.items.splice(at,0,it);log('新增工程項目',it.pro+it.typ+'－'+n+'（'+k+'）');save();assign();render()})},
  tReset(){CFG.title={};save();toast('標題已恢復預設')}
};
const confirmBox=m=>window.confirm(m);
function needMe(fn){if(CFG.me)return fn();const n=(window.prompt('請輸入你的名字（記在修改紀錄，只要填一次）')||'').trim().slice(0,20);if(!n)return toast('沒有填名字，沒有存');CFG.me=n;try{localStorage.setItem(KEY+'_me',n)}catch(e){}fn()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName==='INPUT'&&b.type!=='checkbox')return;const f=A[b.dataset.a];if(f)f(b.dataset.v)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pw')A.login();if(e.key==='Enter'&&e.target.id==='apw')A.admIn()});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if('logo' in d){const f=t.files&&t.files[0];t.value='';if(f)setLogo(f);return}
  if(d.d){if(!okD(t.value))return toast('日期格式不對');UI[d.d]=t.value;UI.q='';if(UI.a>UI.b){toast('開始日期不能比結束日期晚');return}render()}
  else if('lab' in d){UI.lab=t.value;render()}
  else if(d.f&&d.f!=='sq'){UI[d.f]=t.value;UI.lim=200;render()}
  else if('pdf' in d){if(t.files.length){toast('正在讀 PDF…');addPdfs([...t.files])}}
  else if('base' in d){if(!okD(t.value))return toast('日期格式不對');const o=CFG.base;needMe(()=>{CFG.base=t.value;log('改基準日',slash(o)+' → '+slash(t.value));save();render()})}
  else if(d.it!=null){const it=CFG.items[+d.it],k=d.k,o=it[k],v=['c','d','f'].includes(k)?Math.max(0,Math.round(+t.value||0)):t.value.trim();if(o==v)return;needMe(()=>{it[k]=v;log('改設定',it.pro+it.typ+'－'+it.name+' 的'+{name:'名稱',kw:'關鍵字',c:'起始檢查次數',d:'起始不合格',f:'起始改善完成',note:'備註'}[k]+'：'+o+' → '+v);save();if(k==='kw')assign();render()})}
  else if(d.title){CFG.title[d.title]=t.value.trim();if(!CFG.title[d.title])delete CFG.title[d.title];save();render()}
  else if(d.part){const v=t.value.replace(/\r/g,'').trim(),k=d.part;CFG.part=CFG.part||{};if(!v||v===(t.dataset.auto||'').trim())delete CFG.part[k];else CFG.part[k]=v;const K=Object.keys(CFG.part);if(K.length>300)K.slice(0,K.length-300).forEach(x=>delete CFG.part[x]);save();render()}
  else if('me' in d){CFG.me=t.value.trim();try{localStorage.setItem(KEY+'_me',CFG.me)}catch(e){}}});
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('[data-boxd]'))UI.boxOpen=e.target.open},true);
let qT;document.addEventListener('input',e=>{const d=e.target.dataset;if(d.f==='sq'){clearTimeout(qT);const v=e.target.value;qT=setTimeout(()=>{UI.sq=v;UI.lim=200;render();const i=$('[data-f="sq"]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},300)}});
boot();
})();
