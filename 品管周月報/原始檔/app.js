/* 品管周月報（單機測試版）：資料是假資料，設定存在瀏覽器 localStorage，不上傳 */
(()=>{
const VER='v0.2 · 2026/12/26',KEY='qc_test_v1';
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
const blankCfg=()=>({base:'2026-10-31',items:DEF_ITEMS.map(x=>({pro:x[0],typ:x[1],name:x[2],kw:x[3],c:x[4],d:x[5],f:x[6],note:''})),title:{},log:[],me:''});
const myName=()=>{try{return localStorage.getItem(KEY+'_me')||''}catch(e){return''}};
let CFG=Object.assign(blankCfg(),{me:myName()});
const fixCfg=v=>v&&v.items?Object.assign(blankCfg(),v,{me:CFG.me}):null;
/* 存設定：一次送一個，照順序送；失敗會提醒 */
let saveQ=Promise.resolve();
function save(){const c=JSON.parse(JSON.stringify(CFG));delete c.me;saveQ=saveQ.then(()=>BACK.saveCfg(c)).catch(e=>{toast('設定沒有存到：'+e.message+'（請重新讀取後再改一次）')});return true}
const log=(what,txt)=>{CFG.log.push({t:new Date().toLocaleString('zh-TW',{hour12:false}),who:CFG.me,what,txt});if(CFG.log.length>300)CFG.log.splice(0,CFG.log.length-300)};
/* ---------- 資料 ---------- */
let DATA=null,ERR='';
/*__BACK__*/
async function loadData(){const r=await BACK.data();DATA={src:r.src,sub:r.sub,warn:r.warn||[],at:new Date().toLocaleString('zh-TW',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})};const c=fixCfg(r.cfg);if(c)CFG=c;assign()}
/* 讀資料；登入過期就回到登入畫面 */
async function boot(){if(!BACK.tok()){UI.login=false;render();return}$('#app').innerHTML='<div class="wrap"><div class="card">正在讀取試算表…</div></div>';
  try{await loadData();UI.login=true;ERR=''}catch(e){if(e.code==='login'){BACK.logout();UI.login=false;ERR=e.message}else{UI.login=false;ERR='讀取失敗：'+e.message}}render()}
/* 每一筆自檢資料歸到哪個工程項目：同專業、同類型，工項名稱含關鍵字的第一個；都沒有就歸「(其他)」 */
function assign(){const I=CFG.items;DATA.src.forEach(r=>{r.k=-1;let o=-1;I.forEach((it,i)=>{if(r.k>=0||it.pro!==r.pro||it.typ!==r.typ)return;if(it.kw==='(其他)'){if(o<0)o=i}else if(it.kw&&r.item.toLowerCase().includes(it.kw.toLowerCase()))r.k=i});if(r.k<0)r.k=o})}
/* ---------- 期間 ---------- */
const UI={tab:'chk',a:'',b:'',q:'all',lab:'auto',subAll:false,sq:'',sp:'',ss:'',lim:200,login:false,setup:false};
function setQ(q){const t=today(),s=lastSat(t);UI.q=q;if(q==='w'){UI.a=add(s,-6);UI.b=s}else if(q==='pw'){UI.a=add(s,-13);UI.b=add(s,-7)}else if(q==='m'){UI.a=t.slice(0,8)+'01';UI.b=t}else if(q==='pm'){const d=new Date(t.slice(0,8)+'01T00:00:00');d.setDate(0);UI.b=iso(d);UI.a=UI.b.slice(0,8)+'01'}}
setQ('w');
const span=()=>Math.round((new Date(UI.b)-new Date(UI.a))/864e5)+1;
const nowLab=()=>UI.lab!=='auto'?UI.lab:span()<=7?'本週':'本月';
const perTxt=()=>slash(UI.a)+' ～ '+slash(UI.b);
/* ---------- 計算（照原試算表的公式） ----------
   本期：期間內的自檢次數、缺失數；合格＝檢查－不合格；改善完成＝不合格
   累計：起始累計＋基準日之後到期間結束；改善完成＝起始改善＋（累計不合格－起始不合格） */
function itemStat(i,a,b){const it=CFG.items[i],o={c:0,d:0,C:+it.c||0,D:+it.d||0,parts:new Set(),wk:new Set()};
  DATA.src.forEach(r=>{if(r.k!==i)return;if(r.date>=a&&r.date<=b){o.c+=r.cnt;o.d+=r.def;o.parts.add(r.site+'基地-'+r.name);o.wk.add(r.site+'基地-'+r.item)}if(r.date>CFG.base&&r.date<=b){o.C+=r.cnt;o.D+=r.def}});
  o.ok=o.c-o.d;o.f=o.d;o.OK=o.C-o.D;o.F=(+it.f||0)+(o.D-(+it.d||0));o.part=[...(o.parts.size>3?o.wk:o.parts)].sort().join('\n');return o}
const grpStat=(pro,typ)=>{const s={c:0,ok:0,d:0,f:0,C:0,OK:0,D:0,F:0};CFG.items.forEach((it,i)=>{if(it.pro!==pro||it.typ!==typ)return;const o=itemStat(i,UI.a,UI.b);Object.keys(s).forEach(k=>s[k]+=o[k])});return s};
/* 分基地：原試算表是直接從原表全部加總（起始累計沒有分基地） */
const siteStat=(pro,typ,site)=>{const s={c:0,d:0,C:0,D:0};DATA.src.forEach(r=>{if(r.pro!==pro||r.typ!==typ||site&&r.site!==site||r.date>UI.b)return;s.C+=r.cnt;s.D+=r.def;if(r.date>=UI.a){s.c+=r.cnt;s.d+=r.def}});s.ok=s.c-s.d;s.f=s.d;s.OK=s.C-s.D;s.F=s.D;return s};
/* ---------- 表格模型 ----------
   列＝格子陣列（像 HTML：被合併掉的格子不用寫）；格子＝{t 文字, cs 跨欄, rs 跨列, k 樣式}
   樣式：h 表頭、l 淺表頭、n 項次底色、L 靠左、r 紅字、y 黃底、x 紅底 */
const C=(t,k,cs,rs)=>({t:t==null?'':String(t),k:k||'',cs:cs||1,rs:rs||1});
const num=(v,red)=>C(fmt(v),red&&v>0?'r':'');
const H4=['檢查\n次數','合格\n次數','不合格\n次數','改善完成\n次數'];
const statCells=s=>[num(s.c),num(s.ok),num(s.d,1),num(s.f),num(s.C),num(s.OK),num(s.D,1),num(s.F)];
const headPC=(first)=>[[...first,C(nowLab(),'l',4),C('累計','l',4)],[...H4,...H4].map(t=>C(t,'h'))];
/* 每一塊：id、預設標題、副標、做表格（回傳一頁或多頁） */
const CHK=[['土建','材料','1.土建-材料自主檢查'],['土建','施工','2.土建-施工自主檢查'],['機電','材料','3.機電-材料自主檢查'],['機電','施工','4.機電-施工自主檢查']];
const blocks={
  sum:()=>({id:'sum',band:'三、施工及材料品質管制(一)',sub:'(一)營造自主檢查(土建+機電)',per:1,w:[6,7,17,8.75,8.75,8.75,8.75,8.75,8.75,8.75,8.75],
    head:headPC([C('項次','h',1,2),C('類別','h',1,2),C('項目名稱','h',1,2)]),
    body:CHK.map(([p,t],i)=>[C(i+1,'n'),...(i%2?[]:[C(p,'',1,2)]),C(t+'自主檢查'),...statCells(grpStat(p,t))])}),
  ...Object.fromEntries(CHK.map(([p,t,lab],j)=>['d'+j,()=>{const L=CFG.items.map((it,i)=>[it,i]).filter(x=>x[0].pro===p&&x[0].typ===t);
    return{id:'d'+j,band:'三、施工及材料品質管制('+['二','三','四','五'][j]+')',sub:(j?'':'(二)統計項目　')+lab,per:1,w:[5,13,4,18,7.5,7.5,7.5,7.5,7.5,7.5,7.5,7.5],
      head:headPC([C('項次','h',1,2),C('工程項目','h',1,2),C('單位','h',1,2),C('自檢部分','h',1,2)]),
      body:L.map(([it,i],n)=>{const o=itemStat(i,UI.a,UI.b);return[C(n+1,'n'),C(it.name),C('次'),C(o.part,'L'),...statCells(o)]})}}])),
  ...Object.fromEntries(['土建','機電'].map((p,j)=>['site'+j,()=>({id:'site'+j,band:'三、施工及材料品質管制',sub:p+' 自主檢查統計（B基地、C基地）',per:1,w:[11,17,9,9,9,9,9,9,9,9],
    head:headPC([C('基地','h',1,2),C('項目名稱','h',1,2)]),
    body:[['B+C 合計',''],['B基地','B'],['C基地','C']].flatMap(([lab,s])=>['材料','施工'].map((t,i)=>[...(i?[]:[C(lab,'',1,2)]),C(t+'自主檢查'),...statCells(s?siteStat(p,t,s):grpStat(p,t))])),
    note:'B+C 合計有套用起始累計；B基地、C基地的累計是從原表全部加總（起始累計沒有分基地），和原試算表一樣。'})]))
};
/* ---------- 送審管制 ---------- */
const subBlocks=()=>{const S=DATA.sub,o={};
  o.sub0=()=>({id:'sub0',band:'五、送審進度說明-送審管制總表',sub:'更新日期：'+S.upd,per:0,w:[6,22,8,8,8,8,8,8,8,8,12],
    head:[['項次','項目','總件數','至本月\n應提送','已送審','營造\n修正','監造\n審查','專管\n審查','業主\n核定','逾期\n未送','說明'].map(t=>C(t,'h'))],
    body:S.st.map((r,i)=>[C(i+1,'n'),C(r[0],'L'),...r.slice(1,9).map((v,j)=>num(v,j===7)),C(r[9])]).concat([[C(''),C('數量統計'),...[0,1,2,3,4,5,6,7].map(j=>num(S.st.reduce((a,r)=>a+(+r[j+1]||0),0),j===7)),C('')]])});
  o.sub1=()=>({id:'sub1',band:'五、送審進度說明-送審管制總表',sub:S.wkLabel+'與累計',per:0,w:[4.5,15,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,9],
    head:[[C('項次','h',1,2),C('類別','h',1,2),C(S.wkLabel,'l',5),C('累計','l',8),C('說明','h',1,2)],['營造\n修正','監造\n審查','專管\n審查','監造\n審定','專管\n核定','總件數','至本月\n應提送','已送審','逾期\n件數','營造\n修正','審核/\n備查中','監造\n審定','專管\n核定'].map(t=>C(t,'h'))],
    body:S.wk.map((r,i)=>[C(i+1,'n'),C(r[0],'L'),...r.slice(1,14).map((v,j)=>num(v,j===8)),C(r[14])])});
  [...new Set(S.det.map(d=>d.cat))].forEach((cat,j)=>{o['sd'+j]=()=>{const L=S.det.filter(d=>d.cat===cat),pick=UI.subAll?L:L.filter(d=>subMoved(d)||subRes(d)!=='審定');
    return{id:'sd'+j,band:'五、送審進度說明-'+cat,sub:UI.subAll?'全部 '+L.length+' 件':'只列：本期有動態、尚未審定（共 '+pick.length+' 件，另有 '+(L.length-pick.length)+' 件已審定未列）',per:1,w:[6,10,30,7,11,13,23],
      head:[['序號','文件編號','送審項目','送審\n次數','目前結果','最新日期','備查文號'].map(t=>C(t,'h'))],
      body:pick.map(d=>{const r=subRes(d),last=d.R[d.R.length-1];return[C(d.no),C(d.code),C(String(d.name).replace(/\s*\n\s*/g,''),'L'),C(d.R.length),C(r,r==='退回修正'?'r':''),C(last?rocT(last[1]||last[0]):d.plan?'預定 '+rocT(d.plan):''),C(String(d.ref||'').replace(/\s*\n\s*/g,' '),'L')]}),empty:'這段期間沒有要列的件數'}}});
  return o};
const subRes=d=>{const l=d.R[d.R.length-1];if(!l)return'尚未送審';const r=String(l[2]||'').replace(/\s+/g,'');return!r?'審查中':r.startsWith('審定')?'審定':r},rocT=s=>{const t=pDate(s);return t?roc(t):String(s||'').replace(/\s+/g,' ')};
const subMoved=d=>d.R.some(r=>r.slice(0,2).some(x=>{const t=pDate(x);return t&&t>=UI.a&&t<=UI.b}));
/* ---------- 安全監測（PDF） ---------- */
const MON=[];let PDFJS=null;
const UNIT={RB:'kg/cm²',SM:'mm',OW:'GL.m',TI:'秒',SI:'cm'};
function loadPdfjs(){if(PDFJS)return PDFJS;PDFJS=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=()=>{PDFJS=null;no(Error('net'))};document.head.appendChild(s)});return PDFJS}
async function readPdf(f){const lib=await loadPdfjs(),doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,pages=[];
  for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);pages.push({n:i,items:(await pg.getTextContent()).items})}
  const r=monParse(pages);r.file=f.name;r.maps=await Promise.all(r.maps.map(async n=>{const pg=await doc.getPage(n),vp=pg.getViewport({scale:2.2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const b=await new Promise(ok=>c.toBlob(ok,'image/png'));return{b,w:c.width,h:c.height,url:URL.createObjectURL(b)}}));
  return r}
async function addPdfs(files){let bad=0,net=0;for(const f of files){try{const r=await readPdf(f);if(!r.site||!r.from){bad++;continue}const i=MON.findIndex(x=>x.site===r.site&&x.from===r.from);if(i>=0)MON.splice(i,1,r);else MON.push(r)}catch(e){if(e.message==='net'){net=1;break}bad++}}
  MON.sort((a,b)=>a.site<b.site?-1:a.site>b.site?1:a.from<b.from?-1:1);render();
  toast(net?'讀 PDF 的工具載入失敗：可能是網路擋住了外部網址（cdnjs.cloudflare.com）':bad?bad+' 份 PDF 看不懂格式，沒有加入':'已讀入 PDF')}
const limN=s=>{const m=/([-+]?\d+(?:\.\d+)?)(?:\/(\d+))?/.exec(String(s||''));if(!m)return null;return m[2]?1/+m[2]:Math.abs(+m[1])};
const valN=s=>{const m=/^([-+]?)1\/(\d+)$/.exec(s);return m?1/+m[2]:Math.abs(+s)};
/* 狀態燈號：超過注意值黃、超過警戒值紅；水位要看變化量、沒資料的不判斷 */
function light(r){if(/#N\/A/.test(r.max)&&!/[\d]/.test(r.max.replace(/#N\/A/g,'')))return['無資料',''];const v=limN(r.max),a=limN(r.a),b=limN(r.b);if(/驟/.test(r.a+r.b+r.c)||/±/.test(r.a))return['看變化量',''];if(v==null||a==null)return['—',''];return v>=b?['超過警戒值','x']:v>=a?['超過注意值','y']:['正常','']}
const monIn=()=>MON.filter(m=>m.to>=UI.a&&m.from<=UI.b);
function monBlocks(){const o={},sites=[...new Set(monIn().map(m=>m.site))];
  sites.forEach(s=>{const L=monIn().filter(m=>m.site===s),last=L[L.length-1];
    L.forEach((m,j)=>{if(!m.sum)return;o['ms'+s+j]=()=>{const R=m.sum.rows.filter(r=>!/^#N\/A/.test(r.max)),lim=r=>r.replace(/驟升驟降/g,'').trim();
      return{id:'ms'+s,band:'三、上週進度說明('+s+'基地-安全監測)',sub:'觀測結果最大值彙整（觀測日期 '+roc(m.from)+'～'+roc(m.to)+'）',per:0,w:[16,30,11,11,11,13],
        head:[['儀器','本期最大值（點位）','注意值','警戒值','行動值','狀態'].map(t=>C(t,'h'))],
        body:R.map(r=>{const[l,k]=light(r);return[C(r.name),C(r.max,'L'),C(lim(r.a)),C(lim(r.b)),C(lim(r.c)),C(l,k)]}),
        foot:[m.sum.prog?'工程進度：'+m.sum.prog:'',m.sum.conc.length?'廠商結論：'+m.sum.conc.join(''):''].filter(Boolean).join('\n'),src:m.file}}});
    if(last.maps.length)o['mm'+s]=()=>({id:'mm'+s,band:'三、上週進度說明('+s+'基地-安全監測)',sub:'安全監測系統配置示意圖',img:last.maps,src:last.file});
    const keys=[...new Set(L.flatMap(m=>Object.keys(m.tabs)))];
    keys.forEach((k,j)=>{o['mt'+s+j]=()=>{const T=L.map(m=>m.tabs[k]).filter(Boolean),cols=[...new Set(T.flatMap(t=>t.cols))],rows={},init={},init2={};let idt='';
      T.forEach(t=>{Object.values(t.rows).forEach(w=>{if(w.date>=UI.a&&w.date<=UI.b)rows[w.date+w.time]=w});Object.assign(init,t.init);Object.assign(init2,t.init2);idt=t.initDate||idt});
      const code=(/\(([A-Z]+)\)/.exec(k)||[])[1],isR=/徑度量/.test(k),sr=last.sum&&last.sum.rows.find(r=>k.startsWith(r.name)),A=sr&&limN(sr.a),B=sr&&limN(sr.b),cmp=(code==='TI')===isR&&code!=='OW'&&A;
      const cell=v=>{if(v==null||v==='')return C('');if(!cmp)return C(v);const n=valN(v);return C(v,n>=B?'x':n>=A?'y':'')};
      const W=Object.values(rows).sort((a,b)=>a.date+a.time<b.date+b.time?-1:1),pages=[],per=12;
      for(let i=0;i<Math.max(1,cols.length);i+=per){const cs=cols.slice(i,i+per);
        pages.push({id:'mt'+s+j,band:'三、上週進度說明('+s+'基地-安全監測)',sub:k+'　單位：'+(isR?'徑度量':UNIT[code]||'')+(cols.length>per?'（'+(i/per+1)+'/'+Math.ceil(cols.length/per)+'）':''),per:1,w:[11,6,6,6,...cs.map(()=>71/Math.max(cs.length,6))],fs:cs.length>8?11:13,
          head:[['日期','時間','天氣','溫度',...cs].map(t=>C(t,'h'))],
          body:W.map(w=>[C(roc(w.date)),C(w.time),C(w.wx),C(w.temp.replace('°C','℃')),...cs.map(c=>cell(w.v[c]))]).concat(Object.keys(init).length?[[C('初始值'+(idt?'\n'+roc(idt):''),'',1,Object.keys(init2).length?2:1),C('',  '',3,Object.keys(init2).length?2:1),...cs.map(c=>C(init[c]))]].concat(Object.keys(init2).length?[cs.map(c=>C(init2[c]))]:[]):[]),
          empty:'選的期間沒有讀數',note:cmp?'黃底＝超過注意值、紅底＝超過警戒值（照 PDF 第 1 頁的管理值）':''})}
      return pages}})});
  return o}
/* ---------- 每塊的標題（可以自己改，記在這台裝置） ---------- */
const pages=f=>{const r=f();return(Array.isArray(r)?r:[r]).map(p=>Object.assign({},p,{band:CFG.title[p.id]||p.band}))};
/* 表格切頁：一頁最多 n 列資料，不會把合併的格子切開；超過的頁加「（續）」 */
function split(p){if(p.img)return p.img.map((m,i)=>Object.assign({},p,{img:[m],sub:p.sub+(p.img.length>1?'（'+(i+1)+'/'+p.img.length+'）':'')}));
  const lines=r=>Math.max(1,...r.map(c=>c.t.split('\n').length/(c.rs||1))),max=p.max||(p.fs&&p.fs<13?14:10),out=[];let cur=[],n=0,hold=0;
  p.body.forEach(r=>{const L=lines(r)>2?1.6:1;if(n+L>max&&!hold&&cur.length){out.push(cur);cur=[];n=0}cur.push(r);n+=L;hold=Math.max(hold-1,...r.map(c=>c.rs-1))});if(cur.length||!out.length)out.push(cur);
  return out.map((b,i)=>Object.assign({},p,{body:b,band:p.band+(i?'（續）':''),foot:i===out.length-1?p.foot:''}))}
/* ---------- 版面計算（簡報、圖片共用）：1280×720 像素＝13.333×7.5 吋 ---------- */
const SW=1280,SH=720,TX=34,TW=1212,TY=132;
const tw=(s,fs)=>[...s].reduce((a,c)=>a+(c<'\u0100'?.56:1),0)*fs;
function wrap(s,w,fs){const out=[];String(s).split('\n').forEach(line=>{let cur='';for(const ch of line){if(cur&&tw(cur+ch,fs)>w){out.push(cur);cur=ch}else cur+=ch}out.push(cur)});return out}
function grid(rows,nc){const G=rows.map(()=>Array(nc).fill(null));rows.forEach((r,y)=>{let x=0;r.forEach(c=>{while(x<nc&&G[y][x])x++;if(x>=nc)return;for(let j=0;j<c.rs;j++)for(let i=0;i<c.cs;i++)if(G[y+j]&&x+i<nc)G[y+j][x+i]=j||i?{by:c,h:j===0,v:j>0}:{c};x+=c.cs})});return G}
function layout(p){const rows=p.head.concat(p.body),nc=p.w.length,G=grid(rows,nc),sum=p.w.reduce((a,b)=>a+b,0),W=p.w.map(x=>x/sum*TW),X=[TX];W.forEach(w=>X.push(X[X.length-1]+w));
  let fs=(p.fs||(p.body.length>8||nc>12?13:15))*96/72;const avail=SH-TY-(p.foot?84:34);let H;
  for(let k=0;k<6;k++){const lh=fs*1.25,pad=fs*.55;H=G.map((r,y)=>Math.max(fs*2.3,...r.map((g,x)=>{if(!g||!g.c||g.c.rs>1)return 0;const w=W.slice(x,x+g.c.cs).reduce((a,b)=>a+b,0)-8;return wrap(g.c.t,w,fs).length*lh+pad*2})));
    G.forEach((r,y)=>r.forEach((g,x)=>{if(!g||!g.c||g.c.rs<2)return;const w=W.slice(x,x+g.c.cs).reduce((a,b)=>a+b,0)-8,need=wrap(g.c.t,w,fs).length*lh+pad*2,have=H.slice(y,y+g.c.rs).reduce((a,b)=>a+b,0);if(need>have)H[y+g.c.rs-1]+=need-have}));
    const tot=H.reduce((a,b)=>a+b,0);if(tot<=avail||fs<=11)break;fs-=1.3}
  const Y=[TY];H.forEach(h=>Y.push(Y[Y.length-1]+h));return{G,W,X,H,Y,fs,nh:p.head.length}}
/* ---------- 存成圖片：SVG 畫好再轉 PNG ---------- */
const FONT="'DFKai-SB','BiauKai','標楷體','KaiTi','Noto Serif TC',serif";
const FILL={h:'#4f6fa8',l:'#7d95c4',n:'#4f6fa8',y:'#fff59d',x:'#ffcdd2'};
function svgOf(p,L){const o=[`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" font-family="${FONT}"><rect width="${SW}" height="${SH}" fill="#fff"/><rect width="${SW}" height="74" fill="#eef1f5"/><text x="24" y="50" font-size="34" fill="#000">${E(p.band)}</text>`];
  o.push(`<text x="${TX}" y="108" font-size="20" font-weight="bold">${E(p.sub||'')}</text>`);
  if(p.per)o.push(`<text x="${SW-TX}" y="108" font-size="17" text-anchor="end">統計期間 ${E(perTxt())}</text>`);
  if(p.img){const m=p.img[0],k=Math.min(TW/m.w,(SH-TY-20)/m.h),w=m.w*k,h=m.h*k;o.push(`<image href="${m.data||m.url}" x="${(SW-w)/2}" y="${TY}" width="${w}" height="${h}"/>`)}
  else{L=L||layout(p);const{G,W,X,Y,fs}=L;
    G.forEach((r,y)=>r.forEach((g,x)=>{if(!g||!g.c)return;const c=g.c,w=W.slice(x,x+c.cs).reduce((a,b)=>a+b,0),h=Y[y+c.rs]-Y[y],k=c.k.split(' ').find(z=>FILL[z]),fill=k?FILL[k]:'#fff',dark=['h','l','n'].includes(k);
      o.push(`<rect x="${X[x]}" y="${Y[y]}" width="${w}" height="${h}" fill="${fill}" stroke="#5a6f96" stroke-width="1.2"/>`);
      const ln=wrap(c.t,w-8,fs),left=/L/.test(c.k),lh=fs*1.25,y0=Y[y]+h/2-(ln.length-1)*lh/2+fs*.36;
      ln.forEach((t,i)=>o.push(`<text x="${left?X[x]+6:X[x]+w/2}" y="${y0+i*lh}" font-size="${fs}" text-anchor="${left?'start':'middle'}" fill="${dark?'#fff':/r/.test(c.k)?'#d32f2f':'#000'}"${/r/.test(c.k)?' font-weight="bold"':''}>${E(t)}</text>`))}));
    if(p.foot){const fl=wrap(p.foot,TW-20,15).slice(0,4);fl.forEach((t,i)=>o.push(`<text x="${TX}" y="${SH-70+i*19}" font-size="15">${E(t)}</text>`))}}
  return o.join('')+'</svg>'}
async function pngOf(p){if(p.img&&!p.img[0].data)p.img[0].data=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(p.img[0].b)});
  const u=URL.createObjectURL(new Blob([svgOf(p)],{type:'image/svg+xml'}));try{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=SW*1.5;c.height=SH*1.5;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('png')),'image/png'))}finally{setTimeout(()=>URL.revokeObjectURL(u),2e4)}}
