/** B基地連續壁施工紀錄 — 後端（Apps Script）第三版＋查驗照片已存（2026-11-14）＋完工鎖定（2026-12-02）
 * 2026-12-02：①讀取改用總表 A 欄的單元編號對應（總表被排序也不會錯位）②完工鎖定：
 *   在編輯器執行 lockWall() → 網頁只能查看、匯出，不能修改；要補改時執行 unlockWall() 解鎖。
 *   （鎖定狀態存在指令碼屬性 WALL_LOCK，1＝鎖定）
 * 使用方式：本檔全部貼進「程式碼.gs」取代舊內容 → 存檔 → 部署 → 管理部署作業 → 編輯 → 版本選「新版本」→ 部署。
 * 網頁檔「連續壁網頁.html」放在雲端硬碟；換新網頁檔後在編輯器執行一次 refreshHtml()。
 * 指令碼屬性（沿用原本的，不用重設）：DB_ID、ADMIN_PASSWORD、HTML_FILE_ID。
 * 「照片已存」存在「施工明細」L 欄（例：鋼筋籠、混凝土），並自動把總表「照片完成數」（O 欄）寫成「2 / 5」。
 * 總表的「監造NAS」「PMIS」「待補項目」仍只在試算表管理，網頁不寫入。 */
/** 總表「發布到網路」的連結；空字串＝網頁不顯示「傳送總表」按鈕 */
const PUB_URL='https://docs.google.com/spreadsheets/d/（備份已隱藏）/edit?usp=drive_link';
/** 澆置後自動寫入「混凝土取樣次數表(個人)」的「混凝土取樣紀錄」分頁 */
const TGT={on:true,id:'（備份已隱藏）',gid:1740172537,site:'B',plant:'環球',row:3};
const TY='MGMGMGMGMGMGMGMGMGMGMCMGMGMGMGMGMGMCMGMGMGMGMGMGMGMGMGMGMGMCMGMGMGMCMGXMGMGMC';
const RB=[35,35,35,35,35,35,35,35,35,55,55,55,55,55,55,55,55,55,55,55,55,95,95,95,95,95,75,75,75,75,95,95,95,95,95,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,-5,-5,-5,-5,-5,-5,-5,-5,-55,25,25,25,25,5,5,5,35,35,35,35,35,35,35,35,35,35,35];
const TN={G:'公單元',M:'母單元',C:'轉角公單元',X:'轉角公母單元'};
const INSN=['鋼筋籠','穩定液','超音波','特密管','混凝土'];
const VSH='預定方數',VLOG='方數變更紀錄';
const H1=['單元','開挖開始','開挖完成','刀次','鋼筋籠下放開始','鋼筋籠下放完成','澆置開始','澆置完成','備註','最後填寫人','最後更新','照片已存'];
const K1=['ds','de','cuts','rs','re','ps','pe','note','who','wt','ph'],W1=H1.length;
const LB={ds:'開挖開始',de:'開挖完成',cuts:'刀次',rs:'鋼筋籠下放開始',re:'鋼筋籠下放完成',ps:'澆置開始',pe:'澆置完成',pd:'澆置日期',pv:'實際方量',i0:'鋼筋籠查驗',i1:'穩定液查驗',i2:'超音波查驗',i3:'特密管查驗',i4:'混凝土查驗',note:'備註',ph:'照片已存'};
const RD=/^\d{4}-\d{2}-\d{2}$/,RT=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/,TZ='Asia/Taipei',SEP='；',BG_DIR='連續壁網頁';
const PR=PropertiesService.getScriptProperties(),J=JSON.stringify;
const now_=f=>Utilities.formatDate(new Date(),TZ,f||'yyyy-MM-dd HH:mm');
const rb_=n=>(RB[n-1]>0?'+':'')+RB[n-1]+'cm';
const adm_=k=>{const p=PR.getProperty('ADMIN_PASSWORD');return !!p&&String(k||'')===p};
const needAdm_=k=>{if(!adm_(k)){Utilities.sleep(600);throw Error('需要管理密碼')}};
/** 完工鎖定：WALL_LOCK=1 時，網頁所有會存檔的動作都擋下 */
const LOCK_MSG='連續壁已完工，資料已鎖定（只能查看與匯出）';
const locked_=()=>PR.getProperty('WALL_LOCK')==='1';
/** 在編輯器選這個函式按「執行」＝鎖定 */
function lockWall(){PR.setProperty('WALL_LOCK','1');log_([[now_(),'系統（管理）','','鎖定','連續壁完工，網頁改為只能查看']]);Logger.log('已鎖定：網頁只能查看與匯出')}
/** 在編輯器選這個函式按「執行」＝解鎖 */
function unlockWall(){PR.deleteProperty('WALL_LOCK');log_([[now_(),'系統（管理）','','解鎖','網頁恢復可以修改']]);Logger.log('已解鎖：網頁恢復可以修改')}

