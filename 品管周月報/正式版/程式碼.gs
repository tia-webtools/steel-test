/* 品管周月報（正式版）後端：只「讀」自主檢查統計表和送審管制總表，不寫入任何試算表
   密碼、試算表編號、設定都存在這個 Apps Script 專案的「指令碼屬性」，不在程式裡。由 build.mjs 產生 程式碼.gs，請勿直接修改 程式碼.gs */
const TZ = 'Asia/Taipei';
/* 設定碼的雜湊（設定碼本身不在程式裡）：用來第一次設定、換密碼、換試算表 */
const SETUP = '5aabf98f17e4d1ad:19ebddc291f3e743cfd495bf0baed4f86eebcf346771601e2849338edf18c18c';
const NAMES_ = { cb: '土建B基地', cc: '土建C基地', eb: '機電B基地', ec: '機電C基地', sub: '送審管制總表' };
const SRC_KEYS = { cb: ['土建', 'B'], cc: ['土建', 'C'], eb: ['機電', 'B'], ec: ['機電', 'C'] };
const P_ = () => PropertiesService.getScriptProperties();
const err_ = (m, code) => { const e = Error(m); e.code = code || ''; return e };
const hex_ = b => b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
function hash_(pw, salt) { let h = salt + '|' + pw; for (let i = 0; i < 60; i++) h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + h, Utilities.Charset.UTF_8)); return h }
const chk_ = (v, pw) => { if (!v) return false; const a = v.split(':'); return hash_(pw, a[0]) === a[1] };
function sign_(exp) { const P = P_(); return hex_(Utilities.computeHmacSha256Signature('qc.' + exp, P.getProperty('KEY') + P.getProperty('PW'), Utilities.Charset.UTF_8)) }
function auth_(tok) { const a = String(tok || '').split('.'); if (!P_().getProperty('PW')) throw err_('還沒有設定密碼，請按「第一次設定」', 'login'); if (a.length !== 2 || !(+a[0] > Date.now()) || sign_(a[0]) !== a[1]) throw err_('請重新輸入密碼', 'login') }
/* 設定密碼（改共用設定、logo、密碼要用）：存在指令碼屬性 ADM；還沒有時沿用目前的登入密碼並存起來。檢查都在這裡（後端），不是只在畫面上擋 */
function adm_() { const P = P_(); let v = P.getProperty('ADM'); if (!v) { v = P.getProperty('PW') || ''; if (v) P.setProperty('ADM', v) } return v }
function asig_(exp) { const P = P_(); return hex_(Utilities.computeHmacSha256Signature('qa.' + exp, P.getProperty('KEY') + adm_(), Utilities.Charset.UTF_8)) }
function aauth_(t) { const a = String(t || '').split('.'); if (a.length !== 2 || !(+a[0] > Date.now()) || asig_(a[0]) !== a[1]) throw err_('請先在「設定」頁輸入設定密碼', 'adm') }
function admIn_(p) { const C = CacheService.getScriptCache(), n = +(C.get('afail') || 0); if (n >= 5) throw err_('設定密碼錯太多次，請 10 分鐘後再試');
  if (!chk_(adm_(), String(p.apw || ''))) { C.put('afail', String(n + 1), 600); throw err_('設定密碼不對') } const exp = Date.now() + 8 * 36e5; return { atok: exp + '.' + asig_(exp) } }
/* 改密碼：要先輸入設定密碼。改登入密碼＝所有已登入的裝置都要重新登入；改設定密碼＝要重新輸入設定密碼 */
function pwSet_(p) { aauth_(p.atok); const pw = String(p.pw || ''), P = P_(), s = Utilities.getUuid();
  if (p.kind === 'login') { if (pw.length < 4) throw err_('登入密碼至少 4 個字'); adm_(); P.setProperty('PW', s + ':' + hash_(pw, s)); return { msg: '登入密碼改好了，所有裝置都要用新密碼重新登入' } }
  if (p.kind === 'adm') { if (pw.length < 6) throw err_('設定密碼至少 6 個字'); P.setProperty('ADM', s + ':' + hash_(pw, s)); return { msg: '設定密碼改好了，請用新的設定密碼再解鎖一次' } }
  throw err_('不認得的要求') }
/* 失敗太多次先擋 10 分鐘 */
function login_(p) { const C = CacheService.getScriptCache(), n = +(C.get('fail') || 0); if (n >= 8) throw err_('密碼錯太多次，請 10 分鐘後再試'); const v = P_().getProperty('PW'); if (!v) throw err_('還沒有設定密碼，請按「第一次設定」');
  if (!chk_(v, String(p.pw || ''))) { C.put('fail', String(n + 1), 600); throw err_('密碼不對') } const exp = Date.now() + 30 * 864e5; return { tok: exp + '.' + sign_(exp) } }
