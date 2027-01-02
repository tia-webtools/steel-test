/* 職安管理平台（正式版）後端：放在「新的 Google 試算表」裡的 Apps Script（擴充功能 → Apps Script）
   資料存在這份試算表，照片存在同一個帳號的雲端硬碟。
   密碼、試算表連結都不寫在這裡：請用試算表上方的「職安平台」選單設定，會存在指令碼屬性（只有這個帳號看得到）。 */
const TZ = 'Asia/Taipei';
const UNITS = ['每日巡檢', '聯合巡檢', '職安室', '監造', '專管', '勞檢', '環保局', '住都中心', '職安署-南區職安中心'];
const CATS = ['跌倒', '墜落、滾落', '感電', '環保', '刺割擦傷', '衝撞', '物體飛落', '物體倒塌崩塌', '被撞', '被捲被夾', '踏穿', '溺斃', '高低溫', '有害物質', '爆炸', '火災', '不當行為動作', '化學品洩漏', '管理不當', '5S'];
const DOCS = ['工程保險', '安衛管理手冊', '安衛工作守則', '業務主管提報', '作業主管提報', '勞保', '職安卡'];
const NOCAT = '未分類', NOSITE = '未標', REST = '（原表沒有分開寫，見同一次巡檢的第 1 項）';
/* 原本試算表「巡檢次數紀錄」的欄位 A～AE；寫入前會核對，對不上就停止 */
const HEAD = ['項次', '日期', '單位', '檢查人', '缺失數量', 'B基地扣點', 'C基地扣點', 'B基地缺失', 'C基地缺失', '缺失內容', '歸屬月份'].concat(CATS);
const SRC_TAB = '巡檢次數紀錄', EDU_TAB = '教育訓練', CNT_TAB = '次數記錄', CHK_TAB = '匯入核對';
const TABS_ = { insp: '資料_巡檢', def: '資料_缺失', vd: '資料_廠商', kv: '資料_設定' };
const COLS_ = { insp: ['編號', '版次', '內容（請勿手動修改）', '日期', '單位', '檢查人'], def: ['編號', '版次', '內容（請勿手動修改）', '日期', '基地', '缺失內容', '責任廠商', '危害類別', '狀態'], vd: ['編號', '版次', '內容（請勿手動修改）', '廠商', '工種'], kv: ['項目', '版次', '內容（請勿手動修改）'] };
const PH_TAB = '資料_照片', LOG_TAB = '修改紀錄', WB_TAB = '資料_寫回';
const PH_H = ['照片編號', '原圖檔案', '小圖檔案', '時間', '待刪除'], LOG_H = ['時間', '填寫人', '編號', '動作', '說明'], WB_H = ['巡檢編號', '狀態', '原表列', '寫入內容', '說明', '時間'];
const RD = /^\d{4}-\d{2}-\d{2}$/, META = 'safety_web_id';

/* ---------- 小工具 ---------- */
const P_ = () => PropertiesService.getScriptProperties();
const now_ = f => Utilities.formatDate(new Date(), TZ, f || 'yyyy-MM-dd HH:mm');
const err_ = (m, code) => { const e = Error(m); e.code = code || ''; return e };
const str_ = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').slice(0, n);
/* 照行事曆檢查，2026-02-31 這種不存在的日期不收 */
const isDate_ = s => { if (typeof s !== 'string' || !RD.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s };
const roc_ = s => (+s.slice(0, 4) - 1911) + s.slice(5, 7) + '月';
/* 寫進試算表的文字：開頭是 = + - @ 或長得像數字、日期時，前面加 ' 讓它保持文字 */
const txt_ = s => { s = String(s); return /^[=+\-@']/.test(s) || /^[\d\s.,:\/\-%年月日]+$/.test(s) && s ? "'" + s : s };
function db_() { const id = P_().getProperty('DB_ID'); if (!id) throw err_('還沒有建立資料表，請先在試算表選單按「① 建立資料表」'); return SpreadsheetApp.openById(id) }
function tab_(ss, name, head) {
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); if (s.getMaxColumns() < head.length) s.insertColumnsAfter(s.getMaxColumns(), head.length - s.getMaxColumns()); s.getRange(1, 1, s.getMaxRows(), head.length).setNumberFormat('@'); s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1) }
  return s;
}
function rows_(s, w) { const L = s.getLastRow(); return L > 1 ? s.getRange(2, 1, L - 1, w).getValues() : [] }
function append_(s, R) {
  if (!R.length) return; const a = s.getLastRow() + 1, w = R[0].length, need = a + R.length - 1 - s.getMaxRows();
  if (need > 0) s.insertRowsAfter(s.getMaxRows(), need + 200);
  s.getRange(a, 1, R.length, w).setNumberFormat('@').setValues(R);
}
function lock_(ms, fn) { const L = LockService.getScriptLock(); if (!L.tryLock(ms)) throw err_('現在有人正在存檔，請再試一次', 'busy'); try { return fn() } finally { SpreadsheetApp.flush(); L.releaseLock() } }

/* ---------- 密碼與通行碼 ---------- */
const hex_ = b => b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
function hash_(pw, salt) { let h = salt + '|' + pw; for (let i = 0; i < 60; i++) h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + h, Utilities.Charset.UTF_8)); return h }
function setPw_(n, pw) { const s = Utilities.getUuid(); P_().setProperty('PW' + n, s + ':' + hash_(pw, s)) }
function isPw_(n, pw) { const v = P_().getProperty('PW' + n); if (!v) return false; const a = v.split(':'); return hash_(pw, a[0]) === a[1] }
function sign_(role, exp) { const P = P_(), k = P.getProperty('KEY') + P.getProperty('PW' + role); return hex_(Utilities.computeHmacSha256Signature(role + '.' + exp, k, Utilities.Charset.UTF_8)) }
/* 通行碼：填寫 30 天、職安 8 小時；換密碼後，舊的通行碼馬上失效 */
function token_(role) { const exp = Date.now() + (role === 2 ? 8 * 36e5 : 30 * 864e5); return role + '.' + exp + '.' + sign_(role, exp) }
function role_(k) { const a = String(k || '').split('.'), r = +a[0]; if (a.length !== 3 || r !== 1 && r !== 2 || !(+a[1] > Date.now()) || sign_(r, a[1]) !== a[2]) throw err_('請重新輸入密碼', r === 2 ? 'safe' : 'login'); return r }
function login_(p) {
  const C = CacheService.getScriptCache(), n = +(C.get('pwfail') || 0), pw = str_(p.pw, 100);
  if (!P_().getProperty('PW1') || !P_().getProperty('PW2')) throw err_('還沒有設定密碼，請負責人先在試算表選單設定');
  if (n >= 20) throw err_('密碼錯太多次，請 10 分鐘後再試');
  const r = isPw_(2, pw) ? 2 : p.need !== 2 && isPw_(1, pw) ? 1 : 0;
  if (!r) { C.put('pwfail', String(n + 1), 600); Utilities.sleep(500); throw err_('密碼不對') }
  return { k: token_(p.need === 2 ? 2 : 1) };
}

/* ---------- 讀取 ---------- */
function load_(ss) {
  const T = {}; Object.keys(TABS_).forEach(t => {
    const s = tab_(ss, TABS_[t], COLS_[t]), R = rows_(s, 3), m = {}, tid = {};
    const L = R.map((r, i) => { const x = { id: String(r[0]), rev: +r[1], o: r[2] === '' ? null : JSON.parse(r[2]), n: i + 2 }; m[x.id] = x; if (x.o && x.o.tid) tid[x.o.tid] = x.id; return x });
    T[t] = { s, L, m, tid };
  }); return T;
}
/* 只回傳版次比 since 新的資料；刪掉的資料內容是 null */
function delta_(ss, T, since, ln) {
  const d = {}, rev = +(P_().getProperty('REV') || 0); Object.keys(TABS_).forEach(t => { d[t] = T[t].L.filter(x => x.rev > since && (since || x.o)).map(x => [x.id, x.rev, x.o]) });
  const s = tab_(ss, LOG_TAB, LOG_H), n = s.getLastRow() - 1, a = Math.max(+ln || 0, n - 1500), G = n > a ? s.getRange(a + 2, 1, n - a, 5).getDisplayValues() : [];
  return { rev, d, log: G.map(r => ({ t: r[0], who: r[1], ref: r[2], act: r[3], txt: r[4] })), ln: n, wb: wbSum_(ss, T) };
}
function pull_(p) {
  const rev = +(P_().getProperty('REV') || 0); if (p.rev && +p.rev === rev && (P_().getProperty('WBREV') || '') === String(p.wv || '')) return { rev, same: 1 };
  const ss = db_(), o = delta_(ss, load_(ss), +p.rev || 0, p.ln); o.rev = rev; o.wv = P_().getProperty('WBREV') || ''; return o;
}