function db_(){const id=PR.getProperty('DB_ID');if(!id)throw Error('找不到資料庫設定（指令碼屬性 DB_ID）');return SpreadsheetApp.openById(id)}
function rows_(s,w,last){const L=s.getLastRow();if(L<2)return[];const a=last?Math.max(2,L-last+1):2;return s.getRange(a,1,L-a+1,w).getDisplayValues()}
function find_(s,n){const L=s.getLastRow();if(L<2)return 0;const v=s.getRange(2,1,L-1,1).getValues();for(let i=0;i<v.length;i++)if(+v[i][0]===n)return i+2;return 0}
/** 總表 A～L（網頁只寫這 12 欄；M～P 由使用者與公式負責，O 欄照片完成數由照片勾選自動寫入） */
function row0_(n,o){const d=!!o.pd;return[n,TN[TY[n-1]],d?'已完成':'未施工',o.pd||'',d&&o.pv!==''?Number(o.pv):'',rb_(n),o.up||''].concat(o.i)}
function mk_(ss,name,head,text){const s=ss.insertSheet(name);s.getRange(1,1,1,head.length).setValues([head]).setFontWeight('bold');s.setFrozenRows(1);(text||[]).forEach(r=>s.getRange(r).setNumberFormat('@'));return s}
function log_(rows){if(!rows.length)return;const sl=db_().getSheetByName('歷程');sl.getRange(sl.getLastRow()+1,1,rows.length,5).setValues(rows)}

/* ---------- 設定分頁（key / json） ---------- */
function getk_(k){let v=null;rows_(db_().getSheetByName('設定'),2).forEach(r=>{if(r[0]===k)try{v=JSON.parse(r[1])}catch(e){}});return v}
function setk_(k,v){
  const s=db_().getSheetByName('設定'),L=s.getLastRow(),a=L>1?s.getRange(2,1,L-1,1).getValues():[];let r=0;a.forEach((x,i)=>{if(x[0]===k)r=i+2});
  if(v==null){if(r)s.deleteRow(r);return}
  if(r)s.getRange(r,2).setValue(J(v));else s.appendRow([k,J(v)]);
}

/* ---------- 預訂方數（逐單元） ---------- */
function vsh_(){
  const ss=db_(),s=ss.getSheetByName(VSH);if(!s)throw Error('找不到「'+VSH+'」分頁');
  if(!ss.getSheetByName(VLOG))mk_(ss,VLOG,['時間','變更人','單元','舊值','新值','原因'],['A:B','F:F']);
  return s;
}
/** {單元:{v:目前預訂,o:原預定,t:最後變更,w:變更人}} */
function vread_(){
  const r=vsh_().getRange(2,1,77,6),a=r.getValues(),d=r.getDisplayValues(),o={};
  a.forEach((x,i)=>{const n=i+1;if(+x[0]!==n)return;const v=+x[1]||0;o[n]={v:v,o:x[2]===''?v:+x[2]||0,t:d[i][3],w:d[i][4]}});
  return o;
}
/** p.ch=[{n,v,o}]（o＝網頁看到的舊值）、p.why 原因、p.who 變更人 */
function vol_(p){
  const who=who_(p.who),why=String(p.why||'').trim().slice(0,200),ch=p.ch;
  if(!why)throw Error('請填寫變更原因');
  if(!Array.isArray(ch)||!ch.length||ch.length>77)throw Error('沒有要變更的單元');
  const s=vsh_(),rb=s.getRange(2,1,77,2),B=rb.getValues(),rd=s.getRange(2,4,77,3),Dv=rd.getDisplayValues(),t=now_(),L=[],H=[],seen={};
  ch.forEach(c=>{
    const n=+c.n,v=Math.round(+c.v*1e4)/1e4,o=+c.o;
    if(!(n>=1&&n<=77)||seen[n])throw Error('單元編號錯誤');seen[n]=1;
    if(!(v>0&&v<=300))throw Error('單元'+n+' 的預訂方數不合理（0～300）');
    if(+B[n-1][0]!==n)throw Error('「'+VSH+'」第'+(n+1)+'列不是單元'+n);
    const cur=+B[n-1][1]||0;
    if(Math.abs(cur-o)>1e-6)throw Error('單元'+n+' 的預訂方數剛被改成 '+cur+'，請重新整理後再送出');
    if(Math.abs(cur-v)<1e-9)return;
    B[n-1][1]=v;Dv[n-1]=[t,who,why];L.push([t,who,n,cur,v,why]);H.push([t,who,n,'預訂方數',cur+' → '+v+'（'+why+'）']);
  });
  if(!L.length)return;
  rb.setValues(B);rd.setValues(Dv);
  const sl=db_().getSheetByName(VLOG);sl.getRange(sl.getLastRow()+1,1,L.length,6).setValues(L);
  log_(H);
}