/* ---------- 簡報檔（.pptx）：PowerPoint 原生表格，可以再改字 ---------- */
const EM=px=>Math.round(px*9525);
function pptx(P,name){const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',O='http://schemas.openxmlformats.org/',N=`xmlns:a="${O}drawingml/2006/main" xmlns:r="${O}officeDocument/2006/relationships" xmlns:p="${O}presentationml/2006/main"`,RT=O+'officeDocument/2006/relationships/',CT='application/vnd.openxmlformats-officedocument.';
  const X=s=>E(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')),rel=L=>H+`<Relationships xmlns="${O}package/2006/relationships">${L.map((x,i)=>`<Relationship Id="rId${i+1}" Type="${RT+x[0]}" Target="${x[1]}"/>`).join('')}</Relationships>`,sf=c=>`<a:solidFill><a:srgbClr val="${c}"/></a:solidFill>`,ft='<a:latin typeface="標楷體"/><a:ea typeface="標楷體"/><a:cs typeface="標楷體"/>';
  const ROOT='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  let sid=10;const tb=(x,y,w,h,txt,sz,o={})=>`<p:sp><p:nvSpPr><p:cNvPr id="${++sid}" name="文字 ${sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(x)}" y="${EM(y)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${o.anc||'ctr'}"/><a:lstStyle/>${String(txt).split('\n').map(t=>`<a:p><a:pPr algn="${o.al||'l'}"/><a:r><a:rPr lang="zh-TW" sz="${Math.round(sz*100)}"${o.b?' b="1"':''}>${sf('000000')}${ft}</a:rPr><a:t>${X(t)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`;
  const media=[],slides=P.map((p,si)=>{const sp=[tb(24,0,SW-40,74,p.band,25.5),tb(TX,90,800,30,p.sub||'',15,{b:1})];if(p.per)sp.push(tb(SW-TX-420,90,420,30,'統計期間 '+perTxt(),13,{al:'r'}));let rels=[['slideLayout','../slideLayouts/slideLayout1.xml']];
    if(p.img){const m=p.img[0],k=Math.min(TW/m.w,(SH-TY-20)/m.h),w=m.w*k,h=m.h*k;media.push(m.b);rels.push(['image','../media/image'+media.length+'.png']);
      sp.push(`<p:pic><p:nvPicPr><p:cNvPr id="${++sid}" name="圖片 ${sid}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${EM((SW-w)/2)}" y="${EM(TY)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`)}
    else{const L=layout(p),{G,W,H:RH,fs}=L,pt=fs*72/96,ln=['lnL','lnR','lnT','lnB'].map(k=>`<a:${k} w="12700">${sf('5A6F96')}</a:${k}>`).join('');
      const cell=(c,at)=>{const k=c?c.k.split(' ').find(z=>FILL[z]):'',dark=['h','l','n'].includes(k),red=c&&/r/.test(c.k);
        return`<a:tc${at}><a:txBody><a:bodyPr/><a:lstStyle/>${(c?c.t:'').split('\n').map(t=>`<a:p><a:pPr algn="${c&&/L/.test(c.k)?'l':'ctr'}"/>${t?`<a:r><a:rPr lang="zh-TW" sz="${Math.round(pt*100)}"${red?' b="1"':''}>${sf(dark?'FFFFFF':red?'D32F2F':'000000')}${ft}</a:rPr><a:t>${X(t)}</a:t></a:r>`:`<a:endParaRPr lang="zh-TW" sz="${Math.round(pt*100)}"/>`}</a:p>`).join('')}</a:txBody><a:tcPr marL="45720" marR="45720" marT="22860" marB="22860" anchor="ctr">${ln}${sf(k?FILL[k].slice(1).toUpperCase():'FFFFFF')}</a:tcPr></a:tc>`};
      const tr=G.map((r,y)=>`<a:tr h="${EM(RH[y])}">${r.map(g=>!g?cell(null,''):g.c?cell(g.c,(g.c.rs>1?` rowSpan="${g.c.rs}"`:'')+(g.c.cs>1?` gridSpan="${g.c.cs}"`:'')):cell(null,(g.v?' vMerge="1"':'')+(g.h||g.v&&g.by.cs>1&&r.indexOf(g)>0&&r[r.indexOf(g)-1]&&r[r.indexOf(g)-1].by===g.by?' hMerge="1"':''))).join('')}</a:tr>`).join('');
      sp.push(`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${++sid}" name="表格 ${sid}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${EM(TX)}" y="${EM(TY)}"/><a:ext cx="${EM(TW)}" cy="${EM(RH.reduce((a,b)=>a+b,0))}"/></p:xfrm><a:graphic><a:graphicData uri="${O}drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="0"/><a:tblGrid>${W.map(w=>`<a:gridCol w="${EM(w)}"/>`).join('')}</a:tblGrid>${tr}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`);
      if(p.foot)sp.push(tb(TX,SH-84,TW,74,p.foot,11.5,{anc:'t'}))}
    return[H+`<p:sld ${N}><p:cSld><p:spTree>${ROOT}${sp.join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`,rel(rels)]});
  const band='<p:sp><p:nvSpPr><p:cNvPr id="2" name="標題底色"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="704850"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="EEF1F5"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="zh-TW"/></a:p></p:txBody></p:sp>';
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
async function copyTbl(P){const st='border:1px solid #5a6f96;padding:3px 6px;text-align:center;font-family:標楷體',html=P.filter(p=>!p.img).map(p=>`<p><b>${E(p.band)}</b>　${E(p.sub||'')}${p.per?'　統計期間 '+E(perTxt()):''}</p><table style="border-collapse:collapse">${p.head.concat(p.body).map((r,y)=>'<tr>'+r.map(c=>{const k=c.k.split(' ').find(z=>FILL[z]),dark=['h','l','n'].includes(k);return`<td${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} style="${st};${k?'background:'+FILL[k]+';':''}${dark?'color:#fff;':/r/.test(c.k)?'color:#d32f2f;font-weight:bold;':''}${/L/.test(c.k)?'text-align:left;':''}">${E(c.t).replace(/\n/g,'<br>')}</td>`}).join('')+'</tr>').join('')}</table>`).join(''),
  txt=P.filter(p=>!p.img).map(p=>flat(p).map(r=>r.join('\t')).join('\n')).join('\n\n');
  try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})]);toast('已複製，可以貼到 PowerPoint、Word 或 Excel')}
  catch(e){try{await navigator.clipboard.writeText(txt);toast('已複製（純文字），貼到 Excel 會分好格子')}catch(e2){toast('這個瀏覽器不能複製，請改用下載')}}}
