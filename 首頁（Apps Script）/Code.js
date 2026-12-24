/**
 * 平實安居（二期）施工項目管理工具 — 首頁入口
 * 資料全部來自本試算表：新增網頁只要改「網頁目錄」分頁，不用改程式。
 */

var SHEET_DIR = '網頁目錄';
var SHEET_CAT = '分類清單';
var DIR_HEADERS = ['基地', '階段', '工項', '網頁名稱', '網址', '說明', '顯示', '排序'];
var SHEET_VER = '版本紀錄';
var HOME_URL = 'https://script.google.com/macros/s/AKfycbx6-U0ap722k7A9GAV_t0mnwVgGYX4fXACkbNLWPG-zjPL6XCcoFtdSYJaTIWeMLlH2/exec';

var CATEGORIES = [
  ['0 共通／品管行政', ['工作月報', '品管週報', '材料試驗', '缺失改善追蹤', '自主檢查管制']],
  ['1 假設工程', ['假設工程', '測量放樣', '交通維持', '施工架', '塔吊／施工電梯', '環境保護']],
  ['2 地工階段', ['地下連續壁', '中間樁', '安全支撐', '祛水', '土方開挖', '安全監測']],
  ['3 結構體', ['模板', '鋼筋', '混凝土', '地下室防水']],
  ['4 裝修階段', ['泥作粉刷', '隔間牆', '防水隔熱', '天花板', '油漆', '磁磚', '門窗', '外牆', '地坪', '欄杆', '廁所隔間', '廚具傢俱']],
  ['5 機電', ['給排水', '電氣照明', '消防', '空調', '弱電監控', '電梯']],
  ['6 景觀／雜項', ['景觀植栽', '指標', '雜項設施']]
];

/** 開啟網頁時執行 */
function doGet() {
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName(SHEET_DIR) || !ss.getSheetByName(SHEET_CAT)) setup();
  ensureVersionSheet_();
  ensureCatShow_();

  var t = HtmlService.createTemplateFromFile('index');
  t.data = JSON.stringify(getData_()).replace(/</g, '\\u003c');
  t.home = HOME_URL;   // 「重新整理」按鈕回到首頁網址
  return t.evaluate()
    .setTitle('平實安居（二期）施工項目管理工具')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 建立兩個分頁、標題列與下拉選單。已有的資料不會被清掉。 */
function setup() {
  var ss = SpreadsheetApp.getActive();

  // 分頁2：分類清單（A 階段、B 工項；D 為階段下拉來源）
  var cat = ss.getSheetByName(SHEET_CAT) || ss.insertSheet(SHEET_CAT);
  if (cat.getLastRow() < 2) {
    var rows = [['階段', '工項']];
    CATEGORIES.forEach(function (c) {
      c[1].forEach(function (it) { rows.push([c[0], it]); });
    });
    cat.getRange(1, 1, rows.length, 2).setValues(rows);
    var stages = [['階段清單']].concat(CATEGORIES.map(function (c) { return [c[0]]; }));
    cat.getRange(1, 4, stages.length, 1).setValues(stages);
    cat.getRange('A1:D1').setFontWeight('bold');
    cat.setFrozenRows(1);
    cat.autoResizeColumns(1, 4);
  }
  ensureCatShow_();

  // 分頁1：網頁目錄
  var dir = ss.getSheetByName(SHEET_DIR) || ss.insertSheet(SHEET_DIR, 0);
  if (dir.getLastRow() < 1) {
    dir.getRange(1, 1, 1, DIR_HEADERS.length).setValues([DIR_HEADERS]).setFontWeight('bold');
    dir.setFrozenRows(1);
  }
  var n = dir.getMaxRows() - 1;
  var rule = function (list) {
    return SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build();
  };
  var ruleRange = function (r) {
    return SpreadsheetApp.newDataValidation().requireValueInRange(r, true).setAllowInvalid(false).build();
  };
  dir.getRange(2, 1, n, 1).setDataValidation(rule(['B', 'C', 'B、C']));
  dir.getRange(2, 2, n, 1).setDataValidation(ruleRange(cat.getRange('D2:D')));
  dir.getRange(2, 3, n, 1).setDataValidation(ruleRange(cat.getRange('B2:B')));
  dir.getRange(2, 7, n, 1).setDataValidation(rule(['是', '否']));
  dir.getRange(2, 8, n, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireNumberBetween(0, 99999).setAllowInvalid(false).build());
  dir.setColumnWidths(1, 3, 110);
  dir.setColumnWidth(4, 180);
  dir.setColumnWidth(5, 260);
  dir.setColumnWidth(6, 260);
}

