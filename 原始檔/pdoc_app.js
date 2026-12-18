/* ===== B基地 安全支撐－鋼支撐 送審資料（Word）產生頁（單機測試版） =====
 * 照中間樁送審資料頁（2026-12-09 版）的做法：從鋼支撐網頁「產生這段的送審資料 ↗」打開（網址 ?k=L1:V11-6）。
 * 一段產生 1 個 Word（各段施工日期、抽查不一定相同）：① 施工查驗申請及紀錄單 ② 支撐位置圖（施工圖完整一頁） ③ 自主檢查表（只填表頭） ④ 自主檢查照片 ⑤ 查驗照片（這段有抽查才有，只放這段有勾的監造查驗項目）。
 * 照片、照片庫、做到一半的進度只存在這台裝置（瀏覽器）；鋼支撐資料從同一個瀏覽器的 steel_db_v1 讀，文件編號寫回那裡。 */
var $=function(q,r){return(r||document).querySelector(q)};
var LS_KEY='steel_pdoc_v1',LS_HIST='steel_pdoc_hist',LS_EX='steel_pdoc_ex',DBK='steel_db_v1';
var ROLES=['遠照','近照','白板'];
var DOCS=['①','②','③','④','⑤'],DOCN=['施工查驗申請及紀錄單','支撐位置圖','安全支撐自主檢查表','自主檢查照片','查驗照片'];
var PHDEF=['安全支撐高程','支撐型鋼安裝','接合板','安全支撐加壓','千斤頂','螺栓'];
var ROLEK={'1234':'B組組長','5678':'管理'};
var MAXPX=1.5e7,POP=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
var S=null,D=null,TAB=1,HIST=[],DB=null,CRC_T=null,saveT=0,busyN=0,exporting=false;
var MEM={url:{},adm:'',lastExport:null,ex:{}};
var WHO=lsRaw('steel_who')||'';
var QK=(function(){try{return decodeURIComponent((/[?&]k=([^&]+)/.exec(location.search)||[])[1]||'')}catch(e){return''}})();

/* ---------- 鋼支撐資料（同一個瀏覽器的 steel_db_v1） ---------- */
function dbRead(){try{var x=JSON.parse(localStorage.getItem(DBK)||'null');return x&&x.r?x:null}catch(e){return null}}
function validPk(k){var m=/^L([123]):([VHW]\d+-\d+)$/.exec(k||'');return!!(m&&(SEG[m[2]]||WSEG[m[2]]))}
function segOf(k){return SEG[k.slice(3)]||WSEG[k.slice(3)]}
function spk(k){return k.replace(/-\d+$/,'')}
function pkN(pk){return+pk.slice(1,2)}
function pkS(k){var g=segOf(k),w=WS(g.sup);return w?{name:w.name+'圍苓',segs:w.segs,dir:w.o,w:1}:SUP(g.sup)}
/* 圍苓（v0.3）：自主檢查存在這一段的 wk；項目照鋼支撐網頁管理頁「圍苓檢查項目」（isW、WS、WSEG、WCKDEF 取自 app.js） */
function WCK(){var a=D&&D.s&&D.s.wck;return a&&a.length?a:WCKDEF.slice()}
function wItem(name){return WCK().filter(function(c){var h=c.split('：')[0];return h&&String(name).indexOf(h)===0})[0]}
function wkNg(pk){var wk=RR(pk).wk||{};return WCK().filter(function(c){return wk[c]==='x'}).map(function(c){return c.split('：')[0]})}
var BASIS=['2.1.12','2.1.13','2.1.14'];function basis(pk){var b='初核詳細契約價金單價分析表 壹.一.'+BASIS[pkN(pk)-1];return isW(pk)?b+'、壹.一.2.1.16':b}
function isWt(pk){return RR(pk).st==='done'&&RR(pk).ins==='w'}
function WORK(pk){return isW(pk)?'圍苓架設':'鋼支撐架設'}
function PRE(n){var p=D&&D.s&&D.s.pre;return(p&&p[n])||[0,60,75,50][n]}
function GLT(){return+((D&&D.s&&D.s.gltol)||GLTOL)}
/* 自主檢查照片：只放這段填寫時有勾的項目（v0.8） */
function PHS(k){k=k||(S&&S.cur);var a=D&&D.s&&D.s.phSelf,L=isW(k)?WCK().map(function(c){return c.split('：')[0]}):a&&a.length?a:PHDEF.slice(),s=(RR(k).sp||'').split('、').filter(Boolean);
  return L.filter(function(x){return s.indexOf(x)>=0}).concat(s.filter(function(x){return L.indexOf(x)<0}))}
function PHI(){var a=D&&D.s&&D.s.phIns;return a&&a.length?a:PHDEF.slice()}
function RR(k){return(D&&D.r&&D.r[k])||{}}
function segKeys(k){return[k]}
function doneKeys(pk){return segKeys(pk).filter(function(k){return RR(k).st==='done'})}
function lastDone(pk){var d='';doneKeys(pk).forEach(function(k){if((RR(k).date||'')>d)d=RR(k).date});return d}
function CK(k){return(D&&D.ck&&D.ck[spk(k)])||{}}
function PR(k){return(D&&D.pr&&D.pr[spk(k)])||{}}
/* 抽查：這段登記「有抽查」或「預定抽查」 */
function insKeys(pk){return segKeys(pk).filter(function(k){var r=RR(k);return(r.st==='done'&&r.ins==='y')||r.ip==='1'})}
function hasIns(pk){return insKeys(pk).length>0}
function insDone(pk){return insKeys(pk).filter(function(k){return RR(k).ins==='y'&&RR(k).st==='done'})}
/* ⑤ 只放這段「填寫時有勾」的監造查驗項目（照管理頁清單的順序） */
function insItems(pk){var set={};insKeys(pk).forEach(function(k){(RR(k).ph||'').split('、').forEach(function(x){if(x)set[x]=1})});
  var L=PHI().filter(function(x){return set[x]});Object.keys(set).forEach(function(x){if(L.indexOf(x)<0)L.push(x)});return L}