/* ---------- 畫面 ---------- */
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;t.setAttribute('role','status');document.body.appendChild(t);setTimeout(()=>t.remove(),3200)}
const TABS=[['chk','自主檢查'],['sub','送審管制'],['mon','安全監測'],['set','設定']];
const htmlTbl=p=>`<div class="tw"><table class="t">${p.head.map(r=>'<tr>'+r.map(c=>`<th${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} class="${c.k}">${E(c.t).replace(/\n/g,'<br>')}</th>`).join('')+'</tr>').join('')}${p.body.length?p.body.map(r=>'<tr>'+r.map(c=>`<td${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''} class="${c.k}">${E(c.t).replace(/\n/g,'<br>')}</td>`).join('')+'</tr>').join(''):`<tr><td colspan="${p.w.length}" class="mu">${E(p.empty||'沒有資料')}</td></tr>`}</table></div>`;
function card(id,f){let P;try{P=pages(f)}catch(e){console.error(e);return`<div class="card"><b>這一塊算不出來</b><div class="note">${E(e.message)}</div></div>`}
  const p=P[0],n=P.reduce((a,q)=>a+split(q).length,0);
  return`<section class="card blk"><div class="bh"><div class="bt"><input class="in tt" data-title="${E(p.id)}" value="${E(p.band)}" aria-label="簡報標題（可以改）" title="簡報上方的標題，可以直接改"><div class="sub">${E(p.sub||'')}${p.src?'<span class="mu">（'+E(p.src)+'）</span>':''}</div></div>
    <div class="acts"><button class="btn p" data-a="ppt" data-v="${id}">下載簡報頁 .pptx</button>${p.img?'':`<button class="btn" data-a="cp" data-v="${id}">複製表格</button>`}<button class="btn" data-a="png" data-v="${id}">存成圖片</button></div></div>
    ${P.map(q=>q.img?`<div class="imgs">${q.img.map(m=>`<img src="${m.url}" alt="${E(q.sub)}">`).join('')}</div>`:(P.length>1?`<div class="note">${E(q.sub)}</div>`:'')+htmlTbl(q)).join('')}
    ${p.note?`<div class="note">${E(p.note)}</div>`:''}${p.foot?`<div class="foot">${E(p.foot).replace(/\n/g,'<br>')}</div>`:''}<div class="note">簡報會是 ${n} 頁</div></section>`}
