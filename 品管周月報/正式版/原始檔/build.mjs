// 產生正式版：測試版的畫面和功能共用同一份 app.js，只把「資料從哪裡來」換成 Google Apps Script
// 用法：node 品管周月報/正式版/原始檔/build.mjs
// 產生：品管周月報/正式版/{程式碼.gs, 網頁.html, appsscript.json}
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.resolve(HERE, '..'), T = path.resolve(HERE, '../../原始檔');
const VER = 'v1.4 · 2026/12/27', LIMIT = 512 * 1024, rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');
const node = s => s.replace(/\nif\(typeof module!=='undefined'\)module\.exports=.*\n?$/, '\n');
let app = rd(T, 'app.js');
const once = (a, b) => { const n = app.split(a).length - 1; if (n !== 1) throw Error('要替換的地方找到 ' + n + ' 次：' + a.slice(0, 80)); app = app.replace(a, () => b) };
once("/* 品管周月報（單機測試版）：資料是假資料，設定存在瀏覽器 localStorage，不上傳 */", "/* 品管周月報（正式版）：由 build.mjs 產生，請勿直接修改 */");
app = app.replace(/const VER='[^']*',KEY='qc_test_v1';/, () => `const VER='${VER}',KEY='qc_v1';`);
if (!app.includes("KEY='qc_v1'")) throw Error('版本號那一行和預期不同');
once('/*__BACK__*/', rd(HERE, 'back_gas.js'));
/* Google 的網頁服務會誤判字串裡的 :// ，先寫成不會誤判的樣子（內容不變） */
const js = s => s.replace(/:\/\//g, ':\\/\\/');
let html = rd(T, 'app.html').replace('（測試版）', '').replace('品管周月報（測試版）', '品管周月報').replace('/*__CSS__*/', () => rd(T, 'style.css'))
  .replace('/*__MON__*/', () => js(node(rd(T, 'mon.js')))).replace('/*__FAKE__*/', '').replace('/*__APP__*/', () => js(app));
/* 最上面的橫條換成和職安管理平台一樣的首頁列（左邊「首頁」連回平實安居（二期）施工項目管理工具） */
const HOME = 'https://script.google.com/macros/s/AKfycbx6-U0ap722k7A9GAV_t0mnwVgGYX4fXACkbNLWPG-zjPL6XCcoFtdSYJaTIWeMLlH2/exec', TOPA = '<a href="職安管理平台-測試版.html" target="_top">', topbar = rd(T, 'topbar.html').trim();
if (topbar.split(TOPA).length !== 2 || html.split('<div class="top"><span>品管周月報</span></div>').length !== 2) throw Error('首頁列和預期不同');
html = html.replace('<div class="top"><span>品管周月報</span></div>', () => topbar.replace(TOPA, `<a href="${HOME}" target="_top">`));
if (/makeFake\(|測試版密碼/.test(html)) throw Error('正式版裡還有測試版的內容');
new Function(html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>')));
const gs = rd(HERE, '後端.js'); new Function(gs);
for (const [n, t] of [['網頁.html', html], ['程式碼.gs', gs], ['appsscript.json', rd(HERE, 'appsscript.json')]]) { fs.writeFileSync(path.join(OUT, n), t); const z = Buffer.byteLength(t); console.log(n, z, 'bytes', z < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！'); if (z >= LIMIT) process.exitCode = 1 }
