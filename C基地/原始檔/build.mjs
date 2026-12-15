// 產生 C基地 網頁：把「C基地/原始檔」資料夾裡的零件組合成上一層（C基地/）的兩個網頁檔
//   鋼支撐網頁-測試版.html     ← app.html + pile_style.css + bg_full.js + app.js + topbar.html + anim.html + tour.html
//   鋼支撐送審資料-測試版.html ← pdoc.html + bg_full.js + app.js 的幾何段落（含圍苓）+ pdoc_lib.js + pdoc_app.js
// 用法（在任何位置都可以）：node C基地/原始檔/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, '..');
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const LIMIT = 512 * 1024;
const write = (name, html) => {
  const f = path.join(OUT, name);
  fs.writeFileSync(f, html);
  const n = fs.statSync(f).size;
  console.log(name, n, 'bytes', n < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！');
  if (n >= LIMIT) process.exitCode = 1;
};

/* ---------- 主網頁 ---------- */
const appJs = rd('app.js'), bg = rd('bg_full.js');
let main = rd('app.html');
main = main.replace('/*__PILECSS__*/', () => rd('pile_style.css')).replace('/*__BG__*/', () => bg).replace('/*__APP__*/', () => appJs)
  .replace('<!--__TOPBAR__-->', () => rd('topbar.html').trim())
  .replace('<!--__ANIM__-->', () => rd('anim.html').trim())
  .replace('<!--__TOUR__-->', () => rd('tour.html').trim());
write('鋼支撐網頁-測試版.html', main);

/* ---------- 送審資料頁（幾何與標準取自 app.js，兩頁一致） ---------- */
const app = appJs.split('\n');
const pick = (start, end) => { const a = app.findIndex(l => l.startsWith(start)); if (a < 0) throw new Error('找不到 ' + start); if (!end) return app[a]; const b = app.findIndex((l, i) => i >= a && l.startsWith(end)); if (b < 0) throw new Error('找不到 ' + end); return app.slice(a, b + 1).join('\n') };
const shared = '/* ===== 鋼支撐幾何與標準（取自鋼支撐網頁 app.js，兩頁一致） ===== */\n' +
  pick('var WX=', 'function isW(k)') + '\n' + pick('var VB=') + '\n' + pick('var GLV=') + '\n' + pick('function glTxt(') + '\n' + pick('var CKI=') + '\n' + pick('var WCKDEF=') + '\n';
let pdoc = rd('pdoc.html');
pdoc = pdoc.replace('/*__BG__*/', () => bg).replace('/*__SHARED__*/', () => shared)
  .replace('/*__LIB__*/', () => rd('pdoc_lib.js')).replace('/*__APP__*/', () => rd('pdoc_app.js'));
write('鋼支撐送審資料-測試版.html', pdoc);