/* 照片頁位置（v0.13／v0.10）：照中間樁「基地-種類(編號)」 */
function phLoc(k){return[locOf(k).split(' ')[0]+'-'+(isW(k)?'圍苓':'鋼支撐'),'('+supTxt(k)+')']}
/* GL-1.50M 這類數值不在「-」後面折行（Word 不斷行連字號）；高程數值另起一行 */
function nbh(L){return L.map(function(t){return String(t).replace(/GL-/g,'GL\u2011')})}
function locOf(k){return'B基地 '+supTxt(k)}
function supTxt(k){return LAY[pkN(k)].nm+' '+pkS(k).name+' 第'+segOf(k).k+'段'}
function segNm(k){return LAY[pkN(k)].nm+pkS(k).name.replace(/\s/g,'')+'第'+segOf(k).k+'段'}
function ckDate(pk){var p=S.sups[pk];return(p&&p.ckD)||lastDone(pk)}
function apDate(pk){var p=S.sups[pk];return(p&&p.apD)||lastDone(pk)}
function apHour(pk){var p=S.sups[pk];return p&&p.apH!==''?p.apH:''}
function iDate(pk){var p=S.sups[pk];if(p&&p.iD)return p.iD;var d='';insDone(pk).forEach(function(k){if((RR(k).date||'')>d)d=RR(k).date});return d}
function iHour(pk){var p=S.sups[pk];return p&&p.iH?p.iH:''}
function IVdef(pk,k){var c=CK(pk),p=PR(pk);return k==='gl'?(c.gl||''):k==='v50'?(p.v50||''):k==='v100'?(p.v100||''):''}
function IV(pk,k){var p=S.sups[pk];return p&&p.iv&&p.iv[k]?p.iv[k]:IVdef(pk,k)}
function docName(pk){var p=S.sups[pk]||{},d=(apDate(pk)||'').replace(/-/g,'')||'日期',no=String(p.no||'').trim().replace(/[\\\/:*?"<>|]/g,'-')||'未編號';
  return d+'-'+no+'-安全支撐工程-'+(isW(pk)?'':'鋼支撐')+segNm(pk)+'.docx'}
function badChars(s){return/[\\\/:*?"<>|]/.test(s||'')}
function dupNo(pk){var no=String((S.sups[pk]||{}).no||'').trim();if(!no||!D)return[];var dn=D.dn||{};return Object.keys(dn).filter(function(k){return k!==pk&&String(dn[k].no||'').trim()===no}).map(supTxt)}
function rocOf2(s){return rocOf(String(s||'').slice(0,10))}
/* 自主檢查不合格項目（給管制表） */
function ckNg(pk){if(isW(pk))return wkNg(pk);var c=CK(pk),it=c.it||{},n=pkN(pk),ng=[],m=num(c.gl);if(m!=null&&Math.round(Math.abs(m-GLV[n])*1000)>GLT())ng.push('安全支撐高程');
  CKI.forEach(function(q){if(it[q[0]]==='x')ng.push(q[1])});var b=num(PR(pk).v100);if(b!=null&&b<PRE(n))ng.push('安全支撐加壓');return ng}

/* ---------- 照片頁右欄「說明」（照中間樁：設計／實際） ---------- */
/* 自主檢查照片「實際」欄：合格寫實際狀況（管理頁自訂的項目寫「符合」）、╳ 寫待改善 */
var OKT={'支撐型鋼安裝':'已與中間樁固定','接合板':'孔位與圖面一致','千斤頂':'無漏油、已固定','螺栓':'已鎖固','支撐系統外觀':'完整無變形','三角托架':'水平一致','斜撐':'架設牢固','圍苓安裝':'尺寸、位置正確','圍苓背填':'背填確實無空隙','背填混凝土':'140 kgf/cm² 已澆置'};
function oxTxt(v,h){return v==='o'?(OKT[h]||'符合'):v==='x'?'不符合，待改善':v==='/'?'無此項目':'（待補）'}
function descOf(pk,name,ins){var n=pkN(pk),c=CK(pk),it=c.it||{},q=function(v,f){return v?f(v):'（待補）'};
  if(name==='安全支撐高程'){var g=ins?IV(pk,'gl'):c.gl;return{d:22,L:['設計：','安全支撐高程：',glTxt(n)+'±'+GLT()+'mm','實際：','安全支撐高程：',q(g,function(v){return'GL'+v+'M'})]}}
  if(name==='安全支撐加壓'){var a=ins?IV(pk,'v50'):PR(pk).v50,b=ins?IV(pk,'v100'):PR(pk).v100;return{d:22,L:['設計：','預壓值：'+PRE(n)+'T／支','實際：','50%：'+q(a,function(v){return v+'T'}),'100%：'+q(b,function(v){return v+'T'})]}}
  if(isW(pk)){var wi=wItem(name);return wi?{d:22,L:['設計：',wi,'實際：',wi.split('：')[0]+'：'+oxTxt((RR(pk).wk||{})[wi],wi.split('：')[0])]}:{d:22,L:['設計：','','實際：','']}}
  var ci=CKI.filter(function(x){return x[1]===name})[0];
  if(ci)return{d:22,L:['設計：',name+'：'+ci[2].replace(/（沒有可勾／）/,''),'實際：',name+'：'+oxTxt(it[ci[0]],name)]};
  return{d:22,L:['設計：','','實際：','']}}

/* ---------- 這台裝置的進度 ---------- */
function defSup(){return{ph:{},phI:{},pk:'self',item:0,aslot:0,no:'',apD:'',apH:'',ckD:'',iD:'',iH:'',iv:{},t:Date.now()}}
function fixSup(o){var d=defSup();if(!o||typeof o!=='object')return d;
  ['ph','phI'].forEach(function(f){if(o[f]&&typeof o[f]==='object')Object.keys(o[f]).forEach(function(nm){var x=o[f][nm];if(Array.isArray(x))d[f][nm]=[0,1,2].map(function(k){return typeof x[k]==='string'?x[k]:''})})});
  d.pk=o.pk==='insp'?'insp':'self';['item','aslot'].forEach(function(k){var v=+o[k];if(v>=0)d[k]=Math.floor(v)});if(d.aslot>2)d.aslot=0;
  ['no','apD','apH','ckD','iD','iH'].forEach(function(k){if(typeof o[k]==='string')d[k]=o[k]});
  if(o.iv&&typeof o.iv==='object')['gl','v50','v100'].forEach(function(k){if(typeof o.iv[k]==='string')d.iv[k]=o.iv[k]});d.t=+o.t||Date.now();return d}
function fixState(o){var s={cur:'',sups:{},lib:[],nb:1,lf:'all'};if(!o||typeof o!=='object')return s;
  if(o.sups&&typeof o.sups==='object')Object.keys(o.sups).forEach(function(k){if(validPk(k))s.sups[k]=fixSup(o.sups[k])});
  if(Array.isArray(o.lib))s.lib=o.lib.filter(function(x){return x&&typeof x.k==='string'});
  s.nb=Math.max(1,+o.nb||1);s.lf=['all','unused','dup'].indexOf(o.lf)>=0?o.lf:'all';s.cur=validPk(o.cur)&&s.sups[o.cur]?o.cur:'';return s}
function loadState(){S=fixState(lsGet(LS_KEY,null));var h=lsGet(LS_HIST,[]);HIST=Array.isArray(h)?h.filter(function(x){return x&&x.id}):[]}
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,250)}
function saveNow(){clearTimeout(saveT);if(!lsSet(LS_KEY,S))toast('瀏覽器無法儲存進度（空間不足或被封鎖）','err');lsSet(LS_HIST,HIST.slice(0,30))}
function cp(){return S.cur?S.sups[S.cur]:null}
function isIns(p){return!!(p&&p.pk==='insp')}
function curIt(p){return isIns(p)?insItems(S.cur):PHS()}
function slotsOf(p,ins,nm){var o=ins?p.phI:p.ph;if(!o[nm])o[nm]=['','',''];return o[nm]}
function curArr(p){var IT=curIt(p);if(p.item>=IT.length)p.item=0;return IT.length?slotsOf(p,isIns(p),IT[p.item]):['','','']}

/* ---------- 照片的使用狀況 ---------- */
function usageMap(){var u={};Object.keys(S.sups).forEach(function(pk){var p=S.sups[pk];[['ph',0],['phI',1]].forEach(function(f){Object.keys(p[f[0]]).forEach(function(nm){p[f[0]][nm].forEach(function(k,j){if(k)(u[k]=u[k]||[]).push({pk:pk,nm:nm,k:j,ins:f[1]})})})})});return u}
function useLabel(x){return supTxt(x.pk)+(x.ins?' 查驗 ':' ')+x.nm+' '+ROLES[x.k]}
function libItem(k){for(var i=0;i<S.lib.length;i++)if(S.lib[i].k===k)return S.lib[i];return null}
function dupMap(){var L=S.lib,r={};for(var i=0;i<L.length;i++){if(!L[i].h)continue;for(var j=i+1;j<L.length;j++){if(L[j].h&&hdist(L[i].h,L[j].h)<=4){(r[L[i].k]=r[L[i].k]||[]).push(L[j].k);(r[L[j].k]=r[L[j].k]||[]).push(L[i].k)}}}return r}
function nPh(p,ins,nm){return slotsOf(p,ins,nm).filter(Boolean).length}
function nDone(p,ins,IT){return IT.filter(function(nm){return nPh(p,ins,nm)===3}).length}
function photoStats(){var p=cp(),u=usageMap(),put=0,miss=[],need=0;if(p){var IT=curIt(p),ins=isIns(p);need=IT.length*3;IT.forEach(function(nm){slotsOf(p,ins,nm).forEach(function(k,j){if(k)put++;else miss.push({nm:nm,k:j})})})}
  var dm=dupMap(),dupUsed=[];Object.keys(u).forEach(function(k){(dm[k]||[]).forEach(function(k2){if(u[k2]&&k<k2)dupUsed.push([u[k][0],u[k2][0]])})});
  return{need:need,put:put,miss:miss,lib:S.lib.length,unused:S.lib.filter(function(x){return!u[x.k]}),dupN:Object.keys(dm).length,dupUsed:dupUsed,u:u,dm:dm}}

/* ---------- ① 施工查驗申請及紀錄單（照中間樁範本；依據的契約條號先留白） ---------- */
function rocZh(iso,h){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return'  年  月  日  時';return(+iso.slice(0,4)-1911)+'年'+iso.slice(5,7)+'月'+iso.slice(8,10)+'日'+(h===''||h==null?'  ':p2(+h))+'時'}
function headLines(t){return wP('國家住宅及都市更新中心',{sz:32,al:'center'})+t.map(function(x){return wP(x,{sz:32,al:'center'})}).join('')}
function form1(pk){var p=S.sups[pk]||{},C=[542,1097,1355,1742,581,1807,555,2219],P=function(t,o){return wP(t,o)},PC=function(t,o){return wP(t,Object.assign({al:'center'},o||{}))};
  var insp=hasIns(pk)?(iDate(pk)?rocZh(iDate(pk),iHour(pk)):'監造抽查'):isWt(pk)?(iDate(pk)?rocZh(iDate(pk),iHour(pk)):''):'自檢無查驗';
  var box=function(on,t){return[{t:on?'■':'□'},{t:t}]};
  var left=P('施工查驗節點：')+P(box(1,'施工查驗停留點'))+P(box(0,'其他'))+P('')+P('')+P('')+P('檢附資料：')+P(box(1,'自主檢查表'))+P(box(1,'圖說'))+P(box(0,'缺失改善紀錄'))+P(box(0,'其他'));
  var desc=P([{t:'一、 ',b:1},{t:'查驗說明',b:1}])+P(locOf(pk).split(' ')[0]+WORK(pk),{ind:400,sp:80})+P([{t:'二、 ',b:1},{t:'依據',b:1}],{sp:80})+P(basis(pk),{ind:400,sp:80});
  var res=P('查驗日期：     年     月     日     時')+P(box(0,'免審驗。'))+P(box(0,'抽查合格，惟仍應依契約相關規定辦理，且不能免除統包廠商應盡之義務與責任。'))+P(box(0,'部分改善後重送，其餘抽查合格。(詳備註暨請於    年    月    日前將改善結果報請複查)'))+P(box(0,'不合格，請於    年    月    日前改善完成並將改善結果報請複查。'))+
    P('查驗意見：',{sp:120})+P('')+P('')+P('合格日期：',{sp:120})+P('監造現場人員簽名：                    耐震特別監督人員：',{sp:200});
  var vert=['查','驗','結','果'].map(function(c){return PC(c)}).join('');
  var rows=[
    {h:620,cells:[{w:2,c:PC('統包廠商')},{w:3,c:P('豐譽營造股份有限公司')},{w:1,c:PC('申請日期')},{w:2,c:PC(rocZh(apDate(pk),apHour(pk)))}]},
    {h:520,cells:[{w:2,c:PC('查驗項目')},{w:6,c:P('安全支撐工程-'+WORK(pk))}]},
    {h:520,cells:[{w:2,c:PC('查驗地點')},{w:3,c:PC(locOf(pk).replace(' ','-'))},{w:1,c:PC('預定查驗日期')},{w:2,c:PC(insp)}]},
    {h:520,cells:[{w:3,vm:'restart',va:'top',c:left},{w:5,c:PC('查驗說明及依據')}]},
    {h:2300,cells:[{w:3,vm:'cont'},{w:5,va:'top',c:desc}]},
    {h:520,cells:[{w:3,vm:'cont'},{w:2,c:PC('工地品管人員',{b:1})},{w:2,c:PC('工地主任',{b:1})},{w:1,c:PC('統包廠商授權章',{b:1})}]},
    {h:1700,cells:[{w:3,vm:'cont'},{w:2},{w:2},{w:1}]},
    {h:5400,cells:[{w:1,c:vert},{w:7,va:'top',c:res}]},
    {h:1600,cells:[{w:4,va:'top',c:P('監造工地負責（授權）人：')},{w:4,va:'top',c:P('監造廠商授權章：',{b:1})}]}
  ];
  return headLines(['「臺南市東區平實安居(二期)社會住宅新建統包工程」','施工查驗申請及紀錄單'])+wP('文件編號：'+(p.no||''),{sp:60})+wTbl(C,rows)}

/* ---------- ③ 安全支撐自主檢查表（照施工計畫 表 6-8.5，v0.12 起三層都列出）：只填表頭，其他全部空白（不勾、不畫斜線） ---------- */
var CK_WALE=[null,'H-400*400*13*21','2H-400*400*13*21','2H-350*350*12*19'],CK_STRUT=[null,'H-350*350*12*19','2H-350*350*12*19','2H-350*350*12*19'];
function form3(pk){var p=S.sups[pk]||{},n=pkN(pk);
  var C=[600,1150,1000,2900,1100,1300,800,1056],P=function(t,o){return wP(t,Object.assign({sz:20,line:240},o||{}))},PC=function(t,o){return P(t,Object.assign({al:'center'},o||{}))};
  var row=function(g,name,std,h){return{h:h||300,cells:[g,{w:2,c:PC(name)},{w:2,c:std.split('\n').map(function(x){return P(x)}).join('')},{w:2},{w:1}]}};
  var G=function(t,first){return first?{vm:'restart',c:t.split('').map(function(ch){return PC(ch)}).join('')}:{vm:'cont'}};
  var LN=['','第一層','第二層','第三層'],SP='　　 ',L3=function(head,f){return[1,2,3].map(function(k,i){return(i?SP:head)+LN[k]+' '+f(k)}).join('\n')};
  var rowM=function(g,name,first,std,h){return{h:h||300,cells:[g,first?{w:2,vm:'restart',c:PC(name)}:{w:2,vm:'cont'},{w:2,c:std.split('\n').map(function(x){return P(x)}).join('')},{w:2},{w:1}]}};
  var rows=[
    {h:300,cells:[{w:2,c:PC('工程名稱')},{w:6,c:P('臺南市東區「平實安居」(二期)社會住宅新建統包工程-B 基地')}]},
    {h:300,cells:[{w:2,c:PC('分項工程名稱')},{w:2,c:P('安全支撐工程')},{w:2,c:PC('協力廠商')},{w:2,c:P('正和工程有限公司')}]},
    {h:300,cells:[{w:2,c:PC('檢查位置')},{w:2,c:P(supTxt(pk))},{w:2,c:PC('檢查日期')},{w:2,c:P(rocOf(ckDate(pk)))}]},
    {h:300,cells:[{w:2,c:PC('施工流程')},{w:6,c:P('□施工前          □施工中檢查          □施工完成檢查')}]},
    {h:300,cells:[{w:2,c:PC('檢查結果')},{w:6,c:P('○檢查合格　　　　╳有缺失需改正　　　　／無此檢查項目')}]},
    {h:440,cells:[{w:3,c:PC('檢查項目')},{w:2,c:PC('設計圖說、規範之檢查標準')+PC('（定量／定性）')},{w:2,c:PC('實際檢查情形')+PC('（敘述檢查值）')},{w:1,c:PC('檢查結果')}]},
    row(G('施工前',1),'材料進場','依設計圖說及結構計算'),
    rowM(G('',0),'安全支撐材料',1,L3('圍苓 ',function(k){return CK_WALE[k]})),
    rowM(G('',0),'安全支撐材料',0,L3('支撐 ',function(k){return CK_STRUT[k]})),
    rowM(G('',0),'安全支撐材料',0,'斜撐構件 H350:H-300*300*10*15\n　　　　 H420:H-350*350*12*19\n　　　　 H428:H-350*350*12*19'),
    row(G('',0),'安全支撐高程',[1,2,3].map(function(k){return LN[k]+' '+glTxt(k)}).join('\n')),
    row(G('施工中',1),'圍苓安裝',[1,2,3].map(function(k,i){return(i?'　　　　　　 ':'安裝尺寸確認：')+LN[k]+' '+CK_WALE[k]}).join('\n')),
    row(G('',0),'背填混凝土強度','140kgf/cm2 混凝土'),
    row(G('',0),'支撐型鋼安裝','與中間樁固定'),
    row(G('',0),'接合板檢查','孔位與圖面一致'),
    row(G('',0),'安全支撐加壓',[1,2,3].map(function(k){return LN[k]+' '+PRE(k)+'ton/支'}).join('\n')),
    row(G('',0),'圍苓背填','確實背填無空隙'),
    row(G('',0),'螺栓','螺栓鎖固'),
    row(G('',0),'觀測系統','安裝後讀取數值'),
    row(G('',0),'支撐觀測系統','定期量測並核對安全觀測計畫之警戒值'),
    row(G('',0),'支撐系統外觀','完整無變形或脫落\n三角托架與支撐接續後水平是否一致\n斜撐及支撐架設後是否正確及牢固'),
    row(G('施工後',1),'支撐拆除','拆除前中後檢查'),
    row(G('',0),'中間樁、構台樁拆除','切面平整，與地面齊平'),
    {cells:[{w:8,va:'top',c:['缺失複查結果：','□已完成改善','□未完成改善，填至「不合格管制總表」第○項進行追蹤改善','複查日期：　　年　　月　　日','複查人員職稱：　　　　　　　　　　　　簽名：'].map(function(x){return P(x,{sz:18})}).join('')}]},
    {cells:[{w:8,va:'top',c:P('備註：',{sz:18})+P('1. 檢查標準及實際檢查情形應具體明確（例：磚砌完成後須不透光）或量化尺寸（例：磚縫 7mm~10mm）。',{sz:18})+P('2. 檢查結果合格者註明「○」，不合格者註明「╳」，如無需檢查之項目則打「／」。',{sz:18})+P('3. 嚴重缺失、缺失複查未能及時完成改善，應填具「不合格品管制總表」進行追蹤改善，本表單可先行存檔。',{sz:18})+P('4. 本表由工地現場工程師或領班實地檢查後覈實記載簽認。',{sz:18})}]}
  ];
  return headLines(['臺南市東區「平實安居」(二期)社會住宅新建統包工程','安全支撐自主檢查表'])+wP('文件編號：'+(p.no||''),{sp:60,ind:300,sz:22})+wTbl(C,rows)+
    wP('工地主任：　　　　　　　　　　　　　　現場工程師：',{sp:80,ind:300,sz:22})}

/* ---------- ② 支撐位置圖：鋼支撐平面圖轉 90 度放滿直式 A4，這一根加黃框 ---------- */
function imgFromSrc(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error('底圖讀不到'))};i.src=src})}
/* 支撐圖底圖：主網頁在這台裝置替換過就用替換的 */
function bgU(n){try{var c=JSON.parse(localStorage.getItem('steel_bg_L'+n)||'null');if(c&&c.data)return c.data}catch(e){}return BGS['L'+n]}
async function mapJpeg(k,W){var n=pkN(k),sp=pkS(k),g=segOf(k),B=BGF['L'+n],im=null;try{im=await imgFromSrc(bgU(n))}catch(e){}
  W=W||2000;var s=W/B.w,H=Math.round(B.h*s),c=document.createElement('canvas');c.width=H;c.height=W;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.save();x.translate(0,W);x.rotate(-Math.PI/2);
  var X=function(cm){return(cm-B.x0)*s},Y=function(cm){return(cm-B.y0)*s};
  if(im){x.globalAlpha=.8;x.drawImage(im,0,0,W,H);x.globalAlpha=1}
  var ln=function(q,w){x.beginPath();x.moveTo(X(q.x1),Y(q.y1));x.lineTo(X(q.x2),Y(q.y2));x.strokeStyle='#d92d20';x.lineWidth=w*s;x.lineCap='round';x.stroke()};
  sp.segs.forEach(function(q){ln(q,28)});ln(g,90);
  var pad=130,bx=Math.min(g.x1,g.x2)-pad,by=Math.min(g.y1,g.y2)-pad,bw=Math.abs(g.x2-g.x1)+pad*2,bh=Math.abs(g.y2-g.y1)+pad*2;
  x.fillStyle='rgba(255,230,0,.38)';x.fillRect(X(bx),Y(by),bw*s,bh*s);x.lineWidth=Math.max(4,22*s);x.strokeStyle='#e00000';x.strokeRect(X(bx),Y(by),bw*s,bh*s);
  /* 標籤放在框旁邊，轉正後在直式頁面是正的 */
  var FN='"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif';x.font='bold '+Math.round(170*s)+'px '+FN;x.fillStyle='#b42318';x.lineWidth=40*s;x.strokeStyle='#fff';x.lineJoin='round';
  var t=LAY[n].nm+' '+sp.name+' 第'+g.k+'段';if(sp.dir==='v'){x.save();x.translate(X(bx+bw)+30*s,Y(by+bh/2));x.rotate(Math.PI/2);x.textAlign='center';x.textBaseline='bottom';x.strokeText(t,0,0);x.fillText(t,0,0);x.restore()}else{x.textAlign='center';x.textBaseline='bottom';x.strokeText(t,X(bx+bw/2),Y(by)-30*s);x.fillText(t,X(bx+bw/2),Y(by)-30*s)}
  x.restore();var b=await canvasBlob(c,0.9);var r={blob:b,w:c.width,h:c.height};c.width=c.height=0;return r}

