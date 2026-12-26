(function(){
'use strict';
/* ==========================================================================
   B基地 安全支撐－鋼支撐 施工紀錄（單機測試版）
   外觀與操作照「中間樁網頁.html」12/11 版（v3.0）。
   差別：點的是鋼支撐的「段」；點支撐名稱＝選整根。
   測試版：資料存在瀏覽器（localStorage）。網頁不存照片（照片在「送審資料」頁放；這裡只勾「監造查驗項目」）。
   組員、休假、代理、填寫人名單的格式與中間樁相同（crew／sub／vac／crewNames／nm）。
   更新紀錄：
   v0.14 · 2026/12/27 用詞：畫面上的「送審資料」改叫「申請資料」；網址和檔名不變，舊的歷程照樣看得到。
   v0.13 · 2026/12/18 送審資料照片頁「位置」照中間樁寫法：B基地-鋼支撐（圍苓段：B基地-圍苓）／(第一層 X1～X2 第1段)；說明欄高程數值（GL-1.50M±20mm）另起一行，不會被切開。
   v0.12 · 2026/12/18 送審資料 ③ 自主檢查表照施工計畫 表 6-8.5 改：加材料進場、斜撐構件；材料／高程／加壓三層都列出；千斤頂拿掉、三角托架和斜撐併入支撐系統外觀；缺失複查、備註、簽名列照計畫。填寫畫面不變。
   v0.11 · 2026/12/17 送審資料「4 匯出」加「👁 預覽 Word」：先在網頁上看 Word 的樣子（按了才從網站載入 lib/ 的預覽工具；不產生檔案、不留紀錄）。
   v0.10 · 2026/12/16 減量：施工圖底圖改存黑白（1-bit PNG）；產生網頁時拿掉程式說明文字（原始檔保留）。畫面與功能不變。
   v0.9 · 2026/12/16  施工順序點某一天＝圖上只亮那天排的段（其他變淡、紅色號碼＝清單順序、上方提示條可取消；手機自動捲到圖）。
   v0.8 · 2026/12/16  自主檢查加「自主檢查照片項目」勾選（圍苓每項前面、支撐在 ③ 最上面），預設不勾；送審資料的自主檢查照片只放有勾的項目。
   v0.7 · 2026/12/16  支撐圖和匯出圖加「施工構台」淡紫色斜線（照施工構台平面圖；只顯示，不能點；Word 位置圖不畫）。
   v0.6 · 2026/12/16  監造抽查加「等整層完成後抽查」選項（首頁提醒、預定查驗日期自己選）；送審申請單填依據、查驗說明改「B基地鋼支撐架設」、查驗地點加「-」。
   v0.5 · 2026/12/16  支撐圖、匯出圖加斜撐、角撐：斜撐跟著支撐靠牆那一段變色，角撐跟著旁邊的圍苓段變色（只顯示，不能點）。
   v0.4 · 2026/12/15  送審 Word 自主檢查照片「實際」欄：合格項目改寫實際狀況（例：已與中間樁固定），不再只寫「符合」。
   v0.3 · 2026/12/14  圍苓也有「產生這段的送審資料 ↗」：申請單、位置圖、自主檢查表（表 6-8.5）、自主檢查照片、查驗照片。
                      支撐的照片項目預設拿掉「圍苓安裝」「圍苓背填」（移到圍苓）。
   v0.2 · 2026/12/14  加「圍苓」：支撐圖四周粗框，每層 58 段（在支撐接到圍苓的位置切段），點名稱＝整邊。
                      圍苓有自己的填寫視窗：圍苓安裝、背填混凝土（140 kgf/cm²）開始／完成、自主檢查、監造查驗。
                      支撐視窗拿掉「圍苓安裝」時刻；支撐自主檢查拿掉圍苓安裝、圍苓背填（搬到圍苓）。
                      紀錄表、查驗、統計、匯出圖、回報表、搜尋都加圍苓；管理頁可改圍苓檢查項目（暫定）。
   v0.1 · 2026/12/12  加壓讀值提醒與勾選、施工前檢查（高程、材料進場、壓力錶校正）、預壓計讀數（注意／警戒／行動值）。
                      拿掉所有上傳照片功能。
                      自主檢查照中間樁：放在填寫視窗「③ 自主檢查（整根）」，只填現場能給的項目、自動判定；
                      不合格在首頁提醒並可複製文字貼到缺失改善追蹤表。拿掉自檢表視窗與缺失追蹤。
                      勾選時畫面不跳；匯出圖今日段加段號標籤、今日抽查改紅框。
                      照中間樁：「產生這根的送審資料 ↗」開送審資料頁（照片、Word 在那邊做）；拿掉直接出 Word。
                      管理頁：自主檢查照片項目、監造查驗項目（一行一項）；填寫視窗勾選監造查驗項目，查驗表列出勾了哪些項目。
   ========================================================================== */
var VER='v0.14 · 2026/12/27';

/* ---------- 支撐幾何（單位 cm；原點＝連續壁內側西北角，x 向東、y 向南）----------
   依施工圖 B2-1～B2-3 尺寸線：直向 17 根、橫向 9 根，三層位置相同。
   左下角缺角：x < 1330、y > 3445 是基地外。 */
var WX=10830,WY=6050,NX=1330,NY=3445;
var VX=[440,1040,1670,2350,3000,3590,4240,4890,5535,6190,6815,7440,8040,8560,9180,9630,10230];
var HY=[630,1300,1930,2230,2845,3510,4140,4790,5400];
var VN=['X1～X2','X2～X3 左','X2～X3 右','X3～X4','X4～X5','X5～X6 左','X5～X6 右','X6～X7','X7～X8','X8～X9','X9～X10','X10～X11 左','X10～X11 右','X11～X12','X12～X13 左','X12～X13 右','X13～X14'];
var HN=['Y7～Y8','Y6～Y7 上','Y6～Y7 下','Y5～Y6 上','Y5～Y6 下','Y3～Y4 上','Y3～Y4 下','Y2～Y3','Y1～Y2'];
var AXX=[50,910,1770,2630,3490,4350,4990,5630,6490,7350,8210,9070,9930,10790];
var AXY={8:370,7:1230,6:2090,5:2950,4:3440,3:4300,2:5160,1:6020};
var LAY=[null,
  {n:1,nm:'第一層',gl:'GL-1.50m',dwg:'B2-1',spec:'支撐 1-H350×350×12×19（單撐）・圍苓 H400・背填混凝土 140 kgf/cm²'},
  {n:2,nm:'第二層',gl:'GL-5.05m',dwg:'B2-2',spec:'支撐 2-H350×350×12×19（雙撐）・圍苓 2-H400・背填混凝土 140 kgf/cm²'},
  {n:3,nm:'第三層',gl:'GL-8.35m',dwg:'B2-3',spec:'支撐 2-H350×350×12×19（雙撐）・圍苓 2-H350・背填混凝土 140 kgf/cm²'}];
var SUPS=[],SEG={},SEGIDS=[];
(function(){
  var vEnd=function(x){return x<NX?NY:WY},hBeg=function(y){return y>NY?NX:0};
  VX.forEach(function(x,i){
    var y1=vEnd(x),pts=[0].concat(HY.filter(function(y){return y<y1&&x>=hBeg(y)})).concat([y1]),s={id:'V'+(i+1),dir:'v',no:i+1,name:VN[i],x:x,segs:[]};
    for(var k=1;k<pts.length;k++)s.segs.push({id:s.id+'-'+k,sup:s.id,k:k,x1:x,y1:pts[k-1],x2:x,y2:pts[k]});
    SUPS.push(s);
  });
  HY.forEach(function(y,j){
    var x0=hBeg(y),pts=[x0].concat(VX.filter(function(x){return x>x0&&y<vEnd(x)})).concat([WX]),s={id:'H'+(j+1),dir:'h',no:j+1,name:HN[j],y:y,segs:[]};
    for(var k=1;k<pts.length;k++)s.segs.push({id:s.id+'-'+k,sup:s.id,k:k,x1:pts[k-1],y1:y,x2:pts[k],y2:y});
    SUPS.push(s);
  });
  SUPS.forEach(function(s){s.segs.forEach(function(g){SEG[g.id]=g;SEGIDS.push(g.id)})});
})();
var NSEG=SEGIDS.length; /* 316 */
function SUP(id){for(var i=0;i<SUPS.length;i++)if(SUPS[i].id===id)return SUPS[i];return null}
function supOf(sid){return SUP(SEG[sid].sup)}

/* ---------- 圍苓（v0.2）：沿連續壁內側一圈，在每根支撐接到圍苓的位置切段；三層位置相同 ----------
   [代號, 名稱, 方向 h/v, 線的位置, 起點, 終點, 切點座標, 切點名稱, 名稱標籤位置, 第 1 段在哪] */
var WSIDES=[],WSEG={},WIDS=[];
(function(){
  var cut=function(a,b,L,N){var p=[a],n=['轉角'];L.forEach(function(v,i){if(v>a&&v<b){p.push(v);n.push(N[i])}});p.push(b);n.push(a===NX||b===NX?'缺角':'轉角');return{p:p,n:n}};
  [['W1','北側','h',0,0,WX,VX,VN,[WX/2,260],'西邊'],['W2','東側','v',WX,0,WY,HY,HN,[WX-330,3000],'北邊'],['W3','南側','h',WY,NX,WX,VX,VN,[6000,WY-260],'西邊'],
   ['W4','缺角東','v',NX,NY,WY,HY,HN,[NX+380,4700],'北邊'],['W5','缺角北','h',NY,0,NX,VX,VN,[650,NY-260],'西邊'],['W6','西側','v',0,0,NY,HY,HN,[340,1700],'北邊']].forEach(function(a){
    var c=cut(a[4],a[5],a[6],a[7]),s={id:a[0],name:a[1],o:a[2],lab:a[8],first:a[9],segs:[]};
    for(var k=1;k<c.p.length;k++){var g={id:a[0]+'-'+k,sup:a[0],k:k,pos:c.n[k-1]+' 到 '+c.n[k]+' 之間'};
      if(a[2]==='h'){g.x1=c.p[k-1];g.x2=c.p[k];g.y1=g.y2=a[3]}else{g.y1=c.p[k-1];g.y2=c.p[k];g.x1=g.x2=a[3]}
      s.segs.push(g);WSEG[g.id]=g;WIDS.push(g.id)}
    WSIDES.push(s)});
})();
var NW=WIDS.length; /* 58 */
/* 施工構台（只顯示，不能點）：照「施工構台平面圖」（B3-1）；橫條＝Y6～Y7下 支撐到 Y4 線（整個寬度）；直條＝X5～X6右 到 X8～X9 支撐之間，往南到牆，三層同位置 */
var KTP=[{nm:'施工構台',pts:[[0,1930],[WX,1930],[WX,3510],[6190,3510],[6190,WY],[4240,WY],[4240,3510],[NX,3510],[NX,NY],[0,NY]],lab:[2700,2720]}];
function WS(id){for(var i=0;i<WSIDES.length;i++)if(WSIDES[i].id===id)return WSIDES[i];return null}
function isW(k){return String(k).replace(/^L\d:/,'').charAt(0)==='W'}
/* ---------- 斜撐、角撐（只顯示，不能點）：斜撐跟著支撐靠牆那一段變色；角撐跟著旁邊的圍苓段變色 ----------
   每個元素：{k:跟著變色的段, a:[x1,y1,x2,y2]}（cm）。只在支撐圖、匯出圖顯示。 */
var BRACES=(function(){
  var out=[],O=72,C2=300;
  var ins=function(x,y){return x>0&&x<WX&&y>0&&y<WY&&!(x<NX&&y>NY)};
  var side=function(o,pos,v){for(var i=0;i<WSIDES.length;i++){var w=WSIDES[i],g0=w.segs[0],g1=w.segs[w.segs.length-1];
    if(w.o!==o)continue;if(o==='h'&&g0.y1===pos&&v>g0.x1&&v<g1.x2)return[g0.x1,g1.x2];if(o==='v'&&g0.x1===pos&&v>g0.y1&&v<g1.y2)return[g0.y1,g1.y2]}return null};
  var ends=[];
  SUPS.forEach(function(s){var a=s.segs[0],b=s.segs[s.segs.length-1];
    if(s.dir==='v'){ends.push({o:'h',w:a.y1,v:s.x,d:1,k:a.id});ends.push({o:'h',w:b.y2,v:s.x,d:-1,k:b.id})}
    else{ends.push({o:'v',w:a.x1,v:s.y,d:1,k:a.id});ends.push({o:'v',w:b.x2,v:s.y,d:-1,k:b.id})}});
  ends.forEach(function(e){var gap=1e9,sd=side(e.o,e.w,e.v);
    ends.forEach(function(f){if(f!==e&&f.o===e.o&&f.w===e.w)gap=Math.min(gap,Math.abs(f.v-e.v))});
    if(sd)gap=Math.min(gap,2*(e.v-sd[0]-80),2*(sd[1]-e.v-80));
    var E=Math.max(60,Math.min(200,gap/2-15)),Dd=E+30;
    [-1,1].forEach(function(t){out.push({k:e.k,a:e.o==='h'?[e.v+t*E,e.w+e.d*O,e.v,e.w+e.d*Dd]:[e.w+e.d*O,e.v+t*E,e.w+e.d*Dd,e.v]})})});
  WSIDES.forEach(function(w){if(w.o!=='h')return;var y=w.segs[0].y1;
    [[w.segs[0],w.segs[0].x1,1],[w.segs[w.segs.length-1],w.segs[w.segs.length-1].x2,-1]].forEach(function(c){var g=c[0],cx=c[1],sx=c[2],dy=ins(cx+sx*50,y+50)?1:-1;
      if(ins(cx-sx*50,y+dy*50))return; /* 凹角（例：B基地缺角內側）不加 */
      out.push({k:g.id,a:[cx+sx*O,y+dy*C2,cx+sx*C2,y+dy*O]})})});
  return out;
})();
function brStyle(p){var dn=p.s==='done'||p.s==='today'||p.s==='wip';return{bd:dn?'#1b2a3a':'#a87b4f',bg:p.bg}}

var D=null,UI={tab:'map',asOf:'',rec:'simple',filt:'all',swk:0,adm:'',role:'',zoom:1,layer:1};
var F=null;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
var WHO=ls('steel_who')||'';
try{UI.zoom=+(ls('steel_zoom')||1)||1;UI.layer=+(ls('steel_layer')||1)||1;UI.big=ls('steel_big')!=='0'}catch(e){}

/* ---------- 工具（同中間樁） ---------- */
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return(n<10?'0':'')+n}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
var TS=[['e0','開始','支撐架設',['e0','e1']],['e1','完成']],TK=['e0','e1'];
/* 圍苓的時刻：圍苓安裝、背填混凝土（v0.2 從支撐視窗搬過來） */
var WTS=[['w0','開始','圍苓安裝',['w0','w1']],['w1','完成'],['b0','開始','背填混凝土（140 kgf/cm²）',['b0','b1']],['b1','完成']],WTK=['w0','w1','b0','b1'],TALL=WTK.concat(TK);
function tsOf(o){return o&&o.w?WTS:TS}function tkOf(o){return o&&o.w?WTK:TK}
function nowHM(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
function mins(v){return/^\d{2}:\d{2}$/.test(v||'')?+v.slice(0,2)*60+ +v.slice(3,5):null}
function span(a,b){var x=mins(a),y=mins(b);return x===null||y===null?null:(y-x+1440)%1440}
function hmz(n){return n===null?'':(n>=60?Math.floor(n/60)+' 小時 '+(n%60)+' 分':n+' 分')}
function tot(o,p){var v=span(o[p[0]],o[p[1]]);return v===null?'':'共 '+hmz(v)}
function nowTs(){var d=new Date();return today()+' '+pad(d.getHours())+':'+pad(d.getMinutes())}
function addD(s,n){var d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function wd(s){return'日一二三四五六'[new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)).getDay()]}
function mon(s){var w=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)).getDay();return addD(s,w===0?-6:1-w)}
function md(s){return s?s.slice(5,7)+'/'+s.slice(8,10):''}
function roc(s){return s?(+s.slice(0,4)-1911)+'/'+md(s):''}
function num(v){v=String(v==null?'':v).trim();if(v==='')return null;var x=+v;return isFinite(x)?x:null}
function MOB(){return!!(window.matchMedia&&matchMedia('(max-width:760px)').matches)}
function toast(t,ms){var e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},ms||2600)}
function clone(o){return JSON.parse(JSON.stringify(o))}

/* ---------- 名稱、層、資料鍵 ---------- */
function LY(n){return LAY[n||UI.layer]}
function PRE(n){var p=D&&D.s&&D.s.pre;return(p&&p[n||UI.layer])||[0,60,75,50][n||UI.layer]}
function K(sid,n){return'L'+(n||UI.layer)+':'+sid}          /* 一段的資料鍵，例：L1:V3-2 */
function KS(supId,n){return'L'+(n||UI.layer)+':'+supId}     /* 一根支撐的資料鍵（加壓用），例：L1:V3 */
function kL(k){return+k.slice(1,2)}
function kS(k){return k.slice(3)}
function segName(sid){var g=WSEG[sid];if(g)return WS(g.sup).name+'圍苓 第'+g.k+'段';g=SEG[sid];return supOf(sid).name+' 第'+g.k+'段'}
function fullName(k){return LY(kL(k)).nm+' '+segName(kS(k))}
function dirName(s){return s.dir==='v'?'直向':'橫向'}
function curKeys(){return SEGIDS.map(function(s){return K(s)})}
function allKeys(){var a=[];[1,2,3].forEach(function(n){SEGIDS.forEach(function(s){a.push(K(s,n))})});return a}
function wKeys(n){var a=[];(n?[n]:[1,2,3]).forEach(function(l){WIDS.forEach(function(s){a.push(K(s,l))})});return a}
function allAll(){return allKeys().concat(wKeys())}

/* ==========================================================================
   測試版後端（模擬中間樁的 Apps Script：read／save／plan／crew／ovr…）
   正式版接 Google 試算表時，換掉這一段即可，畫面程式不用改。
   ========================================================================== */
var DBK='steel_db_v1';
function dbEmpty(){return{r:{},pl:{},crew:{},sub:{},vac:{},crewNames:[],nm:[],ovr:{},pr:{},plo:{},s:{pre:{1:60,2:75,3:50}},ck:{},pc:{gl:{},mat:[],cal:{},pg:[]},gr:{},dn:{},h:[]}}
function dbGet(){try{var x=JSON.parse(ls(DBK)||'null');if(x&&x.r){var e=dbEmpty();['ck','pc','gr','dn'].forEach(function(k){if(x[k]==null)x[k]=e[k]});['gl','mat','cal','pg'].forEach(function(k){if(x.pc[k]==null)x.pc[k]=e.pc[k]});return x}}catch(e){}return dbEmpty()}
function dbPut(x){try{localStorage.setItem(DBK,JSON.stringify(x));return true}catch(e){return false}}
var ROLE={'1234':'B組組長','5678':'管理'};
function api(p){
  var S=dbGet(),who=(p.who||'').slice(0,20),role=ROLE[p.key]||'',out={};
  var log=function(k,act,txt){S.h.unshift([nowTs(),who+(role?'（'+role+'）':''),k?fullName(k):'',act,txt||''])};
  var need=function(q){if(!role)throw new Error('需要管理密碼');if(q&&role!=='管理')throw new Error('需要品管後台密碼')};
  var addNm=function(n){if(n&&S.nm.indexOf(n)<0)S.nm.push(n)};
  switch(p.a){
    case'read':break;
    case'verify':if(!role)throw new Error('密碼不正確');out.role=role;break;
    case'save':(p.ks||[p.k]).forEach(function(k){
      var o=S.r[k]||{},d=p.d,n={};Object.keys(o).forEach(function(x){n[x]=o[x]});
      ['date','st','ins','note','ph','sp','wk'].concat(TALL).forEach(function(x){if(d[x]!==undefined)n[x]=d[x]});
      if(d.wk&&!role){var ow=o.wk||{};if(Object.keys(ow).some(function(x){return ow[x]&&ow[x]!==d.wk[x]}))throw new Error('自主檢查已填過，修改需要管理密碼')}
      if(o.st==='done'&&!role&&TALL.some(function(x){return o[x]&&String(n[x]||'')!==String(o[x])}))throw new Error('這一段已完成，修改已填的施工時刻需要管理密碼');
      if(o.st==='done'&&(n.date!==o.date||n.st!==o.st)&&!role)throw new Error('這一段已完成，修改施工日期或狀態需要管理密碼');
      n.who=who;n.ts=nowTs();if(n.st!=='done')n.ins='';
      S.r[k]=n;addNm(who);
      log(k,n.st==='done'?'完成':'施工中',(n.date||'')+(n.st==='done'?'・監造'+insN(n):'')+((n.w0||n.w1)?'・圍苓 '+(n.w0||'—')+'～'+(n.w1||'—'):'')+((n.b0||n.b1)?'・背填 '+(n.b0||'—')+'～'+(n.b1||'—'):'')+((n.e0||n.e1)?'・架設 '+(n.e0||'—')+'～'+(n.e1||'—'):'')+(d.note?'・備註：'+d.note:''));
    });break;
    case'pr':var o=S.pr[p.k]||{},d=p.d;
      ['d50','t50','v50','d100','t100','v100'].forEach(function(x){if(o[x]&&String(d[x]||'')!==String(o[x])&&!role)throw new Error('加壓紀錄已填過，修改需要管理密碼')});
      S.pr[p.k]={d50:d.d50||'',t50:d.t50||'',v50:d.v50||'',d100:d.d100||'',t100:d.t100||'',v100:d.v100||'',c1:d.c1||'',c2:d.c2||'',c3:d.c3||'',who:who,ts:nowTs()};addNm(who);
      log('','加壓',LY(kL(p.k)).nm+' '+SUP(kS(p.k)).name+'：50% '+(d.v50||'—')+'T（'+(d.d50||'')+(d.t50?' '+d.t50:'')+'）、100% '+(d.v100||'—')+'T（'+(d.d100||'')+(d.t100?' '+d.t100:'')+'）');break;
    case'plan':S.plo=S.plo||{};p.ks.forEach(function(k,i){if(p.dt){S.pl[k]=p.dt;S.plo[k]=i}else{delete S.pl[k];delete S.plo[k]}});log('',p.dt?'預排':'取消預排',p.ks.map(fullName).join('、')+(p.dt?' → '+p.dt:''));break;
    case'crew':need();S.crew[p.dt]=p.m;S.sub[p.dt]=p.sub||{};p.m.forEach(function(n){if(S.crewNames.indexOf(n)<0)S.crewNames.push(n)});log('','組員',p.dt+'：'+p.m.join('、'));break;
    case'ovr':need();if(p.m)S.ovr[p.k]=p.m;else delete S.ovr[p.k];log(p.k,'負責人',p.m?p.m.join('、'):'還原自動');break;
    case'ip':need(1);var ch=[],sk=[];p.ks.forEach(function(k){var r=S.r[k]=S.r[k]||{};if(p.on&&r.st==='done'&&r.ins==='y'){sk.push(k);return}if(p.on)r.ip='1';else delete r.ip;ch.push(k)});out.r={ch:ch,sk:sk};if(ch.length)log('',p.on?'預定抽查':'取消預定抽查',ch.map(fullName).join('、'));break;
    case'clear1':need(1);var o1=S.r[p.k]||{},keep={};if(o1.ip)keep.ip=o1.ip;log(p.k,'清除單一段','原內容：'+JSON.stringify(o1)+(p.why?'・原因：'+p.why:''));if(keep.ip)S.r[p.k]=keep;else delete S.r[p.k];break;
    case'bglog':need(1);log('',p.reset?'還原底圖':'替換底圖',LY(p.n).nm);break;
    case'cfg':need(1);Object.keys(p.s).forEach(function(x){S.s[x]=p.s[x]});log('','設定',JSON.stringify(p.s));break;
    case'hist':var q=(p.q||'').trim(),H=S.h.filter(function(x){var dd=String(x[0]).slice(0,10);return(!q||x.join(' ').indexOf(q)>=0)&&(!p.from||dd>=p.from)&&(!p.to||dd<=p.to)});out.h=H.slice(p.skip||0,(p.skip||0)+(p.n||100));out.more=H.length>(p.skip||0)+(p.n||100);out.total=H.length;break;
    case'clear':need(1);var h=S.h;S=dbEmpty();S.h=h;log('','清除全部資料','');break;
    case'demo':S=demoData();break;
    case'ck':var oc=S.ck[p.k]||{},dc=p.d,oi=oc.it||{},ln=kL(p.k),sp1=SUP(kS(p.k));
      if(oc.gl&&String(dc.gl||'')!==String(oc.gl)&&!role)throw new Error('自主檢查已填過，修改需要管理密碼');
      CKI.forEach(function(c){if(oi[c[0]]&&(dc.it||{})[c[0]]!==oi[c[0]]&&!role)throw new Error('自主檢查已填過，修改需要管理密碼')});
      S.ck[p.k]={gl:dc.gl||'',it:dc.it||{},who:who,ts:nowTs()};addNm(who);
      var cj=ckJudge(S.ck[p.k],S.pr[p.k]||{},ln,S.s.gltol||GLTOL,S.s.pre&&S.s.pre[ln]);
      log('','自主檢查',LY(ln).nm+' '+(sp1?sp1.name:'')+'：'+(cj.ng.length?'不合格（'+cj.ng.join('、')+'）':'目前合格')+(dc.gl?'・高程 GL'+dc.gl+'M':''));break;
    case'pcgl':need(1);S.pc.gl=p.gl;log('','施工前・高程',[1,2,3].map(function(n){return LY(n).nm+' '+(p.gl[n]||'—')}).join('、'));break;
    case'mat':need(1);if(p.del!=null){var m0=S.pc.mat[p.del];if(!m0)throw new Error('找不到這一批');S.pc.mat.splice(p.del,1);log('','刪除材料進場',JSON.stringify(m0))}
      else{S.pc.mat.push(p.m);log('','材料進場',p.m.d+' '+p.m.name+'・尺寸'+(p.m.sz==='x'?'╳':'○')+'・外觀'+(p.m.ap==='x'?'╳':'○'))}break;
    case'cal':need(1);S.pc.cal={d:p.d};log('','壓力錶校正',p.d);break;
    case'pgcfg':need(1);S.pc.pg=p.pg;log('','預壓計位置',p.pg.map(function(g,i){return'P'+(i+1)+(g.n?' '+LY(g.n).nm+' '+SUP(g.sup).name:' —')}).join('、'));break;
    case'gr':S.gr[p.dt]=p.v;addNm(who);var PG=S.pc.pg||[],gw=[];Object.keys(p.v).forEach(function(no){var g=PG[+no.slice(1)-1];if(g&&g.n){var j=grJudge(g.n,p.v[no]);if(j[2])gw.push(no+' '+p.v[no]+'T（'+j[1]+'）')}});out.r={warn:gw};
      log('','預壓計讀數',p.dt+'：'+Object.keys(p.v).map(function(no){return no+' '+p.v[no]+'T'}).join('、')+(gw.length?'・超過：'+gw.join('、'):''));break;
    default:throw new Error('不明的動作 '+p.a);
  }
  if(p.a!=='read'&&p.a!=='verify'&&p.a!=='hist'&&!dbPut(S))throw new Error('瀏覽器儲存空間已滿，存不下');
  var st=clone(S);delete st.h;out.ok=true;out.st=st;return out;
}
function call(p){
  p.who=p.who||WHO;
  return new Promise(function(ok,no){setTimeout(function(){try{ok(api(p))}catch(e){no(e)}},40)});
}