/* ---------- 讀取 ---------- */
function read_(){
  const ss=db_(),u={};
  /* 依 A 欄單元編號對應（不看第幾列），總表被排序也不會錯位 */
  rows_(ss.getSheetByName('總表'),12).forEach(r=>{const n=+r[0];if(n>=1&&n<=77&&String(n)===String(r[0]).trim()&&!u[n])u[n]={pd:r[3],pv:r[4],up:r[6],i:r.slice(7,12)}});
  rows_(ss.getSheetByName('施工明細'),W1).forEach(r=>{const n=+r[0];if(u[n])K1.forEach((k,j)=>u[n][k]=r[j+1])});
  const pl={};rows_(ss.getSheetByName('週預排'),2).forEach(r=>{if(+r[0]&&RD.test(r[1]))pl[+r[0]]=r[1]});
  const nm=[...new Set(rows_(ss.getSheetByName('歷程'),2,800).map(r=>r[1]).filter(x=>x&&x.indexOf('（')<0&&x!=='系統'))].slice(0,60);
  const S={};rows_(ss.getSheetByName('設定'),2).forEach(r=>{try{S[r[0]]=JSON.parse(r[1])}catch(e){}});
  let vp=null;try{vp=vread_()}catch(e){}
  return{u:u,pl:pl,cf:S.cfg||null,co:S.co||null,bg:S.bg?{id:S.bg.id,t:S.bg.t}:null,nm:nm,pub:PUB_URL,vp:vp,lock:locked_()?1:0};
}
function who_(s){s=String(s||'').trim().slice(0,20);if(!s)throw Error('請先輸入你的名字');return s}
function chk_(k,v){
  v=v==null?'':String(v);
  if(/^(pd|i[0-4])$/.test(k))return v===''||RD.test(v);
  if(/^(ds|de|rs|re|ps|pe)$/.test(k))return v===''||RT.test(v);
  if(k==='cuts'){if(v==='')return true;const a=v.split(SEP);return a.length<=30&&a.every(x=>RT.test(x))}
  if(k==='pv')return v===''||(+v>0&&+v<=300);
  if(k==='note')return v.length<=500;
  if(k==='ph'){if(v==='')return true;const a=v.split('、');return a.length<=5&&new Set(a).size===a.length&&a.every(x=>INSN.indexOf(x)>=0)}
  return false;
}

