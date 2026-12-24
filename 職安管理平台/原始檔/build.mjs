// 產生網頁：把「原始檔」裡的零件組合成上一層的「職安管理平台-測試版.html」
// 用法：node 職安管理平台/原始檔/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const SRC = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const LIMIT = 512 * 1024, name = '職安管理平台-測試版.html';
const html = rd('app.html').replace('/*__PILECSS__*/', () => rd('pile_style.css')).replace('/*__CSS__*/', () => rd('style.css')).replace('/*__ANIM__*/', () => rd('anim.css'))
  .replace('<!--__TOPBAR__-->', () => rd('topbar.html').trim()).replace('/*__APP__*/', () => rd('app.js'));
const out = path.resolve(SRC, '..', name);
fs.writeFileSync(out, html);
const n = fs.statSync(out).size;
console.log(name, n, 'bytes', n < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！');
if (n >= LIMIT) process.exitCode = 1;
