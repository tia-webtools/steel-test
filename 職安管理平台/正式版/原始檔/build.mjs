// 產生正式版：把測試版的 app.js 換掉「存檔、照片、密碼、假資料」這幾段，其餘畫面和功能共用同一份程式
// 用法：node 職安管理平台/正式版/原始檔/build.mjs
// 產生：職安管理平台/正式版/{程式碼.gs, 網頁.html}
// 每一處替換都要剛好找到一次；測試版改到這些地方時，這裡會停下來提醒，不會產生錯的檔案
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.resolve(HERE, '..'), T = path.resolve(HERE, '../../原始檔');
const VER = 'v1.4.2 · 2026/12/30', LIMIT = 512 * 1024, rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');
let s = rd(T, 'app.js');
const once = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error('要替換的地方找到 ' + n + ' 次：' + a.slice(0, 90)); s = s.replace(a, () => b) };
/* 從 a 開頭到 b 前面整段換掉 */
const cut = (a, b, c) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw Error('找不到要替換的段落：' + a.slice(0, 90)); s = s.slice(0, i) + (c || '') + s.slice(j) };
once('/* 職安管理平台（單機測試版）：資料存在瀏覽器 localStorage，照片存在 IndexedDB，不上傳、不連接 AI */', '/* 職安管理平台（正式版）：資料存在共用帳號的 Google 試算表，照片存在雲端硬碟；由 build.mjs 產生，請勿直接修改 */');
cut("const VER='", 'const UNITS=', `const VER='${VER}',KEY='safety_v1',DKEY=KEY+'_draft',UKEY=KEY+'_me';\n`);
cut('/* 一開始就放好的假名單', "const NOVD='");
cut('/* 假值星：', 'const load=(k,f)', "const dn=n=>(GRP[n]?GRP[n]+' ':'')+n;\n");
cut('const readDB=', 'const UI={', "let DB=blank(),DR=load(DKEY,null),ME=load(UKEY,{name:'',zoom:1}),ADM=false,ED=null;\n");
once("const save=()=>put(KEY,DB),saveDR=()=>DR?put(DKEY,DR):localStorage.removeItem(DKEY);", "const saveDR=()=>{if(DR)return put(DKEY,DR);try{localStorage.removeItem(DKEY)}catch(e){}};");
once("nid=p=>p+(++DB.seq)", "nid=p=>p+'~'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)");
/* 照片：這台裝置不能用 IndexedDB 時，改放在記憶體 */
once("const ph=(mode,f)=>idb().then(db=>new Promise(", "const memS=new Map(),mem={get:k=>({result:memS.get(k)}),put:(v,k)=>({result:void memS.set(k,v)}),delete:k=>({result:void memS.delete(k)}),getAllKeys:()=>({result:[...memS.keys()]})};\nconst ph=(mode,f)=>idb().catch(()=>null).then(db=>!db?(r=>r&&r.result)(f(mem)):new Promise(");
cut('async function phUrl(id)', 'const cvBlob=');
once("function toast(m){", "function toast(m){if(BUSY){HOLD=m;return}");
once("function okShow(){if(calm())return;", "function okShow(){if(BUSY){HOLDOK=1;return}if(calm())return;");
once("要輸入密碼（測試版密碼：5678）。", "要輸入職安密碼。");
once('<input class="in af" id="pw" type="password" inputmode="numeric" autocomplete="off"', '<input class="in af" id="pw" type="password" autocapitalize="off" autocomplete="off"');
cut("  pw(){if($('#pw').value!==PW)", "  nm(){", `  async pw(){const f=onPw,k=await pwAsk('#pw',2);if(!k)return;ADMK=k;ADM=true;close();f()},lock(){ADM=false;ADMK='';SHT=null;if(UI.tab==='adm')UI.tab='home';close();render();toast('已登出職安密碼')},
  async lgIn(){const k=await pwAsk('#lp',1);if(!k)return;TOK=k;put(TKEY,k);LERR='';boot()},again(){LERR='';boot()},lgOut(){ask('這台裝置下次要重新輸入密碼。確定要登出嗎？',()=>{TOK='';ADM=false;ADMK='';READY=0;put(TKEY,'');svNew();build();render()},'登出')},
  shtRe(){SHT=null;render()},wbV(v){needPw(()=>wbSee(v))},
  wbL:wbDlg,wbGo(){wbSet('*')},wbX(v){needPw(()=>needMe(()=>ask('改成人工處理後，網頁不會再把這次巡檢寫到原本的試算表，請自己在原表補上。確定嗎？',()=>wbSet(v,1),'改人工處理')))},
  async dutySync(){toast('正在讀取值星試算表…');const r=await bg({duty:1});toast(!r||r.busy?'現在比較忙，請稍後再試':MSG||'值星名單是最新的')},\n`);