/** 讀出首頁需要的資料 */
function getData_() {
  var ss = SpreadsheetApp.getActive();

  var stages = [], byName = {}, off = {};
  var cv = ss.getSheetByName(SHEET_CAT).getDataRange().getValues().slice(1);
  // D 欄階段清單、E 欄顯示：設成「否」的階段（和它的網頁）首頁不顯示
  cv.forEach(function (r) {
    var s = String(r[3] || '').trim();
    if (s && String(r[4] || '').trim() === '否') off[s] = true;
  });
  cv.forEach(function (r) {
    var s = String(r[0]).trim(), it = String(r[1]).trim();
    if (!s || !it || off[s]) return;
    if (!byName[s]) { byName[s] = { n: s, i: [] }; stages.push(byName[s]); }
    if (byName[s].i.indexOf(it) < 0) byName[s].i.push(it);
  });

  var tools = [];
  var dv = ss.getSheetByName(SHEET_DIR).getDataRange().getValues().slice(1);
  dv.forEach(function (r) {
    var url = String(r[4]).trim();
    if (String(r[6]).trim() !== '是' || !url || !r[3] || off[String(r[1]).trim()]) return;
    var base = String(r[0]).toUpperCase();
    tools.push({
      b: (base.indexOf('B') > -1 ? 'B' : '') + (base.indexOf('C') > -1 ? 'C' : ''),
      s: String(r[1]).trim(),
      i: String(r[2]).trim(),
      n: String(r[3]).trim(),
      u: url,
      d: String(r[5]).trim(),
      o: Number(r[7]) || 0
    });
  });
  tools.sort(function (a, b) { return a.o - b.o; });

  return { stages: stages, tools: tools, v: latestVersion_() };
}

/**
 * 「分類清單」E 欄「顯示」（是／否），放在 D 欄階段清單旁邊。
 * 第一次執行時補上標題、把現有階段都填「是」並加下拉選單；之後不會覆蓋你改過的值。
 */
function ensureCatShow_() {
  var cat = SpreadsheetApp.getActive().getSheetByName(SHEET_CAT);
  if (!cat || String(cat.getRange('E1').getValue()).trim() === '顯示') return;
  cat.getRange('E1').setValue('顯示').setFontWeight('bold');
  var last = cat.getLastRow();
  if (last >= 2) {
    var d = cat.getRange(2, 4, last - 1, 2).getValues();
    cat.getRange(2, 5, last - 1, 1).setValues(d.map(function (r) {
      return [String(r[0]).trim() ? (String(r[1]).trim() || '是') : r[1]];
    }));
  }
  cat.getRange(2, 5, cat.getMaxRows() - 1, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['是', '否'], true).setAllowInvalid(false).build());
}

/* ───────── 版本紀錄 ───────── */

/** 若沒有「版本紀錄」分頁就建立，並寫入第一筆 */
function ensureVersionSheet_() {
  var ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName(SHEET_VER)) return;
  var sh = ss.insertSheet(SHEET_VER);
  sh.getRange('A:A').setNumberFormat('@');          // 版本號當文字，避免 1.0 變成 1
  sh.getRange('B:B').setNumberFormat('yyyy/mm/dd');
  sh.getRange(1, 1, 2, 3).setValues([
    ['版本號', '日期', '修改內容'],
    ['v1.0', new Date(2026, 11, 5), '首頁上線']
  ]);
  sh.getRange('A1:C1').setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.setColumnWidth(3, 360);
}

/** 取最後一筆有版本號的列，回傳像「v1.0 · 2026/12/05」 */
function latestVersion_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_VER);
  if (!sh) return '';
  var rows = sh.getDataRange().getValues().slice(1);
  for (var k = rows.length - 1; k >= 0; k--) {
    var v = String(rows[k][0]).trim();
    if (!v) continue;
    if (!/^v/i.test(v)) v = 'v' + v;
    var d = rows[k][1];
    if (d instanceof Date) d = Utilities.formatDate(d, 'Asia/Taipei', 'yyyy/MM/dd');
    d = String(d || '').trim();
    return d ? v + ' · ' + d : v;
  }
  return '';
}