let REG={};
function cards(o){REG=Object.assign(REG,o);return Object.entries(o).map(([k,f])=>card(k,f)).join('')}
function vWarn(){return DATA.warn&&DATA.warn.length?`<div class="card r">${DATA.warn.map(E).join('<br>')}</div>`:''}
function vPeriod(){const Q=[['w','最近一週（日～六）'],['pw','上一週'],['m','本月'],['pm','上個月']];
  return`<div class="card per"><b>統計期間</b>${Q.map(([k,t])=>`<button class="btn${UI.q===k?' on':''}" data-a="q" data-v="${k}">${t}</button>`).join('')}<span class="mu">或自己選：</span><input type="date" class="in" data-d="a" value="${UI.a}" aria-label="開始日期"><span>到</span><input type="date" class="in" data-d="b" value="${UI.b}" aria-label="結束日期">
    <label class="mu">欄位寫<select class="in" data-lab>${[['auto','自動（'+(span()<=7?'本週':'本月')+'）'],['本週','本週'],['本月','本月'],['本期','本期']].map(([v,t])=>`<option value="${v}"${UI.lab===v?' selected':''}>${t}</option>`).join('')}</select></label>
    <span class="mu rt">資料讀取：${E(DATA.at)}　<button class="lnk" data-a="reload">重新讀取</button></span></div>`}