/* ---------- 寫入 ---------- */
function unit_(p){
  const n=+p.n,d=p.d||{},who=who_(p.who),t=now_();if(!(n>=1&&n<=77))throw Error('單元編號錯誤');
  const ss=db_(),s0=ss.getSheetByName('總表'),s1=ss.getSheetByName('施工明細');
  const r0=s0.getRange(n+1,1,1,12).getDisplayValues()[0];if(+r0[0]!==n)throw Error('總表第'+(n+1)+'列不是單元'+n);
  const o={pd:r0[3],pv:r0[4],up:r0[6],i:r0.slice(7,12)},r1=find_(s1,n);
  const v1=r1?s1.getRange(r1,1,1,W1).getDisplayValues()[0]:[n].concat(K1.map(()=>''));K1.forEach((k,j)=>o[k]=v1[j+1]);
  const get=k=>/^i\d$/.test(k)?o.i[+k[1]]:o[k],set=(k,v)=>/^i\d$/.test(k)?o.i[+k[1]]=v:o[k]=v;
  const ch=Object.keys(d).filter(k=>k in LB&&String(d[k]==null?'':d[k])!==String(get(k)));
  ch.forEach(k=>{if(!chk_(k,d[k]))throw Error(LB[k]+' 格式錯誤')});
  if(o.pd&&ch.some(k=>k==='pd'||k==='pv')&&!adm_(p.key)){Utilities.sleep(600);throw Error('已完成單元的澆置日期與方量，需要管理密碼才能修改')}
  if(!ch.length)return;
  const pd0=o.pd,log=[];
  ch.forEach(k=>{const v=String(d[k]==null?'':d[k]);set(k,v);log.push([t,who,n,'修改',LB[k]+'：'+(v||'（清除）')])});
  if(!!o.pd!==(o.pv!==''))throw Error('澆置日期與實際方量要一起填寫或一起清除');
  if(ch.some(k=>/^(pd|pv|i\d)$/.test(k)))o.up=t;
  o.who=who;o.wt=t;
  s0.getRange(n+1,1,1,12).setValues([row0_(n,o)]);
  if(String(s1.getRange(1,W1).getValue())!==H1[W1-1])s1.getRange(1,W1).setValue(H1[W1-1]).setFontWeight('bold');
  const w=[n].concat(K1.map(k=>o[k]||''));if(r1)s1.getRange(r1,1,1,W1).setValues([w]);else s1.appendRow(w);
  if(ch.indexOf('ph')>=0)s0.getRange(n+1,15).setNumberFormat('@').setValue((o.ph?String(o.ph).split('、').length:0)+' / 5');
  log_(log);
  if(o.pd!==pd0)tgt_(n,o.pd);
}
function plan_(p){
  const n=+p.n,dt=String(p.dt||''),who=who_(p.who);if(!(n>=1&&n<=77)||(dt&&!RD.test(dt)))throw Error('資料錯誤');
  const ss=db_(),s=ss.getSheetByName('週預排'),r=find_(s,n),t=now_();
  if(dt){if(r)s.getRange(r,1,1,4).setValues([[n,dt,who,t]]);else s.appendRow([n,dt,who,t])}else if(r)s.deleteRow(r);
  log_([[t,who,n,'預排',dt||'取消預排']]);
}
function cfg_(p){
  needAdm_(p.key);const c=p.cf||{},ok=a=>Array.isArray(a)&&a.length<=400&&a.every(x=>RD.test(x));
  if(!Array.isArray(c.wd)||!ok(c.off)||!ok(c.on))throw Error('設定格式錯誤');
  setk_('cfg',{wd:c.wd.map(Number).filter(x=>x>=0&&x<=6),off:c.off,on:c.on});
}
/** 平面圖座標：77 個 [壁x,壁y,壁w,壁h,轉角,壁厚,格x,格y,格w,格h,引線a,b,e,f]（%）；co=null 代表還原預設 */
function co_(p){
  needAdm_(p.key);const who=who_(p.who),c=p.co,SH=['','tl','tr','bl','br'];
  if(c!==null){
    if(!Array.isArray(c)||c.length!==77)throw Error('座標格式錯誤');
    c.forEach(r=>{if(!Array.isArray(r)||r.length!==14||SH.indexOf(r[4])<0||r.some((x,j)=>j!==4&&!(typeof x==='number'&&isFinite(x)&&x>-100&&x<200)))throw Error('座標格式錯誤')});
  }
  setk_('co',c);log_([[now_(),who,'','校準',c?'更新平面圖座標':'還原預設座標']]);
}
function bgFolder_(){const it=DriveApp.getFoldersByName(BG_DIR);while(it.hasNext()){const f=it.next();if(!f.isTrashed())return f}return DriveApp.createFolder(BG_DIR)}
/** 替換底圖：p.data = data:image/jpeg;base64,...；p.reset=true 還原預設（舊圖保留在雲端硬碟） */
function bgput_(p){
  needAdm_(p.key);const who=who_(p.who);
  if(p.reset){setk_('bg',null);log_([[now_(),who,'','底圖','還原預設底圖']]);return}
  const m=/^data:image\/(jpeg|png);base64,([A-Za-z0-9+\/=]+)$/.exec(String(p.data||''));if(!m)throw Error('圖片格式錯誤');
  if(m[2].length>9e6)throw Error('圖片太大');
  const t=now_(),f=bgFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]),'image/'+m[1],'B基地底圖_'+now_('yyyyMMdd_HHmm')+'.'+(m[1]==='png'?'png':'jpg')));
  setk_('bg',{id:f.getId(),t:t});log_([[t,who,'','底圖','替換底圖：'+f.getName()]]);
}
function bgget_(){const b=getk_('bg');if(!b)return null;const f=DriveApp.getFileById(b.id).getBlob();return{id:b.id,data:'data:'+f.getContentType()+';base64,'+Utilities.base64Encode(f.getBytes())}}
function hist_(p){const n=String(+p.n);return rows_(db_().getSheetByName('歷程'),5,4000).filter(r=>r[2]===n).reverse().slice(0,80).map(r=>[r[0],r[1],r[3],r[4]])}
/** 澆置日期變動時，同步到混凝土取樣紀錄（7 天、28 天公式） */
function tgt_(n,dt){
  if(!TGT.on)return;
  try{
    const sh=SpreadsheetApp.openById(TGT.id).getSheets().filter(s=>s.getSheetId()===TGT.gid)[0];if(!sh)return;
    const k=TY[n-1]==='X'?'公母':TY[n-1]==='M'?'母':'公',lab='連續壁工程-第'+('0'+n).slice(-2)+k+'單元混凝土澆置取樣',F=TGT.row,L=Math.max(sh.getLastRow(),F);
    const v=sh.getRange(F,2,L-F+1,2).getValues();let row=0;for(let i=0;i<v.length;i++)if(String(v[i][0]).trim()===lab&&String(v[i][1]).trim()===TGT.site){row=F+i;break}
    if(!dt){if(row)sh.getRange(row,2,1,4).clearContent();return}
    if(!row){let i=v.findIndex(x=>String(x[0]).trim()==='');row=i>=0?F+i:L+1;if(sh.getRange(row,1).getValue()==='')sh.getRange(row,1).setValue((+sh.getRange(row-1,1).getValue()||0)+1);sh.getRange(row,2,1,3).setValues([[lab,TGT.site,TGT.plant]])}
    sh.getRange(row,5).setValue(Utilities.parseDate(dt,TZ,'yyyy-MM-dd')).setNumberFormat('yyyy/m/d');
    const f=sh.getRange(row,6),g=sh.getRange(row,7);
    if(f.getFormula()===''&&f.getValue()==='')f.setFormula('=E'+row+'+7').setNumberFormat('yyyy/m/d');
    if(g.getFormula()===''&&g.getValue()==='')g.setFormula('=E'+row+'+28').setNumberFormat('yyyy/m/d');
  }catch(e){log_([[now_(),'系統',n,'取樣追蹤表連動失敗',String(e.message||e)]])}
}

