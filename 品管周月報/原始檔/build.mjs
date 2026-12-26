// 產生測試版網頁：把「原始檔」組合成上一層的「品管周月報-測試版.html」
// 用法：node 品管周月報/原始檔/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const SRC = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const LIMIT = 512 * 1024, name = '品管周月報-測試版.html';
const node = s => s.replace(/\nif\(typeof module!=='undefined'\)module\.exports=.*\n?$/, '\n');
const html = rd('app.html').replace('/*__CSS__*/', () => rd('style.css')).replace('/*__MON__*/', () => node(rd('mon.js')))
  .replace('/*__FAKE__*/', () => node(rd('fake.js'))).replace('/*__APP__*/', () => rd('app.js').replace('/*__BACK__*/', () => rd('back_test.js')));
/* 測試版是公開網頁：不能有工地、公司名稱和試算表連結 */
for (const k of ['平實', '安居', '豐譽', '住都', '國家住宅', '臺南', '台南', '東區', '社會住宅', '恆億', '喻台生', 'script.google', 'docs.google', 'github']) if (html.includes(k)) throw Error('測試版裡還有不能公開的字：' + k);
new Function(html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>')));
const out = path.resolve(SRC, '..', name);
fs.writeFileSync(out, html);
const n = fs.statSync(out).size;
console.log(name, n, 'bytes', n < LIMIT ? '（小於 512KB）' : '⚠ 超過 512KB！');
if (n >= LIMIT) process.exitCode = 1;