const idOf_ = u => { const m = /\/d\/([A-Za-z0-9_-]{20,})/.exec(u) || /^([A-Za-z0-9_-]{20,})$/.exec(u); if (!m) throw err_('這不是 Google 試算表的連結：' + String(u).slice(0, 40)); return m[1] };
function setup_(p) { const C = CacheService.getScriptCache(), n = +(C.get('sfail') || 0); if (n >= 5) throw err_('設定碼錯太多次，請 10 分鐘後再試');
  if (!chk_(SETUP, String(p.code || ''))) { C.put('sfail', String(n + 1), 600); throw err_('設定碼不對') }
  const pw = String(p.pw || ''); if (pw.length < 4) throw err_('密碼至少 4 個字'); const P = P_(), S = p.src || {}, got = {}; adm_();
  Object.keys(S).forEach(k => { if (!SRC_KEYS[k] && k !== 'sub') return; const id = idOf_(S[k]); let ss; try { ss = open_(id) } catch (e) { throw err_('打不開「' + NAMES_[k] + '」的試算表（' + why_(e) + '）') }
    if (k === 'sub') { if (!ss.get('統計總表')) throw err_('送審管制總表裡找不到「統計總表」分頁') } else if (!ss.get('(施工)總表') && !ss.get('(材料)總表')) throw err_('「' + ss.title + '」裡找不到「(施工)總表」或「(材料)總表」分頁'); got[k] = id });
  const miss = Object.keys(SRC_KEYS).concat('sub').filter(k => !got[k] && !P.getProperty('SRC_' + k)); if (miss.length) throw err_('第一次設定要填全部 5 個試算表連結');
  Object.keys(got).forEach(k => P.setProperty('SRC_' + k, got[k])); const s = Utilities.getUuid(); P.setProperty('PW', s + ':' + hash_(pw, s)); P.setProperty('KEY', Utilities.getUuid());
  return { msg: '設定好了，請用新密碼登入（其他裝置也要重新登入）' } }
