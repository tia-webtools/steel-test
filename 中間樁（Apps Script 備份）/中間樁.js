/** B基地 安全支撐-中間樁 — 後端（Apps Script）第二版（2026-12-01 送審資料、回報表、清除單一支樁；2026-12-03 坍孔、預定抽查不算施工中）
 * 更新紀錄：v2.2 · 2026/12/05 中間樁頁新增「使用介紹」導覽（tour.html，送出網頁時加在最後；雲端硬碟的 HTML 檔不動）
 * 　　　　　v2.3 · 2026/12/05 「使用介紹」按鈕移到右側工具列最後（大小與旁邊按鈕一致）；手機版不變
 * 　　　　　v2.4 · 2026/12/06 「使用介紹」新增「查驗照片」步驟（電腦版 8 步、手機版 6 步）
 * 　　　　　v2.5 · 2026/12/06 按鈕加滑過浮起、按下壓下去的動畫（anim.html，參考首頁；送出網頁時加在最後）
 * 　　　　　v2.6 · 2026/12/06 送審資料頁照片可重複使用：放已用過的照片時可選「重複放／移到這裡／取消」，照片庫標籤顯示「已用 N 處」（送審資料修正.js）
 * 　　　　　v2.7 · 2026/12/06 上述功能直接寫進雲端硬碟「中間樁送審資料.html」（管理版本上傳新版本），拿掉送出時換文字的臨時做法
 * 　　　　　v2.8 · 2026/12/06 匯出進度圖：iPhone 改用分享／存到照片、新增開啟圖片與全螢幕看圖、提示訊息（寫進雲端硬碟「中間樁網頁.html」）
 * 　　　　　v2.9 · 2026/12/08 中間樁網頁：隔日沉陷加「±」按鈕（iPhone 數字鍵盤可輸入負值）、型鋼垂直度標準文字改為「< 1/300（1%），可填 0.5 或 1/200」（判定不變）；送審資料：照片頁鑽孔深度「> GL-16.95M」、H型鋼垂直度「≦ 1/300」、鑽孔垂直度「1/80=1.25%」（實際值到小數 2 位）、自主檢查表施工前與樁體強度畫斜線、漿液配比底線（兩個雲端硬碟 HTML 檔已於 12/07–12/08 上傳新版本）
 * 　　　　　v3.0 · 2026/12/09 新增排班：樁位圖右側「樁位管理」選單（樁位列表、施工順序、負責人清單、當月排班、施工安排、休假），組員／休假代理／手動負責人（要管理密碼，新增「組員排班」「手動負責人」分頁），讀公司「平實-休假表」（只讀，快取 10 分鐘）；拿掉週預排分頁（後端 plan 與週預排資料表保留）；填報時間欄位加「清除」；使用介紹更新。另含 12/09：中間樁網頁換新底圖（含 X1–X14、Y1–Y9 軸線）、送審資料樁位圖固定用舊底圖
 * 　　　　　v3.0 · 2026/12/09（下午）兩種管理密碼：品管後台（ADMIN_PASSWORD，全部）＋組長（指令碼屬性 LEADER_B_PASSWORD、LEADER_C_PASSWORD：排組員、代理、施工安排、單支樁負責人、改已完工樁的已填資料；管理頁仍只限品管）；歷程記「（B組組長）」等身分；verify 多回傳 role。
 * 　　　　　v3.1 · 2026/12/13 監造查驗項目：填寫視窗改成勾監造這次查驗了哪些項目（勾預定抽查就出現；勾任一項自動變「已抽查」，查驗日期空的話填施工日期；沒勾顯示紅字）、勾選時畫面不跳回最上面、「查驗與取樣」分頁顯示「已查驗 n 項」；送審資料的查驗照片只放有勾的項目（照管理頁順序）；欄位名稱「照片已存」改「監造查驗項目」（寫進雲端硬碟兩個 HTML 檔＋本檔＋tour.html）
 * 　　　　　v3.2 · 2026/12/17 自動更新修正：網頁開著過了半夜，「累計至」原本是今天的會自動換成新的今天；關掉視窗時若超過 5 分鐘沒更新就馬上補更新（寫進雲端硬碟「中間樁網頁.html」＋本檔版本號）
 * 　　　　　v3.3 · 2026/12/17 送審資料：「4 匯出」加「預覽 Word」（照鋼支撐做法；預覽工具 docx-preview、JSZip 放在本專案 lib_docxpreview.html、lib_jszip.html〈外面包 <script> 標籤，Apps Script 才肯讀；後端讀出後拿掉標籤〉，按預覽時用 papi 的 lib 動作傳給網頁）；查驗照片的項目如果和自主檢查同名（例：新增的「漿液配比」），說明欄照自主檢查的寫法，不再顯示「（說明待補）」（寫進本專案「中間樁送審資料」＋本檔版本號）
 *           兩個網頁檔搬進本專案（「中間樁網頁」「中間樁送審資料」兩個 HTML 檔），網頁改先讀本專案的檔案，讀不到才讀雲端硬碟的舊檔（雲端硬碟兩個 HTML 檔留著當備份，改它們不會影響網頁）
 * 　　　　　v3.4 · 2026/12/18 時間防呆（本專案「中間樁網頁」）：填寫視窗時間順序顛倒（例：注漿完成比注漿開始早）、隔超過 12 小時、施工日期是今天但時間比現在晚，紅字提醒並在儲存前確認（仍可送出）；紀錄表總時間異常顯示紅色 ⚠。起因：H71 注漿開始誤填 13:55（完成 13:18），總時間算成 23:23
 * 　　　　　v3.5 · 2026/12/21 送審資料「5 填寫範例」上方的實測欄寫法改成 B基地新寫法（D=83cm、深度 > GL-16.95m、W:C:S、儀器高-讀數 211-206=GL+5cm、吊掛時間:16小時）；範例圖換成 H82、H101（圖在雲端硬碟，設定 ex）
 * 　　　　　v3.6 · 2026/12/24 預定查驗提醒（本專案「中間樁網頁」）：按「儲存（完成）」時，有勾「監造預定抽查此樁」但查驗進度還是「尚未抽查」或監造查驗項目一項都沒勾，跳出提醒視窗確認（仍可儲存；暫存不跳）
 * 　　　　　v3.7 · 2026/12/27 用詞：畫面上的「送審資料」改叫「申請資料」（按鈕、說明、分頁、網頁名稱、使用介紹）；檔名和資料不變
 * 放法：在「多功能連續壁網頁」專案的「中間樁」檔，全部選取後換成本檔內容。
 * 資料：獨立試算表「B基地中間樁資料庫」（第一次執行 setupPile() 自動建立）；連續壁的試算表完全不動。
 * 網頁：本專案的 HTML 檔「中間樁網頁」「中間樁送審資料」（2026/12/17 起；改網頁就改這兩個檔，再部署新版本）。
 *       讀不到時才改讀雲端硬碟檔案「中間樁網頁.html」「中間樁送審資料.html」（舊做法，留著當備份；部署後用 papi 的 sync 動作同步，見 psync_）。
 * 回報表：「B基地中間樁回報表」由程式自動建立（給主管看）；要整份重建時，在編輯器執行 prebuildReport()。
 * 共用「程式碼.gs」裡的：adm_（管理密碼）、html_（連續壁網頁）、TGT（混凝土取樣次數表設定）。 */

const P_DB_NAME = 'B基地中間樁資料庫', P_HTML_NAME = '中間樁網頁.html', P_BG_DIR = '中間樁網頁';
const P_DOC_NAME = '中間樁送審資料.html', P_REP_NAME = 'B基地中間樁回報表', P_TR_DIR = '轉移暫存', P_SCHEMA = '4';
const P_N = 145, P_TZ = 'Asia/Taipei', P_MON = 'https://reurl.cc/AXQO5Z';
const P_G15 = [[35, 50], [52, 100], [105, 108], [120, 123], [135, 138]];
const P_ID = n => 'H' + (n < 10 ? '0' + n : n);
const P_KIND = n => P_G15.some(a => n >= a[0] && n <= a[1]) ? 'g' : 'm';
const P_F = ['st', 'date', 'who', 'd0', 'd3', 'rock', 'd4', 'g0', 'g3', 'h3', 'relDate', 'rel', 'settle', 'rod', 'dv', 'sv', 'depth', 'top', 'mixOk', 'mixW', 'mixC', 'mixS', 'clean', 'insp', 'inspDate', 'inspRes', 'ph', 'sampled', 'note', 'judge', 'ngs', 'upd', 'hi', 'rd', 'docNo', 'cav', 'c0', 'c4'];
const P_LB = { st: '狀態', date: '施工日期', who: '填寫人', d0: '鑽掘開始', d3: '遇泥岩', rock: '泥岩深度(GL-m)', d4: '鑽掘結束', g0: '注漿開始', g3: '注漿完成', h3: '型鋼放置完成', relDate: '解除吊掛日期', rel: '解除吊掛時間', settle: '隔日沉陷(cm)', rod: '鑽孔尺寸(cm)', dv: '鑽桿垂直度(%)', sv: '型鋼垂直度(%)', depth: '鑽孔深度(GL-m)', top: '樁頂高程(GL cm)', mixOk: '配比符合標準', mixW: '水(kg)', mixC: '水泥(kg)', mixS: '砂(m3)', clean: '泥漿清理無外溢', insp: '監造抽查', inspDate: '查驗日期', inspRes: '查驗結果', ph: '監造查驗項目', sampled: '水泥砂漿取樣', note: '備註', judge: '判定', ngs: '不合格項目', upd: '最後更新', hi: '儀器高(cm)', rd: '讀數(cm)', docNo: '文件編號', cav: '坍孔', c0: '坍孔起鑽', c4: '坍孔結束' };
const P_W = 2 + P_F.length;
/** 已完成後，改掉「已填過的值」要管理密碼的欄位（空白補填不用；解除吊掛、沉陷、查驗、照片、取樣、備註都不用） */
const P_LOCK = ['date', 'd0', 'd3', 'rock', 'd4', 'g0', 'g3', 'h3', 'rod', 'dv', 'sv', 'depth', 'top', 'hi', 'rd', 'mixOk', 'mixW', 'mixC', 'mixS', 'clean', 'cav', 'c0', 'c4'];
const P_STD0 = { rod: 80, vert: 1, depth: 16.95, topM: -45, topG: 5, tol: 10, hang: 6, mixW: 550, mixC: 700, mixS: 0.8 };
const P_PH0 = ['鑽桿垂直度', '鑽孔深度', '鑽桿尺寸', 'H型鋼長度', 'H型鋼垂直度', 'H型鋼頂部高程'];
const P_TOT = ['樁號', '類別', '狀態', '施工日期', '判定', '不合格項目', '監造抽查', '查驗日期', '監造查驗項目', '水泥砂漿取樣', '填寫人', '最後更新', '文件編號'];
/** 有填任何一格才算「施工中」（只設監造預定抽查、或只帶出施工日期，不算） */
const P_WORK = ['d0', 'd3', 'rock', 'd4', 'g0', 'g3', 'h3', 'relDate', 'rel', 'settle', 'rod', 'dv', 'sv', 'depth', 'top', 'hi', 'rd', 'c0', 'c4', 'sampled', 'ph', 'note'];
const pstarted_ = o => P_WORK.some(k => o[k]);
const P_RD = /^\d{4}-\d{2}-\d{2}$/, P_RT = /^\d{2}:\d{2}$/;
const pnow_ = f => Utilities.formatDate(new Date(), P_TZ, f || 'yyyy-MM-dd HH:mm');