/* ---------- 畫面 ---------- */
function renderTop(){document.querySelectorAll('.tabs [data-tab]').forEach(function(b){b.classList.toggle('on',+b.dataset.tab===TAB)});
  $('#subInfo').textContent=S.cur?supTxt(S.cur)+'｜自檢日期 '+(rocOf(ckDate(S.cur))||'—'):'還沒選支撐'}
function render(){renderTop();var m=$('#main'),y=window.scrollY,lp=$('#libp')?$('#libp').scrollTop:0;
  try{m.innerHTML=(!D?'<div class="card err">讀不到鋼支撐資料。請在同一個瀏覽器先打開「鋼支撐網頁-測試版」。</div>':[null,vInfo,vPho,vDoc,vExp,vEx][TAB]())}catch(e){m.innerHTML='<div class="card err">畫面發生錯誤：'+esc(e.message)+'<br>請重新整理，照片和進度不會遺失。</div>'}
  if($('#libp'))$('#libp').scrollTop=lp;window.scrollTo(0,y);after()}
function after(){document.querySelectorAll('img[data-key]').forEach(function(im){var k=im.dataset.key;urlOf(k).then(function(u){if(!u&&/_t$/.test(k))return urlOf(k.slice(0,-2));return u}).then(function(u){if(u)im.src=u})})}
function others(){return Object.keys(S.sups).filter(function(k){return k!==S.cur}).sort()}
function nPut(pk){var p=S.sups[pk],n=0;Object.keys(p.ph).forEach(function(nm){n+=p.ph[nm].filter(Boolean).length});return n}
function chipsOf(o){return'<div class="chips">'+o.map(function(k){return'<button class="pchip" data-act="swSup" data-id="'+k+'">'+esc(supTxt(k))+'（照片 '+nPut(k)+'/'+PHS(k).length*3+'）</button>'}).join('')+'</div>'}
function noSup(){var o=others();return'<div class="card"><h3>還沒選支撐</h3><p>請從鋼支撐網頁點已完成的段 → 「產生這段的送審資料 ↗」進來（整根視窗也有每段的「產生」）。一次做一段，產生 1 個 Word。</p>'+
  (o.length?'<p>這台裝置上還有沒做完的：</p>'+chipsOf(o):'')+'<p><a class="btn" href="鋼支撐網頁-測試版.html" target="_self">回鋼支撐網頁</a></p></div>'}