/* 讀試算表：用 Sheets API（進階服務），權限只要「查看試算表」。SpreadsheetApp.openById 需要可編輯權限，所以不用它 */
const why_ = e => String(e && e.message || e).replace(/^.*?:\s*/, '').slice(0, 120);
function open_(id) { const m = Sheets.Spreadsheets.get(id, { fields: 'properties.title,sheets.properties(title,hidden)' }), sh = (m.sheets || []).map(x => x.properties);
  const mk = p => ({ name: p.title, hidden: !!p.hidden, rng: r => "'" + p.title.replace(/'/g, "''") + "'" + (r ? '!' + r : '') });
  return { id, title: m.properties.title, sheets: sh.map(mk), get: n => { const p = sh.find(x => x.title === n); return p ? mk(p) : null } } }
/* 一次讀好幾個範圍；raw＝原始值（日期變成序號），否則＝畫面上看到的文字。每列補齊成一樣寬 */
function vals_(id, rngs, raw) { if (!rngs.length) return []; const r = Sheets.Spreadsheets.Values.batchGet(id, { ranges: rngs, valueRenderOption: raw ? 'UNFORMATTED_VALUE' : 'FORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER' });
  return (r.valueRanges || []).map(v => { const V = v.values || [], w = V.reduce((a, x) => Math.max(a, x.length), 0); return V.map(x => { const a = x.slice(); while (a.length < w) a.push(''); return a }) }) }
/* 日期：試算表的日期格子、或文字（民國、西元都可以） */
function day_(v) { if (typeof v === 'number') return v > 20000 && v < 80000 ? new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10) : ''; if (v instanceof Date) return isNaN(v) ? '' : Utilities.formatDate(v, TZ, 'yyyy-MM-dd'); const m = /(\d{2,4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/.exec(String(v || '')); if (!m) return ''; let y = +m[1]; if (y < 1911) y += 1911; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) }
const n_ = v => typeof v === 'number' ? v : (+String(v).replace(/,/g, '') || 0);
/* 自主檢查：各檔的 (施工)總表、(材料)總表，C 欄自檢日期、F 工項、G 檢查項目、H 自檢次數、I 缺失（和原本的統計試算表一樣） */
function src_(warn) { const P = P_(), out = [];
  Object.keys(SRC_KEYS).forEach(k => { const id = P.getProperty('SRC_' + k), [pro, site] = SRC_KEYS[k]; if (!id) { warn.push(pro + site + '基地的試算表還沒設定'); return } let ss; try { ss = open_(id) } catch (e) { warn.push(pro + site + '基地的試算表打不開（' + why_(e) + '）'); return }
    const T = [['(施工)總表', '施工'], ['(材料)總表', '材料']].filter(([tab]) => { if (ss.get(tab)) return true; warn.push(pro + site + '基地找不到「' + tab + '」') }), V = vals_(id, T.map(([tab]) => ss.get(tab).rng('C3:I')), true);
    T.forEach(([tab, typ], j) => { V[j].forEach(r => { const d = day_(r[0]); if (!d) return; out.push({ pro, typ, site, date: d, item: String(r[3]).trim(), name: String(r[4]).replace(/\r/g, '').trim(), cnt: n_(r[5]), def: n_(r[6]) }) }) }) });
  return out }
/* 送審管制：統計總表（兩張表）＋各分頁的明細 */
function sub_(warn) { const id = P_().getProperty('SRC_sub'), o = { upd: '', st: [], wk: [], wkLabel: '上週', det: [], hd: {} }; if (!id) { warn.push('送審管制總表還沒設定'); return o } let ss; try { ss = open_(id) } catch (e) { warn.push('送審管制總表打不開（' + why_(e) + '）'); return o }
  const tabs = ss.sheets.filter(s => s.name === '統計總表' || !(/空白|舊|副本/.test(s.name) || s.hidden)), all = vals_(id, tabs.map(s => s.rng()), false), VV = {}; tabs.forEach((s, i) => VV[s.name] = all[i]);
  /* 明細每一列的底色（試算表裡手動塗的綠、粉橘、白），簡報照這個顏色 */
  const BG = {}, dt = tabs.filter(s => s.name !== '統計總表'), hx = c => { const v = ['red', 'green', 'blue'].map(k => Math.round(((c || {})[k] || 0) * 255)); return v.every(x => x === 255) ? '' : '#' + v.map(x => ('0' + x.toString(16)).slice(-2)).join('') };
  if (dt.length) try { (Sheets.Spreadsheets.get(id, { ranges: dt.map(s => s.rng('A1:A')), fields: 'sheets(properties.title,data.rowData.values.effectiveFormat.backgroundColor)' }).sheets || []).forEach(sh => { const d = (sh.data || [])[0] || {}; BG[sh.properties.title] = (d.rowData || []).map(r => { const v = (r.values || [])[0]; return v && v.effectiveFormat ? hx(v.effectiveFormat.backgroundColor) : '' }) }) } catch (e) { warn.push('讀不到送審明細的底色（' + why_(e) + '）') }
  const st = VV['統計總表']; if (st) { const V = st, t = r => r.map(x => String(x).replace(/\s+/g, ''));
    V.forEach(r => r.forEach(c => { const m = /更新日期[:：]\s*(\S+)/.exec(c); if (m) o.upd = m[1] }));
    const h1 = V.findIndex(r => t(r).includes('總件數') && t(r).includes('業主核定')), h2 = V.findIndex((r, i) => i > h1 && t(r)[1] === '類別');
    if (h1 >= 0) for (let i = h1 + 1; i < V.length; i++) { const r = V[i]; if (!String(r[1]).trim() || /數量統計/.test(r[1])) break; o.st.push([String(r[1]).trim()].concat(r.slice(2, 10).map(n_), [String(r[10]).trim()])) }
    if (h2 >= 0) { o.wkLabel = String(V[h2][2]).trim() || '上週'; for (let i = h2 + 2; i < V.length; i++) { const r = V[i]; if (!String(r[1]).trim()) break; o.wk.push([String(r[1]).trim()].concat(r.slice(2, 15).map(n_), [String(r[15]).trim()])) } }
  } else warn.push('送審管制總表找不到「統計總表」');
  tabs.forEach(s => { const nm = s.name; if (nm === '統計總表') return; const V = VV[nm], h = V.findIndex(r => String(r[0]).replace(/\s/g, '') === '序號'); if (h < 0) return;
    const H = V[h].map(x => String(x).replace(/\s/g, '')), col = f => H.findIndex(f), cCode = col(x => x === '文件編號'), cName = col(x => x.includes('送審項目')), cPlan = col(x => x.includes('預定')), cRef = col(x => x.includes('文號')), cStart = col(x => x.includes('內控')), cFac = col(x => x.includes('廠驗')), cNote = col(x => x === '備註'), G = [];
    H.forEach((x, i) => { if (/^第.+次/.test(x)) G.push(i) });
    for (let i = h + 3; i < V.length; i++) { const r = V[i], name = cName >= 0 ? String(r[cName]).trim() : ''; if (!name) continue; const R = [];
      G.forEach(g => { const a = [r[g], r[g + 1], r[g + 2]].map(x => String(x || '').trim()); if (a.some(Boolean)) R.push(a) });
      const cv = c => c >= 0 ? String(r[c] == null ? '' : r[c]).trim() : '';
      o.det.push({ cat: nm, no: String(r[0]).trim(), code: cv(cCode), name, plan: cv(cPlan), R, ref: cv(cRef), start: cv(cStart), fac: cv(cFac), note: cv(cNote), bg: (BG[nm] || [])[i] || '' }) }
    /* 明細照範本的欄位：有哪些欄、備查文號的欄名、最多幾次 */
    o.hd[nm] = { ref: cRef >= 0 ? String(V[h][cRef]).replace(/\s+/g, '') : '備查文號', start: cStart >= 0, fac: cFac >= 0, n: G.length } });
  return o }
/* 設定（起始累計、工程項目、標題、修改紀錄）：存成好幾段，每段小於 8000 字 */
function cfgGet_() { const P = P_(), n = +(P.getProperty('CFG_N') || 0); if (!n) return null; let s = ''; for (let i = 0; i < n; i++) s += P.getProperty('CFG_' + i) || ''; try { return JSON.parse(s) } catch (e) { return null } }
function cfgPut_(c) { if (!c || !Array.isArray(c.items)) throw err_('設定的內容不對'); if (Array.isArray(c.log) && c.log.length > 300) c.log = c.log.slice(-300); const s = JSON.stringify(c); if (s.length > 200000) throw err_('設定太大'); const L = s.match(/[\s\S]{1,8000}/g), P = P_(), o = {};
  L.forEach((x, i) => o['CFG_' + i] = x); o.CFG_N = String(L.length); const L0 = LockService.getScriptLock(); if (!L0.tryLock(20000)) throw err_('現在有人正在存檔，請再試一次'); try { const old = +(P.getProperty('CFG_N') || 0); P.setProperties(o); for (let i = L.length; i < old; i++) P.deleteProperty('CFG_' + i) } finally { L0.releaseLock() } return { ok: 1 } }
/* 簡報右上角的 logo 和 QR code 圖：存在指令碼屬性（分段），登入後才傳給網頁，不放在網頁檔和 GitHub 裡 */
function logoGet_() { const P = P_(), n = +(P.getProperty('LOGO_N') || 0); let s = ''; for (let i = 0; i < n; i++) s += P.getProperty('LOGO_' + i) || ''; return s }
function logoPut_(d) { d = String(d || ''); if (d && !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(d)) throw err_('圖片格式不對'); if (d.length > 300000) throw err_('圖片太大');
  const L = d ? d.match(/[\s\S]{1,8000}/g) : [], P = P_(), o = { LOGO_N: String(L.length) }; L.forEach((x, i) => o['LOGO_' + i] = x);
  const L0 = LockService.getScriptLock(); if (!L0.tryLock(20000)) throw err_('現在有人正在存檔，請再試一次'); try { const old = +(P.getProperty('LOGO_N') || 0); P.setProperties(o); for (let i = L.length; i < old; i++) P.deleteProperty('LOGO_' + i) } finally { L0.releaseLock() } return { ok: 1 } }
function api(s) { try { const p = JSON.parse(s);
    if (p.op === 'login') return login_(p); if (p.op === 'setup') return setup_(p);
    auth_(p.tok);
    if (p.op === 'data') { const warn = []; return { src: src_(warn), sub: sub_(warn), cfg: cfgGet_(), logo: logoGet_(), warn } }
    if (p.op === 'adm') return admIn_(p);
    if (p.op === 'pw') return pwSet_(p);
    if (p.op === 'logo') { aauth_(p.atok); return logoPut_(p.logo) }
    if (p.op === 'cfg') { aauth_(p.atok); return cfgPut_(p.cfg) }
    throw err_('不認得的要求') } catch (e) { return { err: e.message || String(e), code: e.code || '' } } }
function doGet() { return HtmlService.createHtmlOutputFromFile('網頁').setTitle('品管周月報').addMetaTag('viewport', 'width=device-width,initial-scale=1,viewport-fit=cover') }