function vChk(){const L=DATA.src.filter(r=>r.date>=UI.a&&r.date<=UI.b&&(!UI.sp||r.pro===UI.sp)&&(!UI.ss||r.site===UI.ss)&&(!UI.sq||(r.item+r.name).includes(UI.sq))).sort((a,b)=>a.date<b.date?1:-1);
  return cards(blocks)+`<section class="card"><div class="bh"><b>明細查詢（期間內的原始資料）</b><div class="acts"><button class="btn" data-a="xlList">下載試算表 (.xlsx)</button></div></div>
    <div class="flt"><select class="in" data-f="sp"><option value="">全部專業</option>${['土建','機電'].map(x=>`<option${UI.sp===x?' selected':''}>${x}</option>`).join('')}</select><select class="in" data-f="ss"><option value="">全部基地</option>${['B','C'].map(x=>`<option value="${x}"${UI.ss===x?' selected':''}>${x}基地</option>`).join('')}</select><input class="in" data-f="sq" value="${E(UI.sq)}" placeholder="🔍 搜尋工項、檢查項目"></div>
    <div class="note">共 ${L.length} 筆，自檢次數 ${fmt(L.reduce((a,r)=>a+r.cnt,0))}、缺失 ${L.reduce((a,r)=>a+r.def,0)}</div>
    <div class="tw"><table class="t"><tr><th>日期</th><th>專業</th><th>類型</th><th>基地</th><th>工項</th><th>檢查項目</th><th>次數</th><th>缺失</th><th>歸到</th></tr>${L.slice(0,UI.lim).map(r=>`<tr><td>${slash(r.date)}</td><td>${r.pro}</td><td>${r.typ}</td><td>${r.site}</td><td>${E(r.item)}</td><td class="L">${E(r.name)}</td><td>${r.cnt}</td><td class="${r.def?'r':''}">${r.def}</td><td>${r.k>=0?E(CFG.items[r.k].name):'<span class="r">沒有對應的工程項目</span>'}</td></tr>`).join('')}</table></div>${L.length>UI.lim?'<button class="btn" data-a="more">再顯示 200 筆</button>':''}</section>`}
