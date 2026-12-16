// 產生 C基地 網頁：把「C基地/原始檔」資料夾裡的零件組合成上一層（C基地/）的兩個網頁檔
//   鋼支撐網頁-測試版.html     ← app.html + pile_style.css + bg_full.js + app.js + topbar.html + anim.html + tour.html
//   （產生時會拿掉 JS 的 /* 說明 */，底圖已存成黑白 1-bit PNG）
//   鋼支撐送審資料-測試版.html ← pdoc.html + bg_full.js + app.js 的幾何段落（含圍苓）+ pdoc_lib.js + pdoc_app.js
// 用法（在任何位置都可以）：node C基地/原始檔/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, '..');
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const LIMIT = 512 * 1024;
/* ---------- 產生網頁時拿掉 JS 的區塊說明（原始檔保留；字串、正規表示式裡的不動）---------- */
function stripComments(src){
  let o='',i=0,n=src.length,last='';
  const reBefore=c=>!c||'(,=:[!&|?{};+-*%<>~^'.includes(c);
  while(i<n){const c=src[i],d=src[i+1];
    if(c==='/'&&d==='*'){const j=src.indexOf('*/',i+2);if(j<0)throw new Error('unclosed comment');
      const prevNL=o.length===0||o[o.length-1]==='\n';i=j+2;
      if(prevNL&&src[i]==='\n')i++;           /* 整行說明：連換行一起拿掉 */
      else{while(o.length&&(o[o.length-1]===' '||o[o.length-1]==='\t'))o=o.slice(0,-1)} /* 行尾說明：拿掉前面的空白 */
      continue}
    if(c==='/'&&d==='/'){/* 單行說明不動（很少），避免誤判網址 */o+=c;i++;last=c;continue}
    if(c==='"'||c==="'"||c==='`'){let j=i+1;while(j<n&&src[j]!==c){if(src[j]==='\\')j++;j++}o+=src.slice(i,j+1);i=j+1;last=c;continue}
    if(c==='/'&&reBefore(last)){let j=i+1,cls=false;while(j<n){const e=src[j];if(e==='\\'){j+=2;continue}if(e==='[')cls=true;else if(e===']')cls=false;else if(e==='/'&&!cls)break;else if(e==='\n')break;j++}
      o+=src.slice(i,j+1);i=j+1;last='/';continue}
    o+=c;if(!/\s/.test(c))last=c;
    /* 關鍵字後面的 / 也是正規表示式：return /x/ */
    if(/[a-zA-Z_$0-9]/.test(c)){let k=i;while(k+1<n&&/[a-zA-Z_$0-9]/.test(src[k+1])){k++;o+=src[k]}const w=src.slice(i,k+1);last=/^(return|typeof|case|in|of|new|delete|void|throw)$/.test(w)?'(':w.slice(-1);i=k+1;continue}
    i++}
  return o}
const rdJ = f => stripComments(rd(f));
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
main = main.replace('/*__PILECSS__*/', () => rd('pile_style.css')).replace('/*__BG__*/', () => bg).replace('/*__APP__*/', () => stripComments(appJs))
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
pdoc = pdoc.replace('/*__BG__*/', () => bg).replace('/*__SHARED__*/', () => stripComments(shared))
  .replace('/*__LIB__*/', () => rdJ('pdoc_lib.js')).replace('/*__APP__*/', () => rdJ('pdoc_app.js'));
write('鋼支撐送審資料-測試版.html', pdoc);