/* ---------- 資料庫 ---------- */
function pdb_() {
  const id = PropertiesService.getScriptProperties().getProperty('P_DB_ID');
  if (!id) throw Error('還沒有中間樁資料庫，請先在編輯器執行一次 setupPile()');
  return SpreadsheetApp.openById(id);
}
/** 第一次使用：建立「B基地中間樁資料庫」（已建立過就只補缺的分頁） */
function setupPile() {
  const P = PropertiesService.getScriptProperties();
  let ss = null, id = P.getProperty('P_DB_ID');
  if (id) try { ss = SpreadsheetApp.openById(id) } catch (e) { ss = null }
  if (!ss) { ss = SpreadsheetApp.create(P_DB_NAME); P.setProperty('P_DB_ID', ss.getId()); }
  const mk = (name, head) => {
    let s = ss.getSheetByName(name);
    if (!s) { s = ss.insertSheet(name); pcols_(s, head.length); s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1); }
    return s;
  };
  const kindName = n => P_KIND(n) === 'g' ? '構台樁' : '中間樁';
  const s1 = mk('總表', P_TOT);
  if (s1.getLastRow() < 2) {
    s1.getRange(2, 1, P_N, P_TOT.length).setNumberFormat('@');
    s1.getRange(2, 1, P_N, 3).setValues(Array.from({ length: P_N }, (_, i) => [P_ID(i + 1), kindName(i + 1), '未施工']));
  }
  const s2 = mk('明細', ['樁號', '類別'].concat(P_F.map(k => P_LB[k])));
  if (s2.getLastRow() < 2) {
    s2.getRange(2, 1, P_N, P_W).setNumberFormat('@');
    s2.getRange(2, 1, P_N, 2).setValues(Array.from({ length: P_N }, (_, i) => [P_ID(i + 1), P_KIND(i + 1)]));
  }
  mk('週預排', ['樁號', '預排日', '排定人', '時間']).getRange('A:B').setNumberFormat('@');
  mk('歷程', ['時間', '填寫人', '樁號', '動作', '內容']).getRange('A:C').setNumberFormat('@');
  const s5 = mk('設定', ['項目', '內容(JSON)']);
  const ws = ss.getSheetByName('工作表1') || ss.getSheetByName('Sheet1');
  if (ws && ss.getSheets().length > 1) ss.deleteSheet(ws);
  const S = pset_();
  if (!S.std) psetk_('std', P_STD0);
  if (!S.samp) psetk_('samp', { mode: 'order', size: 50, sync: false });
  if (!S.photo) psetk_('photo', P_PH0);
  if (S.test === undefined) psetk_('test', true);
  PropertiesService.getScriptProperties().deleteProperty('P_SCHEMA'); pensure_();
  plog_([[pnow_(), '系統', '', '建立', '建立／檢查中間樁資料庫']]);
  Logger.log('中間樁資料庫：' + ss.getUrl());
  Logger.log('網頁檔：' + (pfindHtml_() ? '已找到「' + P_HTML_NAME + '」' : '還沒上傳「' + P_HTML_NAME + '」'));
  Logger.log('送審資料頁：' + (pfindFile_(P_DOC_NAME) ? '已找到「' + P_DOC_NAME + '」' : '還沒上傳「' + P_DOC_NAME + '」'));
}
/** 欄位不夠時補欄（試算表預設只有 26 欄） */
function pcols_(s, w) { const m = s.getMaxColumns(); if (m < w) s.insertColumnsAfter(m, w - m) }
/** 第二版：明細補「儀器高、讀數、文件編號」三欄，總表補「文件編號」一欄；12/3 再補「坍孔、坍孔起鑽、坍孔結束」三欄（原有欄位、資料不動） */
function pensure_() {
  const P = PropertiesService.getScriptProperties(); if (P.getProperty('P_SCHEMA') === P_SCHEMA) return;
  const ss = pdb_(), s2 = ss.getSheetByName('明細'), s1 = ss.getSheetByName('總表');
  const h2 = ['樁號', '類別'].concat(P_F.map(k => P_LB[k]));
  pcols_(s2, P_W); s2.getRange(1, 1, 1, P_W).setValues([h2]).setFontWeight('bold'); s2.getRange(2, P_W - 5, P_N, 6).setNumberFormat('@');
  pcols_(s1, P_TOT.length); s1.getRange(1, 1, 1, P_TOT.length).setValues([P_TOT]).setFontWeight('bold'); s1.getRange(2, P_TOT.length, P_N, 1).setNumberFormat('@');
  pfixWip_();
  P.setProperty('P_SCHEMA', P_SCHEMA);
}
/** 12/3：只設了監造預定抽查（沒填任何施工資料）卻被標成施工中的樁 → 改回未施工、清掉帶出來的施工日期；預定抽查保留 */
function pfixWip_() {
  const ss = pdb_(), s2 = ss.getSheetByName('明細'), w = Math.min(P_W, s2.getMaxColumns()), t = pnow_(), lg = [];
  s2.getRange(2, 1, P_N, w).getDisplayValues().forEach((a, i) => {
    while (a.length < P_W) a.push('');
    const o = pobj_(a); if (o.st !== 'wip' || pstarted_(o)) return;
    const n = i + 1, d0 = o.date; o.st = ''; o.date = '';
    s2.getRange(n + 1, 3, 1, 2).setNumberFormat('@').setValues([['', '']]);
    ptot_(ss, n, o);
    lg.push([t, '系統', P_ID(n), '修正狀態', '沒有施工資料（只設監造預定抽查）→ 改回未施工' + (d0 ? '，清掉施工日期 ' + d0 : '') + (o.insp ? '；預定抽查保留' : '')]);
  });
  plog_(lg);
}
function prow_(n) { return pdb_().getSheetByName('明細').getRange(n + 1, 1, 1, P_W) }
/** 欄位格式被改掉時，把試算表自動轉換的日期（2026/11/27）、時間（8:10:00）轉回來 */
function pnorm_(v) {
  v = String(v == null ? '' : v).trim();
  let m = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/.exec(v); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  m = /^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(v); if (m) return ('0' + m[1]).slice(-2) + ':' + m[2];
  return v;
}
function pobj_(a) { const o = { kind: a[1] === 'g' ? 'g' : 'm' }; P_F.forEach((k, j) => { o[k] = pnorm_(a[j + 2]) }); return o }
function plog_(rows) { if (!rows.length) return; const s = pdb_().getSheetByName('歷程'); s.getRange(s.getLastRow() + 1, 1, rows.length, 5).setNumberFormat('@').setValues(rows) }
function pset_() {
  const s = pdb_().getSheetByName('設定'), L = s.getLastRow(), o = {};
  if (L >= 2) s.getRange(2, 1, L - 1, 2).getDisplayValues().forEach(r => { if (!r[0]) return; const t = String(r[1]).trim(); if (/^(true|false)$/i.test(t)) { o[r[0]] = t.toLowerCase() === 'true'; return } try { o[r[0]] = JSON.parse(t) } catch (e) { } });
  return o;
}
function psetk_(k, v) {
  const s = pdb_().getSheetByName('設定'), L = s.getLastRow(), a = L > 1 ? s.getRange(2, 1, L - 1, 1).getValues() : [];
  let r = 0; a.forEach((x, i) => { if (x[0] === k) r = i + 2 });
  if (v === null) { if (r) s.deleteRow(r); return }
  if (r) s.getRange(r, 2).setNumberFormat('@').setValue(JSON.stringify(v)); else s.getRange(L + 1, 1, 1, 2).setNumberFormat('@').setValues([[k, JSON.stringify(v)]]);
}
function pstd_(S) { return Object.assign({}, P_STD0, (S || pset_()).std || {}) }

/* ---------- 判定（與網頁上的判定規則相同） ---------- */
function pnum_(v) {
  v = String(v == null ? '' : v).trim(); if (v === '') return null;
  const m = /^1\s*\/\s*(\d+(\.\d+)?)$/.exec(v); if (m) return 100 / +m[1];
  const x = +v.replace(/^\+/, ''); return isFinite(x) ? x : null;
}
function phang_(o) {
  if (!P_RD.test(o.date) || !P_RT.test(o.h3) || !P_RT.test(o.rel)) return null;
  const d1 = P_RD.test(o.relDate) ? o.relDate : o.date;
  const t = (d, h) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 60000 + (+h.slice(0, 2)) * 60 + (+h.slice(3, 5));
  return t(d1, o.rel) - t(o.date, o.h3);
}
function pjudge_(o, S) {
  const ng = [], ck = (nm, v, f) => { const x = pnum_(v); if (x !== null && !f(x)) ng.push(nm) };
  ck('鑽孔尺寸', o.rod, x => x >= S.rod);
  ck('鑽桿垂直度', o.dv, x => x < S.vert);
  ck('型鋼垂直度', o.sv, x => x < S.vert);
  ck('鑽孔深度', o.depth, x => x >= S.depth);
  const ts = o.kind === 'g' ? S.topG : S.topM; ck('樁頂高程', o.top, x => Math.abs(x - ts) <= S.tol);
  const h = phang_(o); if (h !== null && h < S.hang * 60) ng.push('固化時間');
  if (o.mixOk !== '1') { const w = pnum_(o.mixW), c = pnum_(o.mixC), s = pnum_(o.mixS); if (w === null || c === null || s === null || !(Math.abs(w - S.mixW) <= 5 && Math.abs(c - S.mixC) <= 5 && Math.abs(s - S.mixS) <= 0.02)) ng.push('漿液配比'); }
  if (o.clean !== '1') ng.push('泥漿清理');
  return ng;
}