once("  zoom(v,b){if(!b.src)return;", "  async zoom(v,b){if(!b.src)return;const big=await phUrl(b.dataset.ph).catch(()=>'')||b.src;");
once('<img src="${b.src}" alt="放大的照片">', '<img src="${big}" alt="放大的照片">');
cut('  demo(){ask(', '  fill:startFill');
cut('/* ---------- 示範資料（全部是假的） ---------- */', 'const allPh=');
cut('const allPh=', '/* ---------- 畫面 ---------- */');
once(`(DB.insp.length||!MOB()?'':'<div class="card stack"><b>還沒有巡檢資料</b><div class="note">想先看有資料的樣子，可以放入假的示範資料。</div><button class="btn" style="min-height:52px;font-size:16px" data-a="demo">產生示範資料</button></div>')+`, '');
once(`<h3 class="h">測試資料</h3><div class="acts"><button class="btn" data-a="demo">產生示範資料</button><button class="btn d" data-a="wipe">清除測試資料</button></div>`, '');
once("${MOB()?'<div class=\"acts\"><button class=\"btn\" data-a=\"demo\">產生示範資料</button><button class=\"btn d\" data-a=\"wipe\">清除測試資料</button></div>':''}", '<button class="btn d" style="min-height:48px" data-a="lgOut">這台裝置登出</button>');
once('職安管理平台 測試版 ${VER}', '職安管理平台 ${VER}');
/* 值星：試算表有排的日子照試算表；要換人需要職安密碼，換過的以網頁為準 */
once("  duty(v){needMe(()=>{ED={k:'duty',day:v,who:(DB.duty[v]||[]).slice()};dutyDlg()})}", "  duty(v){const go=()=>needMe(()=>{ED={k:'duty',day:v,who:(DB.duty[v]||[]).slice()};dutyDlg()});SHEETD[v]?needPw(go):go()}");
once("if(e.who.length)DB.duty[e.day]=e.who;else delete DB.duty[e.day];log(", "dutySet(e.day,e.who);log(");
once("  dutyOk(){const e=ED;needMe(", `  dutyRe(){const x=ED.day,o=DB.duty[x]||[];needMe(()=>{dutySet(x,SHEETD[x]);log('','值星恢復照試算表',md(x)+'：'+o.join('、')+' → '+SHEETD[x].join('、'));done('已恢復照試算表')})},
  wkSw(){const L=wkL();if(!L.length)return toast('這週和之後都還沒有排班');needPw(()=>needMe(()=>{const n=add(mon(today()),7),v=mon(UI.dw);ED={k:'wk'};wkWeek(v>=n&&L.includes(v)?v:L.includes(n)?n:L[0]);wkDlg()}))},
  wkA(v){wkWeek(v);wkRe()},wkF(v){wkFrom(v);wkRe()},wkT(v){ED.to=v;wkRe()},wkX(v){const d=ED.days;ED.days=d.includes(v)?d.filter(x=>x!==v):d.concat(v).sort();if(ED.days.some(x=>DB.duty[x].includes(ED.to)))ED.to='';wkRe()},
  wkOk(){const e=ED;if(!e.from)return toast('請選要換掉誰');if(!e.days.length)return toast('請選哪幾天');if(!e.to)return toast('請選換成誰');needMe(()=>{e.days.forEach(x=>dutySet(x,DB.duty[x].map(n=>n===e.from?e.to:n)));log('','值星換人',e.days.map(md).join('、')+'：'+e.from+' → '+e.to);UI.dw=e.a;done('已換成 '+e.to)})},
  dutyOk(){const e=ED;if(SHEETD[e.day]&&!e.who.length)return toast('至少選一個人，或按「恢復照試算表」');needMe(`);