/* ---------- 示範資料（只在測試版） ---------- */
function demoData(){
  var S=dbEmpty(),t=today(),names=['王小明','陳大華','林志偉','張美玲','李建國','黃俊傑'],rnd=Math.random;
  var ri=function(a,b){return a+Math.floor(rnd()*(b-a+1))},pick=function(L){return L[Math.floor(rnd()*L.length)]};
  var hm=function(m){m=Math.max(0,Math.min(1439,Math.round(m)));return pad(Math.floor(m/60))+':'+pad(m%60)};
  var nm6=names.slice().sort(function(){return rnd()-.5});
  var days=[];for(var i=-24;i<=12;i++){var d=addD(t,i);if(wd(d)!=='日')days.push(d)}
  var off=ri(0,5);days.forEach(function(d,i){S.crew[d]=[nm6[(i+off)%6],nm6[(i+off+2)%6],nm6[(i+off+4)%6]]});
  names.forEach(function(n){S.vac[n]=[addD(t,ri(-12,-1)),addD(t,ri(1,10))]});
  days.forEach(function(d){var sb={};(S.crew[d]||[]).forEach(function(n){if(S.vac[n].indexOf(d)>=0){var alt=names.filter(function(x){return(S.crew[d].indexOf(x)<0)&&S.vac[x].indexOf(d)<0});if(alt.length&&rnd()<.85)sb[n]=pick(alt)}});S.sub[d]=sb});
  S.crewNames=names.slice();S.nm=names.slice();
  var NOTE=['千斤頂更換','圍苓背填補強','下雨暫停 1 小時','螺栓補鎖','接合板孔位修正','與中間樁焊接補強'];
  /* 施工時刻：支撐架設 09:00～11:00 開始做 60～150 分（圍苓的時刻在圍苓段） */
  var times=function(r,part){var e0=ri(540,660),e1=e0+ri(60,150);r.e0=hm(e0);if(part===1)return;r.e1=hm(e1)};
  /* 第一層：由北往南、由西往東施工 */
  var mid=function(id){var g=SEG[id];return[(g.x1+g.x2)/2,(g.y1+g.y2)/2]};
  var order=SEGIDS.slice().sort(function(a,b){var p=mid(a),q=mid(b);return Math.round(p[0]/100)-Math.round(q[0]/100)||p[1]-q[1]});
  var past=days.filter(function(d){return d<t}).slice(-ri(9,14)),idx=0;
  var done1=function(k,d,who){var r={date:d,st:'done',who:who,ins:rnd()<.25?'y':'n',ts:d+' '+hm(ri(960,1080))};times(r);if(rnd()<.07)r.note=pick(NOTE);if(rnd()<.06)r.ip='1';S.r[k]=r};
  past.forEach(function(d){var n=ri(10,16);for(var j=0;j<n&&idx<order.length;j++,idx++)done1('L1:'+order[idx],d,S.crew[d][j%3])});
  var nt=ri(5,10);for(var j=0;j<nt&&idx<order.length;j++,idx++)done1('L1:'+order[idx],t,S.crew[t]?pick(S.crew[t]):names[0]);
  var nw=ri(2,4);for(j=0;j<nw&&idx<order.length;j++,idx++){var rw={date:t,st:'wip',who:pick(names),ts:t+' '+hm(ri(780,960))};times(rw,ri(1,3));S.r['L1:'+order[idx]]=rw}
  days.filter(function(d){return d>t}).slice(0,5).forEach(function(d){var n=ri(10,15);for(var j=0;j<n&&idx<order.length;j++,idx++){S.pl['L1:'+order[idx]]=d;if(rnd()<.08)S.r['L1:'+order[idx]]={ip:'1'}}});
  /* 監造查驗項目：有抽查的段隨機勾 1～3 項；少數故意沒勾（查驗表會顯示紅字「還沒勾」） */
  Object.keys(S.r).forEach(function(k){var r=S.r[k];if(r.st==='done'&&!isW(k)&&rnd()<.9)r.sp=PHS().join('、')});
  Object.keys(S.r).forEach(function(k){var r=S.r[k];if(r.st==='done'&&r.ins==='y'&&rnd()<.85){var L=PHDEF.slice().sort(function(){return rnd()-.5}).slice(0,ri(1,3));r.ph=PHDEF.filter(function(x){return L.indexOf(x)>=0}).join('、')}});
  /* 圍苓（第一層）：比支撐先做；大部分已完成，今天完成 2 段、施工中 2 段；偶爾自主檢查打 ╳ */
  var wo=WIDS.slice(),wi=0,wt=function(r,all){var w0=ri(450,540),w1=w0+ri(40,120),b0=w1+ri(10,30);r.w0=hm(w0);r.w1=hm(w1);if(all){r.b0=hm(b0);r.b1=hm(b0+ri(30,90))}};
  var wdone=function(d,who){var r={date:d,st:'done',who:who,ins:rnd()<.3?'y':'n',ts:d+' '+hm(ri(960,1080)),wk:{}};wt(r,1);WCKDEF.forEach(function(c){r.wk[c]=rnd()<.05?'x':'o'});if(r.ins==='y')r.ph=WPHDEF.slice(0,ri(1,3)).join('、');if(rnd()<.9)r.sp=WCKDEF.map(function(c){return c.split('：')[0]}).join('、');if(rnd()<.06)r.note='圍苓背填補強';S.r['L1:'+wo[wi++]]=r};
  past.forEach(function(d){for(var j=ri(3,5);j>0&&wi<wo.length-8;j--)wdone(d,S.crew[d][j%3])});
  for(j=0;j<2;j++)wdone(t,S.crew[t]?pick(S.crew[t]):names[0]);
  for(j=0;j<2&&wi<wo.length;j++){var rw2={date:t,st:'wip',who:pick(names),ts:t+' '+hm(ri(780,960))};wt(rw2,0);S.r['L1:'+wo[wi++]]=rw2}
  /* 加壓：整根都完成的支撐記 50%；較早完成的再記 100%；讀值在目標附近，偶爾不足 */
  var rd=function(tg){var v=tg+(rnd()<.12?-ri(2,5):rnd()*1.5-.5);return String(Math.round(v*2)/2)};
  SUPS.forEach(function(s){var ds=s.segs.map(function(g){var r=S.r['L1:'+g.id];return r&&r.st==='done'?r.date:null});if(ds.some(function(x){return!x}))return;var last=ds.sort().pop();if(last>=t)return;var P=60,d50=addD(last,ri(0,1)),has100=last<addD(t,-3)&&rnd()<.9;
    S.pr['L1:'+s.id]={d50:d50,t50:hm(ri(540,900)),v50:rd(P/2),d100:has100?addD(d50,ri(1,2)):'',t100:has100?hm(ri(540,960)):'',v100:has100?rd(P):'',c1:rnd()<.9?'1':'',c2:rnd()<.9?'1':'',c3:rnd()<.85?'1':'',who:pick(names),ts:d50+' '+hm(ri(900,1080))}});
  /* 自主檢查：加壓到 100% 的支撐都填；高程在設計值附近，偶爾超過 ±20mm；偶爾一項打 ╳ */
  SUPS.forEach(function(s){var p=S.pr['L1:'+s.id];if(!p||!p.v100)return;var it={};CKI.forEach(function(c){it[c[0]]=c[3]&&rnd()<.5?'/':'o'});if(rnd()<.12)it[pick(CKI)[0]]='x';
    var mm=rnd()<.1?ri(21,30)*(rnd()<.5?-1:1):ri(-15,15);S.ck['L1:'+s.id]={gl:(GLV[1]+mm/1000).toFixed(3),it:it,who:pick(names),ts:p.d100+' '+hm(ri(960,1080))}});
  S.pc={gl:{1:(GLV[1]+ri(-10,10)/1000).toFixed(3)},mat:[{d:addD(t,-30),name:'H-350 支撐 120 支',sz:'o',ap:'o'},{d:addD(t,-26),name:'H-400 圍苓 40 支',sz:'o',ap:'o'}],cal:{d:addD(t,-ri(300,350))},pg:[]};
  for(var gi=0;gi<12;gi++){var gs=SUPS[(gi*7)%SUPS.length];S.pc.pg.push({n:gi<4?1:gi<8?2:3,sup:gs.id})}
  S.gr[addD(t,-1)]={P1:String(ri(55,62)),P2:String(ri(60,68)),P3:String(ri(66,76)),P4:String(ri(52,60))};S.gr[t]={P1:String(ri(55,62)),P2:String(ri(60,68)),P3:String(ri(66,76)),P4:String(ri(52,60))};
  S.h=[[nowTs(),'系統','','產生示範資料','第一層：已完成 '+Object.keys(S.r).filter(function(k){return S.r[k].st==='done'&&!isW(k)}).length+' 段、圍苓 '+Object.keys(S.r).filter(function(k){return S.r[k].st==='done'&&isW(k)}).length+' 段（每次隨機）']];
  return S;
}


/* ---------- 狀態（照中間樁的判斷方式） ---------- */
function R(k){return(D&&D.r[k])||{}}
function stAt(k,d){
  var r=R(k),t=today();
  if(r.st==='done'&&r.date&&r.date<=d)return r.date===d?'today':'done';
  if(r.st==='wip'&&d>=t)return'wip';
  var p=D.pl[k];if(p&&p>=d&&r.st!=='done')return'plan';
  return'none';
}
function inspAt(k,d){var r=R(k),s=stAt(k,d);if(r.ins==='y'&&(s==='done'||s==='today'))return'done';if(r.ip==='1'&&r.ins!=='y')return'plan';return''}
function doneList(d,n){return SEGIDS.map(function(s){return K(s,n)}).filter(function(k){var s=stAt(k,d);return s==='done'||s==='today'})}
function segStyle(k,d){
  var s=stAt(k,d),ins=inspAt(k,d),bg='#ffffff',bd='#a87b4f',bw=2,dash='';
  if(s==='plan'&&D.pl[k]&&D.pl[k]<=addD(mon(today()),6)){bd='#0f7c86';bw=1.6;dash='70 45'}
  if(s==='wip'){bg='#cfe2ff';bd='#2563eb';bw=2}
  if(s==='done'){bg='#0f7c86';bd='#ffffff';bw=1.2}
  if(s==='today'){bg='#d92d20';bd='#ffffff';bw=1.2}
  if((s==='done'||s==='today')&&ins==='done'){bg='#e3a21a';bd='#1b2a3a';bw=1.6}
  if(ins==='plan'&&s!=='today'){bd='#8b3fc6';bw=2.4;dash=''}
  return{s:s,ins:ins,bg:bg,bd:bd,bw:bw,dash:dash};
}
function stTxt(s){return{none:'未施工',plan:'預排',wip:'施工中',done:'已完成',today:'今日完成'}[s]}

/* ---------- 排班（與中間樁相同的資料與規則） ---------- */
function CREW(){return(D&&D.crew)||{}}
function VAC(){return(D&&D.vac)||{}}
function SUB(){return(D&&D.sub)||{}}
function OVR(){return(D&&D.ovr)||{}}
function offOn(n,d){return(VAC()[n]||[]).indexOf(d)>=0}
function effCrew(d){var sb=SUB()[d]||{};return(CREW()[d]||[]).map(function(n){return offOn(n,d)&&sb[n]?sb[n]:n})}
function respDay(k){var r=R(k);return(r.st==='done'||r.st==='wip')&&r.date?r.date:(D.pl[k]||'')}
function resp(k){var ov=OVR()[k];if(ov)return ov.slice();var d=respDay(k);return d?effCrew(d):[]}
function crewNames(){var s={};(D.crewNames||[]).forEach(function(n){s[n]=1});(UI.xn||[]).forEach(function(n){s[n]=1});Object.keys(CREW()).forEach(function(d){(CREW()[d]||[]).forEach(function(n){if(n)s[n]=1})});return Object.keys(s)}
function crewTxt(d){var m=CREW()[d]||[],sb=SUB()[d]||{};return m.length?m.map(function(n){return offOn(n,d)?(sb[n]?E(n)+'（休）→代 '+E(sb[n]):'<span style="color:#b42318;font-weight:700">'+E(n)+'（休假）</span>'):E(n)}).join('、'):'<span class="mu">尚未排組員</span>'}
function curOwn(){if(UI.own)return UI.own;if(UI.mine===true&&WHO&&crewNames().indexOf(WHO)>=0)return WHO;return''}
/* 某一天的段：已完成的照實際施工日；還沒完成的照預排日（保持排入順序） */
function dayList(d,n){
  var ks=n===0?allKeys():SEGIDS.map(function(s){return K(s,n)});
  var a=ks.filter(function(k){var r=R(k);return r.st==='done'||r.st==='wip'?r.date===d:D.pl[k]===d});
  var po=D.plo||{};return a.sort(function(x,y){return(po[x]||0)-(po[y]||0)});
}

/* ---------- 後端呼叫、密碼 ---------- */
function load(){return call({a:'read'}).then(function(r){D=r.st;if(!UI.asOf)UI.asOf=today();render()}).catch(function(e){document.getElementById('app').innerHTML='<div class="load">讀取失敗：'+E(e.message)+'</div>'})}
function busy(on){var b=document.getElementById('busy');if(on&&!b){b=document.createElement('div');b.id='busy';b.className='toast';b.textContent='儲存中…';document.body.appendChild(b)}if(!on&&b)b.remove()}
function send(p,msg){busy(true);return call(p).then(function(r){busy(false);D=r.st;render();if(msg)toast(msg);return r}).catch(function(e){busy(false);throw e})}
function needWho(then){
  if(WHO){then();return}
  dlg('<h2 style="margin:0 0 10px;font-size:18px">請輸入你的名字</h2><div class="note">會記在「歷程」，這台手機之後不用再輸入。</div><input id="whoIn" class="in" style="margin:10px 0" list="nml"><datalist id="nml">'+(D.nm||[]).map(function(n){return'<option value="'+E(n)+'">'}).join('')+'</datalist><div class="bar" style="justify-content:flex-end"><button class="btn" data-a="x">取消</button><button class="btn p" id="whoOk">確定</button></div>');
  document.getElementById('whoOk').onclick=function(){var v=document.getElementById('whoIn').value.trim().slice(0,20);if(!v){toast('請輸入名字');return}WHO=v;ls('steel_who',v);closeDlg();render();then()};
}
/* 兩種管理密碼（同中間樁）：組長密碼可排組員、施工安排、改負責人、改已完成資料；管理頁只限品管後台（q） */
function withAdm(fn,q){
  if(UI.adm&&(!q||UI.role==='管理')){fn(UI.adm);return}
  var keep=F;
  dlg('<h2 style="margin:0 0 6px;font-size:18px">'+(q?'需要品管後台密碼':'需要管理密碼')+'</h2><div class="note" style="margin-bottom:8px">'+(q?'這個功能只限品管後台，組長密碼不能用。':'組長密碼或品管後台密碼都可以。')+'<br><b>測試版</b>：組長 1234、品管 5678</div><input id="pw" type="password" class="in" autocomplete="off"><div class="bar" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="x">取消</button><button class="btn p" id="pwOk">確定</button></div>');
  var go=function(){var k=document.getElementById('pw').value;call({a:'verify',key:k}).then(function(r){if(q&&r.role!=='管理'){toast('這是'+r.role+'密碼；這個功能需要品管後台密碼',4000);return}UI.adm=k;UI.role=r.role;closeDlg();F=keep;fn(k)}).catch(function(e){toast(e.message)})};
  document.getElementById('pwOk').onclick=go;document.getElementById('pw').onkeydown=function(e){if(e.key==='Enter')go()};
  setTimeout(function(){var p=document.getElementById('pw');if(p)p.focus()},30);
}
function withQ(fn){withAdm(fn,1)}

/* ---------- 對話框 ---------- */
function dlg(html,cls){document.getElementById('dlg').innerHTML='<div class="mask" data-a="mask"><div class="dlg '+(cls||'')+'" role="dialog">'+html+'</div></div>'}
function closeDlg(){document.getElementById('dlg').innerHTML='';F=null;UI.supDlg=null}