/* ---------- 檢查每一筆資料（只留認得的欄位） ---------- */
const need_ = (ok, m) => { if (!ok) throw err_(m) };
const phs_ = a => { need_(Array.isArray(a) && a.length <= 40 && a.every(x => /^p[a-z0-9]{6,30}$/.test(x)), '照片編號不對'); return a.slice() };
const names_ = (a, n) => { need_(Array.isArray(a) && a.length <= 200, '名單不對'); return a.map(x => str_(x, n).trim()).filter(Boolean) };
const CLEAN_ = {
  insp(o, c) {
    need_(isDate_(o.date), '日期不對'); need_(UNITS.indexOf(o.unit) >= 0, '巡檢單位不對'); const w = names_(o.who, 20); need_(w.length, '請填檢查人'); const g = o.wg || {}, wg = {}; w.forEach(n => { if (WG.indexOf(g[n]) >= 0) wg[n] = g[n] });
    return { id: o.id, date: o.date, unit: o.unit, who: w, wg: Object.keys(wg).length ? wg : undefined, note: str_(o.note, 3000), by: c ? c.by : str_(o.by, 20), at: c ? c.at : now_(), old: c ? c.old : undefined, tid: c ? c.tid : o.tid };
  },
  def(o, c) {
    const old = c && c.old; need_(str_(o.txt, 9).trim(), '請填缺失內容'); need_(o.site === 'B' || o.site === 'C' || old && o.site === c.site, '請選基地'); need_(CATS.indexOf(o.cat) >= 0 || old && o.cat === c.cat, '請選危害類別');
    need_(isDate_(o.due), '改善期限不對'); need_(['open', 'wait', 'done'].indexOf(o.st) >= 0, '狀態不對'); need_(['H', 'M', 'L'].indexOf(o.risk) >= 0, '風險等級不對');
    const pts = +o.pts || 0; need_(pts >= 0 && pts <= 99 && pts % 1 === 0, '扣點不對'); let fix = null, ok = null;
    if (o.fix) { need_(isDate_(o.fix.date), '改善日期不對'); fix = { date: o.fix.date, who: str_(o.fix.who, 20), txt: str_(o.fix.txt, 3000), prev: str_(o.fix.prev, 3000) } }
    if (o.ok) { need_(isDate_(o.ok.date), '結案日期不對'); ok = { date: o.ok.date, who: str_(o.ok.who, 20) } }
    need_(o.st !== 'wait' || fix || old, '缺少改善資料'); need_((o.st === 'done') === !!ok, '結案資料不對');
    return { id: o.id, iid: o.iid, date: o.date, site: o.site, loc: str_(o.loc, 60), txt: str_(o.txt, 3000).trim(), vd: str_(o.vd, 60) || '尚未確認', cat: o.cat, risk: o.risk, due: o.due, pts, st: o.st, pb: phs_(o.pb), pm: phs_(o.pm || []), pmt: str_(o.pmt, 200), pmd: isDate_(o.pmd) ? o.pmd : '', pa: phs_(o.pa), fix, ok, ret: +o.ret || undefined, old: c ? c.old : undefined, tid: c ? c.tid : o.tid };
  },
  vd(o, c) {
    const n = str_(o.name, 60).trim(); need_(n, '請填廠商名稱'); const docs = {}, exp = {}, dt = x => isDate_(x) ? x : '';
    DOCS.forEach(k => { const v = (o.docs || {})[k]; if (v === 'na' || isDate_(v)) docs[k] = v; const e = (o.exp || {})[k]; if (isDate_(e)) exp[k] = e });
    const ext = (Array.isArray(o.ext) ? o.ext : []).slice(0, 20).map(x => { need_(['no', 'ok', 'na'].indexOf(x.s) >= 0, '其他項目的狀態不對'); return { n: str_(x.n, 60), s: x.s, d: dt(x.d) } });
    return { id: o.id, name: n, job: str_(o.job, 40), man: str_(o.man, 40), tel: str_(o.tel, 40), docs, ins: dt(o.ins), exp, ext, tid: c ? c.tid : o.tid };
  },
  kv(o, c, id) {
    const k = id.split(':')[0], v = o.v;
    if (k === 'loc') return { v: names_(v, 30) }; if (k === 'ppl') return { v: names_(v, 20) }; if (k === 'pg') { const g = {}, N = Object.keys(v || {}); need_(N.length <= 500 && N.every(n => WG.indexOf(v[n]) >= 0), '檢查人的單位不對'); N.forEach(n => { g[str_(n, 20)] = v[n] }); return { v: g } } if (k === 'duty') return { v: names_(v, 20) };
    if (k === 'qk') { need_(Array.isArray(v) && v.length <= 200, '清單太長'); return { v: v.map(x => { need_(CATS.indexOf(x[1]) >= 0, '危害類別不對'); return [str_(x[0], 30), x[1]] }) } }
    if (k === 'mr') { need_(Array.isArray(v) && v.length === 2 && v.every(isDate_), '日期不對'); return { v: v.slice(0, 2) } }
    if (k === 'base') { const b = {}; UNITS.forEach(u => { const a = (v || {})[u]; if (a) { need_(a.length === 3 && a.every(x => x >= 0 && x <= 99999 && x % 1 === 0), '起始累計不對'); b[u] = a.map(Number) } }); return { v: b } }
    throw err_('不認得的設定');
  }
};
const KVID = /^(loc|qk|ppl|pg|base|(duty:\d{4}-\d{2}-\d{2})|(mr:\d{4}-\d{2}))$/;
const EXTRA_ = { insp: o => [o.date, o.unit, o.who.join('、')], def: o => [o.date, o.site, o.txt.slice(0, 500), o.vd, o.cat, { open: '未改善', wait: '待確認', done: '已結案' }[o.st]], vd: o => [o.name, o.job], kv: () => [] };
const recRow_ = (t, id, rev, o) => { const j = o ? JSON.stringify(o) : ''; need_(j.length < 45000, '這筆資料太長，請縮短文字'); const e = o ? EXTRA_[t](o) : COLS_[t].slice(3).map(() => ''); return [id, String(rev), j].concat(e) };
const same_ = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---------- 存檔 ---------- */
function commit_(p) {
  let safe = false; const role = role_(p.k); if (p.ka) { role_(p.ka); safe = p.ka[0] === '2' } safe = safe || role === 2;
  const who = str_(p.who, 20).trim() || '（未填名字）', ops = p.ops, logs = (p.log || []).slice(0, 300);
  need_(Array.isArray(ops) && ops.length <= 1500 && /^[a-z0-9]{8,40}$/.test(p.rid), '資料格式不對');
  return lock_(25000, () => {
    const C = CacheService.getScriptCache(), P = P_(), ss = db_(), T = load_(ss), map = {}; let seq = +(P.getProperty('SEQ') || 0);
    /* 同一批資料網路斷掉後重送：已經存過就不再存第二次 */
    const again = C.get('rid_' + p.rid);
    if (!again) {
      const needSafe = m => { if (!safe) throw err_(m + '，要先輸入職安密碼', 'safe') };
      /* 新資料：手機先給暫時編號（有 ~），這裡換成正式編號 */
      const W = []; ops.forEach(q => {
        need_(TABS_[q.t], '資料格式不對'); if (q.id.indexOf('~') > 0) { need_(q.t !== 'kv' && /^[IDV]~[a-z0-9]{6,30}$/.test(q.id) && q.o, '編號不對'); const old = T[q.t].tid[q.id]; if (old) { map[q.id] = old; return } map[q.id] = q.id[0] + (++seq); q.o.tid = q.id } W.push(q)
      });
      const R = [], drop = [], use = {}, addPh = [], touch = {};
      W.forEach(q => {
        const id = map[q.id] || q.id, t = q.t, x = T[t].m[id], cur = x && x.o || null; let o = q.o;
        need_(t === 'kv' ? KVID.test(id) : /^[IDV]\d+$/.test(id), '編號不對');
        if (!map[q.id] && t !== 'kv' && !cur) { if (!o) return; throw err_('這筆資料已經被別人刪除了', 'conflict') }
        if (o) { o = Object.assign({}, o, t === 'kv' ? {} : { id }); if (t === 'def') o.iid = map[o.iid] || o.iid; if (t !== 'kv' || o.v !== undefined) o = CLEAN_[t](o, cur, id) }
        const c0 = JSON.stringify(cur), c1 = JSON.stringify(o || null); if (c0 === c1) return;
        if (x && x.rev !== +q.rev) throw err_('別人剛剛改過同一筆資料，畫面已換成最新的，請確認後再改一次', 'conflict');
        if (!x && +q.rev) throw err_('資料已經變動，請再試一次', 'conflict');
        R.push({ t, id, x, cur, o });
      });
      /* 這批動到的巡檢都要記「等待寫回」；上次存到一半斷掉、這次重送的也要記到 */
      ops.forEach(q => { if (q.t === 'insp') touch[map[q.id] || q.id] = 1; if (q.t === 'def') { const x = T.def.m[q.id], i = q.o ? q.o.iid : x && x.o && x.o.iid; if (i) touch[map[i] || i] = 1 } });
      const nxt = (t, id) => { const r = R.filter(y => y.t === t && y.id === id)[0]; return r ? r.o : T[t].m[id] && T[t].m[id].o };
      const doneOf = iid => T.def.L.some(x => x.o && x.o.iid === iid && x.o.st === 'done');
      R.forEach(({ t, id, cur, o }) => {
        if (t === 'kv') { if (['loc', 'qk', 'ppl', 'pg'].indexOf(id) >= 0) needSafe('修改後台清單'); const sd = T.kv.m.dutyS, dy = id.slice(5); if (id.slice(0, 5) === 'duty:' && sd && sd.o && sd.o.v.d[dy]) { needSafe('更換值星試算表排好的值星'); need_(!o || o.v.length, '值星至少要有一個人') } return }
        if (!o) { needSafe('刪除資料'); if (t === 'insp') need_(!T.def.L.some(x => x.o && x.o.iid === id && nxt('def', x.id)), '這次巡檢底下還有缺失，不能刪除'); if (t === 'vd') need_(!T.def.L.some(x => x.o && x.o.vd === cur.name), '這家廠商有缺失紀錄，不能刪除') }
        if (t === 'insp' && cur && o && doneOf(id)) needSafe('修改底下有已結案缺失的巡檢');
        if (t === 'vd' && o) need_(!T.vd.L.some(x => x.id !== id && x.o && (nxt('vd', x.id) || {}).name === o.name), '已經有同名的廠商');
        if (t === 'def') {
          if (o) { const i = nxt('insp', o.iid); need_(i, '找不到這筆缺失的巡檢紀錄'); need_(!cur || cur.iid === o.iid, '缺失不能換到別次巡檢'); o.date = i.date; if (i.unit !== '監造') o.pts = cur && cur.old ? o.pts : 0; need_(o.due >= o.date || o.old, '改善期限不能早於巡檢日期') }
          if (o && !cur) need_(o.st === 'open' && !o.fix, '新的缺失要從「未改善」開始');
          if (o && cur) { const nm = Object.assign({}, cur, { vd: o.vd }); if (o.st !== cur.st && (o.st === 'done' || cur.st === 'done' || o.st === 'open')) needSafe(o.st === 'done' ? '確認結案' : '退回或重新打開'); else if (cur.st === 'done' && !same_(nm, o)) needSafe('修改已結案的缺失') }
          const a = cur ? cur.pb.concat(cur.pm, cur.pa) : [], b = o ? o.pb.concat(o.pm, o.pa) : []; a.forEach(x => { if (b.indexOf(x) < 0) drop.push(x) }); b.forEach(x => { use[x] = 1; if (a.indexOf(x) < 0) addPh.push(x) });
        }
      });
      const PS = tab_(ss, PH_TAB, PH_H); let PR = null; if (addPh.length || drop.length) PR = rows_(PS, 5);
      if (addPh.length) { const has = {}; PR.forEach(r => { has[r[0]] = 1 }); need_(addPh.every(x => has[x]), '有照片還沒上傳完，請再試一次') }
      if (R.length || logs.length || Object.keys(touch).length) {
        const rev = +(P.getProperty('REV') || 0) + 1; if (seq) P.setProperty('SEQ', String(seq));
        Object.keys(TABS_).forEach(t => {
          const N = []; R.filter(r => r.t === t).forEach(r => { const a = recRow_(t, r.id, rev, r.o); if (r.x) { T[t].s.getRange(r.x.n, 1, 1, a.length).setNumberFormat('@').setValues([a]); r.x.rev = rev; r.x.o = r.o } else { N.push(a); const x = { id: r.id, rev, o: r.o, n: T[t].s.getLastRow() + N.length }; T[t].L.push(x); T[t].m[x.id] = x } });
          append_(T[t].s, N);
        });
        const fixRef = s => String(s || '').replace(/[IDV]~[a-z0-9]+/g, x => map[x] || x), t0 = now_();
        append_(tab_(ss, LOG_TAB, LOG_H), logs.map(l => [t0, who, fixRef(str_(l.ref, 60)), str_(l.act, 60), str_(l.txt, 3000)]));
        const kill = drop.filter(x => !use[x]); if (kill.length) PR.forEach((r, i) => { if (kill.indexOf(r[0]) >= 0) PS.getRange(i + 2, 5).setValue('刪') });
        wbMark_(ss, T, Object.keys(touch)); SpreadsheetApp.flush(); P.setProperty('REV', String(rev));
      }
      C.put('rid_' + p.rid, '1', 21600);
    }
    const o = delta_(ss, T, +p.rev || 0, p.ln); o.map = map; o.wv = P.getProperty('WBREV') || ''; return o;
  });
}