/* ---------- 網頁 ---------- */
const HTML_NAME='連續壁網頁.html';
function html_(){
  let id=PR.getProperty('HTML_FILE_ID');
  if(id)try{return DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8')}catch(e){}
  const it=DriveApp.getFilesByName(HTML_NAME);let f=null;while(it.hasNext()){const x=it.next();if(!x.isTrashed()&&(!f||x.getLastUpdated()>f.getLastUpdated()))f=x}
  if(!f)throw Error('雲端硬碟找不到「'+HTML_NAME+'」，請先上傳');
  PR.setProperty('HTML_FILE_ID',f.getId());return f.getBlob().getDataAsString('UTF-8');
}
/** 網頁檔換新版後，在編輯器執行一次，改抓最新上傳的檔案 */
function refreshHtml(){PR.deleteProperty('HTML_FILE_ID');const h=html_();Logger.log('網頁檔：'+h.length+' 字元，版本：'+((/<meta name="ver" content="([^"]+)"/.exec(h)||[])[1]||'第一版'))}
function wallGetOld_(){return HtmlService.createHtmlOutput(html_()).setTitle('B基地連續壁施工紀錄').addMetaTag('viewport','width=device-width,initial-scale=1,viewport-fit=cover').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)}
function api(s){
  const L=LockService.getScriptLock();
  try{
    const p=JSON.parse(s||'{}'),a=p.a;
    if(a==='verify'){if(adm_(p.key))return J({ok:1});Utilities.sleep(800);return J({ok:0,err:PR.getProperty('ADMIN_PASSWORD')?'管理密碼錯誤':'尚未設定管理密碼（指令碼屬性 ADMIN_PASSWORD）'})}
    if(a==='hist')return J({ok:1,h:hist_(p)});
    if(a==='bg')return J({ok:1,bg:bgget_()});
    const fn={unit:unit_,plan:plan_,cfg:cfg_,co:co_,bgput:bgput_,vol:vol_}[a];
    if(fn&&locked_())throw Error(LOCK_MSG);
    if(fn){L.waitLock(20000);try{fn(p)}finally{L.releaseLock()}}
    return J({ok:1,st:read_()});
  }catch(e){return J({ok:0,err:String(e&&e.message||e)})}
}