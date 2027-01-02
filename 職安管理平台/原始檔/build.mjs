// 產生網頁：把「原始檔」裡的零件組合成上一層的「職安管理平台-測試版.html」
// 用法：node 職安管理平台/原始檔/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const SRC = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const LIMIT = 512 * 1024, name = '職安管理平台-測試版.html';
/* 測試版是公開網頁：產生時把工地、公司名稱換掉。原始檔和正式版不受影響 */
const swap = (t, L) => { for (const [a, b] of L) { if (!t.includes(a)) throw Error('找不到要換掉的文字：' + a); t = t.replaceAll(a, () => b) } return t };
const app = swap(rd('app.js'), [
  ['國家住宅及都市更新中心<br>臺南市東區平實安居(二期)社會住宅新建統包工程', '○○主辦機關<br>○○工程'],
  ['(豐譽-職安室)', '(職安室)'], ['豐譽-職安室', '公司-職安室'], ['職安署-南區職安中心', '職安署'], ['(南分署)', ''], ['住都中心', '主辦機關'],
  /* 同事以前填的資料：讀出來時把舊單位名稱換成新的（用編碼寫，網頁裡才看不到原名） */
  ['return JSON.parse(localStorage.getItem(k))||f', "return JSON.parse((localStorage.getItem(k)||'null').replaceAll('\\u4f4f\\u90fd\\u4e2d\\u5fc3','主辦機關'))||f"]]);
const top = swap(rd('topbar.html').trim().replace(/<a [\s\S]*?<\/a>/, ''), [['平實安居（二期）施工項目管理工具', '職安管理平台（測試版）'], ['padding:0 12px 0 4px', 'padding:0 16px']]);
const html = rd('app.html').replace('/*__PILECSS__*/', () => rd('pile_style.css')).replace('/*__CSS__*/', () => rd('style.css')).replace('/*__ANIM__*/', () => rd('anim.css'))
  .replace('<!--__TOPBAR__-->', () => top).replace('/*__APP__*/', () => app);
for (const k of ['平實', '安居', '豐譽', '住都', '國家住宅', '臺南', '台南', '東區', '社會住宅', 'script.google', 'docs.google', 'github']) if (html.includes(k)) throw Error('測試版裡還有不能公開的字：' + k);
const out = path.resolve(SRC, '..', name);
fs.writeFileSync(out, html);
const n = fs.statSync(out).size;
console.log(name, n, 'bytes', n < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！');
if (n >= LIMIT) process.exitCode = 1;