/* ---------- 照片 ---------- */
function phDir_() { const P = P_(), id = P.getProperty('PH_DIR'); if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f } catch (e) { } const f = DriveApp.createFolder('職安管理平台照片'); P.setProperty('PH_DIR', f.getId()); return f }
function phUp_(p) {
  need_(/^p[a-z0-9]{6,30}$/.test(p.id), '照片編號不對'); const ss = db_(), s = tab_(ss, PH_TAB, PH_H), has = () => rows_(s, 1).some(r => r[0] === p.id); if (has()) return {};
  const mk = (b, n) => { need_(typeof b === 'string' && b.length < 6e6 && /^\/9j\/[A-Za-z0-9+\/=]+$/.test(b), '照片格式不對'); return Utilities.newBlob(Utilities.base64Decode(b), 'image/jpeg', n) };
  const a = mk(p.f, p.id + '.jpg'), b = mk(p.s, p.id + '_小圖.jpg'), d = phDir_(), F = d.createFile(a), S = d.createFile(b);
  return lock_(25000, () => { if (has()) { F.setTrashed(true); S.setTrashed(true) } else append_(s, [[p.id, F.getId(), S.getId(), now_(), '']]); return {} });
}
function phGet_(p) {
  need_(Array.isArray(p.ids) && p.ids.length <= 12, '一次最多 12 張'); const m = {}, o = {}; rows_(tab_(db_(), PH_TAB, PH_H), 3).forEach(r => { m[r[0]] = r });
  p.ids.forEach(i => { const r = m[i]; if (r) try { o[i] = Utilities.base64Encode(DriveApp.getFileById(r[p.s ? 2 : 1]).getBlob().getBytes()) } catch (e) { } }); return { ph: o };
}
/* 紀錄裡已經拿掉的照片：移到雲端硬碟垃圾桶（30 天內還救得回來） */
function phTrash_(ss) { const s = tab_(ss, PH_TAB, PH_H), R = rows_(s, 5); let n = 0; for (let i = R.length - 1; i >= 0 && n < 10; i--)if (R[i][4] === '刪') { [1, 2].forEach(j => { try { DriveApp.getFileById(R[i][j]).setTrashed(true) } catch (e) { } }); s.deleteRow(i + 2); n++ } }