function vSub(){return`<div class="card per"><label><input type="checkbox" data-a="subAll"${UI.subAll?' checked':''}> 明細列出全部（不勾：只列這段期間有動態、或還沒審定的）</label><span class="mu rt">「本期有動態」＝送審或回復日期在統計期間內</span></div>`+cards(subBlocks())}
function vMon(){const L=monIn();return`<div class="card per"><b>廠商的監測 PDF</b><label class="btn p">選 PDF（可以一次選好幾份）<input type="file" accept="application/pdf" multiple data-pdf hidden></label><span class="mu">PDF 只在這台電腦讀，不會上傳。重新整理網頁後要再選一次。</span></div>
  ${MON.length?`<div class="card"><b>已讀入</b><div class="li">${MON.map((m,i)=>`<div>${m.site}基地　${roc(m.from)}～${roc(m.to)}　<span class="mu">${E(m.file)}</span>${m.to>=UI.a&&m.from<=UI.b?'':' <span class="mu">（不在統計期間）</span>'}<button class="lnk" data-a="monX" data-v="${i}">移除</button></div>`).join('')}</div></div>`:''}
  ${MON.length&&!L.length?'<div class="card empty">已讀入的 PDF 都不在選的統計期間裡，請改統計期間。</div>':''}${cards(monBlocks())}`}