/* ---------- 版面 ---------- */
var TABS=[['map','支撐圖'],['rec','紀錄表'],['insp','查驗'],['stat','統計'],['adm','管理']];
function hStats(dn,t){
  return'<div><div class="sub">已完成（'+LY().nm+'）</div><b>'+dn.length+'</b> <span class="sub">/ '+NSEG+' 段</span></div><div><div class="sub">今日完成</div><b style="color:#d92d20">'+dn.filter(function(k){return R(k).date===t}).length+'</b></div><div><div class="sub">監造已抽查</div><b>'+curKeys().filter(function(k){var r=R(k);return r.st==='done'&&r.ins==='y'}).length+'</b></div>';
}
function zoomBox(){return'<span style="display:inline-flex;border:1px solid #d9c4a3;border-radius:999px"><button class="hb" style="border:0" data-a="zo" aria-label="字體縮小">A−</button><b style="align-self:center;font-size:13px;min-width:44px;text-align:center">'+Math.round(UI.zoom*100)+'%</b><button class="hb" style="border:0" data-a="zi" aria-label="字體放大">A＋</button></span>'}
function render(){
  if(!D)return;
  document.body.style.zoom=UI.zoom;
  var t=today(),dn=doneList(t);
  var h='<div class="test">單機測試版：資料只存在這台電腦的瀏覽器，不會上傳　<button class="btn" style="min-height:30px;padding:0 10px" data-a="demo">產生示範資料</button> <button class="btn d" style="min-height:30px;padding:0 10px" data-a="wipe">清除測試資料</button></div>'+
  '<header class="full"><div><div class="sub">臺南市東區社會住宅新建統包工程「平實安居（二期）」</div><div style="display:flex;align-items:center;gap:8px"><span style="background:#e3f3f4;color:#0b5f66;border-radius:6px;padding:2px 8px;font-size:13px;font-weight:700">B基地</span><span style="font-size:20px;font-weight:700;color:#0b5f66">B基地 施工紀錄</span></div></div>'+
  
  '<div class="st" style="display:flex;gap:20px;flex-wrap:wrap">'+hStats(dn,t)+'</div>'+
  '<div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+zoomBox()+'<button class="hb g" data-a="seg2">複製鋼支撐段落</button>'+totBtn()+'<button class="hb" data-a="who">填寫人：'+E(WHO||'（未設定）')+'</button></div></header>'+
  (MOB()?mHead(dn):'')+
  '<nav>'+TABS.map(function(x){return'<button class="tab'+(UI.tab===x[0]?' on':'')+'" data-a="tab" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</nav><main>'+
  ({map:vMap,rec:vRec,insp:vInsp,stat:vStat,adm:vAdm}[UI.tab])()+'</main>'+
  (MOB()?mNav()+mSheet():'');
  document.body.classList.toggle('m',MOB());document.body.classList.toggle('big',MOB()&&!!UI.big&&UI.tab==='map');
  document.getElementById('app').innerHTML=h;
  var pv=document.getElementById('paVer');if(pv&&pv.textContent!==VER)pv.textContent=VER;
}

/* ---------- 手機版：上方、下方、段的小卡片 ---------- */
function mHead(dn){
  var t=today();
  var tools=UI.tools?'<div class="tools"><div class="row st" style="gap:18px">'+hStats(dn,t)+'</div><div class="row">'+zoomBox()+'<button class="hb" data-a="who">填寫人：'+E(WHO||'（未設定）')+'</button></div><div class="row"><button class="hb g" data-a="seg2">複製鋼支撐段落</button>'+totBtn()+'<button class="btn p" data-a="exp">匯出進度圖</button></div></div>':'';
  return'<div class="mh"><div class="mt"><span class="bd">B基地</span><span class="tt">鋼支撐 施工紀錄</span><button class="tl'+(UI.tools?' on':'')+'" data-a="mTools">'+(UI.tools?'收起 ▴':'工具 ⋯')+'</button></div>'+tools+
    (UI.tab==='map'?'<form class="msr" id="mSr"><input id="mQ" enterkeyhint="go" placeholder="🔍 支撐名稱，例：X3～X4、Y2" autocomplete="off"><div class="cnt">已完成<b>'+dn.length+'</b>/'+NSEG+'</div></form>'+
    '<div class="mlg"><span><i style="background:#fff;border:2px solid #6b4a2b"></i>未施工</span><span><i style="background:#cfe2ff;border:2px solid #2563eb"></i>施工中</span><span><i style="background:#0f7c86"></i>完成</span><span><i style="background:#d92d20"></i>今日</span><span><i style="background:#fff;border:2.5px solid #475467;border-radius:2px"></i>圍苓</span><span><i style="background:repeating-linear-gradient(45deg,#c4b5fd 0 3px,#f5f3ff 3px 7px);border:1.5px dashed #7c3aed"></i>構台</span><button data-a="mLg">圖例▾</button></div>':'')+'</div>';
}
var ICON={map:'<path d="M3 7l6-3l6 3l6-3v13l-6 3l-6-3l-6 3z"/><path d="M9 4v13M15 7v13"/>',rec:'<path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/><path d="M11 3h2a2 2 0 0 1 0 4h-2a2 2 0 0 1 0 -4z"/><path d="M9 12h.01M13 12h2M9 16h.01M13 16h2"/>',insp:'<path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/><path d="M7 10l2 2l4 -4"/>',stat:'<path d="M3 12m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M15 8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M9 4a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/>',more:'<path d="M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>'};
function mNav(){
  var L=[['map','支撐圖'],['rec','紀錄表'],['insp','查驗'],['stat','統計'],['more','更多']];
  return'<div class="mnav">'+L.map(function(x){var on=UI.tab===x[0]||(x[0]==='more'&&UI.tab==='adm');return'<button class="'+(on?'on':'')+'" data-a="'+(x[0]==='more'?'mMore':'tab')+'" data-v="'+x[0]+'"><span class="ic"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[x[0]]+'</svg></span>'+x[1]+'</button>'}).join('')+'</div>';
}
function mSheet(){
  var k=UI.sheet;if(!k||UI.tab!=='map')return'';
  var r=R(k),p=segStyle(k,today()),rows=[],sp=supOf(kS(k)),pr=D.pr[KS(sp.id,kL(k))]||{};
  if(resp(k).length)rows.push(['負責人',resp(k).join('、')]);
  if(r.date)rows.push(['施工日期',roc(r.date)+'（'+wd(r.date)+'）']);
  if(D.pl[k]&&r.st!=='done')rows.push(['預排日',md(D.pl[k])+'（'+wd(D.pl[k])+'）']);
  if(r.st==='done')rows.push(['監造抽查',r.ins==='y'?'<span style="color:#9a6a00">有抽查</span>':insN(r)]);
  else if(r.ip)rows.push(['監造抽查','<span style="color:#8b3fc6">預定抽查</span>']);
  rows.push(['加壓（整根）',prTxt(pr,kL(k))]);
  return'<div class="mshade" data-a="mClose"></div><div class="msheet" role="dialog" aria-label="'+E(fullName(k))+'"><div class="hd"></div><h3>'+E(segName(kS(k)))+'<span>'+LY(kL(k)).nm+'・'+stTxt(p.s)+'</span></h3>'+
    rows.map(function(x){return'<div class="rw"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+
    '<div class="bt"><button data-a="mClose">關閉</button><button class="p" data-a="mOpen" data-v="'+k+'">✏️ '+(r.st==='done'?'查看／補填':r.st==='wip'?'繼續填寫':'開始填寫')+'</button><button class="w" data-a="hist1" data-v="'+k+'">🕘 這段的歷程</button><button class="w" data-a="sup" data-v="'+sp.id+'">整根支撐：'+E(sp.name)+'</button>'+(r.st==='done'?'<a class="w" href="'+E(docUrl(k))+'" target="_blank" rel="noopener">📄 產生這段的申請資料 ↗</a>':'')+'</div></div>';
}
function prTxt(pr,n){var P=PRE(n);return'50% '+(pr.v50?E(pr.v50)+'T':'—')+'／100% '+(pr.v100?E(pr.v100)+'T':'—')+' <span class="mu">（目標 '+P/2+'／'+P+'T）</span>'}
function mFind(q){
  q=(q||'').replace(/\s/g,'').replace(/[~〜-]/g,'～').toUpperCase();if(!q){toast('請輸入支撐名稱');return}
  var hit=SUPS.filter(function(s){return s.name.replace(/\s/g,'').toUpperCase().indexOf(q)>=0||(s.dir==='v'?'直':'橫')+s.no===q});
  var wh=WSIDES.filter(function(sd){return(sd.name+'圍苓').indexOf(q)>=0});
  if(!hit.length&&wh.length){openWSide(wh[0].id);return}
  if(!hit.length){toast('找不到「'+q+'」');return}
  if(hit.length===1){openSup(hit[0].id);return}
  dlg('<h2 style="margin:0 0 8px;font-size:18px">找到 '+hit.length+' 根支撐</h2><div class="grid" style="gap:8px">'+hit.map(function(s){return'<button class="btn" data-a="sup" data-v="'+s.id+'">'+dirName(s)+' '+E(s.name)+'（'+s.segs.length+' 段）</button>'}).join('')+'</div><div class="bar" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="x">關閉</button></div>');
}

/* ---------- 支撐圖 ---------- */
var VB={x:-1000,y:-1050,w:12350,h:7650};
function dateOpts(sel){
  var t=today(),set={};set[t]=1;allAll().forEach(function(k){var r=R(k);if(r.st==='done'&&r.date)set[r.date]=1});
  return Object.keys(set).sort().reverse().map(function(d){return'<option value="'+d+'"'+(d===sel?' selected':'')+'>'+roc(d)+'（'+wd(d)+'）'+(d===t?' 今天':'')+'</option>'}).join('');
}
function legend(){return'<div class="lg"><span><i style="background:#0f7c86"></i>完成</span><span><i style="background:#e3a21a;border:2px solid #1b2a3a"></i>完成（含抽查驗）</span><span><i style="background:#d92d20"></i>今日完成</span>'+
  '<span class="mu"><i style="background:#fff;border:1.5px solid #a87b4f"></i>未施工</span><span class="mu"><i style="background:#cfe2ff;border:3px solid #2563eb"></i>施工中</span><span class="mu"><i style="border:2px dashed #0f7c86"></i>本週預排</span><span class="mu"><i style="border:3.5px solid #8b3fc6"></i>監造預定抽查</span><span><i style="width:30px;height:10px;border-radius:2px;background:#fff;border:3px solid #475467"></i>圍苓（四周粗框）</span><span><i style="width:26px;height:14px;background:repeating-linear-gradient(45deg,#c4b5fd 0 3px,#f5f3ff 3px 7px);border:1.5px dashed #7c3aed"></i>施工構台</span></div>'}
function lyrBtns(){return'<span class="lyr" role="group" aria-label="切換層">'+[1,2,3].map(function(n){var L=LY(n);return'<button data-a="lyr" data-v="'+n+'" class="'+(UI.layer===n?'on':'')+'">'+(MOB()?L.nm+'・'+PRE(n)+'T':L.nm+'<small>'+L.gl+'・預壓 '+PRE(n)+'T</small>')+'</button>'}).join('')+'</span>'}
function ownSel(){var o=UI.own||'';return'<select class="btn" data-x="ownSel" aria-label="負責人篩選" style="font-weight:700"><option value="">全部負責人</option>'+crewNames().map(function(n){return'<option'+(o===n?' selected':'')+'>'+E(n)+'</option>'}).join('')+'</select>'}
function mineBar(){
  if(!WHO||crewNames().indexOf(WHO)<0||UI.own)return'';
  var n=curKeys().filter(function(k){return resp(k).indexOf(WHO)>=0}).length,on=UI.mine===true;
  return'<button class="btn mineb'+(on?' p':'')+'" data-x="mine" title="依「填寫人」自動篩選">'+(on?'我的段：'+n+' 段・看全部':'看我的段（'+n+' 段）')+'</button>';
}
function todayLine(){
  var t=today(),m=effCrew(t),ps=dayList(t).filter(function(k){return R(k).st!=='wip'}),wp=curKeys().filter(function(k){var r=R(k);return r.st==='wip'&&r.date===t});
  var nm=function(a){var by={};a.forEach(function(k){var s=supOf(kS(k)).name;(by[s]=by[s]||[]).push(SEG[kS(k)].k)});return Object.keys(by).map(function(s){return s+' 第'+by[s].join('、')+'段'}).join('；')};
  return'<span class="tdl" style="color:#1b2a3a">今天組員：'+(m.length?E(m.join('、')):'未排')+'｜今天的段：'+(ps.length?E(nm(ps)):'無')+(wp.length?'｜施工中：'+E(nm(wp)):'')+'</span>';
}
function mapSvg(d,big){
  var mob=MOB(),hw=mob?280:170,own=curOwn(),sel=UI.sheet||'',fs=mob?(big?150:210):150,DO=dayOrd(),dk=function(k){return(own&&resp(k).indexOf(own)<0)||(UI.dayF&&!DO[k])};
  var o='<svg class="smap" id="map" viewBox="'+VB.x+' '+VB.y+' '+VB.w+' '+VB.h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+LY().nm+'水平支撐平面圖">';
  var BB=BGF['L'+UI.layer];o+='<image href="'+BGU(UI.layer)+'" x="'+BB.x0+'" y="'+BB.y0+'" width="'+BB.w+'" height="'+BB.h+'" opacity=".42" preserveAspectRatio="none"/>';
  /* 施工構台：淡紫色斜線＋虛線外框（只顯示，不能點） */
  o+='<defs><pattern id="ktp" patternUnits="userSpaceOnUse" width="160" height="160" patternTransform="rotate(45)"><rect width="160" height="160" fill="rgba(124,58,237,.07)"/><line x1="0" y1="0" x2="0" y2="160" stroke="#7c3aed" stroke-width="22" opacity=".45"/></pattern></defs><g pointer-events="none">';
  KTP.forEach(function(q){o+='<path d="M'+q.pts.map(function(p){return p.join(' ')}).join('L')+'Z" fill="url(#ktp)" stroke="#7c3aed" stroke-width="30" stroke-dasharray="120 70"/>'});
  o+='</g>';
  /* 結構軸線 */
  o+='<g stroke="#d92d20" stroke-width="10" stroke-dasharray="90 60" opacity=".45">';
  AXX.forEach(function(x){o+='<line x1="'+x+'" y1="-300" x2="'+x+'" y2="6250"/>'});
  Object.keys(AXY).forEach(function(n){o+='<line x1="-200" y1="'+AXY[n]+'" x2="11050" y2="'+AXY[n]+'"/>'});
  o+='</g><g font-size="120" font-weight="700" fill="#b42318" text-anchor="middle" dominant-baseline="central">';
  AXX.forEach(function(x,i){o+='<circle cx="'+x+'" cy="6420" r="135" fill="#fff" stroke="#d92d20" stroke-width="14"/><text x="'+x+'" y="6425">X'+(i+1)+'</text>'});
  Object.keys(AXY).forEach(function(n){o+='<circle cx="11180" cy="'+AXY[n]+'" r="135" fill="#fff" stroke="#d92d20" stroke-width="14"/><text x="11180" y="'+(AXY[n]+5)+'">Y'+n+'</text>'});
  o+='</g>';
  /* 斜撐、角撐（跟著支撐／圍苓變色，不能點） */
  o+='<g pointer-events="none">';
  BRACES.forEach(function(b){var k=K(b.k),p=segStyle(k,d),c=brStyle(p),dim=dk(k)?' opacity=".2"':'',ln='x1="'+b.a[0]+'" y1="'+b.a[1]+'" x2="'+b.a[2]+'" y2="'+b.a[3]+'" stroke-linecap="round"';
    o+='<g'+dim+'><line '+ln+' stroke="'+c.bd+'" stroke-width="52"/><line '+ln+' stroke="'+c.bg+'" stroke-width="30"/></g>'});
  o+='</g>';
  /* 段 */
  var G=60;
  SUPS.forEach(function(s){s.segs.forEach(function(g){
    var k=K(g.id),p=segStyle(k,d),dim=dk(k)?' opacity=".2"':'';
    var x1=g.x1,y1=g.y1,x2=g.x2,y2=g.y2;if(s.dir==='v'){y1+=G;y2-=G}else{x1+=G;x2-=G}
    var ln='x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"',lab=fullName(k)+' '+stTxt(p.s)+(p.s==='plan'?' '+md(D.pl[k]):'')+(p.ins==='plan'?'・監造預定抽查':'')+(p.ins==='done'?'・已抽查':'')+(resp(k).length?'・負責：'+resp(k).join('、'):'');
    o+='<g class="sg" data-a="seg" data-v="'+k+'"'+dim+'><title>'+E(lab)+'</title>'+(UI.dayF&&DO[k]?'<line '+ln+' stroke="#fbbf24" stroke-width="190" stroke-linecap="round" opacity=".75"/>':'')+(sel===k?'<line '+ln+' stroke="#d92d20" stroke-width="150" stroke-linecap="round" opacity=".55"/>':'')+
      '<line '+ln+' stroke="'+p.bd+'" stroke-width="'+Math.round(42+p.bw*22)+'"'+(p.dash?' stroke-dasharray="'+p.dash+'"':'')+'/>'+
      '<line class="in" '+ln+' stroke="'+p.bg+'" stroke-width="42"/><line class="hit" '+ln+' stroke-width="'+hw+'"/></g>';
  })});
  /* 圍苓：四周粗框（外框深灰，裡面的顏色照狀態），名稱標籤點了＝整邊 */
  WSIDES.forEach(function(sd){sd.segs.forEach(function(g){
    var k=K(g.id),p=segStyle(k,d),dim=dk(k)?' opacity=".2"':'',W2=45,h=sd.o==='h';
    var ln='x1="'+(h?g.x1+W2:g.x1)+'" y1="'+(h?g.y1:g.y1+W2)+'" x2="'+(h?g.x2-W2:g.x2)+'" y2="'+(h?g.y2:g.y2-W2)+'"',bd=p.bd==='#ffffff'||p.bd==='#a87b4f'?'#475467':p.bd;
    o+='<g class="sg" data-a="seg" data-v="'+k+'"'+dim+'><title>'+E(fullName(k)+'（'+g.pos+'） '+stTxt(p.s)+(p.ins==='done'?'・已抽查':''))+'</title>'+(sel===k?'<line '+ln+' stroke="#d92d20" stroke-width="230" stroke-linecap="round" opacity=".5"/>':'')+
      '<line '+ln+' stroke="'+bd+'" stroke-width="130"'+(p.dash?' stroke-dasharray="'+p.dash+'"':'')+'/><line class="in" '+ln+' stroke="'+p.bg+'" stroke-width="80"/><line class="hit" '+ln+' stroke-width="'+hw+'"/></g>';
  })});
  WSIDES.forEach(function(sd){var t=sd.name+'圍苓',w=t.length*150+120;
    o+='<g data-a="wside" data-v="'+sd.id+'" style="cursor:pointer"><title>點這裡＝整邊'+t+'</title><rect x="'+(sd.lab[0]-w/2)+'" y="'+(sd.lab[1]-120)+'" width="'+w+'" height="240" rx="120" fill="#fff" stroke="#475467" stroke-width="22"/><text x="'+sd.lab[0]+'" y="'+(sd.lab[1]+55)+'" font-size="150" font-weight="700" fill="#344054" text-anchor="middle">'+t+'</text></g>'});
  o+='<g pointer-events="none" font-size="170" font-weight="700" fill="#6d28d9" text-anchor="middle">';
  KTP.forEach(function(q){o+='<rect x="'+(q.lab[0]-400)+'" y="'+(q.lab[1]-115)+'" width="800" height="230" rx="115" fill="#fff" stroke="#7c3aed" stroke-width="18" opacity=".92"/><text x="'+q.lab[0]+'" y="'+(q.lab[1]+60)+'">'+q.nm+'</text>'});
  o+='</g>';
  /* 施工順序：選的那一天標號碼（同一根同一號，跟右邊清單一樣） */
  if(UI.dayF){var gp={};Object.keys(DO).forEach(function(k){if(kL(k)===UI.layer&&SEG[kS(k)])(gp[DO[k]]=gp[DO[k]]||[]).push(SEG[kS(k)])});o+='<g pointer-events="none" font-size="170" font-weight="700" text-anchor="middle">';Object.keys(gp).forEach(function(n){var L=gp[n].sort(function(a,b){return a.k-b.k}),g=L[(L.length-1)>>1],cx=(g.x1+g.x2)/2,cy=(g.y1+g.y2)/2;o+='<circle data-dn="'+n+'" cx="'+cx+'" cy="'+cy+'" r="150" fill="#d92d20" stroke="#fff" stroke-width="30"/><text x="'+cx+'" y="'+(cy+60)+'" fill="#fff">'+n+'</text>'});o+='</g>'}
  /* 支撐名稱（點了＝選整根） */
  o+='<g font-size="'+fs+'">';
  SUPS.forEach(function(s){var on=UI.supDlg===s.id?' on':'';
    if(s.dir==='v')o+='<text class="sn'+on+'" data-a="sup" data-v="'+s.id+'" transform="translate('+(s.x+fs*0.36)+',-140) rotate(-90)">'+E(s.name.replace(' ',''))+'</text>';
    else o+='<text class="sn'+on+'" data-a="sup" data-v="'+s.id+'" x="'+((s.y>NY?NX-220:0)-120)+'" y="'+(s.y+fs*0.36+(s.y>NY&&s.y-NY<200?fs*0.8:0))+'" text-anchor="end">'+E(s.name.replace(' ',''))+'</text>';
  });
  return o+'</g></svg>';
}
function vMap(){
  var d=UI.asOf,dn=doneList(d),td=dn.filter(function(k){return R(k).date===d}),mob=MOB(),rem=reminders();
  return'<div class="bar mapbar"><span class="note">累計至</span><button class="btn" data-a="dPrev" aria-label="前一個施工日">‹</button><select class="btn" data-a="dSel" style="font-weight:700">'+dateOpts(d)+'</select><button class="btn" data-a="dNext" aria-label="下一個施工日">›</button><button class="btn" data-a="dToday">今天</button>'+
  legend()+(mob?'':ownSel()+mineBar())+'<div class="mtl" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-left:auto"><button class="btn p" data-a="exp">匯出</button></div></div>'+
  '<div class="bar" style="margin-bottom:8px">'+lyrBtns()+(mob?'':'<span class="note">'+E(LY().spec)+'・施工圖 '+LY().dwg+'・點一段＝那一段；點支撐名稱＝整根；點四周粗框＝那一段圍苓；點「北側圍苓」等＝整邊</span>')+'</div>'+
  dayBar()+'<div class="mwrap"><div class="mmain"><div class="mapbox"><div style="display:flex;justify-content:flex-end;gap:6px 26px;flex-wrap:wrap;padding:0 6px 6px" class="red"><span>今日('+md(d)+')完成數量：'+td.length+'</span>'+todayLine()+'<span style="color:#2563eb">施工中：'+curKeys().filter(function(k){return stAt(k,d)==='wip'}).length+'</span><span style="color:#0b5f66">累計完成：'+dn.length+'/'+NSEG+'</span><span style="color:#344054">圍苓完成：'+wKeys(UI.layer).filter(function(k){var s=stAt(k,d);return s==='done'||s==='today'}).length+'/'+NW+'</span></div>'+
  '<div class="map">'+mapSvg(d,!!UI.big)+'</div>'+(mob?'<button class="mzoom" data-a="mBig">'+(UI.big?'⤡ 縮回':'⤢ 放大')+'</button>':'')+'</div></div>'+sidePanel()+sideRail()+'</div>'+
  (mob?'<div class="note" style="margin:8px 0">圖可以左右滑動・點一段＝那一段；點支撐名稱＝整根；點四周粗框＝圍苓・找不到可用上方搜尋</div><div class="mmine">'+ownSel()+mineBar()+'</div><div class="mtoday">'+todayLine()+'</div>':'')+
  (rem?'<div class="card" style="margin-top:12px"><h2 style="margin:0 0 8px;font-size:15px">提醒</h2><div class="grid" style="gap:8px">'+rem+'</div></div>':'');
}
function lnks(ks,extra){return ks.map(function(k){return'<button class="lnk" data-a="open" data-v="'+k+'">'+E(fullName(k))+'</button>'+(extra?extra(k):'')}).join('、')}
function reminders(){
  var t=today(),o=[],ks=allAll();
  var ip=ks.filter(function(k){var r=R(k);return r.ip==='1'&&r.st!=='done'});
  if(ip.length)o.push('<div class="rem" style="background:#fff4e5">監造預定抽查（還沒完成）：'+lnks(ip)+'</div>');
  var ipn=ks.filter(function(k){var r=R(k);return r.ip==='1'&&r.st==='done'&&r.ins==='n'});
  if(ipn.length)o.push('<div class="rem" style="background:#f6eefc;color:#6b21a8">預定抽查，但完成時登記為「沒有抽查」：'+lnks(ipn)+'　<span class="mu">如果其實有抽查，點段名稱改成「有抽查」（不用密碼）</span></div>');
  [1,2,3].forEach(function(n){var c=ks.filter(function(k){var r=R(k);return kL(k)==n&&r.st==='done'&&r.ins==='w'}).length;if(c)o.push('<div class="rem" style="background:#f6eefc;color:#6b21a8">⏳ '+LY(n).nm+'還有 '+c+' 段等整層完成後抽查</div>')});
  var wp=ks.filter(function(k){return R(k).st==='wip'});
  if(wp.length)o.push('<div class="rem" style="background:#fffbe0">施工中（還沒按完成）：'+lnks(wp)+'</div>');
  var pr=[];[1,2,3].forEach(function(n){SUPS.forEach(function(s){var all=s.segs.every(function(g){return R(K(g.id,n)).st==='done'});if(!all)return;var p=D.pr[KS(s.id,n)]||{};if(!p.v50||!p.v100)pr.push('<button class="lnk" data-a="sup" data-v="'+s.id+'" data-l="'+n+'">'+LY(n).nm+' '+E(s.name)+'</button>（缺 '+(!p.v50?'50%':'100%')+'）')})});
  if(pr.length)o.push('<div class="rem" style="background:#eef5fb">整根已完成、加壓還沒登記：'+pr.join('、')+'</div>');
  var ckn=ckNg();if(ckn.length)o.push('<div class="rem" style="background:#fdeceb;color:#b42318">自主檢查不合格：'+ckn.map(function(x){return'<button class="lnk" style="color:#b42318" data-a="ckDef" data-v="'+x.pk+'">'+LY(x.n).nm+' '+E(x.s.name)+'</button>（'+E(x.ng.join('、'))+'）'}).join('、')+'　<span class="mu">點支撐名稱可複製文字，貼到「缺失改善追蹤表」</span></div>');
  var cl=calLeft();if(cl==null||cl<=30)o.push('<div class="rem" style="background:#fff4e5">'+calTxt()+(cl==null?'':'，請安排重新校正')+'</div>');
  var gl=grLast();if(gl){var PG=pgList(),gw=[];Object.keys(gl.v).forEach(function(no){var g=PG[+no.slice(1)-1];if(g&&g.n){var j=grJudge(g.n,gl.v[no]);if(j[2])gw.push(no+' '+gl.v[no]+'T（'+j[1]+'）')}});if(gw.length)o.push('<div class="rem" style="background:#fef2f2;color:#b42318">📈 預壓計 '+md(gl.d)+' 讀數超過：'+gw.join('、')+'　<button class="lnk" data-a="goGr" style="color:#b42318">查看</button></div>')}
  crewRem(o);
  return o.join('');
}
function crewRem(o){
  var t=today(),bad=[];
  for(var i=0;i<14;i++){var d=addD(t,i),sb=SUB()[d]||{};(CREW()[d]||[]).forEach(function(n){if(offOn(n,d)&&!sb[n])bad.push('<button class="lnk" data-x="planDay" data-v="'+d+'">'+md(d)+' '+E(n)+'</button>')})}
  if(bad.length)o.push('<div class="rem" style="background:#fdeceb;color:#b42318">休假未排代理人：'+bad.join('、')+'　<span class="mu">點日期去排代理（需管理密碼）</span></div>');
  var od=allKeys().filter(function(k){var r=R(k);return D.pl[k]&&D.pl[k]<t&&r.st!=='done'&&r.st!=='wip'});
  if(od.length)o.push('<div class="rem" style="background:#fff4e5">預排日已過還沒施工：'+lnks(od,function(k){return'（'+md(D.pl[k])+'）'})+'</div>');
}

/* ---------- 右側「支撐管理」（照中間樁「樁位管理」） ---------- */
var RP=[['list','支撐<br>列表'],['order','施工<br>順序'],['owners','負責人<br>清單'],['month','當月<br>排班'],['plan','施工<br>安排'],['vac','休假']];
var EYES='<span class="eyes" aria-hidden="true"><span class="eye"><span class="pup"></span></span><span class="eye"><span class="pup"></span></span></span>';
function sideRail(){
  var op=!!UI.railOpen,was=UI.railAnim?!op:op;
  return'<div class="rail'+(was?' open':'')+'" role="navigation" aria-label="支撐管理選單"><button type="button" class="eyeb rtog" data-x="railT" aria-expanded="'+op+'">支撐管理'+EYES+'</button><div class="rbtns">'+RP.map(function(x){return'<button class="rbtn'+(UI.rp===x[0]?' on':'')+'" data-x="rp" data-v="'+x[0]+'" tabindex="'+(op?0:-1)+'">'+x[1]+'</button>'}).join('')+'</div></div>';
}
function sidePanel(){
  var k=UI.rp;if(!k)return'';
  var body={list:rpList,order:rpOrder,owners:rpOwners,month:rpMonth,plan:rpPlan,vac:function(){return'<div class="rpwide">'+vVac()+'</div>'}}[k]();
  return'<aside class="rpanel'+(k==='vac'?' wide':'')+'">'+body+'</aside>';
}
function supCnt(s,n){var dn=0,wp=0;s.segs.forEach(function(g){var r=R(K(g.id,n));if(r.st==='done')dn++;else if(r.st==='wip')wp++});return{dn:dn,wp:wp,tot:s.segs.length}}
function rpList(){
  var q=(UI.rq||'').trim().replace(/[~〜-]/g,'～').toUpperCase();
  return'<div class="rph">支撐列表（'+LY().nm+'，'+SUPS.length+' 根）</div><input class="in" id="rpQ" placeholder="搜尋支撐名稱，例：X3、Y2" value="'+E(UI.rq||'')+'" style="margin-bottom:8px">'+
  SUPS.filter(function(s){return!q||s.name.replace(/\s/g,'').toUpperCase().indexOf(q.replace(/\s/g,''))>=0}).map(function(s){var c=supCnt(s),p=D.pr[KS(s.id)]||{};
    return'<button class="rpr" style="grid-template-columns:44px 1fr 74px" data-a="sup" data-v="'+s.id+'"><b class="mu">'+(s.dir==='v'?'直':'橫')+s.no+'</b><span><b>'+E(s.name)+'</b><br><span class="rpd">'+c.tot+' 段・完成 '+c.dn+(c.wp?'・施工中 '+c.wp:'')+'</span></span><span class="rps'+(c.dn===c.tot?' done':c.dn||c.wp?' wip':'')+'">'+(p.v100?'加壓 100%':p.v50?'加壓 50%':c.dn===c.tot?'待加壓':c.dn+'/'+c.tot)+'</span></button>'}).join('');
}
function segListTxt(ks){var by={},od=[];ks.forEach(function(k){var s=supOf(kS(k)),key=kL(k)+s.id;if(!by[key]){by[key]={n:kL(k),s:s,k:[]};od.push(key)}by[key].k.push(SEG[kS(k)].k)});return od.map(function(x){var b=by[x];return(b.n!==UI.layer?LY(b.n).nm+' ':'')+b.s.name+' 第'+b.k.join('、')+'段'})}
/* 施工順序：點某一天＝圖上只亮那天排的段（v0.9）；號碼＝右邊清單第幾項 */
function dayOrd(){var m={},gi={},n=0;if(UI.dayF)dayList(UI.dayF,0).forEach(function(k){var key=kL(k)+supOf(kS(k)).id;if(!gi[key])gi[key]=++n;m[k]=gi[key]});return m}
function dayAttr(d){return' data-x="dayF" data-v="'+d+'" role="button" tabindex="0" title="點一下＝圖上只看這天排的段" style="cursor:pointer'+(UI.dayF===d?';outline:3px solid #d92d20;outline-offset:-1px;background:#fff5f4':'')+'"'}
function dayBar(){if(!UI.dayF)return'';var n=Object.keys(dayOrd()).filter(function(k){return kL(k)===UI.layer}).length;return'<div id="dayBar" style="position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;padding:4px 8px;border-radius:8px;background:#fff5f4;border:1.5px solid #d92d20;color:#b42318;font-weight:700;font-size:14px">只看 '+md(UI.dayF)+'（'+wd(UI.dayF)+'）排的 '+n+' 段・'+LY().nm+'・紅色號碼＝順序<button class="btn" data-x="dayF" data-v="'+UI.dayF+'" style="margin-left:auto;min-height:34px;padding:2px 12px">✕ 取消</button></div>'}
function dayGo(){var m=document.querySelector('.mapbox'),c=document.querySelector('#map circle[data-dn]');if(!m)return;var bh=document.getElementById('dayBar').offsetHeight;window.scrollTo(0,m.getBoundingClientRect().top+window.scrollY-bh-8);if(c){var r=c.getBoundingClientRect(),q=m.getBoundingClientRect();m.scrollLeft+=r.left-q.left-q.width/2}}
function rpOrder(){
  var s=mon(today()),t=today(),h='';
  [0,7].forEach(function(o){h+='<div class="rph">'+(o?'下週':'本週')+'施工順序</div>';[0,1,2,3,4,5].forEach(function(i){var d=addD(s,i+o),ps=dayList(d,0);
    h+='<div class="rpday'+(d===t?' td':'')+'"'+(ps.length?dayAttr(d):'')+'><b>'+md(d)+'（'+wd(d)+'）'+(d===t?' 今天':'')+'</b><div class="rpc">'+crewTxt(d)+'</div>'+(ps.length?'<ol>'+segListTxt(ps).map(function(x){return'<li>'+E(x)+'</li>'}).join('')+'</ol>':'<div class="mu">尚無安排</div>')+'</div>'})});
  return h;
}
function rpOwners(){
  var by={};curKeys().forEach(function(k){resp(k).forEach(function(n){(by[n]=by[n]||[]).push(k)})});
  return'<div class="rph">負責人清單（'+LY().nm+'）</div><div class="note" style="margin-bottom:6px">滑鼠移到卡片上，圖上只亮他的段；點卡片可固定篩選。</div>'+Object.keys(by).map(function(n){var L=by[n],dn=L.filter(function(k){return R(k).st==='done'}).length;
    return'<div class="ocard'+(UI.own===n?' on':'')+'" data-x="ownCard" data-v="'+E(n)+'" data-oh="'+E(n)+'"><div style="display:flex;justify-content:space-between"><b>'+E(n)+'</b><span class="mu">'+L.length+' 段・完成 '+dn+'</span></div><div class="obar"><i style="width:'+Math.round(dn/L.length*100)+'%"></i></div><div class="opl">'+E(segListTxt(L).join('；'))+'</div></div>'}).join('')||'<div class="mu">尚無排班資料</div>';
}
function rpMonth(){
  var b=new Date(),m0=new Date(b.getFullYear(),b.getMonth()+(UI.rm||0),1),y=m0.getFullYear(),m=m0.getMonth(),pre=y+'-'+pad(m+1)+'-',t=today(),ds={};
  Object.keys(CREW()).concat(Object.keys(D.pl).map(function(k){return D.pl[k]})).concat(allKeys().map(function(k){return R(k).date||''})).forEach(function(d){if(d&&d.slice(0,8)===pre)ds[d]=1});
  return'<div class="rph"><button class="btn" data-x="rm" data-v="-1">‹</button> '+y+' 年 '+(m+1)+' 月排班 <button class="btn" data-x="rm" data-v="1">›</button></div>'+Object.keys(ds).sort().map(function(d){var ps=dayList(d,0);
    return'<div class="rpday'+(d===t?' td':'')+'"'+(ps.length?dayAttr(d):'')+'><b>'+md(d)+'（'+wd(d)+'）'+(d===t?' 今天':'')+'</b><div class="rpc">'+crewTxt(d)+'</div><div style="font-size:12.5px">'+(ps.length?E(segListTxt(ps).join(' → ')):'<span class="mu">未排段</span>')+'</div></div>'}).join('')||'<div class="mu">本月尚無排班資料</div>';
}
function rpPlan(){
  var b=new Date(),m0=new Date(b.getFullYear(),b.getMonth()+(UI.pm||0),1),y=m0.getFullYear(),m=m0.getMonth(),t=today(),cells='';
  for(var i=0;i<m0.getDay();i++)cells+='<span></span>';
  for(var dd=1;dd<=new Date(y,m+1,0).getDate();dd++){var d=y+'-'+pad(m+1)+'-'+pad(dd),n=dayList(d,0).length,c=(CREW()[d]||[]).length,bad=(CREW()[d]||[]).some(function(x){return offOn(x,d)&&!(SUB()[d]||{})[x]});
    cells+='<button class="cday'+(d===t?' td':'')+'" data-x="planDay" data-v="'+d+'"><b>'+dd+'</b>'+(n?'<i>'+n+' 段</i>':'')+(c?'<i class="'+(bad?'bad':'ok')+'">'+(bad?'休假！':'組員')+'</i>':'')+'</button>'}
  return'<div class="rph"><button class="btn" data-x="pm" data-v="-1">‹</button> '+y+' 年 '+(m+1)+' 月施工安排 <button class="btn" data-x="pm" data-v="1">›</button></div><div class="note" style="margin-bottom:6px">點日期：選三位組員、勾選要施工的段並排順序。</div><div class="cal">'+'日一二三四五六'.split('').map(function(x){return'<span class="cw">'+x+'</span>'}).join('')+cells+'</div>';
}
function vVac(){
  var s=addD(mon(today()),(UI.vw||0)*7),days=[0,1,2,3,4,5,6].map(function(i){return addD(s,i)});
  var rows=crewNames().map(function(n){
    return'<tr><td>'+E(n)+'</td>'+days.map(function(d){var lv=offOn(n,d),sc=(CREW()[d]||[]).indexOf(n)>=0,ef=effCrew(d).indexOf(n)>=0,sb=SUB()[d]||{};
      if(lv&&sc&&!sb[n])return'<td><span class="xc">衝突</span></td>';if(lv&&sc)return'<td><span class="xx" title="代理：'+E(sb[n])+'">休→代</span></td>';if(ef&&!sc)return'<td><span class="xd">代理</span></td>';if(lv)return'<td><span class="xx">休</span></td>';if(sc)return'<td><span class="xp">排</span></td>';return'<td></td>'}).join('')+'</tr>';
  }).join('');
  return'<div class="bar"><button class="btn" data-x="vw" data-v="-1">上週</button><b style="font-size:17px;padding:0 6px">'+md(s)+'（一）– '+md(days[6])+'（日）休假</b><button class="btn" data-x="vw" data-v="1">下週</button><button class="btn" data-x="vw" data-v="0">回本週</button></div>'+
  '<div class="card" style="overflow-x:auto"><table class="xt"><tr><th>姓名</th>'+days.map(function(d){return'<th>'+md(d)+'<br>'+wd(d)+'</th>'}).join('')+'</tr>'+rows+'</table><div class="note" style="margin-top:8px">休＝休假　排＝當天排為組員　代理＝代替休假的人上工　休→代＝已排代理　衝突＝排到休假但沒排代理（請調整）。正式版與中間樁共用同一份休假表。</div></div>';
}

/* ---------- 共用：排序、文字 ---------- */
var SUPI={};SUPS.forEach(function(s,i){SUPI[s.id]=i});
function kOrd(k){var g=WSEG[kS(k)];if(g)return kL(k)*100000+90000+WIDS.indexOf(g.id);g=SEG[kS(k)];return kL(k)*100000+SUPI[g.sup]*100+g.k}
function insN(r){return r.ins==='y'?'有抽查':r.ins==='w'?'等整層抽查':'沒有抽查'}
function insTxt(r){return r.st==='done'?(r.ins?insN(r):''):(r.ip==='1'?'預定抽查':'')}
function prOf(k){return D.pr[KS(supOf(kS(k)).id,kL(k))]||{}}
function lyOpts(sel,all){return(all?'<option value="0"'+(!sel?' selected':'')+'>全部層</option>':'')+[1,2,3].map(function(n){return'<option value="'+n+'"'+(+sel===n?' selected':'')+'>'+LY(n).nm+'</option>'}).join('')}

/* ---------- 紀錄表（簡要／詳細） ---------- */
function recRows(){
  var t=today(),f=UI.filt,rl=+(UI.rl||0);
  var L=(rl?SEGIDS.map(function(s){return K(s,rl)}):allKeys()).filter(function(k){var r=R(k);return r.st||D.pl[k]||r.ip});
  L=L.filter(function(k){var r=R(k);
    if(f==='done')return r.st==='done';if(f==='wip')return r.st==='wip';if(f==='plan')return!r.st&&D.pl[k];
    if(f==='ip')return r.ip==='1';if(f==='iw')return r.st==='done'&&r.ins==='w';if(f==='ipn')return r.ip==='1'&&r.st==='done'&&r.ins==='n';if(f==='pr'){var p=prOf(k);return r.st==='done'&&(!p.v50||!p.v100)}return true});
  return L.sort(function(a,b){var x=R(a).date||D.pl[a]||'9',y=R(b).date||D.pl[b]||'9';return x<y?-1:x>y?1:kOrd(a)-kOrd(b)});
}
function vRec(){
  var t=today(),L=recRows(),dt=UI.rec==='detail';
  var top='<div class="bar"><span style="display:inline-flex"><button class="seg'+(dt?'':' on')+'" data-a="recm" data-v="simple" style="border-radius:8px 0 0 8px">簡要</button><button class="seg'+(dt?' on':'')+'" data-a="recm" data-v="detail" style="border-radius:0 8px 8px 0;border-left:0">詳細</button></span>'+
  '<select class="btn" data-x="rl" aria-label="層">'+lyOpts(UI.rl||0,1)+'</select>'+
  '<select class="btn" data-x="filt" aria-label="篩選">'+[['all','全部'],['done','已完成'],['wip','施工中'],['plan','預排'],['ip','監造預定抽查'],['ipn','預定抽查但登記沒有抽查'],['iw','等整層完成後抽查'],['pr','整根加壓未登記']].map(function(x){return'<option value="'+x[0]+'"'+(UI.filt===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>'+
  '<div style="flex:1"></div><button class="btn" data-a="tsv">複製表格</button><button class="btn" data-a="xlsx">下載試算表 (.xlsx)</button><button class="btn" data-a="print">列印／存 PDF</button></div>';
  var lnk=function(k){return'<button class="lnk" data-a="open" data-v="'+k+'">'+E(segName(kS(k)))+'</button>'};
  var stc=function(k){var r=R(k),pl=D.pl[k]||'',late=!r.st&&pl&&pl<t;return'<td class="'+(late?'ng':r.st==='done'?'ok':'mu')+'">'+(late?'落後':{done:'已完成',wip:'施工中'}[r.st]||(pl?'預排':''))+'</td>'};
  var insc=function(r){var x=insTxt(r);return'<td'+(x==='有抽查'?' style="color:#9a6a00;font-weight:700"':x==='預定抽查'?' style="color:#8b3fc6;font-weight:700"':r.ip==='1'&&x==='沒有抽查'?' class="miss"':'')+'>'+x+'</td>'};
  if(!dt){
    return top+'<div class="note" style="margin-bottom:8px">共 '+L.length+' 段。依施工日排序（未施工的依預排日）。點段名稱開啟。</div><div class="tw"><table class="tbl"><thead><tr><th>#</th><th>層</th><th>段</th><th>方向</th><th>預排日</th><th>施工日</th><th>狀態</th><th>自檢判定</th><th>監造抽查</th><th>負責人</th><th>文件編號</th><th>填寫人</th></tr></thead><tbody>'+
    L.map(function(k,i){var r=R(k);return'<tr><td class="mu">'+(i+1)+'</td><td>'+LY(kL(k)).nm+'</td><td>'+lnk(k)+'</td><td>'+dirName(supOf(kS(k)))+'</td><td>'+md(D.pl[k]||'')+'</td><td>'+md(r.date)+'</td>'+stc(k)+ckCell(k)+insc(r)+'<td class="mu">'+E(resp(k).join('、'))+'</td><td class="mu" style="white-space:nowrap">'+E(docNo(k))+'</td><td class="mu">'+E(r.who||'')+'</td></tr>'}).join('')+'</tbody></table></div>'+wRec();
  }
  return top+'<div class="note" style="margin-bottom:8px">共 '+L.length+' 段。加壓是整根支撐的紀錄，同一根的每一段顯示相同數字。紅底＝該補未補。</div><div class="tw"><table class="tbl"><thead><tr><th>#</th><th>層</th><th>段</th><th>施工日</th><th>狀態</th><th>自檢判定</th><th>監造抽查</th><th>50% 日期</th><th>50% 讀值</th><th>100% 日期</th><th>100% 讀值</th><th>目標</th><th>備註</th><th>文件編號</th><th>填寫人</th><th>最後修改</th></tr></thead><tbody>'+
  L.map(function(k,i){var r=R(k),p=prOf(k),P=PRE(kL(k)),full=supOf(kS(k)).segs.every(function(g){return R(K(g.id,kL(k))).st==='done'});
    var mc=function(v){return full&&!v?' class="miss"':''};
    return'<tr><td class="mu">'+(i+1)+'</td><td>'+LY(kL(k)).nm+'</td><td>'+lnk(k)+'</td><td>'+md(r.date)+'</td>'+stc(k)+ckCell(k)+insc(r)+'<td'+mc(p.d50)+'>'+md(p.d50||'')+'</td><td'+mc(p.v50)+'>'+(p.v50?E(p.v50)+' T':full?'待填':'')+'</td><td'+mc(p.d100)+'>'+md(p.d100||'')+'</td><td'+mc(p.v100)+'>'+(p.v100?E(p.v100)+' T':full?'待填':'')+'</td><td class="mu">'+P/2+'／'+P+' T</td><td style="min-width:120px">'+E(r.note||'')+'</td><td class="mu" style="white-space:nowrap">'+E(docNo(k))+'</td><td class="mu">'+E(r.who||'')+'</td><td class="mu" style="white-space:nowrap">'+E(r.ts||'')+'</td></tr>'}).join('')+'</tbody></table></div>'+wRec();
}
/* 紀錄表下半：圍苓（篩選「全部／已完成／施工中」才有） */
function wRec(){
  var f=UI.filt,rl=+(UI.rl||0),L=rowsW('',rl).slice(1);
  if(f==='done'||f==='wip')L=L.filter(function(x){return x[5]===(f==='done'?'已完成':'施工中')});else if(f!=='all')L=[];
  return'<h2 style="margin:18px 0 6px;font-size:17px">圍苓（'+(rl?LY(rl).nm:'三層')+'，每層 '+NW+' 段）</h2><div class="note" style="margin-bottom:8px">共 '+L.length+' 段。點段名稱開啟。</div><div class="tw"><table class="tbl"><thead><tr><th>#</th><th>層</th><th>段</th><th>位置</th><th>施工日</th><th>狀態</th><th>圍苓安裝</th><th>背填混凝土</th><th>自檢判定</th><th>監造抽查</th><th>備註</th><th>填寫人</th></tr></thead><tbody>'+
  L.map(function(x,i){return'<tr><td class="mu">'+(i+1)+'</td><td>'+x[0]+'</td><td><button class="lnk" data-a="open" data-v="'+x[13]+'">'+E(x[1]+' 第'+x[2]+'段')+'</button></td><td class="mu">'+E(x[3])+'</td><td>'+md(x[4])+'</td><td class="'+(x[5]==='已完成'?'ok':'mu')+'">'+x[5]+'</td><td>'+E(x[6]+(x[7]?'～'+x[7]:''))+'</td><td>'+E(x[8]+(x[9]?'～'+x[9]:''))+'</td><td class="'+(/不合格/.test(x[10])?'ng':'')+'">'+E(x[10])+'</td><td'+(x[11]==='有抽查'?' style="color:#9a6a00;font-weight:700"':'')+'>'+x[11]+'</td><td>'+E(x[12])+'</td><td class="mu">'+E(x[14])+'</td></tr>'}).join('')+'</tbody></table></div>';
}
/* 匯出用：圍苓（已完成或施工中；d 有值時只到那一天）。第 14 欄是資料鍵，匯出時拿掉 */
function rowsW(d,n){
  var L=wKeys(n).filter(function(k){var r=R(k);return d?(r.st==='done'&&r.date&&r.date<=d):r.st}).sort(function(a,b){var x=R(a).date||'9',y=R(b).date||'9';return x<y?-1:x>y?1:kOrd(a)-kOrd(b)});
  return[['層','圍苓','段','位置','施工日期','狀態','圍苓安裝開始','圍苓安裝完成','背填開始','背填完成','自檢判定','監造抽查','備註','填寫人','最後修改']].concat(L.map(function(k){var r=R(k),g=WSEG[kS(k)];return[LY(kL(k)).nm,WS(g.sup).name+'圍苓',g.k,g.pos,r.date||'',{done:'已完成',wip:'施工中'}[r.st]||'',r.w0||'',r.w1||'',r.b0||'',r.b1||'',wkTxt(k),r.st==='done'?insN(r):'',r.note||'',k,r.who||'',r.ts||'']}));
}
function rowsWx(d,n){return rowsW(d,n).map(function(x,i){return i?x.slice(0,13).concat(x.slice(14)):x})}
/* 匯出用：已完成（或施工中）的段，d 有值時只到那一天 */
function rowsFor(d,n){
  var hd=['層','支撐名稱','方向','段','施工日期','架設開始','架設完成','狀態','自檢判定','監造抽查','預定抽查','文件編號','加壓50%日期','加壓50%時刻','加壓50%讀值(T)','加壓100%日期','加壓100%時刻','加壓100%讀值(T)','預壓目標(T)','備註','填寫人','最後修改'];
  var ks=n?SEGIDS.map(function(s){return K(s,n)}):allKeys();
  var L=ks.filter(function(k){var r=R(k);return d?(r.st==='done'&&r.date&&r.date<=d):r.st}).sort(function(a,b){var x=R(a).date||'9',y=R(b).date||'9';return x<y?-1:x>y?1:kOrd(a)-kOrd(b)});
  return[hd].concat(L.map(function(k){var r=R(k),s=supOf(kS(k)),p=prOf(k);return[LY(kL(k)).nm,s.name,dirName(s),'第'+SEG[kS(k)].k+'段',r.date||'',r.e0||'',r.e1||'',{done:'已完成',wip:'施工中'}[r.st]||'',ckTxt(k),r.st==='done'?insN(r):'',r.ip==='1'?'是':'',docNo(k),p.d50||'',p.t50||'',p.v50||'',p.d100||'',p.t100||'',p.v100||'',PRE(kL(k)),r.note||'',r.who||'',r.ts||'']}));
}
function prRows(n){
  var hd=['層','支撐名稱','方向','段數','已完成段數','加壓50%日期','加壓50%時刻','加壓50%讀值(T)','加壓100%日期','加壓100%時刻','加壓100%讀值(T)','預壓目標(T)','登記人'];
  var o=[hd];(n?[n]:[1,2,3]).forEach(function(l){SUPS.forEach(function(s){var c=supCnt(s,l),p=D.pr[KS(s.id,l)]||{};if(!c.dn&&!p.v50)return;o.push([LY(l).nm,s.name,dirName(s),c.tot,c.dn,p.d50||'',p.t50||'',p.v50||'',p.d100||'',p.t100||'',p.v100||'',PRE(l),p.who||''])})});
  return o;
}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){toast('已複製')}).catch(function(){fallCopy(t)});
  fallCopy(t);return Promise.resolve();
}
function fallCopy(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('已複製')}catch(e){toast('無法自動複製，請手動選取')}a.remove()}
function copyTsv(d,n){copyText(rowsFor(d,n).map(function(r){return r.join('\t')}).join('\n'))}
function getXlsx(){return new Promise(function(ok,no){if(window.XLSX){ok(window.XLSX);return}var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=function(){ok(window.XLSX)};s.onerror=function(){s.remove();no()};document.head.appendChild(s)})}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
function dlXlsx(d,n){
  var rows=rowsFor(d,n),pr=prRows(n),nm='B基地鋼支撐紀錄_'+(n?LY(n).nm+'_':'')+(d?'累計至'+d:today());
  getXlsx().then(function(X){var wb=X.utils.book_new(),add=function(r,t){var ws=X.utils.aoa_to_sheet(r);ws['!cols']=r[0].map(function(h){return{wch:Math.max(8,h.length*2)}});X.utils.book_append_sheet(wb,ws,t)};add(rows,'鋼支撐紀錄');add(rowsWx(d,n),'圍苓紀錄');add(pr,'加壓紀錄');add(rowsCk(),'自主檢查');add(rowsGr(),'預壓計讀數');var o=X.write(wb,{bookType:'xlsx',type:'array'});dl(new Blob([o],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),nm+'.xlsx');toast('已下載 '+nm+'.xlsx')})
  .catch(function(){dl(new Blob(['﻿'+rows.map(function(r){return r.map(function(v){return'"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n')],{type:'text/csv'}),nm+'.csv');toast('無法載入試算表元件，改存成 CSV（Excel 可開）',4000)});
}
function printTable(d,n){
  var rows=rowsFor(d||'',n),pr=prRows(n),w=window.open('','_blank');if(!w){toast('瀏覽器擋住了新視窗，請允許彈出視窗');return}
  var tb=function(r){return'<table><tr>'+r[0].map(function(h){return'<th>'+E(h)+'</th>'}).join('')+'</tr>'+r.slice(1).map(function(x){return'<tr>'+x.map(function(v){return'<td>'+E(v)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'};
  w.document.write('<html><head><meta charset="utf-8"><title>B基地鋼支撐紀錄</title><style>@page{size:A3 landscape;margin:8mm}body{font:11px "Microsoft JhengHei",sans-serif}table{border-collapse:collapse;width:100%;margin-bottom:14px}td,th{border:1px solid #999;padding:2px 4px;white-space:nowrap}th{background:#eee}h3{margin:6px 0}</style></head><body><h3>B基地 安全支撐-鋼支撐 施工紀錄'+(n?'（'+LY(n).nm+'）':'')+'（'+(d?'累計至 '+roc(d):roc(today()))+'）</h3>'+tb(rows)+'<h3>圍苓紀錄</h3>'+tb(rowsWx(d||'',n))+'<h3>加壓紀錄（整根）</h3>'+tb(pr)+'<script>setTimeout(function(){print()},300)<\/script></body></html>');w.document.close();
}

/* ---------- 查驗 ---------- */
function vInsp(){
  var sb=UI.isub==='gr'?'gr':'ip',subs=[['ip','監造抽查'],['gr','預壓計']];
  var top='<div class="bar" style="flex-wrap:wrap;gap:6px">'+subs.map(function(x){return'<button class="btn'+(sb===x[0]?' p':'')+'" data-a="isub" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(sb==='gr')return top+grCard();
  return top+vInspIp();
}
function vInspIp(){
  var n=UI.layer,ks=curKeys(),dn=ks.filter(function(k){return R(k).st==='done'}),y=dn.filter(function(k){return R(k).ins==='y'}),ipw=ks.filter(function(k){var r=R(k);return r.ip==='1'&&r.st!=='done'}),ipn=dn.filter(function(k){var r=R(k);return r.ip==='1'&&r.ins==='n'});
  var cards=[['已完成（'+LY().nm+'）',dn.length+' 段','共 '+NSEG+' 段'],['監造有抽查',y.length+' 段',dn.length?Math.round(y.length/dn.length*100)+'% 的已完成段':'—'],['監造沒有抽查',dn.filter(function(k){return R(k).ins==='n'}).length+' 段','完成時登記'],['等整層完成後抽查',dn.filter(function(k){return R(k).ins==='w'}).length+' 段','之後改成有／沒有抽查'],['預定抽查・還沒完成',ipw.length+' 段','紫框'],['預定抽查・但登記沒有抽查',ipn.length+' 段',ipn.length?'請確認是否登記錯':'無']];
  var L=allAll().filter(function(k){var r=R(k);return r.ip==='1'||(r.st==='done'&&r.ins==='y')}).sort(function(a,b){var x=R(a).date||D.pl[a]||'9',y=R(b).date||D.pl[b]||'9';return x<y?-1:x>y?1:kOrd(a)-kOrd(b)});
  return'<div class="bar">'+lyrBtns()+'</div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:12px">'+cards.map(function(c,i){return'<div class="card"'+(i===4&&ipn.length?' style="border-color:#c9a5e8;background:#f6eefc"':'')+'><div class="note">'+c[0]+'</div><div style="font-size:24px;font-weight:700">'+c[1]+'</div><div class="note" style="font-size:12px">'+c[2]+'</div></div>'}).join('')+'</div>'+
  '<h2 style="margin:18px 0 6px;font-size:17px">預定抽查與已抽查的段・監造查驗項目（三層）</h2><div class="note" style="margin-bottom:8px">「預定抽查但登記沒有抽查」標紅；如果其實有抽查，點段名稱改成「有抽查」（不用密碼）。已抽查但還沒勾「監造查驗項目」的也標紅，點段名稱打開補勾。</div>'+
  (L.length?'<div class="tw"><table class="tbl"><thead><tr><th>層</th><th>段</th><th>預定抽查</th><th>狀態</th><th>施工日</th><th>完成時登記</th><th>監造查驗項目</th><th>填寫人</th></tr></thead><tbody>'+
  L.map(function(k){var r=R(k),bad=r.ip==='1'&&r.st==='done'&&r.ins==='n';return'<tr><td>'+LY(kL(k)).nm+'</td><td><button class="lnk" data-a="open" data-v="'+k+'">'+E(segName(kS(k)))+'</button></td><td>'+(r.ip==='1'?'<span style="color:#8b3fc6;font-weight:700">是</span>':'')+'</td><td>'+({done:'已完成',wip:'施工中'}[r.st]||(D.pl[k]?'預排 '+md(D.pl[k]):'未施工'))+'</td><td>'+md(r.date)+'</td><td class="'+(bad?'miss':'')+'"'+(r.ins==='y'?' style="color:#9a6a00;font-weight:700"':'')+'>'+(r.st==='done'?insN(r):'')+'</td>'+(function(){var a=phTxt(r),need=r.st==='done'&&r.ins==='y';return'<td class="'+(need&&!a.length?'miss':'')+'" style="min-width:120px">'+(a.length?E(a.join('、'))+' <span class="mu">（'+a.length+' 項）</span>':need?'還沒勾':'')+'</td>'})()+'<td class="mu">'+E(r.who||'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="card mu">目前沒有預定抽查或已抽查的段。</div>');
}
function ipCard(){
  var sid=UI.ipSup||SUPS[0].id,s=SUP(sid),sel=UI.ipSel||[],L=curKeys().filter(function(k){return R(k).ip==='1'});
  return'<div class="card" style="grid-column:1/-1"><h2 style="margin:0 0 6px;font-size:16px;color:#6b21a8">標記監造預定抽查（'+LY().nm+'）</h2><div class="note">選支撐、點要抽查的段（可多選），按「設為預定抽查」。只是標記，<b>不會變成施工中</b>；已經登記「有抽查」的段不會被改。需要品管後台密碼。</div>'+
  '<div class="bar" style="margin:8px 0 6px"><select class="btn" data-x="ipLy" aria-label="層">'+lyOpts(UI.layer)+'</select><select class="btn" data-x="ipSup" aria-label="支撐">'+SUPS.map(function(x){return'<option value="'+x.id+'"'+(x.id===sid?' selected':'')+'>'+dirName(x)+' '+E(x.name)+'</option>'}).join('')+'</select><button class="btn" data-x="ipAll">整根全選</button><button class="btn" data-x="ipNone">清除選擇</button></div>'+
  ipMap(sid,sel)+'<div class="chips">'+s.segs.map(function(g){var k=K(g.id),r=R(k),on=sel.indexOf(k)>=0;return'<button type="button" class="sgc" data-x="ipPick" data-v="'+k+'" style="background:'+(r.st==='done'?(r.ins==='y'?'#e3a21a':'#0f7c86'):'#fff')+';color:'+(r.st==='done'?'#fff':'#1b2a3a')+';border:'+(r.ip==='1'?'3px solid #8b3fc6':'1.5px solid #a87b4f')+(on?';outline:3px solid #d92d20;outline-offset:2px':'')+'">'+g.k+'</button>'}).join('')+'</div>'+
  '<div class="bar" style="margin:8px 0 0"><button class="btn p" data-x="ipOn">設為預定抽查（'+sel.length+' 段）</button><button class="btn" data-x="ipOff">取消預定抽查</button></div>'+
  '<div class="note" style="margin-top:8px">目前'+LY().nm+'預定抽查（'+L.length+' 段）</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">'+(L.length?L.sort(function(a,b){return kOrd(a)-kOrd(b)}).map(function(k){return'<button class="lnk" data-a="open" data-v="'+k+'" style="border:3px solid #8b3fc6;border-radius:999px;padding:1px 9px;font-size:13px;text-decoration:none">'+E(segName(kS(k)))+'</button>'}).join(''):'<span class="note">（沒有）</span>')+'</div></div>';
}
function ipMap(sid,sel){var BB=BGF['L'+UI.layer],o='<svg viewBox="'+VB.x+' '+VB.y+' '+VB.w+' '+VB.h+'" style="width:100%;max-height:480px;display:block;background:#fff;border:1px solid #d5dbd6;border-radius:10px;margin:8px 0">';
  o+='<image href="'+BGU(UI.layer)+'" x="'+BB.x0+'" y="'+BB.y0+'" width="'+BB.w+'" height="'+BB.h+'" opacity=".25" preserveAspectRatio="none"/>';
  var top='';SUPS.forEach(function(sp){sp.segs.forEach(function(g){var me=sp.id===sid,k=K(g.id),r=R(k),on=sel.indexOf(k)>=0,col=me?(r.st==='done'?(r.ins==='y'?'#e3a21a':'#0f7c86'):'#a87b4f'):'#cfd6d2',L=function(c,w){return'<line x1="'+g.x1+'" y1="'+g.y1+'" x2="'+g.x2+'" y2="'+g.y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'};
    var t=(on?L('#d92d20',240):'')+(r.ip==='1'?L('#8b3fc6',170):'')+L(col,me?110:45);
    if(me){var cx=(g.x1+g.x2)/2,cy=(g.y1+g.y2)/2,cc=on?'#d92d20':'#1b2a3a';t+='<circle cx="'+cx+'" cy="'+cy+'" r="150" fill="#fff" stroke="'+cc+'" stroke-width="22"/><text x="'+cx+'" y="'+(cy+60)+'" text-anchor="middle" font-size="170" font-weight="700" fill="'+cc+'">'+g.k+'</text>';top+=t}else o+=t})});
  return o+top+'</svg><div class="note">紅框＝這次選的段，紫框＝已經是預定抽查。</div>'}
function ipSet(on){
  var ks=(UI.ipSel||[]).slice();if(!ks.length){toast('請先點要'+(on?'設定':'取消')+'的段');return}
  withQ(function(k){needWho(function(){send({a:'ip',key:k,ks:ks,on:on},null).then(function(r){UI.ipSel=[];render();var x=r.r||{ch:[],sk:[]};toast((on?'已設為預定抽查 ':'已取消預定抽查 ')+x.ch.length+' 段'+(x.sk.length?'｜已登記有抽查、沒改：'+x.sk.length+' 段':''),4000)}).catch(function(e){toast(e.message,4000)})})});
}

/* ---------- 統計 ---------- */
function weekStat(s){
  var e=addD(s,6),ks=allKeys(),L=ks.filter(function(k){var r=R(k);return r.st==='done'&&r.date>=s&&r.date<=e});
  var ins=L.filter(function(k){return R(k).ins==='y'}).length,pr=0,pr50=0;
  Object.keys(D.pr).forEach(function(x){var p=D.pr[x];if(p.d100&&p.d100>=s&&p.d100<=e)pr++;if(p.d50&&p.d50>=s&&p.d50<=e)pr50++});
  var cs=ckWeek(s,e),wL=wKeys().filter(function(k){var r=R(k);return r.st==='done'&&r.date>=s&&r.date<=e});
  return{wL:wL.length,wcum:wKeys().filter(function(k){var r=R(k);return r.st==='done'&&r.date<=e}).length,s:s,e:e,L:L,ins:ins,pr:pr,pr50:pr50,ckN:cs.n,ckNg:cs.ng,cum:ks.filter(function(k){var r=R(k);return r.st==='done'&&r.date<=e}).length,by:[1,2,3].map(function(n){return L.filter(function(k){return kL(k)===n}).length})};
}
function vStat(){
  var s=addD(mon(today()),UI.swk*7),w=weekStat(s);
  var cards=[['本週完成',w.L.length+' 段',md(w.s)+'–'+md(w.e)],['各層本週完成',w.by.join('／')+' 段','第一／二／三層'],['監造有抽查',w.ins+' 段',w.L.length?Math.round(w.ins/w.L.length*100)+'% 的本週完成段':'—'],['加壓 50%',w.pr50+' 根','本週登記'],['加壓 100%',w.pr+' 根','本週登記'],['累計完成（三層）',w.cum+' 段',Math.round(w.cum/(NSEG*3)*100)+'% / '+(NSEG*3)+' 段'],['自主檢查份數',w.ckN+' 份','本週整根完成・一根一份'],['自檢合格率',w.ckN?Math.round((w.ckN-w.ckNg)/w.ckN*100)+'%':'—','不合格 '+w.ckNg+' 件'],['圍苓本週完成',w.wL+' 段','累計 '+w.wcum+' / '+(NW*3)+' 段（三層）']];
  var days=[0,1,2,3,4,5,6].map(function(i){var d=addD(s,i);return{d:d,v:w.L.filter(function(k){return R(k).date===d}).length}});
  var mx=Math.max(1,Math.max.apply(null,days.map(function(x){return x.v})));
  var lay=[1,2,3].map(function(n){var dn=SEGIDS.filter(function(x){return R(K(x,n)).st==='done'}).length,full=SUPS.filter(function(x){return supCnt(x,n).dn===x.segs.length}).length,p100=SUPS.filter(function(x){return(D.pr[KS(x.id,n)]||{}).v100}).length,wd2=wKeys(n).filter(function(k){return R(k).st==='done'}).length;
    return'<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><b>'+LY(n).nm+' '+LY(n).gl+'</b><span class="note">完成 '+dn+' / '+NSEG+' 段・整根完成 '+full+' / '+SUPS.length+' 根・加壓 100% '+p100+' 根・圍苓完成 '+wd2+' / '+NW+' 段</span></div><div style="height:12px;background:#eef0ee;border-radius:6px;overflow:hidden;margin-top:4px"><div style="height:100%;width:'+Math.round(dn/NSEG*100)+'%;background:#0f7c86"></div></div><div style="height:6px;background:#eef0ee;border-radius:6px;overflow:hidden;margin-top:3px" title="圍苓"><div style="height:100%;width:'+Math.round(wd2/NW*100)+'%;background:#475467"></div></div></div>'}).join('');
  return'<div class="bar"><button class="btn" data-a="swk" data-v="-1">上週</button><b style="font-size:17px;padding:0 6px">'+md(w.s)+' – '+md(w.e)+'</b><button class="btn" data-a="swk" data-v="1">下週</button><button class="btn" data-a="swk" data-v="0">本週</button><div style="flex:1"></div><button class="btn p" data-a="wcopy">複製週報數字</button></div>'+
  '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">'+cards.map(function(c){return'<div class="card"><div class="note">'+c[0]+'</div><div style="font-size:24px;font-weight:700">'+c[1]+'</div><div class="note" style="font-size:12px">'+c[2]+'</div></div>'}).join('')+'</div>'+
  '<div class="card" style="margin-top:12px"><h2 style="margin:0 0 10px;font-size:15px">每日完成段數（三層合計）</h2><div style="display:flex;gap:12px;align-items:flex-end;height:170px">'+days.map(function(x){return'<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><b style="font-size:13px">'+x.v+'</b><div style="width:100%;max-width:56px;height:'+Math.round(x.v/mx*120)+'px;background:#0f7c86;border-radius:4px 4px 0 0"></div><span class="note" style="font-size:12px">'+md(x.d)+'（'+wd(x.d)+'）</span></div>'}).join('')+'</div></div>'+
  '<div class="card" style="margin-top:12px"><h2 style="margin:0 0 10px;font-size:15px">各層進度</h2><div class="note" style="margin:-4px 0 8px">粗條＝支撐，細的深灰條＝圍苓</div>'+lay+'</div>';
}
function weekText(){var w=weekStat(addD(mon(today()),UI.swk*7));return'B基地 安全支撐-鋼支撐（'+roc(w.s)+'–'+md(w.e)+'）\n本週完成：'+w.L.length+' 段（第一層 '+w.by[0]+'、第二層 '+w.by[1]+'、第三層 '+w.by[2]+'）\n監造有抽查：'+w.ins+' 段\n加壓：50% '+w.pr50+' 根、100% '+w.pr+' 根\n累計完成：'+w.cum+' / '+(NSEG*3)+' 段\n自主檢查：'+w.ckN+' 份（不合格 '+w.ckNg+' 件）\n圍苓：本週完成 '+w.wL+' 段，累計 '+w.wcum+' / '+(NW*3)+' 段'}

/* ---------- 管理 ---------- */
function histCard(){
  var H=UI.hs=UI.hs||{q:'',f:'',t:'',rows:[],more:false,total:0,ld:0,init:0};
  if(!H.init){H.init=1;setTimeout(function(){histLoad(true)},0)}
  return'<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><h2 style="margin:0;font-size:16px">修改歷史</h2><span class="mu" id="histCnt"></span></div>'+
    '<div class="bar" style="flex-wrap:wrap;gap:6px;margin:8px 0"><input class="in" id="hq" placeholder="搜尋支撐名稱、人名、動作" value="'+E(H.q)+'" style="width:190px" enterkeyhint="search">'+
    '<label class="mu" style="display:inline-flex;align-items:center;gap:4px">從<input type="date" class="in" id="hf" value="'+E(H.f)+'" style="width:auto"></label><label class="mu" style="display:inline-flex;align-items:center;gap:4px">到<input type="date" class="in" id="ht" value="'+E(H.t)+'" style="width:auto"></label>'+
    '<button class="btn p" data-a="histQ">查詢</button><button class="btn" data-a="histClr">清除條件</button></div><div id="histWrap">'+histHtml()+'</div></div>';
}
function histHtml(){
  var H=UI.hs;if(!H)return'';
  var rows=H.rows.map(function(x){var b=/（(管理|[BC]組組長)）$/.test(x[1]);return'<tr><td style="white-space:nowrap">'+E(x[0])+'</td><td style="white-space:nowrap'+(b?';color:#9a3412;font-weight:700':'')+'">'+E(x[1])+'</td><td style="white-space:nowrap">'+E(x[2])+'</td><td style="white-space:nowrap"><b>'+E(x[3])+'</b></td><td style="min-width:220px">'+E(x[4])+'</td></tr>'}).join('');
  return'<div style="overflow:auto;max-height:60vh;border:1px solid #e3e8e6;border-radius:8px"><table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.5"><thead><tr style="position:sticky;top:0;background:#f4f7f6"><th style="text-align:left;padding:6px">時間</th><th style="text-align:left;padding:6px">誰</th><th style="text-align:left;padding:6px">段</th><th style="text-align:left;padding:6px">動作</th><th style="text-align:left;padding:6px">內容</th></tr></thead><tbody>'+
    (rows||'<tr><td colspan="5" style="padding:10px" class="mu">'+(H.ld?'載入中…':'沒有符合條件的紀錄')+'</td></tr>')+'</tbody></table></div>'+
    (H.more?'<div class="bar" style="justify-content:center;margin-top:8px"><button class="btn" data-a="histMore">再載入 100 筆</button></div>':'');
}
function histLoad(reset){
  var H=UI.hs;if(!H||H.ld)return;
  if(reset){var g=function(id){var e=document.getElementById(id);return e?e.value:''};if(document.getElementById('hq')){H.q=g('hq').trim();H.f=g('hf');H.t=g('ht')}H.rows=[];H.more=false}
  H.ld=1;var w=document.getElementById('histWrap');if(w)w.innerHTML=histHtml();
  call({a:'hist',n:100,skip:H.rows.length,q:H.q,from:H.f,to:H.t}).then(function(r){H.ld=0;H.rows=H.rows.concat(r.h||[]);H.more=!!r.more;H.total=r.total||H.rows.length;var w=document.getElementById('histWrap');if(w)w.innerHTML=histHtml();var c=document.getElementById('histCnt');if(c)c.textContent='共 '+H.total+' 筆，顯示 '+H.rows.length+' 筆'}).catch(function(e){H.ld=0;toast(e.message)});
}
function vAdm(){
  if(!UI.adm||UI.role!=='管理')return'<div class="card" style="max-width:420px"><h2 style="margin:0 0 10px;font-size:17px">管理頁</h2><div class="note">需要品管後台密碼（跟連續壁、中間樁網頁同一組）。組長密碼不能用這一頁。<br><b>測試版</b>：品管 5678</div><button class="btn p" style="margin-top:10px" data-a="admIn">輸入品管後台密碼</button></div>';
  var c=UI.c1||{n:UI.layer,s:SUPS[0].id,k:1},cs=SUP(c.s);
  return'<div class="rem" style="background:#eef5fb;margin-bottom:12px">單機測試版：資料存在這台電腦的瀏覽器。正式版會改存 Google 試算表，組員、排班、休假和中間樁共用同一份。這一頁的變更都會記在歷程。</div>'+histCard()+
  pcCard()+'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr));margin-top:12px">'+
  '<div class="card"><h2 style="margin:0 0 8px;font-size:16px">預壓值（每層）</h2><div class="note" style="margin-bottom:8px">依施工計畫。加壓分兩階段：50%、100%，畫面上的目標值照這裡算。</div><div class="grid" style="grid-template-columns:1fr 1fr 1fr">'+[1,2,3].map(function(n){return'<label class="lb">'+LY(n).nm+'（T）<input class="in" id="pre'+n+'" value="'+PRE(n)+'" inputmode="decimal"></label>'}).join('')+'</div><div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="savePre">儲存預壓值</button></div></div>'+
  '<div class="card"><h2 style="margin:0 0 8px;font-size:16px">照片項目</h2><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">'+
  '<label class="lb">自主檢查照片項目<span class="note" style="font-size:12px">一行一項；申請資料的「自主檢查照片」每項一頁</span><textarea class="in" id="phSelf" style="min-height:190px">'+E(PHS().join('\n'))+'</textarea></label>'+
  '<label class="lb">監造查驗項目<span class="note" style="font-size:12px">一行一項；填寫時勾選監造這次查驗了哪些項目</span><textarea class="in" id="phIns" style="min-height:190px">'+E(PHI().join('\n'))+'</textarea></label></div>'+
  '<div class="note" style="margin-top:6px">申請資料的「查驗照片」只放填寫時有勾的監造查驗項目。這兩份是支撐用的；圍苓的項目在下面「圍苓檢查項目」（v0.3 起圍苓有自己的申請資料，清單裡如果還有「圍苓安裝」「圍苓背填」可以自己刪掉）。</div><div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="savePh">儲存</button></div></div>'+
  '<div class="card"><h2 style="margin:0 0 8px;font-size:16px">圍苓檢查項目（暫定）</h2><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">'+
  '<label class="lb">自主檢查項目<span class="note" style="font-size:12px">一行一項；「項目：標準」用全形冒號分開</span><textarea class="in" id="wck" style="min-height:150px">'+E(WCK().join('\n'))+'</textarea></label>'+
  '<label class="lb">監造查驗項目<span class="note" style="font-size:12px">一行一項；填寫圍苓時勾選</span><textarea class="in" id="wphi" style="min-height:150px">'+E(WPHI().join('\n'))+'</textarea></label></div>'+
  '<div class="note" style="margin-top:6px">等確認圍苓怎麼查驗後在這裡修改。改了項目名稱，舊的勾選結果不會跟著改名。</div><div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="saveW">儲存</button></div></div>'+
  '<div class="card"><h2 style="margin:0 0 8px;font-size:16px">自主檢查標準值</h2><div class="note" style="margin-bottom:8px">填寫視窗「③ 自主檢查」的高程照這裡判定，改了立即用新標準。設計高程：'+[1,2,3].map(function(n){return LY(n).nm+' '+glTxt(n)}).join('、')+'。</div><label class="lb">高程容許誤差（±mm）<input class="in" id="gltol" value="'+GLT()+'" inputmode="decimal"></label><div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="saveTol">儲存標準值</button></div></div>'+
  lkCard()+bgCard()+repCard()+
  ipCard()+
  '<div class="card"><h2 style="margin:0 0 6px;font-size:16px;color:#b42318">清除單一段的資料</h2><div class="note">同事點錯段時用。清除後這一段回到「未施工」，清掉的內容會完整記在歷程，需要時可以照著補回。預排和預定抽查保留不動。</div>'+
  '<div class="bar" style="margin:8px 0 0"><select class="btn" data-x="c1n">'+lyOpts(c.n)+'</select><select class="btn" data-x="c1s">'+SUPS.map(function(x){return'<option value="'+x.id+'"'+(x.id===c.s?' selected':'')+'>'+E(x.name)+'</option>'}).join('')+'</select><select class="btn" data-x="c1k">'+cs.segs.map(function(g){return'<option value="'+g.k+'"'+(g.k===+c.k?' selected':'')+'>第'+g.k+'段</option>'}).join('')+'</select><button class="btn" data-a="c1look">查看要清除的內容</button></div><div id="c1Box"></div></div>'+
  '<div class="card"><h2 style="margin:0 0 6px;font-size:16px;color:#b42318">清除全部鋼支撐資料</h2><div class="note">正式開工前用來清掉測試資料：填報、預排、加壓、預定抽查、排班全部清空（歷程會保留紀錄）。</div><input class="in" id="clr" placeholder="輸入「清除」兩個字" style="margin-top:8px"><div class="bar" style="margin:8px 0 0"><button class="btn d" data-a="clear">清除全部資料</button></div></div>'+'</div>';
}
function c1Key(){var c=UI.c1||{n:UI.layer,s:SUPS[0].id,k:1};return'L'+c.n+':'+c.s+'-'+c.k}
function c1look(){
  var k=c1Key(),r=R(k);if(!r.st&&!r.date&&!r.note){toast(fullName(k)+' 沒有資料可以清除');return}
  var t=[r.st?'狀態：'+({done:'已完成',wip:'施工中'}[r.st]):'',r.date?'施工日期：'+r.date:'',r.st==='done'?'監造抽查：'+insN(r):'',r.note?'備註：'+r.note:'',r.who?'填寫人：'+r.who:''].filter(Boolean).join('；');
  document.getElementById('c1Box').innerHTML='<div class="fb" style="margin-top:10px;border:1px solid #f0b8b1;border-radius:10px;padding:10px"><b style="font-size:16px">'+E(fullName(k))+'</b><div class="note" style="margin:6px 0">會清除的內容：'+E(t)+'</div><div class="note">整根支撐的加壓紀錄不會清除。</div><label class="lb" style="margin-top:6px">清除原因（記在歷程）<input class="in" id="c1Why" placeholder="例：點錯段，應為第 3 段"></label><div class="bar" style="margin:8px 0 0"><button class="btn d" data-a="c1go" style="background:#b42318;color:#fff;border-color:#b42318">清除這一段的資料</button></div></div>';
}
function c1go(){
  var k=c1Key();if(!confirm('確定要清除「'+fullName(k)+'」的填報資料嗎？'))return;
  withQ(function(key){needWho(function(){send({a:'clear1',key:key,k:k,why:(document.getElementById('c1Why')||{}).value||''},fullName(k)+' 已清除，內容記在歷程').then(function(){var b=document.getElementById('c1Box');if(b)b.innerHTML=''}).catch(function(e){toast(e.message,4000)})})});
}

/* ---------- 匯出進度圖 ---------- */
var IMGS={};
function bgImg(n){return new Promise(function(ok){if(IMGS[n]){ok(IMGS[n]);return}var i=new Image();i.onload=function(){IMGS[n]=i;ok(i)};i.onerror=function(){ok(null)};i.src=BGU(n)})}
function drawExp(d,n){
  return bgImg(n).then(function(im){
    var B=BGF['L'+n],W=2400,s=W/B.w,MH=Math.round(B.h*s),top=340,c=document.createElement('canvas');c.width=W;c.height=MH+top;
    var x=c.getContext('2d'),v=W/1630,FN='"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif';
    var TEAL='#0f7c86',TD='#0b5f66',RED='#d92d20',GOLD='#e3a21a',NAVY='#1b2a3a';
    var X=function(cm){return(cm-B.x0)*s},Y=function(cm){return top+(cm-B.y0)*s};
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
    var ks=SEGIDS.map(function(g){return K(g,n)}),dn=ks.filter(function(k){var t=stAt(k,d);return t==='done'||t==='today'}),td=dn.filter(function(k){return R(k).date===d});
    var rr=function(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.lineTo(a+w-r,b);x.quadraticCurveTo(a+w,b,a+w,b+r);x.lineTo(a+w,b+h-r);x.quadraticCurveTo(a+w,b+h,a+w-r,b+h);x.lineTo(a+r,b+h);x.quadraticCurveTo(a,b+h,a,b+h-r);x.lineTo(a,b+r);x.quadraticCurveTo(a,b,a+r,b);x.closePath()};
    /* 標題列 */
    x.fillStyle='#f3faf9';x.fillRect(0,0,W,top-6);x.fillStyle=TEAL;x.fillRect(0,top-6,W,4);
    x.textBaseline='top';x.font='bold '+Math.round(46*v)+'px '+FN;var tw0=x.measureText('B基地').width;
    x.fillStyle='#e3f3f4';rr(16*v,8*v,tw0+32*v,62*v,12*v);x.fill();x.fillStyle=TD;x.fillText('B基地',32*v,14*v);
    var ttl='鋼支撐施工進度・'+LY(n).nm+' '+LY(n).gl+'（累計至 '+roc(d)+'）';x.font='bold '+Math.round(34*v)+'px '+FN;var rw=Math.max(x.measureText('累計完成：'+NSEG+' / '+NSEG+' 段').width,x.measureText('整根完成：26 / 26 根').width),avail=W-22*v-rw-40*v-(tw0+66*v),tfz=46*v;x.font='bold '+Math.round(tfz)+'px '+FN;var tww=x.measureText(ttl).width;if(tww>avail){tfz=tfz*avail/tww;x.font='bold '+Math.floor(tfz)+'px '+FN}x.fillText(ttl,tw0+66*v,14*v+(46*v-tfz)/2);
    var lx=22*v,ly=88*v;x.font=Math.round(26*v)+'px '+FN;
    [[TEAL,'#fff','完成'],[GOLD,NAVY,'完成（含抽查驗）'],[RED,'#fff','今日完成'],[GOLD,RED,'今日完成（含抽查驗）'],['#fff','#a87b4f','未施工']].forEach(function(l){x.fillStyle=l[1];x.fillRect(lx,ly+6*v,48*v,18*v);x.fillStyle=l[0];x.fillRect(lx+3*v,ly+9*v,42*v,12*v);x.fillStyle=NAVY;x.fillText(l[2],lx+58*v,ly);lx+=58*v+x.measureText(l[2]).width+34*v});
    x.font='bold '+Math.round(34*v)+'px '+FN;x.fillStyle=RED;x.fillText('今日('+md(d)+')完成：'+td.length+' 段',22*v,132*v);
    x.fillStyle=TD;var cum='累計完成：'+dn.length+' / '+NSEG+' 段';x.fillText(cum,W-22*v-x.measureText(cum).width,24*v);
    var full=SUPS.filter(function(sp){return sp.segs.every(function(g){var t=stAt(K(g.id,n),d);return t==='done'||t==='today'})}).length,ft='整根完成：'+full+' / '+SUPS.length+' 根';x.fillText(ft,W-22*v-x.measureText(ft).width,78*v);var wt2='圍苓完成：'+wKeys(n).filter(function(k){var t=stAt(k,d);return t==='done'||t==='today'}).length+' / '+NW+' 段';x.fillStyle='#344054';x.fillText(wt2,W-22*v-x.measureText(wt2).width,132*v);x.fillStyle=TD;
    var tlist=function(ks){var by={},od=[];ks.forEach(function(k){var sp=supOf(kS(k));if(!by[sp.id]){by[sp.id]={s:sp,k:[]};od.push(sp.id)}by[sp.id].k.push(SEG[kS(k)].k+(inspAt(k,d)==='done'?'（抽查）':''))});return od.map(function(q){return by[q].s.name+' 第'+by[q].k.join('、')+'段'})};var tt='今日的段：'+(td.length?tlist(td.sort(function(a,b){return kOrd(a)-kOrd(b)})).join('；'):'無'),tf=28*v;x.font='bold '+Math.round(tf)+'px '+FN;var tw=x.measureText(tt).width,mw=W-44*v;if(tw>mw){tf=tf*mw/tw;x.font='bold '+Math.floor(tf)+'px '+FN}x.fillStyle=RED;x.fillText(tt,22*v,186*v);
    /* 底圖（淡化） */
    if(im){x.globalAlpha=.55;x.drawImage(im,X(B.x0),Y(B.y0),B.w*s,B.h*s);x.globalAlpha=1}
    /* 施工構台：淡紫色斜線＋虛線外框 */
    KTP.forEach(function(q){var pth=function(){x.beginPath();q.pts.forEach(function(p,i){x[i?'lineTo':'moveTo'](X(p[0]),Y(p[1]))});x.closePath()};
      x.save();pth();x.fillStyle='rgba(124,58,237,.07)';x.fill();x.clip();x.strokeStyle='rgba(124,58,237,.45)';x.lineWidth=22*s;
      var xs=q.pts.map(function(p){return X(p[0])}),ys=q.pts.map(function(p){return Y(p[1])}),a0=Math.min.apply(0,xs),a1=Math.max.apply(0,xs),b0=Math.min.apply(0,ys),b1=Math.max.apply(0,ys),st=226*s;
      for(var t=a0-(b1-b0);t<a1;t+=st){x.beginPath();x.moveTo(t,b1);x.lineTo(t+(b1-b0),b0);x.stroke()}
      x.restore();pth();x.setLineDash([120*s,70*s]);x.strokeStyle='#7c3aed';x.lineWidth=30*s;x.stroke();x.setLineDash([])});
    /* 軸線編號 */
    x.font='bold '+Math.round(120*s)+'px '+FN;x.textAlign='center';x.textBaseline='middle';
    var bub=function(px,py,t){x.beginPath();x.arc(px,py,135*s,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.lineWidth=14*s;x.strokeStyle=RED;x.stroke();x.fillStyle='#b42318';x.fillText(t,px,py)};
    AXX.forEach(function(a,i){bub(X(a),Y(6420),'X'+(i+1))});Object.keys(AXY).forEach(function(k2){bub(X(11180),Y(AXY[k2]),'Y'+k2)});
    /* 斜撐、角撐 */
    x.lineCap='round';BRACES.forEach(function(b){var c=brStyle(segStyle(K(b.k,n),d)),L=function(col,w){x.beginPath();x.moveTo(X(b.a[0]),Y(b.a[1]));x.lineTo(X(b.a[2]),Y(b.a[3]));x.strokeStyle=col;x.lineWidth=w*s;x.stroke()};L(c.bd,52);L(c.bg,30)});x.lineCap='butt';
    /* 段 */
    var G=60;
    SUPS.forEach(function(sp){sp.segs.forEach(function(g){var k=K(g.id,n),p=segStyle(k,d),done=p.s==='done'||p.s==='today';
      var x1=g.x1,y1=g.y1,x2=g.x2,y2=g.y2;if(sp.dir==='v'){y1+=G;y2-=G}else{x1+=G;x2-=G}
      var ln=function(col,w){x.beginPath();x.moveTo(X(x1),Y(y1));x.lineTo(X(x2),Y(y2));x.strokeStyle=col;x.lineWidth=w*s;x.stroke()};
      if(done){var tin=p.s==='today'&&p.ins==='done';ln(tin?RED:p.ins==='done'?NAVY:'#fff',tin?130:p.ins==='done'?110:96);ln(p.bg,70)}else{ln('#a87b4f',60);ln('#fff',34)}
    })});
    /* 圍苓：外框深灰，完成的照狀態填色 */
    WSIDES.forEach(function(sd){sd.segs.forEach(function(g){var p=segStyle(K(g.id,n),d),done=p.s==='done'||p.s==='today',h=sd.o==='h';
      x.beginPath();x.moveTo(X(h?g.x1+45:g.x1),Y(h?g.y1:g.y1+45));x.lineTo(X(h?g.x2-45:g.x2),Y(h?g.y2:g.y2-45));x.strokeStyle='#475467';x.lineWidth=130*s;x.stroke();x.strokeStyle=done?p.bg:'#fff';x.lineWidth=80*s;x.stroke()})});
    /* 今日完成的段：段號小標籤（白底紅框紅字，照中間樁） */
    var TG=[];SUPS.forEach(function(sp){sp.segs.forEach(function(g){var p=segStyle(K(g.id,n),d);if(p.s==='today')TG.push({x:X((g.x1+g.x2)/2),y:Y((g.y1+g.y2)/2),t:String(g.k)})})});
    var tfs=Math.round(125*s);x.font='bold '+tfs+'px Consolas,"Courier New",monospace';x.textAlign='center';x.textBaseline='middle';
    TG.forEach(function(g){var w=x.measureText(g.t).width+56*s,h=tfs+44*s;x.fillStyle='#fff';rr(g.x-w/2,g.y-h/2,w,h,22*s);x.fill();x.lineWidth=16*s;x.strokeStyle=RED;x.stroke();x.fillStyle=RED;x.fillText(g.t,g.x,g.y+8*s)});
    x.textAlign='left';x.textBaseline='top';
    /* 支撐名稱 */
    x.font='bold '+Math.round(150*s)+'px '+FN;x.fillStyle=TD;x.lineWidth=40*s;x.strokeStyle='#fff';x.lineJoin='round';
    SUPS.forEach(function(sp){var t=sp.name.replace(' ','');
      if(sp.dir==='v'){x.save();x.translate(X(sp.x),Y(-140));x.rotate(-Math.PI/2);x.textAlign='left';x.strokeText(t,0,0);x.fillText(t,0,0);x.restore()}
      else{var yy=sp.y+(sp.y>NY&&sp.y-NY<200?120:0),px=X((sp.y>NY?NX-220:0)-120),tw2=x.measureText(t).width;if(px-tw2<10*s+8)px=tw2+10*s+8;x.textAlign='right';x.strokeText(t,px,Y(yy));x.fillText(t,px,Y(yy))}});
    /* 構台名稱 */
    x.font='bold '+Math.round(170*s)+'px '+FN;x.textAlign='center';x.textBaseline='middle';
    KTP.forEach(function(q){var cx=X(q.lab[0]),cy=Y(q.lab[1]);x.fillStyle='rgba(255,255,255,.92)';rr(cx-400*s,cy-115*s,800*s,230*s,115*s);x.fill();x.lineWidth=18*s;x.strokeStyle='#7c3aed';x.stroke();x.fillStyle='#6d28d9';x.fillText(q.nm,cx,cy+8*s)});
    x.textAlign='left';
    return c;
  });
}
function fname(d,n){return'B基地鋼支撐施工進度_'+LY(n).nm+'_累計至'+d+'.png'}
function blobOf(c){return new Promise(function(ok){c.toBlob(function(b){ok(b)},'image/png')})}
function IOS(){var u=navigator.userAgent||'';return/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)}
var EXP=null;
function openExp(){
  var d=UI.asOf,n=UI.layer,mob=MOB(),ios=IOS();
  dlg('<div class="expHd" style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:18px">匯出</h2><button class="btn" data-a="x" aria-label="關閉" style="min-width:48px;min-height:44px;font-size:18px">✕</button></div><div class="note" style="margin:4px 0 8px">選好日期和層後，圖片與試算表都只包含「該日（含）以前」的進度。</div>'+
  '<div class="bar"><span class="note">累計至</span><select class="btn" id="expD" style="font-weight:700">'+dateOpts(d)+'</select><select class="btn" id="expL" style="font-weight:700">'+lyOpts(n)+'</select><button class="btn" data-a="expToday">今天</button></div>'+
  '<div style="border:1px solid #d5dbd6;border-radius:8px;padding:6px;overflow:auto;max-height:'+(mob?'none':'60vh')+'"><img id="expImg" alt="預覽" style="width:100%;'+(mob?'':'min-width:700px;')+'display:block;cursor:zoom-in"></div><div class="note" id="expName" style="margin-top:6px"></div>'+
  '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax('+(mob?'140px':'160px')+',1fr));gap:8px;margin-top:10px">'+(ios?'':'<button class="btn p" data-a="eDl">下載圖片</button>')+'<button class="btn'+(ios?' p':'')+'" data-a="eShare">分享（LINE 等）</button><button class="btn" data-a="eCopy">複製圖片</button><button class="btn" style="color:#1f7a46;border-color:#9fd3b4" data-a="eXlsx">下載試算表 (.xlsx)</button><button class="btn" data-a="eTsv">複製表格</button><button class="btn" data-a="ePrint">列印／存 PDF</button></div>'+(ios?'':'<label class="ck" style="font-size:13px;color:#4a5a6b;display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="autoDl"'+(ls('steel_autodl')==='1'?' checked':'')+'>之後按「匯出」時自動下載圖片</label>'),'w');
  var ad=document.getElementById('autoDl');if(ad)ad.onchange=function(){ls('steel_autodl',this.checked?'1':null)};
  document.getElementById('expD').onchange=function(){expRender(this.value,+document.getElementById('expL').value)};
  document.getElementById('expL').onchange=function(){expRender(document.getElementById('expD').value,+this.value)};
  expRender(d,n);
}
function expRender(d,n){
  var e=EXP={d:d,n:n,c:null,b:null};
  return drawExp(d,n).then(function(c){if(EXP!==e)return;e.c=c;blobOf(c).then(function(b){e.b=b});var i=document.getElementById('expImg');if(i){i.src=c.toDataURL('image/png');i.onclick=function(){openImgSrc(i.src)}}var nm=document.getElementById('expName');if(nm)nm.textContent='檔名：'+fname(d,n);return c});
}
function expNeed(){if(!EXP||!EXP.b){toast('圖片還在準備中，請稍等一下再按',3000);return false}return true}
function expShare(){
  if(!expNeed())return;var f=new File([EXP.b],fname(EXP.d,EXP.n),{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:fname(EXP.d,EXP.n)}).catch(function(){});
  else{dl(EXP.b,fname(EXP.d,EXP.n));toast('這個瀏覽器不能直接分享，已改成下載圖片',4000)}
}
function expCopy(){
  if(!expNeed())return;
  if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write)navigator.clipboard.write([new ClipboardItem({'image/png':EXP.b})]).then(function(){toast('已複製圖片，可以直接貼上')}).catch(function(){toast('這個瀏覽器不能複製圖片，請改用下載',4000)});
  else toast('這個瀏覽器不能複製圖片，請改用下載',4000);
}

/* ---------- 點一段：填寫視窗（樣式照中間樁） ---------- */
function openForm(k){
  var r=R(k);
  if(isW(k)){F={k:k,w:1,who:WHO,date:r.date||today(),st:r.st||'',ins:r.ins||'',note:r.note||'',phA:phTxt(r),spA:spTxt(r),wk:clone(r.wk||{}),open:'tm',_o:JSON.stringify(r)};WTK.forEach(function(x){F[x]=r[x]||''})}
  else{var sp=supOf(kS(k)),pk=KS(sp.id,kL(k)),p=D.pr[pk]||{};
  F={k:k,pk:pk,who:WHO,date:r.date||today(),st:r.st||'',ins:r.ins||'',note:r.note||'',phA:phTxt(r),spA:spTxt(r),_ph:r.ph||'',pr:{d50:p.d50||'',t50:p.t50||'',v50:p.v50||'',d100:p.d100||'',t100:p.t100||'',v100:p.v100||'',c1:p.c1||'',c2:p.c2||'',c3:p.c3||''},ck:ckGet(pk),open:'tm',_o:JSON.stringify(r),_p:JSON.stringify(p)};F._c=JSON.stringify(F.ck);
  TK.forEach(function(x){F[x]=r[x]||''})}
  if(!r.st&&!r.date)F.date=today();
  F._s0=JSON.stringify(draftSnap(F));
  var dr=MOB()?draftGet(k):null;
  if(dr&&JSON.stringify(dr.s)!==F._s0){
    var tm=new Date(dr.t||0);
    dlg('<h2 style="margin:0 0 8px;font-size:19px">'+E(fullName(k))+' 有還沒送出的內容</h2><div class="note" style="font-size:15px">這支手機在 '+(tm.getMonth()+1)+'/'+tm.getDate()+' '+pad(tm.getHours())+':'+pad(tm.getMinutes())+' 自動暫存了一份，要接著填嗎？</div><div class="grid" style="grid-template-columns:1fr 1.4fr;gap:10px;margin-top:14px"><button class="btn" style="min-height:54px" data-a="drNo" data-v="'+k+'">不用，重新填</button><button class="btn p" style="min-height:54px" data-a="drYes" data-v="'+k+'">接著填</button></div>');
    UI.drF=F;F=null;return;
  }
  drawForm();
}
function prSum(pr,n){var P=PRE(n);return pr.v100?'<span class="ok">100% 已加壓 '+E(pr.v100)+'T</span>':pr.v50?'<span style="color:#2563eb;font-weight:700">50% 已加壓 '+E(pr.v50)+'T</span>':'<span class="mu">尚未加壓（目標 '+P/2+'／'+P+'T）</span>'}
function prFields(pr,n){var P=PRE(n),row=function(lv,dk,vk,tg){var tk='t'+vk.slice(1);return'<div style="border:1px solid #e3e8e6;border-radius:8px;padding:8px;margin:6px 0"><b style="font-size:15px;color:#0b5f66">'+lv+'</b><div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:4px"><label class="lb">加壓日期<input class="in" type="date" data-p="'+dk+'" value="'+E(pr[dk])+'"></label><label class="lb">加壓時刻<span style="display:flex;gap:4px"><input class="in" type="time" data-p="'+tk+'" value="'+E(pr[tk])+'" style="flex:1;min-width:0"><button type="button" class="now" style="min-width:52px" data-a="pnow" data-v="'+tk+'">現在</button></span></label></div><label class="lb" style="margin-top:6px">實際讀值（T）<input class="in" inputmode="decimal" data-p="'+vk+'" value="'+E(pr[vk])+'" placeholder="目標 '+tg+'"></label></div>'};
  var cb=function(c,t){return'<label style="display:flex;gap:8px;align-items:center;font-size:15px;min-height:36px"><input type="checkbox" data-pc="'+c+'"'+(pr[c]?' checked':'')+' style="width:22px;height:22px"> '+t+'</label>'};
  return'<div class="note" style="margin-bottom:4px">依施工計畫：同排同步預壓，分兩階段（先 50%，檢查無異常後再加到 100%）。預壓值 '+LY(n).nm+' '+P+'T／支。</div>'+row('50%','d50','v50',P/2)+row('100%','d100','v100',P)+'<div id="prWarn">'+prWarn(pr,n)+'</div><div style="display:grid;gap:4px;margin-top:6px">'+cb('c1','千斤頂無漏油、固定牢靠')+cb('c2','同步同向分段加壓')+cb('c3','千斤頂錯開配置、保護匣螺栓鎖固')+'</div><div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#fff4e5;font-size:13px">'+calTxt()+'</div>'}
function prWarn(pr,n){var P=PRE(n),o=[],a=num(pr.v50),b=num(pr.v100);if(a!=null&&a<P/2)o.push('50% 讀值 '+a+'T 比目標 '+P/2+'T 少 '+(Math.round((P/2-a)*10)/10)+'T');if(b!=null&&b<P)o.push('100% 讀值 '+b+'T 比預壓值 '+P+'T 少 '+(Math.round((P-b)*10)/10)+'T');return o.length?'<div style="margin:6px 0;padding:8px 10px;border-radius:8px;background:#fef2f2;color:#b42318;font-weight:700;font-size:14px">⚠ '+o.join('；')+'，請確認是否壓力不足或填錯（還是可以儲存）</div>':''}
function drawForm(){
  if(F&&F.w)return drawWForm();
  var o=F,k=o.k,n=kL(k),r=R(k),sp=supOf(kS(k)),stx=stTxt(segStyle(k,today()).s),done=o.st==='done';
  var sec=function(id,t,sum,body){var on=o.open===id;return'<div class="sb"><button type="button" class="sec" data-a="fsec" data-v="'+id+'" aria-expanded="'+on+'"><span style="flex:1">'+t+'</span><span id="sum_'+id+'" style="font-size:13px">'+sum+'</span><span aria-hidden="true">'+(on?'▴':'▾')+'</span></button>'+(on?'<div style="padding:8px 12px 12px">'+body+'</div>':'')+'</div>'};
  var nT=TK.filter(function(x){return o[x]}).length;
  var tmBody=TS.map(function(x){return(x[2]?'<div style="font-size:13px;font-weight:700;color:#0b5f66;margin:10px 0 2px;display:flex;justify-content:space-between"><span>'+x[2]+'</span><span id="tot_'+x[0]+'">'+tot(o,x[3])+'</span></div>':'')+
    '<div class="trow" style="grid-template-columns:40px minmax(0,1fr) 52px 52px;gap:5px"><label for="f_'+x[0]+'" style="font-size:14px;color:#4a5a6b">'+x[1]+'</label><input id="f_'+x[0]+'" class="in" type="time" data-k="'+x[0]+'" value="'+E(o[x[0]])+'"><button type="button" class="now" data-a="tnow" data-v="'+x[0]+'">現在</button><button type="button" class="now clr" data-a="tclr" data-v="'+x[0]+'">清除</button></div>'}).join('')+
    '<div class="note" style="font-size:12px;margin-top:6px">按「現在」帶入目前時間；時間沒填完可以先「暫存」</div>';
  var stBody=
    ('<div class="ynbox'+(o.ins?' ok':'')+'" id="ynBox"><b style="font-size:16px">監造有沒有抽查這一段？</b>'+(o.ins?'':'<span style="color:#b42318;font-weight:700">（送出時必選）</span>')+'<div class="ynq"><button type="button" class="y'+(o.ins==='y'?' on':'')+'" data-a="fins" data-v="y">有抽查</button><button type="button" class="n'+(o.ins==='n'?' on':'')+'" data-a="fins" data-v="n">沒有抽查</button><button type="button" class="w'+(o.ins==='w'?' on':'')+'" data-a="fins" data-v="w">等整層完成後抽查</button></div><div class="note" style="font-size:12px;margin-top:4px">選了才能送出；之後發現選錯，打開這一段就能改（不用密碼）</div></div>')+
    (o.ins==='y'||r.ip==='1'?phBox():'');
  var html='<div style="background:#0b6b74;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="flex:1"><div style="font-size:13px;color:#fff">B基地・安全支撐-鋼支撐・'+LY(n).nm+'</div><div style="font-size:22px;font-weight:700;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'+E(segName(kS(k)))+' <span style="font-size:14px;font-weight:700;color:#0b5f66;background:#fff;border-radius:999px;padding:2px 10px">'+dirName(sp)+'・'+stx+'</span></div></div><button type="button" class="hb" data-a="hist1" style="min-height:40px">歷程</button><button type="button" data-a="x" aria-label="關閉" class="hb" style="width:44px;justify-content:center">✕</button></div>'+
    '<div style="padding:8px 16px;background:#eef7f6;font-size:13px;color:#1f3a55">'+LY(n).nm+' '+LY(n).gl+'・'+E(LY(n).spec)+'・預壓 '+PRE(n)+'T・<button class="lnk" data-a="sup" data-v="'+sp.id+'">整根 '+E(sp.name)+'（'+sp.segs.length+' 段）</button></div>'+
    (r.ip==='1'&&r.ins!=='y'?'<div style="margin:10px 16px 0;padding:8px 12px;background:#fff4e5;border-radius:8px;font-size:14px;font-weight:700;color:#7a4d00">⚠ 這一段是監造預定抽查</div>':'')+
    (r.st==='done'?'<div style="margin:10px 16px 0;padding:8px 12px;background:#fff4e5;border-radius:8px;font-size:13px">已完成：修改施工日期、狀態、已填的施工時刻需要管理者密碼（監造抽查、備註、空白的時刻、加壓與自主檢查欄位隨時可填）</div>':'')+
    '<div style="padding:12px 16px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="lb">施工日期<input class="in" type="date" data-k="date" value="'+E(o.date)+'"></label><label class="lb">填寫人<input class="in" id="fWho" data-k="who" value="'+E(o.who)+'" list="nml2"><datalist id="nml2">'+(D.nm||[]).map(function(x){return'<option value="'+E(x)+'">'}).join('')+'</datalist></label></div>'+
    '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">'+
    sec('tm','① 施工時刻（這一段）','<span class="mu">已填 '+nT+' / '+TK.length+'</span>',tmBody)+
    sec('pr','② 加壓（整根：'+E(sp.name)+'）',prSum(o.pr,n),prFields(o.pr,n))+
    sec('ck','③ 自主檢查（整根：'+E(sp.name)+'）',ckSum(o.ck,o.pr,n),spBox()+ckFields(o.ck,o.pr,n))+
    sec('st','④ 監造查驗',o.ins?'<span class="ok">'+insN(o)+'</span>':'<span class="mu">送出時必選</span>',stBody)+
    pdocBtn(o.k)+
    '<label class="lb">備註<textarea class="in" data-k="note">'+E(o.note)+'</textarea></label>'+
    '<div class="fbar">'+(MOB()?'<div class="note" id="autoS" style="font-size:12px;margin-bottom:6px;color:#0b5f66">'+(o._dr?'✓ 已自動暫存在這支手機':'填的內容會自動暫存在這支手機')+'</div>':'')+'<div class="grid" style="grid-template-columns:1fr 1fr 1.4fr;gap:8px"><button type="button" class="btn" style="min-height:48px" data-a="x">取消</button><button type="button" class="btn" style="min-height:48px" data-a="fsave" data-v="wip">暫存（施工中）</button><button type="button" class="btn p" style="min-height:48px" data-a="fsave" data-v="done">'+(r.st==='done'?'儲存':'送出（完成）')+'</button></div></div>'+
    '<div class="note" style="text-align:center;font-size:12px">時間沒填完可先「暫存」，這一段會標「施工中」・加壓、自主檢查以「整根支撐」記錄・每次修改都會記在歷程</div></div>';
  dlg(html,'f');
}
/* 圍苓一段的填寫視窗（v0.2；外觀照模擬圖：深灰色頂部） */
function drawWForm(){
  var o=F,k=o.k,n=kL(k),r=R(k),g=WSEG[kS(k)],sd=WS(g.sup),stx=stTxt(segStyle(k,today()).s);
  var sec=function(id,t,sum,body){var on=o.open===id;return'<div class="sb"><button type="button" class="sec" data-a="fsec" data-v="'+id+'" aria-expanded="'+on+'"><span style="flex:1">'+t+'</span><span id="sum_'+id+'" style="font-size:13px">'+sum+'</span><span aria-hidden="true">'+(on?'▴':'▾')+'</span></button>'+(on?'<div style="padding:8px 12px 12px">'+body+'</div>':'')+'</div>'};
  var tmBody=WTS.map(function(x){return(x[2]?'<div style="font-size:13px;font-weight:700;color:#0b5f66;margin:10px 0 2px;display:flex;justify-content:space-between"><span>'+x[2]+'</span><span id="tot_'+x[0]+'">'+tot(o,x[3])+'</span></div>':'')+
    '<div class="trow" style="grid-template-columns:40px minmax(0,1fr) 52px 52px;gap:5px"><label for="f_'+x[0]+'" style="font-size:14px;color:#4a5a6b">'+x[1]+'</label><input id="f_'+x[0]+'" class="in" type="time" data-k="'+x[0]+'" value="'+E(o[x[0]])+'"><button type="button" class="now" data-a="tnow" data-v="'+x[0]+'">現在</button><button type="button" class="now clr" data-a="tclr" data-v="'+x[0]+'">清除</button></div>'}).join('')+
    '<div class="note" style="font-size:12px;margin-top:6px">按「現在」帶入目前時間；時間沒填完可以先「暫存」</div>';
  var stBody='<div class="ynbox'+(o.ins?' ok':'')+'" id="ynBox"><b style="font-size:16px">監造有沒有抽查這一段圍苓？</b>'+(o.ins?'':'<span style="color:#b42318;font-weight:700">（送出時必選）</span>')+'<div class="ynq"><button type="button" class="y'+(o.ins==='y'?' on':'')+'" data-a="fins" data-v="y">有抽查</button><button type="button" class="n'+(o.ins==='n'?' on':'')+'" data-a="fins" data-v="n">沒有抽查</button><button type="button" class="w'+(o.ins==='w'?' on':'')+'" data-a="fins" data-v="w">等整層完成後抽查</button></div></div>'+(o.ins==='y'?phBox():'');
  var html='<div style="background:#344054;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="flex:1"><div style="font-size:13px">B基地・安全支撐-鋼支撐・'+LY(n).nm+'・<b>圍苓</b></div><div style="font-size:22px;font-weight:700;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'+E(segName(kS(k)))+' <span style="font-size:14px;color:#344054;background:#fff;border-radius:999px;padding:2px 10px">'+E(g.pos)+'・'+stx+'</span></div></div><button type="button" class="hb" data-a="hist1" style="min-height:40px">歷程</button><button type="button" data-a="x" aria-label="關閉" class="hb" style="width:44px;justify-content:center">✕</button></div>'+
    '<div style="padding:8px 16px;background:#f2f4f7;font-size:13px;color:#1f3a55">'+LY(n).nm+' '+LY(n).gl+'・'+E(LY(n).spec.split('・')[1]||'')+'・<b style="color:#b42318">背填混凝土 140 kgf/cm²</b>・<button class="lnk" data-a="wside" data-v="'+sd.id+'">整邊 '+E(sd.name)+'圍苓（'+sd.segs.length+' 段）</button></div>'+
    (r.st==='done'?'<div style="margin:10px 16px 0;padding:8px 12px;background:#fff4e5;border-radius:8px;font-size:13px">已完成：修改施工日期、狀態、已填的施工時刻、已填的自主檢查需要管理者密碼（監造抽查、備註、空白的欄位隨時可填）</div>':'')+
    '<div style="padding:12px 16px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="lb">施工日期<input class="in" type="date" data-k="date" value="'+E(o.date)+'"></label><label class="lb">填寫人<input class="in" id="fWho" data-k="who" value="'+E(o.who)+'" list="nml2"><datalist id="nml2">'+(D.nm||[]).map(function(x){return'<option value="'+E(x)+'">'}).join('')+'</datalist></label></div>'+
    '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">'+
    sec('tm','① 施工時刻（這一段圍苓）','<span class="mu">已填 '+WTK.filter(function(x){return o[x]}).length+' / '+WTK.length+'</span>',tmBody)+
    sec('wk','② 自主檢查（這一段圍苓）',wkSum(o.wk),wkFields(o.wk))+
    sec('st','③ 監造查驗',o.ins?'<span class="ok">'+insN(o)+'</span>':'<span class="mu">送出時必選</span>',stBody)+
    pdocBtn(o.k)+
    '<label class="lb">備註<textarea class="in" data-k="note">'+E(o.note)+'</textarea></label>'+
    '<div class="fbar">'+(MOB()?'<div class="note" id="autoS" style="font-size:12px;margin-bottom:6px;color:#0b5f66">'+(o._dr?'✓ 已自動暫存在這支手機':'填的內容會自動暫存在這支手機')+'</div>':'')+'<div class="grid" style="grid-template-columns:1fr 1fr 1.4fr;gap:8px"><button type="button" class="btn" style="min-height:48px" data-a="x">取消</button><button type="button" class="btn" style="min-height:48px" data-a="fsave" data-v="wip">暫存（施工中）</button><button type="button" class="btn p" style="min-height:48px" data-a="fsave" data-v="done">'+(r.st==='done'?'儲存':'送出（完成）')+'</button></div></div>'+
    '<div class="note" style="text-align:center;font-size:12px">'+E(sd.name)+'圍苓第 1 段在'+sd.first+'・時間沒填完可先「暫存」・每次修改都會記在歷程</div></div>';
  dlg(html,'f');
}
function segHist(k,H){
  var n=kL(k),sp=isW(k)?null:supOf(kS(k)),nm=fullName(k),sn=sp?LY(n).nm+' '+sp.name+'：':'\u0000',LS=['預排','取消預排','預定抽查','取消預定抽查'];
  var inList=function(t){var s=String(t).split(' → ')[0];return s.split('、').indexOf(nm)>=0};
  return H.filter(function(x){if(x[2]===nm)return true;if(x[2])return false;
    if(LS.indexOf(x[3])>=0)return inList(x[4]);
    if(x[3]==='申請資料'||x[3]==='送審資料')return String(x[4]).split('・').indexOf(nm)>=0;if((x[3]==='加壓'||x[3]==='自主檢查')&&String(x[4]).indexOf(sn)===0)return true;return false}).map(function(x){return x.concat([!x[2]&&(x[3]==='加壓'||x[3]==='自主檢查')?'整根':''])});
}
function histSeg(k){
  if(!k)return;var fromF=!!(F&&F.k===k&&document.querySelector('.dlg.f'));
  if(fromF){var w=document.getElementById('fWho');if(w)F.who=w.value}
  call({a:'hist',n:100000}).then(function(r){
    var L=segHist(k,r.h||[]),keep=fromF?F:null;
    dlg('<h2 style="margin:0 0 8px;font-size:18px">'+E(fullName(k))+' 歷程</h2><div class="note" style="max-height:60vh;overflow:auto;line-height:1.8">'+(L.length?L.map(function(x){return'<div><span class="mu">'+E(x[0])+'</span>　'+E(x[1])+'　'+(x[5]?'<span style="font-size:12px;font-weight:700;color:#0b5f66;background:#e3f1f0;border-radius:999px;padding:1px 7px">整根</span> ':'')+'<b>'+E(x[3])+'</b>　'+E(x[4])+'</div>'}).join(''):'（沒有紀錄）')+'</div><div class="bar" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-a="hback">'+(fromF?'回填報頁':'關閉')+'</button></div>');
    UI.keepF=keep;
  }).catch(function(e){toast(e.message)});
}
/* ---------- 文件編號、自檢判定（紀錄表、總表共用） ---------- */
function docNo(k){return((D.dn||{})[k]||{}).no||''}
function ckRes(k){var n=kL(k),pk=KS(supOf(kS(k)).id,n),c=(D.ck||{})[pk];if(!c||ckEmpty(c))return{t:'',pk:pk};var j=ckJudge(c,D.pr[pk]||{},n);return j.ng.length?{t:'ng',ng:j.ng,pk:pk}:j.pend.length?{t:'pend',pk:pk}:{t:'ok',pk:pk}}
function ckTxt(k){if(isW(k))return wkTxt(k);var c=ckRes(k);return c.t==='ng'?'不合格（'+c.ng.join('、')+'）':c.t==='ok'?'合格':c.t==='pend'?'未填完':''}
function ckCell(k){if(R(k).st!=='done')return'<td></td>';if(isW(k)){var t=wkTxt(k);return t?'<td class="'+(/不合格/.test(t)?'ng':t==='合格'?'ok':'mu')+'">'+E(t)+'</td>':'<td class="mu">未填</td>'}var c=ckRes(k);return c.t==='ng'?'<td><button class="lnk" style="color:#b42318;font-weight:700" data-a="ckDef" data-v="'+c.pk+'" title="'+E(c.ng.join('、'))+'">╳ 不合格</button></td>':c.t==='ok'?'<td class="ok">○ 合格</td>':c.t==='pend'?'<td class="mu">未填完</td>':'<td class="mu">未填</td>'}

/* ---------- 複製鋼支撐段落（貼日報） ---------- */
function segGroup(ks){var g={},ord=[];ks.sort(function(a,b){return kOrd(a)-kOrd(b)}).forEach(function(k){var id=kL(k)+':'+supOf(kS(k)).id;if(!g[id]){g[id]={n:kL(k),s:supOf(kS(k)),L:[]};ord.push(id)}g[id].L.push(SEG[kS(k)].k)});return ord.map(function(id){var x=g[id];return LY(x.n).nm+' '+x.s.name+' 第'+x.L.join('、')+'段'})}
function segText2(d){
  var all=allKeys(),dn=all.filter(function(k){var r=R(k);return r.st==='done'&&r.date&&r.date<=d}),td=all.filter(function(k){var r=R(k);return r.st==='done'&&r.date===d});
  var ins=all.filter(function(k){var r=R(k);return r.st==='done'&&r.ins==='y'&&r.date===d});
  return{w:td.length?'B基地-安全支撐工程-鋼支撐('+segGroup(td).join('、')+')施作('+dn.length+'/'+(NSEG*3)+')。':'',i:segGroup(ins).map(function(t){return'安全支撐工程-鋼支撐('+t+')施工查驗。'}).join('\n')};
}
function openSeg2(d){
  d=d||today();var s=segText2(d),y=addD(today(),-1);
  dlg('<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h2 style="margin:0;font-size:18px">複製鋼支撐段落</h2><button class="btn" data-a="x" aria-label="關閉">✕</button></div>'+
  '<div class="bar"><span class="note">日期</span><input type="date" class="btn" id="segD" value="'+d+'"><button class="btn" data-a="segDay" data-v="'+today()+'">今天</button><button class="btn" data-a="segDay" data-v="'+y+'">昨天</button></div>'+
  '<div class="fb" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>① 現場施工項目</b><button class="btn p" data-a="cpyS" data-v="w"'+(s.w?'':' disabled')+'>複製</button></div><div style="background:#f6f8f6;border-radius:8px;padding:8px 12px;font-size:14px">'+(s.w?E(s.w):'<span class="mu">（這天沒有完成，這段不會複製）</span>')+'</div></div>'+
  '<div class="fb" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>② 自主及申請查驗項目（材料&amp;施工）</b><button class="btn p" data-a="cpyS" data-v="i"'+(s.i?'':' disabled')+'>複製</button></div><div style="background:#f6f8f6;border-radius:8px;padding:8px 12px;font-size:14px;white-space:pre-line">'+(s.i?E(s.i):'<span class="mu">（這天沒有查驗，這段不會複製）</span>')+'</div></div>'+
  '<button class="btn" style="width:100%" data-a="cpyS" data-v="all"'+(s.w||s.i?'':' disabled')+'>兩段一起複製（只複製有內容的段落）</button>');
  document.getElementById('segD').onchange=function(){openSeg2(this.value)};
  UI.segD=d;
}

/* ---------- 總表／回報表（給主管看） ---------- */
function totBtn(){var pub=(D.s||{}).pub;return pub?'<a class="hb on" href="'+E(pub)+'" target="_blank" rel="noopener">傳送總表</a>':'<button class="hb on" data-a="tot">傳送總表</button>'}
var REP_HD=['層','支撐名稱','方向','段','狀態','施工日期','自檢判定','監造抽查','查驗日期','加壓50%(T)','加壓100%(T)','負責人','填寫人','最後更新','文件編號'];
function repTot(){return[REP_HD].concat(allKeys().sort(function(a,b){return kOrd(a)-kOrd(b)}).map(function(k){var r=R(k),s=supOf(kS(k)),p=prOf(k),dn=r.st==='done';return[LY(kL(k)).nm,s.name,dirName(s),'第'+SEG[kS(k)].k+'段',{done:'已完成',wip:'施工中'}[r.st]||(r.ip==='1'?'預定抽查':'未施工'),r.date||'',dn?ckTxt(k):'',dn?insN(r):'',dn&&r.ins==='y'?r.date||'':'',p.v50||'',p.v100||'',resp(k).join('、'),r.who||'',r.ts||'',docNo(k)]})).concat(wKeys().sort(function(a,b){return kOrd(a)-kOrd(b)}).map(function(k){var r=R(k),g=WSEG[kS(k)],dn=r.st==='done';return[LY(kL(k)).nm,WS(g.sup).name+'圍苓','圍苓','第'+g.k+'段',{done:'已完成',wip:'施工中'}[r.st]||'未施工',r.date||'',dn?wkTxt(k):'',dn?insN(r):'',dn&&r.ins==='y'?r.date||'':'','','',resp(k).join('、'),r.who||'',r.ts||'','']}))}
function repSups(){var o=[];[1,2,3].forEach(function(n){SUPS.forEach(function(s){if(supCnt(s,n).dn)o.push({n:n,s:s})})});return o}
function repSheet(n,s){
  var pk=KS(s.id,n),p=D.pr[pk]||{},c=(D.ck||{})[pk],j=c&&!ckEmpty(c)?ckJudge(c,p,n):null,P=PRE(n),cn=supCnt(s,n);
  var rows=[['B基地 安全支撐-鋼支撐　'+LY(n).nm+' '+s.name+'（'+dirName(s)+'，'+cn.tot+' 段，已完成 '+cn.dn+' 段）'],[],['整根資料'],
    ['加壓 50%','日期',p.d50||'','時刻',p.t50||'','讀值(T)',p.v50||'','目標(T)',P/2],
    ['加壓 100%','日期',p.d100||'','時刻',p.t100||'','讀值(T)',p.v100||'','目標(T)',P],
    ['自主檢查','實測高程 GL(M)',c?c.gl||'':'','判定',j?(j.ng.length?'不合格':j.pend.length?'未填完':'合格'):'未填','不合格項目',j?j.ng.join('、'):''],[],
    ['段','施工日期','架設開始','架設完成','狀態','負責人','監造抽查','查驗日期','文件編號','備註','填寫人','最後更新']];
  s.segs.forEach(function(g){var k=K(g.id,n),r=R(k),dn=r.st==='done';rows.push(['第'+g.k+'段',r.date||'',r.e0||'',r.e1||'',{done:'已完成',wip:'施工中'}[r.st]||(r.ip==='1'?'預定抽查':'未施工'),resp(k).join('、'),dn?insN(r):'',dn&&r.ins==='y'?r.date||'':'',docNo(k),r.note||'',r.who||'',r.ts||''])});
  return rows;
}
function repName(n,s){return('L'+n+' '+s.name).replace(/[\\\/?*\[\]:]/g,'').slice(0,31)}
function tblH(rows,head){var mx=rows.reduce(function(m,r){return Math.max(m,r.length)},0);return'<div class="tw" style="max-height:60vh"><table class="tbl" style="font-size:13px">'+rows.map(function(r,i){var t=(head&&i===0)?'th':'td',cells=r.slice();if(r.length===1&&mx>1)return'<tr><td colspan="'+mx+'" style="font-weight:700;background:#eef7f6">'+E(r[0])+'</td></tr>';if(!r.length)return'<tr><td colspan="'+mx+'" style="border:0;height:8px"></td></tr>';return'<tr>'+cells.map(function(v){return'<'+t+(t==='td'?' style="white-space:nowrap"':'')+'>'+E(v)+'</'+t+'>'}).join('')+'</tr>'}).join('')+'</table></div>'}
function openTot(sel){
  sel=sel||UI.totSel||'tot';UI.totSel=sel;var sp=repSups(),body;
  if(sel==='tot'){var T=repTot(),ly=UI.totLy||0;body='<div class="note" style="margin:6px 0">共 '+(T.length-1)+' 段（三層全部，包含未施工）。</div>'+tblH([T[0]].concat(T.slice(1).filter(function(r){return!ly||r[0]===LY(ly).nm})),true)}
  else{var x=sel.split(':'),f=sp.filter(function(o){return o.n===+x[0]&&o.s.id===x[1]})[0];body=f?tblH(repSheet(f.n,f.s),false):'<div class="note">這根還沒有完成的段。</div>'}
  dlg('<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0;font-size:18px">B基地鋼支撐回報表</h2><button class="btn" data-a="x" aria-label="關閉">✕</button></div>'+
  '<div class="rem" style="background:#eef5fb;margin-bottom:8px;font-size:13px">單機測試版：這裡直接顯示回報表的內容，可以下載成 Excel。正式版會自動建立 Google 試算表「B基地鋼支撐回報表」（總表＋每根完成的支撐一個分頁），送出、修改、產生 Word、清除時自動更新，「傳送總表」直接打開它。</div>'+
  '<div class="bar"><select class="btn" id="totSel" style="font-weight:700"><option value="tot"'+(sel==='tot'?' selected':'')+'>總表</option>'+sp.map(function(o){var v=o.n+':'+o.s.id;return'<option value="'+v+'"'+(sel===v?' selected':'')+'>分頁：'+LY(o.n).nm+' '+E(o.s.name)+'</option>'}).join('')+'</select>'+(sel==='tot'?'<select class="btn" id="totLy">'+lyOpts(UI.totLy||0,1)+'</select>':'')+'<div style="flex:1"></div><button class="btn p" data-a="totDl">下載回報表 (.xlsx)</button></div>'+body,'w');
  document.getElementById('totSel').onchange=function(){openTot(this.value)};
  var tl=document.getElementById('totLy');if(tl)tl.onchange=function(){UI.totLy=+this.value;openTot('tot')};
}
function dlRep(){
  var nm='B基地鋼支撐回報表_'+today();
  getXlsx().then(function(X){var wb=X.utils.book_new(),add=function(r,t){var ws=X.utils.aoa_to_sheet(r);ws['!cols']=REP_HD.map(function(){return{wch:14}});X.utils.book_append_sheet(wb,ws,t)};add(repTot(),'總表');repSups().forEach(function(o){add(repSheet(o.n,o.s),repName(o.n,o.s))});var out=X.write(wb,{bookType:'xlsx',type:'array'});dl(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),nm+'.xlsx');toast('已下載 '+nm+'.xlsx')})
  .catch(function(){toast('無法載入試算表元件（需要網路），請稍後再試',4000)});
}
function repCard(){var n=repSups().length;return'<div class="card"><h2 style="margin:0 0 8px;font-size:16px">回報表（給主管看）</h2><div class="note">「B基地鋼支撐回報表」＝總表（每段一列）＋每根完成的支撐一個分頁（整根的加壓、自主檢查，加上每段的施工時間）。目前有 '+n+' 根支撐有完成的段。<br>單機測試版：按「預覽回報表」看內容、可下載 Excel；正式版會自動建立 Google 試算表，送出、修改時自動更新，右上角「傳送總表」會直接打開它。</div><div class="bar" style="margin:10px 0 0"><button class="btn" data-a="tot">預覽回報表</button><button class="btn p" data-a="totDl">下載回報表 (.xlsx)</button></div></div>'}

/* ---------- 網址與連結 ---------- */
function lkCard(){var lk=(D.s||{}).links||{};return'<div class="card"><h2 style="margin:0 0 8px;font-size:16px">網址與連結</h2><label class="lb">連續壁網址（空白＝用目前的網址）<input class="in" id="lkWall" value="'+E(lk.wall||'')+'"></label><label class="lb" style="margin-top:8px">中間樁網址（空白＝連續壁網址加 ?w=pile）<input class="in" id="lkPile" value="'+E(lk.pile||'')+'"></label><label class="lb" style="margin-top:8px">「傳送總表」連結（空白＝打開網頁裡的回報表）<input class="in" id="pub" value="'+E((D.s||{}).pub||'')+'"></label><div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="saveLk">儲存</button></div></div>'}

/* ---------- 支撐圖底圖：替換／還原（每層各一張，存在這台裝置） ---------- */
function BGC(n){try{return JSON.parse(ls('steel_bg_L'+n)||'null')}catch(e){return null}}
function BGU(n){var c=BGC(n);return c&&c.data?c.data:BGS['L'+n]}
function bgCard(){var n=UI.bgLy||UI.layer;return'<div class="card"><h2 style="margin:0 0 8px;font-size:16px">支撐圖底圖</h2><div class="note">每層一張施工圖（整頁）。'+[1,2,3].map(function(l){var c=BGC(l);return LY(l).nm+'：'+(c?'替換的底圖（'+E(c.t)+'）':'內建底圖')}).join('；')+'。<br>替換時請用<b>同一張圖號的整頁施工圖</b>，新圖會放在原本整頁的位置，支撐線條照原本的座標畫。</div><div class="bar" style="margin:10px 0 0"><select class="btn" id="bgLy" aria-label="層">'+lyOpts(n)+'</select><button class="btn" data-a="bgRep">替換底圖</button><button class="btn" data-a="bgReset">還原內建底圖</button></div></div>'}
function bgReplace(n){
  withQ(function(k){
    var i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg';
    i.onchange=function(){var f=i.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){
      var mw=2000,sc=Math.min(1,mw/im.naturalWidth),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      var data=c.toDataURL('image/jpeg',0.8);needWho(function(){try{ls('steel_bg_L'+n,JSON.stringify({data:data,t:nowTs()}));if(!BGC(n))throw 0}catch(e){toast('這台裝置的儲存空間不夠，底圖沒有換成功',4000);return}IMGS[n]=null;send({a:'bglog',key:k,n:n},LY(n).nm+'底圖已替換').catch(function(e){toast(e.message)})})};im.src=rd.result};rd.readAsDataURL(f)};
    i.click();
  });
}

/* ---------- 手機自動暫存草稿 ---------- */
function draftK(k){return'steel_draft_'+k}
function draftGet(k){try{return JSON.parse(ls(draftK(k))||'null')}catch(e){return null}}
function draftSnap(o){var s={date:o.date,who:o.who,ins:o.ins,note:o.note,phA:o.phA,spA:o.spA,pr:o.pr,ck:o.ck,wk:o.wk};tkOf(o).forEach(function(x){s[x]=o[x]||''});return s}
function draftApply(d){if(!d||!d.s)return;var s=d.s;['date','who','ins','note'].forEach(function(x){if(s[x]!==undefined)F[x]=s[x]});tkOf(F).forEach(function(x){if(s[x]!==undefined)F[x]=s[x]});if(s.phA)F.phA=s.phA;if(s.spA)F.spA=s.spA;if(s.pr)F.pr=s.pr;if(s.ck)F.ck=s.ck;if(s.wk)F.wk=s.wk}
function draftSave(){if(!F||!F.k||F.sup||!MOB()||!document.querySelector('.dlg.f'))return;var w=document.getElementById('fWho');if(w)F.who=w.value;var s=draftSnap(F),j=JSON.stringify(s);if(j===F._s0){ls(draftK(F.k),null);return}ls(draftK(F.k),JSON.stringify({t:Date.now(),s:s}));var e=document.getElementById('autoS');if(e)e.textContent='✓ 已自動暫存在這支手機 '+nowHM()}
['input','change'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(draftSave,0)})});
document.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('.dlg.f'))setTimeout(draftSave,0)});

function openImgSrc(src){var v=document.createElement('div');v.id='imgView';v.className='iv';v.innerHTML='<div class="ivBar"><span>照片</span><button class="ivX" data-a="ivX">✕ 關閉</button></div><div class="ivBody"><img alt="照片" src="'+src+'"></div>';document.body.appendChild(v);v.querySelector('.ivBody img').onclick=function(){this.classList.toggle('big')}}
function saveForm(mode){
  var o=F;if(mode)o.st=mode;var w=(document.getElementById('fWho').value||'').trim().slice(0,20);
  if(!w){toast('請填「填寫人」');return}
  if(!o.date){toast('請填施工日期');return}
  if(o.st==='done'&&!o.ins){o.open='st';drawForm();toast('請選擇監造有沒有抽查',3500);var b=document.getElementById('ynBox');if(b)b.scrollIntoView({block:'center'});return}
  WHO=w;ls('steel_who',w);
  var oldP=JSON.parse(o._p||'{}'),prCh=!o.w&&['d50','t50','v50','d100','t100','v100','c1','c2','c3'].some(function(x){return String(oldP[x]||'')!==String(o.pr[x]||'')});
  var k=o.k,dn={},go=function(key){
    /* 已經存成功的部分（dn）重試時不再送，避免歷程同一次修改記兩筆 */
    var sd={date:o.date,st:o.st,ins:o.st==='done'?o.ins:'',note:o.note,ph:o.phA.join('、'),sp:(o.spA||[]).join('、')};tkOf(o).forEach(function(x){sd[x]=o[x]||''});if(o.w)sd.wk=o.wk;var p=Promise.resolve();
    if(!dn.s)p=p.then(function(){return send({a:'save',k:k,d:sd,key:key}).then(function(){dn.s=1})});
    if(prCh&&!dn.p)p=p.then(function(){return send({a:'pr',k:o.pk,d:o.pr,key:key}).then(function(){dn.p=1})});
    if(!o.w&&JSON.stringify(o.ck)!==o._c&&!dn.c)p=p.then(function(){return send({a:'ck',k:o.pk,d:o.ck,key:key}).then(function(){dn.c=1})});
    p.then(function(){ls(draftK(k),null);UI.sheet=null;closeDlg();toast(segName(kS(k))+(o.st==='wip'?' 已暫存（施工中）':' 已儲存'))}).catch(function(e){
      if(/管理密碼/.test(e.message)&&!key){UI.adm='';var keep=F;withAdm(function(kk){F=keep;go(kk)});return}
      toast(e.message,4000);if(F&&!document.querySelector('.dlg.f'))drawForm();
    });
  };
  go(UI.adm||'');
}

/* ---------- 點支撐名稱：整根 ---------- */
function openSup(id,n){
  if(n&&n!==UI.layer){UI.layer=n;ls('steel_layer',n);render()}
  var s=SUP(id),pk=KS(id),p=D.pr[pk]||{};
  UI.supDlg=id;UI.sheet=null;
  F={sup:id,pk:pk,pr:{d50:p.d50||'',t50:p.t50||'',v50:p.v50||'',d100:p.d100||'',t100:p.t100||'',v100:p.v100||'',c1:p.c1||'',c2:p.c2||'',c3:p.c3||''},_p:JSON.stringify(p),ck:ckGet(pk),sel:[],who:WHO,date:today(),st:'done',ins:''};F._c=JSON.stringify(F.ck);
  drawSup();
}
function drawSup(){
  var o=F,s=SUP(o.sup),c=supCnt(s),t=today();
  var chips=s.segs.map(function(g){var k=K(g.id),p=segStyle(k,t),on=o.sel.indexOf(k)>=0;
    return'<button type="button" class="sgc" data-a="sgPick" data-v="'+k+'" title="'+E(stTxt(p.s))+'" style="background:'+p.bg+';border:'+(p.bw>1.5?3:1.5)+'px '+(p.dash?'dashed':'solid')+' '+(p.bd==='#ffffff'?p.bg:p.bd)+';color:'+(p.s==='done'||p.s==='today'?'#fff':'#1b2a3a')+(on?';outline:3px solid #d92d20;outline-offset:2px':'')+'">'+g.k+'</button>'}).join('');
  var todo=s.segs.filter(function(g){return R(K(g.id)).st!=='done'}).length;
  var html='<div style="background:#0b6b74;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="flex:1"><div style="font-size:13px">B基地・安全支撐-鋼支撐・'+LY().nm+'・整根支撐</div><div style="font-size:22px;font-weight:700">'+E(s.name)+' <span style="font-size:14px;color:#0b5f66;background:#fff;border-radius:999px;padding:2px 10px">'+dirName(s)+'・'+s.segs.length+' 段・完成 '+c.dn+'</span></div></div><button type="button" data-a="x" aria-label="關閉" class="hb" style="width:44px;justify-content:center">✕</button></div>'+
    '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">'+
    '<div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">各段狀態</span><span style="font-size:13px" class="mu">'+(s.dir==='v'?'第 1 段在北邊（圖上方）':'第 1 段在西邊（圖左邊）')+'</span></div><div style="padding:8px 12px 12px"><div class="note" style="margin-bottom:6px">點數字＝勾選要一起登記的段（紅框），到最下面「一起登記」；要看單一段的內容，用下面的「打開」。</div><div class="chips">'+chips+'</div>'+
    '<div class="bar" style="margin:8px 0 0">'+(todo?'<button class="btn" data-a="sgAll">勾選未完成的 '+todo+' 段</button>':'<span class="ok" style="align-self:center">✓ 全部段已完成</span>')+'<button class="btn" data-a="sgNone">全部取消</button>'+(o.sel.length===1?'<button class="btn" data-a="open" data-v="'+o.sel[0]+'">打開第 '+SEG[kS(o.sel[0])].k+' 段</button>':'')+'</div></div></div>'+
    '<div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">加壓（整根）</span><span style="font-size:13px">'+prSum(o.pr,UI.layer)+'</span></div><div style="padding:8px 12px 12px">'+prFields(o.pr,UI.layer)+'<div class="bar" style="justify-content:flex-end;margin:6px 0 0"><button class="btn p" data-a="prsave">儲存加壓</button></div></div></div>'+
    '<div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">自主檢查（整根）</span><span style="font-size:13px" id="sum_ck">'+ckSum(o.ck,o.pr,UI.layer)+'</span></div><div style="padding:8px 12px 12px">'+ckFields(o.ck,o.pr,UI.layer)+'<div class="bar" style="justify-content:flex-end;margin:6px 0 0"><button class="btn p" data-a="cksave">儲存自主檢查</button></div></div></div>'+
    (o.sel.length?bulkBox():'')+
    segDocList(s)+
    '<div class="bar" style="justify-content:flex-end"><button class="btn" data-a="x">關閉</button></div></div>';
  dlg(html,'f');
}
/* 點「北側圍苓」等名稱：整邊（各段狀態、一起登記；照整根支撐的做法） */
function openWSide(id){UI.sheet=null;F={side:id,sel:[],who:WHO,date:today(),st:'done',ins:''};drawWSide()}
function drawWSide(){
  var o=F,sd=WS(o.side),t=today(),dn=sd.segs.filter(function(g){return R(K(g.id)).st==='done'}).length;
  var chips=sd.segs.map(function(g){var k=K(g.id),p=segStyle(k,t),on=o.sel.indexOf(k)>=0;
    return'<button type="button" class="sgc" data-a="sgPick" data-v="'+k+'" title="'+E(g.pos+'・'+stTxt(p.s))+'" style="background:'+p.bg+';border:2.5px solid '+(p.s==='wip'?'#2563eb':'#475467')+';color:'+(p.s==='done'||p.s==='today'?'#fff':'#1b2a3a')+(on?';outline:3px solid #d92d20;outline-offset:2px':'')+'">'+g.k+'</button>'}).join('');
  var todo=sd.segs.length-dn;
  dlg('<div style="background:#344054;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="flex:1"><div style="font-size:13px">B基地・安全支撐-鋼支撐・'+LY().nm+'・整邊圍苓</div><div style="font-size:22px;font-weight:700">'+E(sd.name)+'圍苓 <span style="font-size:14px;color:#344054;background:#fff;border-radius:999px;padding:2px 10px">'+sd.segs.length+' 段・完成 '+dn+'</span></div></div><button type="button" data-a="x" aria-label="關閉" class="hb" style="width:44px;justify-content:center">✕</button></div>'+
    '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px"><div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">各段狀態</span><span style="font-size:13px" class="mu">第 1 段在'+sd.first+'</span></div><div style="padding:8px 12px 12px"><div class="note" style="margin-bottom:6px">點數字＝勾選要一起登記的段（紅框）；要填時刻、自主檢查，用「打開」單一段。</div><div class="chips">'+chips+'</div>'+
    '<div class="bar" style="margin:8px 0 0">'+(todo?'<button class="btn" data-a="sgAll">勾選未完成的 '+todo+' 段</button>':'<span class="ok" style="align-self:center">✓ 全部段已完成</span>')+'<button class="btn" data-a="sgNone">全部取消</button>'+(o.sel.length===1?'<button class="btn" data-a="open" data-v="'+o.sel[0]+'">打開第 '+WSEG[kS(o.sel[0])].k+' 段</button>':'')+'</div></div></div>'+
    (o.sel.length?bulkBox():'')+'<div class="bar" style="justify-content:flex-end"><button class="btn" data-a="x">關閉</button></div></div>','f');
}
function bulkBox(){var o=F;return '<div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">一起登記 '+o.sel.length+' 段</span></div><div style="padding:8px 12px 12px"><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px"><label class="lb">施工日期<input class="in" type="date" id="bDate" value="'+E(o.date)+'"></label><label class="lb">填寫人<input class="in" id="bWho" data-k="who" value="'+E(o.who)+'"></label></div>'+
      '<div class="stb" style="margin-top:10px"><button type="button" class="wip'+(o.st==='wip'?' on':'')+'" data-a="bst" data-v="wip">施工中</button><button type="button" class="done'+(o.st==='done'?' on':'')+'" data-a="bst" data-v="done">完成</button></div>'+
      (o.st==='done'?'<div class="ynbox'+(o.ins?' ok':'')+'" id="ynBox" style="margin-top:10px"><b style="font-size:16px">監造有沒有抽查這 '+o.sel.length+' 段？</b>'+(o.ins?'':'<span style="color:#b42318;font-weight:700">（必選）</span>')+'<div class="ynq"><button type="button" class="y'+(o.ins==='y'?' on':'')+'" data-a="bins" data-v="y">有抽查</button><button type="button" class="n'+(o.ins==='n'?' on':'')+'" data-a="bins" data-v="n">沒有抽查</button><button type="button" class="w'+(o.ins==='w'?' on':'')+'" data-a="bins" data-v="w">等整層完成後抽查</button></div></div>':'')+
      '<div class="bar" style="justify-content:flex-end;margin:10px 0 0"><button class="btn p" data-a="bsave">登記這 '+o.sel.length+' 段</button></div></div></div>'}
function reSup(){if(F&&F.side)drawWSide();else drawSup()}
function bulkSave(){
  var o=F,w=(document.getElementById('bWho').value||'').trim().slice(0,20);o.date=document.getElementById('bDate').value;
  if(!w){toast('請填「填寫人」');return}if(!o.date){toast('請填施工日期');return}
  if(o.st==='done'&&!o.ins){reSup();toast('請選擇監造有沒有抽查',3500);return}
  WHO=w;ls('steel_who',w);var ks=o.sel.slice();
  var go=function(key){send({a:'save',ks:ks,d:{date:o.date,st:o.st,ins:o.st==='done'?o.ins:''},key:key},'已登記 '+ks.length+' 段').then(function(){if(F&&(F.sup||F.side)){F.sel=[];F.ins='';reSup()}}).catch(function(e){
    if(/管理密碼/.test(e.message)&&!key){var keep=F;withAdm(function(kk){F=keep;go(kk)});return}toast(e.message,4000)})};
  go(UI.adm||'');
}
function prSave(){
  var o=F,P=o.pr;if(!P.v50&&!P.v100&&!P.d50&&!P.d100&&!P.c1&&!P.c2&&!P.c3){toast('請先填加壓日期或讀值');return}
  var go=function(key){needWho(function(){send({a:'pr',k:o.pk,d:P,key:key},'已儲存加壓').then(function(){if(F&&F.sup){F._p=JSON.stringify(P);drawSup()}}).catch(function(e){
    if(/管理密碼/.test(e.message)&&!key){var keep=F;withAdm(function(kk){F=keep;go(kk)});return}toast(e.message,4000)})})};
  go(UI.adm||'');
}

/* ---------- 施工安排：選組員＋勾段排順序（照中間樁） ---------- */
var OTH='<option value="__o">其他人…（自己輸入）</option>';
function prevCrew(d){for(var i=1;i<=7;i++){var p=addD(d,-i);if((CREW()[p]||[]).length)return{d:p,m:CREW()[p]}}return null}
function fillPrev(d,pre){var p=prevCrew(d);if(!p){toast('前 7 天都沒有組員資料');return}[0,1,2].forEach(function(i){var s=document.getElementById(pre+i);if(s){s.value=p.m[i]||'';s.dispatchEvent(new Event('change'))}});toast('已帶入 '+md(p.d)+' 的組員')}
function planDlg(d){
  var m=CREW()[d]||[],sb=SUB()[d]||{},names=crewNames(),cur=curKeys().filter(function(k){return D.pl[k]===d&&R(k).st!=='done'&&R(k).st!=='wip'}),sel=cur.slice(),q='';
  var opt=function(c,skip){return'<option value="">（不選）</option>'+names.filter(function(n){return!skip||!offOn(n,d)}).map(function(n){return'<option value="'+E(n)+'"'+(c===n?' selected':'')+'>'+E(n)+(offOn(n,d)?'（休假）':'')+'</option>'}).join('')+OTH};
  dlg('<h2 style="margin:0 0 6px;font-size:18px">'+md(d)+'（'+wd(d)+'）施工安排・'+LY().nm+'</h2>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap">'+[0,1,2].map(function(i){return'<div style="flex:1;min-width:150px;padding:6px;border:1px solid #e3e8e6;border-radius:8px"><label>組員'+(i+1)+'<br><select class="in" id="pd'+i+'">'+opt(m[i])+'</select></label><div id="pdw'+i+'" style="display:none;margin-top:4px"><label style="color:#9a3412">↳ 代理人<br><select class="in" id="ps'+i+'">'+opt(sb[m[i]],true)+'</select></label></div></div>'}).join('')+'</div>'+
    '<div style="margin-top:6px"><button class="btn" data-x="prevC" data-v="'+d+'" data-p="pd">沿用前一天組員</button></div><div style="margin-top:10px"><b>勾選要施工的段（依勾選順序＝施工順序）</b> <input class="in" id="pq" placeholder="搜尋支撐，例：Y2、X3" style="max-width:200px"></div><div id="pord" class="note" style="margin:4px 0"></div><div id="popts" style="max-height:300px;overflow:auto"></div>'+
    '<div id="pdWarn" style="color:#b42318;font-weight:700;min-height:20px"></div><div class="bar" style="justify-content:flex-end"><button class="btn" data-a="x">取消</button><button class="btn p" id="pdOk">儲存安排</button></div>','w');
  var g=function(id){return document.getElementById(id).value};
  var drawP=function(){
    var qq=q.replace(/\s/g,'').replace(/[~〜-]/g,'～').toUpperCase();
    document.getElementById('popts').innerHTML=SUPS.filter(function(s){return!qq||s.name.replace(/\s/g,'').toUpperCase().indexOf(qq)>=0}).map(function(s){
      var ks=s.segs.map(function(x){return K(x.id)}).filter(function(k){var r=R(k);return r.st!=='done'&&r.st!=='wip'});if(!ks.length)return'';
      var ns=ks.filter(function(k){return sel.indexOf(k)>=0}).length;
      return'<details class="supg"'+(ns||qq?' open':'')+'><summary>'+dirName(s)+' '+E(s.name)+' <span class="mu">（可排 '+ks.length+' 段'+(ns?'・已勾 '+ns:'')+'）</span><button type="button" class="btn" style="min-height:30px;margin-left:auto" data-pall="'+s.id+'">整根勾選</button></summary><div class="popts">'+
        ks.map(function(k){var i=sel.indexOf(k),o=D.pl[k]&&D.pl[k]!==d?' <small class="mu">（已排 '+md(D.pl[k])+'）</small>':'';return'<label class="pop'+(i>=0?' on':'')+'"><input type="checkbox" data-pid="'+k+'"'+(i>=0?' checked':'')+'> 第'+SEG[kS(k)].k+'段'+(i>=0?' ・'+(i+1):'')+o+'</label>'}).join('')+'</div></details>'}).join('')||'<div class="mu">沒有可排的段</div>';
    document.getElementById('pord').textContent='施工順序：'+(sel.length?segListTxt(sel).join(' → '):'尚未選擇');
    document.querySelectorAll('#popts input[data-pid]').forEach(function(c){c.onchange=function(){var id=c.getAttribute('data-pid');sel=sel.filter(function(x){return x!==id});if(c.checked)sel.push(id);drawP()}});
    document.querySelectorAll('#popts [data-pall]').forEach(function(b){b.onclick=function(e){e.preventDefault();var s=SUP(b.getAttribute('data-pall'));s.segs.forEach(function(x){var k=K(x.id),r=R(k);if(r.st!=='done'&&r.st!=='wip'&&sel.indexOf(k)<0)sel.push(k)});drawP()}});
  };
  var chk=function(){var v=[0,1,2].map(function(i){return g('pd'+i)}),w=[];
    v.forEach(function(n,i){var on=n&&offOn(n,d);document.getElementById('pdw'+i).style.display=on?'block':'none';if(on&&!g('ps'+i))w.push(n+' 當天休假，請選代理人')});
    var eff=v.map(function(n,i){return n&&offOn(n,d)&&g('ps'+i)?g('ps'+i):n}).filter(Boolean),dup=eff.length!==new Set(eff).size;
    document.getElementById('pdWarn').textContent=dup?'同一個人出現兩次（含代理人），請調整':w.join('；');return!dup};
  [0,1,2].forEach(function(i){document.getElementById('pd'+i).onchange=chk;document.getElementById('ps'+i).onchange=chk});
  document.getElementById('pq').oninput=function(){q=this.value;drawP()};drawP();chk();
  document.getElementById('pdOk').onclick=function(){
    if(!chk())return;
    var mm=[],ss={};[0,1,2].forEach(function(i){var n=g('pd'+i);if(!n)return;mm.push(n);if(offOn(n,d)&&g('ps'+i))ss[n]=g('ps'+i)});
    needWho(function(){
      var p=send({a:'crew',key:UI.adm,dt:d,m:mm,sub:ss});
      p=p.then(function(){var gone=cur.filter(function(k){return sel.indexOf(k)<0});return gone.length?send({a:'plan',ks:gone,dt:''}):0}).then(function(){return sel.length?send({a:'plan',ks:sel,dt:d}):0});
      p.then(function(){closeDlg();render();toast('已儲存 '+md(d)+' 施工安排')}).catch(function(e){toast(e.message)});
    });
  };
}


/* ---------- 自主檢查、施工前檢查、預壓計（依施工計畫表 6-8.5、施工圖第 8 頁） ---------- */
var GLV=[null,-1.50,-5.05,-8.35],GLTOL=20;
var TH={1:[70,90,190],2:[95,120,190],3:[60,75,190]};
function glTxt(n){return'GL'+GLV[n].toFixed(2)+'M'}
function PCD(){var p=(D&&D.pc)||{};return{gl:p.gl||{},mat:p.mat||[],cal:p.cal||{},pg:p.pg||[]}}
function GRD(){return(D&&D.gr)||{}}
function glDiff(n,v){var m=num(v);return m==null?null:Math.round(Math.abs(m-GLV[n])*1000)}
function calLeft(){var d=PCD().cal.d;if(!d)return null;var a=new Date(+d.slice(0,4)+1,+d.slice(5,7)-1,+d.slice(8,10)),b=new Date(+today().slice(0,4),+today().slice(5,7)-1,+today().slice(8,10));return Math.round((a-b)/864e5)}
function calTxt(){var l=calLeft();if(l==null)return'<span style="color:#b42318">🔧 壓力錶校正日期還沒登記（管理頁）</span>';return'🔧 壓力錶校正：'+roc(PCD().cal.d)+'（'+(l<0?'<b style="color:#b42318">已過期 '+(-l)+' 天</b>':l<=30?'<b style="color:#b45309">還剩 '+l+' 天到期</b>':'還剩 '+l+' 天')+'）'}
function grJudge(n,v){var t=TH[n],x=num(v);if(x==null)return['#94a3b8','未填',0];return x>=t[2]?['#7f1d1d','行動值',3]:x>=t[1]?['#b42318','警戒值',2]:x>=t[0]?['#b45309','注意值',1]:['#15803d','正常',0]}
function grLast(){var g=GRD(),ds=Object.keys(g).sort();return ds.length?{d:ds[ds.length-1],v:g[ds[ds.length-1]]}:null}
function pgList(){var pg=PCD().pg,o=[];for(var i=0;i<12;i++){var x=pg[i]||{};o.push({no:'P'+(i+1),n:+x.n||0,sup:x.sup||''})}return o}
function pgPos(g){return g.n&&SUP(g.sup)?LY(g.n).nm+' '+SUP(g.sup).name:'<span class="mu">（位置未設定）</span>'}

/* --- 自主檢查（照中間樁：放在填寫視窗，只填現場能給的項目，自動判定；整根一份） --- */
/* [代號, 項目, 標準, 可以勾「／」（沒有這項）] */
var CKI=[['fix','支撐型鋼安裝','與中間樁固定',0],['jp','接合板','孔位與圖面一致',0],['jk','千斤頂','無漏油、固定牢靠',0],['bt','螺栓','螺栓鎖固',0],['ap','支撐系統外觀','完整無變形或脫落',0],['tri','三角托架','與支撐接續後水平一致（沒有可勾／）',1],['br','斜撐','架設正確及牢固（沒有可勾／）',1]];
function GLT(){return+((D&&D.s&&D.s.gltol)||GLTOL)}
function ckGet(pk){var c=(D&&D.ck&&D.ck[pk])||{};return{gl:c.gl||'',it:clone(c.it||{})}}
function ckEmpty(ck){return!ck.gl&&!CKI.some(function(c){return(ck.it||{})[c[0]]})}
function ckJudge(ck,pr,n,tol,pre){var ng=[],pend=[],it=ck.it||{},d=glDiff(n,ck.gl);tol=tol||GLT();pre=pre||PRE(n);
  if(d==null)pend.push('安全支撐高程');else if(d>tol)ng.push('安全支撐高程');
  CKI.forEach(function(c){var v=it[c[0]];if(!v)pend.push(c[1]);else if(v==='x')ng.push(c[1])});
  var b=num((pr||{}).v100);if(b==null)pend.push('安全支撐加壓');else if(b<pre)ng.push('安全支撐加壓');
  return{ng:ng,pend:pend}}
function ckSum(ck,pr,n){var j=ckJudge(ck,pr,n);return j.ng.length?'<span class="ng">'+j.ng.length+' 項不合格</span>':ckEmpty(ck)?'<span class="mu">尚未填寫</span>':'<span class="ok">目前合格</span>'}
function ckJt(j){return j===null?'<span class="mu">未填</span>':j?'<span class="ok">○ 合格</span>':'<span class="ng">╳ 不合格</span>'}
function ckGlJ(ck,n){var d=glDiff(n,ck.gl);return d==null?ckJt(null):ckJt(d<=GLT())+' <span class="mu" style="font-size:12px">差 '+d+'mm</span>'}
function ckPrJ(pr,n){var b=num((pr||{}).v100);return b==null?'<span class="mu">還沒有 100% 讀值</span>':ckJt(b>=PRE(n))+' <span class="mu" style="font-size:12px">100% '+E(pr.v100)+'T</span>'}
function ckBad(on){return'border:1.5px solid '+(on?'#b42318':'#d5dbd6')+';background:'+(on?'#fef2f2':'#fff')+';border-radius:10px;padding:8px 10px;margin-bottom:8px'}
function ckRow(c,ck){var v=(ck.it||{})[c[0]],b=function(t,val,col){var on=v===val;return'<button type="button" data-a="ckOx" data-v="'+c[0]+'|'+val+'" aria-pressed="'+on+'" aria-label="'+c[1]+' '+t+'" style="min-width:44px;min-height:42px;border-radius:8px;border:2px solid '+col+';background:'+(on?col:'#fff')+';color:'+(on?'#fff':col)+';font-size:18px;font-weight:700;cursor:pointer">'+t+'</button>'};
  return'<div id="ckr_'+c[0]+'" style="'+ckBad(v==='x')+';display:flex;align-items:center;gap:8px"><div style="flex:1"><b>'+c[1]+'</b><div class="note" style="font-size:12px">標準：'+c[2]+'</div></div><div style="display:flex;gap:6px">'+b('○','o','#15803d')+b('╳','x','#b42318')+(c[3]?b('／','/','#64748b'):'')+'</div></div>'}
function ckOxUpd(key){var c=CKI.filter(function(q){return q[0]===key})[0],el=document.getElementById('ckr_'+key);if(!c||!el)return;el.outerHTML=ckRow(c,F.ck);var sc=document.getElementById('sum_ck');if(sc)sc.innerHTML=ckSum(F.ck,F.pr,F.k?kL(F.k):UI.layer)}
function ckFields(ck,pr,n){
  var bad=function(on){return'border:1.5px solid '+(on?'#b42318':'#d5dbd6')+';background:'+(on?'#fef2f2':'#fff')+';border-radius:10px;padding:8px 10px;margin-bottom:8px'};
  var d=glDiff(n,ck.gl);
  var gl='<div id="b_ckgl" style="'+bad(d!=null&&d>GLT())+'"><div style="display:flex;justify-content:space-between;align-items:baseline"><label for="f_ckgl" style="font-weight:700">安全支撐高程</label><span id="ck_gl">'+ckGlJ(ck,n)+'</span></div><div class="note" style="font-size:12px;margin:2px 0 6px">標準：'+glTxt(n)+'（±'+GLT()+'mm）</div><div style="display:flex;align-items:center;gap:8px"><span class="mu">GL</span><input id="f_ckgl" class="in" inputmode="decimal" data-ck="gl" value="'+E(ck.gl)+'" placeholder="例：'+GLV[n].toFixed(2)+'"><span class="mu">M</span></div></div>';
  var ox=function(c){return ckRow(c,ck)};
  var b100=num((pr||{}).v100);
  var prb='<div style="'+bad(b100!=null&&b100<PRE(n))+'"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>安全支撐加壓</b><span id="ck_pr">'+ckPrJ(pr,n)+'</span></div><div class="note" style="font-size:12px;margin-top:2px">標準：'+PRE(n)+' T／支・照「② 加壓」的 100% 讀值自動判定，不用另外填</div></div>';
  return'<div class="note" style="margin-bottom:6px">只填現場量得到、看得到的項目；○ 合格・╳ 不合格・／ 沒有這一項。不合格會在首頁提醒，可複製文字貼到「缺失改善追蹤表」。</div>'+gl+CKI.map(ox).join('')+prb;
}
function ckGlUpd(){var n=F.k?kL(F.k):UI.layer,j=document.getElementById('ck_gl'),b=document.getElementById('b_ckgl'),sc=document.getElementById('sum_ck'),d=glDiff(n,F.ck.gl);
  if(j)j.innerHTML=ckGlJ(F.ck,n);if(b){b.style.borderColor=d!=null&&d>GLT()?'#b42318':'#d5dbd6';b.style.background=d!=null&&d>GLT()?'#fef2f2':'#fff'}if(sc)sc.innerHTML=ckSum(F.ck,F.pr,n)}
/* 已填過、目前不合格的整根 */
function ckNg(){var o=[];[1,2,3].forEach(function(n){SUPS.forEach(function(s){var pk=KS(s.id,n),c=(D.ck||{})[pk];if(!c||ckEmpty(c))return;var j=ckJudge(c,D.pr[pk]||{},n);if(j.ng.length)o.push({pk:pk,n:n,s:s,c:c,ng:j.ng})})});return o}
/* 統計：本週整根完成的支撐＝自主檢查份數（一根一份） */
function ckWeek(a,b){var n0=0,ng=0;[1,2,3].forEach(function(n){SUPS.forEach(function(s){var ds=s.segs.map(function(g){var r=R(K(g.id,n));return r.st==='done'?r.date:''});if(ds.some(function(x){return!x}))return;var last=ds.sort().pop();if(last<a||last>b)return;n0++;var pk=KS(s.id,n);if(ckJudge((D.ck||{})[pk]||{},D.pr[pk]||{},n).ng.length)ng++})});return{n:n0,ng:ng}}
function ckText(pk){var n=kL(pk),s=SUP(kS(pk)),c=(D.ck||{})[pk]||{},pr=D.pr[pk]||{},j=ckJudge(c,pr,n),parts=[];
  j.ng.forEach(function(x){
    if(x==='安全支撐高程')parts.push('安全支撐高程 實測 GL'+c.gl+'M（標準 '+glTxt(n)+'±'+GLT()+'mm，差 '+glDiff(n,c.gl)+'mm）');
    else if(x==='安全支撐加壓')parts.push('安全支撐加壓 100% '+pr.v100+'T（標準 ≥'+PRE(n)+'T）');
    else{var it=CKI.filter(function(q){return q[1]===x})[0];parts.push(x+'不合格（標準：'+(it?it[2].replace(/（沒有可勾／）/,''):'')+'）')}});
  return parts.length?'B基地安全支撐工程-鋼支撐 '+LY(n).nm+' '+(s?s.name:'')+'（'+roc(String(c.ts||today()).slice(0,10))+'）自主檢查不合格：'+parts.join('；')+'。':''}
function ckDef(pk){var n=kL(pk),s=SUP(kS(pk));dlg('<h2 style="margin:0 0 8px;font-size:18px">'+LY(n).nm+' '+E(s?s.name:'')+' 自主檢查不合格</h2><div class="note">複製這段文字，貼到「缺失改善追蹤表」。改善後打開這根支撐，把自主檢查改成 ○。</div><textarea class="in" id="defT" style="min-height:110px;margin:8px 0">'+E(ckText(pk))+'</textarea><div class="bar" style="justify-content:flex-end;margin:0"><button class="btn" data-a="x">關閉</button><button class="btn" data-a="sup" data-v="'+(s?s.id:'')+'" data-l="'+n+'">打開這根支撐</button><button class="btn p" data-a="ckCopy">複製</button></div>')}
function ckSave(){
  var o=F;if(ckEmpty(o.ck)){toast('請先填高程或勾選檢查結果');return}var gv=o.ck.gl;if(gv&&num(gv)==null){toast('高程要填數字，例如 -1.49');return}
  var go=function(key){needWho(function(){send({a:'ck',k:o.pk,d:o.ck,key:key},'已儲存自主檢查').then(function(){if(F&&F.sup){F._c=JSON.stringify(F.ck);drawSup()}}).catch(function(e){
    if(/管理密碼/.test(e.message)&&!key){var keep=F;withAdm(function(kk){F=keep;go(kk)});return}toast(e.message,4000)})})};
  go(UI.adm||'');
}
function rowsCk(){var rs=[['層','支撐名稱','方向','實測高程 GL(M)','高程差(mm)'].concat(CKI.map(function(c){return c[1]}),['加壓100%(T)','判定','不合格項目','填寫人','最後修改'])],res=function(v){return v==='o'?'○':v==='x'?'╳':v==='/'?'／':''};
  [1,2,3].forEach(function(n){SUPS.forEach(function(s){var pk=KS(s.id,n),c=(D.ck||{})[pk];if(!c||ckEmpty(c))return;var pr=D.pr[pk]||{},j=ckJudge(c,pr,n),d=glDiff(n,c.gl);
    rs.push([LY(n).nm,s.name,dirName(s),c.gl||'',d==null?'':d].concat(CKI.map(function(q){return res((c.it||{})[q[0]])}),[pr.v100||'',j.ng.length?'不合格':'合格',j.ng.join('、'),c.who||'',c.ts||'']))})});return rs}
/* --- 送審資料（照中間樁：開新分頁，照片和 Word 都在送審資料頁做） --- */
var PHDEF=['安全支撐高程','支撐型鋼安裝','接合板','安全支撐加壓','千斤頂','螺栓'];
function PHS(){var a=D&&D.s&&D.s.phSelf;return a&&a.length?a:PHDEF.slice()}
function PHI(){var a=D&&D.s&&D.s.phIns;return a&&a.length?a:PHDEF.slice()}
function docUrl(k){return'鋼支撐送審資料-測試版.html?k='+encodeURIComponent(k)}
function pdocBtn(k){if(R(k).st!=='done')return'';var dn=(D.dn||{})[k],pk=k;
  return'<a class="btn" style="min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;border:2px solid #0f7c86;color:#0b5f66;font-weight:700;text-decoration:none" href="'+E(docUrl(pk))+'" target="_blank" rel="noopener">📄 產生這段的申請資料 ↗<span style="font-size:12px;font-weight:400;color:#4a5a6b">開新分頁，照片和 Word 都在那邊做；這裡的資料會自動帶過去</span></a>'+(dn&&dn.no?'<div class="note" style="text-align:center;font-size:12px">上次產生的文件編號：'+E(dn.no)+'</div>':'')}
/* 整根視窗：每段一列，各自產生送審資料（一段一個 Word） */
function segDocList(s){var rows=s.segs.map(function(g){var k=K(g.id),r=R(k),dn=(D.dn||{})[k],done=r.st==='done';
    return'<tr><td style="padding:6px 5px">第'+g.k+'段</td><td style="padding:6px 5px">'+(done?md(r.date):'<span class="mu">'+(r.st==='wip'?'施工中':'未完成')+'</span>')+'</td><td style="padding:6px 5px">'+(done&&r.ins==='y'?'<b style="color:#9a6a00">有抽查</b>':r.ip==='1'?'<span style="color:#8b3fc6">預定抽查</span>':done?(r.ins==='w'?'等整層抽查':'無'):'—')+'</td><td style="padding:6px 5px;white-space:normal;word-break:break-all">'+(dn&&dn.no?E(dn.no):done?'<span class="mu">（還沒產生）</span>':'—')+'</td><td style="padding:6px 5px">'+
      (done?'<a class="btn" style="min-height:36px;padding:0 8px;white-space:nowrap;text-decoration:none;color:#0b5f66;border-color:#0f7c86;font-weight:700" href="'+E(docUrl(k))+'" target="_blank" rel="noopener">📄 產生 ↗</a>':'<span class="mu" style="font-size:12px">完成後才能產生</span>')+'</td></tr>'}).join('');
  return'<div class="sb"><div class="sec" style="cursor:default"><span style="flex:1">申請資料（每段一個 Word）</span></div><div style="padding:8px 12px 12px"><div class="note" style="margin-bottom:6px">每段的施工日期、抽查不一定相同，所以一段產生一個 Word。按「產生」會開新分頁。</div><div class="tw"><table class="tbl"><thead><tr><th style="padding:6px 5px">段</th><th style="padding:6px 5px">日期</th><th style="padding:6px 5px">抽查</th><th style="padding:6px 5px">文件編號</th><th style="padding:6px 5px"></th></tr></thead><tbody>'+rows+'</tbody></table></div></div></div>'}
/* 監造查驗項目勾選（勾的是「監造這次查驗了哪些項目」） */
function phList(){var L=phI().slice();(F.phA||[]).forEach(function(x){if(L.indexOf(x)<0)L.push(x)});return L}
function phCnt(){var L=phI();return'（已勾 '+(F.phA||[]).filter(function(x){return L.indexOf(x)>=0}).length+' / '+L.length+'）'}
function phBox(){var L=phList();return'<div style="margin-top:10px;border:1.5px solid #c9a5e8;background:#faf5ff;border-radius:10px;padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap"><b style="font-size:16px">監造查驗項目</b><span class="mu" id="phCnt">'+phCnt()+'</span></div><div class="note" style="font-size:12px;margin:2px 0 4px">勾選監造這次查驗了哪些項目；申請資料的「查驗照片」只放有勾的項目。</div>'+
  L.map(function(x,i){return'<label class="ck" style="display:flex;gap:8px;align-items:center;min-height:38px;font-size:15px"><input type="checkbox" data-ph="'+i+'" style="width:22px;height:22px"'+(F.phA.indexOf(x)>=0?' checked':'')+'> '+E(x)+(phI().indexOf(x)<0?' <span class="mu" style="font-size:12px">（已從清單移除）</span>':'')+'</label>'}).join('')+'</div>'}
/* --- 圍苓的自主檢查、監造查驗項目（v0.2，暫定；管理頁一行一項可改）。自檢結果存在每段的 wk：{項目:'o'／'x'} --- */
var WCKDEF=['圍苓安裝：安裝尺寸、位置正確','圍苓背填：確實背填無空隙','背填混凝土：強度 140 kgf/cm²'],WPHDEF=['圍苓安裝','圍苓背填','背填混凝土 140 kgf/cm²'];
function WCK(){var a=D&&D.s&&D.s.wck;return a&&a.length?a:WCKDEF.slice()}
function WPHI(){var a=D&&D.s&&D.s.wphi;return a&&a.length?a:WPHDEF.slice()}
function phI(){return F&&F.w?WPHI():PHI()}
function wkJ(wk){var ng=[],pend=[];wk=wk||{};WCK().forEach(function(c){var v=wk[c];if(!v)pend.push(c);else if(v==='x')ng.push(c.split('：')[0])});return{ng:ng,pend:pend,empty:pend.length===WCK().length}}
function wkTxt(k){var j=wkJ(R(k).wk);return j.empty?'':j.ng.length?'不合格（'+j.ng.join('、')+'）':j.pend.length?'未填完':'合格'}
function wkSum(wk){var j=wkJ(wk);return j.ng.length?'<span class="ng">'+j.ng.length+' 項不合格</span>':j.empty?'<span class="mu">尚未填寫</span>':j.pend.length?'<span class="mu">未填完</span>':'<span class="ok">目前合格</span>'}
function wkFields(wk){return'<div class="note" style="margin-bottom:6px">○ 合格・╳ 不合格。項目是暫定的，品管後台可在管理頁修改（一行一項）。</div>'+WCK().map(function(c,i){var v=(wk||{})[c],p=c.split('：'),b=function(t,val,col){var on=v===val;return'<button type="button" data-a="wkOx" data-v="'+i+'|'+val+'" aria-pressed="'+on+'" style="min-width:44px;min-height:42px;border-radius:8px;border:2px solid '+col+';background:'+(on?col:'#fff')+';color:'+(on?'#fff':col)+';font-size:18px;font-weight:700;cursor:pointer">'+t+'</button>'};
  return'<div style="'+ckBad(v==='x')+';display:flex;align-items:center;gap:8px">'+spCk(i,p[0])+'<div style="flex:1"><b>'+E(p[0])+'</b>'+(p[1]?'<div class="note" style="font-size:12px">標準：'+E(p.slice(1).join('：'))+'</div>':'')+'</div><div style="display:flex;gap:6px">'+b('○','o','#15803d')+b('╳','x','#b42318')+'</div></div>'}).join('')+'<div class="note" style="font-size:12px;margin-top:4px">☑＝要拍自主檢查照片 <span id="spCnt">'+spCnt()+'</span>：申請資料的「自主檢查照片」只放有勾的項目</div>'}
/* 自主檢查照片項目（v0.8）：每段存在 sp（用「、」接），預設都不勾 */
function spI(){return F&&F.w?WCK().map(function(c){return c.split('：')[0]}):PHS()}
function spList(){var L=spI().slice();(F.spA||[]).forEach(function(x){if(L.indexOf(x)<0)L.push(x)});return L}
function spCnt(){var L=spI();return'（已勾 '+(F.spA||[]).filter(function(x){return L.indexOf(x)>=0}).length+' / '+L.length+'）'}
function spCk(i,x){return'<input type="checkbox" data-sp="'+i+'" aria-label="'+E(x)+' 要拍自主檢查照片" style="width:22px;height:22px;flex:none;accent-color:#15803d"'+((F.spA||[]).indexOf(x)>=0?' checked':'')+'>'}
function spBox(){return'<div style="margin-bottom:10px;border:1.5px solid #86c79a;background:#f0faf3;border-radius:10px;padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap"><b style="font-size:16px">這一段的自主檢查照片項目</b><span class="mu" id="spCnt">'+spCnt()+'</span></div><div class="note" style="font-size:12px;margin:2px 0 4px">勾選這一段要拍哪些項目；申請資料的「自主檢查照片」只放有勾的項目。</div>'+
  spList().map(function(x,i){return'<label class="ck" style="display:flex;gap:8px;align-items:center;min-height:38px;font-size:15px">'+spCk(i,x)+' '+E(x)+(spI().indexOf(x)<0?' <span class="mu" style="font-size:12px">（已從清單移除）</span>':'')+'</label>'}).join('')+'</div>'}
function spTxt(r){return(r.sp||'').split('、').filter(Boolean)}
function phTxt(r){return(r.ph||'').split('、').filter(Boolean)}
function phSave(){var a=function(id){return(document.getElementById(id).value||'').split('\n').map(function(x){return x.trim()}).filter(function(x,i,arr){return x&&arr.indexOf(x)===i}).slice(0,30)};
  var ps=a('phSelf'),pi=a('phIns');if(!ps.length||!pi.length){toast('兩份清單都至少要有一項');return}
  withQ(function(kk){needWho(function(){send({a:'cfg',key:kk,s:{phSelf:ps,phIns:pi}},'照片項目已儲存').catch(function(e){toast(e.message,4000)})})})}

/* --- 查驗分頁：預壓計 --- */
function rowsGr(){var g=GRD(),ds=Object.keys(g).sort(),P=pgList();return[['預壓計','位置','注意／警戒／行動（T）'].concat(ds)].concat(P.map(function(p){return[p.no,p.n&&SUP(p.sup)?LY(p.n).nm+' '+SUP(p.sup).name:'',p.n?TH[p.n].join('／'):''].concat(ds.map(function(d){return(g[d]||{})[p.no]||''}))}))}
function grCard(){
  var d=UI.grd||today(),cur=GRD()[d]||{},P=pgList(),g=GRD(),ds=Object.keys(g).sort().slice(-5);
  var lim='第一層 '+TH[1].join('／')+'T・第二層 '+TH[2].join('／')+'T・第三層 '+TH[3].join('／')+'T';
  return'<div class="card"><h2 style="margin:0 0 6px;font-size:17px">📈 預壓計讀數（12 只）</h2><div class="note" style="margin-bottom:8px">依施工圖第 8 頁：注意值／警戒值／行動值　'+lim+'。位置在管理頁設定。</div>'+
  '<div class="bar" style="gap:8px;margin-bottom:8px"><label class="lb">量測日期<input class="in" type="date" data-x="grd" id="grd" value="'+E(d)+'"></label></div>'+
  '<div class="tw"><table class="tbl"><thead><tr><th>編號</th><th>位置</th><th>讀數（T）</th><th>判定</th></tr></thead><tbody>'+P.map(function(p){var j=p.n?grJudge(p.n,cur[p.no]):['#94a3b8',cur[p.no]?'位置未設定':'未填'];return'<tr><td><b>'+p.no+'</b></td><td>'+pgPos(p)+'</td><td><input class="in" data-gr="'+p.no+'" data-n="'+p.n+'" inputmode="decimal" style="height:36px;width:96px" value="'+E(cur[p.no]||'')+'"></td><td><span id="grj_'+p.no+'" style="color:#fff;background:'+j[0]+';border-radius:6px;padding:2px 8px;font-weight:700">'+j[1]+'</span></td></tr>'}).join('')+'</tbody></table></div>'+
  '<div class="bar" style="justify-content:flex-end;margin:8px 0 0"><button class="btn p" data-a="grSave">儲存這一天的讀數</button></div>'+
  (ds.length?'<h3 style="margin:14px 0 6px;font-size:15px">最近 '+ds.length+' 次讀數</h3><div class="tw"><table class="tbl"><thead><tr><th>編號</th>'+ds.map(function(x){return'<th>'+md(x)+'</th>'}).join('')+'</tr></thead><tbody>'+P.map(function(p){return'<tr><td><b>'+p.no+'</b></td>'+ds.map(function(x){var v=(g[x]||{})[p.no],j=p.n?grJudge(p.n,v):['',''];return'<td'+(j[2]?' style="color:'+j[0]+';font-weight:700"':'')+'>'+E(v||'')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>':'')+'</div>';
}
function grSave(){var d=(document.getElementById('grd')||{}).value||UI.grd||today(),v={};document.querySelectorAll('[data-gr]').forEach(function(i){var x=i.value.trim();if(x!==''){if(num(x)==null){v=null}else if(v)v[i.getAttribute('data-gr')]=x}});
  if(!v){toast('讀數要填數字');return}if(!Object.keys(v).length){toast('請至少填一個讀數');return}
  needWho(function(){send({a:'gr',dt:d,v:v},null).then(function(r){var w=(r.r||{}).warn||[];toast('已儲存 '+md(d)+' 的讀數'+(w.length?'｜超過注意值：'+w.join('、'):''),4000)}).catch(function(e){toast(e.message,4000)})})}

/* --- 管理頁：施工前檢查 --- */
function pcCard(){
  var pc=PCD(),mf=UI.matF=UI.matF||{d:today(),name:'',sz:'o',ap:'o'};
  var gl=[1,2,3].map(function(n){var v=pc.gl[n],df=glDiff(n,v);return'<tr><td><b>'+LY(n).nm+'</b></td><td>'+glTxt(n)+'</td><td><input class="in" id="glm'+n+'" inputmode="decimal" style="height:36px;width:110px" value="'+E(v||'')+'" placeholder="例 '+GLV[n].toFixed(2)+'"></td><td>'+(df==null?'<span class="mu">未量測</span>':df<=GLT()?'<span class="ok">○ 差 '+df+'mm</span>':'<b style="color:#b42318">╳ 差 '+df+'mm</b>')+'</td></tr>'}).join('');
  var ox=function(id,v){return'<select class="btn" id="'+id+'" style="min-height:36px"><option value="o"'+(v==='o'?' selected':'')+'>○</option><option value="x"'+(v==='x'?' selected':'')+'>╳</option></select>'};
  var P=pgList();
  return'<div class="card"><h2 style="margin:0 0 8px;font-size:16px">🧰 施工前檢查（每層、每批記一次）</h2>'+
  '<b style="font-size:15px">① 各層高程（容許誤差 ±'+GLT()+'mm，實測填 GL 公尺）</b><div class="tw" style="margin:6px 0"><table class="tbl"><thead><tr><th>層</th><th>設計</th><th>實測 GL</th><th>判定</th></tr></thead><tbody>'+gl+'</tbody></table></div><div class="bar" style="justify-content:flex-end;margin:0 0 12px"><button class="btn p" data-a="pcGl">儲存高程</button></div>'+
  '<b style="font-size:15px">② 材料進場</b>'+(pc.mat.length?'<div class="tw" style="margin:6px 0"><table class="tbl"><thead><tr><th>日期</th><th>材料</th><th>尺寸</th><th>外觀</th><th></th></tr></thead><tbody>'+pc.mat.map(function(m,i){var c=function(v){return v==='x'?'<b style="color:#b42318">╳</b>':'<span class="ok">○</span>'};return'<tr><td>'+md(m.d)+'</td><td>'+E(m.name)+'</td><td>'+c(m.sz)+'</td><td>'+c(m.ap)+'</td><td><button class="btn" style="min-height:32px" data-a="matDel" data-v="'+i+'">刪除</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="note" style="margin:4px 0">還沒有材料進場紀錄。</div>')+
  '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;align-items:end;margin:6px 0 12px"><label class="lb">日期<input class="in" type="date" id="matD" value="'+E(mf.d)+'"></label><label class="lb" style="grid-column:span 2">材料（品名、數量）<input class="in" id="matN" value="'+E(mf.name)+'" placeholder="例：H-350 支撐 120 支"></label><label class="lb">尺寸'+ox('matS',mf.sz)+'</label><label class="lb">外觀'+ox('matA',mf.ap)+'</label><button class="btn p" data-a="matAdd">＋ 新增這批</button></div>'+
  '<b style="font-size:15px">③ 壓力錶校正（一年內要有校正報告）</b><div class="bar" style="gap:8px;align-items:end;margin:6px 0 4px;flex-wrap:wrap"><label class="lb">最近校正日期<input class="in" type="date" id="calD" value="'+E(pc.cal.d||'')+'"></label><button class="btn p" data-a="calSave">儲存校正日期</button></div><div class="note" style="margin-bottom:12px">'+calTxt()+'；到期前 30 天在支撐圖顯示提醒。</div>'+
  '<b style="font-size:15px">④ 預壓計位置（12 只）</b><div class="note">施工圖上找不到 12 只的位置，請在這裡設定（查驗分頁的讀數表會照這裡顯示）。</div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:6px;margin:6px 0">'+P.map(function(p,i){return'<div style="display:flex;gap:4px;align-items:center"><b style="width:30px">'+p.no+'</b><select class="btn" id="pgn'+i+'" style="min-height:36px"><option value="0">—</option>'+[1,2,3].map(function(n){return'<option value="'+n+'"'+(p.n===n?' selected':'')+'>'+LY(n).nm+'</option>'}).join('')+'</select><select class="btn" id="pgs'+i+'" style="min-height:36px;flex:1"><option value="">—</option>'+SUPS.map(function(x){return'<option value="'+x.id+'"'+(p.sup===x.id?' selected':'')+'>'+E(x.name)+'</option>'}).join('')+'</select></div>'}).join('')+'</div><div class="bar" style="justify-content:flex-end;margin:0"><button class="btn p" data-a="pgSave">儲存預壓計位置</button></div></div>';
}
function pcAct(a,v){
  if(a==='pcGl'){var gl={};for(var n=1;n<=3;n++){var x=document.getElementById('glm'+n).value.trim();if(x!==''&&num(x)==null){toast('高程要填數字，例如 -1.49');return}if(x!=='')gl[n]=x}
    withQ(function(k){needWho(function(){send({a:'pcgl',key:k,gl:gl},'已儲存高程').catch(function(e){toast(e.message,4000)})})})}
  else if(a==='matAdd'){var mf=UI.matF,m={d:document.getElementById('matD').value,name:document.getElementById('matN').value.trim().slice(0,60),sz:document.getElementById('matS').value,ap:document.getElementById('matA').value};
    if(!m.d||!m.name){toast('請填日期和材料');return}
    withQ(function(k){needWho(function(){send({a:'mat',key:k,m:m},null).then(function(r){UI.matF={d:m.d,name:'',sz:'o',ap:'o'};render();toast('已新增材料進場')}).catch(function(e){toast(e.message,4000)})})})}
  else if(a==='matDel'){if(!confirm('刪除這一批材料進場紀錄？'))return;withQ(function(k){needWho(function(){send({a:'mat',key:k,del:+v},'已刪除').catch(function(e){toast(e.message,4000)})})})}
  else if(a==='calSave'){var d=document.getElementById('calD').value;if(!d){toast('請填校正日期');return}withQ(function(k){needWho(function(){send({a:'cal',key:k,d:d},'已儲存校正日期').catch(function(e){toast(e.message,4000)})})})}
  else if(a==='pgSave'){var pg=[];for(var i=0;i<12;i++){var n2=+document.getElementById('pgn'+i).value,s=document.getElementById('pgs'+i).value;if((n2&&!s)||(!n2&&s)){toast('P'+(i+1)+'：層和支撐要一起選');return}pg.push({n:n2,sup:s})}withQ(function(k){needWho(function(){send({a:'pgcfg',key:k,pg:pg},'已儲存預壓計位置').catch(function(e){toast(e.message,4000)})})})}
}

/* --- 事件（新功能） --- */
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-a]');if(!el||!D)return;
  var a=el.getAttribute('data-a'),v=el.getAttribute('data-v');
  switch(a){
    case'isub':UI.isub=v;render();break;
    case'goGr':UI.tab='insp';UI.isub='gr';closeDlg();render();window.scrollTo(0,0);break;
    case'grSave':grSave();break;
    case'ckOx':if(!F||!F.ck)break;var cp=v.split('|');F.ck.it[cp[0]]=F.ck.it[cp[0]]===cp[1]?'':cp[1];ckOxUpd(cp[0]);break;
    case'cksave':ckSave();break;
    case'savePh':phSave();break;
    case'saveW':var wa=function(id){return(document.getElementById(id).value||'').split('\n').map(function(x){return x.trim()}).filter(function(x,i,arr){return x&&arr.indexOf(x)===i}).slice(0,30)},w1=wa('wck'),w2=wa('wphi');if(!w1.length||!w2.length){toast('兩份清單都至少要有一項');break}withQ(function(kk){needWho(function(){send({a:'cfg',key:kk,s:{wck:w1,wphi:w2}},'圍苓檢查項目已儲存').catch(function(e){toast(e.message,4000)})})});break;
    case'ckDef':ckDef(v);break;
    case'ckCopy':var dt=document.getElementById('defT');if(dt)copyText(dt.value);break;
    case'saveTol':var tv=num((document.getElementById('gltol')||{}).value);if(!tv||tv<=0){toast('容許誤差要填大於 0 的數字');break}withQ(function(kk){needWho(function(){send({a:'cfg',key:kk,s:{gltol:tv}},'已儲存標準值').catch(function(e){toast(e.message,4000)})})});break;
    case'pcGl':case'matAdd':case'matDel':case'calSave':case'pgSave':pcAct(a,v);break;
  }
});
document.addEventListener('input',function(ev){
  var t=ev.target;if(!t.getAttribute)return;
  if(F&&F.ck&&t.getAttribute('data-ck')==='gl'){F.ck.gl=t.value.trim();ckGlUpd();return}
  var gr=t.getAttribute('data-gr');if(gr){var n=+t.getAttribute('data-n'),j=n?grJudge(n,t.value):['#94a3b8',t.value?'位置未設定':'未填'],s=document.getElementById('grj_'+gr);if(s){s.style.background=j[0];s.textContent=j[1]}}
  if(t.id==='matN'&&UI.matF)UI.matF.name=t.value;
});
document.addEventListener('change',function(ev){
  var t=ev.target;if(!t.getAttribute||!D)return;
  if(F&&F.pr&&t.getAttribute('data-pc')){F.pr[t.getAttribute('data-pc')]=t.checked?'1':'';return}
  if(F&&F.spA&&t.getAttribute('data-sp')!=null){var sn=spList()[+t.getAttribute('data-sp')],sj=F.spA.indexOf(sn);if(t.checked&&sj<0)F.spA.push(sn);if(!t.checked&&sj>=0)F.spA.splice(sj,1);var sc=document.getElementById('spCnt');if(sc)sc.textContent=spCnt();return}
  if(F&&F.phA&&t.getAttribute('data-ph')!=null){var pn=phList()[+t.getAttribute('data-ph')],pj=F.phA.indexOf(pn);if(t.checked&&pj<0)F.phA.push(pn);if(!t.checked&&pj>=0)F.phA.splice(pj,1);var pc=document.getElementById('phCnt');if(pc)pc.textContent=phCnt();return}
  var dx=t.getAttribute('data-x');
  if(dx==='grd'){UI.grd=t.value;render();return}
  if(t.id==='matD'&&UI.matF){UI.matF.d=t.value}
  if((t.id==='matS'||t.id==='matA')&&UI.matF){UI.matF[t.id==='matS'?'sz':'ap']=t.value}
});

/* ---------- 事件 ---------- */
function stepDate(dir){var t=today(),set={};set[t]=1;allAll().forEach(function(k){var r=R(k);if(r.st==='done'&&r.date)set[r.date]=1});var L=Object.keys(set).sort(),i=L.indexOf(UI.asOf);if(i<0){L.push(UI.asOf);L.sort();i=L.indexOf(UI.asOf)}var j=Math.max(0,Math.min(L.length-1,i+dir));UI.asOf=L[j];render()}
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-a]');if(!el)return;
  var a=el.getAttribute('data-a'),v=el.getAttribute('data-v');
  if(a==='mask'){if(ev.target===el&&!F)closeDlg();return}
  switch(a){
    case'x':closeDlg();render();break;
    case'tab':UI.tab=v;UI.sheet=null;UI.dayF='';render();if(MOB())window.scrollTo(0,0);break;
    case'zo':UI.zoom=Math.max(.8,Math.round((UI.zoom-.1)*10)/10);ls('steel_zoom',UI.zoom);render();break;
    case'zi':UI.zoom=Math.min(1.5,Math.round((UI.zoom+.1)*10)/10);ls('steel_zoom',UI.zoom);render();break;
    case'who':WHO='';needWho(function(){});break;
    case'lyr':UI.layer=+v;ls('steel_layer',v);UI.sheet=null;render();break;
    case'seg':if(MOB()&&!isW(v)){UI.sheet=v;render()}else openForm(v);break;
    case'wside':closeDlg();openWSide(v);break;
    case'wkOx':if(!F||!F.wk)break;var wp=v.split('|'),wc=WCK()[+wp[0]];F.wk[wc]=F.wk[wc]===wp[1]?'':wp[1];drawForm();break;
    case'sup':closeDlg();openSup(v,+el.getAttribute('data-l')||0);break;
    case'open':closeDlg();openForm(v);break;
    case'hist1':histSeg(F&&F.k&&!v?F.k:v);break;
    case'hback':if(UI.keepF){F=UI.keepF;UI.keepF=null;drawForm()}else closeDlg();break;
    case'mClose':UI.sheet=null;render();break;
    case'mOpen':UI.sheet=null;render();openForm(v);break;
    case'mTools':UI.tools=!UI.tools;render();break;
    case'mBig':UI.big=!UI.big;ls('steel_big',UI.big?'1':'0');render();break;
    case'mLg':dlg('<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h2 style="margin:0;font-size:18px">圖例</h2><button class="btn" data-a="x" aria-label="關閉">✕</button></div><div class="lg" style="flex-direction:column;gap:12px;font-size:16px"><span><i style="background:#fff;border:1.5px solid #a87b4f"></i>未施工</span><span><i style="background:#cfe2ff;border:3px solid #2563eb"></i>施工中</span><span><i style="border:2px dashed #0f7c86"></i>本週預排</span><span><i style="border:3.5px solid #8b3fc6"></i>監造預定抽查</span><span><i style="background:#0f7c86"></i>完成</span><span><i style="background:#e3a21a;border:2px solid #1b2a3a"></i>完成（含抽查驗）</span><span><i style="background:#d92d20"></i>今日完成</span></div>');break;
    case'mMore':dlg('<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0;font-size:18px">更多</h2><button class="btn" data-a="x" aria-label="關閉">✕</button></div><div class="mmore"><button class="btn" data-a="mTab" data-v="adm">⚙️ 管理</button></div>');break;
    case'mTab':closeDlg();UI.tab=v;UI.sheet=null;render();window.scrollTo(0,0);break;
    case'dPrev':stepDate(-1);break;
    case'dNext':stepDate(1);break;
    case'dToday':UI.asOf=today();render();break;
    case'exp':if(ls('steel_autodl')==='1'&&!IOS())drawExp(UI.asOf,UI.layer).then(blobOf).then(function(b){dl(b,fname(UI.asOf,UI.layer))});openExp();break;
    case'expToday':document.getElementById('expD').value=today();expRender(today(),+document.getElementById('expL').value);break;
    case'seg2':openSeg2();break;
    case'segDay':openSeg2(v);break;
    case'cpyS':var s2=segText2(UI.segD);copyText(v==='w'?s2.w:v==='i'?s2.i:[s2.w,s2.i].filter(function(x){return x}).join('\n'));break;
    case'tot':openTot();break;
    case'totDl':dlRep();break;
    case'saveLk':var lw=document.getElementById('lkWall').value.trim(),lp=document.getElementById('lkPile').value.trim(),pb=document.getElementById('pub').value.trim();if([lw,lp,pb].some(function(x){return x&&!/^https:\/\//.test(x)})){toast('網址要以 https:// 開頭',3500);break}withQ(function(kk){needWho(function(){send({a:'cfg',key:kk,s:{links:{wall:lw,pile:lp},pub:pb}},'已儲存網址與連結').catch(function(e){toast(e.message,4000)})})});break;
    case'bgRep':bgReplace(+document.getElementById('bgLy').value);break;
    case'bgReset':var bl=+document.getElementById('bgLy').value;if(!BGC(bl)){toast(LY(bl).nm+'本來就是內建底圖');break}if(!confirm(LY(bl).nm+'還原成內建底圖？'))break;withQ(function(kk){needWho(function(){ls('steel_bg_L'+bl,null);IMGS[bl]=null;send({a:'bglog',key:kk,n:bl,reset:1},LY(bl).nm+'已還原內建底圖').catch(function(e){toast(e.message,4000)})})});break;
    case'drYes':var d0=draftGet(v);F=UI.drF;UI.drF=null;draftApply(d0);F._dr=1;drawForm();break;
    case'drNo':ls(draftK(v),null);F=UI.drF;UI.drF=null;drawForm();break;
    case'ivX':var iv=document.getElementById('imgView');if(iv)iv.remove();break;
    case'fsec':F.open=F.open===v?'':v;drawForm();break;
    case'fst':F.st=v;if(v!=='done')F.ins='';F.open='st';drawForm();break;
    case'fins':F.ins=v;drawForm();break;
    case'fsave':saveForm(v);break;
    case'tnow':F[v]=nowHM();drawForm();break;
    case'tclr':F[v]='';drawForm();toast('已清除，按「送出」或「暫存」才會儲存');break;
    case'pnow':var pd=v==='t50'?'d50':'d100';F.pr[v]=nowHM();if(!F.pr[pd])F.pr[pd]=today();if(F.sup)drawSup();else drawForm();break;
    case'sgPick':var i=F.sel.indexOf(v);if(i>=0)F.sel.splice(i,1);else F.sel.push(v);reSup();break;
    case'sgAll':F.sel=(F.side?WS(F.side):SUP(F.sup)).segs.map(function(g){return K(g.id)}).filter(function(k){return R(k).st!=='done'});reSup();break;
    case'sgNone':F.sel=[];reSup();break;
    case'bst':F.date=document.getElementById('bDate').value;F.st=v;if(v!=='done')F.ins='';reSup();break;
    case'bins':F.date=document.getElementById('bDate').value;F.ins=v;reSup();break;
    case'bsave':bulkSave();break;
    case'prsave':prSave();break;
    case'recm':UI.rec=v;render();break;
    case'tsv':copyTsv('',+UI.rl||0);break;
    case'xlsx':dlXlsx('',+UI.rl||0);break;
    case'print':printTable('',+UI.rl||0);break;
    case'swk':UI.swk=v==='0'?0:UI.swk+(+v);render();break;
    case'wcopy':copyText(weekText());break;
    case'admIn':withQ(function(){render()});break;
    case'histQ':histLoad(true);break;
    case'histMore':histLoad(false);break;
    case'histClr':['hq','hf','ht'].forEach(function(id){var e=document.getElementById(id);if(e)e.value=''});histLoad(true);break;
    case'savePre':var pre={};for(var ln=1;ln<=3;ln++){var pv=num(document.getElementById('pre'+ln).value);if(!pv||pv<=0){toast('預壓值要填大於 0 的數字');pre=null;break}pre[ln]=pv}if(pre)withQ(function(kk){needWho(function(){send({a:'cfg',key:kk,s:{pre:pre}},'已儲存預壓值').catch(function(e){toast(e.message,4000)})})});break;
    case'c1look':c1look();break;
    case'c1go':c1go();break;
    case'clear':if(document.getElementById('clr').value.trim()!=='清除'){toast('請輸入「清除」兩個字');break}if(!confirm('確定要清除全部鋼支撐資料嗎？這個動作不能復原。'))break;withQ(function(kk){needWho(function(){send({a:'clear',key:kk},'已清除全部資料').catch(function(e){toast(e.message,4000)})})});break;
    case'eDl':if(expNeed())dl(EXP.b,fname(EXP.d,EXP.n));break;
    case'eShare':expShare();break;
    case'eCopy':expCopy();break;
    case'eXlsx':dlXlsx(EXP?EXP.d:UI.asOf,EXP?EXP.n:UI.layer);break;
    case'eTsv':copyTsv(EXP?EXP.d:UI.asOf,EXP?EXP.n:UI.layer);break;
    case'ePrint':printTable(EXP?EXP.d:UI.asOf,EXP?EXP.n:UI.layer);break;
    case'demo':if(!confirm('產生示範資料會蓋掉目前的測試資料，確定嗎？'))break;send({a:'demo'},'已產生示範資料').catch(function(e){toast(e.message)});break;
    case'wipe':if(!confirm('清除這台電腦瀏覽器裡的全部鋼支撐測試資料？'))break;ls(DBK,null);call({a:'read'}).then(function(r){D=r.st;render();toast('已清除')});break;
  }
});
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-x]');if(!el||!D)return;
  var x=el.getAttribute('data-x'),v=el.getAttribute('data-v');
  if(x==='railT'){UI.railOpen=!UI.railOpen;if(!UI.railOpen)UI.rp='';UI.railAnim=1;render();UI.railAnim=0;requestAnimationFrame(function(){requestAnimationFrame(function(){var r=document.querySelector('.rail');if(r)r.classList.toggle('open',!!UI.railOpen)})})}
  else if(x==='rp'){UI.rp=UI.rp===v?'':v;render()}
  else if(x==='rm'){UI.rm=(UI.rm||0)+(+v);render()}
  else if(x==='pm'){UI.pm=(UI.pm||0)+(+v);render()}
  else if(x==='vw'){UI.vw=v==='0'?0:(UI.vw||0)+(+v);render()}
  else if(x==='planDay')withAdm(function(){planDlg(v)});
  else if(x==='ownCard'){UI.own=UI.own===v?'':v;render()}
  else if(x==='dayF'){UI.dayF=UI.dayF===v?'':v;if(UI.dayF){var c={};dayList(v,0).forEach(function(k){c[kL(k)]=(c[kL(k)]||0)+1});var b=UI.layer;[1,2,3].forEach(function(n){if((c[n]||0)>(c[b]||0))b=n});UI.layer=b}render();if(UI.dayF)setTimeout(dayGo,60)}
  else if(x==='mine'){UI.mine=!UI.mine;render()}
  else if(x==='prevC')fillPrev(v,el.getAttribute('data-p'));
  else if(x==='ipPick'){var s0=UI.ipSel=UI.ipSel||[],j=s0.indexOf(v);if(j>=0)s0.splice(j,1);else s0.push(v);render()}
  else if(x==='ipAll'){UI.ipSel=SUP(UI.ipSup||SUPS[0].id).segs.map(function(g){return K(g.id)});render()}
  else if(x==='ipNone'){UI.ipSel=[];render()}
  else if(x==='ipOn')ipSet(true);
  else if(x==='ipOff')ipSet(false);
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.getAttribute('data-a')==='dSel'){UI.asOf=t.value;render();return}
  if(t.getAttribute('data-x')==='ownSel'){UI.own=t.value;render();return}
  var dx=t.getAttribute('data-x');
  if(dx==='rl'){UI.rl=t.value;render();return}
  if(dx==='filt'){UI.filt=t.value;render();return}
  if(dx==='ipLy'){UI.layer=+t.value;UI.ipSel=[];render();return}
  if(dx==='ipSup'){UI.ipSup=t.value;UI.ipSel=[];render();return}
  if(dx==='c1n'||dx==='c1s'||dx==='c1k'){var c=UI.c1=UI.c1||{n:UI.layer,s:SUPS[0].id,k:1};c[dx.slice(2)]=t.value;if(dx==='c1s')c.k=1;if(dx==='c1n')c.n=+t.value;render();return}
  if(t.tagName==='SELECT'&&t.value==='__o'){var n=(prompt('輸入名字')||'').trim().slice(0,20);if(!n){t.value='';return}UI.xn=UI.xn||[];if(UI.xn.indexOf(n)<0)UI.xn.push(n);var o=document.createElement('option');o.value=n;o.textContent=n;t.insertBefore(o,t.querySelector('option[value="__o"]'));t.value=n;t.dispatchEvent(new Event('change',{bubbles:true}));return}
});
document.addEventListener('input',function(ev){
  var t=ev.target;
  if(t.id==='rpQ'){UI.rq=t.value;var p=t.selectionStart;render();var e=document.getElementById('rpQ');if(e){e.focus();e.setSelectionRange(p,p)}return}
  if(!F)return;
  var k=t.getAttribute&&t.getAttribute('data-k'),pp=t.getAttribute&&t.getAttribute('data-p');
  if(k)F[k]=t.value;
  if(k&&tkOf(F).indexOf(k)>=0&&F.k){tsOf(F).forEach(function(x){if(x[3]){var e=document.getElementById('tot_'+x[0]);if(e)e.textContent=tot(F,x[3])}});var st=document.getElementById('sum_tm');if(st)st.innerHTML='<span class="mu">已填 '+tkOf(F).filter(function(x){return F[x]}).length+' / '+tkOf(F).length+'</span>'}
  if(pp){F.pr[pp]=t.value;var sm=document.getElementById('sum_pr');if(sm)sm.innerHTML=prSum(F.pr,F.k?kL(F.k):UI.layer);var pw=document.getElementById('prWarn');if(pw)pw.innerHTML=prWarn(F.pr,F.k?kL(F.k):UI.layer);if(F.ck){var sc=document.getElementById('sum_ck');if(sc)sc.innerHTML=ckSum(F.ck,F.pr,F.k?kL(F.k):UI.layer);var pj=document.getElementById('ck_pr');if(pj)pj.innerHTML=ckPrJ(F.pr,F.k?kL(F.k):UI.layer)}t.style.borderColor=t.style.background='';var nv=num(t.value),tg=pp.indexOf('v')===0?PRE(F.k?kL(F.k):UI.layer)*(pp==='v50'?.5:1):null;if(tg&&nv!=null&&nv<tg){t.style.borderColor='#b42318';t.style.background='#fef2f2'}}
});
document.addEventListener('mouseover',function(ev){var c=ev.target.closest&&ev.target.closest('[data-oh]');if(c&&!MOB())hiOwner(c.getAttribute('data-oh'))});
document.addEventListener('mouseout',function(ev){var c=ev.target.closest&&ev.target.closest('[data-oh]');if(c&&!(ev.relatedTarget&&c.contains(ev.relatedTarget)))hiOwner('')});
function hiOwner(n){document.querySelectorAll('#map .sg').forEach(function(g){var k=g.getAttribute('data-v'),on=n?resp(k).indexOf(n)>=0:(!curOwn()||resp(k).indexOf(curOwn())>=0);g.setAttribute('opacity',on?'1':'.2')})}
document.addEventListener('keydown',function(e){if(e.target&&e.target.id==='hq'&&e.key==='Enter'){e.preventDefault();histLoad(true)}});
document.addEventListener('submit',function(ev){if(ev.target.id==='mSr'){ev.preventDefault();var q=document.getElementById('mQ');mFind(q?q.value:'')}});
var lastMob=MOB();window.addEventListener('resize',function(){var m=MOB();if(m!==lastMob&&D)render();lastMob=m});
/* 眼睛跟著滑鼠（照中間樁） */
var EYE_PT=null;
function eyeLook(){document.querySelectorAll('.eye').forEach(function(e){var p=e.querySelector('.pup');if(!p)return;
  if(!EYE_PT){p.style.animation='';p.style.transform='';return}
  var b=e.getBoundingClientRect(),dx=EYE_PT[0]-(b.left+b.width/2),dy=EYE_PT[1]-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(4.5,d/12);
  p.style.animation='none';p.style.transform='translate('+(dx/d*k).toFixed(1)+'px,'+(dy/d*k).toFixed(1)+'px)'})}
var eyeRaf=0;function eyeQ(){if(!eyeRaf)eyeRaf=requestAnimationFrame(function(){eyeRaf=0;eyeLook()})}
document.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){EYE_PT=[e.clientX,e.clientY];eyeQ()}});
document.addEventListener('pointerdown',function(e){EYE_PT=[e.clientX,e.clientY];eyeQ()});
document.documentElement.addEventListener('mouseleave',function(){EYE_PT=null;eyeQ()});
new MutationObserver(eyeQ).observe(document.body,{childList:true,subtree:true});
load();
})();
