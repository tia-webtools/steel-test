// 產生網頁：把零件組合成上一層的「工程師回報-測試版.html」
// 用法：node 工程師回報/原始檔/build.mjs
// 首頁列、按鈕樣式、動畫直接沿用「職安管理平台/原始檔」，兩個網頁的外觀才會一致
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const SRC = path.dirname(fileURLToPath(import.meta.url)), OLD = path.resolve(SRC, '../../職安管理平台/原始檔');
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8'), old = f => fs.readFileSync(path.join(OLD, f), 'utf8');
const LIMIT = 512 * 1024, name = '工程師回報-測試版.html';
const html = rd('app.html').replace('/*__PILECSS__*/', () => old('pile_style.css')).replace('/*__CSS__*/', () => old('style.css')).replace('/*__ANIM__*/', () => old('anim.css') + '\n' + rd('style.css'))
  .replace('<!--__TOPBAR__-->', () => old('topbar.html').trim().replace('職安管理平台-測試版.html', name)).replace('/*__APP__*/', () => rd('art.js') + '\n' + rd('app.js'));
const out = path.resolve(SRC, '..', name);
fs.writeFileSync(out, html);
const n = fs.statSync(out).size;
console.log(name, n, 'bytes', n < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！');
if (n >= LIMIT) process.exitCode = 1;