function vSet(){const I=CFG.items;return`<section class="card stack"><b>起始累計</b><div class="note">累計＝這裡填的起始數字＋<b>基準日之後</b>原表的資料。基準日（含）以前的原表資料不會再算，避免重複。合格＝檢查－不合格，自動算。</div>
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
  <label class="col">設定碼<input class="in" id="sc" autocomplete="off"></label><label class="col">新的密碼（至少 6 個字）<input class="in" id="np1" type="password" autocomplete="new-password"></label><label class="col">再輸入一次<input class="in" id="np2" type="password" autocomplete="new-password"></label>
  ${SRCS.map(([k,t])=>`<label class="col">${t} 的連結<input class="in" id="src_${k}" placeholder="整串網址貼上"></label>`).join('')}
  <div class="acts"><button class="btn" data-a="setupX">取消</button><button class="btn p" data-a="setupOk">儲存設定</button></div></div>`}
function render(){const app=$('#app');if(!UI.login){app.innerHTML=vLogin();const p=$('#pw');if(p)p.focus();return}
  REG={};const body=UI.tab==='chk'?vChk():UI.tab==='sub'?vSub():UI.tab==='mon'?vMon():vSet(),y=scrollY;
  app.innerHTML=`<header class="hd"><h1>品管周月報</h1><nav class="tabs" role="tablist">${TABS.map(([k,t])=>`<button role="tab" class="${UI.tab===k?'on':''}" data-a="tab" data-v="${k}">${t}</button>`).join('')}</nav></header><main class="wrap">${vWarn()}${UI.tab==='set'?'':vPeriod()}${body}</main>`;scrollTo(0,y)}
