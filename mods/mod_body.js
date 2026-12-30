/* 健康模組：身體測量（body）。2026-11-02 定樣；她的島「跟大人一樣」，範本預設不開。
 * 想量才記，不每天出現、不提示、不進任何週報月報；只跟自己的過去比。樣式 .bdy- 前綴，顏色只寫色票變數。
 * 共用 mod_sleep.js 的 svgLine、區間（loader 依 needs 先載 sleep；沒有時圖和區間鈕不畫）。
 * BODY_B_v1（12/20 定樣，1/15 上線）：選項排序／取消、自訂項目（c1～c3）、補記和修改、最近的紀錄、
 * 圖加 7 天平均線和自訂區間、看數字（最新／最高／最低／7 天平均／和一個月前比）、匯出 CSV、有記就 +10 綠點（算在 index.html 的 derive）。 */
(function (root) {
  'use strict';
  const BUILTIN = [
    ['w', '體重', 'kg', 1], ['fat', '體脂率', '%', 1], ['mus', '骨骼肌', '%', 1], ['visc', '內臟脂肪', '', 1], ['age', '身體年齡', '歲', 0],
    ['bmr', '代謝率', 'kcal', 0], ['sys', '收縮壓', '', 0], ['dia', '舒張壓', '', 0], ['pulse', '脈搏', '', 0]
  ];
  const FIELDS = BUILTIN.map(f => f.slice(0, 3));
  const CUSTOM_IDS = ['c1', 'c2', 'c3'];
  const pad = n => String(n).padStart(2, '0');
  const isDs = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function fixChips(sl) {   // BODY_SCROLL_v1：重畫後：先還原捲動位置，再把選中的那顆捲進可視範圍
    const e = document.getElementById('bdy-fchips'); if (!e) return; if (sl != null) e.scrollLeft = sl;
    const on = e.querySelector('.on'); if (!on) return; const l = on.offsetLeft - e.offsetLeft, r = l + on.offsetWidth;
    if (l < e.scrollLeft) e.scrollLeft = Math.max(0, l - 8); else if (r > e.scrollLeft + e.clientWidth) e.scrollLeft = r - e.clientWidth + 8;
  }
  const LATE_DAYS = 14;   // BACKFILL_v1：超過 14 天前的補記只記錄、不算綠點
  const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const mdOf = ds => Number(ds.slice(5, 7)) + '/' + Number(ds.slice(8, 10));
  const WK = ['日', '一', '二', '三', '四', '五', '六'];

  // ---------- 純計算（測試用 module.exports 也拿得到） ----------
  const cfgOf = save => (save && save.bodyCfg) || {};
  /** 全部定義好的欄位：內建 9 項＋本人自訂的（c1～c3，名字單位由本人填，畫面一律當純文字） */
  function defsOf(save) {
    const m = {}; BUILTIN.forEach(f => { m[f[0]] = { id: f[0], name: f[1], unit: f[2], dp: f[3], custom: false }; });
    const cu = cfgOf(save).custom || {};
    CUSTOM_IDS.forEach(id => { const c = cu[id]; if (c && typeof c.name === 'string' && c.name) m[id] = { id, name: c.name, unit: String(c.unit || ''), dp: [0, 1, 2].indexOf(c.dp) >= 0 ? c.dp : 1, custom: true }; });
    return m;
  }
  /** 正在記的欄位（照本人排的順序；舊的 bodyCfg 沒有 custom 也行） */
  function fieldsOf(save) {
    const D = defsOf(save), fs = (cfgOf(save).fields || ['w']).filter((f, i, a) => D[f] && a.indexOf(f) === i);
    return fs.length ? fs : ['w'];
  }
  const monthKeys = save => Object.keys(save).filter(k => /^body:\d{4}-\d{2}$/.test(k) && save[k] && save[k].d);
  /** 全部有記的日子，依日期排：[[ds, rec]] */
  function allDays(save) {
    const out = [];
    monthKeys(save).sort().forEach(k => { const d = save[k].d; Object.keys(d).sort().forEach(day => { if (d[day] && Object.keys(d[day]).length) out.push([k.slice(5) + '-' + day, d[day]]); }); });
    return out;
  }
  /** 某欄位在區間內的點（只取有記的那幾天） */
  function pointsRange(save, f, from, to) { return allDays(save).filter(([ds, r]) => ds >= from && ds <= to && r[f] != null && isFinite(r[f])).map(([ds, r]) => ({ ds, v: r[f] })); }
  function points(save, f, endDs, days) { return pointsRange(save, f, addDays(endDs, -(days - 1)), endDs); }
  /** 7 天平均線：每一點往前 7 天內有記的數字取平均，至少 2 筆才畫；區間前的資料也算進去 */
  function movAvg(save, f, from, to) {
    const all = pointsRange(save, f, addDays(from, -6), to);
    return all.filter(p => p.ds >= from).map(p => { const w = all.filter(q => q.ds <= p.ds && dayDiff(q.ds, p.ds) < 7); return { ds: p.ds, v: w.length >= 2 ? w.reduce((a, q) => a + q.v, 0) / w.length : null }; });
  }
  const rnd = (v, dp) => Number(Number(v).toFixed(dp));
  /** 看數字：最新、最高、最低（區間內，各附日期）；最近 7 天平均；和一個月前比（找最新那筆往前 23～37 天裡最接近 30 天前的一筆，沒有就不比） */
  function stats(save, f, from, to, today) {
    const pts = pointsRange(save, f, from, to); if (!pts.length) return null;
    const latest = pts[pts.length - 1], hi = pts.reduce((a, p) => p.v > a.v ? p : a), lo = pts.reduce((a, p) => p.v < a.v ? p : a);
    const w7 = pointsRange(save, f, addDays(today, -6), today), avg7 = w7.length ? w7.reduce((a, p) => a + p.v, 0) / w7.length : null;
    let base = null;
    pointsRange(save, f, addDays(latest.ds, -37), addDays(latest.ds, -23)).forEach(p => { if (!base || Math.abs(dayDiff(p.ds, latest.ds) - 30) < Math.abs(dayDiff(base.ds, latest.ds) - 30)) base = p; });
    return { n: pts.length, latest, hi, lo, avg7, base, diff: base ? latest.v - base.v : null };
  }
  const csvCell = c => /[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : c;
  function csv(save, from, to) {
    const D = defsOf(save), ids = Object.keys(D);
    const rows = [['日期'].concat(ids.map(id => D[id].name))];
    allDays(save).forEach(([ds, r]) => { if (from && (ds < from || ds > to)) return; rows.push([ds].concat(ids.map(id => r[id] == null ? '' : r[id]))); });
    return rows.map(r => r.map(csvCell).join(',')).join('\n');
  }
  /** 名字、單位的檢查（和後端同一套；前端先擋，後端再擋一次） */
  function cleanText(v, min, max) { if (typeof v !== 'string' || /[<>]/.test(v)) return null; const t = v.replace(/[\u0000-\u001f\u007f]/g, '').trim(), n = Array.from(t).length; return n < min || n > max ? null : t; }
  const core = { FIELDS, BUILTIN, CUSTOM_IDS, defsOf, fieldsOf, allDays, points, pointsRange, movAvg, stats, csv, cleanText };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  // ---------- 畫面（只在瀏覽器） ----------
  const CSS = `.bdy-grid{display:flex;flex-wrap:wrap;gap:8px}.bdy-grid>div{width:94px}.bdy-grid input{width:100%;height:44px}
/* BODY_FIX_A_v1：選項三態自己帶（睡眠頁才有的 .slp-ch 沒先載入時，選項會是預設的深色） */.slp-chips{display:flex;flex-wrap:wrap;gap:8px}.slp-ch{white-space:nowrap;min-height:44px;padding:0 10px;border-radius:12px;background:var(--washi,#fffdf8);color:var(--ink);border:1px solid var(--line-strong,#5f5a55);font-weight:400}.slp-ch.on{background:var(--plum-light);color:var(--plum);border:2px solid var(--plum);font-weight:700}.slp-ch.on::before{content:"✓ "}
.rng .slp-ch{flex:1;padding:0 2px;min-width:0;font-size:14px}.rng .slp-ch.on::before{content:none}.rng-dt{display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center;margin-top:8px}.rng-dt span{font-size:14px}.rng-dt input{width:100%;height:44px;font-size:15px}
.bdy-sec{font-size:13px;font-weight:700;color:#5f5a55;letter-spacing:.05em;margin:14px 0 6px}.slp-edit{display:flex;align-items:center;gap:8px;margin-top:8px;padding:6px 6px 6px 12px;background:var(--plum-light);color:var(--plum);border-radius:10px;font-size:13px;font-weight:700}.slp-edit span{flex:1}.slp-edit .ghost{min-height:44px;font-size:14px;width:auto;padding:0 12px}
.bdy-ol{border:1px solid #d8d4ce;border-radius:12px;overflow:hidden}.bdy-or{display:flex;align-items:center;gap:6px;min-height:52px;padding:4px 6px 4px 12px;border-top:1px solid #f7f1e5;background:#fff}.bdy-or:first-child{border-top:none}.bdy-or b{flex:1;font-size:16px;min-width:0;overflow-wrap:anywhere}.bdy-or small{color:#5f5a55;font-size:12px;font-weight:400;margin-left:4px}
.bdy-ib{min-width:44px;min-height:44px;border-radius:10px;background:#f7f1e5;color:#2f2a26;border:none;font-size:16px;padding:0}.bdy-ib.dim{opacity:.35}
.bdy-tag{white-space:nowrap;display:inline-block;font-size:11px;padding:2px 6px;border-radius:8px;background:#ece4f0;color:#5b3a6b;margin-left:6px;font-weight:600}
.bdy-add{border:1px dashed #a9a59c;border-radius:12px;padding:10px 12px;margin-top:8px}.bdy-add input{height:44px;width:100%;margin-top:6px}
.bdy-stats{display:flex;gap:8px;margin:10px 0 4px}.bdy-stats>div{flex:1;background:#f7f1e5;border-radius:12px;padding:8px 6px;text-align:center;min-width:0}.bdy-stats small{display:block;font-size:12px;color:#5f5a55}.bdy-stats b{font-size:18px;color:#2f2a26}
.bdy-diff{font-size:14px;color:#2f2a26;background:#f7f1e5;border-radius:10px;padding:8px 12px;margin:6px 0}.bdy-avg{font-size:14px;color:#2f2a26;margin:12px 2px 4px}
.bdy-lr{display:flex;align-items:center;gap:8px;min-height:52px;border-bottom:1px solid #f7f1e5;padding:4px 0;width:100%;background:transparent;color:#2f2a26;border-radius:0;border-left:none;border-right:none;border-top:none;text-align:left}.bdy-lr .d{width:56px;font-weight:700;color:#2f2a26}.bdy-lr .v{flex:1;font-size:13px;color:#5f5a55;line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}.bdy-lr .ch{color:#8a8580;font-size:18px;padding:0 6px}
.bdy-fold{display:flex;align-items:center;min-height:52px;width:100%;background:transparent;color:#2f2a26;border:none;border-radius:0;text-align:left;padding:0}.bdy-fold .ch{color:#8a8580;font-size:18px}.bdy-leg{display:flex;gap:14px;font-size:12px;color:#5f5a55;margin:0 0 2px;flex-wrap:wrap}
.bdy-err{color:#a33a2a;font-size:12px;margin-top:4px}
.bdy-ov{position:fixed;inset:0;background:rgba(47,42,38,.45);display:flex;align-items:center;justify-content:center;z-index:60}.bdy-ov .card{width:min(320px,86vw);margin:0}.bdy-danger{background:#a33a2a;color:#fff}`;
  function injectCss() { if (document.getElementById('bdy-css')) return; const s = document.createElement('style'); s.id = 'bdy-css'; s.textContent = CSS; document.head.appendChild(s); }

  const D_ = () => defsOf(S.save), fields = () => fieldsOf(S.save);
  const lbl = d => d.name + (d.unit ? ' ' + d.unit : '');
  const num = (v, d) => rnd(v, d.dp) + (d.unit ? ' ' + d.unit : '');
  let draft = {}, view = null, picking = false;
  let day = 'today', otherOpen = false, editing = null, edraft = {}, logOpen = false, logN = 5, numsOpen = false;
  let rng = 30, rcustom = null, dlg = null, addName = '', addUnit = '', addErr = '', minWarn = false;
  const hideToast = () => { try { toast.q = []; toastNext(); } catch (e) { /* 沒有 toast 就算了 */ } };   // 開確認框時，還沒消失的 toast 先收掉

  const todayDs = () => S.today, ydDs = () => addDays(S.today, -1);
  const dayDs = () => day === 'today' ? todayDs() : day === 'yest' ? ydDs() : day;
  const recOf = ds => { const m = S.save['body:' + ds.slice(0, 7)]; return (m && m.d && m.d[ds.slice(8, 10)]) || null; };
  function putRec(ds, r) {   // 本機先改：r 是 null 就刪那天
    const mk = 'body:' + ds.slice(0, 7), m = S.save[mk] || { d: {} }, d = Object.assign({}, m.d || {});
    if (r) d[ds.slice(8, 10)] = r; else delete d[ds.slice(8, 10)];
    if (Object.keys(d).length) S.save[mk] = { d }; else delete S.save[mk];
    return mk;
  }
  function sendRec(ds, r) { queueSave('body:' + ds.slice(0, 7), 'saveBody', ds, r); flush().catch(() => {}); }   // 馬上送：同一個月的兩天（補記＋今天）不能被合併成一筆
  function commitCfg() { const c = cfgOf(S.save); queueSave('bodyCfg', 'saveBodyCfg', { fields: fields(), custom: c.custom || {} }); }
  const rangeNow = () => root.SleepMod ? SleepMod.core.rangeFix(rcustom || rng, S.today) : { from: addDays(S.today, -29), to: S.today, days: 30, custom: false };

  function inputs(fs, vals) {
    const D = D_();
    return `<div class="bdy-grid">${fs.map(f => { const d = D[f]; return `<div><label>${esc(lbl(d))}</label><input inputmode="decimal" placeholder="—" value="${vals[f] == null ? '' : esc(vals[f])}" onchange="BodyMod.${editing ? 'eset' : 'set'}('${f}',this.value)"></div>`; }).join('')}</div>`;
  }
  function recCard() {
    const ds = dayDs(), other = day !== 'today' && day !== 'yest', T = todayDs();
    let h = `<div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 class="tf" style="flex:1;margin:0">📏 身體測量</h3><button class="ghost" style="min-height:44px;padding:0 12px;font-size:14px;width:auto" onclick="BodyMod.pickOpen()">⚙️ 項目</button></div><div class="muted">想量的時候再記，不用每天。在 App 裡只有你自己看得到。</div>
<div class="slp-chips" style="margin:10px 0 2px"><button class="slp-ch${day === 'today' ? ' on' : ''}" onclick="BodyMod.day('today')">今天</button><button class="slp-ch${day === 'yest' ? ' on' : ''}" onclick="BodyMod.day('yest')">昨天</button><button class="slp-ch${other ? ' on' : ''}" onclick="BodyMod.day('other')">${other ? mdOf(ds) : '📅 其他天'}</button></div>`;
    if (otherOpen || other) h += `<div style="margin-top:8px"><input type="date" value="${other ? day : ''}" min="${addDays(T, -365)}" max="${T}" style="width:100%;height:48px;font-size:16px" onchange="BodyMod.pickDay(this.value)"></div><div class="muted" style="font-size:12px;margin:4px 0 8px">最近 12 個月內的都可以補記。選到已經記過的日子，會打開那天的紀錄，可以改或刪。</div>`;
    if (other) h += `<div class="slp-edit"><span>✏️ 正在補記 ${mdOf(ds)}（${WK[new Date(ds + 'T12:00:00').getDay()]}）</span><button class="ghost" onclick="BodyMod.day('today')">回到今天</button></div>`;
    if (other && dayDiff(ds, T) >= LATE_DAYS) h += `<div class="muted" style="font-size:13px;margin:6px 2px 8px">14 天以前的日子，補記只記錄、不算綠點。</div>`;
    h += inputs(fields(), draft) + `<div style="margin-top:10px"><button style="width:100%" onclick="BodyMod.save()">記下來</button></div>`;
    h += `<button class="bdy-fold" style="border-top:1px solid #f7f1e5;margin-top:10px" onclick="BodyMod.logToggle()" aria-expanded="${logOpen}"><b style="flex:1;font-size:15px">🗒️ 最近的紀錄</b><span class="muted" style="font-size:13px;margin-right:6px">補記、修改</span><span class="ch">${logOpen ? '⌃' : '›'}</span></button>`;
    if (logOpen) {
      const days = allDays(S.save).slice().reverse(), D = D_(), order = Object.keys(D);
      h += days.length ? `<div>${days.slice(0, logN).map(([ds2, r]) => `<button class="bdy-lr" onclick="BodyMod.edit('${ds2}')"><span class="d">${mdOf(ds2)}</span><span class="v">${order.filter(id => r[id] != null).map(id => esc(D[id].name + ' ' + r[id])).join('・')}</span><span class="ch">›</span></button>`).join('')}</div>${days.length > logN ? `<div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.more()">看更早的紀錄</button></div>` : ''}` : `<div class="muted" style="margin-top:6px">記過的日子會列在這裡。</div>`;
    }
    return h + '</div>';
  }
  function chartCard() {
    const D = D_(), fs = fields(); if (!fs.includes(view)) view = fs[0];
    if (!allDays(S.save).length) return '';
    const sm = root.SleepMod && SleepMod.core, R = rangeNow(), d = D[view];
    const pts = pointsRange(S.save, view, R.from, R.to), st = stats(S.save, view, R.from, R.to, S.today);
    let h = `<div class="card"><h3 class="tf">📈 變化</h3>${fs.length > 1 ? `<div id="bdy-fchips" class="slp-chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px">${fs.map(f => `<button class="slp-ch${f === view ? ' on' : ''}" onclick="BodyMod.vf('${f}')">${esc(D[f].name)}</button>`).join('')}</div>` : `<div class="muted">${esc(d.name)}</div>`}`;
    if (sm) h += sm.rangeHtml(rcustom || rng, [[30, '1 個月'], [90, '3 個月'], [180, '半年']], 'BodyMod.rv', S.today);
    if (pts.length >= 2 && sm) {
      const avg = movAvg(S.save, view, R.from, R.to), vs = pts.map(p => p.v).concat(avg.filter(a => a.v != null).map(a => a.v));
      const lo = Math.floor(Math.min(...vs) - 1), maxTicks = numsOpen ? 4 : 3, step = Math.max(1, Math.ceil((Math.ceil(Math.max(...vs) + 1) - lo) / (maxTicks - 1))), hi = lo + step * Math.ceil((Math.ceil(Math.max(...vs) + 1) - lo) / step);   // 圖矮時最多 3 個刻度、展開後 4 個（美術 12/20）
      const W = Math.min(((document.getElementById('app') || document.body).clientWidth || 360) - 56, 330), L = 14 + 8 * Math.max(String(lo).length, String(hi).length);
      h += `<div style="margin-top:8px">${sm.svgLine(pts, { lo, hi, step, dots: pts.length <= 40, h: numsOpen ? 120 : 74, w: W, L, avg, ends: R.custom || pts.length < 3 })}</div><div class="bdy-leg"><span><span style="display:inline-block;width:16px;border-top:2px solid var(--plum);vertical-align:middle"></span> 每次記的</span><span><span style="display:inline-block;width:16px;border-top:2.5px dashed var(--fuji,#8a6fa8);vertical-align:middle"></span> 7 天平均</span></div>`;
    } else h += `<div class="muted" style="padding:14px 0">${pts.length ? '有兩次以上的紀錄，這裡會畫出線。' : '這段時間沒有紀錄。'}</div>`;
    h += `<button class="bdy-fold" style="border-top:1px solid #f7f1e5;margin-top:6px;min-height:48px" onclick="BodyMod.nums()" aria-expanded="${numsOpen}"><b style="flex:1;font-size:15px">看數字</b><span class="muted" style="font-size:13px;margin-right:6px">最新、最高、最低、平均、匯出</span><span class="ch">${numsOpen ? '⌃' : '›'}</span></button>`;
    if (numsOpen) {
      if (st) {
        h += `<div class="bdy-stats"><div><small>最新</small><b>${esc(String(rnd(st.latest.v, d.dp)))}</b><small>${mdOf(st.latest.ds)}</small></div>${st.n > 1 ? `<div><small>最高</small><b>${esc(String(rnd(st.hi.v, d.dp)))}</b><small>${mdOf(st.hi.ds)}</small></div><div><small>最低</small><b>${esc(String(rnd(st.lo.v, d.dp)))}</b><small>${mdOf(st.lo.ds)}</small></div>` : ''}</div>`;
        if (st.avg7 != null) h += `<div class="bdy-avg">最近 7 天平均：<b>${esc(num(st.avg7, d))}</b></div>`;
        if (st.base) { const df = rnd(st.diff, d.dp); h += `<div class="bdy-diff">和 ${mdOf(st.base.ds)}（${esc(num(st.base.v, d))}）比：<b style="white-space:nowrap">${df === 0 ? '一樣' : (df > 0 ? '+' : '−') + esc(num(Math.abs(df), d))}</b></div>`; }
      }
      h += `<div class="muted" style="font-size:12px">只跟自己的過去比。</div><div style="margin-top:10px"><button class="ghost" style="width:100%" onclick="BodyMod.exportCsv()">⬇️ 匯出成 CSV 檔</button></div>`;
    }
    return h + '</div>';
  }
  function pickCard() {
    const D = D_(), fs = fields(), free = Object.keys(D).filter(id => !fs.includes(id)), cu = cfgOf(S.save).custom || {}, usedIds = Object.keys(D).filter(id => D[id].custom), left = CUSTOM_IDS.length - usedIds.length;
    let h = `<div class="card"><h3 class="tf">📏 身體測量</h3><div class="muted">想量的時候再記，不用每天。在 App 裡只有你自己看得到。</div><div class="bdy-sec">正在記的（照這個順序排）</div><div class="bdy-ol">${fs.map((f, i) => `<div class="bdy-or"><b>${esc(D[f].name)}<small>${esc(D[f].unit)}</small>${D[f].custom ? '<span class="bdy-tag">自訂</span>' : ''}</b><button class="bdy-ib${i === 0 ? ' dim' : ''}" aria-label="往上" onclick="BodyMod.mv('${f}',-1)">↑</button><button class="bdy-ib${i === fs.length - 1 ? ' dim' : ''}" aria-label="往下" onclick="BodyMod.mv('${f}',1)">↓</button><button class="bdy-ib${fs.length === 1 ? ' dim' : ''}" aria-label="不記這項" onclick="BodyMod.rm('${f}')">✕</button></div>`).join('')}</div>
<div class="muted" style="font-size:12px;margin-top:4px${minWarn ? ';color:#a33a2a;font-weight:700' : ''}">至少留一項。拿掉的項目，以前記的數字還在。</div>`;
    if (usedIds.length) h += `<div style="margin-top:6px"><button class="ghost" style="width:100%;font-size:14px" onclick="BodyMod.delAsk()">🗑️ 刪掉自訂項目和它的紀錄…</button></div>`;
    if (free.length) h += `<div class="bdy-sec">還可以加</div><div class="slp-chips">${free.map(f => `<button class="slp-ch" onclick="BodyMod.add('${f}')">＋ ${esc(D[f].name)}${D[f].custom ? '（自訂）' : ''}</button>`).join('')}</div>`;
    if (left > 0) h += `<div class="bdy-add"><b style="font-size:15px">＋ 自己加一項</b><span class="muted" style="font-size:12px">（還可以加 ${left} 項）</span><input maxlength="12" placeholder="名字（最多 6 個字）" value="${esc(addName)}" onchange="BodyMod.addIn('n',this.value)">${addErr === 'n' ? '<div class="bdy-err" role="alert">名字要 1 到 6 個字，不能有 < 或 >。</div>' : ''}<input maxlength="12" placeholder="單位（可以不填）" value="${esc(addUnit)}" onchange="BodyMod.addIn('u',this.value)">${addErr === 'u' ? '<div class="bdy-err" role="alert">單位最多 4 個字，不能有 < 或 >。</div>' : ''}<div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.addCustom()">加進去</button></div></div>`;
    return h + `<div style="margin-top:14px"><button style="width:100%" onclick="BodyMod.pickDone()">選好了</button></div></div>`;
  }
  function editCard() {
    const D = D_(), r = recOf(editing) || {}, fs = fields().concat(Object.keys(D).filter(id => r[id] != null && !fields().includes(id)));
    return `<div class="card"><h3 class="tf">✏️ ${mdOf(editing)} 的紀錄</h3>${inputs(fs, edraft)}<div style="margin-top:10px"><button style="width:100%" onclick="BodyMod.editSave()">改好了</button></div><div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.delDayAsk()">刪掉這天的紀錄</button></div><div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.editEnd()">取消</button></div></div>`;
  }
  function overlay() {
    if (!dlg) return '';
    const D = D_(), mk = (title, body, ok, no, danger) => `<div class="bdy-ov"><div class="card"><h3 class="tf" style="margin-top:0">${title}</h3><div style="font-size:15px;line-height:1.6;color:#2f2a26">${body}</div><div style="margin-top:14px"><button class="${danger === false ? '' : 'bdy-danger'}" style="width:100%" onclick="BodyMod.dlgYes()">${ok}</button></div><div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.dlgNo()">${no}</button></div></div></div>`;
    if (dlg.k === 'which') return `<div class="bdy-ov"><div class="card"><h3 class="tf" style="margin-top:0">要刪掉哪一項？</h3>${Object.keys(D).filter(id => D[id].custom).map(id => `<div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.delPick('${id}')">${esc(D[id].name)}</button></div>`).join('')}<div style="margin-top:8px"><button class="ghost" style="width:100%" onclick="BodyMod.dlgNo()">取消</button></div></div></div>`;
    if (dlg.k === 'day') {
      const r = recOf(dlg.ds) || {}, ids = Object.keys(D).filter(id => r[id] != null), list = ids.length <= 3 ? ids.map(id => esc(D[id].name) + ' ' + esc(num(r[id], D[id]))).join('、') : '這天記的 ' + ids.length + ' 項數字';
      return mk(`🗑️ 刪掉 ${mdOf(dlg.ds)} 的紀錄？`, (ids.length <= 3 ? '這天記的' + list : list) + '會一起刪掉，那天的 +10 綠點也會一起拿掉。<br>刪了就不能復原。', '刪掉', '取消');
    }
    const d = D[dlg.id]; if (!d) return '';
    const n = allDays(S.save).filter(([, r]) => r[dlg.id] != null).length, nm = esc(d.name);
    if (dlg.k === 'c1') return mk(`🗑️ 刪掉「${nm}」？`, n ? `「${nm}」這一項，和以前記的 ${n} 筆${nm}數字，都會一起刪掉。<br>刪了就不能復原。` : `「${nm}」這一項會刪掉。<br>刪了就不能復原。`, '刪掉', '取消');
    return mk('再確認一次', n ? `真的要刪掉「${nm}」和它的 ${n} 筆紀錄嗎？` : `真的要刪掉「${nm}」嗎？`, '確定刪掉', '不刪了');
  }

  function page() {
    injectCss();
    if (picking) return pickCard() + overlay();
    if (editing) return editCard() + overlay();
    return recCard() + chartCard() + overlay();
  }
  root.BodyMod = {
    page, core,
    set(f, v) { draft[f] = v; },
    eset(f, v) { edraft[f] = v; },
    day(k) { if (k === 'other') { otherOpen = true; if (day === 'today' || day === 'yest') { render(); } return; } day = k; otherOpen = false; draft = {}; render(); },
    pickDay(v) {
      if (!isDs(v) || v > todayDs() || v < addDays(todayDs(), -365)) return toast('最近 12 個月內的才能補記');
      if (v === todayDs()) return root.BodyMod.day('today'); if (v === ydDs()) return root.BodyMod.day('yest');
      if (recOf(v)) return root.BodyMod.edit(v);
      day = v; draft = {}; render();
    },
    edit(ds) { editing = ds; edraft = {}; const r = recOf(ds) || {}; Object.keys(r).forEach(f => { edraft[f] = r[f]; }); render(); window.scrollTo(0, 0); },
    editEnd() { editing = null; edraft = {}; render(); },
    editSave() {
      const D = D_(), ds = editing, old = recOf(ds) || {}, r = Object.assign({}, old);
      for (const f of Object.keys(edraft)) {
        if (!D[f]) continue;
        if (edraft[f] === '' || edraft[f] == null) { delete r[f]; continue; }
        const n = Number(edraft[f]); if (!isFinite(n)) return toast('這個數字看起來不對，再看一次'); r[f] = n;
      }
      if (!Object.keys(r).length) return toast('至少留一個數字；要刪掉這天，請按「刪掉這天的紀錄」');
      putRec(ds, r); sendRec(ds, r); editing = null; edraft = {}; toast('改好了'); render();
    },
    delDayAsk() { hideToast(); dlg = { k: 'day', ds: editing }; render(); },
    logToggle() { logOpen = !logOpen; render(); },
    more() { logN += 10; render(); },
    nums() { numsOpen = !numsOpen; render(); },
    vf(f) { const e = document.getElementById('bdy-fchips'), sl = e ? e.scrollLeft : 0; view = f; render(); fixChips(sl); },
    rv(t, v) {   // 區間：r 選期間；rc 自訂；rf／rt 改自訂的「從」「到」（算法在 mod_sleep 的 rangeFix）
      const sm = SleepMod.core, T = S.today;
      if (t === 'r') { rng = v; rcustom = null; }
      else if (t === 'rc') rcustom = { from: addDays(T, -(rng - 1)), to: T };
      else if ((t === 'rf' || t === 'rt') && isDs(v)) { const R = sm.rangeFix(rcustom, T); rcustom = sm.rangeFix(t === 'rf' ? { from: v, to: R.to < v ? v : R.to } : { from: R.from > v ? v : R.from, to: v }, T); }
      render();
    },
    pickOpen() { picking = true; render(); },
    mv(f, n) { const fs = fields(), i = fs.indexOf(f), j = i + n; if (i < 0 || j < 0 || j >= fs.length) return; [fs[i], fs[j]] = [fs[j], fs[i]]; S.save.bodyCfg = Object.assign({}, cfgOf(S.save), { fields: fs }); commitCfg(); render(); },
    rm(f) { const fs = fields(); if (fs.length <= 1) { minWarn = true; render(); clearTimeout(root.BodyMod._mw); root.BodyMod._mw = setTimeout(() => { minWarn = false; if (picking) render(); }, 2000); return; }   // 擋下時不用 toast，把清單下那行說明改成紅棕粗字 2 秒（美術 12/20）
     S.save.bodyCfg = Object.assign({}, cfgOf(S.save), { fields: fs.filter(x => x !== f) }); commitCfg(); render(); },
    add(f) { const fs = fields(); if (!fs.includes(f)) { S.save.bodyCfg = Object.assign({}, cfgOf(S.save), { fields: fs.concat(f) }); commitCfg(); } render(); },
    pick(f) { return fields().includes(f) ? root.BodyMod.rm(f) : root.BodyMod.add(f); },
    addIn(k, v) { if (k === 'n') addName = v; else addUnit = v; addErr = ''; },
    addCustom() {
      const name = cleanText(addName, 1, 6), unit = addUnit === '' ? '' : cleanText(addUnit, 0, 4);
      if (name == null) { addErr = 'n'; return render(); }
      if (unit == null) { addErr = 'u'; return render(); }
      const cu = Object.assign({}, cfgOf(S.save).custom || {}), id = CUSTOM_IDS.find(x => !cu[x]);
      if (!id) return toast('自訂最多 3 項；不用的可以刪掉');
      cu[id] = { name, unit, dp: 1 }; S.save.bodyCfg = Object.assign({}, cfgOf(S.save), { custom: cu, fields: fields().concat(id) });
      addName = addUnit = ''; addErr = ''; commitCfg(); render();
    },
    delAsk() { hideToast(); const ids = Object.keys(D_()).filter(id => D_()[id].custom); if (!ids.length) return; if (ids.length === 1) { dlg = { k: 'c1', id: ids[0] }; } else dlg = { k: 'which' }; render(); },
    delPick(id) { hideToast(); dlg = { k: 'c1', id }; render(); },
    dlgNo() { dlg = null; render(); },
    dlgYes() {
      const d = dlg; if (!d) return;
      if (d.k === 'c1') { hideToast(); dlg = { k: 'c2', id: d.id }; return render(); }
      if (d.k === 'day') { putRec(d.ds, null); sendRec(d.ds, null); dlg = null; editing = null; edraft = {}; toast('刪掉了'); return render(); }
      if (d.k === 'c2') {   // 連同紀錄一起刪：後端 saveBodyCfg 的 drop 會清掉各月份的這個欄位；本機同步清
        const id = d.id, c = cfgOf(S.save), cu = Object.assign({}, c.custom || {}); delete cu[id];
        allDays(S.save).forEach(([ds, r]) => { if (r[id] != null) { const r2 = Object.assign({}, r); delete r2[id]; putRec(ds, Object.keys(r2).length ? r2 : null); } });
        const fs = fields().filter(x => x !== id); S.save.bodyCfg = { fields: fs.length ? fs : ['w'], custom: cu };
        queueSave('bodyCfg', 'saveBodyCfg', { fields: S.save.bodyCfg.fields, custom: cu, drop: [id] }); dlg = null; toast('刪掉了'); return render();
      }
      if (d.k === 'which') return;
    },
    pickDone() { picking = false; commitCfg(); render(); },
    save() {
      const D = D_(), ds = dayDs(), r = {};
      Object.keys(draft).forEach(f => { if (D[f] && draft[f] !== '' && draft[f] != null) r[f] = Number(draft[f]); });
      if (!Object.keys(r).length) return toast('請先填一個數字');
      if (Object.values(r).some(v => !isFinite(v))) return toast('這個數字看起來不對，再看一次');
      const old = recOf(ds), first = !old, merged = Object.assign({}, old || {}, r);
      if (first && dayDiff(ds, todayDs()) >= LATE_DAYS) merged.late = 1;   // 和後端同一規則（後端才算數）
      putRec(ds, merged); sendRec(ds, merged); draft = {};
      toast(first && dayDiff(ds, todayDs()) < LATE_DAYS ? '📏 記好了，+10 綠點' : '📏 記好了');   // 文案 364：當天第一次記才寫 +10 綠點（補記也算）
      if (day !== 'today' && day !== 'yest') { day = 'today'; otherOpen = false; }
      render();
    },
    async exportCsv() {
      const sm = root.SleepMod && SleepMod.core, R = rcustom && sm ? sm.rangeFix(rcustom, S.today) : null, text = csv(S.save, R && R.from, R && R.to), name = 'body_' + S.today + '.csv';
      try { const f = new File(['﻿' + text], name, { type: 'text/csv' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const w = window.open('', '_blank'); if (w) { w.document.title = name; const pre = w.document.createElement('pre'); pre.textContent = text; w.document.body.appendChild(pre); } else toast('手機擋下了新分頁，請允許後再試一次');
    }
  };
  // 掛點（P2 設計 §2b）：只登記畫面；分頁、入口列由 family.js 照模組表產生
  /* BACK_WALK_v1 */ const viewBody = () => `${window.subBackBar ? subBackBar('', true) : ''}` + (setTimeout(fixChips, 0), root.BodyMod.page()) + `${window.subBackBar ? subBackBar('', false) : ''}`;
  root.BodyMod.pageView = viewBody; if (root.MOD_VIEWS) root.MOD_VIEWS.body = viewBody;
})(typeof window !== 'undefined' ? window : globalThis);