/* ---------- 讀取 ---------- */
function pread_() {
  const ss = pdb_(), r = {};
  ss.getSheetByName('明細').getRange(2, 1, P_N, P_W).getDisplayValues().forEach((a, i) => {
    const o = pobj_(a), z = { kind: o.kind }; P_F.forEach(k => { if (o[k] !== '') z[k] = o[k] }); r[P_ID(i + 1)] = z;
  });
  const pl = {}, sp = ss.getSheetByName('週預排'), L = sp.getLastRow();
  if (L >= 2) sp.getRange(2, 1, L - 1, 2).getDisplayValues().forEach(a => { const d = pnorm_(a[1]); if (/^H\d+$/.test(a[0]) && P_RD.test(d)) pl[a[0]] = d });
  const sl = ss.getSheetByName('歷程'), LL = sl.getLastRow();
  const nm = LL >= 2 ? [...new Set(sl.getRange(Math.max(2, LL - 400), 2, Math.min(LL - 1, 400), 1).getDisplayValues().map(x => x[0]).reverse().filter(x => x && x !== '系統' && x.indexOf('（') < 0))].slice(0, 40) : [];
  const S = pset_();
  return { r: r, pl: pl, nm: nm, s: { std: pstd_(S), samp: S.samp || { mode: 'order', size: 50, sync: false }, photo: S.photo || P_PH0, test: S.test !== false, co: S.co || null, links: S.links || {}, pub: S.pub || '', ex: Array.isArray(S.ex) ? S.ex : [], rep: PropertiesService.getScriptProperties().getProperty('P_REP_ID') ? 1 : 0 }, bg: S.bg ? { id: S.bg.id, t: S.bg.t } : null, now: pnow_(), db: ss.getUrl(), ...pcrewAll_() };
}