/* ---------- 同格式的「巡檢次數紀錄」每一列 B～AE ---------- */
const uOut_ = u => u === '每日巡檢' || u === '聯合巡檢' ? '豐譽-' + u : u, uIn_ = s => { s = String(s).trim().replace(/^豐譽-/, ''); return UNITS.indexOf(s) >= 0 ? s : '' };
/* 檢查人照原表的習慣，每個單位寫一行；沒有標單位的寫在最後一行 */
const WG = ['職安', '工程師', '監造', '專管', '勞檢', '環保局', '住都中心'], whoLn_ = i => { const g = i.wg || {}; return WG.concat('').map(u => i.who.filter(n => (g[n] || '') === u).join('、')).filter(Boolean).join('\n') };
function lineOf_(i, D) {
  const c = f => D.filter(f).length, z = n => n || '', pt = s => D.filter(d => d.site === s).reduce((n, d) => n + d.pts, 0), T = D.filter(d => d.txt !== REST);
  const say = d => d.old ? d.txt : (new RegExp('^' + d.site + '基').test(d.txt) ? '' : d.site + '基地') + (d.loc && d.txt.indexOf(d.loc) < 0 ? d.loc : '') + d.txt;
  /* 沒有缺失時，照原表的習慣把提醒事項寫在「缺失內容」 */
  const txt = !T.length ? i.note : T.length === 1 && T[0].old ? say(T[0]) : T.map((d, k) => (k + 1) + '.' + say(d)).join('\n');
  return [i.date, uOut_(i.unit), whoLn_(i), D.length, z(pt('B')), z(pt('C')), z(c(d => d.site === 'B')), z(c(d => d.site === 'C')), txt.slice(0, 40000), roc_(i.date)].concat(CATS.map(k => z(c(d => d.cat === k))));
}
/* 日期要用「那份試算表自己的時區」轉換，不然會差一天。有些試算表讀不到時區（null）：寫的時候直接寫「2026-12-25」讓試算表自己認，讀的時候用台灣時間 */
const put_ = (a, tz) => a.map((v, i) => v === '' ? '' : i === 0 ? tz ? Utilities.parseDate(v, tz, 'yyyy-MM-dd') : v : typeof v === 'number' || i === 9 ? v : txt_(v));
const get_ = (a, tz) => a.map((v, i) => v instanceof Date ? Utilities.formatDate(v, tz || TZ, i ? 'yyyy/M/d' : 'yyyy-MM-dd') : typeof v === 'number' ? v : String(v).replace(/\r/g, '').trim());
const eq_ = (a, b) => a.every((v, i) => { const w = b[i]; return String(v === 0 ? '' : v).trim() === String(w === 0 ? '' : w).trim() });
const byI_ = T => { const m = {}; T.def.L.forEach(x => { if (x.o) (m[x.o.iid] = m[x.o.iid] || []).push(x.o) }); return m };
function mirror_(ss, T) {
  const P = P_(), rev = P.getProperty('REV') || '0'; if (P.getProperty('MREV') === rev) return; const B = byI_(T), tz = ss.getSpreadsheetTimeZone();
  const s = tab_(ss, SRC_TAB, HEAD), L = T.insp.L.filter(x => x.o).map(x => x.o).map((o, i) => [o, i]).sort((a, b) => a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : a[1] - b[1]).map(x => x[0]);
  const R = L.map((o, k) => [k + 1].concat(put_(lineOf_(o, B[o.id] || []), tz))), n = Math.max(s.getLastRow() - 1, R.length); if (n + 1 > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), n + 200 - s.getMaxRows());
  if (n) { s.getRange(2, 1, n, HEAD.length).setNumberFormat('General').clearContent(); s.getRange(2, 2, n, 1).setNumberFormat('yyyy/m/d') } if (R.length) s.getRange(2, 1, R.length, HEAD.length).setValues(R);
  count_(ss, L); P.setProperty('MREV', rev);
}
/* 「次數記錄」：公式和原表一樣；月份自動增加，總累計會算到所有月份 */
function count_(ss, L) {
  const M = []; const y1 = +now_('yyyy'); let a = L.length ? L[0].date.slice(0, 7) : now_('yyyy-MM'); const b = [y1 + '-12', now_('yyyy-MM'), L.length ? L[L.length - 1].date.slice(0, 7) : ''].sort().pop();
  while (a <= b && M.length < 240) { M.push(a); const y = +a.slice(0, 4), m = +a.slice(5); a = m === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (m + 1)).slice(-2) }
  const key = M[0] + '~' + M[M.length - 1] + '~' + UNITS.length, P = P_(); let s = ss.getSheetByName(CNT_TAB); if (s && P.getProperty('CNT') === key) return; if (!s) s = ss.insertSheet(CNT_TAB);
  const W = 1 + (M.length + 1) * 2; if (s.getMaxColumns() < W) s.insertColumnsAfter(s.getMaxColumns(), W - s.getMaxColumns()); s.clear();
  const q = "'" + SRC_TAB + "'!", H1 = ['', '總累計', ''], H2 = ['單位', '巡檢次數', '缺失數量']; M.forEach(m => { H1.push((+m.slice(0, 4) - 1911) + '年' + (+m.slice(5)) + '月', ''); H2.push('巡檢次數', '缺失數量') });
  const R = [H1, H2]; UNITS.forEach((u, i) => { const r = i + 3, o = [uOut_(u), `=COUNTIFS(${q}$C:$C,$A${r})`, `=SUMIFS(${q}$E:$E,${q}$C:$C,$A${r})`]; M.forEach(m => { const k = `${q}$K:$K,"${roc_(m)}"`; o.push(`=COUNTIFS(${q}$C:$C,$A${r},${k})`, `=SUMIFS(${q}$E:$E,${q}$C:$C,$A${r},${k})`) }); R.push(o) });
  [['B', 'F'], ['C', 'G']].forEach(x => { const o = [x[0] + '基地扣點', '', `=SUM(${q}$${x[1]}:$${x[1]})`]; M.forEach(m => o.push('', `=SUMIFS(${q}$${x[1]}:$${x[1]},${q}$K:$K,"${roc_(m)}")`)); R.push(o) });
  s.getRange(1, 1, R.length, W).setValues(R); s.getRange(1, 1, 2, W).setFontWeight('bold'); s.setFrozenRows(2); s.setFrozenColumns(1); P.setProperty('CNT', key);
}

