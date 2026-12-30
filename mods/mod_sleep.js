/* 健康模組：睡眠（sleep）。2026-11-02 定樣（第三版，配色規範 v1.2）。
 * 由開島模組的 loader 載入（mods/mod_sleep.js），index.html 不增加任何位元組。
 * 只用 index.html 既有的 S、D、render、queueSave、toast、esc、ownMode；樣式自己注入（.slp- 前綴），顏色只寫色票變數。
 * 沒有獎勵、不算連續、不進首頁おつとめ板、不加紅點。資料只有本人看得到（See 類別 never）。
 * 簡化版（window.SLEEP_SIMPLE 為真，她的島，SLEEP_SIMPLE_v1）：只記上床、起床，品質選填（文字選項）；沒有分數、警訊、綜合、色帶、連續天數；
 * 預設只列最近 7 天的睡眠時數；「看更多」開關（她自己打開，存在 sleepCfg.more）才出現每週平均（滿 4 天）和四週折線，顏色只用梅紫。 */
(function (root) {
  'use strict';
  const TAGS = ['過敏', '宵夜', '午睡', '生病', '考試'];
  const BANDS = { teen: [8, 10], adult: [7, 24] };
  const DEF_CFG = {
    band: 'adult', base: 35, show: ['hrs', 'sum', 'net', 'warn'],
    items: { bed: { on: true, red: '00:00' }, hrs: { on: true, red: 6, green: 7 }, avg: { on: true, red: 6.5 }, q: { on: false, red: 2 } }
  };

  // ---------- 純計算（測試用 module.exports 也拿得到） ----------
  const pad = n => String(n).padStart(2, '0');
  const toMin = s => { const p = String(s).split(':').map(Number); return p[0] * 60 + p[1]; };
  /** 睡了幾小時：起床早於上床就加一天（工程顧問 11/2） */
  function hours(bed, wake) { let d = toMin(wake) - toMin(bed); if (d <= 0) d += 1440; return Math.round(d / 60 * 100) / 100; }
  /** 上床時間是否「晚於」門檻：以中午為一天的分界，晚上 23:40 不算晚於 00:00，凌晨 00:30 算 */
  function bedLate(bed, red) { const sh = m => (m + 720) % 1440; return sh(toMin(bed)) > sh(toMin(red)); }
  function dateAdd(ds, n) { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  /** 從 save 取一天的紀錄 */
  function rec(save, ds) { const m = save['sleep:' + ds.slice(0, 7)]; return m && m.d && m.d[ds.slice(8, 10)] || null; }
  /** 某天往前 7 天（含當天）有紀錄的平均時數；沒有任何紀錄回 null */
  function avg7(save, ds) {
    const a = []; for (let i = 0; i < 7; i++) { const r = rec(save, dateAdd(ds, -i)); if (r) a.push(hours(r.bed, r.wake)); }
    return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  }
  /** 警訊：紅一項 +1、黃一項 +0.5，有任何綠 −0.5，最低 0（11/2）。回傳 { score, parts:[{k, lv:'r'|'y'|'g'|'', v}] } */
  function warn(save, ds, cfg) {
    cfg = cfg || DEF_CFG; const it = cfg.items, r = rec(save, ds); if (!r) return null;
    const h = hours(r.bed, r.wake), parts = [];
    if (it.hrs.on) parts.push({ k: 'hrs', v: h, lv: h < it.hrs.red ? 'r' : h >= it.hrs.green ? 'g' : 'y' });
    if (it.avg.on) { const a = avg7(save, ds); parts.push({ k: 'avg', v: a, lv: a != null && a < it.avg.red ? 'r' : '' }); }
    if (it.bed.on) parts.push({ k: 'bed', v: r.bed, lv: bedLate(r.bed, it.bed.red) ? 'r' : '' });
    if (it.q.on && r.q != null) parts.push({ k: 'q', v: r.q, lv: r.q <= it.q.red ? 'r' : '' });
    let s = 0; parts.forEach(p => { s += p.lv === 'r' ? 1 : p.lv === 'y' ? 0.5 : 0; });
    if (parts.some(p => p.lv === 'g')) s -= 0.5;
    return { score: Math.max(0, s), parts };
  }
  /** 綜合 = 時數 × 品質；睡眠分數 = 綜合 ÷ 基準 × 3 − 警訊（本人定的公式） */
  function sum(save, ds) { const r = rec(save, ds); return r && r.q != null ? Math.round(hours(r.bed, r.wake) * r.q * 100) / 100 : null; }
  function net(save, ds, cfg) { const s = sum(save, ds), w = warn(save, ds, cfg); return s == null || !w ? null : Math.round((s / ((cfg || DEF_CFG).base) * 3 - w.score) * 100) / 100; }
  /** 一串日期的某個指標；沒紀錄是 null（圖上斷開） */
  function series(save, end, days, key, cfg) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const ds = dateAdd(end, -i), r = rec(save, ds);
      let v = null;
      if (r) v = key === 'hrs' ? hours(r.bed, r.wake) : key === 'sum' ? sum(save, ds) : key === 'net' ? net(save, ds, cfg) : key === 'warn' ? warn(save, ds, cfg).score : null;
      out.push({ ds, v });
    }
    return out;
  }
  /** 週平均：滿 4 天才給（工程顧問 11/2），否則 null */
  function weekAvg(save, end) {
    const a = series(save, end, 7, 'hrs').filter(p => p.v != null).map(p => p.v);
    return a.length >= 4 ? a.reduce((x, y) => x + y, 0) / a.length : null;
  }
  /** 手寫 SVG 折線（一個 polyline，3 個月檔不畫圓點）。bands：[[lo,hi,'var(--…)']]；ref：[lo,hi] 參考帶 */
  function svgLine(pts, o) {
    /* CHART_FIT_v1：資料超出縱軸範圍就往外延伸，不再把高的天壓在頂線 */
    if (o.fit) { const vs = pts.filter(p => p.v != null).map(p => p.v); if (vs.length) { o = Object.assign({}, o, { hi: Math.max(o.hi, Math.ceil(Math.max.apply(null, vs))), lo: Math.min(o.lo, Math.floor(Math.min.apply(null, vs))) }); if (o.bands) o.bands = o.bands.map((b, i, arr) => i === arr.length - 1 ? [b[0], Math.max(b[1], o.hi), b[2]] : b); } }
    const W = o.w || 294, H = o.h || 180, L = o.L || 26, R = 4, T = 6, B = 20, n = pts.length;
    const x = i => L + (W - L - R) * i / Math.max(1, n - 1), y = v => T + (H - T - B) * (o.hi - Math.max(o.lo, Math.min(o.hi, v))) / (o.hi - o.lo);
    let s = '';
    (o.bands || []).forEach(b => { s += `<rect x="${L}" y="${y(b[1])}" width="${W - L - R}" height="${y(b[0]) - y(b[1])}" fill="${b[2]}"/>`; });
    if (o.ref) s += `<rect x="${L}" y="${y(o.ref[1])}" width="${W - L - R}" height="${y(o.ref[0]) - y(o.ref[1])}" fill="var(--ok-bg,#e5efe0)"/>`;
    for (let v = o.lo; v <= o.hi; v += o.step) {
      if (!o.bands) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line,#d8d4ce)"/>`;
      s += `<text x="${L - 4}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${v}</text>`;
    }
    if (o.ref) o.ref.forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--ok,#2f5a3a)"/>`; });
    const seg = arr => { const out = []; let cur = []; arr.forEach((p, i) => { if (p.v == null) { if (cur.length) out.push(cur); cur = []; } else cur.push(x(i).toFixed(1) + ',' + y(p.v).toFixed(1)); }); if (cur.length) out.push(cur); return out; };
    seg(pts).forEach(c => { s += `<polyline points="${c.join(' ')}" fill="none" stroke="var(--plum)" stroke-width="2"/>`; });
    if (o.avg) seg(o.avg).forEach(c => { s += `<polyline points="${c.join(' ')}" fill="none" stroke="var(--fuji,#8a6fa8)" stroke-width="2.5" stroke-dasharray="5 3"/>`; });
    if (o.dots) pts.forEach((p, i) => { if (p.v != null) s += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="2.5" fill="var(--plum)"/>`; });
    if (o.miss) pts.forEach((p, i) => { if (p.v == null) s += `<circle cx="${x(i).toFixed(1)}" cy="${H - B + 8}" r="4" fill="none" stroke="var(--muted,#5f5a55)" stroke-width="1.5"/>`; });   // SLEEP_HER_FULL_v1：沒記的日子空心圓點
    const lab = i => pts[i].ds.slice(5).replace(/^0/, '').replace('-0', '/').replace('-', '/');
    (o.nolab ? [] : o.ends ? [[0, 'start'], [n - 1, 'end']] : [[0, 'start'], [n >> 1, 'middle'], [n - 1, 'end']]).forEach(([i, a]) => { s += `<text x="${x(i)}" y="${H - 4}" text-anchor="${a}" font-size="12" fill="var(--muted)">${lab(i)}</text>`; });
    return `<svg class="slp-chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
  }
  /** 匯出 CSV（手機端組，不加後端 API） */
  function csv(save, from, to) {   // BODY_B_v1：給了 from／to 就只輸出區間內
    const rows = [['日期', '上床', '起床', '時數', '品質', '標籤', '備註']];
    Object.keys(save).filter(k => /^sleep:\d{4}-\d{2}$/.test(k)).sort().forEach(k => {
      const d = (save[k] && save[k].d) || {};
      Object.keys(d).sort().forEach(day => { const r = d[day]; if (from && (k.slice(6) + '-' + day < from || k.slice(6) + '-' + day > to)) return; rows.push([k.slice(6) + '-' + day, r.bed, r.wake, hours(r.bed, r.wake), r.q == null ? '' : r.q, (r.tags || []).join('、'), r.note || '']); });
    });
    return rows.map(r => r.map(c => /[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(',')).join('\n');
  }
  /* BODY_B_v1：睡眠、身體測量兩張圖共用的區間。cur = 天數（數字）或 { from, to }（自訂） */
  const RANGE_MAX = 366;   // 最長 12 個月
  const isDs = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  function dayDiff(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  /** 回 { from, to, days, custom }：「到」不晚於今天、「從」不晚於「到」、最長 12 個月 */
  function rangeFix(cur, today) {
    if (cur && typeof cur === 'object') {
      let to = isDs(cur.to) ? cur.to : today; if (to > today) to = today;
      let from = isDs(cur.from) ? cur.from : dateAdd(to, -29); if (from > to) from = to;
      if (dayDiff(from, to) + 1 > RANGE_MAX) from = dateAdd(to, -(RANGE_MAX - 1));
      return { from, to, days: dayDiff(from, to) + 1, custom: true };
    }
    const n = Number(cur) > 0 ? Number(cur) : 30; return { from: dateAdd(today, -(n - 1)), to: today, days: n, custom: false };
  }
  /** 區間鈕（四顆一行，選到的不加 ✓）；自訂時下面多「從／到」兩個日期。call 例：'SleepMod.view'（t = 'r' 選期間、'rc' 自訂、'rf'／'rt' 改日期） */
  function rangeHtml(cur, presets, call, today) {
    const R = rangeFix(cur, today);
    let h = `<div class="slp-chips rng" style="margin-top:8px;flex-wrap:nowrap;gap:6px">${presets.map(([n, t]) => `<button class="slp-ch${!R.custom && n === R.days ? ' on' : ''}" onclick="${call}('r',${n})">${t}</button>`).join('')}<button class="slp-ch${R.custom ? ' on' : ''}" onclick="${call}('rc',1)">自訂…</button></div>`;
    if (R.custom) h += `<div class="rng-dt"><span>從</span><input type="date" value="${R.from}" max="${today}" onchange="${call}('rf',this.value)"><span>到</span><input type="date" value="${R.to}" max="${today}" onchange="${call}('rt',this.value)"></div><div class="muted" style="font-size:12px;margin-top:4px">最長 12 個月，最晚到今天。</div>`;
    return h;
  }
  /** 7 天平均線：每一天取「含當天往前 7 天」裡有值的天數平均；7 天內都沒有就是 null（線斷開）。
   *  往前多取 6 天，區間開頭用區間前的資料補足。minN = 至少幾筆才畫（睡眠 1、身體測量 2）。新函式，不動 avg7（警訊分數在用）。 */
  function avgSeries(save, from, to, key, cfg, minN) {
    const days = dayDiff(from, to) + 1, all = series(save, to, days + 6, key, cfg), out = [];
    for (let i = 6; i < all.length; i++) { const w = all.slice(i - 6, i + 1).filter(p => p.v != null); out.push({ ds: all[i].ds, v: w.length >= (minN || 1) ? w.reduce((a, p) => a + p.v, 0) / w.length : null }); }
    return out;
  }
  const core = { TAGS, BANDS, DEF_CFG, hours, bedLate, dateAdd, rec, avg7, warn, sum, net, series, weekAvg, svgLine, csv, rangeFix, rangeHtml, avgSeries, dayDiff };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  // ---------- 畫面（只在瀏覽器） ----------
  const CSS = `.slp-sub{background:var(--kinari,#f7f1e5);border-radius:12px;padding:12px;margin-top:12px}
.slp-row{display:flex;gap:10px}.slp-row>div{flex:1;min-width:0}
.slp-chips{display:flex;flex-wrap:wrap;gap:8px}
.slp-ch{white-space:nowrap;min-height:44px;padding:0 10px;border-radius:12px;background:var(--washi,#fffdf8);color:var(--ink);border:1px solid var(--line-strong,#5f5a55)}
.slp-ch.on{background:var(--plum-light);color:var(--plum);border:2px solid var(--plum);font-weight:700}.slp-ch.on::before{content:"✓ "}
.slp-q{display:flex;gap:6px}.slp-q .slp-ch{flex:1;padding:0;min-width:44px}
@media (max-width:360px){.slp-q{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.slp-kv{display:flex;justify-content:space-between;margin-top:4px}
.slp-pill{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:1px 6px;margin-right:6px}
.slp-r{color:var(--warn,#a33a2a);background:var(--warn-bg,#f8e3de)}.slp-y{color:var(--note,#8a5a2c);background:var(--note-bg,#fff1c2)}.slp-g{color:var(--ok,#2f5a3a);background:var(--ok-bg,#e5efe0)}.slp-n{color:var(--muted)}
.slp-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--muted);margin-top:6px;align-items:center}
.slp-time{width:100%;height:44px}
.slp-chart{max-width:100%;height:auto}
.slp-full .slp-chart{width:100%}   /* 美術 12/10：390 寬圖要撐滿卡片 */
@media (max-width:360px){.slp-full .slp-time{padding:0 6px;font-size:15px}.slp-full .slp-btns{flex-direction:column}}   /* 美術 12/10：320 寬 AM 不被圖示擠切、兩顆鈕各佔一列 */
.slp-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;margin-top:12px;padding:6px 12px;border-radius:12px;background:var(--washi,#fffdf8);color:var(--ink);border:1px solid var(--line-strong,#5f5a55);text-align:left;font:inherit}
.slp-tr{flex:0 0 44px;height:26px;border-radius:13px;background:var(--line,#d8d4ce);border:1px solid var(--line-strong,#5f5a55);box-sizing:border-box;position:relative}.slp-tr::after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:var(--washi,#fffdf8);border:1px solid var(--line-strong,#5f5a55);box-sizing:border-box}
.slp-sw[aria-checked=true] .slp-tr{background:var(--plum);border-color:var(--plum)}.slp-sw[aria-checked=true] .slp-tr::after{left:20px;border-color:var(--plum)}
.rng .slp-ch{flex:1;padding:0 2px;min-width:0;font-size:14px}.rng .slp-ch.on::before{content:none}   /* BODY_B_v1：單選區間鈕，選到的不加 ✓（320 寬放得下四顆） */
.rng-dt{display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center;margin-top:8px}.rng-dt span{font-size:14px}.rng-dt input{width:100%;height:44px;font-size:15px}`;
  const CSS2 = `.slp-edit{display:flex;align-items:center;gap:8px;margin-top:8px;padding:6px 6px 6px 12px;background:var(--plum-light);color:var(--plum);border-radius:10px;font-size:13px;font-weight:700}.slp-edit span{flex:1}.slp-edit .ghost{min-height:44px;font-size:14px;width:auto;padding:0 12px}
.slp-del,.ghost.slp-del{color:var(--benigara,#9a3b2e);border:1px solid var(--benigara,#9a3b2e);background:transparent}.slp-fold{display:flex;align-items:center;width:100%;min-height:44px;background:none;border:none;padding:0;color:var(--ink);text-align:left}.slp-fold span{color:var(--muted,#5f5a55);font-size:13px}
.slp-ol{border:1px solid #d8d4ce;border-radius:12px;overflow:hidden;margin-top:8px}.slp-or{display:flex;align-items:center;width:100%;min-height:52px;padding:4px 12px;border:none;border-top:1px solid #f7f1e5;background:#fff;color:var(--ink);font-size:16px;text-align:left;border-radius:0}.slp-or:first-child{border-top:none}.slp-or b{flex:1}.slp-or span{color:var(--muted,#5f5a55);font-size:14px}
.slp-ov{position:fixed;inset:0;background:rgba(47,42,38,.45);display:flex;align-items:center;justify-content:center;z-index:60}.slp-ov .card{width:min(320px,86vw);margin:0}.slp-dng{background:var(--benigara,#9a3b2e);color:#fff;border:none}`;
  function injectCss() { if (document.getElementById('slp-css')) return; const s = document.createElement('style'); s.id = 'slp-css'; s.textContent = CSS + CSS2; document.head.appendChild(s); }
  const simple = () => !!root.SLEEP_SIMPLE && !(typeof ownMode === 'function' && ownMode());   // 家人島（ownMode）永遠是完整版；簡化版只給她的島（index.html 設旗標）
  /** SLEEP_HER_FULL_v1：她的島是完整版、分數預設收起；index.html 設 SLEEP_HER（不再設 SLEEP_SIMPLE）。簡化版程式留著，家人島永遠是完整版。 */
  const her = () => !!root.SLEEP_HER && !(typeof ownMode === 'function' && ownMode());
  /** 她的版本預設（學習策略顧問 12/14，只套她的島）：時數 沒到 <7、達到 ≥8；上床 00:00 以後；7 天平均 <7。score：分數看不看（預設收起）。存的 sleepCfg 沒有 score 欄位＝舊簡化版存的（成人門檻），不採用。 */
  const HER_DEF = { band: 'teen', base: 35, show: ['hrs', 'sum', 'net', 'warn'], score: false, items: { bed: { on: true, red: '00:00' }, hrs: { on: true, red: 7, green: 8 }, avg: { on: true, red: 7 }, q: { on: false, red: 2 } } };
  const cfg = () => {
    const st = (typeof S !== 'undefined' && S && S.save && S.save.sleepCfg) || {};
    return her() ? Object.assign({}, JSON.parse(JSON.stringify(HER_DEF)), st.score === undefined ? {} : st) : Object.assign({}, DEF_CFG, st);   // SLEEP_HER_FULL_v1
  };   // S 是 index.html 的全域 let，不在 window 上
  const LV = { r: '沒到', y: '要留意', g: '達到' };   // 文案 308：格子寫結果，不只寫顏色
  let draft = null, range = 30, metric = 'hrs', rcustom = null;   // BODY_B_v1：rcustom = { from, to }（自訂區間，只是畫面狀態，不存檔）

  /** SLEEP_TIMEFIX_v1：上床時間在 12:00～16:59（下午）一律當成凌晨：沒有人下午上床睡一整晚，常見的是 12:30 選成下午。12 點之後都算上午。 */
  function bedFix(v) { const mm = /^(\d{2}):(\d{2})$/.exec(String(v || '')); if (!mm) return v; const hh = Number(mm[1]); return hh >= 12 && hh < 17 ? pad(hh - 12) + ':' + mm[2] : v; }
  /** 輸入時就看到睡了多久；太短（不到 3 小時）或太長（超過 12 小時）多一句中性提醒，不評價 */
  function durHtml(d) { const hrs = hours(d.bed, d.wake); return `<div class="slp-dur" style="margin-top:8px"><div class="slp-kv"><span>${typeof ownMode === 'function' && ownMode() ? '這次睡了' : '睡了'}</span><b>${hmOf(hrs)}</b></div>${hrs < 3 || hrs > 12 ? '<div class="muted" style="font-size:13px">時間有點特別，上午、下午有沒有選對？</div>' : ''}</div>`; }
  function today() { return S.today; }
  let target = null, pickOpen = false, delAsk = false, logOpen = false, logN = 5;   // BACKFILL_v1：target＝正在補記／修改的日子（null＝今天）
  const tgt = () => target || S.today;
  function lastBedWake() { for (let i = 1; i <= 14; i++) { const r = rec(S.save, dateAdd(tgt(), -i)); if (r) return r; } return { bed: '23:30', wake: '07:00' }; }
  function getDraft() { if (!draft || draft.ds !== tgt()) { const r = rec(S.save, tgt()); const base = r ? JSON.parse(JSON.stringify(r)) : (l => ({ bed: l.bed, wake: l.wake }))(lastBedWake());   // 沒記過今天：只帶上次的時間，品質、標籤、備註不帶
      draft = Object.assign({ ds: tgt(), tags: [], more: false }, base); } return draft; }


  // ---------- BACKFILL_v1：補記、改、刪過去的日子（最近 366 天） ----------
  const WK = ['日', '一', '二', '三', '四', '五', '六'], wkOf = ds => WK[new Date(ds + 'T12:00:00').getDay()];
  const BF_DAYS = 365;
  function sendRec(mk, ds, r) { queueSave(mk, 'saveSleep', ds, r); try { flush().catch(() => {}); } catch (e) {} }   // 馬上送：同一個月的兩天不能被合併成一筆
  function dateBar() {
    const T = today(), t = tgt(), yd = dateAdd(T, -1), other = t !== T && t !== yd;
    const ch = (txt, on, call) => `<button class="slp-ch${on ? ' on' : ''}" style="flex:1;padding:0 2px;min-width:0;font-size:15px;white-space:nowrap" onclick="${call}">${txt}</button>`;
    let h = `<div class="slp-chips" style="margin-top:10px;flex-wrap:nowrap;gap:6px">${ch('昨晚', t === T, "SleepMod.day('t')")}${ch('前晚', t === yd, "SleepMod.day('y')")}${ch(other ? mdOf(t) : '📅 其他天', other || pickOpen, "SleepMod.day('o')")}</div>`;
    if (other || pickOpen) h += `<input type="date" value="${other ? t : ''}" min="${dateAdd(T, -BF_DAYS)}" max="${T}" style="width:100%;height:48px;font-size:16px;margin-top:8px" onchange="SleepMod.pick(this.value)">`;
    if (t !== T) h += `<div class="slp-edit"><span>✏️ 正在補記 ${mdOf(t)}（${wkOf(t)}）</span><button class="ghost" onclick="SleepMod.day('t')">回到今天</button></div>`;
    return h;
  }
  function delBtn(saved) { return saved ? `<button class="ghost slp-del" style="width:100%;margin-top:8px" onclick="SleepMod.delAsk(true)">刪掉這天的紀錄</button>` : ''; }
  function delDlg() {
    if (!delAsk) return '';
    return `<div class="slp-ov"><div class="card"><h3 class="tf" style="margin-top:0">🗑️ 刪掉 ${mdOf(tgt())} 的睡眠紀錄？</h3><div style="font-size:15px;line-height:1.6">這天的上床、起床時間和備註都會刪掉，刪了就不能復原。</div><div class="row" style="margin-top:12px;gap:8px"><button class="slp-dng" style="flex:1" onclick="SleepMod.delGo()">刪掉</button><button class="ghost" style="flex:1" onclick="SleepMod.delAsk(false)">取消</button></div></div></div>`;
  }
  function logCard() {
    const T = today(), rows = [];
    for (let i = 0; i <= BF_DAYS; i++) { const ds = dateAdd(T, -i), r = rec(S.save, ds); if (r) rows.push([ds, r]); }
    const shown = rows.slice(0, logN);
    let h = `<div class="card"><button class="slp-fold" onclick="SleepMod.logToggle()" aria-expanded="${logOpen}"><b style="flex:1;font-size:15px">🗒️ 最近的紀錄</b><span>${logOpen ? '收起來' : '打開'}</span></button>`;
    if (logOpen) {
      if (!rows.length) h += `<div class="muted" style="margin-top:8px">記過的日子會列在這裡。</div>`;
      else {
        h += `<div class="slp-ol">${shown.map(([ds, r]) => `<button class="slp-or" onclick="SleepMod.edit('${ds}')"><b>${mdOf(ds)}（${wkOf(ds)}）</b><span>${hmOf(hours(r.bed, r.wake))}</span></button>`).join('')}</div>`;
        if (rows.length > logN) h += `<button class="ghost" style="width:100%;margin-top:8px" onclick="SleepMod.logMore()">看更早的紀錄</button>`;
      }
    }
    return h + '</div>' + delDlg();
  }

  const QL = [[1, '很不好'], [2, '不太好'], [3, '普通'], [4, '還不錯'], [5, '很好']];
  const mdOf = ds => ds.slice(5).replace(/^0/, '').replace('-0', '/').replace('-', '/');
  const hmOf = v => { const m = Math.round(v * 60); return Math.floor(m / 60) + ' 小時' + (m % 60 ? ' ' + (m % 60) + ' 分' : ''); };
  /** 簡化版記錄卡（她）：上床、起床、品質（選填）；一顆實心鈕；「看更多」是獨立一列的開關 */
  function simpleCard() {
    const d = getDraft(), saved = !!rec(S.save, tgt()), more = !!cfg().more;
    let h = `<div class="card"><h3 class="tf">💤 昨晚的睡眠</h3>${dateBar()}
<div class="muted">記下上床和起床的時間。在 App 裡只有你自己看得到。</div>
<div class="slp-row"><div><label>上床</label><input class="slp-time" type="time" value="${esc(d.bed)}" onchange="SleepMod.set('bed',this.value)"></div>
<div><label>起床</label><input class="slp-time" type="time" value="${esc(d.wake)}" onchange="SleepMod.set('wake',this.value)"></div></div>${durHtml(d)}
<label id="slp-ql">睡得怎麼樣（選填）</label><div class="slp-chips" role="radiogroup" aria-labelledby="slp-ql">${QL.map(([q, t]) => `<button role="radio" aria-checked="${d.q === q}" class="slp-ch${d.q === q ? ' on' : ''}" onclick="SleepMod.set('q',${d.q === q ? 'null' : q})">${t}</button>`).join('')}</div>`;
    if (!d.more) h += `<div style="margin-top:10px"><button class="ghost slp-ch" style="width:100%" onclick="SleepMod.set('more',true)">＋ 影響睡眠的事（選填）</button></div>`;
    else h += `<label>影響睡眠的事（選填）</label><div class="slp-chips">${TAGS.map(t => `<button class="slp-ch${(d.tags || []).includes(t) ? ' on' : ''}" onclick="SleepMod.tag('${t}')">${t}</button>`).join('')}</div>
<input maxlength="40" placeholder="想多寫一句也可以" value="${esc(d.note || '')}" style="width:100%;margin-top:8px" onchange="SleepMod.set('note',this.value)">`;
    h += `<div style="margin-top:12px"><button style="width:100%" onclick="SleepMod.save()">${saved ? '改好了' : '記下來'}</button>${delBtn(saved)}</div>
<button class="slp-sw" role="switch" aria-checked="${more}" onclick="SleepMod.more(${!more})"><span><b>看更多</b><br><span class="muted" style="font-size:13px">打開後會看到最近 7 天的平均，和最近四週的變化</span></span><span style="display:flex;align-items:center;gap:8px"><span class="muted">${more ? '開' : '關'}</span><span class="slp-tr"></span></span></button></div>`;
    return h;   // 清單由 trend() 接在後面（viewSleep 是 card() + trend()）
  }
  /** 簡化版的清單：最近有記的 7 天，只寫日期和睡了多久；看更多打開才有週平均和折線 */
  function simpleTrend() {
    const pts = series(S.save, today(), 7, 'hrs').filter(p => p.v != null);
    if (!pts.length) return '';
    let h = `<div class="card"><h3 class="tf">💤 最近的睡眠</h3>${pts.slice().reverse().map(p => `<div class="slp-kv"><span>${mdOf(p.ds)}</span><b>${hmOf(p.v)}</b></div>`).join('')}`;
    if (cfg().more) {
      const wa = weekAvg(S.save, today());
      if (wa != null) h += `<div class="slp-kv" style="margin-top:10px"><span>最近 7 天平均</span><b>${hmOf(wa)}</b></div>${svgLine(series(S.save, today(), 28, 'hrs'), { lo: 5, hi: 10, step: 1, h: 170, w: 248, ends: true, fit: true })}<div class="slp-leg"><span><svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="var(--plum)" stroke-width="2"/></svg> 每天睡了幾小時（最近四週）</span></div>`;
      else h += `<div class="muted" style="margin-top:10px">最近 7 天裡記滿 4 天，就看得到平均。</div>`;
    }
    return h + '</div>';
  }

  // ---------- SLEEP_HER_FULL_v1：她的版本（美術樣稿 12/14、文案審查 340 定稿字）----------
  /** 記錄卡：和簡化版一樣（上床、起床、品質選填、影響睡眠的事），拿掉「看更多」開關；分數另放在變化卡裡 */
  function herCard() {
    return simpleCard().replace(/<button class="slp-sw"[\s\S]*$/, '') + '</div>';
  }
  /** 變化卡：收起（預設）＝時數、7 天平均、淡灰底折線；打開＝加上達到／要留意／沒到。沒記的日子線斷開、不補零，用空心圓點標「未記錄」 */
  function herTrend() {
    const c = cfg(), hr = c.items.hrs, on = !!c.score;
    const pts = series(S.save, today(), 14, 'hrs');
    if (!pts.some(p => p.v != null)) return '';
    const last = pts.slice().reverse().find(p => p.v != null), a7 = avg7(S.save, today());
    const lvOf = v => v < hr.red ? 'r' : v >= hr.green ? 'g' : 'y';
    const o = { lo: 4, hi: 10, step: 2, w: 270, h: 180, dots: true, miss: true, nolab: true,
      bands: on ? [[4, hr.red, 'var(--warn-bg,#f8e3de)'], [hr.red, hr.green, 'var(--note-bg,#fff1c2)'], [hr.green, 10, 'var(--ok-bg,#e5efe0)']] : [[4, 10, 'var(--line-soft,#f4eef2)']] };
    let h = `<div class="card slp-full"><h3 class="tf">💤 睡眠的變化</h3>
<div class="slp-sub" style="margin-top:10px"><div class="slp-kv"><span>${on ? '' : (last.ds === today() ? '昨晚' : mdOf(last.ds) + ' ')}睡了</span><b>${hmOf(last.v)}</b></div>${a7 != null ? `<div class="muted">最近 7 天平均 ${hmOf(a7)}</div>` : ''}</div>
<div id="slp-chart" style="margin-top:8px">${svgLine(pts, o)}</div>`;
    if (pts.some(p => p.v == null)) h += `<div class="slp-leg"><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="var(--muted,#5f5a55)" stroke-width="1.5"/></svg> 沒有記的日子不畫線，也不會當成 0 小時。</span></div>`;
    if (!on) {
      if (a7 != null) h += `<div class="slp-kv" style="margin-top:10px"><span>最近 7 天平均</span><b>${hmOf(a7)}</b></div>`;
      return h + `<button class="ghost" style="width:100%;min-height:44px;margin-top:12px" onclick="SleepMod.score(true)">看分數</button>
<div class="muted" style="margin-top:8px">分數和「達到／要留意／沒到」都收在裡面，想看再打開。</div></div>`;
    }
    h += `<div class="slp-leg"><span><span class="slp-pill slp-g">達到</span>${hr.green} 小時以上</span><span><span class="slp-pill slp-y">要留意</span>${hr.red}～${hr.green} 小時</span><span><span class="slp-pill slp-r">沒到</span>不到 ${hr.red} 小時</span></div>`;
    const GR = 'display:grid;grid-template-columns:3.6em 1fr auto;align-items:center;gap:8px';
    h += `<div class="slp-sub">` + pts.slice(-7).reverse().map(p => p.v == null
      ? `<div class="slp-kv" style="${GR}"><span>${mdOf(p.ds)}</span><span></span><span class="muted">未記錄</span></div>`
      : `<div class="slp-kv" style="${GR}"><span>${mdOf(p.ds)}</span><span><span class="slp-pill slp-${lvOf(p.v)}">${LV[lvOf(p.v)]}</span></span><b>${hmOf(p.v)}</b></div>` + (lvOf(p.v) === 'r' ? '<div class="muted" style="font-size:13px;margin:-2px 0 4px 4.6em">這天睡得比較短</div>' : '')).join('') + `</div>`;
    return h + `<button class="ghost" style="width:100%;min-height:44px;margin-top:12px" onclick="SleepMod.cfgOpen()">⚙️ 分數怎麼算</button>
<button class="ghost" style="width:100%;min-height:44px;margin-top:8px" onclick="SleepMod.score(false)">收起分數</button></div>`;
  }
  /** 「分數怎麼算」：只調時數的兩個數字（其他指標的門檻 她的版本不開放） */
  function herCfgPage() {
    const it = cfg().items.hrs, num = (f, v) => `<input inputmode="decimal" style="width:64px" value="${v}" onchange="SleepMod.cfgSet('hrs','${f}',this.value)">`;
    return `<div class="card"><h3 class="tf">⚙️ 分數怎麼算</h3>
<div class="muted">每天睡了幾小時，對照下面兩個數字，就會標「達到」「要留意」或「沒到」。數字可以自己改。</div>
<div class="slp-sub"><div><span class="slp-pill slp-r">沒到</span> 不到 ${num('red', it.red)} 小時</div><div style="margin-top:8px"><span class="slp-pill slp-y">要留意</span> ${it.red}～${it.green} 小時</div><div style="margin-top:8px"><span class="slp-pill slp-g">達到</span> ${num('green', it.green)} 小時以上</div></div>
<div style="margin-top:12px"><button style="width:100%" onclick="SleepMod.cfgSave()">存起來</button></div></div>`;
  }

  /** 記錄卡（放在「我的家 → 健康」頁） */
  function card() {
    injectCss();
    if (simple()) return simpleCard();
    if (her()) return herCard();   // SLEEP_HER_FULL_v1
    const d = getDraft(), saved = !!rec(S.save, tgt());
    let h = `<div class="card slp-full"><h3 class="tf">💤 昨晚的睡眠</h3>${dateBar()}
<div class="muted">起床後記一次就好。在 App 裡只有你自己看得到。</div>
<div class="slp-row"><div><label>上床</label><input class="slp-time" type="time" value="${esc(d.bed)}" onchange="SleepMod.set('bed',this.value)"></div>
<div><label>起床</label><input class="slp-time" type="time" value="${esc(d.wake)}" onchange="SleepMod.set('wake',this.value)"></div></div>${durHtml(d)}`;
      h += `<label>睡得怎麼樣（1～5）</label><div class="slp-q">${[1, 2, 3, 3.5, 4, 5].map(q => `<button class="slp-ch${d.q === q ? ' on' : ''}" onclick="SleepMod.set('q',${q})">${q}</button>`).join('')}</div>
<label>影響睡眠的事（選填）</label><div class="slp-chips">${TAGS.map(t => `<button class="slp-ch${(d.tags || []).includes(t) ? ' on' : ''}" onclick="SleepMod.tag('${t}')">${t}</button>`).join('')}</div>
<input maxlength="40" placeholder="想多寫一句也可以" value="${esc(d.note || '')}" style="width:100%;margin-top:8px" onchange="SleepMod.set('note',this.value)">`;
    {
      const tmp = Object.assign({}, S.save), mk = 'sleep:' + tgt().slice(0, 7);
      tmp[mk] = { d: Object.assign({}, (S.save[mk] || {}).d || {}, { [tgt().slice(8, 10)]: d }) };
      const w = warn(tmp, tgt(), cfg()), c = cfg(), hrs = hours(d.bed, d.wake);
      h += `<div class="slp-sub"><div class="slp-kv"><span>睡了</span><b>${hrs} 小時</b></div>`;
      if (c.show.includes('warn')) {
        h += `<div class="slp-kv"><span>要留意</span><b>${w.score}</b></div><div class="muted" style="line-height:1.9">` + w.parts.map(p => {
          const tag = p.lv ? `<span class="slp-pill slp-${p.lv}">${LV[p.lv]}</span>` : '<span class="slp-pill slp-n">—</span>';
          const txt = p.k === 'hrs' ? `睡了 ${p.v} 小時${p.lv === 'r' ? '（+1）' : p.lv === 'y' ? '（+0.5）' : ''}`
            : p.k === 'avg' ? (p.v == null ? '最近 7 天沒有紀錄' : `7 天平均 ${p.v.toFixed(1)} 小時${p.lv ? '（+1）' : ''}`)
            : p.k === 'bed' ? (p.lv ? `晚於 ${c.items.bed.red} 上床（+1）` : `沒有晚於 ${c.items.bed.red} 上床`)
            : `品質 ${p.v}${p.lv ? '（+1）' : ''}`;
          return tag + txt;
        }).join('<br>') + (w.parts.some(p => p.lv === 'g') ? '<br>有一項在綠色：−0.5' : '') + '</div>';
      }
      const s = d.q != null ? Math.round(hrs * d.q * 100) / 100 : null;
      if (c.show.includes('sum') && s != null) h += `<div class="slp-kv"><span>綜合（時數 × 品質）</span><b>${s}</b></div>`;
      if (c.show.includes('net') && s != null) h += `<div class="slp-kv"><span>睡眠分數</span><b>${Math.round((s / c.base * 3 - w.score) * 100) / 100}</b></div>`;
      h += '</div>';
    }
    h += `<div style="margin-top:12px"><button style="width:100%" onclick="SleepMod.save()">${saved ? '改好了' : '記下來'}</button>${delBtn(saved)}</div></div>`;
    return h + trend();
  }

  /** 趨勢 */
  function trend() {
    const c = cfg();
    if (simple()) return simpleTrend();
    if (her()) return herTrend();   // SLEEP_HER_FULL_v1
    const keys = c.show.length ? c.show : ['hrs']; if (!keys.includes(metric)) metric = keys[0];
    if (!Object.keys(S.save).some(k => /^sleep:\d{4}-\d{2}$/.test(k))) return '';
    const R = rangeFix(rcustom || range, today());   // BODY_B_v1
    const pts = series(S.save, R.to, R.days, metric, c);
    const NAME = { hrs: '時數', sum: '綜合', net: '睡眠分數', warn: '要留意' };
    const vals = pts.filter(p => p.v != null).map(p => p.v);
    let o = { dots: R.days <= 30, w: 294, h: 190, ends: R.custom };
    o.avg = avgSeries(S.save, R.from, R.to, metric, c, 1);
    if (metric === 'hrs') {
      const it = c.items.hrs;
      Object.assign(o, { lo: 4, hi: 10, step: 2, fit: true, bands: [[4, it.red, 'var(--warn-bg,#f8e3de)'], [it.red, it.green, 'var(--note-bg,#fff1c2)'], [it.green, 10, 'var(--ok-bg,#e5efe0)']] });
    } else {
      const lo = Math.floor(Math.min(0, ...vals)), hi = Math.ceil(Math.max(...vals, 0) * 1.1) || 1;
      Object.assign(o, { lo, hi, step: Math.max(1, Math.ceil((hi - lo) / 4)) });
    }
    const a7 = avg7(S.save, today()), p7 = avg7(S.save, dateAdd(today(), -7));
    const AVGLB = metric === 'warn' ? '7 天平均（數字越高，要留意的項目越多）' : '7 天平均';   // 文案 364：「好」是評價，不寫「越低越好」
    return `<div class="card slp-full"><h3 class="tf">💤 睡眠的變化</h3>
<div class="slp-chips" style="margin-top:10px${keys.length > 2 ? ';display:grid;grid-template-columns:1fr 1fr' : ''}">${keys.map(k => `<button class="slp-ch${k === metric ? ' on' : ''}" style="flex:1" onclick="SleepMod.view('m','${k}')">${NAME[k]}</button>`).join('')}</div>
${rangeHtml(rcustom || range, [[14, '2 週'], [30, '1 個月'], [90, '3 個月']], 'SleepMod.view', today())}
<div id="slp-chart" style="margin-top:8px">${vals.length ? svgLine(pts, o) : '<div class="muted" style="padding:20px 0">這段時間沒有紀錄。</div>'}</div>
<div class="slp-leg"><span><svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="var(--plum)" stroke-width="2"/></svg> 每天</span>${vals.length ? `<span><svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="var(--fuji,#8a6fa8)" stroke-width="2.5" stroke-dasharray="5 3"/></svg> ${AVGLB}</span>` : ''}</div>
${metric === 'hrs' ? `<div class="slp-leg"><span><span class="slp-pill slp-g">達到</span>${c.items.hrs.green} 小時以上</span><span><span class="slp-pill slp-y">要留意</span>${c.items.hrs.red}～${c.items.hrs.green} 小時</span><span><span class="slp-pill slp-r">沒到</span>不到 ${c.items.hrs.red} 小時</span></div>` : ''}
${metric === 'hrs' && a7 != null ? `<div class="slp-kv" style="margin-top:10px"><span>最近 7 天平均</span><b>${a7.toFixed(1)} 小時</b></div>` : ''}
${metric === 'hrs' && p7 != null ? `<div class="slp-kv"><span>再前 7 天平均</span><b>${p7.toFixed(1)} 小時</b></div>` : ''}
<div class="slp-row slp-btns" style="margin-top:12px"><div><button class="ghost" style="width:100%" onclick="SleepMod.cfgOpen()">⚙️ 要留意的門檻</button></div><div><button class="ghost" style="width:100%" onclick="SleepMod.exportCsv()">⬇️ 匯出 CSV</button></div></div></div>`;
  }

  /** 警訊設定頁 */
  function cfgPage() {
    injectCss();
    if (her()) return herCfgPage();   // SLEEP_HER_FULL_v1
    const c = cfg(), it = c.items;
    const ck = (k, t) => `<label style="display:flex;align-items:center;gap:10px;min-height:44px;font-weight:700;color:var(--ink);font-size:14px"><input type="checkbox" style="width:22px;height:22px;accent-color:var(--plum)" ${it[k].on ? 'checked' : ''} onchange="SleepMod.cfgSet('${k}','on',this.checked)"> ${t}</label>`;
    const num = (k, f, v) => `<input inputmode="decimal" style="width:64px" value="${v}" onchange="SleepMod.cfgSet('${k}','${f}',this.value)">`;
    const pill = lv => `<span class="slp-pill slp-${lv}">${LV[lv]}</span>`;
    return `<div class="card"><h3 class="tf">⚙️ 要留意的門檻</h3>
<div class="slp-sub" style="background:var(--info-bg,#cfe8f3);color:var(--info,#2b4a6f);border-left:4px solid var(--info,#2b4a6f);border-radius:8px;font-size:13px">ℹ️ 「要留意」的分數越低越好：每一項「沒到」加 1，「要留意」加 0.5，有一項「達到」就減 0.5。只拿來看自己的變化，不跟任何人比。</div>
<label>建議睡眠時數（美國睡眠醫學會的建議）</label><div class="slp-chips">${[['teen', '青少年 8～10 小時'], ['adult', '成人 7 小時以上']].map(([k, t]) => `<button class="slp-ch${c.band === k ? ' on' : ''}" style="flex:1" onclick="SleepMod.cfgSet('','band','${k}')">${t}</button>`).join('')}</div>
${ck('bed', '上床時間')}<div>${pill('r')}晚於 <input type="time" style="width:110px" value="${it.bed.red}" onchange="SleepMod.cfgSet('bed','red',this.value)"></div>
${ck('hrs', '睡眠時數')}<div>${pill('r')}少於 ${num('hrs', 'red', it.hrs.red)} 小時</div><div style="margin-top:6px">${pill('y')}${it.hrs.red} ～ ${it.hrs.green} 小時</div><div style="margin-top:6px">${pill('g')}${num('hrs', 'green', it.hrs.green)} 小時以上</div>
${ck('avg', '7 天平均時數')}<div>${pill('r')}少於 ${num('avg', 'red', it.avg.red)} 小時</div>
${ck('q', '睡眠品質')}<div>${pill('r')}${num('q', 'red', it.q.red)} 分以下</div>
<label>顯示哪些指標</label><div class="slp-chips">${[['hrs', '時數'], ['sum', '綜合'], ['net', '睡眠分數'], ['warn', '要留意']].map(([k, t]) => `<button class="slp-ch${c.show.includes(k) ? ' on' : ''}" onclick="SleepMod.cfgShow('${k}')">${t}</button>`).join('')}</div>
<div style="margin-top:10px">睡眠分數滿分 <input inputmode="decimal" style="width:64px" value="${c.base}" onchange="SleepMod.cfgSet('','base',this.value)"></div><div class="muted">35 ＝ 7 小時 × 品質 5 分</div>
<div style="margin-top:12px"><button style="width:100%" onclick="SleepMod.cfgSave()">存好了</button></div></div>`;
  }

  let cfgDraft = null;
  const api = {
    card, trend, cfgPage,
    day(w) { const T = today(); if (w === 't') { target = null; pickOpen = false; } else if (w === 'y') { target = dateAdd(T, -1); pickOpen = false; } else { pickOpen = true; } draft = null; delAsk = false; render(); },
    pick(v) { const T = today(); if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v > T || v < dateAdd(T, -BF_DAYS)) return toast('最近 12 個月內的才能補記'); target = v === T ? null : v; pickOpen = false; draft = null; render(); },
    edit(ds) { target = ds === today() ? null : ds; pickOpen = false; draft = null; try { window.scrollTo(0, 0); } catch (e) {} render(); },
    delAsk(on) { delAsk = !!on; if (on) { try { hideToast(); } catch (e) {} } render(); },
    delGo() { const T = tgt(), mk = 'sleep:' + T.slice(0, 7), m = S.save[mk]; if (m && m.d) { const d = Object.assign({}, m.d); delete d[T.slice(8, 10)]; S.save[mk] = { d }; } sendRec(mk, T, null); delAsk = false; target = null; draft = null; toast('刪掉了'); render(); },
    logToggle() { logOpen = !logOpen; render(); },
    logMore() { logN += 15; render(); },
    set(k, v) { if (k === 'bed') v = bedFix(v); const d = getDraft(); if (k === 'q' && v == null) delete d.q; else d[k] = k === 'q' ? Number(v) : v; render(); },
    more(on) { const c = Object.assign({}, cfg(), { more: !!on }); S.save.sleepCfg = c; queueSave('sleepCfg', 'saveSleepCfg', c); render(); },
    score(on) { const c = Object.assign({}, cfg(), { score: !!on }); S.save.sleepCfg = c; queueSave('sleepCfg', 'saveSleepCfg', c); render(); },   // SLEEP_HER_FULL_v1：她的版本「看分數／收起分數」，記住她的選擇
    tag(t) { const d = getDraft(); d.tags = (d.tags || []).includes(t) ? d.tags.filter(x => x !== t) : (d.tags || []).concat(t); render(); },
    save() {
      const d = getDraft(), r = { bed: d.bed, wake: d.wake };
      if (d.q != null) r.q = d.q; if (d.tags && d.tags.length) r.tags = d.tags.slice(); if (d.note) r.note = String(d.note).slice(0, 40);
      const T = tgt(), mk = 'sleep:' + T.slice(0, 7), m = S.save[mk] || { d: {} }, was = !!rec(S.save, T);
      S.save[mk] = { d: Object.assign({}, m.d, { [T.slice(8, 10)]: r }) };
      sendRec(mk, T, r); draft = null; target = null; pickOpen = false; toast(was && T !== today() ? '改好了' : '💤 記好了'); render();
    },
    view(t, v) {   // BODY_B_v1：m 指標；r 選期間；rc 自訂；rf／rt 改自訂的「從」「到」
      const T = today();
      if (t === 'm') metric = v;
      else if (t === 'r') { range = v; rcustom = null; }
      else if (t === 'rc') rcustom = { from: dateAdd(T, -(range - 1)), to: T };
      else if ((t === 'rf' || t === 'rt') && isDs(v)) { const R = rangeFix(rcustom, T); rcustom = rangeFix(t === 'rf' ? { from: v, to: R.to < v ? v : R.to } : { from: R.from > v ? v : R.from, to: v }, T); }   // 選的「從」晚於「到」→ 「到」跟著移；反之亦然
      render();
    },
    cfgOpen() { cfgDraft = JSON.parse(JSON.stringify(cfg())); root.SLEEP_CFG_OPEN = true; render(); },
    cfgSet(k, f, v) {
      const c = cfgDraft || (cfgDraft = JSON.parse(JSON.stringify(cfg())));
      if (!k) c[f] = f === 'base' ? Number(v) : v; else c.items[k][f] = f === 'on' ? !!v : f === 'red' && k === 'bed' ? v : Number(v);
      S.save.sleepCfg = c; render();
    },
    cfgShow(k) { const c = cfgDraft || (cfgDraft = JSON.parse(JSON.stringify(cfg()))); c.show = c.show.includes(k) ? c.show.filter(x => x !== k) : c.show.concat(k); S.save.sleepCfg = c; render(); },
    cfgSave() { const c = cfgDraft || cfg(); if (c.items.hrs.red > c.items.hrs.green) return toast('「沒到」的時數要比「達到」少'); S.save.sleepCfg = c; queueSave('sleepCfg', 'saveSleepCfg', c); cfgDraft = null; root.SLEEP_CFG_OPEN = false; toast('存好了'); render(); },
    async exportCsv() {
      const R = rcustom ? rangeFix(rcustom, today()) : null, text = csv(S.save, R && R.from, R && R.to), name = 'sleep_' + today() + '.csv';
      try { const f = new File(['﻿' + text], name, { type: 'text/csv' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const w = window.open('', '_blank'); if (w) { w.document.title = name; const pre = w.document.createElement('pre'); pre.textContent = text; w.document.body.appendChild(pre); } else toast('手機擋下了新分頁，請允許後再試一次');
    }
  };
  // 掛點（P2 設計 §2b）：MOD_VIEWS 由 family.js 先建好，這裡只登記畫面；分頁、入口列由 family.js 照模組表的 tabs、link 產生
  // 完整版的 card() 已經接了 trend()，所以只有簡化版才在這裡接 trend()（12/10 美術 2：原本畫兩次）
  /* BACK_WALK_v1 */ const viewSleep = () => { injectCss(); return `${window.subBackBar ? subBackBar('SleepMod.cfgClose();', true) : ''}` + (root.SLEEP_CFG_OPEN ? cfgPage() : (simple() || her()) ? card() + trend() + logCard() : card() + logCard()) + `${window.subBackBar ? subBackBar('SleepMod.cfgClose();', false) : ''}`; };
  api.page = viewSleep; api.cfgClose = () => { root.SLEEP_CFG_OPEN = false; cfgDraft = null; };
  if (root.MOD_VIEWS) root.MOD_VIEWS.sleep = viewSleep;
  root.SleepMod = Object.assign(api, { core });
})(typeof window !== 'undefined' ? window : globalThis);