/* ---------- 寫入 ---------- */
function pwho_(s) { s = String(s || '').trim().slice(0, 20); if (!s) throw Error('請先輸入你的名字'); return s }
function pclean_(k, v) {
  v = v === null || v === undefined ? '' : String(v).trim();
  if (k === 'date' || k === 'relDate' || k === 'inspDate') { if (v && !P_RD.test(v)) throw Error(P_LB[k] + ' 日期格式錯誤'); return v }
  if (['d0', 'd3', 'd4', 'g0', 'g3', 'h3', 'rel', 'c0', 'c4'].indexOf(k) >= 0) { if (v && !P_RT.test(v)) throw Error(P_LB[k] + ' 時間格式錯誤'); return v }
  if (['mixOk', 'clean', 'sampled', 'cav'].indexOf(k) >= 0) return v === '1' || v === 'true' ? '1' : '';
  if (k === 'insp') { if (['', 'plan', 'done'].indexOf(v) < 0) throw Error('監造抽查格式錯誤'); return v }
  if (k === 'inspRes') { if (['', 'ok', 'ng'].indexOf(v) < 0) throw Error('查驗結果格式錯誤'); return v }
  if (k === 'note') return v.slice(0, 500);
  if (k === 'ph') return v.split('、').filter(x => x).slice(0, 10).join('、').slice(0, 200);
  if (k === 'who') return v.slice(0, 20);
  if (v.length > 16) throw Error(P_LB[k] + ' 內容太長');
  return v;
}
function ptot_(ss, n, o) {
  const st = { done: '已完成', wip: '施工中' }[o.st] || '未施工';
  ss.getSheetByName('總表').getRange(n + 1, 1, 1, P_TOT.length).setNumberFormat('@').setValues([[P_ID(n), o.kind === 'g' ? '構台樁' : '中間樁', st, o.date || '', { ok: '合格', ng: '不合格' }[o.judge] || '', o.ngs || '', { plan: '預定抽查', done: '已抽查' }[o.insp] || '', o.inspDate || '', o.ph ? o.ph.split('、').length + ' 項' : '', o.sampled ? '已取樣' : '', o.who || '', o.upd || '', o.docNo || '']]);
}
/** 樁頂高程 = 儀器高 − 讀數（cm，GL 值） */
function ptop_(hi, rd) { const a = pnum_(hi), b = pnum_(rd); return a === null || b === null ? null : Math.round((a - b) * 10) / 10 }
/** 填報：p={id, mode:'wip'|'done'|'', d:{欄位}, who, key} */
function psave_(p) {
  const id = String(p.id || ''), n = +id.slice(1), who = pwho_(p.who), d = p.d || {}, t = pnow_();
  if (!/^H\d{2,3}$/.test(id) || !(n >= 1 && n <= P_N) || P_ID(n) !== id) throw Error('樁號錯誤');
  const ss = pdb_(), rg = prow_(n), a = rg.getDisplayValues()[0];
  if (a[0] !== id) throw Error('明細第' + (n + 1) + '列不是' + id + '，請檢查試算表');
  const o = pobj_(a), old = Object.assign({}, o), ch = [];
  Object.keys(d).forEach(k => {
    if (['st', 'judge', 'ngs', 'upd', 'who', 'docNo', 'top'].indexOf(k) >= 0 || P_F.indexOf(k) < 0) return;
    const v = pclean_(k, d[k]); if (v !== o[k]) { ch.push(k); o[k] = v }
  });
  /* 沒勾坍孔 → 坍孔起鑽、結束一起清掉 */
  if (!o.cav) ['c0', 'c4'].forEach(k => { if (o[k]) { o[k] = ''; if (ch.indexOf(k) < 0) ch.push(k) } });
  /* 樁頂高程由儀器高、讀數自動算；舊資料（只有樁頂高程、沒有儀器高讀數）保持原值 */
  if (ch.indexOf('hi') >= 0 || ch.indexOf('rd') >= 0) {
    const tp = ptop_(o.hi, o.rd), nv = tp === null ? '' : String(tp);
    if (nv !== o.top) { o.top = nv; ch.push('top') }
  }
  /* 已完成的樁：原本空白的欄位補填不用密碼；改掉已填過的施工日期、時刻、實測值、坍孔才要管理密碼（12/3） */
  if (old.st === 'done' && ch.some(k => P_LOCK.indexOf(k) >= 0 && String(old[k] || '') !== '') && !prole_(p.key)) { Utilities.sleep(600); throw Error('已完成的樁，修改已填的施工日期、時刻或實測值需要管理密碼（組長或品管後台）（空白欄位補填不需要）') }
  const mode = p.mode === 'done' ? 'done' : (p.mode === 'wip' ? 'wip' : '');
  if (mode === 'done') { if (!o.date) throw Error('請填施工日期'); o.st = 'done' }
  else if (mode === 'wip' && old.st !== 'done') { o.st = pstarted_(o) ? 'wip' : ''; if (!o.st && o.date) { o.date = ''; if (ch.indexOf('date') < 0) ch.push('date') } }
  if (o.st === 'done') { const ng = pjudge_(o, pstd_()); o.judge = ng.length ? 'ng' : 'ok'; o.ngs = ng.join('、') } else { o.judge = ''; o.ngs = '' }
  if (!ch.length && o.st === old.st && o.judge === old.judge) return;
  o.who = who; o.upd = t;
  rg.setNumberFormat('@').setValues([[id, o.kind].concat(P_F.map(k => o[k]))]);
  ptot_(ss, n, o);
  const act = o.st !== old.st ? { done: '送出', wip: '暫存（施工中）', '': '暫存（未施工）' }[o.st] : (mode === 'wip' && !o.st ? '暫存（未施工）' : '修改');
  const txt = ch.map(k => P_LB[k] + '：' + (['mixOk', 'clean', 'sampled', 'cav'].indexOf(k) >= 0 ? (o[k] ? '是' : '否') : (o[k] || '（清除）'))).join('；').slice(0, 900) + (o.judge === 'ng' ? '｜不合格：' + o.ngs : '');
  plog_([[t, who, id, act, txt || '（狀態變更）']]);
  if (ch.indexOf('sampled') >= 0 || (o.sampled && ch.indexOf('date') >= 0)) ptgt_(id, o.sampled ? o.date : '');
  if (o.st === 'done') prepOne_(n, o);
}
/** 週預排：p={ids:[...], dt:'YYYY-MM-DD' 或 ''(取消), who} */
function pplan_(p) {
  const who = pwho_(p.who), dt = String(p.dt || ''), ids = (p.ids || []).map(String), t = pnow_();
  if (dt && !P_RD.test(dt)) throw Error('日期格式錯誤');
  if (!ids.length || ids.length > 40 || ids.some(x => !(/^H\d{2,3}$/.test(x) && P_ID(+x.slice(1)) === x && +x.slice(1) <= P_N))) throw Error('樁號錯誤');
  const s = pdb_().getSheetByName('週預排'), L = s.getLastRow(), a = L >= 2 ? s.getRange(2, 1, L - 1, 1).getDisplayValues().map(x => x[0]) : [];
  const del = [];
  ids.forEach(id => {
    const i = a.indexOf(id);
    if (dt) { if (i >= 0) s.getRange(i + 2, 1, 1, 4).setNumberFormat('@').setValues([[id, dt, who, t]]); else { s.getRange(s.getLastRow() + 1, 1, 1, 4).setNumberFormat('@').setValues([[id, dt, who, t]]); a.push(id) } }
    else if (i >= 0) del.push(i + 2);
  });
  del.sort((x, y) => y - x).forEach(r => s.deleteRow(r));
  plog_(ids.map(id => [t, who, id, '預排', dt || '取消預排']));
}
/** 管理頁：監造預定抽查 p={ids:[...], on:true 設定／false 取消, key, who}；不改施工狀態。已抽查（done）的不動 */
function pinsp_(p) {
  needAdm_(p.key); const who = pwho_(p.who), on = !!p.on, t = pnow_(), ids = (p.ids || []).map(String);
  if (!ids.length || ids.length > 145) throw Error('請輸入樁號');
  const ss = pdb_(), ch = [], sk = [], lg = [];
  ids.forEach(x => {
    const n = pid_(x), id = P_ID(n), rg = prow_(n), a = rg.getDisplayValues()[0];
    if (a[0] !== id) throw Error('明細第' + (n + 1) + '列不是' + id + '，請檢查試算表');
    const o = pobj_(a);
    if (o.insp === 'done') { sk.push(id); return }
    const v = on ? 'plan' : ''; if (o.insp === v) return;
    o.insp = v; o.upd = t; ch.push(id);
    rg.setNumberFormat('@').setValues([[id, o.kind].concat(P_F.map(k => o[k]))]);
    ptot_(ss, n, o);
    lg.push([t, who + '（管理）', id, '監造抽查', on ? '設為預定抽查' : '取消預定抽查']);
    if (o.st === 'done') prepOne_(n, o);
  });
  plog_(lg);
  return { ch: ch, sk: sk };
}
/** 管理設定：p.s 只帶要改的項目 */
function pcfg_(p) {
  needAdm_(p.key); const who = pwho_(p.who), s = p.s || {}, done = [];
  if (s.std) { const o = {}; Object.keys(P_STD0).forEach(k => { const x = +s.std[k]; if (!isFinite(x)) throw Error('標準值格式錯誤：' + k); o[k] = x }); psetk_('std', o); done.push('標準值') }
  if (s.samp) { const sz = Math.round(+s.samp.size); if (!(sz >= 1 && sz <= 145)) throw Error('每組支數要在 1–145'); psetk_('samp', { mode: s.samp.mode === 'id' ? 'id' : 'order', size: sz, sync: !!s.samp.sync }); done.push('取樣規則') }
  if (s.photo) { const a = (s.photo || []).map(x => String(x).trim().slice(0, 20)).filter(x => x).slice(0, 10); if (!a.length) throw Error('至少要有一個監造查驗項目'); psetk_('photo', a); done.push('監造查驗項目') }
  if (s.test !== undefined) { psetk_('test', !!s.test); done.push(s.test ? '開啟測試版標示' : '關閉測試版標示') }
  if (s.links) { const u = x => { x = String(x || '').trim(); if (x && !/^https:\/\/script\.google\.com\//.test(x)) throw Error('網址要以 https://script.google.com/ 開頭'); return x }; psetk_('links', { wall: u(s.links.wall), pile: u(s.links.pile) }); done.push('網址') }
  if (s.pub !== undefined) { const x = String(s.pub || '').trim(); if (x && !/^https:\/\//.test(x)) throw Error('總表連結要以 https:// 開頭'); psetk_('pub', x); done.push('總表連結') }
  plog_([[pnow_(), who + '（管理）', '', '設定', done.join('、') || '（無變更）']]);
}
/** 校準樁位：p.co = {H01:[x%,y%],...} 或 null（還原預設） */
function pco_(p) {
  needAdm_(p.key); const who = pwho_(p.who), c = p.co;
  if (c !== null) {
    if (typeof c !== 'object' || Array.isArray(c)) throw Error('座標格式錯誤');
    Object.keys(c).forEach(k => { const v = c[k]; if (!/^H\d{2,3}$/.test(k) || !Array.isArray(v) || v.length !== 2 || v.some(x => typeof x !== 'number' || !(x >= 0 && x <= 100))) throw Error('座標格式錯誤：' + k) });
  }
  psetk_('co', c); plog_([[pnow_(), who + '（管理）', '', '校準', c ? '更新樁位座標（' + Object.keys(c).length + ' 支）' : '還原預設座標']]);
}
function pbgDir_() { const it = DriveApp.getFoldersByName(P_BG_DIR); while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f } return DriveApp.createFolder(P_BG_DIR) }
/** 替換底圖：p.data = data:image/png;base64,...；p.reset=true 還原內建底圖 */
function pbgput_(p) {
  needAdm_(p.key); const who = pwho_(p.who);
  if (p.reset) { psetk_('bg', null); plog_([[pnow_(), who + '（管理）', '', '底圖', '還原內建底圖']]); return }
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+\/=]+)$/.exec(String(p.data || '')); if (!m) throw Error('圖片格式錯誤（請用 JPG 或 PNG）');
  if (m[2].length > 9e6) throw Error('圖片太大');
  const f = pbgDir_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], 'B基地中間樁底圖_' + pnow_('yyyyMMdd_HHmm') + (m[1] === 'png' ? '.png' : '.jpg')));
  psetk_('bg', { id: f.getId(), t: pnow_() }); plog_([[pnow_(), who + '（管理）', '', '底圖', '替換底圖：' + f.getName()]]);
}
function pbgget_() { const b = pset_().bg; if (!b) return null; const f = DriveApp.getFileById(b.id).getBlob(); return { id: b.id, data: 'data:' + f.getContentType() + ';base64,' + Utilities.base64Encode(f.getBytes()) } }
function phist_(p) {
  const id = String(p.id || ''), s = pdb_().getSheetByName('歷程'), L = s.getLastRow(); if (L < 2) return [];
  const a = s.getRange(Math.max(2, L - 3000), 1, Math.min(L - 1, 3000), 5).getDisplayValues().reverse();
  return (id ? a.filter(r => r[2] === id) : a).slice(0, id ? 80 : 60);
}
/** 清除全部中間樁資料（正式開工前清掉測試資料用）：p.confirm 要等於「清除」 */
function pclear_(p) {
  needAdm_(p.key); const who = pwho_(p.who); if (p.confirm !== '清除') throw Error('請輸入「清除」兩個字確認');
  const ss = pdb_();
  ss.getSheetByName('明細').getRange(2, 3, P_N, P_W - 2).clearContent();
  const s1 = ss.getSheetByName('總表'); s1.getRange(2, 4, P_N, P_TOT.length - 3).clearContent(); s1.getRange(2, 3, P_N, 1).setValue('未施工');
  const sp = ss.getSheetByName('週預排'); if (sp.getLastRow() >= 2) sp.deleteRows(2, sp.getLastRow() - 1);
  plog_([[pnow_(), who + '（管理）', '', '清除', '清除全部中間樁資料（週預排、填報、查驗、取樣）']]);
  prepAll_();
}
/** 混凝土取樣次數表裡這支樁的那一列：{sh, row, no(項次)}；沒開同步或找不到 → null */
function ptgtFind_(id) {
  const S = pset_(); if (!(S.samp && S.samp.sync) || typeof TGT === 'undefined' || !TGT.on) return null;
  const sh = SpreadsheetApp.openById(TGT.id).getSheets().filter(s => s.getSheetId() === TGT.gid)[0]; if (!sh) return null;
  const lab = '安全支撐工程-中間樁' + id + '水泥砂漿取樣', F = TGT.row, L = Math.max(sh.getLastRow(), F);
  const v = sh.getRange(F, 1, L - F + 1, 3).getDisplayValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][1]).trim() === lab && String(v[i][2]).trim() === TGT.site) return { sh: sh, row: F + i, no: v[i][0], lab: lab };
  return { sh: sh, row: 0, lab: lab };
}
/** 取樣 → 混凝土取樣次數表（管理頁「取樣同步」打開才寫）；del=true 時把那一列整列刪掉（清除單一支樁用） */
function ptgt_(id, dt, del) {
  try {
    const S = pset_(); if (!(S.samp && S.samp.sync) || typeof TGT === 'undefined' || !TGT.on) return;
    const sh = SpreadsheetApp.openById(TGT.id).getSheets().filter(s => s.getSheetId() === TGT.gid)[0]; if (!sh) return;
    const lab = '安全支撐工程-中間樁' + id + '水泥砂漿取樣', F = TGT.row, L = Math.max(sh.getLastRow(), F);
    const v = sh.getRange(F, 2, L - F + 1, 2).getValues(); let row = 0;
    for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() === lab && String(v[i][1]).trim() === TGT.site) { row = F + i; break }
    if (!dt && del) { if (row) { const no = sh.getRange(row, 1).getDisplayValue(); sh.deleteRow(row); plog_([[pnow_(), '系統', id, '取樣表刪列', '刪除混凝土取樣次數表第 ' + row + ' 列（項次 ' + no + '）' + lab]]) } return }
    if (!dt) { if (row) sh.getRange(row, 2, 1, 4).clearContent(); return }
    if (!row) { const i = v.findIndex(x => String(x[0]).trim() === ''); row = i >= 0 ? F + i : L + 1; if (sh.getRange(row, 1).getValue() === '') sh.getRange(row, 1).setValue((+sh.getRange(row - 1, 1).getValue() || 0) + 1); sh.getRange(row, 2, 1, 3).setValues([[lab, TGT.site, TGT.plant]]) }
    sh.getRange(row, 5).setValue(Utilities.parseDate(dt, P_TZ, 'yyyy-MM-dd')).setNumberFormat('yyyy/m/d');
    const f = sh.getRange(row, 6), g = sh.getRange(row, 7);
    if (f.getFormula() === '' && f.getValue() === '') f.setFormula('=E' + row + '+7').setNumberFormat('yyyy/m/d');
    if (g.getFormula() === '' && g.getValue() === '') g.setFormula('=E' + row + '+28').setNumberFormat('yyyy/m/d');
  } catch (e) { plog_([[pnow_(), '系統', id, '取樣表連動失敗', String(e.message || e)]]) }
}