function vInfo(){if(!S.cur)return noSup()+nextCard();var pk=S.cur,n=pkN(pk),sp=pkS(pk),r=RR(pk),o=others(),c=CK(pk),pr=PR(pk);
  var row=function(k,v,need){return'<tr><th>'+k+'</th><td>'+(v?esc(v):(need?'<span class="miss">（待補）</span>':'<span class="hint">—</span>'))+'</td></tr>'};
  var tm=function(a,b){return(r[a]||r[b])?(r[a]||'—')+'～'+(r[b]||'—'):''};
  var h='';
  if(r.st!=='done')h+='<div class="banner">'+esc(supTxt(pk))+' 還沒完成（'+(r.st==='wip'?'施工中':'未施工')+'）。資料可能不完整，完成後按「重新讀取」就會更新。</div>';
  h+='<div class="card"><h3>這次的段：'+esc(supTxt(pk))+'（'+(sp.w?'圍苓・這一邊共 ':(sp.dir==='v'?'直向':'橫向')+'・這根共 ')+sp.segs.length+' 段）</h3><p class="hint">一次只做這一段，產生 1 個 Word。</p>'+
    '<div class="tw"><table class="kv"><tbody>'+row('位置',locOf(pk),1)+row('施工日期',rocOf(r.date||''),1)+(sp.w?row('圍苓安裝',tm('w0','w1'))+row('背填混凝土',tm('b0','b1')):row('支撐架設',tm('e0','e1')))+row('填寫人',r.who||'')+
    row('監造抽查',r.st==='done'&&r.ins==='y'?'有抽查':isWt(pk)?'等整層完成後抽查':r.ip==='1'?'預定抽查':r.st==='done'?'沒有抽查':'')+row('自主檢查照片項目（這段有勾的）',PHS(pk).join('、'),1)+row('監造查驗項目（這段有勾的）',hasIns(pk)?(insItems(pk).join('、')||''):'',hasIns(pk))+
    (sp.w?row('自主檢查（這一段）',WCK().map(function(q){return q.split('：')[0]+' '+({o:'○',x:'╳'}[(r.wk||{})[q]]||'未填')}).join('、'),1):
    row('安全支撐高程（整根）',c.gl?'GL'+c.gl+'M（設計 '+glTxt(n)+'）':'',1)+row('加壓（整根）','50% '+(pr.v50?pr.v50+'T':'—')+'、100% '+(pr.v100?pr.v100+'T':'—')+'（預壓值 '+PRE(n)+'T）',1)+
    row('自主檢查（整根）',c.ts?('填寫人 '+(c.who||'')+'・'+String(c.ts).slice(0,10)):'',1))+row('上次文件編號',((D.dn||{})[pk]||{}).no||'')+'</tbody></table></div>'+
    '<p class="hint">'+(sp.w?'圍苓的時刻、自主檢查在鋼支撐網頁一段一段記錄。':'高程、加壓、自主檢查在鋼支撐網頁是「整根」一起記錄，同一根的每一段會帶入一樣的數值。')+'數值有錯：回鋼支撐網頁的填寫視窗改（改已填的值要管理密碼），再按「重新讀取」。</p><div class="row"><button class="btn" data-act="reload">重新讀取</button><a class="btn" href="鋼支撐網頁-測試版.html" target="_self">回鋼支撐網頁</a></div></div>';
  if(o.length)h+='<div class="card"><h3>這台裝置上還有沒做完的</h3>'+chipsOf(o)+'<p class="hint">進度都保留著，點了就接著做。</p></div>';
  return h+nextCard()}
function nextCard(){return'<div class="card warnc"><h3>開始下一次</h3><p class="hint">清空這台裝置上的照片、照片庫、所有支撐的進度（鋼支撐資料不受影響）。建議先匯出並確認 Word 已存好。</p><button class="btn danger" data-act="nextRound">開始下一次</button></div>'}
function vPho(){if(!S.cur)return noSup();var pk=S.cur,p=cp(),h='';if(p.aslot>2)p.aslot=0;if(!hasIns(pk))p.pk='self';var ins=isIns(p),IT=curIt(p),st=photoStats(),IS=insItems(pk);
  if(hasIns(pk))h+='<div class="kseg"><button class="'+(ins?'':'on')+'" data-act="pkind" data-v="self">自主檢查照片　'+nDone(p,0,PHS())+'/'+PHS().length+' 項</button><button class="'+(ins?'on':'')+'" data-act="pkind" data-v="insp">查驗照片　'+nDone(p,1,IS)+'/'+IS.length+' 項</button><span class="hint">這段有監造抽查，多一份「查驗照片」，只放這段填寫時有勾的監造查驗項目。照片庫兩邊共用。</span></div>';
  if(!IT.length){return h+'<div class="card"><h3>'+(ins?'查驗照片':'自主檢查照片')+'</h3><p class="warn">這段還沒有勾「'+(ins?'監造查驗項目':'自主檢查照片項目')+'」，所以沒有'+(ins?'查驗':'自主檢查')+'照片要放。</p><p class="hint">回鋼支撐網頁，打開這一段，在「'+(ins?'監造查驗」勾選監造查驗了哪些項目':'自主檢查」勾選要拍照的項目')+'並儲存，再按「1 確認資料」的「重新讀取」。</p></div>'+libPanel(false)}
  h+='<div class="cbar"><span>應有 <b>'+st.need+'</b> 張 <small class="hint">（'+(ins?'查驗照片':'自主檢查')+' '+IT.length+' 項 × 3）</small></span><span>已放入 <b class="'+(st.put<st.need?'warn':'ok')+'">'+st.put+'</b></span>'+
    '<span>照片庫 <b>'+st.lib+'</b> 張，未使用 <b class="'+(st.unused.length?'warn':'')+'">'+st.unused.length+'</b></span>'+(st.dupN?'<span class="warn">可能重複 '+st.dupN+' 張</span>':'')+
    (st.miss.length?'<button class="lnk" data-act="showMiss">看缺哪些（'+st.miss.length+'）</button>':'<span class="ok">✔ 全部放好</span>')+'</div>'+
    (st.dupUsed.length?'<div class="warnbox">⚠ 相似的照片放在不同格子：'+st.dupUsed.slice(0,5).map(function(x){return esc(useLabel(x[0]))+' ↔ '+esc(useLabel(x[1]))}).join('；')+'，請確認是否放錯。</div>':'');
  h+='<div class="pho"><div class="plist" id="plist"><div class="pli-h">'+esc(supTxt(pk))+(ins?' 查驗照片':'')+'</div>';
  IT.forEach(function(nm,i){var c=nPh(p,ins,nm);h+='<button class="pli'+(i===p.item?' on':'')+'" data-act="isel" data-i="'+i+'"><span class="pc">'+esc(nm)+'</span><span class="'+(c===3?'ok':'warn')+'">'+(c===3?'完成':'缺'+(3-c)+'張')+'</span></button>'});
  h+='</div><div class="pmain"><div class="pbar"><b>'+esc(supTxt(pk))+'</b> <span>'+(ins?'查驗 ':'')+esc(IT[p.item])+'</span>';
  var arr=curArr(p),miss=[0,1,2].filter(function(k){return!arr[k]}).map(function(k){return(k+1)+' '+ROLES[k]});
  h+=miss.length?'<span class="warn">還缺：'+miss.join('、')+'</span>':'<span class="ok">這一項完成了</span>';
  h+='<button class="btn sm pri" data-act="inext">下一項 ›</button></div>';
  var ds=descOf(pk,IT[p.item],ins),pdt=ins?iDate(pk):ckDate(pk);
  h+='<div class="page"><div class="ph">國家住宅及都市更新中心<br>臺南市東區平實安居(二期)社會住宅新建統包工程<br>'+(ins?'查驗照片':'自主檢查照片')+'</div><div class="pt-head">檢查項目：安全支撐工程-'+WORK(pk)+'</div>';
  for(var k=0;k<3;k++){var key=arr[k],act=k===p.aslot;
    h+='<div class="blk"><div class="slot'+(key?' has':'')+(act?' act':'')+'" data-drop="slot" data-k="'+k+'" data-act="slotSel">'+
      (key?'<img data-key="'+key+'" alt="">':'<div class="sph"><b>'+(k+1)+' '+ROLES[k]+'</b><br>'+(act?'<span class="ok">▶ 目前要放這格</span><br>':'')+(k===2?'第 3 張固定放白板照<br>':'')+'點右邊／下方照片庫的照片放進來<br>或把照片拖進來</div>')+
      '<div class="sbtn">'+(key?'<button class="btn sm" data-act="slotClr" data-k="'+k+'">清除</button>':'')+'<button class="btn sm" data-act="slotLib" data-k="'+k+'">照片庫</button><button class="btn sm" data-act="slotPick" data-k="'+k+'">選檔案</button></div>'+
      '<span class="snum">'+(k+1)+' '+ROLES[k]+(act?' ▶':'')+'</span></div><div class="stxt"><div class="c1">日期：'+(pdt?esc(rocOf(pdt)):'<span class="warn">（待補）</span>')+'</div><div class="c2">位置：<br>'+phLoc(pk).map(esc).join('<br>')+'</div><div class="c3">說明：</div><div class="c4">'+
      ds.L.map(function(t){return/（待補）/.test(t)?'<span class="warn">'+esc(t)+'</span>':esc(t)}).join('<br>')+'</div></div></div>'}
  h+='</div></div>'+libPanel(true)+'</div><p class="hint">點照片庫的照片，會放進「▶ 目前要放這格」，放好自動跳下一格；也可以直接把照片拖到格子上。照片壓縮後放進 Word，原始檔留在你的裝置，不會上傳。照片項目在鋼支撐網頁的管理頁修改。</p>';
  return h}