/* ───────── 試算表選單「網站管理」 ───────── */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('網站管理')
    .addItem('開啟首頁', 'openHome')
    .addItem('檢查網址', 'checkUrls')
    .addToUi();
  try { ensureVersionSheet_(); ensureCatShow_(); } catch (e) {}
}

/** 跳出小視窗，自動開新分頁到首頁（若被瀏覽器擋住，可點視窗裡的按鈕） */
function openHome() {
  var u = HOME_URL;
  var html = '<p style="font:15px sans-serif">正在開啟首頁…</p>' +
    '<p><a href="' + u + '" target="_blank" style="font:16px sans-serif">若沒有自動開啟，請點這裡</a></p>' +
    '<script>window.open(' + JSON.stringify(u) + ',"_blank");setTimeout(function(){google.script.host.close()},1500)</script>';
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutput(html).setWidth(320).setHeight(110), '開啟首頁');
}

/**
 * 檢查「網頁目錄」每一列的網址能否打開，
 * 結果寫在 I 欄「檢查結果」、J 欄「檢查時間」。
 */
function checkUrls() {
  // 若授權時沒勾選「連線至外部服務」，這行會再跳出授權視窗
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/script.external_request']);
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(SHEET_DIR);
  var last = sh.getLastRow();
  if (last < 2) { ss.toast('網頁目錄裡還沒有資料', '檢查網址', 5); return; }

  sh.getRange(1, 9, 1, 2).setValues([['檢查結果', '檢查時間']]).setFontWeight('bold');
  ss.toast('檢查中，請稍候…', '檢查網址', 30);

  var urls = sh.getRange(2, 5, last - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  var res = urls.map(function () { return ''; });
  var todo = [];
  urls.forEach(function (u, k) {
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) res[k] = '✗ 網址格式錯誤（要以 https:// 開頭）';
    else todo.push(k);
  });

  var opt = { muteHttpExceptions: true, followRedirects: true, validateHttpsCertificates: false,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36' } };
  for (var i = 0; i < todo.length; i += 20) {
    var chunk = todo.slice(i, i + 20);
    var reqs = chunk.map(function (k) { return Object.assign({ url: urls[k] }, opt); });
    var codes;
    try {
      codes = UrlFetchApp.fetchAll(reqs).map(function (r) { return r.getResponseCode(); });
    } catch (e) {               // 有一個網址連不上會讓整批失敗，改成一個一個檢查
      codes = chunk.map(function (k) {
        try { return UrlFetchApp.fetch(urls[k], opt).getResponseCode(); } catch (e2) { return String(e2.message || e2); }
      });
    }
    chunk.forEach(function (k, j) { res[k] = describe_(codes[j]); });
  }

  var now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm');
  var out = res.map(function (r) { return [r, r ? now : '']; });
  sh.getRange(2, 9, out.length, 2).setValues(out);
  sh.getRange(2, 9, out.length, 1).setBackgrounds(res.map(function (r) {
    return [r.charAt(0) === '✓' ? '#E6F4EA' : r.charAt(0) === '!' ? '#FEF7E0' : r ? '#FCE8E6' : null];
  }));

  var bad = res.filter(function (r) { return r.charAt(0) === '✗'; }).length;
  ss.toast(bad ? '有 ' + bad + ' 個網址打不開，請看 I 欄紅色的列' : '全部網址都正常', '檢查完成', 10);
}

function describe_(code) {
  if (typeof code === 'string') {   // 連線時發生例外，code 是錯誤訊息
    if (/權限|permission/i.test(code)) return '✗ 檢查程式尚未取得「連外網路」權限，請到 Apps Script 執行 checkUrls 重新授權';
    if (/DNS|unknown host|找不到|Address unavailable|not found/i.test(code)) return '✗ 網域不存在或已失效';
    return '! Google 檢查程式被該網站擋下，請手動點開確認（' + code.slice(0, 60) + '）';
  }
  if (code >= 200 && code < 400) return '✓ 正常';
  if (code === 401 || code === 403) return '! 需要登入或沒有權限（' + code + '），請手動確認';
  if (code === 404) return '✗ 找不到網頁（404）';
  if (code === 0) return '✗ 無法連線';
  return '✗ 錯誤（' + code + '）';
}