/* ---------- 寫回原本的試算表 ---------- */
const WBS = { wait: '等待寫回', ok: '已寫回', fail: '沒有寫回', skip: '不寫回' };
const wbBump_ = () => { const P = P_(); P.setProperty('WBREV', String(+(P.getProperty('WBREV') || 0) + 1)) };
/* 有動到的巡檢先記成「等待寫回」；匯入的舊資料不寫 */
function wbMark_(ss, T, ids) {
  const s = tab_(ss, WB_TAB, WB_H), m = {}; rows_(s, 6).forEach((r, i) => { m[r[0]] = [r, i + 2] }); const N = [];
  ids.forEach(id => { if (!T.insp.m[id]) return; const o = T.insp.m[id] && T.insp.m[id].o; if (o && o.old || /* 還沒寫過就刪掉 */ !o && !m[id]) return; const x = m[id]; if (!x) N.push([id, 'wait', '', '', '', now_()]); else if (x[0][1] !== 'skip') s.getRange(x[1], 2, 1, 5).setNumberFormat('@').setValues([['wait', x[0][2], x[0][3], '', now_()]]) });
  append_(s, N); if (ids.length) wbBump_();
}
function wbSum_(ss, T) {
  if (P_().getProperty('WB') !== '1') return null; const o = { wait: 0, fail: [], ok: {}, last: '' };
  rows_(tab_(ss, WB_TAB, WB_H), 6).forEach(r => { if (r[1] === 'wait') o.wait++; if (r[1] === 'ok') { if (r[2] !== '') o.ok[r[0]] = +r[2]; if (r[5] > o.last) o.last = r[5] } if (r[1] === 'fail') { const i = T.insp.m[r[0]] && T.insp.m[r[0]].o; o.fail.push({ id: r[0], t: i ? i.date + ' ' + i.unit : '已刪除的巡檢', m: r[4] }) } }); return o;
}
function wbOpen_() {
  const id = P_().getProperty('SRC_ID'); need_(id, '還沒有連結原本的試算表'); let ss; try { ss = SpreadsheetApp.openById(id) } catch (e) { throw err_('打不開原本的試算表，請確認這個帳號有編輯權限') }
  const s = ss.getSheetByName(SRC_TAB); need_(s, '原本的試算表找不到「' + SRC_TAB + '」分頁'); headChk_(s); return { ss, s, tz: ss.getSpreadsheetTimeZone() };
}
/* 原表改過名字的標題，兩種都認得 */
const HEAD_ALT = { '缺失數量': '合計缺失數量' };
function headChk_(s) { const h = s.getMaxColumns() >= HEAD.length ? s.getRange(1, 1, 1, HEAD.length).getDisplayValues()[0] : [], bad = HEAD.filter((x, i) => { const t = String(h[i] || '').replace(/\s/g, ''); return t !== x && t !== HEAD_ALT[x] }); need_(!bad.length, '原本試算表的欄位名稱和設定不同（' + bad.slice(0, 3).join('、') + '），為了安全先不寫入') }
/* 一次處理幾筆；每一筆失敗都不影響其他筆，也不影響新試算表裡的資料 */
function wbRun_(ss, T, max) {
  if (P_().getProperty('WB') !== '1') return; const s = tab_(ss, WB_TAB, WB_H), Q = rows_(s, 6).map((r, i) => [r, i + 2]).filter(x => x[0][1] === 'wait').slice(0, max); if (!Q.length) return;
  const B = byI_(T); let O = null, bad = ''; try { O = wbOpen_() } catch (e) { bad = e.message }
  Q.forEach(([r, n]) => {
    let out; try { if (bad) throw err_(bad); const i = T.insp.m[r[0]] && T.insp.m[r[0]].o; out = wbOne_(O, r[0], i ? lineOf_(i, B[r[0]] || []) : null, r[3] ? JSON.parse(r[3]) : null) } catch (e) { out = ['fail', r[2], r[3], e.message || String(e)] }
    s.getRange(n, 2, 1, 5).setNumberFormat('@').setValues([[out[0], String(out[1]), out[2], out[3], now_()]]); SpreadsheetApp.flush();
  }); wbBump_();
}
function wbOne_(O, id, want, last) {
  const s = O.s, w = HEAD.length - 1, val = r => get_(s.getRange(r, 2, 1, w).getValues()[0], O.tz), mt = s.createDeveloperMetadataFinder().withKey(META).withValue(id).find(), at = () => { const l = mt.length && mt[0].getLocation().getRow(); return l ? l.getRow() : 0 };
  const empty = a => a.every(v => v === ''), unmark = () => mt.forEach(m => m.remove()), write = r => {
    const g = s.getRange(r, 2, 1, w); s.getRange(r, 2).setNumberFormat('yyyy/m/d'); g.setValues([put_(want, O.tz)]); SpreadsheetApp.flush(); need_(eq_(want, val(r)), '寫入後核對不一致，請看原表第 ' + r + ' 列'); return ['ok', r, JSON.stringify(want), ''];
  };
  if (last) {
    /* 先確認那一列還是網頁自己寫的內容；被人改過或排序過，就用內容找，找不到就不動 */
    let r = at(); if (!r || !eq_(last, val(r))) { if (r && want && eq_(want, val(r))) return ['ok', r, JSON.stringify(want), '']; if (r && !want && empty(val(r))) { unmark(); return ['ok', '', '', '已刪除'] }
      const L = s.getLastRow(), A = L > 1 ? s.getRange(2, 2, L - 1, w).getValues() : [], hit = []; A.forEach((a, i) => { if (eq_(last, get_(a, O.tz))) hit.push(i + 2) });
      need_(hit.length === 1, '原表那一列已經被人改過或移動過，網頁沒有動它，請人工確認'); r = hit[0]; unmark(); s.getRange(r + ':' + r).addDeveloperMetadata(META, id) }
    if (want) return eq_(want, last) ? ['ok', r, JSON.stringify(last), ''] : write(r);
    s.getRange(r, 2, 1, w).clearContent(); s.createDeveloperMetadataFinder().withKey(META).withValue(id).find().forEach(m => m.remove()); return ['ok', '', '', '已刪除'];
  }
  if (!want) return ['ok', '', '', '已刪除'];
  /* 上次寫到一半：記號還在就接著處理，不會多寫一列 */
  const h = at(); if (h) { const v = val(h); if (eq_(want, v)) return ['ok', h, JSON.stringify(want), '']; if (empty(v)) return write(h); throw err_('原表第 ' + h + ' 列已經有別的內容，請人工確認') }
  const L = s.getLastRow(), A = L > 1 ? s.getRange(2, 1, L - 1, HEAD.length).getValues() : []; let r = 1, no = 0; A.forEach((a, i) => { if (a.slice(1).some(v => v !== '')) r = i + 2; if (+a[0] > no) no = +a[0] }); r++;
  if (r > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 20); const a0 = s.getRange(r, 1);
  s.getRange(r + ':' + r).addDeveloperMetadata(META, id); if (a0.getValue() === '') a0.setValue(no + 1); return write(r);
}
/* 試算表的連結：輸入職安密碼才給；有指定巡檢時，找出它現在在原表第幾列（原表排序過也找得到） */
function wbLink_(p) {
  if (!/^2\./.test(p.ka || '')) throw err_('要先輸入職安密碼', 'safe'); role_(p.ka); const P = P_(), U = id => 'https://docs.google.com/spreadsheets/d/' + id + '/edit', sid = P.getProperty('SRC_ID'), did = P.getProperty('DUTY_ID'), o = { src: '', duty: did ? U(did) : '', row: 0 };
  if (!sid) return o; o.src = U(sid); let s = null; try { s = SpreadsheetApp.openById(sid).getSheetByName(SRC_TAB) } catch (e) { } if (!s) return o; o.src += '#gid=' + s.getSheetId();
  if (p.id) { const m = s.createDeveloperMetadataFinder().withKey(META).withValue(str_(p.id, 20)).find(), l = m.length && m[0].getLocation().getRow(); if (l) { o.row = l.getRow(); o.src += '&range=A' + o.row + ':K' + o.row } } return o;
}
function wbSet_(p) {
  const all = p.id === '*'; if (p.skip) { if (!/^2\./.test(p.ka || '')) throw err_('要先輸入職安密碼', 'safe'); role_(p.ka) }
  return lock_(25000, () => { const ss = db_(), s = tab_(ss, WB_TAB, WB_H); rows_(s, 6).forEach((r, i) => { if (r[1] === 'fail' && (all || r[0] === p.id)) s.getRange(i + 2, 2).setValue(p.skip ? 'skip' : 'wait') }); wbBump_(); if (p.skip) append_(tab_(ss, LOG_TAB, LOG_H), [[now_(), str_(p.who, 20), str_(p.id, 20), '原表改用人工處理', '']]); return {} });
}

/* ---------- 值星試算表（只讀） ---------- */
function duty_(ss, T, force) {
  const P = P_(), id = P.getProperty('DUTY_ID'), C = CacheService.getScriptCache(); if (!id || !force && C.get('duty')) return; C.put('duty', '1', 1800);
  const cur = T.kv.m.dutyS, old = cur && cur.o ? cur.o.v : { d: {}, g: {} }; let v;
  try { v = dutyRead_(SpreadsheetApp.openById(id)) } catch (e) { P.setProperty('DUTY_ERR', '值星試算表讀不到：' + e.message); return } if (!Object.keys(v.d).length) { P.setProperty('DUTY_ERR', '值星試算表看不懂排法，先保留上次的名單'); return } P.deleteProperty('DUTY_ERR');
  if (same_(v, old)) return; const add = Object.keys(v.g).filter(n => !(n in old.g)), pp = T.kv.m.ppl, L = pp && pp.o ? pp.o.v : [], N = L.concat(add.filter(n => L.indexOf(n) < 0)), rev = +(P.getProperty('REV') || 0) + 1;
  const set = (k, val) => { const a = recRow_('kv', k, rev, { v: val }), x = T.kv.m[k]; if (x) { T.kv.s.getRange(x.n, 1, 1, 3).setValues([a]); x.rev = rev; x.o = { v: val } } else { append_(T.kv.s, [a]); const y = { id: k, rev, o: { v: val }, n: T.kv.s.getLastRow() }; T.kv.L.push(y); T.kv.m[k] = y } };
  set('dutyS', v); if (N.length !== L.length) set('ppl', N); SpreadsheetApp.flush(); P.setProperty('REV', String(rev));
}
/* 讀法：七個連在一起的「月/日」是一週；底下有底色、而且沒寫休假的格子就是值星；「代班」那列寫的是代班的人 */
function dutyRead_(ss) {
  const d = {}, g = {}, y0 = +now_('yyyy') - 1911; ss.getSheets().forEach(s => {
    const m = /^(\d{3})\s*年度$/.exec(s.getName().trim()); if (!m || Math.abs(+m[1] - y0) > 1) return; const R = s.getDataRange(), V = R.getDisplayValues(), K = R.getBackgrounds(); let mon = 0, yr = +m[1];
    V.forEach((row, y) => {
      const t = /(\d{3})年(\d{1,2})月/.exec(row[0]); if (t) { yr = +t[1]; mon = +t[2] } for (let c = 1; c + 6 < row.length; c++) {
        const D = row.slice(c, c + 7); if (!D.every(x => /^\d{1,2}\/\d{1,2}$/.test(x.trim()))) continue; const day = D.map(x => { const a = x.trim().split('/').map(Number); let Y = yr + 1911; if (mon === 1 && a[0] === 12) Y--; if (mon === 12 && a[0] === 1) Y++; return Y + '-' + ('0' + a[0]).slice(-2) + '-' + ('0' + a[1]).slice(-2) }), W = day.map(() => []);
        for (let q = y + 2; q < V.length; q++) {
          const n = V[q][c - 1].trim(); if (!n || /圖例|年\d/.test(n)) break; const e = /([BC])$/.exec(n), nm = n.replace(/[A-Za-z]+$/, '').trim(); if (n !== '代班' && e) g[nm] = e[1];
          for (let k = 0; k < 7; k++) { const x = V[q][c + k].trim(), on = K[q][c + k] !== '#ffffff'; if (n === '代班' ? on && x : on && (!x || x === '值星')) W[k].push(n === '代班' ? x : nm) }
        }
        day.forEach((z, k) => { if (isDate_(z) && W[k].length) d[z] = W[k].filter((x, i, a) => a.indexOf(x) === i) }); c += 6;
      }
    });
  }); return { d, g };
}

