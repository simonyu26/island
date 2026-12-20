/* 健康模組：身體測量（body）。2026-11-02 定樣；她的島「跟大人一樣」，範本預設不開。
 * 想量才記，不每天出現、不提示、不進任何週報月報；只跟自己的過去比。樣式 .bdy- 前綴，顏色只寫色票變數。
 * 共用 mod_sleep.js 的 svgLine（loader 依 needs 先載 sleep；沒有時用自己的簡化版）。 */
(function (root) {
  'use strict';
  const FIELDS = [
    ['w', '體重', 'kg'], ['fat', '體脂率', '%'], ['mus', '骨骼肌', '%'], ['visc', '內臟脂肪', ''], ['age', '身體年齡', '歲'],
    ['bmr', '代謝率', 'kcal'], ['sys', '收縮壓', ''], ['dia', '舒張壓', ''], ['pulse', '脈搏', '']
  ];
  const NAME = Object.fromEntries(FIELDS.map(f => [f[0], f[1]]));
  /** 某欄位的時間序列（只取有量的那幾天） */
  function points(save, f, endDs, days) {
    const out = [], end = new Date(endDs + 'T12:00:00'), start = new Date(end); start.setDate(start.getDate() - days + 1);
    Object.keys(save).filter(k => /^body:\d{4}-\d{2}$/.test(k)).sort().forEach(k => {
      const d = (save[k] && save[k].d) || {};
      Object.keys(d).sort().forEach(day => {
        const ds = k.slice(5) + '-' + day, t = new Date(ds + 'T12:00:00');
        if (t >= start && t <= end && d[day][f] != null) out.push({ ds, v: d[day][f] });
      });
    });
    return out;
  }
  function csv(save) {
    const rows = [['日期'].concat(FIELDS.map(f => f[1]))];
    Object.keys(save).filter(k => /^body:\d{4}-\d{2}$/.test(k)).sort().forEach(k => {
      const d = (save[k] && save[k].d) || {};
      Object.keys(d).sort().forEach(day => rows.push([k.slice(5) + '-' + day].concat(FIELDS.map(f => d[day][f[0]] == null ? '' : d[day][f[0]]))));
    });
    return rows.map(r => r.join(',')).join('\n');
  }
  const core = { FIELDS, points, csv };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  const CSS = `.bdy-grid{display:flex;flex-wrap:wrap;gap:8px}.bdy-grid>div{width:94px}.bdy-grid input{width:100%;height:44px}/* BODY_FIX_A_v1：選項三態自己帶（睡眠頁才有的 .slp-ch 沒先載入時，選項會是預設的深色） */.slp-chips{display:flex;flex-wrap:wrap;gap:8px}.slp-ch{white-space:nowrap;min-height:44px;padding:0 10px;border-radius:12px;background:var(--washi,#fffdf8);color:var(--ink);border:1px solid var(--line-strong,#5f5a55);font-weight:400}.slp-ch.on{background:var(--plum-light);color:var(--plum);border:2px solid var(--plum);font-weight:700}.slp-ch.on::before{content:"✓ "}`;
  function injectCss() { if (document.getElementById('bdy-css')) return; const s = document.createElement('style'); s.id = 'bdy-css'; s.textContent = CSS; document.head.appendChild(s); }
  const fields = () => ((S.save.bodyCfg && S.save.bodyCfg.fields) || ['w']).filter(f => NAME[f]);
  let draft = {}, view = null, picking = false;

  function page() {
    injectCss();
    const fs = fields(); if (!fs.includes(view)) view = fs[0];
    let h = `<div class="card"><h3 class="tf">📏 身體測量</h3><div class="muted">想量的時候再記，不用每天。在 App 裡只有你自己看得到。</div>`;
    if (picking) {
      h += `<label>要記哪幾項</label><div class="slp-chips">${FIELDS.map(f => `<button class="slp-ch${fs.includes(f[0]) ? ' on' : ''}" onclick="BodyMod.pick('${f[0]}')">${f[1]}</button>`).join('')}</div>
<div style="margin-top:12px"><button style="width:100%" onclick="BodyMod.pickDone()">選好了</button></div></div>`;
      return h;
    }
    h += `<div class="bdy-grid">${fs.map(f => { const u = FIELDS.find(x => x[0] === f)[2]; return `<div><label>${NAME[f]}${u ? ' ' + u : ''}</label><input inputmode="decimal" placeholder="—" value="${draft[f] == null ? '' : esc(draft[f])}" onchange="BodyMod.set('${f}',this.value)"></div>`; }).join('')}</div>
<div style="margin-top:10px"><button class="ghost" style="width:100%" onclick="BodyMod.pickOpen()">⚙️ 選要記哪幾項</button></div>
<div style="margin-top:10px"><button style="width:100%" onclick="BodyMod.save()">記下來</button></div>`;
    const pts = points(S.save, view, S.today, 180);
    if (pts.length >= 2) {
      const vs = pts.map(p => p.v), lo = Math.floor(Math.min(...vs) - 1), hi = Math.ceil(Math.max(...vs) + 1);
      const line = root.SleepMod && SleepMod.core.svgLine;
      h += fs.length > 1   // 美術 12/10：只有一項時不做選擇鈕，改小標題；圖與鈕之間留 8px
        ? `<label style="font-weight:700;color:var(--ink)">變化</label><div class="slp-chips" style="margin-bottom:8px">${fs.map(f => `<button class="slp-ch${f === view ? ' on' : ''}" onclick="BodyMod.view('${f}')">${NAME[f]}</button>`).join('')}</div>`
        : `<label style="font-weight:700;color:var(--ink);margin-bottom:8px">變化：${NAME[view]}</label>`;
      h += `${line ? line(pts, { lo, hi, step: Math.max(1, Math.ceil((hi - lo) / 3)), dots: pts.length <= 40, h: 140 }) : ''}<div class="muted">只跟自己的過去比。</div>`;
    }
    return h + '</div>';
  }
  root.BodyMod = {
    page, core,
    set(f, v) { draft[f] = v; },
    view(f) { view = f; render(); },
    pickOpen() { picking = true; render(); },
    pick(f) { const fs = fields(); S.save.bodyCfg = { fields: fs.includes(f) ? fs.filter(x => x !== f) : fs.concat(f) }; render(); },
    pickDone() { const c = { fields: fields().length ? fields() : ['w'] }; S.save.bodyCfg = c; queueSave('bodyCfg', 'saveBodyCfg', c); picking = false; render(); },
    save() {
      const r = {}; Object.keys(draft).forEach(f => { if (draft[f] !== '' && draft[f] != null) r[f] = Number(draft[f]); });
      if (!Object.keys(r).length) return toast('請先填一個數字');
      if (Object.values(r).some(v => !isFinite(v))) return toast('這個數字看起來不對，再看一次');
      const mk = 'body:' + S.today.slice(0, 7), m = S.save[mk] || { d: {} };
      S.save[mk] = { d: Object.assign({}, m.d, { [S.today.slice(8, 10)]: Object.assign({}, (m.d || {})[S.today.slice(8, 10)] || {}, r) }) };
      queueSave(mk, 'saveBody', S.today, S.save[mk].d[S.today.slice(8, 10)]); draft = {}; toast('📏 記好了'); render();
    },
    exportCsv() { return csv(S.save); }
  };
  // 掛點（P2 設計 §2b）：只登記畫面；分頁、入口列由 family.js 照模組表產生
  /* BACK_WALK_v1 */ const viewBody = () => `${window.subBackBar ? subBackBar('', true) : ''}` + root.BodyMod.page() + `${window.subBackBar ? subBackBar('', false) : ''}`;
  root.BodyMod.view = viewBody; if (root.MOD_VIEWS) root.MOD_VIEWS.body = viewBody;
})(typeof window !== 'undefined' ? window : globalThis);