function libPanel(side){var st=photoStats(),f=S.lf,h='<div class="libp'+(side?'':' solo')+'" id="libp" data-drop="lib"><div class="libh"><b>照片庫</b> <span class="hint">'+st.lib+' 張</span>'+
  '<button class="btn sm pri" data-act="libAdd">＋ 加入一批照片</button></div><div class="segs">'+[['all','全部'],['unused','未使用 '+st.unused.length],['dup','可能重複 '+st.dupN]].map(function(x){return'<button class="'+(f===x[0]?'on':'')+'" data-act="libF" data-f="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  h+=libGrid(f,'place')+(st.unused.length?'<div class="row"><button class="btn sm danger" data-act="libDelUnused">刪除全部未使用（'+st.unused.length+'）</button></div><p class="hint">使用中的照片要先把格子「清除」才能刪。</p>':'')+'<p class="hint">可以把照片直接拖進這裡。</p></div>';return h}
function batchName(b){if(b===0)return'直接選的';var x=S.lib.filter(function(i){return i.b===b}),t=x.length?x[0].t:0,d=t?new Date(t):null;
  return'第 '+b+' 批　'+x.length+' 張'+(d?'　'+(d.getMonth()+1)+'/'+d.getDate()+' '+p2(d.getHours())+':'+p2(d.getMinutes()):'')}
function libGrid(f,mode){var st=photoStats(),u=st.u,dm=st.dm,L=S.lib.slice();if(!L.length)return'<p class="hint">照片庫是空的。按「加入一批照片」，或把照片拖進來。</p>';
  if(f==='unused')L=L.filter(function(x){return!u[x.k]});if(f==='dup')L=L.filter(function(x){return dm[x.k]});
  if(!L.length)return'<p class="hint">'+(f==='unused'?'沒有未使用的照片 ✔':'沒有可能重複的照片 ✔')+'</p>';
  var bs=[];L.forEach(function(x){if(bs.indexOf(x.b)<0)bs.push(x.b)});bs.sort(function(a,b){return b-a});var h='';
  bs.forEach(function(b){h+='<div class="bh">'+esc(batchName(b))+'</div><div class="lgrid">';L.filter(function(x){return x.b===b}).forEach(function(x){var us=u[x.k];
    h+='<div class="th2'+(us?' used':'')+'" draggable="true" data-lk="'+x.k+'"><button class="thb" data-act="'+mode+'" data-lk="'+x.k+'"><img data-key="'+x.k+'_t" alt=""></button>'+
      (us?'<span class="ul" title="'+esc(us.map(useLabel).join('、'))+'">'+(us.length>1?'已用 '+us.length+' 處':'已用：'+esc(useLabel(us[0])))+'</span>':'')+(dm[x.k]?'<span class="dl">可能重複</span>':'')+
      '<button class="zm" data-act="libZoom" data-lk="'+x.k+'" title="放大">🔍</button>'+(us?'':'<button class="dx" data-act="libDel" data-lk="'+x.k+'" title="刪除">×</button>')+'</div>'});h+='</div>'});
  return h}
/* 3 送審資料 */
function docState(pk){var p=S.sups[pk],ps=PHS(),IS=insItems(pk),d4=nDone(p,0,ps)===ps.length,d5=IS.length&&nDone(p,1,IS)===IS.length;
  return[{ok:!!p.no,t:p.no?'✔':'缺'},{ok:true,t:'✔'},{ok:!!p.no,t:p.no?'✔':'缺'},{na:!ps.length,ok:d4,t:ps.length?(d4?'✔':'缺'):'—'},{na:!hasIns(pk),ok:d5,t:hasIns(pk)?(d5?'✔':'缺'):'—'}]}
function vDoc(){if(!S.cur)return noSup();var pk=S.cur,p=cp(),ds=docState(pk),dup=dupNo(pk),h='',IS=insItems(pk);
  var hrs=function(v){return'<option value="">（不填）</option>'+Array.from({length:24},function(_,i){return'<option value="'+i+'"'+(String(v)===String(i)?' selected':'')+'>'+p2(i)+' 時</option>'}).join('')};
  h+='<div class="card"><h3>'+esc(supTxt(pk))+' 送審資料（'+esc(locOf(pk))+'）</h3><div class="grid2">'+
    '<label class="fld"><span class="t">文件編號</span><span class="h">① ③ 共用</span><input id="fNo" data-fld="no" value="'+esc(p.no)+'" placeholder="例：E2建-B0-05-001" autocomplete="off"></label>'+
    '<label class="fld"><span class="t">申請日期</span><span class="h">預設＝這段的施工日期</span><input type="date" data-fld="apD" value="'+esc(apDate(pk))+'"></label>'+
    '<label class="fld"><span class="t">申請時間</span><span class="h"></span><select data-fld="apH">'+hrs(apHour(pk))+'</select></label>'+
    '<label class="fld"><span class="t">自檢日期</span><span class="h">③ 檢查日期、照片日期；預設＝這段的施工日期</span><input type="date" data-fld="ckD" value="'+esc(ckDate(pk))+'"></label></div>'+
    (badChars(p.no)?'<p class="warn">文件編號裡的 / \\ : * ? " &lt; &gt; | 檔名不能用，檔名會自動換成「-」。</p>':'')+
    (dup.length?'<p class="red">⚠ 這個文件編號已經用在 '+esc(dup.join('、'))+'，請確認是否打錯。</p>':'')+
    '<p class="hint">文件編號會在產生 Word 時寫回鋼支撐資料（填寫視窗會顯示「上次產生的文件編號」）。</p>'+
    '<div class="row"><button class="btn" data-act="cpCtl">複製管制表資料</button><span class="hint">貼到「自主檢查統計表」的「自檢日期」那一格（一次貼 8 格：自檢日期～自檢人員）</span></div></div>';
  h+='<div class="card"><h3>內容（照範本產生）</h3>';
  var body=['照範本產生：申請日期 '+rocZh(apDate(pk),apHour(pk))+'、查驗地點 '+locOf(pk).replace(' ','-')+'、預定查驗日期「'+(hasIns(pk)?(iDate(pk)?rocZh(iDate(pk),iHour(pk)):'監造抽查'):isWt(pk)?(iDate(pk)?rocZh(iDate(pk),iHour(pk)):'（待填）'):'自檢無查驗')+'」、依據 '+basis(pk)+'。簽名、章留白。',
    '用施工圖完整一頁（含尺寸、材料說明、圖框），轉 90 度放滿直式 A4，'+supTxt(pk)+' 自動加黃框。',
    '只填表頭：文件編號、工程名稱、分項工程名稱、協力廠商、檢查位置、檢查日期。施工流程不勾，其他全部空白手寫（看「5 填寫範例」）。',
    nDone(p,0,PHS())+'/'+PHS().length+' 項照片完成（項目在鋼支撐網頁管理頁的「'+(isW(pk)?'圍苓檢查項目」的自主檢查項目':'自主檢查照片項目」')+'）。',
    hasIns(pk)?(IS.length?'這段有監造抽查：只放這段有勾的監造查驗項目（'+IS.join('、')+'），'+nDone(p,1,IS)+'/'+IS.length+' 項查驗照片完成。日期用查驗日期，說明欄的「實際」用'+(isW(pk)?'這一段自主檢查的 ○／╳。':'下面的查驗實測。'):'這段有監造抽查，但還沒勾「監造查驗項目」，所以不會產生。'):'這段沒有抽查，不產生。'];
  DOCS.forEach(function(d,i){var s=ds[i];h+='<div class="dsec"><div class="dh"><span class="dn">'+d+'</span> '+DOCN[i]+' <span class="docst '+(s.na?'hint':s.ok?'ok':'warn')+'">'+s.t+'</span></div><div class="hint">'+esc(body[i])+'</div></div>'});
  h+='<p class="hint">① 申請單、③ 自主檢查表照範本自動產生。匯出後印出來手寫 ③ 的實測值、結果、簽名、蓋章，再把掃描檔換進 Word。</p></div>';
  if(isWt(pk))h+='<div class="card"><h3>① 預定查驗日期（等整層完成後抽查）</h3><div class="grid2"><label class="fld"><span class="t">預定查驗日期</span><span class="h">自己選</span><input type="date" data-fld="iD" value="'+esc(iDate(pk))+'"></label><label class="fld"><span class="t">預定查驗時間</span><span class="h"></span><select data-fld="iH">'+hrs(iHour(pk))+'</select></label></div></div>';
  if(hasIns(pk)){var ivf=function(k,lb){return'<label class="fld"><span class="t">'+lb+'</span><span class="h"></span><input data-fld="iv.'+k+'" value="'+esc(IV(pk,k))+'" inputmode="decimal" autocomplete="off"></label>'};
    h+='<div class="card" id="inspCard"><h3>⑤ 查驗照片要填的</h3><div class="grid2">'+
      '<label class="fld"><span class="t">查驗日期</span><span class="h">預設＝這段的施工日期</span><input type="date" data-fld="iD" value="'+esc(iDate(pk))+'"></label>'+
      '<label class="fld"><span class="t">查驗時間</span><span class="h">① 預定查驗日期寫到「時」</span><select data-fld="iH">'+hrs(iHour(pk))+'</select></label>'+
      (isW(pk)?'':ivf('gl','查驗實測：安全支撐高程（GL，M）')+ivf('v50','查驗實測：加壓 50%（T）')+ivf('v100','查驗實測：加壓 100%（T）'))+'</div>'+
      '<p class="hint">'+(isW(pk)?'說明欄的「實際」帶這一段自主檢查的 ○／╳。':'實測值先帶自主檢查和加壓的數字，查驗時量的不一樣再改。')+'查驗時間'+(isW(pk)?'':'和實測值')+'只存在這台裝置（跟照片一樣）。</p></div>'}
  return h}
function ctlRow(pk){var p=S.sups[pk]||{},c=CK(pk),ins=insDone(pk).length;return[slashOf(ckDate(pk)),ins&&iDate(pk)?slashOf(iDate(pk)):'無',p.no||'','安全支撐工程',WORK(pk)+segNm(pk),'1',ckNg(pk).join('、'),c.who||''].join('\t')}

/* 4 匯出 */
function exportIssues(pk){var p=S.sups[pk],out=[],st=photoStats(),sp=pkS(pk),dn=doneKeys(pk),c=CK(pk),IS=insItems(pk);
  if(!dn.length)out.push(supTxt(pk)+' 還沒完成');
  if(!p.no)out.push('文件編號還沒填（① ③ 編號欄會空白，也不會寫回鋼支撐資料）');else if(dupNo(pk).length)out.push('文件編號和 '+dupNo(pk).join('、')+' 重複');
  if(apHour(pk)==='')out.push('① 申請時間沒有填（時間欄會空白）');
  if(PHS().indexOf('安全支撐高程')>=0&&!c.gl)out.push('照片頁 安全支撐高程 的實際值是空的（回鋼支撐網頁填 ③ 自主檢查）');
  if(PHS().indexOf('安全支撐加壓')>=0&&!PR(pk).v100)out.push('照片頁 安全支撐加壓 的 100% 讀值是空的（回鋼支撐網頁填 ② 加壓）');
  if(!PHS().length)out.push('這段還沒勾「自主檢查照片項目」，不會產生自主檢查照片');
  PHS().forEach(function(nm){var m=3-nPh(p,0,nm);if(m)out.push(nm+' 缺 '+m+' 張照片')});
  if(isWt(pk)&&!iDate(pk))out.push('① 預定查驗日期還沒填（等整層完成後抽查）');
  if(hasIns(pk)){if(!IS.length)out.push('⑤ 這段還沒勾「監造查驗項目」，不會產生查驗照片');if(!iDate(pk))out.push('⑤ 查驗日期沒有填（查驗照片頁的日期會空白）');if(iHour(pk)==='')out.push('① 預定查驗時間沒有填（時間欄會空白）');
    IS.forEach(function(nm){var m=3-nPh(p,1,nm);if(m)out.push('查驗照片 '+nm+' 缺 '+m+' 張照片')})}
  if(st.unused.length)out.push('照片庫有 '+st.unused.length+' 張照片沒有用到（多傳？）');
  st.dupUsed.forEach(function(x){out.push('相似照片放在不同格子：'+useLabel(x[0])+' ↔ '+useLabel(x[1]))});return out}
function vExp(){var h='';if(S.cur){var pk=S.cur,iss=exportIssues(pk),n4=PHS().length,n5=hasIns(pk)?insItems(pk).length:0,p=cp();
  h+='<div class="card"><h3>匯出 Word（'+esc(supTxt(pk))+'）</h3><div class="row"><span class="fname">'+esc(docName(pk))+'</span></div>'+
    '<div class="tw"><table class="tbl plan"><thead><tr><th>支撐／檔名</th>'+DOCS.map(function(d,i){return'<th title="'+DOCN[i]+'">'+d+'</th>'}).join('')+'<th>合計</th></tr></thead><tbody><tr><td class="nw"><b>'+esc(supTxt(pk))+'</b></td><td>1</td><td>1</td><td>1</td><td class="'+(nDone(p,0,PHS())===n4?'':'red')+'">'+n4+'</td><td class="'+(n5&&nDone(p,1,insItems(pk))<n5?'red':'')+'">'+n5+'</td><td><b>'+(3+n4+n5)+'</b></td></tr></tbody></table></div>'+
    '<p class="hint">順序：① 申請單 → ② 支撐位置圖 → ③ 自主檢查表 → ④ 自主檢查照片（'+n4+' 頁）→ ⑤ 查驗照片（這段有抽查且有勾監造查驗項目才有，'+n5+' 頁）。</p>'+
    '<div class="'+(iss.length?'issues':'ok')+'">'+(iss.length?'<b>還有 '+iss.length+' 個缺漏（仍可匯出，缺的地方會留空）：</b><ul>'+iss.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul>':'✔ 沒有缺漏')+'</div>'+
    '<div class="row"><button class="btn big" data-act="preview">👁 預覽 Word</button><button class="btn pri big" data-act="doExport">產生 Word</button></div>'+
    '<p class="hint">產生後按「下載」存到這台裝置。文件編號會在產生 Word 時寫回鋼支撐資料。</p></div>'}
  else h+=noSup();
  h+='<div class="card"><h3>匯出紀錄（這台裝置）</h3>'+(HIST.length?'<table class="tbl"><tbody>'+HIST.map(function(x){return'<tr><td>'+esc(x.name)+'<br><span class="hint">'+esc(x.time)+'｜'+fmtSize(x.size||0)+(x.pages?'｜'+x.pages+' 頁':'')+'</span></td><td class="nw">'+
    (x.has?'<button class="lnk" data-act="hDown" data-id="'+x.id+'">下載</button>':'<span class="hint">本機檔已清除</span>')+'</td></tr>'}).join('')+'</tbody></table><p class="hint">本機只留最近 3 個 Word 檔。</p>':'<p class="hint">還沒有匯出過。</p>')+'</div>';
  return h}
/* 5 填寫範例（測試版：範例圖存在這台裝置） */
function exList(){var L=lsGet(LS_EX,[]);return Array.isArray(L)?L.filter(function(x){return x&&x.id}):[]}
function exSet(L){lsSet(LS_EX,L)}
function exUrl(id){if(MEM.ex[id])return Promise.resolve(MEM.ex[id]);return urlOf(id).then(function(u){if(u)MEM.ex[id]=u;return u})}
function vEx(){var L=exList(),adm=!!MEM.adm,h='<div class="card"><h3>③ 自主檢查表填寫範例（B基地）</h3><p class="hint">照著範例的寫法手寫。點圖片可以放大。</p></div>';
  if(!L.length)h+='<div class="card"><p class="hint">還沒有範例。'+(adm?'請在下方「範例管理」新增。':'管理者輸入密碼後可以上傳。')+'</p></div>';
  L.forEach(function(x,i){h+='<div class="exi"><div class="exh">'+(i+1)+'. '+(x.c?esc(x.c):'<span class="hint">（沒有說明）</span>')+'</div><img class="exim" data-key="'+x.id+'" data-act="exZoom" data-id="'+x.id+'" alt="範例 '+(i+1)+'">'+
    (adm?'<div class="row"><button class="btn sm" data-act="exCap" data-id="'+x.id+'">改說明</button>'+(i>0?'<button class="btn sm" data-act="exMv" data-id="'+x.id+'" data-d="-1">上移</button>':'')+(i<L.length-1?'<button class="btn sm" data-act="exMv" data-id="'+x.id+'" data-d="1">下移</button>':'')+'<button class="btn sm danger" data-act="exDel" data-id="'+x.id+'">刪除</button></div>':'')+'</div>'});
  h+=adm?'<div class="card own"><h3>範例管理</h3><p class="hint">可以放照片或掃描圖（JPG、PNG），一次可選多張，最多 20 張。<b>測試版</b>：範例圖存在這台裝置的瀏覽器；正式版會存在雲端硬碟。</p><div class="row"><button class="btn pri" data-act="exAdd"'+(L.length>=20?' disabled':'')+'>＋ 新增範例</button><span>目前 <b>'+L.length+'</b>／上限 20 張</span></div><div class="row"><button class="btn" data-act="admOut">登出管理</button></div></div>':
    '<div class="row"><button class="btn" data-act="admIn">範例管理（需要管理密碼）</button></div>';
  return h}
function withAdm(fn){if(MEM.adm){fn(MEM.adm);return}
  modal('<h3>需要管理密碼</h3><p class="hint">測試版：組長 1234、品管 5678</p><input id="pw" type="password" autocomplete="off" style="width:100%;font-size:18px">',[{t:'取消',v:0},{t:'確定',v:function(m){return $('#pw',m).value||undefined},cls:'pri'}]).then(function(k){if(!k)return;if(!ROLEK[k]){toast('密碼不正確','err');return}MEM.adm=k;fn(k)})}
function needWho(then){if(WHO){then();return}
  modal('<h3>請輸入你的名字</h3><p class="hint">會記在鋼支撐資料的「歷程」（跟鋼支撐網頁同一個名字）。</p><input id="whoIn" style="width:100%;font-size:18px">',[{t:'取消',v:0},{t:'確定',v:function(m){return $('#whoIn',m).value.trim().slice(0,20)||undefined},cls:'pri'}]).then(function(v){if(!v)return;WHO=v;lsRaw('steel_who',v);then()})}

/* ---------- 動作：照片庫（照中間樁） ---------- */
async function addToLib(files,direct){var out=[],skip=0,bad=0;files=files.filter(function(f){if(isImg(f))return true;bad++;return false});
  if(!files.length){if(bad)toast('請選擇照片檔（JPG／PNG）','err');return out}
  var b=direct?0:S.nb;busy('照片處理中… 0/'+files.length);
  try{for(var i=0;i<files.length;i++){busy('照片處理中… '+(i+1)+'/'+files.length);var f=files[i],buf=await f.arrayBuffer(),sha=await sha256(buf),ex=null;
    if(sha)S.lib.forEach(function(x){if(x.sha===sha)ex=x});
    if(ex){skip++;if(direct)out.push(ex.k);continue}
    var im=await loadImg(f),r,t,h;try{var W=im.img.naturalWidth,H=im.img.naturalHeight;r=await toJpeg(im.img,W,H,1600,0.82);t=await toJpeg(im.img,W,H,260,0.7);h=dhashOf(im.img,W,H)}finally{URL.revokeObjectURL(im.url)}
    var key=newKey('ph');await bPut(key,{blob:r.blob,w:r.w,h:r.h});await bPut(key+'_t',{blob:t.blob});
    S.lib.push({k:key,b:b,t:Date.now(),h:h,sha:sha,n:f.name||''});out.push(key)}
    if(!direct&&out.length)S.nb++}
  catch(e){toast(e.message||'照片讀取失敗','err')}finally{saveNow();busyN=1;busy(false)}
  if(skip)toast(direct?'這張照片已經在照片庫裡，直接使用原本那張':'略過 '+skip+' 張完全相同的照片（照片庫已經有了）');
  if(bad)toast(bad+' 個檔案不是照片，已略過','err');return out}
async function placeKey(key,slot,quiet){var p=cp();if(!p)return false;var IT=curIt(p);if(!IT.length)return false;var nm=IT[p.item],arr=curArr(p);if(arr[slot]===key)return true;
  var us=(usageMap()[key]||[]).filter(function(x){return!(x.pk===S.cur&&x.nm===nm&&x.k===slot&&!!x.ins===isIns(p))});
  var md='';if(us.length){md=await modal('<p>這張已用在：<b>'+esc(us.map(useLabel).join('、'))+'</b></p><p class="hint">「重複放」：兩格都用這張。「移到這裡」：原本那格會變成空的。</p>'+(arr[slot]?'<p class="hint">這格原本的照片會留在照片庫。</p>':''),[{t:'取消',v:false},{t:'移到這裡',v:'move'},{t:'重複放（兩格都用）',v:'dup',cls:'pri'}]);if(!md)return false}
  if(arr[slot]&&!quiet&&!us.length&&!await ask('這格已經有照片，要換成這張嗎？<br><span class="hint">原本的照片會留在照片庫（未使用）。</span>','換成這張'))return false;
  if(md==='move')us.forEach(function(x){slotsOf(S.sups[x.pk],x.ins,x.nm)[x.k]=''});
  arr[slot]=key;var nx=-1;for(var j=1;j<=3;j++){var c=(slot+j)%3;if(!arr[c]){nx=c;break}}p.aslot=nx<0?slot:nx;p.t=Date.now();save();if(md==='dup')toast('已重複放，這張現在用在 '+(us.length+1)+' 處');return true}
async function addPhotosToSlot(files,k){var p=cp();if(!p)return;var keys=await addToLib(files,true);if(!keys.length)return render();
  var slot=k;for(var i=0;i<keys.length;i++){if(i>0){slot=curArr(p).indexOf('');if(slot<0){toast('這一項已經放滿，其餘照片留在照片庫','err');break}}await placeKey(keys[i],slot,true)}render()}
async function delLib(keys){var set={};keys.forEach(function(k){set[k]=1});
  Object.keys(S.sups).forEach(function(pk){['ph','phI'].forEach(function(f){var o=S.sups[pk][f];Object.keys(o).forEach(function(nm){o[nm]=o[nm].map(function(k){return set[k]?'':k})})})});
  S.lib=S.lib.filter(function(x){return!set[x.k]});saveNow();for(var i=0;i<keys.length;i++){dropUrl(keys[i]);await bDel(keys[i]);await bDel(keys[i]+'_t')}}
async function libZoom(key){var x=libItem(key);if(!x)return;var u=await urlOf(key),us=usageMap()[key],dm=dupMap()[key]||[],p=cp(),IT=p?curIt(p):[];
  var info='<p class="hint">'+esc(batchName(x.b))+(x.n?'｜'+esc(x.n):'')+'</p>'+(us?'<p>已用：<b>'+esc(us.map(useLabel).join('、'))+'</b></p>':'<p class="warn">未使用</p>')+(dm.length?'<p class="warn">可能重複：和其他 '+dm.length+' 張很像</p>':'');
  var btns=[{t:'關閉',v:0}];if(!us)btns.push({t:'刪除',v:2,cls:'danger'});if(p&&TAB===2&&IT.length)btns.push({t:'放到 '+IT[p.item]+' 第 '+(p.aslot+1)+' 格',v:1,cls:'pri'});
  var r=await modal('<div class="pv"><img src="'+u+'"></div>'+info,btns,'wide');
  if(r===1){if(await placeKey(key,p.aslot))render()}
  if(r===2&&await ask('刪除這張照片？')){await delLib([key]);render()}}
function libPickModal(slot){var p=cp(),IT=curIt(p);MEM.libSlot=slot;MEM.libF=MEM.libF||'unused';
  modal('<h3>從照片庫選一張放到「'+esc(IT[p.item])+'」第 '+(slot+1)+' 格（'+ROLES[slot]+'）</h3><div class="segs">'+[['all','全部'],['unused','只看未使用']].map(function(x){return'<button class="'+(MEM.libF===x[0]?'on':'')+'" data-act="mlibF" data-f="'+x[0]+'">'+x[1]+'</button>'}).join('')+
    '</div><div id="mlib">'+libGrid(MEM.libF,'mplace')+'</div>',[{t:'取消',v:0},{t:'加入一批新照片',v:function(){closeModal(0);ACT.libAdd()}}],'wide');after()}

/* ---------- 動作：產生 Word ---------- */
async function photoRec(key){var rec=key?await bGet(key):null;return rec&&rec.blob?rec:null}
async function photoSet(db,arr){var phs=[];for(var k=0;k<3;k++){var key=arr[k],rec=await photoRec(key);if(rec){if(!db.hasMedia(key))db.addMedia(key,new Uint8Array(await rec.blob.arrayBuffer()));phs.push({rid:db.addMedia(key),w:rec.w,h:rec.h})}else phs.push(null)}return phs}
async function buildDoc(pk){var db=new DocB(),warn=[],p=S.sups[pk];
  db.formPage(form1(pk));
  busy('支撐位置圖…');try{var mp=await mapJpeg(pk,2000);db.imgPage(db.addMedia('map',new Uint8Array(await mp.blob.arrayBuffer())),mp.w,mp.h)}
  catch(e){warn.push('② 支撐位置圖畫不出來（'+e.message+'），改放提示頁');db.notePage(['此頁換成 ② 支撐位置圖',locOf(pk),'（請把這一頁換成支撐位置圖）'])}
  db.formPage(form3(pk));
  busy('自主檢查照片…');var PS=PHS();
  for(var i=0;i<PS.length;i++){var ds=descOf(pk,PS[i],0);db.photoPage({title:'自主檢查照片',head:'檢查項目：安全支撐工程-'+WORK(pk),date:rocOf(ckDate(pk)),loc:phLoc(pk),desc:nbh(ds.L),dsz:ds.d,photos:await photoSet(db,slotsOf(p,0,PS[i]))})}
  var IS=insItems(pk);if(hasIns(pk)&&IS.length){busy('查驗照片…');
    for(var j=0;j<IS.length;j++){var d2=descOf(pk,IS[j],1);db.photoPage({title:'查驗照片',head:'檢查項目：安全支撐工程-'+WORK(pk),date:rocOf(iDate(pk)),loc:phLoc(pk),desc:nbh(d2.L),dsz:d2.d,photos:await photoSet(db,slotsOf(p,1,IS[j]))})}}
  busy('組合 Word 檔…');await sleep(30);return{blob:db.build(),pages:db.pageCount(),warn:warn}}
/* 文件編號寫回鋼支撐資料（測試版：同一個瀏覽器的 steel_db_v1；重複時先問） */
async function writeBack(pk,name){var p=S.sups[pk];if(!p.no)return'skip';var x=dbRead();if(!x)return'fail';x.dn=x.dn||{};
  var dup=Object.keys(x.dn).filter(function(k){return k!==pk&&String(x.dn[k].no||'').trim()===String(p.no).trim()});
  if(dup.length){busyN=1;busy(false);if(!await ask('文件編號 <b>'+esc(p.no)+'</b> 已經用在 <b>'+esc(dup.map(supTxt).join('、'))+'</b>。<br>確定要用同一個編號嗎？','仍要使用'))return'cancel'}
  var ts=nowTs2();x.dn[pk]={no:p.no,fn:name,who:WHO,ts:ts};(x.h=x.h||[]).unshift([ts,WHO,'','送審資料','文件編號 '+p.no+'・'+supTxt(pk)+'・'+name]);
  try{localStorage.setItem(DBK,JSON.stringify(x))}catch(e){return'fail'}D=x;return'ok'}
function nowTs2(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes())}
async function doExport(){if(exporting||!S.cur)return;var pk=S.cur,p=cp();exporting=true;
  try{if(!WHO){await new Promise(function(ok){needWho(ok)});if(!WHO)return}
    if(p.no&&dupNo(pk).length&&!await ask('文件編號 <b>'+esc(p.no)+'</b> 已經用在 <b>'+esc(dupNo(pk).join('、'))+'</b>。<br>確定要繼續嗎？','繼續'))return;
    busy('準備中…');var name=docName(pk),wb=await writeBack(pk,name);if(wb==='cancel')return;
    busy('產生 Word…');var out=await buildDoc(pk),blob=out.blob,hid=newKey('ex');
    var rec={id:hid,sup:pk,name:name,time:new Date().toLocaleString('zh-TW',{hour12:false}),size:blob.size,pages:out.pages,has:false};
    try{await bPut(hid,{blob:blob,name:name});rec.has=true}catch(e){out.warn.push('瀏覽器空間不足，本機沒有留存這次的檔案')}
    MEM.lastExport={id:hid,blob:blob};HIST.unshift(rec);await pruneHist();saveNow();busyN=1;busy(false);
    if(out.warn.length)toast(out.warn.join('；'),'err');
    var msg={ok:'文件編號已寫回鋼支撐資料。',skip:'沒有填文件編號，沒有寫回。',fail:'文件編號沒有寫回（讀不到鋼支撐資料）。'}[wb]||'';
    var a=await modal('<p>✔ Word 已產生（'+out.pages+' 頁，'+fmtSize(blob.size)+'）。</p><p class="hint">'+esc(msg)+'</p><p class="hint">提醒：③ 自主檢查表請印出手寫實測值、結果、簽名，① ③ 蓋章後，把掃描檔換進 Word。</p>',
      [{t:'關閉',v:0},{t:'下載',v:1,cls:'pri'}]);
    if(a===1)downloadBlob(blob,name)}
  catch(e){toast('匯出失敗：'+(e.message||e),'err')}
  finally{exporting=false;busyN=1;busy(false);render()}}
/* Word 預覽（v0.11）：按了才從網站載入 lib/ 的兩個工具（docx-preview、JSZip），不寫回、不留紀錄 */
var LIBDIR='lib/';
function loadJs(src){return new Promise(function(ok,ng){var sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=function(){ng(new Error('載不到預覽工具（請確認有網路）'))};document.head.appendChild(sc)})}
async function preview(){if(exporting||!S.cur)return;var pk=S.cur;exporting=true;
  try{busy('準備預覽…');if(!window.JSZip)await loadJs(LIBDIR+'jszip.min.js');if(!window.docx)await loadJs(LIBDIR+'docx-preview.min.js');
    busy('產生預覽…');var out=await buildDoc(pk),w=document.createElement('div');w.id='pvw';
    w.style.cssText='position:fixed;inset:0;z-index:900;background:#d1d5db;overflow:auto;-webkit-overflow-scrolling:touch';
    w.innerHTML='<div style="position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:#0f4c55;color:#fff"><b style="font-size:16px">Word 預覽（'+out.pages+' 頁）</b><span style="font-size:12px;opacity:.85">樣子和 Word 可能有一點不同；這裡只是看看，沒有產生檔案</span><span style="flex:1"></span><button class="btn pri" id="pvGo">產生 Word</button><button class="btn" id="pvX">✕ 關閉</button></div><div id="pvBody"></div>';
    document.body.appendChild(w);var bd=$('#pvBody');
    await docx.renderAsync(out.blob,bd,null,{inWrapper:true,breakPages:true,ignoreLastRenderedPageBreak:true,experimental:true});
    var z=Math.min(1,(window.innerWidth-16)/840);if(z<1)bd.style.zoom=z;
    $('#pvX').onclick=function(){w.remove()};$('#pvGo').onclick=function(){w.remove();doExport()};
    if(out.warn.length)toast(out.warn.join('；'),'err')}
  catch(e){var x=$('#pvw');if(x)x.remove();toast('預覽失敗：'+(e.message||e),'err')}
  finally{exporting=false;busyN=1;busy(false)}}
async function pruneHist(){var n=0;for(var i=0;i<HIST.length;i++){if(HIST[i].has){n++;if(n>3){await bDel(HIST[i].id);HIST[i].has=false}}}HIST=HIST.slice(0,30)}
async function histBlob(id){if(MEM.lastExport&&MEM.lastExport.id===id)return MEM.lastExport.blob;var r=await bGet(id);return r&&r.blob}
async function nextRound(){if(!await ask('確定要開始下一次嗎？<br>這台裝置上的<b>照片、照片庫、所有支撐的進度</b>會清空（鋼支撐資料不受影響）。<br>這個動作無法復原。','開始下一次'))return;
  var del=[];S.lib.forEach(function(x){del.push(x.k,x.k+'_t')});
  var cur=validPk(QK)?QK:'';S={cur:cur,sups:{},lib:[],nb:1,lf:'all'};if(cur)S.sups[cur]=defSup();saveNow();busy('清除中…');for(var i=0;i<del.length;i++){dropUrl(del[i]);await bDel(del[i])}busyN=1;busy(false);render();toast('已清空，可以開始下一次')}
/* 範例管理 */
async function exAdd(){withAdm(async function(){var fs=await pickFiles('image/jpeg,image/png',true);if(!fs.length)return;var L=exList(),room=20-L.length;if(fs.length>room){toast('最多還能放 '+room+' 張','err');fs=fs.slice(0,room)}
  try{for(var i=0;i<fs.length;i++){busy('加入範例… '+(i+1)+'/'+fs.length);var im=await loadImg(fs[i]),r;try{r=await toJpeg(im.img,im.img.naturalWidth,im.img.naturalHeight,2000,0.85)}finally{URL.revokeObjectURL(im.url)}
    var id=newKey('ex');await bPut(id,{blob:r.blob,w:r.w,h:r.h});L.push({id:id,c:fs.length===1?'':(fs[i].name||'').replace(/\.[^.]+$/,'')})}
    exSet(L);toast('已新增範例')}catch(e){toast(e.message,'err')}finally{busyN=1;busy(false);render()}})}

/* ---------- 事件 ---------- */
var ACT={
  tab:function(el){TAB=+el.dataset.tab;render()},
  reload:function(){D=dbRead();render();toast('已重新讀取')},
  swSup:function(el){S.cur=el.dataset.id;saveNow();render();toast('切換到 '+supTxt(S.cur))},
  nextRound:nextRound,
  pkind:function(el){var p=cp();p.pk=el.dataset.v==='insp'?'insp':'self';p.item=0;var a=curArr(p).indexOf('');p.aslot=a<0?0:a;save();render()},
  isel:function(el){var p=cp();p.item=+el.dataset.i;var a=curArr(p).indexOf('');p.aslot=a<0?0:a;save();render()},
  inext:function(){var p=cp(),n=curIt(p).length;if(!n)return;p.item=(p.item+1)%n;var a=curArr(p).indexOf('');p.aslot=a<0?0:a;save();render()},
  slotSel:function(el,ev){if(ev.target.closest('.sbtn'))return;var p=cp(),k=+el.dataset.k,arr=curArr(p);if(arr[k]){libZoom(arr[k]);return}p.aslot=k;save();render()},
  slotClr:function(el){var p=cp(),k=+el.dataset.k;curArr(p)[k]='';p.aslot=k;save();render();toast('已清除（照片仍在照片庫）')},
  slotLib:function(el){libPickModal(+el.dataset.k)},
  slotPick:async function(el){var fs=await pickFiles('image/*',true);if(fs.length)addPhotosToSlot(fs,+el.dataset.k)},
  libAdd:async function(){var fs=await pickFiles('image/*',true);if(!fs.length)return;await addToLib(fs,false);render()},
  libF:function(el){S.lf=el.dataset.f;save();render()},
  place:async function(el){var p=cp();if(TAB!==2||!p||!curIt(p).length){libZoom(el.dataset.lk);return}if(await placeKey(el.dataset.lk,p.aslot))render()},
  mplace:async function(el){var k=el.dataset.lk;closeModal(0);if(await placeKey(k,MEM.libSlot))render()},
  mlibF:function(el){MEM.libF=el.dataset.f;var b=$('#mlib');if(b){b.innerHTML=libGrid(MEM.libF,'mplace');document.querySelectorAll('#modal .segs button').forEach(function(x){x.classList.toggle('on',x.dataset.f===MEM.libF)});after()}},
  libZoom:function(el){libZoom(el.dataset.lk)},
  libDel:async function(el){if(await ask('刪除這張照片？')){await delLib([el.dataset.lk]);render()}},
  libDelUnused:async function(){var st=photoStats();if(!st.unused.length)return;if(!await ask('刪除照片庫中 '+st.unused.length+' 張未使用的照片？<br>建議先按「未使用」看過一遍，確認都是多傳的。','全部刪除'))return;await delLib(st.unused.map(function(x){return x.k}));render();toast('已刪除 '+st.unused.length+' 張')},
  showMiss:function(){var st=photoStats();modal('<h3>還缺的照片</h3><ul class="mlist">'+st.miss.map(function(m){return'<li>'+esc(m.nm)+'：'+(m.k+1)+' '+ROLES[m.k]+'</li>'}).join('')+'</ul>',[{t:'關閉',v:0}])},
  cpCtl:function(){copyText(ctlRow(S.cur))},
  doExport:doExport,preview:preview,
  hDown:async function(el){var x=HIST.find(function(h){return h.id===el.dataset.id}),b=x&&await histBlob(x.id);if(b)downloadBlob(b,x.name);else toast('本機檔案已不存在','err')},
  admIn:function(){withAdm(function(){render()})},
  admOut:function(){MEM.adm='';render()},
  exAdd:exAdd,
  exZoom:function(el){exUrl(el.dataset.id).then(function(u){if(u)modal('<div class="exz"><img src="'+u+'"></div>',[{t:'關閉',v:0}],'wide')})},
  exCap:async function(el){var L=exList(),it=L.find(function(x){return x.id===el.dataset.id});if(!it)return;
    var c=await modal('<h3>範例說明</h3><input id="exC" value="'+esc(it.c)+'" style="width:100%;font-size:16px" maxlength="100">',[{t:'取消',v:0},{t:'儲存',v:function(m){return{c:$('#exC',m).value}},cls:'pri'}]);if(!c)return;it.c=c.c;exSet(L);render();toast('已儲存說明')},
  exMv:function(el){var L=exList(),i=L.findIndex(function(x){return x.id===el.dataset.id}),j=i+(+el.dataset.d);if(i<0||j<0||j>=L.length)return;var t=L[i];L[i]=L[j];L[j]=t;exSet(L);render();toast('已調整順序')},
  exDel:async function(el){if(!await ask('刪除這張範例？','刪除'))return;var id=el.dataset.id;exSet(exList().filter(function(x){return x.id!==id}));dropUrl(id);delete MEM.ex[id];await bDel(id);render();toast('已刪除範例')}
};
document.addEventListener('click',function(ev){var el=ev.target.closest('[data-act]');if(!el||el.disabled)return;if(el.closest('#modal')&&!/^(mplace|mlibF)$/.test(el.dataset.act))return;var f=ACT[el.dataset.act];if(f){ev.preventDefault();f(el,ev)}});
document.addEventListener('change',function(ev){var t=ev.target,k=t.dataset&&t.dataset.fld;if(!k||!cp())return;var pk=S.cur,p=cp(),v=String(t.value||'').trim();
  if(k==='apD')p.apD=v===lastDone(pk)?'':v;else if(k==='ckD')p.ckD=v===lastDone(pk)?'':v;else if(k==='apH')p.apH=v;else if(k==='no')p.no=v.slice(0,40);
  else if(k==='iD'){p.iD='';p.iD=v===iDate(pk)?'':v}else if(k==='iH')p.iH=v;else if(/^iv\./.test(k)){var ik=k.slice(3);if(['gl','v50','v100'].indexOf(ik)>=0)p.iv[ik]=v===String(IVdef(pk,ik))?'':v.slice(0,12)}
  p.t=Date.now();saveNow();render()});
document.addEventListener('dragstart',function(ev){var t=ev.target.closest&&ev.target.closest('[data-lk]');if(t&&ev.dataTransfer){ev.dataTransfer.setData('text/plain','lib:'+t.dataset.lk);ev.dataTransfer.effectAllowed='copy'}});
document.addEventListener('dragover',function(ev){var z=ev.target.closest&&ev.target.closest('[data-drop]');if(z){ev.preventDefault();z.classList.add('dragon')}});
document.addEventListener('dragleave',function(ev){var z=ev.target.closest&&ev.target.closest('[data-drop]');if(z)z.classList.remove('dragon')});
document.addEventListener('drop',async function(ev){var z=ev.target.closest&&ev.target.closest('[data-drop]');if(!z)return;ev.preventDefault();z.classList.remove('dragon');
  var fs=Array.prototype.slice.call((ev.dataTransfer&&ev.dataTransfer.files)||[]),txt=ev.dataTransfer?ev.dataTransfer.getData('text/plain'):'';
  if(z.dataset.drop==='slot'){var k=+z.dataset.k;if(fs.length)return addPhotosToSlot(fs,k);if(/^lib:/.test(txt)){if(await placeKey(txt.slice(4),k))render()}return}
  if(fs.length){await addToLib(fs,false);render()}});
/* 另一個分頁（鋼支撐網頁）改了資料：回到這頁時自動重新讀取 */
window.addEventListener('storage',function(e){if(e.key===DBK){D=dbRead();render()}});

/* ---------- 開始 ---------- */
function init(){loadState();if(validPk(QK)){if(!S.sups[QK])S.sups[QK]=defSup();S.cur=QK;saveNow()}
  D=dbRead();render();idb().catch(function(){toast('這個瀏覽器無法儲存照片（IndexedDB 被封鎖），照片無法保存','err')});
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}
window.__pdoc={S:function(){return S},D:function(){return D},form1:form1,form3:form3,descOf:descOf,docName:docName,ctlRow:ctlRow,insItems:insItems};
init();