/* ---------- 每 7 天自動備份：整份複製到「職安管理平台備份」資料夾，只新增副本，不改原檔、不刪舊備份 ---------- */
const BK_DAYS = 7, BK_KEYS = ['SRC_ID', 'DB_ID'];
/* 到期的才備份；失敗的隔 1 小時再試，不會一直重複 */
function bkDue_() { const P = P_(), t = Date.now(); if (t - +(P.getProperty('BK_TRY') || 0) < 36e5) return []; return BK_KEYS.filter(k => P.getProperty(k) && t - +(P.getProperty('BK_' + k) || 0) >= BK_DAYS * 864e5) }
function bkDir_() { const P = P_(), id = P.getProperty('BK_DIR'); if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f } catch (e) { } const f = DriveApp.createFolder('職安管理平台備份'); P.setProperty('BK_DIR', f.getId()); return f }
function bk_() {
  const P = P_(), L = lock_(5000, () => { const a = bkDue_(); if (a.length) P.setProperty('BK_TRY', String(Date.now())); return a }); if (!L.length) return { n: 0 };
  const ok = [], bad = []; L.forEach(k => { const n0 = k === 'SRC_ID' ? '原本的試算表' : '新的試算表'; try { const f = DriveApp.getFileById(P.getProperty(k)), n = now_('yyyy-MM-dd') + ' ' + f.getName(); f.makeCopy(n, bkDir_()); P.setProperty('BK_' + k, String(Date.now())); ok.push(n) } catch (e) { bad.push(n0 + '：' + (e.message || e)) } });
  if (bad.length) P.setProperty('BK_ERR', '每週備份沒有完成（' + bad.join('；') + '）'); else P.deleteProperty('BK_ERR');
  lock_(25000, () => append_(tab_(db_(), LOG_TAB, LOG_H), [[now_(), '系統', '', bad.length ? '自動備份沒有完成' : '自動備份', ok.concat(bad).join('；')]])); return { n: ok.length };
}
/* v1.1 更新後自動開啟一次「寫回原表」；先核對原表欄位，不對就不開。之後用選單 ⑧ 關掉，不會再自動打開 */
function wbAuto_(ss) {
  const P = P_(); if (P.getProperty('WB_AUTO') || !P.getProperty('SRC_ID')) return; if (P.getProperty('WB') !== '1') { wbOpen_(); P.setProperty('WB', '1'); wbBump_(); append_(tab_(ss, LOG_TAB, LOG_H), [[now_(), '系統', '', '開啟寫回原表', '網頁新增的巡檢會自動寫到原本的試算表']]) } P.setProperty('WB_AUTO', '1');
}

/* 背景工作：打開網頁和存檔後，由網頁叫它做（寫回原表、更新同格式分頁、讀值星、清掉不要的照片） */
function bg_(p) {
  const L = LockService.getScriptLock(); if (!L.tryLock(500)) return { busy: 1 };
  try { const ss = db_(), T = load_(ss), E = []; [() => duty_(ss, T, p.duty), () => wbAuto_(ss), () => wbRun_(ss, T, 5), () => mirror_(ss, T), () => phTrash_(ss)].forEach(f => { try { f() } catch (e) { E.push(e.message) } }); SpreadsheetApp.flush(); const o = delta_(ss, T, +p.rev || 0, p.ln); o.wv = P_().getProperty('WBREV') || ''; o.bk = o.wb && o.wb.wait ? 0 : bkDue_().length; o.msg = [P_().getProperty('DUTY_ERR'), P_().getProperty('BK_ERR')].concat(E).filter(Boolean).join('；'); return o } finally { L.releaseLock() }
}

/* ---------- 網頁入口 ---------- */
function api(s) {
  try {
    const p = JSON.parse(s), F = { pull: pull_, commit: commit_, phUp: phUp_, phGet: phGet_, bg: bg_, bk: bk_, wbSet: wbSet_, wbLink: wbLink_ };
    const o = p.a === 'login' ? login_(p) : (need_(Object.prototype.hasOwnProperty.call(F, p.a), '不認得的動作'), role_(p.k), F[p.a](p)); return JSON.stringify(Object.assign({ ok: 1 }, o));
  } catch (e) { return JSON.stringify({ ok: 0, err: e.message || String(e), code: e.code || '' }) }
}
function doGet() { return HtmlService.createHtmlOutputFromFile('網頁').setTitle('職安管理平台').addMetaTag('viewport', 'width=device-width,initial-scale=1,viewport-fit=cover') }