once('<button class="btn p" style="min-height:50px" data-a="dutyOk">', `\${dutyCh(ED.day,DB.duty[ED.day]||[])?'<button class="btn" data-a="dutyRe">恢復照試算表（'+E(SHEETD[ED.day].map(dn).join('、'))+'）</button>':''}<button class="btn p" style="min-height:50px" data-a="dutyOk">`);
once(`'<span class="mu">＋ 排人</span>'}`, `'<span class="mu">＋ 排人</span>'}\${dutyWas(x)}`);
cut("${days.some(x=>(DB.duty[x]||[]).some(n=>DP.includes(n)))", "</div><div class=\"li\">${days.map(", "${Object.keys(SHEETD).length?'<br>值星試算表有排的日子，會自動照試算表；在這裡換過的，以這裡為準（不會改到試算表）。 <button class=\"lnk\" data-a=\"dutySync\">立即更新</button>':''}${MSG?'<br><b class=\"ng\">'+E(MSG)+'</b>':''}");
once("</div><div class=\"li\">${days.map(x=>{const n=DB.duty", "</div><button class=\"btn p\" style=\"min-height:50px\" data-a=\"wkSw\">整週換人</button><div class=\"li\">${days.map(x=>{const n=DB.duty");
/* 巡檢內容：匯入的舊資料要說明不會改到原表 */
once("</dl>${L.length?`<div class=\"li\">${L.map(row).join('')}</div>`", "</dl>${wbAt(i)}${i.old&&WBS?'<div class=\"note\">這是匯入的舊資料，在這裡修改，原本的試算表不會跟著改。</div>':''}${L.length?`<div class=\"li\">${L.map(row).join('')}</div>`");
/* 存成 Word：照片在雲端，這台裝置沒有就先下載（一次 12 張，失敗的再試一次）；還是拿不到就提醒 */
once("for(const id of L.flatMap(allP))if(!(id in at))try{const b=await ph('readonly',s=>s.get(id));at[id]=b?pics.push(await wLoad(b)):0}catch(e){at[id]=0}",
  "const A0=[...new Set(L.flatMap(allP))];for(let t=0;t<2;t++)for(let a=0;a<A0.length;a+=12)await getPh(A0.slice(a,a+12),0);for(const id of A0)try{at[id]=urls[id]?pics.push(await wLoad(await(await fetch(urls[id])).blob())):0}catch(e){at[id]=0}const miss=A0.filter(i=>!at[i]).length;");
once("docx(body,pics,0,name)}", "docx(body,pics,0,name);if(miss)toast('Word 已下載，但有 '+miss+' 張照片讀不到，請再試一次')}");
/* 後台多一個「試算表」 */
once("['p','檢查人']].map(", "['p','檢查人'],['s','試算表']].map(");
once("v=q||UI.av==='p'?UI.av:'l'", "v=q||UI.av==='p'||UI.av==='s'?UI.av:'l'");
once("if(v==='p')return tb+vPpl()+", "if(v==='p'||v==='s')return tb+(v==='s'?vSht():vPpl())+");
/* 畫面外框 */
once("function render(){if(UI.tab", "function render(){if(!TOK||!READY){document.body.classList.toggle('m',MOB());$('#app').innerHTML=vLogin();return}if(UI.tab");
cut('<div class="test">${m?', '\n  <header', '${wbBar()}');
once("pw:'pw',", "pw:'pw',lp:'lgIn',");
cut('/* 同一台裝置開兩個分頁時', 'let wm=MOB()');
once('\nrender();\n})();', '\nboot();\n})();');
once('/* ---------- 小元件 ---------- */', rd(HERE, '雲端.js') + '/* ---------- 小元件 ---------- */');
const left = /測試版|\bDP\b|\bDV\b|rota\(|seed|5678|'demo'|"demo"|wipe/.exec(s); if (left) throw Error('還有測試版的內容沒換掉：' + s.slice(left.index - 40, left.index + 60));
/* Google 的網頁服務會誤判字串裡的 :// 和 <?，先寫成不會誤判的樣子（內容不變） */
s = s.replace(/:\/\//g, ':\\/\\/').replace(/<\?xml/g, '<\\?xml');
new Function(s);
const HOME = 'https://script.google.com/macros/s/AKfycbx6-U0ap722k7A9GAV_t0mnwVgGYX4fXACkbNLWPG-zjPL6XCcoFtdSYJaTIWeMLlH2/exec';
const top = rd(T, 'topbar.html').trim(), A = '<a href="職安管理平台-測試版.html" target="_top">'; if (top.split(A).length !== 2) throw Error('首頁列的連結和預期不同');
const html = rd(T, 'app.html').replace('（測試版）', '').replace('/*__PILECSS__*/', () => rd(T, 'pile_style.css')).replace('/*__CSS__*/', () => rd(T, 'style.css')).replace('/*__ANIM__*/', () => rd(T, 'anim.css') + rd(HERE, '雲端.css'))
  .replace('<!--__TOPBAR__-->', () => top.replace(A, `<a href="${HOME}" target="_top">`)).replace('/*__APP__*/', () => s);
const gs = rd(HERE, '後端.js'); new Function(gs);
for (const [n, t] of [['網頁.html', html], ['程式碼.gs', gs]]) { fs.writeFileSync(path.join(OUT, n), t); const z = Buffer.byteLength(t); console.log(n, z, 'bytes', z < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！'); if (z >= LIMIT) process.exitCode = 1 }