/* ---------- 動作 ---------- */
const fname=p=>(p.sub||p.band).replace(/[\\/:*?"<>|\s（）()]/g,'').slice(0,24)+'_'+rocN(UI.a)+'-'+rocN(UI.b);
const allPages=id=>pages(REG[id]).flatMap(split);
const A={
  tab(v){UI.tab=v;UI.lim=200;render();scrollTo(0,0)},
  q(v){setQ(v);render()},
  async reload(){toast('正在重新讀取…');try{await loadData();render();toast('已重新讀取')}catch(e){if(e.code==='login'){BACK.logout();UI.login=false;ERR=e.message;render()}else toast('讀取失敗：'+e.message)}},
  more(){UI.lim+=200;render()},
  async ppt(v){try{const P=allPages(v);await pptx(P,fname(P[0]))}catch(e){console.error(e);toast('簡報產生失敗：'+e.message)}},
  cp(v){copyTbl(pages(REG[v]))},
  async png(v){try{const P=allPages(v);for(let i=0;i<P.length;i++)saveFile(await pngOf(P[i]),fname(P[0])+(P.length>1?'_'+(i+1):'')+'.png')}catch(e){console.error(e);toast('圖片產生失敗')}},
  xlList(){const L=DATA.src.filter(r=>r.date>=UI.a&&r.date<=UI.b).sort((a,b)=>a.date<b.date?-1:1);xlsx([['明細',[['日期','專業','類型','基地','工項','檢查項目','自檢次數','缺失','歸到']].concat(L.map(r=>[slash(r.date),r.pro,r.typ,r.site,r.item,r.name,r.cnt,r.def,r.k>=0?CFG.items[r.k].name:'']))]],'自主檢查明細_'+rocN(UI.a)+'-'+rocN(UI.b))},
  subAll(){UI.subAll=!UI.subAll;render()},
  monX(v){MON.splice(+v,1);render()},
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
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pw')A.login()});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.d){if(!okD(t.value))return toast('日期格式不對');UI[d.d]=t.value;UI.q='';if(UI.a>UI.b){toast('開始日期不能比結束日期晚');return}render()}
  else if('lab' in d){UI.lab=t.value;render()}
  else if(d.f&&d.f!=='sq'){UI[d.f]=t.value;UI.lim=200;render()}
  else if('pdf' in d){if(t.files.length){toast('正在讀 PDF…');addPdfs([...t.files])}}
  else if('base' in d){if(!okD(t.value))return toast('日期格式不對');const o=CFG.base;needMe(()=>{CFG.base=t.value;log('改基準日',slash(o)+' → '+slash(t.value));save();render()})}
  else if(d.it!=null){const it=CFG.items[+d.it],k=d.k,o=it[k],v=['c','d','f'].includes(k)?Math.max(0,Math.round(+t.value||0)):t.value.trim();if(o==v)return;needMe(()=>{it[k]=v;log('改設定',it.pro+it.typ+'－'+it.name+' 的'+{name:'名稱',kw:'關鍵字',c:'起始檢查次數',d:'起始不合格',f:'起始改善完成',note:'備註'}[k]+'：'+o+' → '+v);save();if(k==='kw')assign();render()})}
  else if(d.title){CFG.title[d.title]=t.value.trim();if(!CFG.title[d.title])delete CFG.title[d.title];save();render()}
  else if('me' in d){CFG.me=t.value.trim();try{localStorage.setItem(KEY+'_me',CFG.me)}catch(e){}}});
let qT;document.addEventListener('input',e=>{const d=e.target.dataset;if(d.f==='sq'){clearTimeout(qT);const v=e.target.value;qT=setTimeout(()=>{UI.sq=v;UI.lim=200;render();const i=$('[data-f="sq"]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},300)}});
boot();
})();