/* ---------- 試算表選單（只有打得開這份試算表的人看得到） ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('職安平台').addItem('① 建立資料表', 'mSetup').addItem('② 設定填寫密碼', 'mPw1').addItem('③ 設定職安密碼', 'mPw2').addItem('④ 連結原本的試算表', 'mSrc').addItem('⑤ 連結值星試算表', 'mDuty').addSeparator()
    .addItem('⑥ 匯入舊資料：先核對', 'mCheck').addItem('⑦ 匯入舊資料：正式匯入', 'mImport').addSeparator().addItem('⑧ 寫回原表：開啟或關閉', 'mWb').addItem('⑨ 檢查目前設定', 'mInfo').addToUi();
}
const say_ = m => { const u = SpreadsheetApp.getUi(); u.alert('職安平台', m, u.ButtonSet.OK) };
const yes_ = m => { const u = SpreadsheetApp.getUi(); return u.alert('職安平台', m, u.ButtonSet.YES_NO) === u.Button.YES };
const askT_ = m => { const u = SpreadsheetApp.getUi(), r = u.prompt('職安平台', m, u.ButtonSet.OK_CANCEL); return r.getSelectedButton() === u.Button.OK ? r.getResponseText().trim() : '' };
/* 先確認是從試算表選單按的；從網頁呼叫會在這裡停住 */
const try_ = f => { SpreadsheetApp.getUi(); try { f() } catch (e) { say_('沒有完成：' + (e.message || e)) } };
function setup_(ss) {
  const P = P_(), old = P.getProperty('DB_ID'); need_(!old || old === ss.getId(), '這個程式已經連到另一份試算表'); P.setProperty('DB_ID', ss.getId()); if (!P.getProperty('KEY')) P.setProperty('KEY', Utilities.getUuid() + Utilities.getUuid());
  if (ss.getSpreadsheetTimeZone() !== TZ) ss.setSpreadsheetTimeZone(TZ); load_(ss); [[PH_TAB, PH_H], [LOG_TAB, LOG_H], [WB_TAB, WB_H], [SRC_TAB, HEAD]].forEach(x => tab_(ss, x[0], x[1]));
  Object.keys(TABS_).map(k => TABS_[k]).concat(PH_TAB, WB_TAB).forEach(n => { const s = ss.getSheetByName(n); if (!s.getProtections(SpreadsheetApp.ProtectionType.SHEET).length) s.protect().setDescription('網頁使用的資料，請勿手動修改').setWarningOnly(true); s.hideSheet() });
}
function mSetup() { try_(() => { setup_(SpreadsheetApp.getActiveSpreadsheet()); say_('資料表建立好了。接著請設定 ② 填寫密碼 和 ③ 職安密碼。') }) }
function mPw_(n, t) { try_(() => { need_(P_().getProperty('KEY'), '請先按「① 建立資料表」'); const a = askT_('請輸入新的' + t + '（至少 6 個字）：\n換密碼後，大家要重新輸入一次。'); if (!a) return; need_(a.length >= 6, '密碼至少要 6 個字'); need_(!isPw_(3 - n, a), '兩組密碼不能一樣'); setPw_(n, a); CacheService.getScriptCache().remove('pwfail'); say_(t + '設定好了。') }) }
function mPw1() { mPw_(1, '填寫密碼') }
function mPw2() { mPw_(2, '職安密碼') }
const idOf_ = u => { const m = /\/d\/([A-Za-z0-9_-]{20,})/.exec(u) || /^([A-Za-z0-9_-]{20,})$/.exec(u); need_(m, '這不是 Google 試算表的連結'); return m[1] };
function mSrc() { try_(() => { const u = askT_('請貼上「原本的試算表」連結：\n（這個步驟只會讀取，不會寫入）'); if (!u) return; const P = P_(), id = idOf_(u), was = P.getProperty('SRC_ID'); need_(id !== P.getProperty('DB_ID'), '這是新的試算表，請貼原本那一份'); need_(!was || was === id || P.getProperty('WB') !== '1', '寫回原表開啟中，請先關閉再換連結'); P.setProperty('SRC_ID', id); try { wbOpen_() } catch (e) { was ? P.setProperty('SRC_ID', was) : P.deleteProperty('SRC_ID'); throw e } say_('連結成功，欄位也都對得上。') }) }
function mDuty() { try_(() => { const u = askT_('請貼上「值星試算表」連結：（只讀取，不會寫入）'); if (!u) return; const id = idOf_(u), v = dutyRead_(SpreadsheetApp.openById(id)), n = Object.keys(v.d).length; need_(n, '讀不到值星，請確認分頁名稱像「115年度」'); P_().setProperty('DUTY_ID', id); lock_(25000, () => { const ss = db_(); duty_(ss, load_(ss), 1) }); const t = now_('yyyy-MM-dd'); say_('連結成功，讀到 ' + n + ' 天的值星。\n今天：' + ((v.d[t] || []).join('、') || '沒有排')) }) }
function mWb() {
  try_(() => {
    const P = P_(); if (P.getProperty('WB') === '1') { if (yes_('寫回原表目前是「開啟」。要關閉嗎？')) { P.setProperty('WB', '0'); wbBump_(); say_('已關閉。之後新增的巡檢只會存在新的試算表。') } return }
    wbOpen_(); const ss = db_(), s = tab_(ss, WB_TAB, WB_H), n = rows_(s, 2).filter(r => r[1] === 'wait' || r[1] === 'fail').length;
    if (!yes_('要開啟「寫回原表」嗎？\n開啟後，網頁新增的巡檢會自動寫到原本試算表的最後面。')) return;
    if (n && !yes_('有 ' + n + ' 次巡檢還沒寫回。\n按「是」：一起寫到原表。\n按「否」：這幾次不寫（例如試用時填的），之後新增的才寫。')) lock_(25000, () => rows_(s, 2).forEach((r, i) => { if (r[1] === 'wait' || r[1] === 'fail') s.getRange(i + 2, 2).setValue('skip') })); else lock_(25000, () => rows_(s, 2).forEach((r, i) => { if (r[1] === 'fail') s.getRange(i + 2, 2).setValue('wait') }));
    P.setProperty('WB', '1'); wbBump_(); say_('已開啟寫回原表。')
  })
}
function mInfo() { try_(() => { const P = P_(), h = k => P.getProperty(k) ? '✅ 已設定' : '❌ 還沒設定', ss = P.getProperty('DB_ID') ? db_() : null, T = ss && load_(ss); say_(['資料表：' + h('DB_ID'), '填寫密碼：' + h('PW1'), '職安密碼：' + h('PW2'), '原本的試算表：' + h('SRC_ID'), '值星試算表：' + h('DUTY_ID') + (P.getProperty('DUTY_ERR') ? '（' + P.getProperty('DUTY_ERR') + '）' : ''), '舊資料匯入：' + (P.getProperty('IMP') ? '✅ ' + P.getProperty('IMP') : '還沒匯入'), '寫回原表：' + (P.getProperty('WB') === '1' ? '開啟' : '關閉'), '上次自動備份：' + (BK_KEYS.map(k => +P.getProperty('BK_' + k)).some(x => x) ? Utilities.formatDate(new Date(Math.max(...BK_KEYS.map(k => +P.getProperty('BK_' + k)))), TZ, 'yyyy-MM-dd HH:mm') : '還沒有') + (P.getProperty('BK_ERR') ? '（' + P.getProperty('BK_ERR') + '）' : '')].concat(T ? ['巡檢 ' + T.insp.L.filter(x => x.o).length + ' 次、缺失 ' + T.def.L.filter(x => x.o).length + ' 項'] : []).join('\n')) }) }