/* ---------- 回報表（給主管看：總表＋每支完成的樁一個分頁） ---------- */
const P_REPH = ['日期', '樁號', '類別', '鑽掘開始', '遇泥岩', '泥岩深度(GL-m)', '鑽掘結束', '鑽掘總時間', '坍孔', '注漿開始', '注漿完成', '注漿時間', '型鋼放置完成', '解除吊掛', '固化時間', '隔日沉陷(cm)', '樁頂高程', '判定', '不合格項目', '監造抽查', '水泥砂漿取樣', '文件編號', '填寫人', '最後更新'];
const pkn_ = k => k === 'g' ? '構台樁' : '中間樁';
const psg_ = x => (x > 0 ? '+' : '') + x;
function pspan_(a, b) { if (!P_RT.test(a || '') || !P_RT.test(b || '')) return null; const m = s => +s.slice(0, 2) * 60 + +s.slice(3, 5); return (m(b) - m(a) + 1440) % 1440 }
function phm_(n) { return n === null || n === undefined ? '' : Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2) }
/** 坍孔的文字：坍孔 09:30～10:15（重鑽 0:45）；沒坍孔＝空白 */
function pcavTxt_(o) {
  if (!o.cav) return '';
  const sp = pspan_(o.c0, o.c4);
  return '坍孔' + (o.c0 || o.c4 ? ' ' + (o.c0 || '?') + '～' + (o.c4 || '?') : '') + (sp === null ? '' : '（重鑽 ' + phm_(sp) + '）');
}
/** 樁頂高程的文字：有儀器高、讀數就寫算式 */
function ptopTxt_(o) {
  const t = pnum_(o.top); if (t === null) return '';
  return (pnum_(o.hi) !== null && pnum_(o.rd) !== null ? '儀器高 ' + o.hi + 'cm－讀數 ' + o.rd + 'cm＝' : '') + 'GL' + psg_(t) + 'cm';
}
/** 自主檢查各項（與網頁判定相同） */
function pchk_(o, S) {
  const j = (v, f) => { const x = pnum_(v); return x === null ? '' : (f(x) ? '合格' : '不合格') }, ts = o.kind === 'g' ? S.topG : S.topM, h = phang_(o);
  const mixOk = o.mixOk === '1' || (pnum_(o.mixW) !== null && Math.abs(pnum_(o.mixW) - S.mixW) <= 5 && Math.abs(pnum_(o.mixC) - S.mixC) <= 5 && Math.abs(pnum_(o.mixS) - S.mixS) <= 0.02);
  return [
    ['鑽孔尺寸', 'D ≥ ' + S.rod + 'cm', o.rod ? 'D=' + o.rod + 'cm' : '', j(o.rod, x => x >= S.rod)],
    ['鑽桿垂直度', '< 1/100', o.dv ? o.dv + '%' : '', j(o.dv, x => x < S.vert)],
    ['型鋼垂直度', '< 1/100', o.sv ? o.sv + '%' : '', j(o.sv, x => x < S.vert)],
    ['鑽孔深度', '≥ GL-' + S.depth + 'm', o.depth ? 'GL-' + o.depth + 'm' : '', j(o.depth, x => x >= S.depth)],
    ['樁頂高程', 'GL' + psg_(ts) + 'cm ±' + S.tol, ptopTxt_(o), j(o.top, x => Math.abs(x - ts) <= S.tol)],
    ['固化時間', '≥ ' + S.hang + ' 小時', h === null ? '' : phm_(h), h === null ? '' : (h >= S.hang * 60 ? '合格' : '不合格')],
    ['漿液配比', S.mixW + 'kg：' + S.mixC + 'kg：' + S.mixS + 'm³', o.mixOk === '1' ? '符合標準' : (o.mixW ? o.mixW + '：' + o.mixC + '：' + o.mixS : ''), mixOk ? '合格' : '不合格'],
    ['泥漿清理', '無外溢', o.clean === '1' ? '無外溢' : '有外溢', o.clean === '1' ? '合格' : '不合格']
  ];
}
function pall_() { return pdb_().getSheetByName('明細').getRange(2, 1, P_N, P_W).getDisplayValues().map(pobj_) }
/** 打開回報表；還沒有就建立（mk=false 時不建立，回傳 null） */
function prep_(mk) {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('P_REP_ID'); let ss = null;
  if (id) try { ss = SpreadsheetApp.openById(id) } catch (e) { ss = null }
  if (ss || mk === false) return ss;
  ss = SpreadsheetApp.create(P_REP_NAME); P.setProperty('P_REP_ID', ss.getId());
  ss.getSheets()[0].setName('總表');
  if (!pset_().pub) psetk_('pub', ss.getUrl());
  plog_([[pnow_(), '系統', '', '回報表', '建立「' + P_REP_NAME + '」：' + ss.getUrl()]]);
  return ss;
}
function prepSum_(ss, all) {
  const S = pstd_(); let s = ss.getSheetByName('總表'); if (!s) s = ss.insertSheet('總表', 0);
  const L = all.map((o, i) => ({ id: P_ID(i + 1), o: o })).filter(x => x.o.st === 'done' && x.o.date)
    .sort((a, b) => a.o.date < b.o.date ? -1 : a.o.date > b.o.date ? 1 : ((a.o.d0 || '99') < (b.o.d0 || '99') ? -1 : (a.o.d0 || '99') > (b.o.d0 || '99') ? 1 : (+a.id.slice(1)) - (+b.id.slice(1))));
  const rows = [P_REPH].concat(L.map(x => { const o = x.o, h = phang_(o); return [o.date, x.id, pkn_(o.kind), o.d0, o.d3, o.rock, o.d4, phm_(pspan_(o.d0, o.d4)), pcavTxt_(o), o.g0, o.g3, phm_(pspan_(o.g0, o.g3)), o.h3, o.rel ? (o.relDate || o.date) + ' ' + o.rel : '', h === null ? '' : phm_(h), o.settle, ptopTxt_(o), { ok: '合格', ng: '不合格' }[o.judge] || '', o.ngs, { plan: '預定抽查', done: '已抽查' + (o.inspDate ? ' ' + o.inspDate : '') }[o.insp] || '', o.sampled ? '已取樣' : '', o.docNo || '（還沒產生）', o.who, o.upd] }));
  s.clearContents(); pcols_(s, P_REPH.length);
  s.getRange(1, 1, rows.length, P_REPH.length).setNumberFormat('@').setValues(rows);
  s.getRange(1, 1, 1, P_REPH.length).setFontWeight('bold'); s.setFrozenRows(1);
}
function prepTab_(ss, id, o) {
  const S = pstd_(), kn = pkn_(o.kind), h = phang_(o), W = 4;
  let s = ss.getSheetByName(id); if (!s) s = ss.insertSheet(id); s.clear();
  const R = [[('B基地 安全支撐工程-' + kn + ' ' + id + ' 施工紀錄'), '', '', ''],
  ['類別', kn + '（H型鋼 L=' + (o.kind === 'g' ? '15.0' : '14.5') + 'm）', '施工日期', o.date],
  ['填寫人', o.who, '文件編號', o.docNo || '（還沒產生）'], ['', '', '', ''],
  ['施工時刻', '時間', '經過', ''],
  ['鑽掘開始', o.d0, '', ''],
  ['遇泥岩', o.d3 + (o.rock ? '（GL-' + o.rock + 'm）' : ''), pspan_(o.d0, o.d3) === null ? '' : '遇泥岩前 ' + phm_(pspan_(o.d0, o.d3)), ''],
  ['鑽掘結束', o.d4, pspan_(o.d0, o.d4) === null ? '' : '鑽掘總時間 ' + phm_(pspan_(o.d0, o.d4)), ''],
  ['坍孔重鑽', o.cav ? '起鑽 ' + (o.c0 || '?') + '～結束 ' + (o.c4 || '?') : '無', pspan_(o.c0, o.c4) === null || !o.cav ? '' : '重鑽時間 ' + phm_(pspan_(o.c0, o.c4)), ''],
  ['注漿開始', o.g0, '', ''],
  ['注漿完成', o.g3, pspan_(o.g0, o.g3) === null ? '' : '注漿時間 ' + phm_(pspan_(o.g0, o.g3)), ''],
  ['型鋼放置完成', o.h3, '', ''],
  ['解除吊掛', o.rel ? (o.relDate || o.date) + ' ' + o.rel : '', h === null ? '' : '固化時間 ' + phm_(h), ''],
  ['隔日沉陷', o.settle ? o.settle + ' cm' : '', '', ''], ['', '', '', ''],
  ['自主檢查項目', '標準', '實測', '判定']].concat(pchk_(o, S)).concat([['', '', '', ''],
  ['監造抽查', { plan: '預定抽查', done: '已抽查' }[o.insp] || '無', o.inspDate || '', ''],
  ['水泥砂漿取樣', o.sampled ? '已取樣' : '無', '', ''],
  ['備註', o.note || '', '', ''], ['最後更新', o.upd, '', '']]);
  s.getRange(1, 1, R.length, W).setNumberFormat('@').setValues(R);
  s.getRange(1, 1).setFontWeight('bold').setFontSize(14);
  [5, 15].forEach(r => s.getRange(r, 1, 1, W).setFontWeight('bold').setBackground('#eef0ee'));
  s.setColumnWidth(1, 130); s.setColumnWidth(2, 260); s.setColumnWidth(3, 230); s.setColumnWidth(4, 160);
}
/** 一支樁有變動：更新總表和它的分頁（失敗只記歷程，不影響填報） */
function prepOne_(n) {
  try { const ss = prep_(), all = pall_(), o = all[n - 1]; prepSum_(ss, all); if (o.st === 'done') prepTab_(ss, P_ID(n), o); else prepDel_(ss, P_ID(n)) }
  catch (e) { plog_([[pnow_(), '系統', P_ID(n), '回報表更新失敗', String(e.message || e)]]) }
}
function prepDel_(ss, id) { const s = ss.getSheetByName(id); if (s) ss.deleteSheet(s) }
/** 整份重建；mk=false 時沒有回報表就不建立 */
function prepAll_(mk) {
  try {
    const ss = prep_(mk); if (!ss) return; const all = pall_();
    prepSum_(ss, all);
    ss.getSheets().forEach(s => { const nm = s.getName(); if (/^H\d{2,3}$/.test(nm) && !(all[+nm.slice(1) - 1] && all[+nm.slice(1) - 1].st === 'done')) ss.deleteSheet(s) });
    all.forEach((o, i) => { if (o.st === 'done') prepTab_(ss, P_ID(i + 1), o) });
  } catch (e) { plog_([[pnow_(), '系統', '', '回報表更新失敗', String(e.message || e)]]) }
}
/** 編輯器手動執行：整份重建回報表（沒有就建立），並在記錄裡印出網址 */
function prebuildReport() { pensure_(); prepAll_(true); Logger.log('回報表：' + prep_().getUrl()) }
function prep2_(p) { needAdm_(p.key); const who = pwho_(p.who); prepAll_(true); plog_([[pnow_(), who + '（管理）', '', '回報表', '重建回報表']]); return { url: prep_().getUrl() } }

/* ---------- 清除單一支樁（key 錯樁號用） ---------- */
function pid_(id) { id = String(id || '').toUpperCase(); const n = +id.slice(1); if (!/^H\d{2,3}$/.test(id) || !(n >= 1 && n <= P_N) || P_ID(n) !== id) throw Error('樁號錯誤'); return n }
/** 清除前先看：取樣表裡會刪哪一列 */
function pc1info_(p) {
  needAdm_(p.key); const id = P_ID(pid_(p.id)), o = pobj_(prow_(+id.slice(1)).getDisplayValues()[0]);
  let t = null; if (o.sampled) { const f = ptgtFind_(id); t = f ? { row: f.row, no: f.no || '', lab: f.lab } : { off: 1 } }
  return { id: id, tgt: t };
}
function pclear1_(p) {
  needAdm_(p.key); const who = pwho_(p.who), n = pid_(p.id), id = P_ID(n), t = pnow_();
  if (String(p.confirm || '').trim().toUpperCase() !== id) throw Error('請再輸入一次樁號（' + id + '）確認');
  const ss = pdb_(), rg = prow_(n), a = rg.getDisplayValues()[0];
  if (a[0] !== id) throw Error('明細第' + (n + 1) + '列不是' + id + '，請檢查試算表');
  const o = pobj_(a); if (!P_F.some(k => o[k] !== '')) throw Error(id + ' 沒有資料可以清除');
  const bak = P_F.filter(k => o[k] !== '').map(k => P_LB[k] + '：' + (['mixOk', 'clean', 'sampled', 'cav'].indexOf(k) >= 0 ? '是' : o[k])).join('；');
  ss.getSheetByName('明細').getRange(n + 1, 3, 1, P_W - 2).setNumberFormat('@').clearContent();
  const b = { kind: o.kind }; P_F.forEach(k => b[k] = ''); ptot_(ss, n, b);
  plog_([[t, who + '（管理）', id, '清除單支', ('原因：' + String(p.why || '').trim().slice(0, 100) + '｜原資料：' + bak).slice(0, 45000)]]);
  if (o.sampled) ptgt_(id, '', true);
  try { const rs = prep_(false); if (rs) { prepDel_(rs, id); prepSum_(rs, pall_()) } } catch (e) { plog_([[pnow_(), '系統', id, '回報表更新失敗', String(e.message || e)]]) }
}

/* ---------- 送審資料頁 ---------- */
/** 產生 Word 時寫回文件編號：p={id, no, fn(檔名), force} ；編號重複且沒有 force → 回傳 {dup:[樁號]} */
function pdocno_(p) {
  const who = pwho_(p.who), n = pid_(p.id), id = P_ID(n), no = String(p.no || '').trim().slice(0, 40), fn = String(p.fn || '').slice(0, 150), t = pnow_();
  if (!no) throw Error('請輸入文件編號');
  const ss = pdb_(), all = ss.getSheetByName('明細').getRange(2, 1, P_N, P_W).getDisplayValues(), j = 2 + P_F.indexOf('docNo');
  const dup = all.filter((r, i) => i !== n - 1 && String(r[j]).trim() === no).map(r => r[0]);
  if (dup.length && !p.force) return { dup: dup };
  const o = pobj_(all[n - 1]); if (o.st !== 'done') throw Error(id + ' 還沒完成（送出），不能產生申請資料');
  const old = o.docNo; o.docNo = no;
  prow_(n).setNumberFormat('@').setValues([[id, o.kind].concat(P_F.map(k => o[k]))]);
  ptot_(ss, n, o);
  plog_([[t, who, id, '產生 Word', (old && old !== no ? '文件編號 ' + old + ' → ' + no : '文件編號 ' + no) + (dup.length ? '（與 ' + dup.join('、') + ' 重複，已確認）' : '') + (fn ? '｜' + fn : '')]]);
  prepOne_(n);
  return { ok: 1 };
}
/** 樁位圖（替換的底圖或內建底圖）＋樁位座標，給送審資料頁畫黃框 */
function pmap_() {
  const h = phtml_(), S = pset_(); let bg = '';
  if (S.bg) try { bg = pbgget_().data } catch (e) { bg = '' }
  if (!bg) { const m = /var BG0='(data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+)'/.exec(h); bg = m ? m[1] : '' }
  const m2 = /var PTS=(\[\[[\s\S]*?\]\]);/.exec(h), co = {};
  (m2 ? JSON.parse(m2[1]) : []).forEach(x => co[x[0]] = [x[1], x[2]]);
  if (S.co) Object.keys(S.co).forEach(k => co[k] = S.co[k]);
  return { bg: bg, co: co };
}
/** 自檢表填寫範例（圖存在雲端硬碟「中間樁網頁」資料夾；說明與順序存在設定 ex） */
function pexget_(p) {
  const L = pset_().ex || []; if (!L.some(x => x.id === p.id)) throw Error('找不到這張範例');
  const f = DriveApp.getFileById(p.id).getBlob(); return { data: 'data:' + f.getContentType() + ';base64,' + Utilities.base64Encode(f.getBytes()) };
}
function pexput_(p) {
  needAdm_(p.key); const who = pwho_(p.who), L = pset_().ex || [];
  if (L.length >= 20) throw Error('範例最多 20 張');
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+\/=]+)$/.exec(String(p.data || '')); if (!m) throw Error('圖片格式錯誤（請用 JPG 或 PNG）');
  if (m[2].length > 9e6) throw Error('圖片太大');
  const f = pbgDir_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], '中間樁填寫範例_' + pnow_('yyyyMMdd_HHmmss') + (m[1] === 'png' ? '.png' : '.jpg')));
  L.push({ id: f.getId(), c: String(p.c || '').trim().slice(0, 100) }); psetk_('ex', L);
  plog_([[pnow_(), who + '（管理）', '', '填寫範例', '新增：' + f.getName()]]);
}
/** 範例改說明、排順序、刪除：p.list=[{id,c}]（不在新清單裡的就刪除） */
function pexset_(p) {
  needAdm_(p.key); const who = pwho_(p.who), L = pset_().ex || [], keep = {}, out = [];
  (p.list || []).forEach(x => { if (x && L.some(y => y.id === x.id) && !keep[x.id]) { keep[x.id] = 1; out.push({ id: x.id, c: String(x.c || '').trim().slice(0, 100) }) } });
  const del = L.filter(x => !keep[x.id]); del.forEach(x => { try { DriveApp.getFileById(x.id).setTrashed(true) } catch (e) { } });
  psetk_('ex', out); plog_([[pnow_(), who + '（管理）', '', '填寫範例', del.length ? '刪除 ' + del.length + ' 張' : '修改說明／順序']]);
}

/* ---------- 轉移碼：手機產生的 Word 傳到電腦（雲端硬碟「中間樁網頁/轉移暫存」，24 小時後自動清掉） ---------- */
function ptrDir_() { const p = pbgDir_(), it = p.getFoldersByName(P_TR_DIR); while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f } return p.createFolder(P_TR_DIR) }
function ptrFiles_(code) {
  if (!/^\d{6}$/.test(String(code))) return [];
  const it = ptrDir_().getFiles(), pre = 'tr_' + code + '_', out = [], now = Date.now();
  while (it.hasNext()) { const f = it.next(); if (f.getName().indexOf(pre) === 0 && !f.isTrashed() && now - f.getDateCreated().getTime() <= 864e5) out.push(f) }
  return out.sort((a, b) => a.getName() < b.getName() ? -1 : 1);
}
function ptrStart_(p) {
  const size = +p.size, n = +p.n; if (!(size > 0) || size > 40 * 1024 * 1024) throw Error('檔案超過 40MB，無法用轉移碼傳送');
  if (!(n >= 1 && n <= 30)) throw Error('分段數錯誤');
  const dir = ptrDir_(), it = dir.getFiles(), now = Date.now(); let tot = 0;
  while (it.hasNext()) { const f = it.next(); if (now - f.getDateCreated().getTime() > 864e5) f.setTrashed(true); else tot += f.getSize() }
  if (tot + size > 300 * 1024 * 1024) throw Error('暫存空間已滿，請明天再試');
  const C = CacheService.getScriptCache(); let code = '';
  for (let i = 0; i < 50; i++) { code = String(Math.floor(100000 + Math.random() * 900000)); if (!C.get('trc_' + code) && !ptrFiles_(code).length) break }
  C.put('trc_' + code, JSON.stringify({ n: n, size: size, name: String(p.name || '申請資料.docx').slice(0, 150) }), 21600);
  return { code: code };
}
function ptrPut_(p) {
  const code = String(p.code || ''), m = CacheService.getScriptCache().get('trc_' + code);
  if (!/^\d{6}$/.test(code) || !m) throw Error('轉移碼已失效，請重新產生');
  const info = JSON.parse(m), i = +p.i; if (!(i >= 0 && i < info.n)) throw Error('分段錯誤');
  const b = Utilities.base64Decode(String(p.b64 || '')); if (b.length > 3 * 1024 * 1024) throw Error('分段太大');
  const f = ptrDir_().createFile(Utilities.newBlob(b, 'application/octet-stream', 'tr_' + code + '_' + ('0' + i).slice(-2) + '.bin'));
  if (i === 0) f.setDescription(JSON.stringify(info));
  return { i: i };
}
function ptrInfo_(p) {
  const C = CacheService.getScriptCache(), dk = 'trf_' + String(p.dev || 'x').slice(0, 40), fd = +(C.get(dk) || 0), fa = +(C.get('trf_all') || 0);
  if (fd >= 5 || fa >= 60) throw Error('轉移碼輸入錯誤太多次，請 10 分鐘後再試');
  const fs = ptrFiles_(String(p.code || ''));
  if (!fs.length) { C.put(dk, String(fd + 1), 600); C.put('trf_all', String(fa + 1), 600); throw Error('找不到這個轉移碼（可能打錯、已使用或超過 24 小時）') }
  let info = {}; try { info = JSON.parse(fs[0].getDescription() || '{}') } catch (e) { }
  if (fs.length !== info.n) throw Error('對方還沒傳完，請稍後再試');
  C.remove(dk); return { n: info.n, size: info.size, name: info.name };
}
function ptrGet_(p) { const f = ptrFiles_(String(p.code || ''))[+p.i]; if (!f) throw Error('轉移碼已失效'); return { b64: Utilities.base64Encode(f.getBlob().getBytes()) } }
function ptrDone_(p) { ptrFiles_(String(p.code || '')).forEach(f => f.setTrashed(true)); return {} }