/* ---------- 匯入舊資料（只讀原表） ---------- */
/* 把「1.… 2.…」「(1)…」拆成一項一項 */
function split_(t) { return String(t).split(/(?:^|\n|(?<=[^\d\-~(（]))\s*(?:[(（]\s*\d{1,2}\s*[)）]|\d{1,2}[.、．)）](?!\d))\s*/).map(x => x.trim()).filter(Boolean) }
const GUESS_ = [[/漏電|電盤|延長線|電線|電纜|插座|接地|絕緣|感電|電焊|配電/, '感電'], [/護欄|開口|墜落|安全帶|上下設備|爬梯|施工架|高處|母索|樓梯/, '墜落、滾落'], [/滅火|火災|動火|易燃/, '火災'], [/氣瓶|鋼瓶|乙炔|氧氣瓶/, '爆炸'], [/保護套|護套|尖銳|鐵釘|割/, '刺割擦傷'], [/吊掛|吊車|吊鉤|吊具|安全帽|飛落|警示圈圍/, '物體飛落'], [/揚塵|裸露|裸土|積水|覆蓋|洗車|污水|廢水|噪音|蚊|環保/, '環保'], [/垃圾|堆置|雜物|整理|整潔/, '5S'], [/油桶|化學品|洩漏/, '化學品洩漏'], [/倒塌|崩塌|擋土/, '物體倒塌崩塌'], [/絆|跌倒|濕滑|坑洞/, '跌倒']];
function parse_(R, tz, skipKey) {
  const I = [], D = [], bad = [], sum = { row: 0, def: 0, by: {} }, tid = n => n;
  R.forEach((raw, k) => {
    const r = [raw[0]].concat(get_(raw.slice(1), tz)), ln = k + 2, note = (p, h) => bad.push([ln, r[0], r[1], r[2], p, h]); if (r.slice(1, 10).every(v => v === '')) return;
    const u = uIn_(r[2]), n = Math.max(0, Math.round(+r[4] || 0)); if (skipKey && skipKey[r.slice(1).join('|')]) return note('這一列是網頁寫進去的', '不重複匯入');
    sum.row++; sum.def += n; const b = sum.by[r[2]] = sum.by[r[2]] || [0, 0, 0, 0]; b[0]++; b[1] += n;
    if (!isDate_(r[1])) return note('沒有日期', '不匯入，請在原表補日期'); if (!u) return note('單位「' + (r[2] || '空白') + '」不是巡檢', '不匯入');
    b[2]++; b[3] += n; const who = String(r[3]).split(/[、，,;；\s]+/).map(x => x.slice(0, 20)).filter(Boolean), i = { date: r[1], unit: u, who: who.length ? who : ['（原表沒寫）'], note: '', by: '匯入舊資料', old: String(r[0] === '' ? '第 ' + ln + ' 列' : r[0]) }, L = [];
    if (r[10] !== roc_(r[1])) note('歸屬月份寫「' + (r[10] || '空白') + '」，日期是 ' + roc_(r[1]), '照日期歸月份');
    const P = split_(r[9]); let X = []; if (n) { if (!r[9]) { note('有 ' + n + ' 項缺失，但沒寫內容', '內容寫「原表沒寫內容」'); X = Array(n).fill('原表沒寫內容') } else if (P.length === n) X = P; else { X = [r[9]].concat(Array(n - 1).fill(REST)); if (n > 1) note('缺失 ' + n + ' 項，但內容分成 ' + P.length + ' 段', '整段原文放在第 1 項，數量照原表') } } else if (r[9] && !/^無(缺失)?[。.]?$/.test(r[9])) { i.note = r[9]; note('沒有缺失數量，但有寫內容', '內容放到備註') }
    /* 基地：先看文字，再看 B/C 缺失數，最後看扣點 */
    const tx = x => { const m = [...x.matchAll(/([BC])\s*(?:基|區|工區|工地)/gi)].map(a => a[1].toUpperCase()).filter((v, j, a) => a.indexOf(v) === j); return m.length === 1 ? m[0] : '' }, S = X.map(tx); let h = [(+r[7] || 0) - S.filter(x => x === 'B').length, (+r[8] || 0) - S.filter(x => x === 'C').length]; const all = tx(r[9]), only = +r[5] && !+r[6] ? 'B' : +r[6] && !+r[5] ? 'C' : '';
    S.forEach((s, j) => { if (!s) S[j] = h[0] > 0 ? (h[0]--, 'B') : h[1] > 0 ? (h[1]--, 'C') : all || only || NOSITE });
    /* 危害類別：有關鍵字先對，其餘照原表的數量依序分配 */
    const M = []; CATS.forEach((c, j) => { for (let q = 0; q < (+r[11 + j] || 0); q++) M.push(c) }); const mc = M.length, G = X.map(x => { const g = GUESS_.filter(a => a[0].test(x) && M.indexOf(a[1]) >= 0)[0]; if (!g) return ''; M.splice(M.indexOf(g[1]), 1); return g[1] }); G.forEach((c, j) => { if (!c) G[j] = M.shift() || NOCAT });
    if (n && !mc) note('沒有勾危害類別', '放「' + NOCAT + '」'); else if (n !== mc) note('缺失 ' + n + ' 項，危害類別共 ' + mc, mc > n ? '多的不匯入：' + M.join('、') : '少的放「' + NOCAT + '」');
    X.forEach((x, j) => L.push({ date: r[1], site: S[j], loc: '', txt: x, vd: '尚未確認', cat: G[j], risk: 'M', due: r[1], pts: 0, st: 'done', pb: [], pm: [], pmt: '', pmd: '', pa: [], fix: null, ok: { date: r[1], who: '匯入' }, old: 1 }));
    [['B', +r[5] || 0], ['C', +r[6] || 0]].forEach(([s, p]) => { if (!p) return; let d = L.filter(x => x.site === s)[0] || L.filter(x => x.site === NOSITE)[0]; if (d) { d.site = s; d.pts = p } else { note(s + '基地扣 ' + p + ' 點，但沒有 ' + s + '基地的缺失', '扣點寫在備註'); i.note += (i.note ? '\n' : '') + s + '基地扣點 ' + p } });
    I.push([i, L]);
  }); return { I, bad, sum };
}
function impRead_() { const O = wbOpen_(), L = O.s.getLastRow(), R = L > 1 ? O.s.getRange(2, 1, L - 1, HEAD.length).getValues() : [], key = {}; rows_(tab_(db_(), WB_TAB, WB_H), 4).forEach(r => { if (r[3]) key[JSON.parse(r[3]).join('|')] = 1 }); const X = parse_(R, O.tz || TZ, key); X.O = O; X.sig = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(X.I), Utilities.Charset.UTF_8)); return X }
const impN_ = X => X.I.reduce((n, x) => n + x[1].length, 0);
function mCheck() {
  try_(() => {
    need_(!P_().getProperty('IMP'), '已經匯入過了，不能再匯入一次'); const ss = db_(), X = impRead_(); let s = ss.getSheetByName(CHK_TAB); if (!s) s = ss.insertSheet(CHK_TAB); s.clear();
    const R = [['匯入核對表（還沒有匯入）', '', '', '', '', ''], ['單位', '原表次數', '原表缺失', '要匯入次數', '要匯入缺失', '']]; Object.keys(X.sum.by).forEach(u => { const b = X.sum.by[u]; R.push([u || '（空白）', b[0], b[1], b[2], b[3], b[0] === b[2] && b[1] === b[3] ? '相同' : '不同，看下面清單']) });
    R.push(['合計', X.sum.row, X.sum.def, X.I.length, impN_(X), ''], ['', '', '', '', '', ''], ['原表第幾列', '項次', '日期', '單位', '要注意的地方', '處理方式']); const a = R.length; X.bad.forEach(b => R.push(b.map(v => typeof v === 'string' ? txt_(v) : v))); s.getRange(1, 1, R.length, 6).setValues(R); s.getRange(1, 1, 2, 6).setFontWeight('bold'); s.getRange(a, 1, 1, 6).setFontWeight('bold'); s.setColumnWidth(5, 320); s.setColumnWidth(6, 260); s.activate(); P_().setProperty('IMP_SIG', X.sig);
    say_('核對表做好了，還沒有匯入。\n要匯入：巡檢 ' + X.I.length + ' 次、缺失 ' + impN_(X) + ' 項。\n要注意的有 ' + X.bad.length + ' 件，請看「' + CHK_TAB + '」分頁。\n沒問題再按「⑦ 正式匯入」。')
  })
}
function mImport() {
  try_(() => {
    const P = P_(); need_(!P.getProperty('IMP'), '已經匯入過了，不能再匯入一次'); need_(P.getProperty('IMP_SIG'), '請先按「⑥ 先核對」'); const X = impRead_(); need_(X.sig === P.getProperty('IMP_SIG'), '核對之後原表有變動，請再按一次「⑥ 先核對」');
    if (!yes_('要匯入巡檢 ' + X.I.length + ' 次、缺失 ' + impN_(X) + ' 項嗎？\n舊缺失會全部當成「已結案」。只能匯入一次。')) return; import_(X); say_('匯入完成：巡檢 ' + X.I.length + ' 次、缺失 ' + impN_(X) + ' 項。')
  })
}
function import_(X) {
  lock_(25000, () => {
    need_(!P_().getProperty('IMP'), '已經匯入過了'); const ss = db_(), P = P_(), T = load_(ss), rev = +(P.getProperty('REV') || 0) + 1; let seq = +(P.getProperty('SEQ') || 0);
    /* 上次匯到一半斷掉：先清掉那一半（連在一起的整段），再重新匯入 */
    ['insp', 'def'].forEach(t => { const H = T[t].L.filter(x => x.o && x.o.old); if (H.length) { const a = H[0].n, b = H[H.length - 1].n; need_(b - a + 1 === H.length, '上次匯入沒有完成，請找製作的人處理'); T[t].s.deleteRows(a, H.length) } }); const A = [], B = [];
    X.I.forEach(([i, L]) => { const id = 'I' + (++seq), o = Object.assign({ id }, i, { at: now_() }); A.push(recRow_('insp', id, rev, o)); L.forEach(d => { const k = 'D' + (++seq); B.push(recRow_('def', k, rev, Object.assign({ id: k, iid: id }, d))) }) });
    P.setProperty('SEQ', String(seq)); append_(T.insp.s, A); append_(T.def.s, B);
    const E = X.O.ss.getSheetByName(EDU_TAB); let en = 0; if (E && !ss.getSheetByName(EDU_TAB)) { const V = E.getDataRange().getDisplayValues().map(r => r.slice(0, 9)).filter((r, i) => !i || r.slice(1).some(Boolean)); if (V.length && V[0].length) { const s = ss.insertSheet(EDU_TAB); s.getRange(1, 1, V.length, V[0].length).setNumberFormat('@').setValues(V); s.getRange(1, 1, 1, V[0].length).setFontWeight('bold'); s.setFrozenRows(1); en = V.length - 1 } }
    append_(tab_(ss, LOG_TAB, LOG_H), [[now_(), '試算表選單', '', '匯入舊資料', '巡檢 ' + A.length + ' 次、缺失 ' + B.length + ' 項、教育訓練 ' + en + ' 筆']]); SpreadsheetApp.flush(); P.setProperty('IMP', now_()); P.setProperty('REV', String(rev)); mirror_(ss, load_(ss));
  })
}