/** 同步備份（12/17）：把本專案的兩個網頁檔，複製到雲端硬碟的「中間樁網頁.html」「中間樁送審資料.html」當備份。
 *  內容固定、檔案固定，不動資料庫；一樣就不寫；1 分鐘內只能做一次。註：Apps Script 讀專案檔會刪掉註解，所以備份沒有說明文字（完整版在 GitHub） */
function psync_() {
  const C = CacheService.getScriptCache(); if (C.get('psync')) throw Error('剛同步過，請 1 分鐘後再試'); C.put('psync', '1', 60);
  return [['中間樁網頁', pfindHtml_()], ['中間樁送審資料', pfindFile_(P_DOC_NAME)]].map(([nm, f]) => {
    if (!f) return { name: nm, ok: 0, msg: '雲端硬碟找不到這個檔案' };
    const h = HtmlService.createHtmlOutputFromFile(nm).getContent();
    if (f.getBlob().getDataAsString('UTF-8') === h) return { name: f.getName(), ok: 1, msg: '已經一樣，沒有改' };
    f.setContent(h); return { name: f.getName(), ok: 1, msg: '已更新', size: h.length };
  });
}
/* ---------- 網頁 ---------- */
function pfindFile_(name) { const it = DriveApp.getFilesByName(name); let f = null; while (it.hasNext()) { const x = it.next(); if (!x.isTrashed() && (!f || x.getLastUpdated() > f.getLastUpdated())) f = x } return f }
function pdocHtml_() {
  try { return HtmlService.createHtmlOutputFromFile('中間樁送審資料').getContent() } catch (e) { }   // 先讀本專案的檔（12/17 起）
  const P = PropertiesService.getScriptProperties(); let id = P.getProperty('P_DOC_ID');
  if (id) try { return DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8') } catch (e) { }
  const f = pfindFile_(P_DOC_NAME); if (!f) throw Error('雲端硬碟找不到「' + P_DOC_NAME + '」，請先上傳');
  P.setProperty('P_DOC_ID', f.getId()); return f.getBlob().getDataAsString('UTF-8');
}
function pfindHtml_() { const it = DriveApp.getFilesByName(P_HTML_NAME); let f = null; while (it.hasNext()) { const x = it.next(); if (!x.isTrashed() && (!f || x.getLastUpdated() > f.getLastUpdated())) f = x } return f }
function phtml_() {
  try { return HtmlService.createHtmlOutputFromFile('中間樁網頁').getContent() } catch (e) { }   // 先讀本專案的檔（12/17 起）
  const P = PropertiesService.getScriptProperties(); let id = P.getProperty('P_HTML_ID');
  if (id) try { return DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8') } catch (e) { }
  const f = pfindHtml_(); if (!f) throw Error('雲端硬碟找不到「' + P_HTML_NAME + '」，請先上傳');
  P.setProperty('P_HTML_ID', f.getId()); return f.getBlob().getDataAsString('UTF-8');
}
/** 中間樁網頁檔換新版後，在編輯器執行一次 */
function prefreshHtml() {
  const P = PropertiesService.getScriptProperties(); P.deleteProperty('P_HTML_ID'); P.deleteProperty('P_DOC_ID');
  const v = h => (/<meta name="ver" content="([^"]+)"/.exec(h) || [])[1] || '?', h = phtml_();
  Logger.log('中間樁網頁檔：' + h.length + ' 字元，版本：' + v(h));
  try { const d = pdocHtml_(); Logger.log('送審資料頁：' + d.length + ' 字元，版本：' + v(d)) } catch (e) { Logger.log('送審資料頁：' + e.message) }
  pensure_(); Logger.log('資料庫欄位：已檢查（明細 ' + P_W + ' 欄）');
}
function plinks_() {
  let L = {}; try { L = pset_().links || {} } catch (e) { }
  const base = L.wall || ScriptApp.getService().getUrl();
  return { wall: base, pile: L.pile || (base + '?w=pile'), doc: base + '?w=pdoc', mon: P_MON };
}
function pout_(h, title) { return HtmlService.createHtmlOutput(h).setTitle(title).addMetaTag('viewport', 'width=device-width,initial-scale=1,viewport-fit=cover').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL) }
function pbar_(u) { return paTopbar_(); }
const PLINKS_ = `<a class="hb" href="'+E(PB.wall)+'" target="_top">連續壁</a><span class="hb on">安全支撐-中間樁</span><a class="hb" href="'+E(PB.mon)+'" target="_blank" rel="noopener">安全監測 ↗</a>`;
/** 版本號：命名規則和首頁一樣（v主版.次版 · 日期）。改版時更新這裡。 */
const PA_VER = { wall: ['v3.1', '2026/12/05'], pile: ['v3.7', '2026/12/27'] };
/** 頁面最下方的版本小字（樣式同首頁底部） */
function paVer_(h, k) {
  const v = PA_VER[k], s = 'margin:0;padding:28px 16px 32px;text-align:center;font:400 13px/1.5 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;letter-spacing:1px;color:#666;font-variant-numeric:tabular-nums';
  return h.replace(/<\/body>(?![\s\S]*<\/body>)/i, '<div class="pa-ver" style=\'' + s + '\'>' + v[0] + ' · ' + v[1] + '</div></body>');
}
/** 共用頂部列（topbar.html，三個網頁完全相同），放在 body 最上方 */
function paTopbar_() { return HtmlService.createHtmlOutputFromFile('topbar').getContent(); }
/** 中間樁頁「使用介紹」導覽（tour.html），加在 body 最後；讀不到就略過，頁面照常顯示 */
function paTour_(h) {
  let t = ''; try { t = HtmlService.createHtmlOutputFromFile('tour').getContent(); } catch (e) { return h; }
  return h.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => t + '</body>');
}
/** 中間樁頁按鈕動畫（anim.html），加在 body 最後；讀不到就略過，頁面照常顯示 */
function paAnim_(h) {
  let t = ''; try { t = HtmlService.createHtmlOutputFromFile('anim').getContent(); } catch (e) { return h; }
  return h.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => t + '</body>');
}
/** 把網址設定（PBOOT）放進網頁：有「__PBOOT__」註解記號就換掉（雲端硬碟舊檔）；
 *  本專案的 HTML 檔會被 Apps Script 刪掉註解、記號不見，就改放在 <head> 最前面（12/17 修正：送審資料頁開成空白） */
function pboot_(h, o) {
  const s = 'window.PBOOT=' + JSON.stringify(o) + ';';
  if (h.indexOf('/*__PBOOT__*/') >= 0) return h.replace('/*__PBOOT__*/', s);
  return h.replace(/<head[^>]*>/i, m => m + '<script>' + s + '</script>');
}
/** 網址加 ?w=pile 開中間樁；其他維持連續壁（上方多一條工項切換列） */
function doGet(e) {
  const u = plinks_();
  if (e && e.parameter && e.parameter.w === 'pile') {
    let h = pboot_(phtml_(), u);
    h = h.split(PLINKS_).join('');   // 移除連到其他網頁的按鈕（雲端硬碟上的 HTML 檔不動）
    h = h.replace(/<body[^>]*>/i, m => m + paTopbar_());
    h = paTour_(h);
    h = paAnim_(h);
    h = paVer_(h, 'pile');
    return pout_(h, 'B基地中間樁施工紀錄');
  }
  if (e && e.parameter && e.parameter.w === 'pdoc') {
    let h = pdocHtml_(); const b = Object.assign({}, u, { id: String(e.parameter.id || '').toUpperCase().replace(/[^H0-9]/g, '').slice(0, 4) });
    h = pboot_(h, b);
    return pout_(h, 'B基地中間樁申請資料');
  }
  const h = paVer_(html_().replace(/<body[^>]*>/i, m => m + pbar_(u)), 'wall');
  return pout_(h, 'B基地連續壁施工紀錄');
}
/* ---------- v3.0 排班：組員、休假代理、手動負責人、公司休假表（2026-12-09） ---------- */
const P_VAC_ID = '（備份已隱藏）';   // 公司「平實-休假表」（只讀）
const P_CREW_H = ['日期', '組員1', '組員2', '組員3', '代理', '更新人', '時間'], P_OVR_H = ['樁號', '負責人', '原因', '更新人', '時間'];
/** 取得分頁，沒有就建立（原本 5 個分頁不動） */
function psheet_(name, h) {
  const ss = pdb_(); let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1) }
  return s;
}
function prows_(name, w) { const s = pdb_().getSheetByName(name); if (!s) return []; const L = s.getLastRow(); return L >= 2 ? s.getRange(2, 1, L - 1, w).getDisplayValues() : [] }
/** 組員排班 → crew {日期:[組員]}、sub {日期:{休假者:代理人}} */
function pcrewRead_() {
  const crew = {}, sub = {};
  prows_('組員排班', 5).forEach(a => {
    const d = pnorm_(a[0]); if (!P_RD.test(d)) return;
    const m = a.slice(1, 4).map(x => String(x).trim()).filter(Boolean); if (!m.length) return; crew[d] = m;
    try { const o = JSON.parse(a[4] || '{}'); if (o && typeof o === 'object' && Object.keys(o).length) sub[d] = o } catch (e) { }
  });
  return { crew: crew, sub: sub };
}
/** 手動負責人 → {樁號:[負責人]} */
function povrRead_() {
  const o = {};
  prows_('手動負責人', 2).forEach(a => { const id = String(a[0]).trim(), m = String(a[1]).split('、').map(x => x.trim()).filter(Boolean); if (/^H\d{2,3}$/.test(id) && m.length) o[id] = m });
  return o;
}
/** 休假表的姓名：去掉括號內容、結尾的英文組別（謝丞豐B→謝丞豐、張恩溱(內業)→張恩溱） */
function pvacName_(n) { return String(n || '').replace(/[（(][^）)]*[）)]/g, '').trim().replace(/[A-Za-z]+$/, '').trim() }
/** 找某個月的分頁：2026-09、「2026-12」、「2027-1」三種寫法都認得 */
function pvacTab_(ss, y, m) {
  const mm = ('0' + m).slice(-2), c = [y + '-' + mm, '「' + y + '-' + mm + '」', y + '-' + m, '「' + y + '-' + m + '」'];
  for (let i = 0; i < c.length; i++) { const s = ss.getSheetByName(c[i]); if (s) return s }
  return null;
}
/** 讀公司休假表的本月、上月、下月 → {vac:{姓名:[日期]}, grp:[帶 B/C 組別的人]}；快取 10 分鐘；讀不到就回空的，網頁照常 */
function pvac_() {
  const now = new Date(), key = 'pvac3_' + Utilities.formatDate(now, P_TZ, 'yyyyMMddHH') + Math.floor(now.getMinutes() / 10), C = CacheService.getScriptCache();
  const hit = C.get(key); if (hit) try { return JSON.parse(hit) } catch (e) { }
  const vac = {}, grp = {};
  try {
    const ss = SpreadsheetApp.openById(P_VAC_ID), y0 = +Utilities.formatDate(now, P_TZ, 'yyyy'), m0 = +Utilities.formatDate(now, P_TZ, 'M');
    [-1, 0, 1].forEach(o => {
      const t = new Date(y0, m0 - 1 + o, 1), sh = pvacTab_(ss, t.getFullYear(), t.getMonth() + 1); if (!sh) return;
      const v = sh.getDataRange().getValues(), hi = v.findIndex(r => r[2] instanceof Date); if (hi < 0) return;
      const cols = []; v[hi].forEach((x, c) => { if (x instanceof Date) cols.push([c, Utilities.formatDate(x, P_TZ, 'yyyy-MM-dd')]) });
      for (let r = hi + 1; r < v.length; r++) {
        const raw = String(v[r][0] || '').trim(), no = v[r][1];
        if (!raw || !(typeof no === 'number' || /^\d+$/.test(String(no).trim()))) continue;
        const n = pvacName_(raw); if (!n) continue;
        if (/[BC]$/i.test(raw.replace(/[（(][^）)]*[）)]/g, '').trim())) grp[n] = 1;
        cols.forEach(([c, d]) => { if (String(v[r][c] === null || v[r][c] === undefined ? '' : v[r][c]).trim()) (vac[n] = vac[n] || []).push(d) });
      }
    });
  } catch (e) { return { vac: {}, grp: [], err: String(e && e.message || e) } }
  Object.keys(vac).forEach(n => { vac[n] = [...new Set(vac[n])].sort() });
  const out = { vac: vac, grp: Object.keys(grp) };
  try { C.put(key, JSON.stringify(out), 600) } catch (e) { }
  return out;
}
/** read 多回傳的排班資料；任何一項出錯都不影響原本的資料 */
function pcrewAll_() {
  let c = { crew: {}, sub: {} }, ov = {}, va = { vac: {}, grp: [] };
  try { c = pcrewRead_() } catch (e) { }
  try { ov = povrRead_() } catch (e) { }
  try { va = pvac_() } catch (e) { }
  const nm = new Set(va.grp); Object.keys(c.crew).forEach(d => c.crew[d].forEach(n => nm.add(n)));
  return { crew: c.crew, sub: c.sub, ovr: ov, vac: va.vac, crewNames: [...nm] };
}
function pnm_(x) { return String(x || '').trim().slice(0, 20) }
/** 兩種管理密碼（12/09）：品管後台＝ADMIN_PASSWORD（什麼都能做）；組長＝LEADER_B_PASSWORD、LEADER_C_PASSWORD（排組員、代理、施工安排、單支樁負責人、改已完工樁的已填資料；不能用管理頁） */
const P_LEAD = [['B', 'LEADER_B_PASSWORD'], ['C', 'LEADER_C_PASSWORD']];
function prole_(k) {
  if (adm_(k)) return '管理';
  k = String(k || ''); if (!k) return '';
  for (const g of P_LEAD) { const v = PR.getProperty(g[1]); if (v && k === v) return g[0] + '組組長' }
  return '';
}
function needLead_(k) { const r = prole_(k); if (!r) { Utilities.sleep(600); throw Error('需要管理密碼（組長或品管後台）') } return r }
/** 存某天的組員＋休假代理（要管理密碼：組長或品管）：p={dt, m:[最多3人], sub:{休假者:代理人}, key, who} */
function pcrew_(p) {
  const role = needLead_(p.key), who = pwho_(p.who), dt = String(p.dt || ''), t = pnow_();
  if (!P_RD.test(dt)) throw Error('日期格式錯誤');
  const m = (Array.isArray(p.m) ? p.m : []).map(pnm_).filter(Boolean);
  if (m.length > 3) throw Error('組員最多 3 人');
  const sub = {}; Object.keys(p.sub || {}).forEach(k => { const a = pnm_(k), b = pnm_(p.sub[k]); if (a && b && m.indexOf(a) >= 0) sub[a] = b });
  const eff = m.map(n => sub[n] || n); if (new Set(eff).size !== eff.length) throw Error('同一個人出現兩次（含代理人）');
  const s = psheet_('組員排班', P_CREW_H), L = s.getLastRow(), a = L >= 2 ? s.getRange(2, 1, L - 1, 1).getDisplayValues().map(x => pnorm_(x[0])) : [];
  const i = a.indexOf(dt), row = [dt, m[0] || '', m[1] || '', m[2] || '', Object.keys(sub).length ? JSON.stringify(sub) : '', who, t];
  if (!m.length) { if (i >= 0) s.deleteRow(i + 2) }
  else s.getRange(i >= 0 ? i + 2 : L + 1, 1, 1, P_CREW_H.length).setNumberFormat('@').setValues([row]);
  plog_([[t, who + '（' + role + '）', '', '組員', dt + '：' + (m.join('、') || '（清除）') + (Object.keys(sub).length ? '；代理：' + Object.keys(sub).map(k => k + '→' + sub[k]).join('、') : '')]]);
}
/** 手動改／還原單支樁負責人（要管理密碼：組長或品管）：p={id, m:[最多3人] 或 null（還原）, why, key, who} */
function povr_(p) {
  const role = needLead_(p.key), who = pwho_(p.who), n = pid_(p.id), id = P_ID(n), t = pnow_(), why = String(p.why || '').trim().slice(0, 100);
  const m = p.m ? (Array.isArray(p.m) ? p.m : []).map(pnm_).filter(Boolean) : null;
  if (m && (!m.length || m.length > 3 || new Set(m).size !== m.length)) throw Error('負責人 1～3 人，不能重複');
  const s = psheet_('手動負責人', P_OVR_H), L = s.getLastRow(), a = L >= 2 ? s.getRange(2, 1, L - 1, 1).getDisplayValues().map(x => x[0]) : [], i = a.indexOf(id);
  if (!m) { if (i >= 0) s.deleteRow(i + 2) }
  else s.getRange(i >= 0 ? i + 2 : L + 1, 1, 1, P_OVR_H.length).setNumberFormat('@').setValues([[id, m.join('、'), why, who, t]]);
  plog_([[t, who + '（' + role + '）', id, '負責人', m ? '手動：' + m.join('、') + (why ? '（' + why + '）' : '') : '還原成自動']]);
}
/** 中間樁網頁呼叫的入口 */
function papi(s) {
  const L = LockService.getScriptLock();
  try {
    const p = JSON.parse(s || '{}'), a = p.a;
    pensure_();
    if (a === 'read') return JSON.stringify({ ok: 1, st: pread_() });
    if (a === 'verify') { const r = prole_(p.key); if (r) return JSON.stringify({ ok: 1, role: r }); Utilities.sleep(800); return JSON.stringify({ ok: 0, err: '管理密碼錯誤' }) }
    if (a === 'hist') return JSON.stringify({ ok: 1, h: phist_(p) });
    if (a === 'bg') return JSON.stringify({ ok: 1, bg: pbgget_() });
    /* 只讀、或不動資料庫的動作（不用排隊） */
    /* 預覽 Word 用的工具（只讀，名稱白名單） */
    if (a === 'lib') { const f = { jszip: 'lib_jszip', docxpreview: 'lib_docxpreview' }[p.n]; if (!f) throw Error('沒有這個工具'); const js = HtmlService.createHtmlOutputFromFile(f).getContent().replace(/^\s*<script>\s*/, '').replace(/\s*<\/script>\s*$/, ''); return JSON.stringify({ ok: 1, r: { js: js } }) }
    const ro = { map: pmap_, exget: pexget_, c1info: pc1info_, trstart: ptrStart_, trput: ptrPut_, trinfo: ptrInfo_, trget: ptrGet_, trdone: ptrDone_, sync: psync_ }[a];
    if (ro) return JSON.stringify({ ok: 1, r: ro(p) });
    const fn = { save: psave_, plan: pplan_, cfg: pcfg_, co: pco_, bgput: pbgput_, clear: pclear_, clear1: pclear1_, insp: pinsp_, docno: pdocno_, exput: pexput_, exset: pexset_, rep: prep2_, crew: pcrew_, ovr: povr_ }[a];
    if (!fn) throw Error('未知的動作');
    let r = null; L.waitLock(20000); try { r = fn(p) } finally { L.releaseLock() }
    return JSON.stringify({ ok: 1, st: pread_(), r: r || null });
  } catch (e) { return JSON.stringify({ ok: 0, err: String(e && e.message || e) }) }
}