/* 實實島：家人島（列島，做法 B）的前端
 * 只有家人用家人碼按「🏝️ 我的島」才載入（Index.html 的 load），她打開 App 不會下載這個檔。
 * 家人島和她的島用同一套畫面：計畫、每天記錄、每週確認、運動、我的家、商店都照舊，只換掉這幾件事：
 *   - 五條街換成家人自己訂的方向（最多 5 個），SUBJECT_NAME、SUBJ_IC、SUBJECTS 在 apply() 裡改成方向的名字和圖示；
 *   - 會考專用的東西都收起來：大考、燈塔、挑戰與故事任務、紙船、AI 的每日訊息、智慧島、書店、屋台、衛星小島；
 *   - 開島與修改方向用這裡的 ownSetup（同意「誰看得到什麼」、島名、島主夥伴、方向與項目、商店）。
 * 後端只開 Family.gs 的 OWN_API 白名單，前端叫到別的函式會被 Index.html 的 call 擋下來。
 */
(function () {
  window.lightWordLater = async function () {};   // 家人島沒有燈塔：確認這週以後不請守燈人寫話（不然會跳「你的島還沒有這個功能」）
  const SLOT = ['國', '英', '數', '自', '社'];
  const KEEP_BOARD = ['plan', 'walk'], KEEP_PLACE = ['home', 'walk', 'main', 'garden', 'wisdom'];   // wisdom：2c-1
  const DIR_IC = ['🔤', '📚', '💼', '🥗', '🏃', '🎨', '🎹', '🧺', '🌱', '🧘', '🍳', '💰', '🗣️', '✍️', '🧠', '⭐'];
  const SUGGEST = [
    { name: '外語', ic: '🔤', items: ['單字 15 分鐘', '聽一集 podcast'] },
    { name: '閱讀', ic: '📚', items: ['讀 20 頁'] },
    { name: '工作', ic: '💼', items: ['整理待辦', '學一個新工具'] },
    { name: '健康', ic: '🥗', items: ['十一點前睡', '喝夠水'] },
    { name: '家務', ic: '🧺', items: ['整理一個抽屜'] },
    { name: '興趣', ic: '🎨', items: ['練習 30 分鐘'] }];
  const MAX_DIRS = 5, MAX_ITEMS = 6;
  const RAW = { 國: 0, 英: 1, 數: 2, 自然: 3, 社會: 4 };   // 後端給的項目科目（方向的位置）
  const GROUP0 = Object.assign({}, GROUP);

  function isle() { return (S && S.save && S.save.isle) || null; }
  function liveDirs() { return ((isle() && isle().dirs) || []).filter(d => !d.off); }

  /** 每次畫面前呼叫：把五條街換成這座島的方向，收起會考專用的看板與地方 */
  // 家人島走得到的分頁（白名單，工程顧問 10/26）：不在這裡的分頁一律回到島上；主線新加的分頁預設不會出現在家人島，要開放再加進來，後端 OWN_API 也要有對應的函式
  const OWN_TABS = ['home', 'mail', 'house', 'walk', 'moveStop', 'focus', 'plan', 'pick', 'confirm', 'shop', 'coins', 'more', 'guide', 'setup', 'keeper', 'kizuna', 'mainisle', 'garden', 'isle', 'isleNew', 'wisdom', 'whut', 'wlesson', 'famvisit'];   // famvisit：互訪   // wisdom、whut、wlesson：2c-1   // garden、isle、isleNew：2b-1
  // 家人島畫得出來的卡片（白名單）：Index.html 用 card('key', html) 包起來的卡片，key 不在這裡就不畫；要開放新卡片時把 key 加進來，後端 OWN_API 也要有對應的函式
  //   不在這裡、家人島看不到的：diaryShare（日めくり的分享按鈕，等拜訪家人島那一版）、link（跨科連結）、lightWord（燈塔的話）、adv（學習顧問）、keeperImg（管理員上傳圖片）、hallLink（v2.44 我的家去音樂廳的按鈕，家人島沒有音樂廳）
  const OWN_CARDS = ['diaryShare', 'kairan', 'timeline', 'homeMate', 'moveArt', 'habit', 'move', 'islet', 'xpEx', 'water', 'medit', 'diary', 'news', 'version', 'famlog', 'wearShop', 'wearWork', 'wardrobe'];   // WEAR1_v1 衣物店、手作工房、衣櫃（買、做、衣櫃；家人島沒有送衣物）   // FAMVER_BTN_v1：   // water、diary：2b-1   // medit：冥想計時（MEDIT_v1）   // news、version：版本說明的兩張卡（FAM_NEWSCARDS_v1）
  window.MOD_VIEWS = window.MOD_VIEWS || {}; let MOD_LINKS = [];   // FAM_TERMS_E8_v1   // FAM_MODS_2B_v1：模組檔只做 MOD_VIEWS.<tab> = 畫面函式；MOD_LINKS 每次 apply 由開著的模組的 link 算
  let OWN_FNS_ALL = null;   // FAM_MODS_v1：index.html 和各 patch push 進 OWN_FNS 的全部，第一次 apply 時留一份，之後每次照模組重算
  // PERIODFAM_v1 寒假合宿：爸爸、媽媽、姐姐各自在しおり頁開，沒有「全家一起開」；姑姑預設不出現入口（要開就從這裡拿掉）
  // 白名單走 camp 模組（靜態 push 讓 build_mods_v5 掃得到；apply() 照模組取交集），campOn() 只會再減
  const CAMP_OFF = ['姑姑'], CAMP_TABS = ['shiori', 'night', 'campbook'], CAMP_HIDE_FAM = ['keeper', 'kzNote'];
  OWN_TABS.push('shiori', 'night', 'campbook'); OWN_CARDS.push('camp');
  function campOn() { return !!(S && S.who && CAMP_OFF.indexOf(S.who.name) < 0); }
  function campBookOn() { return campOn() && (window.modAllows || (() => false))((window.modsOf || (() => []))(S && S.save && S.save.isle), 'tabs', 'campbook'); }
  function apply() {
    b1Open();   // B1
    shopOpen();   // FAM_SHOP_v1
    wordsOpen();   // 單字出題
    b2Open();   // FAM_B2_v1 挑戰和故事
    langOpen();   // FAM_LANG_A 語言先行
    p3a1Open();   // P3A1_JW 日文單字巷
    // FAM_MODS_v1：開著的模組（mods.js 產生的表；沒載到就什麼都不開，fail-closed）；四張白名單都再和它取交集，只會更少、不會更多
    const MODS = (window.modsOf || (() => []))(S && S.save && S.save.isle), modOn = (kind, name) => (window.modAllows || (() => false))(MODS, kind, name);
    if (!OWN_FNS_ALL) OWN_FNS_ALL = OWN_FNS.slice();
    OWN_FNS.length = 0; OWN_FNS_ALL.forEach(f => { if ((window.MOD_ALWAYS || {})[f] || modOn('api', f)) OWN_FNS.push(f); });
    if (window.FamIsle) FamIsle.cards = OWN_CARDS.filter(c => modOn('cards', c)).concat(['life']);   // HEALTH_ENTRY_v1：運動健康頁的「生活小紀錄」卡（內容為空時 card() 自己不畫）
    // FAM_MODS_2B_v1：開著、且帶 file 的模組，自己的 tabs／api 併進白名單（真正的門還是後端 OWN_API ∧ modAllows_）；link 算成更多頁的入口
    { const MT = (window.MOD_TABLE && window.MOD_TABLE.modules) || {}; MOD_LINKS = [];
      MODS.forEach(id => { const m = MT[id]; if (!m || !m.file) return;
        (m.tabs || []).forEach(t => { if (!OWN_TABS.includes(t)) OWN_TABS.push(t); });
        (m.api || []).forEach(f => { if (!OWN_FNS.includes(f)) OWN_FNS.push(f); });
        if (m.link && (m.tabs || []).includes(m.link.tab)) MOD_LINKS.push({ id: id, ic: m.link.ic, name: m.link.name, tab: m.link.tab }); }); }
    /* HEALTH_ENTRY_v1：家人島的「生活小紀錄」列。睡眠、身體測量走 MOD_LINKS；喝水、吃藥看健康作息模組有沒有開 */
    window.healthLinksOwn = function () {
      const a = [], by = id => MOD_LINKS.find(l => l.id === id);
      const sl = by('sleep'), bd = by('body');
      if (sl) a.push({ ic: '💤', name: '睡眠', sub: window.healthSleepSub(), go: "modOpen('sleep','" + sl.tab + "')" });
      if (modOn('cards', 'water')) a.push({ ic: '🥤', name: '喝水', sub: window.healthWaterSub(), go: "go('house')" });
      if (modOn('api', 'saveMed')) a.push({ ic: '💊', name: '吃藥', sub: '在首頁的「今日のおつとめ」', go: "go('home')" });
      if (bd) a.push({ ic: '📏', name: '身體測量', sub: '在 App 裡只有你自己看得到', go: "modOpen('body','" + bd.tab + "')" });
      return a;
    };
    if (!OWN_TABS.includes(tab) || !modOn('tabs', tab)) { tab = 'home'; draft = {}; }
    if (!campOn()) { if (window.FamIsle) FamIsle.cards = FamIsle.cards.filter(c => c !== 'camp'); if (CAMP_TABS.includes(tab)) { tab = 'home'; draft = {}; } }   // PERIODFAM_v1
    for (let i = CAMP_HIDE.length - 1; i >= 0; i--) if (CAMP_HIDE_FAM.indexOf(CAMP_HIDE[i][0]) < 0) CAMP_HIDE.splice(i, 1);   // PERIODFAM_v1 家人島沒有島民的信、新聞、郵便受け、故事任務
    const all = (isle() && isle().dirs) || [], live = liveDirs();
    // 項目的科目換成方向的名字（計畫、確認頁的小標題用），GROUP 也加上方向名字 → 位置，經驗值和房子照位置算
    all.forEach(d => { GROUP[d.name] = SLOT[d.slot]; });
    let touched = false;
    (S.allItems || []).concat(S.items).forEach(it => { if (RAW[it.subject] != null) { const d = all.find(x => x.slot === RAW[it.subject]); if (d) { it.subject = d.name; touched = true; } } });
    if (shopOn()) touched = laneApply(all) || touched;   // FAM_SHOP_v1：分了小巷的方向，項目的科目換成「方向・小巷」
    if (touched) D = derive(S);
    SLOT.forEach((s, i) => { const d = live.find(x => x.slot === i); SUBJECT_NAME[s] = d ? d.name : '空地'; SUBJ_IC[s] = d ? d.ic : '🌾'; });
    if (live.length) SUBJECTS.splice(0, SUBJECTS.length, ...SLOT.filter((s, i) => live.some(d => d.slot === i)));
    delete SUBS['自']; delete SUBS['社'];
    for (let i = BOARD.length - 1; i >= 0; i--) if (KEEP_BOARD.indexOf(BOARD[i].key) < 0 || !modOn('board', BOARD[i].key)) BOARD.splice(i, 1);   // FAM_MODS_v1
    for (let i = PLACE_LINKS.length - 1; i >= 0; i--) if (KEEP_PLACE.indexOf(PLACE_LINKS[i].key) < 0 || !modOn('place', PLACE_LINKS[i].key)) PLACE_LINKS.splice(i, 1);
    // 打開 App 先到哪裡（10/26 決定）：家人自己在設定選「我的島」或「主島」，只在打開 App 的第一個畫面換一次
    if (!landed && D.cfg) { landed = true; if (D.cfg.landing === 'main' && tab === 'home' && mainOpen()) tab = 'mainisle'; }
  }
  let landed = false;

  // ---------- 收起來的東西 ----------
  const kairan0 = window.kairanCard;   // FAM_COMMON2_v1：島民每天的信開著才用回去
  window.kairanCard = () => '';
  // 衛星小島（isletCard）2b-1 起開放：商店照她的畫
  // ---------- 智慧島（2c-1 最小版）：FAM_WISDOM 開了才有；成人版課文由 Index.html 的 wisdomAdult() 載入 ----------
  window.wisdomOn = () => !!(S && S.wisdomOk);
  WISDOM_RULE = '每天最多上兩講，同一位老師每週一講。上過的課可以回小屋回看。';   // 一天最多兩講（爸爸 11/2）、一週一講照她的 wisdomTodayDone、wisdomWeekDone（爸爸 10/28）
  WISDOM_SHELF = '';   // 家人島沒有書店，上過的書不擺書架
  PLACES.wisdom.lead = '去智慧島的飛船由你請一位管理員來開：取名字、選樣子、寫個性。';   // AIRSHIP_WORDS_v1   // FAM_TERMS197_v1：地方的看守角色一律叫管理員（文案審查 197）
  PLACES.wisdom.about = ['從這裡開船去智慧島，四位老師的課照順序上，一天最多上兩講，同一位老師每週一講', '每一講最後寫一句交給老師，老師會回你一句', '上完一講，老師會送一樣珍品，可以拿去屋台做料理', '一本書蓋滿 13 個章，老師會送一件畢業禮物到你島上的家'];
  const AI_OK = '你在智慧島寫給老師的那一句，會交給 AI，讓老師回你一句。這個 AI 用的是 Google Gemini 的付費版，你寫的字不會被拿去訓練 AI。你寫的和老師的回話，在 App 裡只有你自己看得到，其他家人都看不到；資料存在 App 管理員的 Google 試算表裡，管理員答應過不會去讀。';   // 文案審查 25
  const ensureDaily0 = window.ensureDaily;   // FAM_COMMON2_v1
  window.ensureDaily = async () => {};
  window.feelCard = () => ''; window.setFeel = () => {};   // FAM_TMFEEL_v1：每月自評家人版還沒做（v2.49.4）
  window.seedDefaults = async () => { if (S && D && D.cfg && typeof migrateXpEx === 'function') migrateXpEx(); };   // XPEX_ALL_v1：以前清空了，家人島存檔從來沒補過兌換起算點（xpEx），avail 永遠 0

  // ---------- FAM_KAKI_v1 書き初め（1/1～1/7；家人島串 12/30，文案審查 330、427）----------
  // 存本人的 kaki:<年> = { t, big, at, shared }；後端 saveKaki 判斷日期窗、字數、字詞比對（沒過就不分享）；這裡只負責畫。
  if (OWN_FNS.indexOf('saveKaki') < 0) OWN_FNS.push('saveKaki');
  (window.MOD_ALWAYS = window.MOD_ALWAYS || {}).saveKaki = 1;
  if (OWN_FNS_ALL && OWN_FNS_ALL.indexOf('saveKaki') < 0) OWN_FNS_ALL.push('saveKaki');
  const KAKI_BIG = ['始', '望', '笑', '新', '進', '福', '和', '夢', '心', '元'];
  let kakiDraft = null;
  const kakiYear = () => { const m = /^(\d{4})-01-0[1-7]$/.exec((S && S.today) || ''); return m ? m[1] : ''; };
  const kakiRec = () => { const y = kakiYear(); return y ? ((S.save || {})['kaki:' + y] || null) : null; };
  function kakiHas() { return !!kakiYear() || Object.keys((S && S.save) || {}).some(k => /^kaki:\d{4}$/.test(k) && S.save[k]); }
  window.kakiHas = kakiHas;
  window.kakiEdit = function () { const r = kakiRec() || {}; kakiDraft = { t: r.t || '', big: r.big || '', shared: r.shared === true }; render(); };
  window.kakiPick = function (c) { if (!kakiDraft) return; kakiDraft.t = (document.getElementById('kakiT') || {}).value || kakiDraft.t; kakiDraft.shared = !!(document.getElementById('kakiS') || {}).checked; kakiDraft.big = kakiDraft.big === c ? '' : c; render(); };
  window.kakiSave = async function () {
    const t = String((document.getElementById('kakiT') || {}).value || '').replace(/\s+/g, ' ').trim(), sh = !!(document.getElementById('kakiS') || {}).checked, big = kakiDraft ? kakiDraft.big : '';
    if (!t) return toast('先寫一句');
    try { await flush(); S = await call('saveKaki', t, big, sh); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    kakiDraft = null; toast('🖌️ 寫好了'); render();
  };
  window.kakiCard = function () {
    if (!kakiYear()) return '';
    const r = kakiRec(), ok = S && S.visitOk;
    const head = '<h3>🖌️ 書き初め</h3><div class="muted" style="line-height:1.7">新年的第一筆。寫一句新年的字，最多 20 個字，1 月 7 日以前都可以改。</div>';
    if (kakiDraft) {
      const d = kakiDraft;
      return `<div class="card">${head}
        <div class="muted" style="margin-top:8px">選一個大字，寫在句子上面。</div>
        <div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px">${KAKI_BIG.map(c => `<button class="ghost" style="min-width:44px;min-height:44px;font-size:22px;${d.big === c ? 'outline:2px solid currentColor' : ''}" onclick="kakiPick('${c}')">${c}</button>`).join('')}</div>
        <input id="kakiT" maxlength="20" value="${esc(d.t)}" style="width:100%;margin-top:8px;box-sizing:border-box">
        ${ok ? `<label style="display:flex;gap:8px;align-items:center;min-height:44px;margin-top:6px"><input id="kakiS" type="checkbox" ${d.shared ? 'checked' : ''}> 分享給來看的家人</label>` : ''}
        <button style="width:100%;margin-top:8px;min-height:44px" onclick="kakiSave()">寫好了</button></div>`;
    }
    if (!r || !r.t) return `<div class="card">${head}<button style="width:100%;margin-top:10px;min-height:44px" onclick="kakiEdit()">寫一句</button></div>`;
    return `<div class="card">${head}
      <div style="text-align:center;margin-top:10px">${r.big ? `<div style="font-size:64px;line-height:1.1">${esc(r.big)}</div>` : ''}<div style="font-size:18px;margin-top:6px">${esc(r.t)}</div></div>
      ${r.shared === true ? '<div class="muted" style="margin-top:8px">☑ 分享給來看的家人</div>' : '<div class="muted" style="margin-top:8px">這句只有你看得到。</div>'}
      <button class="ghost" style="width:100%;margin-top:8px;min-height:44px" onclick="kakiEdit()">改一下</button></div>`;
  };
  window.maybeGreet = () => {};
  // FAM_SYNC_NAME_v1：背景存檔回來時 syncApply 會把 S 換成後端給的（方向是位置名：國、英、自然、社會），首頁只局部重畫卡片、不經過 apply()，今日計畫的小標題就跳回位置名；換完 S 馬上再套一次方向名（apply 每次畫面前本來就會跑，重跑不會有副作用）
  { const syncApply0 = window.syncApply; if (typeof syncApply0 === 'function') window.syncApply = function () { const r = syncApply0.apply(this, arguments); try { if (ownMode() && window.FamIsle) FamIsle.apply(); } catch (e) {} return r; }; }

  // ---------- 上方：島的狀態 ----------
  window.hud = function () {
    const pct = Math.round((D.xp - D.lvBase) / (D.lvNext - D.lvBase) * 100);
    return `<div class="card" id="hudCard">
      <div class="row"><h2 class="grow">${esc(D.cfg.islandName || '我的島')}</h2><span class="muted">島嶼 Lv.${D.level}</span>
        <button class="ghost" style="padding:4px 10px" onclick="openHouse('me')" aria-label="我的家">${houseTier().ic}</button>
        <button class="ghost mailbtn" onclick="go('mail')" aria-label="郵便受け">📮${famNewsN() ? `<span class="dot">${famNewsN()}</span>` : ''}</button>
        <button class="ghost" style="padding:4px 10px" onclick="go('guide')" aria-label="玩法說明">❓</button></div>
      <div class="hud">
        <div><b>${D.xp}</b><span class="muted">經驗值</span></div>
        <div class="tap" onclick="go('shop')" role="button" aria-label="商店與兌換"><b>${D.coins}</b><span class="muted">🪙 島幣${D.coinParts.canEx ? `<span class="pill" style="margin-left:4px">可換 ${D.coinParts.canEx}</span>` : ''}</span></div>
        <div class="tap" onclick="openGarden()" role="button" aria-label="植木屋" style="min-height:44px"><b>${D.green}</b><span class="muted">🌱 綠點</span></div><!-- FAM_GREEN_CELL_v1 -->
      </div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="row" style="margin-top:4px"><span class="muted grow">距離 Lv.${D.level + 1} 還差 ${D.lvNext - D.xp} 經驗值</span><button type="button" class="wxtag" id="envChip" onclick="openWeatherCard()">${envTagHtml()}</button></div>
    </div>`;
  };

  // ---------- 3D：沒有燈塔和小巷，沒用到的位置是空地 ----------
  window.mount3D = async function () {
    const el = document.getElementById('i3d'); if (!el) return;
    try {
      if (!window.THREE) await loadScript('three.min.js');
      if (!THREE.OrbitControls) await loadScript('OrbitControls.js');
      if (!window.FpsGuard) await loadScript('fpsguard.js').catch(() => {});   // FAM_FPSGUARD_v1：和她的島一樣，跑不順自動降畫質；載不到就照原本的畫質
      if (!window.Island3D) await loadScript('island3d.js');
      if (!document.getElementById('i3d')) return;
      el.innerHTML = '';
      const live = liveDirs().map(d => SLOT[d.slot]);
      Island3D.mount(el, {
        S, bond: D.bond, carry: carryList(), onCarry: carryCard, resident, roommate, imgOf, subjectName: SUBJECT_NAME, subjIc: SUBJ_IC,
        pointsUntil: i => { const p = pointsUntil(i), o = {}; Object.keys(p).forEach(k => { const g = GROUP[k] || k; o[g] = (o[g] || 0) + p[k]; if (LANE_INFO[k]) o[k] = (o[k] || 0) + p[k]; }); return o; },   // FAM_SHOP_v1：小巷的點數另外留一份
        sig: JSON.stringify(D.weekPts) + (b1On() ? JSON.stringify(S.save.imgv || {}) : '') + (shopOn() ? JSON.stringify(LANE_INFO) : '') + (langCanOn() ? JSON.stringify((S.save || {}).lsl || {}) : ''), season: solarTerm(S.today), walk: D.exDays.length,
        home: homeOf() && Object.assign({ tier: houseTier().key, roof: homeOf().roof, wall: homeOf().wall, name: homeOf().name, flowers: shownFurniture().includes('flower') }, typeof home3Ctx === 'function' ? home3Ctx(true) : {}),
        onHome: () => openHouse('me'),
        mate: mateCtx(), onMate: openMate,   /* MATE_FAM_v1 */
        laneInfo: k => LANE_INFO[k] || { name: k, mate: '' },
        laneLang: sl => { try { const d = liveDirs().find(x => SLOT[x.slot] === sl); return d && langCanOn() && ownMode() ? famLangOfDir(d) : ''; } catch (e) { return ''; } },   // NOREN_v1：語言街暖簾與名牌記號
        layout: { lanes: shopOn() ? laneLayout() : false, light: b1On(), off: SLOT.filter(s => live.indexOf(s) < 0), bg: D.cfg && D.cfg.bg },   // 島的背景：海上／宇宙／天空
        light: b1On() ? { name: lightTitle() } : null, ferry: { open: true, label: '🎈 飛船碼頭', sub: '去別的島', far: false }, onFerry: openPort, yatai: { name: '島の屋台', sub: DISHES.some(canCook) ? '今天可以做料理' : null, season: yataiSeason() /* YATAI_SEASON_v1 */ }, onYatai: () => openYatai(), book: null, marks: b1On() ? landmarkList().map(m => ({ id: m.id, model: m.model, s: m.s, at: m.at })) : [],
        ...(b1On() ? { onLight: () => go('light'), onMark: id => window.famMark(id), hall: (w => ({ name: '音樂廳', lit: w.min > 0, sub: moveActive() && moveActive().k === 'art' ? '計時中 🎵' : null }))(hallWeek()), onHall: () => openHall() } : {}),   // B1   // 港口（10/27）；屋台（10/28，開島就有）
        ...(shopOn() ? { book: { name: '書店', sub: null }, onBook: () => openFamBooks() } : {}),   // FAM_SHOP_v1
        garden: gardenCtx(), onGarden: openGarden, onPlant: id => openGarden(id),   // 2b-1：種樹、衛星小島
        islets: islets().map(x => { const k = keeperOf(x.key); return { key: x.key, slot: x.slot, style: x.style, name: isletName(x), ic: ISLET_STYLES[x.style].ic, keeper: k ? (avText(k.emoji) ? k.emoji + ' ' : '') + k.name : '' }; }), onIslet: openIsle,
        grade: () => null, mainIsle: mainOpen() ? { a: -0.5 } : null, onMainIsle: () => go('mainisle'), onSelect: sl => { showInfo3D(sl); if (typeof mapScroll_ === 'function') mapScroll_('i3dInfo'); } /* FAM_MAPSCROLL_v1 */
      });
      if (replay.idx != null) Island3D.setWeek(replay.idx, false);
      updateEnv();
    } catch (e) {
      local.set('islandView', 'list'); toast('這支手機開不了 3D，先用清單模式'); render();
    }
  };
  // ---------- FAM_WORDLINK：外語街直接進單字練習（語言模組串 11/8；11/26 P3a 外語街變語言街後由語言街取代） ----------
  const FAM_LANG_DIR = /外語|日文|英文|日語|英語|語言/;
  function famWordLink(d) {
    if (!d || !wordsOn() || !(d.ic === '🔤' || FAM_LANG_DIR.test(String(d.name || '')))) return '';
    const jl = typeof famLangLanes === 'function' ? famLangLanes(d) : null; if (jl != null) return jl;   // P3A1_JW
    return `<button class="ghost" style="width:100%;margin-top:8px" onclick="go('words');window.scrollTo(0,0)">🔤 去練單字</button>`;
  }
  const streetName = n => /街區$/.test(n) ? n : /街$/.test(n) ? n + '區' : n + '街區';   // STREET_v1：家人自己打的方向名不動，顯示時補字；不會出現「日文街街區」
  const streets0 = window.streets;
  window.streets = function (s) {
    const base = streets0(s);
    if (!ownMode() || !wordsOn()) return base;
    return base + famWordLink(liveDirs().find(x => SLOT[x.slot] === s));
  };
  window.showInfo3D = function (s) {
    const box = document.getElementById('i3dInfo'); if (!box) return;
    const r = resident(s), d = liveDirs().find(x => SLOT[x.slot] === s);
    if (!d) return;
    const recent = D.weekPts.slice(-4).map(w => {
      const n = Object.keys(w.pts).filter(k => (GROUP[k] || k) === s).reduce((a, k) => a + w.pts[k], 0);
      return `<div style="text-align:center"><div style="font-size:20px;font-weight:700;color:var(--plum)">${n}</div><div class="muted">${short(w.start)}</div></div>`;
    }).join('');
    box.innerHTML = `<div class="resident"><span class="avatar">${r.pic}</span>
        <div><b>${esc(r.name)}</b><div class="muted">${esc(d.ic)} ${esc(d.name)}${r.personality ? '・' + esc(r.personality) : ''}</div></div></div>
      <div class="muted" style="margin-top:8px">${d.items.filter(it => !it.off).map(it => esc(it.name)).join('、')}</div>
      <div class="row" style="justify-content:space-around;margin-top:8px">${recent}</div>
      <div class="muted" style="text-align:center;font-size:12px">最近四週完成的次數</div>${famWordLink(d)}${shopOn() ? laneLines(d) : ''}${b1On() ? famMarkList(s) : ''}`;
  };

  // ---------- FAM_MODS_2B_v1：模組分頁入口 ----------
  const modLoaded = {};
  /** 載模組檔：先載 needs（有 file 的）再載自己；同一個檔只載一次，失敗下次可以再試 */
  window.modLoad = function (id) {
    const MT = (window.MOD_TABLE && window.MOD_TABLE.modules) || {}, m = MT[id];
    if (!m || !m.file) return Promise.reject(new Error('沒有這個模組檔：' + id));
    if (modLoaded[id]) return modLoaded[id];
    const pre = (m.needs || []).filter(n => n !== 'core' && MT[n] && MT[n].file).reduce((p, n) => p.then(() => window.modLoad(n)), Promise.resolve());
    return (modLoaded[id] = pre.then(() => loadScript('mods/' + m.file)).catch(e => { delete modLoaded[id]; throw e; }));
  };
  /** 點入口：載完才換分頁（畫面不會先閃回首頁）；載不到就留在更多頁 */
  window.modOpen = function (id, t) {
    window.modLoad(id).then(() => { if (!(window.MOD_VIEWS || {})[t]) throw new Error('模組沒有登記畫面'); draft = {}; go(t); }, () => toast('這一頁現在打不開，晚點再試一次'));
  };
  function modLinksCard() {
    if (!MOD_LINKS.length) return '';
    return `<div class="card">${MOD_LINKS.map(l => `<button class="ghost" style="width:100%;margin-top:6px" onclick="modOpen('${l.id}','${l.tab}')">${esc(l.ic)} ${esc(l.name)}</button>`).join('')}</div>`;
  }
  // ---------- 更多 ----------
  window.viewMore = function () {
    return `<!-- MORE_KIZUNA_v1 --><div class="card"><button class="ghost" style="width:100%;min-height:44px" onclick="draft={};tab='kizuna';render();window.scrollTo(0,0)">📔 絆の手帖</button><div class="muted" style="margin-top:6px">你和島上每位島民的交情。</div></div>
    <div class="card"><h2>🧭 我的方向</h2>${liveDirs().map(d => { const r = resident(SLOT[d.slot]);
        return `<div class="item"><span class="avatar">${r.pic}</span><div class="name"><b>${esc(d.ic)} ${esc(d.name)}</b>・${esc(r.name)}
          <div class="muted">${d.items.filter(it => !it.off).map(it => esc(it.name)).join('、')}</div></div></div>`; }).join('')}
      <button class="ghost" style="width:100%;margin-top:10px" onclick="tab='setup'; draft={}; render()">✏️ 修改我的島（方向、項目、島主夥伴、商店）</button></div>
    <div class="card"><h3>📈 每週達成率</h3>${D.rates.length ? D.rates.slice(-10).reverse().map(x => { const pc = Math.round(x.got / x.total * 100);
        return `<div class="row" style="margin-top:6px"><span style="width:84px" class="muted">${short(x.start)} 週</span>
          <div class="bar grow" style="margin-top:0"><i style="width:${pc}%"></i></div><span style="width:92px;text-align:right">${pc}%（${x.got}/${x.total}）</span></div>`; }).join('')
        : '<div class="muted">排好一週的計畫、週末按「確認這週」後，這裡會開始記錄每週達成率。</div>'}</div>
    <div class="card"><h3>📊 紀錄</h3><div>有紀錄的週數：${D.recordedWeeks}</div></div>
    <div class="card"><div class="row"><button class="ghost" onclick="go('guide')">❓ 玩法說明</button>
      <button class="ghost" style="min-height:44px" onclick="openPort()">🎈 去飛船碼頭</button><!-- FAM_BANNER_v1 -->${campBookOn() && campLatest() ? `<button class="ghost" onclick="go('campbook')">📷 合宿紀念冊</button>` : ''}</div>
      <div class="muted" style="margin-top:8px">版本 v${APP_VERSION}</div></div>
    ${card('daylog', `<div class="card"><button class="ghost" style="width:100%" onclick="go('day')">🧾 這一天做了什麼</button><div class="muted" style="margin-top:6px">選一天，看那天做了哪些事。</div></div>`)}
    ${kakiCard()}<!-- FAM_KAKI_v1 -->
    ${modLinksCard()}
    ${privacy()}
    ${visitCard()}
    ${ticketCard()}
    ${commonCard()}
    ${BETA3D ? `<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="grow"><b>🖥️ 3D 高畫質</b><div class="muted">開著會有影子、比較細的海浪；手機變慢或發燙就關掉。</div></div>
      <button class="ghost" onclick="toggleHQ()">${hqOn() ? '✅ 開著' : '⬜ 關著'}</button></div></div>` : ''}`;
  };
  const WHO_VISIT = '如果你打開「讓家人來我的島看看」，家人可以來看你的島，港口選單上也會顯示你填的島名和稱呼；關掉以後，港口選單上就不會出現你的島。你選了哪些家人，在 App 裡只有你自己看得到。';   // 互訪
  const WHO_ = () => { const her = (S && S.herCall) || (typeof herCall === 'function' ? herCall() : '家人');   // FAM_PRIVACY_v1：她的名字或稱呼（女兒／妹妹／姪女），家人畫面不寫「她」
    return '你的計畫、每天的紀錄、運動和商店，在 App 裡只有你自己看得到；' + (S && S.visitOk ? '沒打開「讓家人來我的島看看」的話，' : '') + '其他家人和' + her + '都看不到你的島。'   // 文案審查 131：有互訪選項時不寫死
    + '這些資料存在 App 管理員的 Google 試算表裡，和' + her + '的紀錄放在同一份試算表、不同的隱藏分頁，每天也會備份一份；App 管理員技術上打得開，但答應過不會去讀你沒分享的內容。'
    + (b2On() ? '會送給 AI 的只有：你在智慧島同意後寫給老師的那一句、你拍的手寫計畫的照片、島民每天的信裡島民的名字、個性、說話方式、負責的方向和跟你的交情、單字卡的照片和字、挑戰和故事的方向類別、難度和第幾章。你取的島名和夥伴名字、打字寫的計畫和紀錄都不會送。' : '除了你在智慧島同意後寫給老師的那一句，不會把任何內容送給 AI。')   // FAM_B2_v1
    + '日めくり在 App 裡只有你自己看得到。' + (S && S.visitOk ? '你按了分享的那一頁，所有家人都看得到' + (S.ticketOk ? '；' : '。') : '') + (S && S.ticketOk ? '勾了「也放進乘船券」的那一頁，拿到乘船券的朋友也看得到。' : '') + (kakiHas() ? (S && S.visitOk ? '書き初め在 App 裡只有你自己看得到；勾了「分享給來看的家人」，你選的家人來看你的島時，才看得到那一句。' : '書き初め在 App 裡只有你自己看得到。') : '') + '喝水紀錄在 App 裡也只有你自己看得到。有疑問，隨時可以直接問 App 管理員。'   // FAM_DIARYNOTE_v1：文案審查 276 定稿，承諾那句 WHO_ 前面已經有
    + '在聚會所貼的公告，家人走進聚會所都看得到；用乘船券來拜訪的訪客看不到，也不會推到任何人的首頁。'   // 2b-2（爸爸 10/27；文案審查 19）
    + '在主島的列島地圖上，其他家人看得到你的稱呼、有沒有開島和你選的島背景（海上、宇宙、天空），看不到島名和島上的任何東西。'; };
  function privacy() {
    return `<div class="card"><h3>🔒 誰看得到什麼</h3><div class="muted" style="line-height:1.7">${WHO_()}${S.visitOk ? WHO_VISIT : ''}</div>
      <button class="ghost" style="width:100%;margin-top:10px" onclick="logoutPhone()">🚪 登出這支手機</button></div>`;
  }

  // ---------- 版本更新（FAM_NEWS_v1）：和她的島同一份 CHANGELOG，只留標了家人可看（fam）的項目 ----------
  const famPick = (o, list) => o && o.fam === true ? list : Array.isArray(o && o.fam) ? list.filter((_, i) => o.fam.includes(i)) : [];
  const famNext = () => (NEXT_UP && NEXT_UP.items) ? famPick(NEXT_UP, NEXT_UP.items) : [];
  // 和她的 newsItems() 同一套「沒看過的版本」規則，只是每一版只留家人可看的項目
  function famNews() {
    const seen = local.get('islandSeenVersion'); if (seen === APP_VERSION) return [];
    changelogKick(seen);   // FE_SLIM1
    const all = changelogAll(), seenAt = all.findIndex(c => c.v === seen);
    const list = (seenAt >= 0 ? all.slice(0, seenAt) : all.slice(0, all.findIndex(c => !c.minor) + 1))
      .map(c => Object.assign({}, c, { items: famPick(c, c.items) })).filter(c => c.items.length);
    return list.some(c => !c.minor) ? list : [];
  }
  const famNewsN = () => (famNews().length ? 1 : 0) + giftNew().length;   // GIFTS_v1：還沒看過的禮物也亮紅點
  const famSeen = "local.set('islandSeenVersion', APP_VERSION); local.set('islandSeenNextUp', nextUpKey());";
  const nextList = (next, head, style) => next.length ? `<div class="muted" style="${style}">${head}<ul style="margin:4px 0 0;padding-left:20px">${next.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>` : '';
  window.viewMail = function () {
    const g = guide(), news = famNews();
    const card = news.length ? window.card('news', `<div class="card" style="border:2px solid var(--plum)"><h3>✨ 小島更新了（v${APP_VERSION}）</h3>
      <ul style="margin:6px 0 10px;padding-left:20px">${news.filter(c => !c.minor).flatMap(c => c.items).map(i => `<li>${esc(newsText(i))}</li>`).join('')}</ul>
      ${minorFold(news.filter(c => c.minor))}
      ${nextList(famNext(), `<b>下次更新（${esc(NEXT_UP.when)}）預計會有：</b>`, 'margin:-4px 0 10px')}
      <div class="row"><button onclick="${famSeen} go('guide')">看玩法說明</button>
      <button class="ghost" onclick="${famSeen} render()">知道了</button></div></div>`) : '';   // FAM_NEWSCARDS_v1
    return `<div class="card"><div class="row"><span class="avatar">${g.pic}</span>
      <div class="speech grow"><b>${esc(g.name)}</b>：${giftNew().length ? '有新的東西寄來了，我都幫你收好了。' : news.length ? '小島更新了！我把這次多了什麼都寫在下面。' : '郵便受け現在空空的。小島更新的時候，右上角的 📮 會亮紅點喔。'}</div></div></div>
    ${card}${giftMail()}
    <div class="row"><button class="ghost grow" style="min-height:44px" onclick="go('home')">回到島上</button></div>
    <div style="height:calc(64px + env(safe-area-inset-bottom))"></div>`;
  };
  function famVersionCard() {
    const cur = CHANGELOG.find(c => c.v === APP_VERSION) || CHANGELOG[0];
    return window.card('version', `<div class="card" style="border:2px solid var(--plum-light)"><div class="row"><b class="grow">🏷️ 目前版本 v${APP_VERSION}</b><span class="muted">${esc(cur ? cur.date : '')}</span></div>
      ${nextList(famNext(), `下次更新：${esc(NEXT_UP && NEXT_UP.when || '')}，預計會有：`, 'margin-top:4px;font-size:13px')}
      ${changelogAll().some(c => famPick(c, c.items).length) ? `<button class="ghost" style="margin-top:8px;padding:4px 10px;font-size:13px" onclick="const e = document.querySelector('[data-card=famlog]'); if (e) e.scrollIntoView({ block: 'start' })">看這次更新了什麼 ›</button>` : ''}</div>`);   // FAMVER_BTN_v1   // FAM_NEWSCARDS_v1
  }
  // FE_SLIM1 CHANGELOG_OLD／changelogAll 在 index.html
  // FAM_CHANGELOG_v1：玩法說明頁最下面的完整更新紀錄（只列家人看得到的條目；一版都沒有就不畫）
  function famLogCard() {
    const list = CHANGELOG.map(c => Object.assign({}, c, { items: famPick(c, c.items) })).filter(c => c.items.length);   // FE_SLIM1：這裡只看最近幾版，更早的點開才載
    const one = c => c.minor ? minorFold([c]) : `<div style="margin-top:8px"><b>v${c.v}</b> <span class="muted">${esc(c.date)}</span>
      <ul style="margin:4px 0;padding-left:20px">${c.items.map(i => `<li>${esc(newsText(i))}</li>`).join('')}</ul></div>`;
    window.famClMore = () => changelogAll().map(c => Object.assign({}, c, { items: famPick(c, c.items) })).filter(c => c.items.length).slice(list.length).map(one).join('');
    if (OWN_CARDS.indexOf('famlog') < 0) OWN_CARDS.push('famlog');   // 11/21：用 card() 包（test_own_buttons 規定新卡片要有 data-card）
    return window.card('famlog', `<div class="card"><h3>📰 更新紀錄</h3>${list.slice(0, 3).map(one).join('')}
      <details class="fold" style="margin-top:10px" ontoggle="clToggle(this, 'fam')"><summary><b>更早的版本</b></summary><div data-clmore></div></details></div>`);
  }
  window.viewGuide = function () {
    const g = guide();
    return `${famVersionCard()}<div class="card"><div class="big">${g.pic}</div><h2 style="text-align:center">${esc(D.cfg.islandName)} 的玩法</h2>
      <div class="speech">${esc(g.name)}：這座島跟著你訂的方向長大。慢慢來，一週一週累積就好。</div></div>
    <div class="card"><h3>📅 每週</h3><p style="line-height:1.7">到「計畫」把這週要做的項目排進每一天。每天做完在首頁的「📋 今日のおつとめ」按完成或做了一部分。週末按「確認這週」，看這週達成了多少。</p></div>
    <div class="card"><h3>⭐ 經驗值與房子</h3><p style="line-height:1.7">完成一次 +10 經驗值，做了一部分 +5；確認一週 +20，達成率越高加越多。經驗值讓島升級、房子變大；換島幣不會扣經驗值，房子也不會變小。</p></div>
    <div class="card"><h3>🏃 運動</h3><p style="line-height:1.7">運動完蓋一個章，一章 +5 經驗值；一週集滿 3 章 +3 枚島幣。</p></div>
    <div class="card"><h3>🪙 島幣</h3><p style="line-height:1.7">到「商店」按「兌換」，把經驗值換成島幣，每 10 點換 1 枚；單字練習、瓶子和燈籠、運動蓋章拿到的經驗值也算。島幣可以換你自己訂的獎勵，或幫你的家買家具。</p><p style="line-height:1.7">商店裡有 👕 衣物店，說明在「衣物」那一節。</p></div>
    <div class="card"><h3>🚶 島民散步</h3><p style="line-height:1.7">島民會在自己住的地方附近慢慢散步：走一會、停一會，每次大約 20 到 40 秒。</p><p style="line-height:1.7">名牌一直留在原處，不會跟著走。</p><p style="line-height:1.7">19:00 到隔天 5:00 是休息時間，大家會回到自己住的地方，5:00 以後再出門散步。</p><p style="line-height:1.7">點島民，一樣可以聊天。</p><p style="line-height:1.7">如果手機開了「減少動態效果」，或手機跑起來比較吃力，島民會停在原地。這是為了讓畫面順暢，不是壞掉。</p></div>
    <div class="card"><h3>👕 衣物</h3><p style="line-height:1.7">👕 衣物店：商店裡有「👕 衣物店」，賣十種衣物，一件 🪙 3～8，有 T 恤、連帽外套、鋪棉半纏、毛線圍巾、毛線帽、棒球帽、毛線手套、藍白拖、木屐、帆布袋。島幣不夠時，按鈕上會寫還差幾枚。</p><p style="line-height:1.7">🧵 手作工房：屋台頁最下面的「🧵 手作工房」用竹籃裡的素材做衣物，不用島幣。有紫蘇染頭巾、茶香小布包、竹編斗笠、檜木屐、螢石陶土胸針、客家花布包六種；素材夠了才能按「做」，不夠會寫還缺什麼。做料理和做衣物，每天合起來有次數上限；用完了，明天可以再做。</p><p style="line-height:1.7">🧥 衣櫃：在「我的家」的「房間」最下面。買的加做的，就是衣櫃裡的件數。衣櫃裡的衣物不能穿在身上。</p></div>
    ${famLogCard()}
    <div class="row"><button class="grow" onclick="go('home')">回到島上</button></div>`;
  };

  // ---------- FAM_MODS_P2_v1：設定頁「🧩 這座島有的功能」（11/23 決策；樣稿 p2c2；文案審查 231、280 定稿）----------
  const modTable = () => (window.MOD_TABLE && window.MOD_TABLE.modules) || {};
  const modFlagOk = id => !(S && S.modFlags && S.modFlags[id] === false);   // 管理員沒開旗標：只顯示、不能勾
  const modListed = () => { const T = modTable(); return Object.keys(T).filter(id => id !== 'core' && !T[id].auto && T[id].desc).sort(); };
  function modsInit(first) {
    const T = modTable(); if (!Object.keys(T).length) return null;
    if (first) return modListed().filter(id => (T[id].default || {})['一般'] === true && modFlagOk(id));   // 開島只有「一般」一個範本，不多一步（設計 §7）
    return (window.modsOf ? window.modsOf(isle()) : []).filter(id => id !== 'core' && T[id] && !T[id].auto);
  }
  const modsPayload = f => f.mods ? f.mods.filter(modFlagOk) : undefined;
  function modToggle(f, id, on) {
    const T = modTable(); let m = (f.mods || []).slice();
    if (on) { const add = x => { if (x === 'core' || !T[x] || m.indexOf(x) >= 0) return; m.push(x); (T[x].needs || []).forEach(add); }; add(id); }
    else {
      const drop = [id];
      for (let k = 0; k < drop.length; k++) m.forEach(x => { if (drop.indexOf(x) < 0 && ((T[x] || {}).needs || []).indexOf(drop[k]) >= 0) drop.push(x); });
      if (drop.length > 1) toast(drop.slice(1).map(x => T[x].name).join('、') + '也會一起關');
      m = m.filter(x => drop.indexOf(x) < 0);
    }
    f.mods = m;
  }
  function modSetupCard(f) {
    const T = modTable(), ids = modListed(); if (!ids.length || !f.mods) return '';
    if (!document.getElementById('modCss')) document.head.insertAdjacentHTML('beforeend', `<style id="modCss">#modCard .mrow{display:flex;align-items:flex-start;gap:12px;min-height:44px;margin-top:8px;padding:8px 4px;box-sizing:border-box;cursor:pointer;position:relative}
      #modCard .mrow input{position:absolute;opacity:0;width:24px;height:24px;margin:0}
      #modCard .box{flex:none;width:24px;height:24px;box-sizing:border-box;border:2px solid var(--plum);border-radius:6px;background:#fff;margin-top:2px;display:flex;align-items:center;justify-content:center;color:var(--plum);font-weight:700;line-height:1}
      #modCard input:checked + .box{background:var(--plum-light)} #modCard input:checked + .box:after{content:'✓'} #modCard input:focus-visible + .box{outline:2px solid var(--plum);outline-offset:2px}
      #modCard .mname{font-size:16px;font-weight:700;color:inherit} #modCard .mdesc{font-size:14px;color:var(--muted);margin-top:2px} #modCard .msmall{font-size:12px;color:var(--muted);margin-top:2px}
      #modCard .mrow.off{background:#f7f1e5;border:1px dashed #d8d4ce;border-radius:10px;padding:8px 10px;cursor:default} #modCard .mrow.off .box{border:2px dashed #5f5a55;background:#f7f1e5;color:#5f5a55}
      #modCard .mrow.off .mname,#modCard .mrow.off .mdesc,#modCard .mrow.off .msmall{color:#5f5a55}</style>`);
    const row = (id, i) => { const m = T[id], off = !modFlagOk(id), on = f.mods.indexOf(id) >= 0 && !off;
      return `<label class="mrow${off ? ' off' : ''}"${i === 0 ? ' style="margin-top:10px"' : ''}><input type="checkbox" data-mod="${esc(id)}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="box"></span>
        <span style="flex:1;min-width:0"><div class="mname">${m.ic ? esc(m.ic) + ' ' : ''}${esc(m.name)}</div>${m.ai ? '<div class="msmall">🤖 會用到 AI：拍的照片會交給 AI 辨識</div>' : ''}<div class="mdesc">${esc(m.desc)}</div>${off ? '<div class="mdesc">這一項要 App 管理員打開才能用。</div>' : ''}</span></label>`; };
    return `<div class="card" id="modCard"><h3>🧩 這座島有的功能</h3><div class="muted">打勾的功能會出現在島上，不想用的取消勾選就好。</div>
      ${ids.map(row).join('')}
      <div class="muted" style="margin-top:12px">取消勾選後，這項功能不會出現，也不會再提醒；已經有的紀錄都留著，再勾回來就看得到。</div></div>`;
  }
  // ---------- 開島與修改：同意、島名、島主夥伴、方向與項目、商店 ----------
  function initDraft() {
    if (draft.fam) return draft.fam;
    const cfg = D.cfg ? JSON.parse(JSON.stringify(D.cfg)) : { islandName: '', guide: { name: '', emoji: '🐢', tone: '朋友' }, residents: {}, shop: [] };
    const dirs = ((isle() && isle().dirs) || []).filter(d => !d.off).map(d => {
      const r = (cfg.residents || {})[SLOT[d.slot]] || {};
      return { slot: d.slot, name: d.name, ic: d.ic, who: { name: r.name || '', emoji: r.emoji || '🙂', personality: r.personality || '' },
        items: d.items.map(it => Object.assign({ row: it.row, name: it.name, off: it.off ? 1 : 0 }, it.lane != null ? { lane: it.lane } : {})),
        lanes: (d.lanes || []).map(l => ({ name: l.name, who: Object.assign({ name: '', emoji: '🙂', personality: '' }, l.who || {}) })) };   // FAM_SHOP_v1
    });
    draft.fam = { cfg, dirs, consent: !!(isle() && isle().consent), first: !isle() };
    draft.fam.mods = modsInit(draft.fam.first);   // FAM_MODS_P2_v1
    if (!cfg.shop || !cfg.shop.length) cfg.shop = [{ name: '', price: 10 }];
    return draft.fam;
  }
  function freeSlot(f) { for (let i = 0; i < MAX_DIRS; i++) if (!f.dirs.some(d => d.slot === i) && !((isle() && isle().dirs) || []).some(d => d.slot === i)) return i; return -1; }
  window.viewSetup = function () {
    const f = initDraft(), c = f.cfg;
    const emo = (key, cur) => `<div class="emojis" data-key="${key}">${EMOJIS.map(e => `<button type="button" class="${e === cur ? 'on' : ''}">${e}</button>`).join('')}${ldOpen() || isLd(cur) ? ldGrid(cur) : ''}</div>`;   // AVATAR_LD_v1
    const icSel = (i, cur) => `<select data-d="${i}.ic" style="width:72px">${DIR_IC.concat(DIR_IC.indexOf(cur) < 0 ? [cur] : []).map(e => `<option ${e === cur ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select>`;
    const left = freeSlot(f) >= 0 && f.dirs.length < MAX_DIRS;
    return `<div class="card"><div class="big">🏝️</div><h2 style="text-align:center">${f.first ? '開一座自己的島' : '修改我的島'}</h2>
      <div class="muted" style="text-align:center">玩法和${esc(herIsle())}一樣：排計畫、每天記錄、每週確認，島會跟著長大。學習和累積的方向由你自己訂。</div></div>
    ${f.first ? `<div class="card"><h3>1. 誰看得到什麼</h3><div class="muted" style="line-height:1.7">${WHO_()}${S.visitOk ? WHO_VISIT : ''}</div>
      <label class="row" style="margin-top:8px"><input type="checkbox" id="famConsent" ${f.consent ? 'checked' : ''} style="width:auto"> 我看過了，同意</label></div>` : ''}
    <div class="card"><h3>${f.first ? '2. ' : ''}你希望怎麼被稱呼</h3><div class="muted">${S.visitOk ? '島主夥伴和島民會這樣叫你。打開「讓家人來我的島看看」以後，家人在港口選單上也看得到。' : '島主夥伴和島民會這樣叫你，只有你自己的島上看得到。'}</div>
      <input data-c="callMe" value="${esc(c.callMe || '')}" maxlength="12" placeholder="例如：${esc(S.who.name)}"></div>
    <div class="card"><h3>${f.first ? '3. ' : ''}島的名字</h3><input data-c="islandName" value="${esc(c.islandName)}" maxlength="20" placeholder="例如：慢慢島">
      <label>島在哪裡</label><select data-c="bg">${[['sea', '🌊 海上'], ['space', '🪐 宇宙裡'], ['sky', '☁️ 漂浮在空中']].map(([k, v]) => `<option value="${k}" ${(c.bg || 'sea') === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <label>打開 App 先到</label><select data-c="landing">${[['home', '🏝️ 我的島']].concat(mainOpen() ? [['main', '⛰️ 主島']] : []).map(([k, v]) => `<option value="${k}" ${(c.landing || 'home') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="card"><h3>${f.first ? '4. ' : ''}島主夥伴</h3><div class="muted">每天在島上陪你的角色，由你自己創造。</div>
      <label>名字</label><input data-c="guide.name" value="${esc(c.guide.name)}" maxlength="12">
      <label>長相</label>${emo('guide.emoji', b1On() && !f.first && imgOf('guide') ? '' : c.guide.emoji)}${famUpl('guide', f)}
      <label>說話風格</label><select data-c="guide.tone">${Object.entries(TONES).map(([k, v]) => `<option value="${k}" ${c.guide.tone === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="card"><h3>${f.first ? '5. ' : ''}方向（最多 ${MAX_DIRS} 個）</h3><div class="muted">每個方向是島上的一個街區，住一位島民。每個方向放 1～${MAX_ITEMS} 個每週想做的項目。不用的項目可以收起來，累積的經驗值不會不見。</div>
      ${f.dirs.map((d, i) => `<div style="border-top:1px dashed var(--plum-light);margin-top:12px;padding-top:8px">
        <div class="row">${icSel(i, d.ic)}<input class="grow" data-d="${i}.name" value="${esc(d.name)}" maxlength="8" placeholder="方向的名字">
          ${d.items.some(it => it.row) ? '' : `<button type="button" class="ghost" data-deldir="${i}">✕</button>`}</div>
        <label>住在這個街區的島民</label><div class="row"><select data-d="${i}.who.emoji" style="width:72px">${EMOJIS.map(e => `<option ${d.who.emoji === e ? 'selected' : ''}>${e}</option>`).join('')}${isLd(d.who.emoji) ? `<option value="${esc(d.who.emoji)}" selected>插畫</option>` : ''}</select>
          <input class="grow" data-d="${i}.who.name" value="${esc(d.who.name)}" maxlength="12" placeholder="名字"></div>
        <input data-d="${i}.who.personality" value="${esc(d.who.personality)}" maxlength="60" placeholder="個性（選填），例如：嘴硬心軟" style="margin-top:4px">
        ${ldOpen() || isLd(d.who.emoji) ? `<div class="ldpick" data-dir="${i}">${ldGrid(d.who.emoji)}</div>` : ''}${famUpl(SLOT[d.slot], f, d)}${shopOn() ? laneSetup(d, i) : ''}
        <label>每週想做的項目</label>
        ${d.items.map((it, j) => `<div class="row${it.off ? ' off' : ''}" style="margin-top:4px"><input class="grow" data-i="${i}.${j}" value="${esc(it.name)}" maxlength="16" placeholder="例如：讀 20 頁">${shopOn() && (d.lanes || []).length >= 2 ? laneSel(d, i, j) : ''}
          ${it.row ? `<button type="button" class="ghost" data-off="${i}.${j}">${it.off ? '拿出來' : '收起來'}</button>` : `<button type="button" class="ghost" data-delitem="${i}.${j}">✕</button>`}</div>`).join('')}
        <button type="button" class="ghost" style="margin-top:6px" data-additem="${i}">＋ 項目</button></div>`).join('')}
      ${left ? `<div style="margin-top:12px"><div class="muted">加一個方向：</div><div class="row" style="gap:6px;margin-top:4px">
        ${SUGGEST.filter(x => !f.dirs.some(d => d.name === x.name)).map((x, k) => `<button type="button" class="ghost" data-sug="${SUGGEST.indexOf(x)}">${x.ic} ${x.name}</button>`).join('')}
        <button type="button" class="ghost" data-sug="-1">＋ 自己訂</button></div></div>` : ''}</div>
    ${f.first ? '' : modSetupCard(f)}
    <div class="card"><h3>${f.first ? '6. ' : ''}島嶼商店（選填）</h3><div class="muted">島幣可以換什麼？價格你自己訂。島幣是慢慢存下來的，不用急著一次用完。</div>
      ${c.shop.map((x, i) => `<div class="row" style="margin-top:6px"><input class="grow" data-c="shop.${i}.name" value="${esc(x.name)}" placeholder="例如：週末睡晚一點"><input style="width:80px" type="number" min="1" data-c="shop.${i}.price" value="${x.price}"></div>`).join('')}
      <div style="margin-top:8px"><button class="ghost" type="button" id="famShop">＋ 新增商品</button></div></div>
    <div class="row"><button id="famSave" class="grow">${f.first ? '開島！' : '儲存'}</button>${f.first ? '' : `<button class="ghost" onclick="draft={};go('more')">取消</button>`}</div>`;
  };
  window.bindSetup = function () {
    const f = draft.fam, c = f.cfg;
    const num = el => el.type === 'number' ? Number(el.value) : el.value;
    document.querySelectorAll('[data-c]').forEach(el => el.oninput = el.onchange = () => setPath(c, el.dataset.c, num(el)));
    document.querySelectorAll('[data-d]').forEach(el => el.oninput = el.onchange = () => setPath(f.dirs, el.dataset.d, el.value));
    document.querySelectorAll('[data-i]').forEach(el => el.oninput = () => { const [i, j] = el.dataset.i.split('.'); f.dirs[i].items[j].name = el.value; });
    document.querySelectorAll('.emojis').forEach(box => box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      setPath(c, box.dataset.key, b.dataset.v || b.textContent);
      box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
    document.querySelectorAll('.ldpick').forEach(box => box.onclick = e => {   // AVATAR_LD_v1：方向島民選插畫
      const b = e.target.closest('button'); if (!b) return;
      f.dirs[box.dataset.dir].who.emoji = b.dataset.v; render();
    });
    const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = () => { fn(el); render(); });
    on('[data-off]', el => { const [i, j] = el.dataset.off.split('.'); const it = f.dirs[i].items[j]; it.off = it.off ? 0 : 1; });
    on('[data-delitem]', el => { const [i, j] = el.dataset.delitem.split('.'); f.dirs[i].items.splice(j, 1); });
    on('[data-additem]', el => { const d = f.dirs[el.dataset.additem]; if (d.items.filter(it => !it.off).length >= MAX_ITEMS) return toast('每個方向最多 ' + MAX_ITEMS + ' 個項目'); d.items.push({ name: '' }); });
    on('[data-deldir]', el => f.dirs.splice(Number(el.dataset.deldir), 1));
    on('[data-sug]', el => {
      const slot = freeSlot(f); if (slot < 0) return;
      const x = SUGGEST[Number(el.dataset.sug)] || { name: '', ic: '⭐', items: [''] };
      f.dirs.push({ slot, name: x.name, ic: x.ic, who: { name: '', emoji: '🙂', personality: '' }, items: x.items.map(n => ({ name: n })) });
    });
    document.querySelectorAll('[data-mod]').forEach(el => el.onchange = () => { modToggle(f, el.dataset.mod, el.checked); render(); });   // FAM_MODS_P2_v1
    const consent = document.getElementById('famConsent'); if (consent) consent.onchange = () => { f.consent = consent.checked; };
    document.getElementById('famShop').onclick = () => { c.shop.push({ name: '', price: 10 }); render(); };
    document.getElementById('famSave').onclick = async () => {
      if (f.first && !f.consent) return toast('先看過「誰看得到什麼」並勾同意');
      if (!String(c.islandName || '').trim()) return toast('先幫島取個名字吧');
      if (!String(c.guide.name || '').trim()) return toast('幫島主夥伴取個名字吧');
      const dirs = f.dirs.map(d => Object.assign({ slot: d.slot, name: String(d.name || '').trim(), ic: d.ic, items: d.items.filter(it => it.row || String(it.name || '').trim()).map(it => Object.assign(it.row ? { row: it.row, name: it.name, off: it.off ? 1 : 0 } : { name: it.name }, shopOn() && (d.lanes || []).length >= 2 ? { lane: Number(it.lane) || 0 } : {})) },
        shopOn() ? { lanes: (d.lanes || []).map(l => ({ name: String(l.name || '').trim(), who: { name: String(l.who.name || '').trim(), emoji: l.who.emoji, personality: String(l.who.personality || '').trim() } })) } : {}));   // FAM_SHOP_v1
      if (dirs.some(d => (d.lanes || []).some(l => !l.name))) return toast('每條小巷都要有名字');
      if (dirs.some(d => (d.lanes || []).some((l, k) => d.lanes.findIndex(x => x.name === l.name) !== k))) return toast('同一個方向裡，兩條小巷的名字一樣了');
      if (!dirs.length) return toast('至少訂一個方向');
      if (dirs.some(d => !d.name)) return toast('每個方向都要有名字');
      if (dirs.some((d, i) => dirs.findIndex(x => x.name === d.name) !== i)) return toast('兩個方向的名字一樣了');
      if (dirs.some(d => GROUP0[d.name] && GROUP0[d.name] !== SLOT[d.slot])) return toast('「' + dirs.find(d => GROUP0[d.name] && GROUP0[d.name] !== SLOT[d.slot]).name + '」這個名字島上用過了，換一個吧');
      if (dirs.some(d => !d.items.some(it => !it.off))) return toast('每個方向至少要有一個項目');
      const cfg = JSON.parse(JSON.stringify(c));
      cfg.shop = (cfg.shop || []).filter(x => String(x.name || '').trim()).map(x => ({ name: String(x.name).trim().slice(0, 30), price: Math.max(1, Math.round(Number(x.price) || 1)) }));
      cfg.residents = {}; cfg.roommates = {};
      f.dirs.forEach(d => { const s = SLOT[d.slot]; cfg.residents[s] = { name: String(d.who.name || '').trim() || d.name + '島民', emoji: d.who.emoji || '🙂', personality: String(d.who.personality || '').trim(), relation: '', speech: '', intro: '', food: FOOD_DEFAULT[s] }; });
      const btn = document.getElementById('famSave'); btn.disabled = true;
      try {
        S = await call('saveIsle', { consent: f.consent, dirs: dirs, mods: modsPayload(f) });   // FAM_MODS_P2_v1
        S = await call('saveConfig', cfg); D = derive(S);
      } catch (e) { btn.disabled = false; return toast('沒有存到：' + (e.message || e)); }
      toast(f.first ? '🏝️ ' + cfg.islandName + ' 開島成功！' : '存好了');
      draft = {}; go('home');
    };
  };

  // 「她的島」對家人說成她的島名（HER_LABEL_v1，爸爸 10/29）；拿不到島名就照稱呼說關係
  const HER_REL = { 爸爸: '女兒', 媽媽: '女兒', 姐姐: '妹妹', 姑姑: '姪女' };
  const herRel = () => (HER_REL[S && S.who && S.who.name] || '島主') + '的島';
  window.herIsle = () => S && S.herName ? S.herName : herRel();
  window.herGo = () => S && S.herName ? '去' + S.herName + (S.herCall ? '（' + S.herCall + '）' : '') : '去' + herRel();
  // ---------- 畫面畫好以後：上方橫幅、收掉會考專用的按鈕、島主夥伴第一次打招呼 ----------
  function after(t) {
    const app = document.getElementById('app');
    app.insertAdjacentHTML('afterbegin', (t === 'day' ? '<div data-card="daylog" style="display:contents">' : '') + `<div class="card" style="background:var(--c-fukamidori-41);color:#fff"><div class="row"><b class="grow">🏝️ ${esc(D && D.cfg && D.cfg.islandName ? D.cfg.islandName : D && D.cfg && D.cfg.callMe ? D.cfg.callMe + '的島' : '我的島')}</b>
      <button style="background:transparent;color:#fff;border:1px solid #fff;padding:6px 12px;min-height:44px" onclick="openPort()">🎈 去飛船碼頭</button><!-- FAM_BANNER_v1 --></div></div>` + (t === 'day' ? '</div>' : ''));
    const rm = el => el && el.remove();
    // 家人島沒有的卡片（日めくり的分享按鈕、跨科連結、燈塔的話、學習顧問、管理員上傳圖片）由 Index.html 的 card() 照 OWN_CARDS 不畫；這裡只剩管理員介紹裡講到它們的那幾行
    app.querySelectorAll('li').forEach(li => { if (/分享給家人|每天會寫一句話/.test(li.textContent)) rm(li); });   // 日めくり還不能分享；小島管理員每天的一句話要 AI（2c-2）
    if (t === 'plan') {
      const scan = document.getElementById('scanFile'); if (scan && !scanOn()) { const card = scan.closest('.card'); rm(scan.closest('label')); if (card) card.querySelectorAll('.muted').forEach(m => { if (m.querySelector('[onclick*="abbr"]')) rm(m); }); }
      app.querySelectorAll(scanOn() ? '[onclick*="go(\'items\')"]' : '[onclick*="go(\'abbr\')"],[onclick*="go(\'items\')"]').forEach(rm);   // FAM_COMMON2_v1
    }
    if (t === 'keeper' && b1On()) { const up = app.querySelector('#app input[type=file]'); if (up && up.closest('.row')) { const row = up.closest('.row'); row.classList.add('upl'); const im = row.querySelector('img.pic'); if (im) { im.style.cssText = 'width:56px;height:56px;border-radius:50%;border:3px solid #5b3a6b;object-fit:cover'; im.insertAdjacentHTML('afterend', '<span class="pill">使用中</span>'); } row.insertAdjacentHTML('afterend', FAM_IMG_NOTE); } }   // 管理員頁也寫誰看得到（文案審查 45）
    if (t === 'shop') {
      app.querySelectorAll('[onclick*="xqCard"]').forEach(b => rm(b.closest('.card')));
      const m = app.querySelector('.card h2 + .muted'); if (m && /挑戰任務/.test(m.textContent)) m.innerHTML = `你有 <b>${D.coins}</b> 枚島幣。經驗值可以換島幣，島幣換你自己訂的獎勵，商品在「更多 → 修改我的島」新增。`;
    }
    if (t === 'home') app.querySelectorAll('.district .grade').forEach(g => { const box = g.closest('.district'); rm(g); if (box && box.lastElementChild && /Boss|試煉/.test(box.lastElementChild.textContent)) rm(box.lastElementChild); });
    // 2c-1：還沒同意交給 AI，寫一句的地方上面先放說明和同意按鈕；不同意也可以交，老師用內建句子回
    if (t === 'wlesson' && !S.save.aiOk && !(draft.wl && (draft.wl.book === 'zw' || draft.wl.book === 'sx' || draft.wl.book === 'lh'))) {   // LH_v1   // SX_v1   // ESSAY_A_v1：作文助教不叫 AI
      const go = document.getElementById('wGo');
      if (go) go.insertAdjacentHTML('beforebegin', `<div class="card" id="famAiOk" style="margin:8px 0;background:var(--c-kinari-95_12)"><div class="muted" style="line-height:1.7">${AI_OK}</div>
        <button class="ghost" style="width:100%;margin-top:8px" onclick="famAgreeAi()">我看過了，同意</button>
        <div class="muted" style="font-size:12px;margin-top:6px">先不同意也可以寫，老師會用事先寫好的一句話回你。</div></div>`);
    }
    if (ownMode()) { const w0 = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); for (let n; (n = w0.nextNode());) [['讀書計時', '專心計時'], ['讀書計畫', '本週計畫']].forEach(([x, y]) => { if (n.nodeValue.indexOf(x) >= 0) n.nodeValue = n.nodeValue.split(x).join(y); }); }   /* FAM_WEEKPLAN_v1 文案 370 */
    if (b1On()) { const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) [['讀書計時', '專心計時'], ['讀書計畫', '我的計畫']].forEach(([x, y]) => { if (n.nodeValue.indexOf(x) >= 0) n.nodeValue = n.nodeValue.split(x).join(y); }); }   // B1（文案審查 10/28）：家人島的計時叫專心計時，首頁、音樂廳同一包一起改
    if (t === 'home') visitRefresh();
    commonAfter();   // FAM_COMMON_v1
    common2After(t);   // FAM_COMMON2_v1
    app.querySelectorAll('[onclick^="shareDiaryPage"],[onchange^="shareDiaryPage"]').forEach(b => {   // 互訪：分享按鈕的字和說明；FAM_VISIT 沒開就不給分享（沒有人看得到）
      const box = b.tagName === 'INPUT' ? b.closest('label') : (b.tagName === 'BUTTON' ? b : null);   // FAM_SEECHK_v1：分享重整起是勾選框（她那邊的字是乘船券），家人島換成互訪的字
      if (!box) return rm(b);   // 認不出來的寫法（沒有 label 的勾選框、不是按鈕的東西）就拿掉，不留她那邊的字
      famGuestBox(b);   // FAM_TICKET_v1：日めくり「也放進乘船券」
      const dn = `<div class="muted famDiaryNote" style="font-size:12px;width:100%;text-align:right">${DIARY_NOTE}</div>`;   // FAM_DIARYNOTE_v1
      if (!S.visitOk) { if (!box.parentNode.querySelector('.famDiaryNote')) box.insertAdjacentHTML('afterend', dn); return rm(box); }
      if (box !== b) { [...box.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); }); box.insertAdjacentText('beforeend', ' 分享給來看的家人'); }
      else b.textContent = /已分享/.test(b.textContent) ? '👀 已分享（按一下收回）' : '分享給來看的家人';
      if (!box.parentNode.querySelector('.famShareNote')) box.insertAdjacentHTML('afterend', `<div class="muted famShareNote" style="font-size:12px;width:100%;text-align:right">${SHARE_NOTE}</div>`);
      if (!box.parentNode.querySelector('.famDiaryNote')) (box.parentNode.querySelector('.famShareNote') || box).insertAdjacentHTML('afterend', dn);   // FAM_DIARYNOTE_v1
    });
    if (t === 'home' && D.cfg && local.get('famMet:' + S.who.name) !== '1') {
      const g = guide(), hudEl = document.getElementById('hudCard');
      if (hudEl) hudEl.insertAdjacentHTML('afterend', `<div class="card" id="famHello"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="avatar">${g.pic}</span>
        <div class="speech grow">${esc(D.cfg.callMe || S.who.name)}，你好！我是${esc(g.name)}，這座島的島主夥伴。島會跟著你訂的方向一點一點長大，到「📅 計畫」排好這週，我們就開始吧。</div></div>
        <div class="row" style="margin-top:8px"><button class="grow" onclick="local.set('famMet:${esc(S.who.name)}','1');document.getElementById('famHello').remove()">好，開始吧</button></div></div>`);
    }
  }

  // ---------- 港口選單（10/27）：每個目的地 { ic, name, on, go }；on() 為 true 才列出來 ----------
  const PORT = [
    { ic: '🏝️', name: '去看她的島', on: () => true, go: () => famOwnSwitch(false) },
    { ic: '⛰️', name: '去主島', on: () => mainOpen(), go: () => go('mainisle') },
    { ic: '📜', name: '去智慧島', on: () => wisdomOn(), go: () => go('wisdom') }];   // 2c-1：港口選單加智慧島
  window.famPort = PORT;
  function closePort() { const el = document.getElementById('famPort'); if (el) el.remove(); }
  function openPort() {
    closePort();
    // 爸爸 10/28：每座島的港口都列「自己的島、主島、智慧島、其他家人的島」，她是家人之一（她的島排在其他家人的島第一個）；自己的島標「你在這裡」、按不下去
    const list = [{ ic: '🏝️', name: '我的島（你在這裡）', here: 1 }].concat(PORT.filter(p => p.on() && p.name !== '去看她的島'), PORT.filter(p => p.name === '去看她的島').map(p => Object.assign({}, p, { name: herGo() })),
      ((S && S.famVisit) || []).filter(n => n !== S.who.name).map(n => ({ ic: '🏝️', name: '去' + famIsleLabel(n), go: () => openFamVisit(n) })));   // 互訪；島名和稱呼都是本人自己填的（爸爸 10/28），她的島是她的島名（她自己填了稱呼才加括號）
    document.body.insertAdjacentHTML('beforeend', `<div id="famPort" style="position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center" onclick="if(event.target===this)this.remove()">
      <div class="card" style="width:100%;max-width:480px;margin:0 16px 16px"><h3 style="margin-top:0">🎈 今天想去哪裡？</h3>
      ${list.map((p, i) => `<button class="opt" style="width:100%;margin-top:6px${p.here ? ';background:#eee;color:#888;border-color:#ddd' : ''}" data-port="${i}"${p.here ? ' disabled' : ''}>${p.ic} ${esc(p.name)}</button>`).join('')}
      <button class="ghost" style="width:100%;margin-top:10px" data-port="-1">留在島上</button></div></div>`);
    document.querySelectorAll('#famPort [data-port]').forEach(b => b.onclick = () => { const p = list[Number(b.dataset.port)]; closePort(); if (p) p.go(); });
  }
  window.openPort = openPort;
  // ---------- 島の屋台（爸爸 10/28：姐姐開島時就有）：她的屋台，換成家人的字；素材照她的規則，不能買、不能賣 ----------
  KEEP_PLACE.push('yatai'); OWN_TABS.push('yatai');
  if (OWN_FNS.indexOf('saveCraft') < 0) OWN_FNS.push('saveCraft');
  PLACES.yatai = Object.assign({}, PLACES.yatai, { about: ['每完成一個項目，那個方向的島民會塞一個素材給你（每個方向一天最多 3 個）', '某個方向這週排的項目全部做完，會拿到稀有素材。除了那個方向的稀有素材，還會多拿到 1 個別的稀有素材', '料理大多要兩三個方向的素材，湊齊了按「做」就好', '拿到新的素材，我就教你一道用得到它的料理', '某個方向當天用專心計時（補記也算）加起來滿 30 分鐘，那個方向的島民也會塞一個素材給你（一天一個）。和完成項目拿到的合起來算，每個方向一天最多 3 個。'] });   // FAM_MATTIME_v1
  window.matStreet = m => { const s = MATS[m].s; return s === '智' ? '智慧島的老師' : resident(s).name + '（' + SUBJECT_NAME[s] + '）'; };
  function yataiSay() {
    const ready = DISHES.filter(canCook), n = Object.values(D.mats.have).reduce((a, x) => a + x, 0);
    const lines = [ready.length ? '今天的素材可以做' + ready[daySeed() % ready.length].n + '喔，要試試看嗎？' : '素材再多一點就能開火了，我幫你把鍋子顧好。',
      n ? '你的竹籃裡有 ' + n + ' 個素材，都是你一項一項做到的。' : '完成一個項目，那個方向的島民就會塞素材給你，帶來我這裡吧！',
      '料理大多要兩三個方向的素材，湊齊了就能做。'];
    return lines[(daySeed() + n) % lines.length];
  }
  // YATAI_GIFT_FAM_v1（注意：這支 IIFE 裡 2402 行有同名的區域 giftWho（書籤信用），所以要用 window.giftWho 拿 index.html 的那支）：送料理（index.html 的 giftDishNow 擋了 ownMode，家人島在這裡補一份，只拿掉那個條件；後端 own:giftDish 11/16 已開）
  window.giftDishNow = async function (to) {
    const d = dishOf(draft.gift), w = window.giftWho().find(x => x.to === to); if (!d || !w || giftBusy) return;
    giftBusy = true; render();
    try {
      await flush(); S = await call('giftDish', d.id, to); D = derive(S);
      const e = D.mats.gifts.filter(x => x.to === to && x.at === S.today && x.dish === d.id).pop(), set = GIFT_THANKS[e && e.fav ? 'fav' : 'other'];
      draft.thanks = { pic: w.pic, name: w.name, line: set[(daySeed() + d.id.length) % set.length].replace('{d}', d.n) }; draft.gift = null;
    } catch (err) { toast('沒送成：' + (err.message || err)); }
    giftBusy = false; render();
  };
  { const guideS0 = window.viewGuide;   // GUIDE_SLEEP_v1：家人島的睡眠、身體測量（文案 382；身體測量四句同 v2.52.79.6），模組有開才列，放在「🏃 運動」後面
    window.viewGuide = function () {
      const h = guideS0.apply(this, arguments), P = t => `<p style="line-height:1.7">${t}</p>`, has = id => MOD_LINKS.some(l => l.id === id);
      const c = (has('sleep') ? `<div class="card"><h3>💤 睡眠</h3>${P('在「運動健康」的「生活小紀錄」點「睡眠」，記上床和起床的時間，馬上看得到睡了多久。')}${P('忘了記也可以補記：在記錄卡上方選「前晚」或「其他天」，最近 12 個月內的都可以，記過的日子可以改或刪。')}${P('上床時間如果選成下午 12:00 到 4:59，會當成凌晨，例如下午 12:30 會當成凌晨 12:30。')}${P('「睡眠的變化」的圖可以選 2 週、1 個月、3 個月，或「自訂…」自己選從哪一天到哪一天，最長 12 個月。時數、綜合、睡眠分數、要留意，四個指標都有 7 天平均線，也能匯出 CSV 檔。')}${P('睡眠的紀錄在 App 裡只有你自己看得到。')}</div>` : '')
        + (has('body') ? `<div class="card"><h3>📏 身體測量</h3>${P('在運動健康頁的「生活小紀錄」點「身體測量」，記體重、血壓這些數字，想量的時候再記就好。要記哪幾項、排什麼順序，按「⚙️ 項目」調整，也可以自己加最多 3 項。')}${P('忘了記也可以補記最近 12 個月，記過的日子點「最近的紀錄」可以改或刪。')}${P('記身體測量的那一天有 +' + (typeof BODY_GREEN === 'number' ? BODY_GREEN : 10) + ' 🌱 綠點，一天算一次，補記的也算；14 天以前的日子補記，只記錄、不算綠點。')}${P('只跟自己的過去比，不排名，在 App 裡只有你自己看得到。')}</div>` : '');
      if (!c) return h;
      const i = h.indexOf('<div class="card"><h3>🪙 島幣</h3>');
      return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
    }; }
  { const guideN0 = window.viewGuide;   // FAM_YNEWS_v1：玩法說明一句（文案審查 369）
    window.viewGuide = function () {
      const h = guideN0.apply(this, arguments), c = '<div class="card"><h3>📰 昨日新聞</h3><p style="line-height:1.7">首頁嚮導的卡片下面，每天有一則昨天的新聞，全家看到的是同一則。新聞是 AI 用 Google 搜尋整理的，偶爾可能不精確，有疑問就點來源確認。</p></div>';
      const i = h.indexOf('<div class="card"><h3>🪙 島幣</h3>');
      return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
    }; }
  const guideY0 = window.viewGuide;   // YATAI_GIFT_FAM_v1：玩法說明的屋台段（文案審查 374）
  window.viewGuide = function () {
    const h = guideY0.apply(this, arguments), i = h.lastIndexOf('<div class="row">');
    const c = '<div class="card"><h3>🍢 島の屋台（素材與料理）</h3><p style="line-height:1.7">🍱 做好的料理可以送給島民或智慧島的老師：點一道料理，再點要送的人，每位一天收一份。送料理不會拿到島幣或經驗值，只會讓你們的交情變深。</p></div>';
    return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
  };
  const guideC0 = window.viewGuide;   // FAM_CARRY_v1_guide：玩法說明的連結小人（文案審查 420）
  window.viewGuide = function () {
    const h = guideC0.apply(this, arguments), i = h.lastIndexOf('<div class="row">');
    const c = '<div class="card"><h3>🧳 連結的小人</h3><p style="line-height:1.7">你這週記下的連結，會有小人把它從一個方向搬到另一個方向，走一會、停一會。點小人，看看搬的是哪一條。一週最多搬 3 條，沒有獎勵。來拜訪的人看不到。</p></div>';
    return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
  };
  window.viewYatai = function () {
    const kp = keeperOf('yatai'), M = D.mats;
    const basket = SUBJECTS.concat(['智'], ['國', '英', '數', '自', '社'].filter(x => SUBJECTS.indexOf(x) < 0)).map(s => { const ms = Object.keys(MATS).filter(m => MATS[m].s === s && ((M.got[m] || 0) > 0 || (M.have[m] || 0) > 0));   /* FAM_SWAP_v1：買來的、換來的素材（包括這座島沒有的方向的素材）也要在竹籃看得到；本來只列做出來的，換素材卡有、竹籃卻寫空空的 */
      return ms.length ? `<div class="row" style="gap:6px;margin-top:6px;align-items:center"><span class="muted" style="width:56px">${s === '智' ? '智慧島' : SUBJECTS.indexOf(s) < 0 ? '其他' : esc(SUBJECT_NAME[s])}</span>${ms.map(m => `<span class="pill" ${MATS[m].rare ? 'style="border:1px solid var(--gold)"' : ''}>${matText(m)} ×${M.have[m]}</span>`).join('')}</div>` : ''; }).join('');
    const menu = DISHES.map(d => { const know = knowDish(d), ok = canCook(d), n = M.cooked[d.id] || 0;
      if (!know) return `<div class="item off"><span class="avatar">❔</span><div class="name"><b>？？？</b><div class="muted">拿到其中一種素材，店主就會教你</div></div></div>`;
      return `<div class="item"><span class="avatar">${d.ic}</span><div class="name"><b>${d.n}</b>${d.rare ? ' <span class="pill" style="font-size:11px">稀有</span>' : ''}${n ? `<span class="muted">・做過 ${n} 次</span>` : ''}
          <div class="muted" style="font-size:13px">${Object.keys(d.use).map(m => `<span style="${(M.have[m] || 0) >= d.use[m] ? '' : 'color:var(--c-nezumi-39)'}">${matText(m)}${(M.have[m] || 0) >= d.use[m] ? '' : '（還差 ' + (d.use[m] - (M.have[m] || 0)) + ' 個）'}</span>`).join('＋')}</div></div>
        <button class="${ok ? '' : 'ghost'}" style="padding:6px 12px" ${ok ? `onclick="cookDish('${d.id}')"` : 'disabled'}>做</button></div>`; }).join('');
    const done = DISHES.filter(d => M.left[d.id]);
    return `<div class="card"><h2 style="margin:0">🍢 島の屋台</h2><div class="muted">碼頭邊的小攤子。用完成項目拿到的素材做料理。</div>
        ${placeIntro('yatai')}
        ${kp && local.get('islandMet:yatai') ? `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><span style="font-size:28px">${kpPic(kp)}</span><div class="speech grow" style="font-size:14px"><b>${esc(kp.name)}</b>${kp.role ? '（' + esc(kp.role) + '）' : ''}：${esc(yataiSay())}</div></div>` : ''}</div>
      <div class="card"><h3>🧺 你的竹籃</h3>${basket || '<div class="muted">還空空的。在首頁把今天的項目勾「完成」，那個方向的島民就會塞素材給你（每個方向一天最多 3 個）。</div>'}
        <div class="muted" style="margin-top:8px;font-size:13px">某個方向這週排的項目全部做完，會拿到稀有素材。除了那個方向的稀有素材，還會多拿到 1 個別的稀有素材。${wisdomOn() ? '智慧島每上完一講，老師會送一樣珍品。' : ''}</div></div>
      ${S.b1Ok ? swapHtml() : ''}   <!-- FAM_SWAP_v1：換素材（index.html 的 swapHtml、swapNow；和買素材、收購同一個開關 FAM_B1） -->
      <div class="card"><h3>🍳 食譜</h3>${menu}</div>
      ${done.length || draft.thanks ? `<div class="card"><h3>🍱 做好的料理</h3>${giftHtml(done, b1On())}</div>` : ''}   <!-- YATAI_GIFT_FAM_v1 -->
      ${card('wearWork', wearWorkCard())}   <!-- WEARFAM_YATAI_v1 -->
      <div class="row"><button class="ghost grow" onclick="go('home')">回到我的島 🏝️</button>${kp ? `<button class="ghost" onclick="openKeeper('yatai')">${kpPic(kp)} 店主設定</button>` : ''}</div>`;
  };
  window.famAgreeAi = async function () {
    const note = (document.getElementById('wNote') || {}).value;
    try { S = await call('agreeAi'); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    if (draft.wl && note != null) draft.wl.note = note;
    toast('好，之後老師會照你寫的內容回你'); render();
  };
  // ---------- 互訪：讓家人來我的島看看（快照照乘船券的做法，只放下面列的東西） ----------
  const VISIT_YES = ['港口選單上的島名和你填的稱呼', '島名和等級、島的樣子和背景', '方向的名字和圖示、島民和島主夥伴的名字', '你的家的外觀、種的樹、衛星小島', '你按了分享的日めくり（家人都看得到）'];
  const VISIT_NO = ['計畫、每天的紀錄、達成率', '喝水、智慧島寫給老師的句子', '誰來看過（不記錄）'];
  function famSnapOf() {
    const live = liveDirs(), g = guide(), h = homeOf(), res = {}, pts = {}, p = pointsUntil(null);
    live.forEach(d => { const k = SLOT[d.slot], r = resident(k); res[k] = { name: r.name, emoji: r.emoji, personality: r.personality || '' }; });
    Object.keys(p).forEach(k => { const g2 = GROUP[k] || k; pts[g2] = (pts[g2] || 0) + p[k]; });
    return { v: 1, at: S.today, title: D.cfg.islandName || '我的島', level: D.level, season: solarTerm(S.today), bg: D.cfg.bg || 'sea', walk: D.exDays.length,
      guide: { name: g.name, emoji: g.emoji }, dirs: live.map(d => ({ slot: d.slot, name: d.name, ic: d.ic })), residents: res, pts, bond: D.bond,
      home: h ? Object.assign({ tier: houseTier().key, roof: h.roof, wall: h.wall, name: h.name, flowers: shownFurniture().includes('flower') }, typeof home3Ctx === 'function' ? home3Ctx(false) : {}) : null,
      garden: gardenCtx(), islets: islets().map(x => ({ key: x.key, slot: x.slot, style: x.style, name: isletName(x), ic: ISLET_STYLES[x.style].ic, keeper: '' })) };
  }
  function visitOn() { return !!(S.save.visit && S.save.visit.on); }
  function visitCard() {
    if (!S.visitOk) return '';
    const on = visitOn();
    return `<div class="card" id="famVisitCard"><h3>🏝️ 讓家人來我的島看看</h3>
      <div class="muted" style="line-height:1.7">${on ? '開著：家人可以從港口或主島來看你的島，看到的是 ' + esc(short(S.save.visit.at)) + ' 的樣子（每天第一次打開島時會更新）。' : '打開以後，家人可以從港口或主島來看你的島，只能看，不會改到任何東西。'}</div>
      <div class="row" style="align-items:flex-start;margin-top:8px"><div class="grow" style="min-width:150px"><b style="color:var(--c-matcha-46_2)">✅ 看得到</b>
        <ul style="margin:4px 0;padding-left:18px">${VISIT_YES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="grow" style="min-width:150px"><b style="color:var(--plum)">🙈 看不到</b><ul style="margin:4px 0;padding-left:18px">${VISIT_NO.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      ${on ? visitPick() : ''}
      <button class="${on ? 'ghost' : ''}" style="width:100%;margin-top:8px" onclick="famVisitSet(${on ? 'false' : 'true'})">${on ? '關掉，不讓人來看' : '打開，讓家人來看看'}</button></div>`;
  }
  // FAM_VISITPICK_v1：誰可以來（美術樣稿 12/11、文案 328 定稿）。每按一位就存一次整份名單；舊設定（沒有 to）進頁先提示一次
  if (OWN_FNS.indexOf('saveVisitTo') < 0) OWN_FNS.push('saveVisitTo');
  const VISIT_PRIVATE = '你選了哪些家人，在 App 裡只有你自己看得到。';
  let visitPickBusy = false;
  function visitWhoLabel(n) {
    if (n === 'her') return (S && S.herCall) || (typeof herCall === 'function' ? herCall() : '家人');
    const i = ((S && S.famVisitInfo) || {})[n] || {}; return i.callMe || n;
  }
  function visitPick() {
    const v = S.save.visit || {}, legacy = v.to === undefined || v.to === null, sel = Array.isArray(v.to) ? v.to : [];
    const list = ['her'].concat(Array.isArray(S.visitWho) ? S.visitWho : []).filter((n, i, a) => n !== S.who.name && a.indexOf(n) === i);
    const rows = list.map(n => { const on = sel.indexOf(n) >= 0, lb = visitWhoLabel(n);
      return `<div class="row" style="align-items:center;gap:8px 12px;padding:6px 0;border-top:1px solid #ece4f0"><div class="grow" style="min-width:0;font-weight:600;overflow-wrap:anywhere">${esc(lb)}</div>
        <button type="button" role="switch" aria-checked="${on}" aria-label="${esc(lb)}：${on ? '可以' : '不用'}" onclick="famVisitTo('${esc(n)}')" style="flex:0 0 auto;min-height:44px;min-width:84px;padding:0 14px;border-radius:12px;white-space:nowrap;font-size:14px;${on ? 'background:var(--plum);border:2px solid var(--plum);color:#fff;font-weight:700' : 'background:#fff;color:#5f5a55;border:2px solid #5f5a55'}">${on ? '✓ 可以' : '不用'}</button></div>`; }).join('');
    return `<div id="famVisitPick" style="margin-top:12px"><h4 style="margin:0 0 4px;font-size:15px">誰可以來</h4>
      ${legacy ? '<div style="background:var(--sand);border-radius:10px;padding:8px 10px;margin:4px 0;line-height:1.6">你的島，現在所有家人都看得到。選了家人之後，就只有你選的家人看得到。</div>' : ''}
      <div class="muted" style="line-height:1.7">你選的家人，才看得到你的島。沒選的家人看不到，也不會收到通知。隨時可以改。</div>
      ${rows}<div class="muted" style="margin-top:8px">${legacy ? '' : sel.length ? '已選 ' + sel.length + ' 位' : '沒有選任何人'}</div>
      <div class="muted" style="margin-top:4px;font-size:12px">${VISIT_PRIVATE}</div></div>`;
  }
  window.famVisitTo = async function (who) {
    if (visitPickBusy) return; visitPickBusy = true;
    const v = S.save.visit || {}, cur = Array.isArray(v.to) ? v.to.slice() : [], i = cur.indexOf(who);
    if (i >= 0) cur.splice(i, 1); else cur.push(who);
    try { S = await call('saveVisitTo', cur); D = derive(S); } catch (e) { toast('沒有存到：' + (e.message || e)); } finally { visitPickBusy = false; }
    render();
  };
  window.famVisitSet = async function (on) {
    try { S = await call('saveVisit', on, on ? famSnapOf() : null); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    toast(on ? '打開了，家人可以來看你的島' : '關掉了，現在誰都看不到'); render();
  };
  let visitFresh = false;
  function visitRefresh() {   // 每天第一次打開島時，用今天的樣子更新快照（不重畫畫面）
    if (visitFresh || !S.visitOk || !visitOn() || S.save.visit.at === S.today) return;
    visitFresh = true;
    call('saveVisit', true, famSnapOf()).then(st => { S = st; D = derive(S); }).catch(() => {});
  }
  // 日めくり分享：家人島的字（爸爸 10/28：分享以後所有家人都看得到，包括她）
  const SHARE_NOTE = '分享後，所有家人都看得到；已經被看過的收不回';
  const DIARY_NOTE = '沒分享的頁，在 App 裡只有你自己看得到。日記存在 App 管理員的試算表，App 管理員技術上打得開，但答應過不會去讀沒分享的頁。';   // FAM_DIARYNOTE_v1 11/24 決策、文案審查 276
  window.shareDiaryPage = function (date) {
    const d = Object.assign({}, S.save['diary:' + date]); if (!d.text) return;
    d.shared = !d.shared; S.save['diary:' + date] = d;
    queueSave('diary:' + date, 'saveDiary', date, d.text, d.shared, d.emoji || '');
    toast(d.shared ? '這一頁分享出去了，家人都看得到' : '收回了；已經被看過的收不回'); render();
  };
  // 上傳自己的圖片（FAM_IMG_v1，爸爸 10/29、工程顧問 10/29）：FAM_B1 開了、不是第一次開島、這條街已經存過才有
  const FAM_IMG_NOTE = '<div class="muted" style="font-size:12px;margin-top:4px">上傳的圖片目前只有你自己在島上看得到，來作客的家人看到的還是 emoji。別人的照片，先問過本人再放。</div>';   // 文案審查 45
  window.famUpl = function (key, f, d) {
    if (!b1On() || f.first || !key) return '';
    if (d && !((S.save.isle && S.save.isle.dirs) || []).some(x => x.slot === d.slot)) return '';
    const src = imgOf(key);
    return `<div class="row upl famUpl" data-img="${esc(key)}" style="margin-top:6px">${src ? `<img src="${src}" alt="" style="width:56px;height:56px;border-radius:50%;border:3px solid var(--plum);object-fit:cover"><span class="pill">使用中</span>` : ''}
      <label class="btn">${src ? '換一張圖片' : '或上傳自己的圖片'}<input type="file" accept="image/*" hidden></label>
      ${src ? '<button type="button" class="ghost" data-del>改回 emoji</button>' : ''}</div>${key === 'guide' ? FAM_IMG_NOTE : ''}`;
  };
  const famBind0 = window.bindSetup;
  window.bindSetup = function () {
    famBind0.apply(this, arguments);
    document.querySelectorAll('.famUpl').forEach(box => {
      const key = box.dataset.img;
      box.querySelector('input').onchange = async e => {
        const file = e.target.files[0]; if (!file) return;
        toast('圖片處理中…');
        try { const d0 = draft.fam; S = await call('saveImage', key, await shrinkImage(file)); D = derive(S); draft.fam = d0; toast('圖片換好了！'); render(); }
        catch (err) { toast('沒有換成功：' + (err.message || err)); }
      };
      const del = box.querySelector('[data-del]');
      if (del) del.onclick = async () => { try { const d0 = draft.fam; S = await call('saveImage', key, ''); D = derive(S); draft.fam = d0; render(); } catch (err) { toast('沒有改成：' + (err.message || err)); } };
    });
  };
  // ---------- 書店與小巷（FAM_SHOP_v1，爸爸 10/29「全部一次做」、工程顧問 10/29 排 11/20）：FAM_SHOP 開了才有 ----------
  const shopOn = () => !!(S && S.shopOk);
  let shopReady = false, LANE_INFO = {};
  function shopOpen() {
    if (shopReady || !shopOn()) return; shopReady = true;
    OWN_TABS.push('bookstore'); KEEP_PLACE.push('books');   // 借她的 bookstore 分頁名稱：Index.html 的分頁表會叫 viewBookstore，下面換成家人的書架
    ['shelfAdd', 'bookAdd', 'bookRead', 'bookDel', 'bookCat'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    window.maybeMoreBooks = () => {}; window.seeBooksNow = () => {};   // 她的書店頁畫完會補書（叫 AI）、記已讀；家人的書架不叫 AI、不碰她的存檔
    const bl = PLACE_LINKS.find(x => x.key === 'books'); if (bl) { bl.on = () => true; bl.go = () => openFamBooks(); }
    PLACES.bookstore = Object.assign({}, PLACES.bookstore, { name: '書店', about: ['這裡是你自己的書架：可以從書單挑書，也可以自己加書', '讀完一本按「讀完了」，那個方向的街區裡會長出一個地標', '書架上的書，在島上只有你自己看得到'] });
  }
  // 小巷：方向・小巷 當作項目的科目（計畫、確認頁的小標題），GROUP 對回方向的位置，經驗值和島民照舊
  const lanesOf = d => !d.off && (d.lanes || []).length >= 2 ? d.lanes : null;
  const laneKey = (d, k) => d.name + '・' + (d.lanes[k] || d.lanes[0]).name;
  function laneApply(all) {
    let touched = false; LANE_INFO = {};
    all.forEach(d => { const L = lanesOf(d); if (!L) return;
      L.forEach((l, k) => { const key = laneKey(d, k); GROUP[key] = SLOT[d.slot]; LANE_INFO[key] = { name: l.name, mate: (l.who && l.who.name) || '', emoji: (l.who && l.who.emoji) || '🙂', slot: d.slot }; });
      d.items.forEach(x => { const key = laneKey(d, x.lane >= 0 && x.lane < L.length ? x.lane : 0);
        (S.allItems || []).concat(S.items).forEach(it => { if (it.row === x.row && it.subject !== key) { it.subject = key; touched = true; } }); }); });
    return touched;
  }
  function laneLayout() { const o = {}; liveDirs().forEach(d => { const L = lanesOf(d); if (L) o[SLOT[d.slot]] = L.map((l, k) => laneKey(d, k)); }); return o; }
  function laneLines(d) {
    const L = lanesOf(d); if (!L) return '';
    const p = pointsUntil(replay.idx);
    return `<div style="margin-top:10px">${L.map((l, k) => { const key = laneKey(d, k);
      return `<div class="lane"><span class="lane-name" style="flex-basis:110px">${esc((l.who && l.who.emoji) || '🙂')} ${esc(l.name)}<small>${esc((l.who && l.who.name) || '')}</small></span><span class="town">${town(p[key] || 0)}</span></div>`; }).join('')}</div>`;
  }
  function laneSetup(d, i) {
    const n = (d.lanes || []).length;
    return `<label>小巷（選填）</label><div class="muted" style="font-size:13px">一個方向可以再分成 2 或 3 條小巷，每條住一位室友，項目放進其中一條。</div>
      <div class="row" style="gap:6px;margin-top:4px">${[[0, '不分'], [2, '2 條'], [3, '3 條']].map(([k, t]) => `<button type="button" class="${n === k ? '' : 'ghost'}" data-lanes="${i}.${k}">${t}</button>`).join('')}</div>
      ${(d.lanes || []).map((l, k) => `<div class="row" style="margin-top:6px"><select data-d="${i}.lanes.${k}.who.emoji" style="width:72px">${EMOJIS.map(e => `<option ${l.who.emoji === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
        <input style="width:7em" data-d="${i}.lanes.${k}.name" value="${esc(l.name)}" maxlength="6" placeholder="小巷名字">
        <input class="grow" data-d="${i}.lanes.${k}.who.name" value="${esc(l.who.name)}" maxlength="12" placeholder="室友的名字（選填）"></div>`).join('')}`;
  }
  function laneSel(d, i, j) {
    const cur = Number(d.items[j].lane) || 0;
    return `<select data-lane="${i}.${j}" style="width:6.5em" aria-label="放在哪條小巷">${d.lanes.map((l, k) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(l.name || '第 ' + (k + 1) + ' 條')}</option>`).join('')}</select>`;
  }
  const shopBind0 = window.bindSetup;
  window.bindSetup = function () {
    shopBind0();
    if (!shopOn()) return;
    const f = draft.fam;
    document.querySelectorAll('[data-lanes]').forEach(el => el.onclick = () => {
      const [i, k] = el.dataset.lanes.split('.').map(Number), d = f.dirs[i], L = d.lanes || [];
      d.lanes = k ? Array.from({ length: k }, (_, m) => L[m] || { name: '', who: { name: '', emoji: '🙂', personality: '' } }) : [];
      d.items.forEach(it => { if (!(Number(it.lane) < k)) it.lane = 0; });
      render();
    });
    document.querySelectorAll('[data-lane]').forEach(el => el.onchange = () => { const [i, j] = el.dataset.lane.split('.'); f.dirs[i].items[j].lane = Number(el.value); });
  };
  // 書店：自己的書架
  window.openFamBooks = function (part) {   // part='shiori'：捲到「收到的書籤信」（收禮通知 12/1 的「打開」用）
    if (!keeperOf('bookstore')) return openKeeper('bookstore');
    draft = {}; tab = 'bookstore'; shioriBox = null; shioriLoad(); render(); window.scrollTo(0, 0);   // FAM_SHIORI_v1
    if (part === 'shiori') setTimeout(() => { const el = document.getElementById('shIn'); if (el) el.scrollIntoView({ block: 'start' }); }, 50);
  };
  const SHELF_CATS = BOOK_CATS.filter(c => c[0] !== 'BL');
  function shelf() {
    return Object.keys(S.save).filter(k => (k.startsWith('fshelf:') || k.startsWith('fbook:')) && S.save[k]).map(k => {
      const r = S.save[k], c = k.startsWith('fshelf:') ? BOOK_CATALOG.find(b => b.id === k.slice(7)) : null;
      if (k.startsWith('fshelf:') && !c) return null;
      const d = liveDirs().find(x => x.slot === r.slot) || liveDirs()[0];
      return { key: k, title: c ? c.title : r.title, author: c ? c.author : r.author, ic: c ? c.ic : '📘', hours: c ? c.hours : r.hours, readAt: r.readAt, at: r.at, d,
        land: c ? (LANDMARKS[c.id] || [])[1] : r.landmark, model: c && LANDMARKS[c.id] ? c.id : 'sign',
        cat: r.cat || (c && c.cat === 'BL' ? 'BL' : '') };   // FAMSHOP_CAT_v1：自己標的分類優先；書單的 BL 預設標 BL
    }).filter(Boolean).sort((a, b) => (!!a.readAt - !!b.readAt) || String(b.at).localeCompare(String(a.at)));
  }
  const viewBookstore0 = window.viewBookstore;
  window.viewBookstore = () => shopOn() ? viewFamBooks() : viewBookstore0();
  // FAMSHOP_CAT_v1：書架分類（只有島主自己看得到：後端 SEE_DROP 剝 cat、快照和乘船券本來就不帶書）
  const FAM_BOOK_CATS = ['漫畫', '輕小說', '動漫', 'BL', '小說'];   // 和 FamShop.gs 的 FAM_BOOK_CATS 一樣（測試會比）
  const FC_CSS = '.fcchips{display:flex;gap:6px;overflow-x:auto;white-space:nowrap;margin:8px 0;padding-bottom:2px;-webkit-overflow-scrolling:touch}.fcchip{flex:0 0 auto;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;border:1px solid #d8d4ce;background:#fff;color:var(--ink);border-radius:999px;padding:0 12px;font-size:13px;cursor:pointer}.fcchip.on{background:var(--plum-light);border:2px solid var(--plum)}button.fctag{font-size:12px;border-radius:6px;padding:2px 6px;background:#f7f1e5;color:#555;white-space:nowrap;border:0;min-height:0;line-height:1.4}';
  function fcCss() { if (!document.getElementById('famCatCss')) document.head.insertAdjacentHTML('beforeend', '<style id="famCatCss">' + FC_CSS + '</style>'); return ''; }
  const fcOf = b => b.cat || '';
  function fcChips(list) {   // draft.fcat：'' 全部、'none' 沒分類、其他＝分類名；沒有書的分類不畫
    const cur = draft.fcat || '', n = c => c === '' ? list.length : c === 'none' ? list.filter(b => !fcOf(b)).length : list.filter(b => fcOf(b) === c).length;
    const chips = [['', '全部']].concat(FAM_BOOK_CATS.map(c => [c, c])).concat([['none', '沒分類']]).filter(([c]) => c === '' || n(c));
    return `<div class="fcchips">${chips.map(([c, name]) => `<span class="fcchip${cur === c ? ' on' : ''}" onclick="famCatPick('${c}')">${cur === c ? '✓ ' : ''}${name} ${n(c)}</span>`).join('')}</div>`;
  }
  const fcList = list => { const cur = draft.fcat || ''; return cur === '' ? list : list.filter(b => cur === 'none' ? !fcOf(b) : fcOf(b) === cur); };
  function fcTag(b) {
    if (draft.fcEdit === b.key) return `<select onchange="famBookCat('${b.key}', this.value)" style="min-height:44px;font-size:13px;margin:0;width:auto"><option value="">沒分類</option>${FAM_BOOK_CATS.map(c => `<option value="${c}"${fcOf(b) === c ? ' selected' : ''}>${c}</option>`).join('')}</select>`;
    return fcOf(b) ? `<button type="button" class="fctag" onclick="draft.fcEdit='${b.key}';render()">${esc(fcOf(b))}</button>` : `<button type="button" class="ghost" style="padding:4px 10px;font-size:13px" onclick="draft.fcEdit='${b.key}';render()">選分類</button>`;
  }
  window.famCatPick = c => { draft.fcat = c; render(); };
  window.famBookCat = async (key, cat) => { const f = draft.fcat; draft.fcEdit = null; if (await shopCall('bookCat', key, cat)) { draft.fcat = f; toast(cat ? '分類改好了' : '拿掉分類了'); render(); } };
  function viewFamBooks() {
    const kp = keeperOf('bookstore'), list = shelf(), dirs = liveDirs(), on = new Set(list.map(b => b.key));
    const dsel = id => `<select id="${id}">${dirs.map(d => `<option value="${d.slot}">${esc(d.ic)} ${esc(d.name)}</option>`).join('')}</select>`;
    const row = b => `<div class="item"><span style="font-size:22px">${esc(b.ic)}</span><div class="name grow">${esc(b.title)}<div class="muted" style="font-size:12px">${b.author ? esc(b.author) + '・' : ''}${b.d ? esc(b.d.ic) + ' ' + esc(b.d.name) : ''}${b.readAt ? '・' + esc(short(b.readAt)) + ' 讀完' : ''}</div>
        ${b.readAt && b.d ? `<div class="bkland" onclick="go('home')">🏞️ ${esc(b.d.name)}那一區長出了「${esc(b.land || '小書屋')}」<span class="muted">・回小島看看 ›</span></div>` : ''}</div>
      <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">${fcTag(b)}<button class="${b.readAt ? 'ghost' : ''}" style="padding:4px 10px;font-size:13px" onclick="famBookRead('${b.key}', ${b.readAt ? 'false' : 'true'})">${b.readAt ? '↩️ 改回沒讀完' : '讀完了'}</button>
        <button class="ghost" style="padding:4px 10px;font-size:13px" onclick="famBookDel('${b.key}')">拿下來</button></div></div>`;
    const cat = draft.bcat || SHELF_CATS[0][0];
    // FAM_BOOKSCENE_v1：場景（她那頁同一個 bookScene）在標題下；管理員站櫃台，所以這句話旁不再放頭像；沒有店貓時多一顆養貓鈕
    return `<div class="card"><h2>📚 書店</h2>${bookScene()}${placeIntro('bookstore') || (kp ? `<div class="row" style="margin-top:6px;flex-wrap:nowrap;cursor:pointer" onclick="openKeeper('bookstore')">
        <div class="speech grow"><b>${esc(kp.name)}</b>${kp.role ? '（' + esc(kp.role) + '）' : ''}<br>いらっしゃいませ～<br>${list.some(b => !b.readAt) ? '書架上有 ' + list.filter(b => !b.readAt).length + ' 本書，挑一本想讀的就好。' : '要不要挑一本新書？'}</div></div>${keeperOf('bookcat') ? '' : `<button class="ghost" style="width:100%;margin-top:10px" onclick="openKeeper('bookcat')">🐾 ${esc(kp.name)}：「店裡好像少了一隻貓……要不要幫我們養一隻？」</button>`}` : '')}</div>
    <div class="card"><h3>我的書架</h3>${fcCss()}${list.length ? fcChips(list) + (fcList(list).map(row).join('') || '<div class="muted">這個分類沒有書。</div>') : '<div class="muted">書架還空空的。從下面的書單挑一本，或自己加一本吧。</div>'}
      <div class="muted" style="font-size:12px;margin-top:8px">讀完一本，那個方向的街區裡會長出一個地標。書架上的書，在島上只有你自己看得到。</div></div>${shioriHtml()}
    <div class="card"><h3>➕ 自己加一本</h3>
      <input id="fbTitle" maxlength="30" placeholder="書名"><input id="fbAuthor" maxlength="30" placeholder="作者（選填）" style="margin-top:4px">
      <select id="fbCat" style="margin-top:4px"><option value="">分類（選填）</option>${FAM_BOOK_CATS.map(c => `<option value="${c}">${c}</option>`).join('')}</select><div class="muted" style="font-size:12px;margin-top:4px">🔒 分類在 App 裡只有你自己看得到</div>
      <div class="row" style="margin-top:4px"><span class="muted">放在</span>${dsel('fbSlot')}<span class="muted">大約</span><input id="fbHours" type="number" min="0.5" max="20" step="0.5" value="4" style="width:70px"><span class="muted">小時</span></div>
      <input id="fbLand" maxlength="10" placeholder="讀完長出的地標（選填），例如：小書屋" style="margin-top:4px">
      <button style="width:100%;margin-top:8px" onclick="famBookAdd()">放上書架</button><div class="muted" style="font-size:12px;margin-top:6px">分類只是幫你整理書架，可以之後再改。</div></div>
    <div class="card"><h3>📚 從書單挑</h3><div class="row" style="gap:6px">${SHELF_CATS.map(([c, n]) => `<button type="button" class="${c === cat ? '' : 'ghost'}" style="padding:4px 10px;font-size:13px" onclick="draft.bcat='${c}';render()">${n}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><span class="muted">放在</span>${dsel('fbPickSlot')}</div>
      ${BOOK_CATALOG.filter(b => b.cat === cat).map(b => `<div class="item${on.has('fshelf:' + b.id) ? ' off' : ''}"><span style="font-size:22px">${esc(b.ic)}</span>
        <div class="name grow">${esc(b.title)}<div class="muted" style="font-size:12px">${esc(b.author)}・大約 ${b.hours} 小時</div><div class="muted" style="font-size:12px">${esc(b.about)}</div></div>
        ${on.has('fshelf:' + b.id) ? '<span class="muted" style="font-size:12px">在書架上</span>' : `<button class="ghost" style="padding:4px 10px;font-size:13px" onclick="famShelfAdd('${b.id}')">放上書架</button>`}</div>`).join('')}</div>
    <div class="row"><button class="ghost grow" onclick="go('home')">回到小島 🏝️</button></div>`;
  };
  const shopCall = async (fn, ...a) => { try { S = await call(fn, ...a); D = derive(S); const c = draft.bcat; render(); draft.bcat = c; return true; } catch (e) { toast('沒有存到：' + (e.message || e)); return false; } };
  window.famShelfAdd = async id => { const el = document.getElementById('fbPickSlot'), c = draft.bcat; if (await shopCall('shelfAdd', id, Number(el && el.value))) { draft.bcat = c; toast('放上書架了'); render(); } };
  window.famBookAdd = async () => {
    const v = id => (document.getElementById(id) || {}).value || '';
    if (!v('fbTitle').trim()) return toast('寫一下書名吧');
    if (await shopCall('bookAdd', { title: v('fbTitle'), author: v('fbAuthor'), slot: Number(v('fbSlot')), hours: Number(v('fbHours')), landmark: v('fbLand'), cat: v('fbCat') })) toast('放上書架了');
  };
  window.famBookRead = async (key, read) => { if (await shopCall('bookRead', key, read) && read) toast('🏞️ 讀完了！回小島看看長出來的地標'); };
  window.famBookDel = async key => { if (confirm('把這本從書架拿下來嗎？長出來的地標也會一起收起來。')) await shopCall('bookDel', key); };
  // ---- FAM_SHIORI_v1：家人之間的送書書籤（爸爸 11/1 選書籤；樣式 ① 藍染 ③ 稿紙 ④ 車票，美術 11/1）。寄件人自己那列 fgive、收件人那列 fgot，後端 FamShiori.gs ----
  ['shioriFrom', 'sendShiori', 'shioriIn', 'shioriOut', 'shioriTo', 'shioriBox', 'replyShiori'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  const SHIORI_STYLES = [['indigo', '藍染', 's-ai'], ['ruled', '稿紙', 's-genko'], ['ticket', '車票', 's-kippu']];
  const SHIORI_EG = ['我讀這本時想到你', '這本陪我度過一段時間，想送給你', '這本很好笑，想跟你分享'];
  const SHIORI_CSS = `.shiori{position:relative;width:160px;height:250px;margin:34px auto 0;box-sizing:border-box;border-radius:6px;padding:32px 16px 34px;font-size:14px;line-height:1.85;text-align:left;color:#2f2a26;box-shadow:0 2px 6px #0002;word-break:break-all;white-space:pre-wrap}
.shiori .hole{position:absolute;top:9px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#f7f1e5;box-shadow:inset 0 0 0 1.5px #0003}
.shiori .cord{position:absolute;top:-32px;left:50%;width:2px;height:46px;margin-left:-1px;background:#c8452d;border-radius:1px}
.shiori .from{position:absolute;left:16px;bottom:10px;font-size:12px;color:#5f5a55;white-space:nowrap}
.shiori .from:before{content:"— "}
.s-ai{background:#2b4a6f;padding:0;box-shadow:0 2px 6px #0003}
.s-ai .pat{position:absolute;inset:0;border-radius:6px;opacity:.28;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='12'%3E%3Cg fill='none' stroke='%23fff' stroke-width='1'%3E%3Ccircle cx='12' cy='12' r='11'/%3E%3Ccircle cx='12' cy='12' r='7'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3Ccircle cx='0' cy='12' r='11'/%3E%3Ccircle cx='24' cy='12' r='11'/%3E%3C/g%3E%3C/svg%3E")}
.s-ai .in{position:absolute;inset:26px 10px 10px;background:#fffdf8;border-radius:3px;padding:8px 8px 28px;box-sizing:border-box}
.s-ai .hole{background:#f7f1e5;box-shadow:inset 0 0 0 1.5px #fff8}
.s-ai .cord{background:#fffdf8}
.s-ai .from{left:8px;bottom:6px}
.s-genko{background:#fffdf8;border:1px solid #e3c9bd;background-image:repeating-linear-gradient(#0000 0 25px,#e9c0b4 25px 26px);background-position:0 31px;background-origin:padding-box;line-height:26px;padding-top:30px}
.s-genko .from{left:auto;right:12px;bottom:10px;background:#c8452d;color:#fff;padding:2px 5px;border-radius:2px;font-weight:700;letter-spacing:1px}
.s-genko .from:before{content:""}
.s-kippu{background:#e9dcc4;border-radius:4px;padding-top:58px;-webkit-mask:radial-gradient(circle 7px at 0 50px,#0000 98%,#000),radial-gradient(circle 7px at 100% 50px,#0000 98%,#000);-webkit-mask-composite:source-in;mask-composite:intersect}
.s-kippu .head{position:absolute;left:0;right:0;top:20px;height:30px;display:flex;justify-content:space-between;align-items:center;padding:0 14px;font-size:12px;color:#2b4a6f;font-weight:700;border-bottom:2px dashed #c9a273}
.s-kippu .head b{font-size:14px;color:#2f2a26}
.s-kippu .no{position:absolute;right:12px;bottom:8px;font:12px/1 ui-monospace,monospace;color:#9a6b4a}`;
  let shioriBox = null, shioriBusy = false, shioriCssOn = false;   // shioriBox = { in: 收到的, out: 寄出的, to: 誰開放讓我寄 }，進書店時去拿一次
  window.shDraft = { to: '', book: '', style: 'indigo', text: '', gate: null, gateEdit: false, reply: {} };
  const shioriNames = () => Object.keys(HER_REL).filter(n => n !== S.who.name);
  const shioriRender = () => { const c = draft.bcat; render(); draft.bcat = c; };
  function shioriLoad() {
    if (!shopOn() || shioriBusy) return; shioriBusy = true;
    call('shioriBox').then(b => { b = b || {}; shioriBox = { in: Array.isArray(b.in) ? b.in : [], out: Array.isArray(b.out) ? b.out : [], to: Array.isArray(b.to) ? b.to : [] }; })
      .catch(() => { shioriBox = { in: [], out: [], to: [], err: 1 }; }).then(() => { shioriBusy = false; if (tab === 'bookstore') shioriRender(); });
  }
  const shCall = async (fn, ...a) => { try { S = await call(fn, ...a); D = derive(S); return true; } catch (e) { toast(e.message || String(e)); return false; } };
  function shioriCard(b, from) {   // 一張書籤：樣式照寄件人選的；不認得的用藍染
    const st = SHIORI_STYLES.find(x => x[0] === b.style) || SHIORI_STYLES[0], msg = esc(b.note), f = esc(from);
    if (st[2] === 's-ai') return `<div class="shiori s-ai"><i class="pat"></i><i class="cord"></i><i class="hole"></i><div class="in"><span class="msg">${msg}</span><span class="from">${f}</span></div></div>`;
    if (st[2] === 's-kippu') return `<div class="shiori s-kippu"><div class="head"><span class="f">${f} 寄</span><span>→</span><b>給你</b></div><span class="msg">${msg}</span><span class="no">No.${esc(String(b.at || '').replace(/-/g, '').slice(4) || '0000')}</span></div>`;
    return `<div class="shiori s-genko"><i class="cord"></i><i class="hole"></i><span class="msg">${msg}</span><span class="from">${f}</span></div>`;
  }
  const shioriBook = id => id ? BOOK_CATALOG.find(x => x.id === id) : null;
  function shioriInRow(b) {
    const bk = shioriBook(b.book), r = shDraft.reply[b.key], k = b.key.replace(/'/g, '');
    return `<div style="margin-top:10px;padding-bottom:10px;border-bottom:1px dashed #ddd">${shioriCard(b, b.from)}
      <div class="muted" style="text-align:center;font-size:12px;margin-top:6px">${esc(b.from)}・${esc(short(b.at))}${bk ? '・夾在《' + esc(bk.title) + '》裡，想讀可以從下面的書單放上書架' : ''}</div>
      ${b.reply && r == null ? `<div class="muted" style="font-size:13px;margin-top:6px;text-align:center">你回了：${esc(b.reply)}　<button class="ghost" style="padding:2px 8px;font-size:12px" onclick="famShioriEdit('${k}', 1)">改</button> <button class="ghost" style="padding:2px 8px;font-size:12px" onclick="famShioriReply('${k}', '')">收回</button></div>`
        : r != null ? `<textarea id="shR_${k}" maxlength="60" rows="2" style="margin-top:6px" placeholder="在書籤信背面回一句（60 字內，也可以不回）">${esc(r)}</textarea><div class="row" style="margin-top:6px"><button class="grow" onclick="famShioriReply('${k}')">放回書裡</button><button class="ghost" onclick="famShioriEdit('${k}', 0)">先不用</button></div><div class="muted" style="font-size:12px;margin-top:4px">在 App 裡只有你和${esc(b.from)}看得到。不回的話，${esc(b.from)}那邊什麼都不會顯示。</div>`
        : `<div class="row" style="justify-content:center;margin-top:6px"><button class="ghost" style="padding:4px 12px;font-size:13px" onclick="famShioriEdit('${k}', 1)">回一句</button></div>`}</div>`;
  }
  function shioriOutRow(b) {
    const bk = shioriBook(b.book);
    return `<div class="item"><span style="font-size:20px">📑</span><div class="name grow">給${esc(b.to)}・${esc(short(b.at))}${bk ? '・《' + esc(bk.title) + '》' : ''}<div class="muted" style="font-size:12px">${esc(b.note)}</div>${b.reply ? `<div style="font-size:13px;margin-top:2px">${esc(b.to)}在背面回了：${esc(b.reply)}</div>` : ''}</div></div>`;
  }
  function shioriHtml() {
    if (!shopOn()) return '';
    if (!shioriCssOn) { document.head.insertAdjacentHTML('beforeend', '<style id="famShioriCss">' + SHIORI_CSS + '</style>'); shioriCssOn = true; }
    const me = S.who.name, kp = keeperOf('bookstore'), kpn = kp ? esc(kp.name) : '書店', names = shioriNames(), gate = S.save.shioriFrom, d = shDraft;
    if (!Array.isArray(gate) || d.gateEdit) {   // 第一次進書店先問；預設誰都不行（工程顧問 10/29、11/1）
      const pick = d.gate || [];
      return `<div class="card" id="shGate"><h3>📑 書籤信</h3><div class="muted">家人可以在送書時夾一張書籤信給你，也可以單獨寄一張。誰可以寄書籤信給你？沒選的人寄不進來，之後隨時可以改。</div>
        <div class="row" style="gap:6px;margin-top:8px">${names.map(n => `<button type="button" class="${pick.includes(n) ? '' : 'ghost'}" style="padding:4px 12px" onclick="famShioriPick('${n}')">${esc(n)}</button>`).join('')}</div>
        <button style="width:100%;margin-top:10px" onclick="famShioriGate()">${pick.length ? '就這幾位' : '先都不要'}</button></div>`;
    }
    const box = shioriBox || { in: [], out: [], to: [] }, left = 60 - String(d.text || '').length;
    let h = `<div class="card" id="shIn"><div class="row" style="align-items:baseline;flex-wrap:nowrap"><h3 class="grow" style="margin:0">📑 收到的書籤信</h3><button class="ghost" style="padding:2px 8px;font-size:12px;white-space:nowrap" onclick="famShioriGateEdit()">誰可以寄給我</button></div>
      ${!shioriBox ? '<div class="muted" style="margin-top:6px">翻一下書架…</div>' : box.in.length ? box.in.map(shioriInRow).join('') : `<div class="muted" style="margin-top:6px">書籤信會收在這裡。${gate.length ? '' : '你目前沒有讓任何人寄。'}</div>`}</div>`;
    h += `<div class="card"><h3>📑 寫一張書籤信</h3>
      <div class="muted">寫一句話給家人，可以夾在書單的一本書裡送過去，也可以只寄書籤信。${kpn}會在對方下次進書店時轉交。在 App 裡只有你和收到的人看得到。</div>`;
    if (!shioriBox) h += '<div class="muted" style="margin-top:6px">翻一下書架…</div></div>';
    else if (!box.to.length) h += '<div class="muted" style="margin-top:6px">沒有可以寄的人。</div></div>';   // 只列已經開放給自己的人，沒開放的不出現、不說原因（文案審查 107）
    else h += `<div class="row" style="gap:6px;margin-top:8px"><span class="muted">給</span>${box.to.map(n => `<button type="button" class="${d.to === n ? '' : 'ghost'}" style="padding:4px 12px" onclick="shDraftSet('to','${n}')">${esc(n)}</button>`).join('')}</div>
      <div class="row" style="gap:6px;margin-top:8px"><span class="muted">樣式</span>${SHIORI_STYLES.map(x => `<button type="button" class="${d.style === x[0] ? '' : 'ghost'}" style="padding:4px 12px" onclick="shDraftSet('style','${x[0]}')">${x[1]}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><span class="muted" style="white-space:nowrap">夾一本書</span><select id="shBook" class="grow" onchange="shDraft.book=this.value"><option value="">不夾書，只寄書籤信</option>${SHELF_CATS.map(([c, n]) => `<optgroup label="${esc(n)}">${BOOK_CATALOG.filter(b => b.cat === c).map(b => `<option value="${b.id}"${d.book === b.id ? ' selected' : ''}>${esc(b.title)}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="row" style="gap:6px;margin-top:8px">${SHIORI_EG.map(t => `<button type="button" class="ghost" style="padding:4px 10px;font-size:13px" onclick="shDraftSet('text','${t}')">${t}</button>`).join('')}</div>
      <textarea id="shText" maxlength="60" rows="3" style="margin-top:8px" placeholder="想說的話（60 字內）" oninput="shDraft.text=this.value;document.getElementById('shLeft').textContent=60-this.value.length">${esc(d.text || '')}</textarea>
      <div class="muted" style="font-size:12px;text-align:right">還可以寫 <span id="shLeft">${left}</span> 字</div>
      ${d.text ? `<div style="margin-top:4px">${shioriCard({ note: d.text, style: d.style, at: S.today }, me)}</div>` : ''}
      <button style="width:100%;margin-top:10px" id="shGo" onclick="famShioriSend()">交給${kpn}轉交</button>
      <div class="muted" style="font-size:12px;margin-top:6px">每天最多 3 張。你看不到對方有沒有打開，對方也不用回。</div></div>`;
    if (box.out.length) h += `<div class="card"><h3>📤 寄出的書籤信</h3>${box.out.map(shioriOutRow).join('')}</div>`;
    return h;
  }
  window.shDraftSet = (k, v) => { shDraft[k] = v; shioriRender(); };
  window.famShioriPick = n => { const g = shDraft.gate || []; shDraft.gate = g.includes(n) ? g.filter(x => x !== n) : g.concat([n]); shioriRender(); };
  window.famShioriGate = async () => { if (await shCall('shioriFrom', shDraft.gate || [])) { shDraft.gateEdit = false; shDraft.gate = null; toast('記住了'); shioriRender(); shioriLoad(); } };
  window.famShioriGateEdit = () => { shDraft.gate = (S.save.shioriFrom || []).slice(); shDraft.gateEdit = true; shioriRender(); };
  window.famShioriSend = async () => {
    const el = document.getElementById('shText'), text = (el ? el.value : shDraft.text || '').trim(), sel = document.getElementById('shBook');
    if (!shDraft.to || !(shioriBox && shioriBox.to.includes(shDraft.to))) return toast('先選要寄給誰');
    if (!text) return toast('寫一句話吧');
    const btn = document.getElementById('shGo'); if (btn) btn.disabled = true;
    const kp = keeperOf('bookstore');
    if (await shCall('sendShiori', shDraft.to, sel ? sel.value : shDraft.book || '', text, shDraft.style)) { shDraft.text = ''; shDraft.book = ''; toast('📑 交給' + (kp ? kp.name : '書店') + '了'); shioriRender(); shioriLoad(); }
    else if (btn) btn.disabled = false;
  };
  window.famShioriEdit = (key, on) => { if (on) shDraft.reply[key] = (shioriBox && (shioriBox.in.find(b => b.key === key) || {}).reply) || ''; else delete shDraft.reply[key]; shioriRender(); };
  window.famShioriReply = async (key, text) => {
    if (text == null) { const el = document.getElementById('shR_' + key); text = (el ? el.value : '').trim(); if (!text) return toast('寫一句再放回去，或按「先不用」'); }
    if (await shCall('replyShiori', key, text)) { delete shDraft.reply[key]; toast(text ? '放回書裡了' : '收回了'); shioriRender(); shioriLoad(); }
  };
  // 讀完的書也長地標（照書架上選的方向）；點地標回書店
  const markList1 = () => window.landmarkList();
  function shelfMarks() {
    return shelf().filter(b => b.readAt && b.d).map(b => ({ id: b.key, key: b.key, at: b.readAt, title: b.title, s: SLOT[b.d.slot], name: b.land || '小書屋', street: streetName(b.d.name), model: b.model }));
  }
  let shopMarksOn = false;
  function shopMarks() {
    if (shopMarksOn) return; shopMarksOn = true;
    const ll = window.landmarkList, fm = window.famMark;
    window.landmarkList = function () { const base = ll(); return shopOn() ? base.concat(shelfMarks()).sort((a, b) => (a.at || '').localeCompare(b.at || '')) : base; };
    window.famMark = function (id) { if (shopOn() && /^(fshelf|fbook):/.test(id)) return openFamBooks(); return fm(id); };
  }

  // ---------- B1（爸爸 10/28 選、工程顧問 10/28 排進 11/5）：FAM_B1 開了才有；關著時上面的白名單一個字都不加 ----------
  const b1On = () => !!(S && S.b1Ok);
  let b1Ready = false;
  function b1Open() {
    if (b1Ready || !b1On()) return; b1Ready = true;
    KEEP_PLACE.push('hall'); OWN_TABS.push('hall');   // 音樂廳：計時寫家人自己的 move:日期（saveMove），綠點照她的規則從那裡算
    OWN_TABS.push('hand');   // HANDLOG_FAM_v1：計時補登頁（HANDLOG_v1），存進家人自己的 move:／focus:，後端 handCheck_ 一樣擋
    OWN_CARDS.push('matShelf', 'buyBack');   // 商店的素材櫃與收購
    // FAM_SWAP_v1：swapMat 家人島也能叫（Family.gs OWN_API 也有）
    ['buyMat', 'sellDish', 'saveImage', 'swapMat'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    OWN_CARDS.push('keeperImg');   // FAM_IMG_v1：管理員頁的上傳圖片（她原本的卡片，存到家人自己的列）
    if (OWN_FNS.indexOf('giftDish') < 0) OWN_FNS.push('giftDish');   // FAM_GIFT_v1：送料理（平衡檢查 7b，B1 漏開）
    PLACES.hall = Object.assign({}, PLACES.hall, { about: PLACES.hall.about.map(a => a.replace('讀書計時', '專心計時')) });
    PLACES.yatai.about = PLACES.yatai.about.concat(['素材不夠的話，商店的素材櫃可以用島幣買常見素材；做好的料理也可以賣給商店']);
    b1bOpen();   // B1b
  }
  // 素材櫃、收購：照她的卡片（價錢、每天的上限都一樣），只換掉講讀書的字
  const matShelf0 = matShelfCard, buyBack0 = buyBackCard;
  window.matShelfCard = () => matShelf0().replace('稀有素材和智慧島的珍品不賣，要讀書才拿得到。', wisdomOn() ? '稀有素材和智慧島的珍品不賣，要完成項目、上智慧島的課才拿得到。' : '稀有素材不賣，要完成項目才拿得到。');
  window.buyBackCard = () => buyBack0().replace('也不超過當天讀書拿到的素材數', '也不超過當天拿到的素材數');
  // 讀完書的地標（內容規則 10/28 顧問通過）：只算智慧島的書，一本 13 講都上完才長；照同一個位置找家人的方向，那裡空著就長在排第一的方向
  const landmarkOf0 = landmarkOf, landmarkList0 = landmarkList, WISDOM_KEYS = WISDOM_BOOKS.map(b => b.key);
  window.landmarkOf = function (id) {
    if (!b1On()) return landmarkOf0(id);
    const l = LANDMARKS[id], live = liveDirs(); if (!l || WISDOM_KEYS.indexOf(id) < 0) return null;
    const d = live.find(x => x.slot === SLOT.indexOf(l[0])) || live[0]; if (!d) return null;
    return { s: SLOT[d.slot], name: l[1], street: streetName(d.name), model: id };
  };
  window.landmarkList = function () {
    if (!b1On()) return landmarkList0();
    return myBooks().map(b => { const ns = Object.keys(b.done), l = landmarkOf(b.key); if (ns.length < 13 || !l) return null;
      return Object.assign({ id: b.key, key: 'w:' + b.key, at: ns.map(n => String(b.done[n].at || '').slice(0, 10)).sort().pop(), title: b.title }, l); })
      .filter(Boolean).sort((a, b) => (a.at || '').localeCompare(b.at || ''));
  };
  function famMark(id) {   // 家人島沒有書店：點地標回那位老師的小屋（上過的課可以回看）
    const m = landmarkList().find(x => x.id === id); if (!m) return;
    if (!wisdomOn()) return toast('「' + m.name + '」：上完《' + m.title + '》13 講長出來的');
    wisdomHut = id.replace(/2$/, ''); draft = {}; tab = 'whut'; render(); window.scrollTo(0, 0);
  }
  window.famMark = famMark;
  function famMarkList(s) {
    const lm = landmarkList().filter(m => m.s === s);
    return lm.length ? `<div class="muted" style="margin-top:10px">上完一本書長出的地標</div>${lm.map(m => `<div class="item" style="cursor:pointer" onclick="famMark('${m.id}')"><span>🏞️</span><div class="name grow">${esc(m.name)}<div class="muted" style="font-size:12px">${esc(m.title)}・${esc(short(m.at))} 上完</div></div><span>›</span></div>`).join('')}` : '';
  }
  // 小屋：上過的課下面加地標的那一行（她的版本在書店的書頁）
  const viewWisdomHut0 = viewWisdomHut;
  window.viewWisdomHut = function () {
    const html = viewWisdomHut0(); if (!b1On()) return html;
    const k = wisdomHut, lines = [k, k + '2'].filter(b => Object.keys(wisdomDone(b)).length).map(b => landLine(b, Object.keys(wisdomDone(b)).length >= 13, '上完 13 講')).join('');
    if (!lines) return html;
    const i = html.lastIndexOf('<div class="row">');
    return html.slice(0, i) + `<div class="card" id="famLand">${lines}</div>` + html.slice(i);
  };
  // ---------- 通案化第一批（FAM_COMMON_v1，爸爸 10/30）：她的島有、家人也用得到的，照她的畫面開給家人島 ----------
  OWN_TABS.push('day'); if (OWN_CARDS.indexOf('daylog') < 0) OWN_CARDS.push('daylog');   // DAYLOG_v1 這一天做了什麼（test_own_buttons 規定新卡片要用 card() 包）
  OWN_TABS.push('log', 'wish'); OWN_CARDS.push('moveRead');
  ['saveMed', 'saveMedCfg', 'addWish'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  // 吃藥：おつとめ板的那一行只在自己打開提醒以後才出現（她的一直都在）
  KEEP_BOARD.push('med');
  const medRow = BOARD.find(b => b.key === 'med'); if (medRow) medRow.on = () => !!(S && S.save && S.save.med);
  function medOn() { return !!(S.save && S.save.med); }
  window.famMedSet = async function (on) {
    try { await flush(); S = await call('saveMedCfg', on ? { am: [7, 10], pm: [19, 22] } : null); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    toast(on ? '💊 打開了，首頁的おつとめ板會提醒你' : '關掉了，之前的紀錄還留著，一樣只有你看得到'); render();
  };
  // 共讀：家人島也開（後端 getState 帶 features: ['read']）；計時卡放在書店的書架下面（書店是書架小巷 FAM_SHOP 的，沒套或沒開就沒有這張）
  window.readOn = () => (S.features || []).includes('read');
  const viewBookstore1 = window.viewBookstore;
  window.viewBookstore = function () {
    const h = viewBookstore1(), at = '<div class="card"><h3>➕ 自己加一本</h3>';
    return typeof shopOn === 'function' && shopOn() && readOn() && h.indexOf(at) >= 0 ? h.replace(at, card('moveRead', readHtml()) + at) : h;
  };
  // 航海日誌：只留「照計畫做」和換週；會考的段落（這週一句話、瓶子、紙船、跨科連結）和燈塔的樓層列收起來
  const viewLog0 = window.viewLog;
  window.viewLog = function () {
    const box = document.createElement('div'); box.innerHTML = viewLog0();
    box.querySelectorAll('.card').forEach(c => { const h = c.querySelector('h3'); if (h && /^(✍️|🍶|⛵|🔗)/.test(h.textContent.trim())) c.remove(); });
    const top = box.querySelector('h2'); if (top) { const card0 = top.closest('.card'); while (card0 && card0.previousElementSibling) card0.previousElementSibling.remove(); }
    const intro = top && top.parentNode.querySelector('.muted'); if (intro) intro.textContent = '一週一頁：照計畫做了多少。這裡只是紀錄，不加分也不扣分。';
    box.querySelectorAll('button').forEach(b => { if (/去海灘/.test(b.textContent)) b.remove(); });
    box.querySelectorAll('h3').forEach(h => { if (h.textContent.trim() === '📅 照計畫讀') h.textContent = '📅 照計畫做'; });
    box.querySelectorAll('.muted').forEach(m => { if (m.innerHTML.indexOf('🏮 變成燈籠的瓶子') >= 0) m.innerHTML = m.innerHTML.split('🏮 變成燈籠的瓶子・⛵ 紙船・🚢 親子船・🔗 跨科連結・').join(''); });   // 月末繪卷的圖例：只留家人有的
    box.querySelectorAll('.card div').forEach(d => { if (!d.children.length && /^(🍶 新漂來|⛵ 放了|Boss 項目達成|故事任務：)/.test(d.textContent.trim())) d.remove(); });   // 月末繪卷：合計和一路走來只留家人有的（瓶子、紙船、Boss、故事任務是她的）
    box.querySelectorAll('.card div').forEach(d => { const t = d.textContent.trim(); if (d.children.length) return;
      if (/^每累積 \d+ 週紀錄/.test(t)) d.remove(); else if (/^有紀錄的週數：/.test(t)) d.textContent = t.split(/\s*最長連續/)[0]; });   // 不用連續週數當指標（文案審查 65 補）
    box.querySelectorAll('button[disabled]').forEach(b => { if (/上一週|下一週/.test(b.textContent)) b.classList.add('floff'); });   // FAM_LIGHT2F_v1：不能按的用 .floff，不用透明度（美術 11/1）
    const wb = box.querySelector('b.grow'); if (wb && wb.firstChild && wb.firstChild.nodeType === 3) { const sp = document.createElement('span'); sp.style.whiteSpace = 'nowrap'; sp.textContent = wb.firstChild.textContent; wb.replaceChild(sp, wb.firstChild); }   // 週次不斷行
    return (draft.logMode === 'month' ? '' : famFloors('log')) + box.innerHTML;   // FAM_LIGHT2F_v1：2F 頁首放樓層列（和她的燈塔一樣；月末繪卷頁不放）
  };
  // 讓島順起來：同一個分頁，轉交的人是管理員；只看得到自己寫的（後端只給自己的列）
  const viewWish0 = window.viewWish;
  window.viewWish = () => viewWish0().split('我會轉交給爸爸').join('我會轉交給 App 管理員').split('送出給爸爸 📮').join('送出給App 管理員 📮')
    .split('<b>爸爸</b>：').join('<b>App 管理員</b>：').split('例如：希望挑戰任務可以選年份、3D 房間想要能自己移動家具……').join('例如：希望可以多一種玩法、3D 房間想要能自己移動家具……');
  window.sendWish = async function () {
    const w = draft.wish; w.text = document.getElementById('wishText').value;
    if (!w.text.trim()) return toast('先寫下你的想法吧');
    document.getElementById('wishGo').disabled = true;
    try { await flush(); S = await call('addWish', w.kind, w.text, w.shot); D = derive(S); }
    catch (e) { document.getElementById('wishGo').disabled = false; return toast('送出失敗：' + (e.message || e)); }
    draft = {}; toast('📮 收到了！App 管理員會看到你的想法'); render(); window.scrollTo(0, 0);
  };
  function commonCard() {
    return `<div class="card" id="famCommonCard"><h3>🧰 其他</h3>
      <div class="row" style="gap:6px"><button class="ghost grow" onclick="draft={}; go('log')">📒 航海日誌</button><button class="ghost grow" onclick="draft={}; go('wish')">💡 讓島順起來</button></div>
      ${b2On() ? `<div class="row fq-entry" style="flex-wrap:nowrap;margin-top:10px;min-height:44px;cursor:pointer" onclick="famQuestGo('top')"><div class="grow"><b>📖 挑戰和故事</b><div class="muted">生活裡用得到的小題，和島主夥伴的小故事。</div></div><span style="color:var(--muted);font-size:20px;padding:0 4px">›</span></div><div style="height:1px;background:var(--plum-light);margin:10px 0"></div>` : ''}
      <div class="row" style="flex-wrap:nowrap;margin-top:10px"><div class="grow"><b>💊 吃藥提醒</b><div class="muted">打開以後，首頁的おつとめ板會在你設的時段問一聲；紀錄在 App 裡只有你自己看得到，其他家人都看不到。</div></div>
        <button class="ghost" onclick="famMedSet(${medOn() ? 'false' : 'true'})">${medOn() ? '✅ 開著' : '⬜ 關著'}</button></div>${dailyRow()}${langCanOn() ? famLangRow() : ''}</div>`;
  }
  function commonAfter() {   // 吃藥卡片：家人島沒有「讓爸爸也看得到」；共讀／閱讀計時卡片的字換成家人版
    const app = document.getElementById('app');
    app.querySelectorAll('[onchange^="medSetShare"]').forEach(i => { const l = i.closest('label'); if (!l) return; const n = l.nextElementSibling; if (n && n.classList.contains('muted')) n.remove(); l.remove(); });
    // 11/1 READ_NAME_v1 改名「閱讀計時」後：家人島不寫「讀書」「課外書」（文案審查 104）；改名前的「親子共讀」照舊換成「共讀」
    const RW = [['讀書計時（課本）、運動、藝文和閱讀（課外書），一次只能開一個。', '運動、藝文和閱讀，一次只能開一個。'], ['讀課外書的時候', '看想讀的書的時候'], ['課外書', '想讀的書'], ['親子共讀', '共讀']];
    const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) RW.forEach(([x, y]) => { if (n.nodeValue.indexOf(x) >= 0) n.nodeValue = n.nodeValue.split(x).join(y); });
  }
  // ---------- 通案化第二批（FAM_COMMON2_v1，工程顧問 10/30）：拍手寫計畫、島民每天的信；都會叫 AI，和智慧島共用每人每天的次數 ----------
  function scanOn() { return !!(S && S.scanOk); }
  function dailyOn() { return !!(S && S.dailyOk && S.save && S.save.aiDaily && S.save.aiDaily.on); }
  OWN_TABS.push('scan', 'abbr');   // 後端沒開 FAM_SCAN 時計畫頁沒有拍照按鈕，進不來這兩頁；就算進來，scanPlan 也會被後端擋
  ['scanPlan', 'saveAbbr', 'getDaily', 'setAiDaily'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  const SCAN_NOTE = '📷 照片會交給 AI（Google Gemini 付費版）讀，讀完只留下排好的計畫。App 不會存照片，照片也不會被拿去訓練 AI。'   // 文案審查 67;
  window.abbrOf = (abbrOf0 => () => S.save.abbr ? abbrOf0() : { map: {}, ignore: [] })(window.abbrOf);   // 她的預設字典是她的寫法，家人從空的開始
  window.viewAbbr = (v0 => () => v0().split('右邊是週檢討表上的項目').join('右邊是你島上的項目').split('例如：理複、Wei M').join('例如：英聽、晨跑')
    .split('全部都要做（例如「國三」＝online、閱策、成語）').join('全部都要做（例如「早上」＝伸展、喝水）').split('其中一項，上課後才知道（例如「Wei H」）').join('其中一項，做了才知道是哪一項')
    .split('跟讀書無關的行程').join('跟項目無關的行程').split('例如才藝課、運動。').join('例如開會、聚餐。').split('例如：violin').join('例如：開會'))(window.viewAbbr);
  window.viewScan = (v0 => () => v0().split('不是讀書的行程，按「無關」').join('不是項目的行程，按「無關」'))(window.viewScan);
  // 拍照：和她的一樣，只多一種結果：今天的 AI 次數用完了（後端回 { quota: true }），說一聲、讓他自己排，不當成錯誤
  window.scanPlanPhoto = async function (file) {
    const wk = planWeek, t0 = Date.now();
    const tick = () => scanOverlay(`<div class="big">🔍</div><h3 style="text-align:center">島民正在讀你的計畫…</h3><div class="muted" style="text-align:center">大約 10 到 60 秒・已經 ${Math.round((Date.now() - t0) / 1000)} 秒</div>`);
    tick(); clearInterval(scanOverlay.t); scanOverlay.t = setInterval(tick, 1000);
    try {
      const photo = await shrinkPhoto(file);
      await flush();
      const res = await Promise.race([call('scanPlan', wk, photo),
        new Promise((_, bad) => setTimeout(() => bad(new Error('等了 150 秒沒有結果，可能是網路或 AI 太忙，過一下再拍一次')), 150000))]);
      if (res && res.quota) {
        clearInterval(scanOverlay.t);
        return scanOverlay(`<div class="big">🌙</div><h3 style="text-align:center">今天的 AI 次數用完了</h3><div class="muted" style="text-align:center">這週的計畫可以點日子自己排，明天再拍也可以。</div><div class="row" style="margin-top:12px"><button class="grow" onclick="scanOverlayClose()">好，我自己排</button></div>`);
      }
      scanOverlayClose();
      draft = { scan: res, week: wk, markDone: true }; tab = 'scan'; render(); window.scrollTo(0, 0);
    } catch (e) {
      clearInterval(scanOverlay.t);
      scanOverlay(`<div class="big">😵</div><h3 style="text-align:center">這次沒讀出來</h3><div class="muted" style="text-align:center">${esc(e.message || String(e))}</div><div class="row" style="margin-top:12px"><button class="grow" onclick="scanOverlayClose()">知道了</button></div>`);
    }
  };
  // 島民每天的信：開著才有回覧板（沒有新聞），每天第一次回到島上叫一次；次數用完或 AI 出錯，回覧板照舊用內建的島上消息
  if (OWN_FNS.indexOf('famNewsGet') < 0) OWN_FNS.push('famNewsGet');   // FAM_YNEWS_v1：核心功能，不看模組開關（後端 Modules.gs 的 MOD_ALWAYS_ 同步放行）
  (window.MOD_ALWAYS = window.MOD_ALWAYS || {}).famNewsGet = 1;
  const kairanDaily = () => dailyOn() ? kairan0().split('爸爸回覆了').join('App 管理員回覆了') : '';
  // FAM_YNEWS_v1 家人版昨日新聞（FamNews2.gs；設計 家人島/家人版昨日新聞_設計/設計.md，文案審查 369）：全家同一則、每天第一位打開的人觸發產生；不推播、不紅點、不累計、不顯示「已讀」
  // 只在自己的島、首頁；沒有新聞那天整段不出現。名字、標題、摘要、來源一律 esc()，網址只收 http(s)
  const YN_LINES = ['昨天有這則新聞，我幫你留在這裡。', '昨天發生的事，看一下就好。', '這是昨天的一則新聞，有空再看。', '昨天的新聞，放在這裡。想看再看。'];
  const yn = { day: '', news: null, busy: false };
  function ynLoad() {
    if (!ownMode() || !S || yn.busy || yn.day === S.today) return;
    const day = S.today; yn.busy = true;
    call('famNewsGet').then(r => { yn.news = r && r.news && r.news.title ? r.news : null; }, () => { yn.news = null; })
      .then(() => { yn.day = day; yn.busy = false; if (tab === 'home') softRender(); });
  }
  function ynHtml() {
    const n = yn.day === S.today ? yn.news : null; if (!n) return '';
    const g = guide(), line = YN_LINES[Number(String(S.today).replace(/-/g, '')) % YN_LINES.length], link = /^https?:\/\//i.test(String(n.url || ''));
    return `<div id="famNews" style="margin-top:12px;border-top:1px dashed var(--plum-light);padding-top:10px"><h3 style="margin:0 0 4px">📰 昨日新聞</h3>
      <h3 style="margin:4px 0">${esc(n.title)}</h3><div style="line-height:1.7">${esc(n.summary)}</div>
      <div class="speech" style="margin-top:8px"><b>${esc(g.name)}</b>：${esc(line)}</div>
      <div class="muted" style="margin-top:6px;font-size:12px">${link ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">來源：${esc(n.source)} ↗</a>` : '來源：' + esc(n.source)}</div>
      <div class="muted" style="margin-top:4px;font-size:12px">新聞是 AI 用 Google 搜尋整理的，偶爾可能不精確，有疑問就點來源確認。</div></div>`;
  }
  window.kairanCard = () => {
    ynLoad();
    const k = kairanDaily(), n = ynHtml();
    if (!k) return `<div class="card" id="kairanCard">${n}</div>`.replace('<div class="card" id="kairanCard"></div>', '<div id="kairanCard"></div>');
    const i = k.lastIndexOf('</div>');
    return n && i > 0 ? k.slice(0, i) + n + k.slice(i) : k;
  };
  window.guideNews = () => '';
  function dailyRow() {
    if (!S.dailyOk) return '';
    const on = dailyOn();
    return `<div class="row" style="flex-wrap:nowrap;margin-top:10px"><div class="grow"><b>✉️ 島民每天的信</b><div class="muted">打開以後，每天第一次回到島上，島民會各寫一句話給你，放在首頁的回覧板。信是 AI（Google Gemini 付費版）寫的，送出去的只有島民的名字、個性、說話方式、負責的方向和跟你的交情；你寫的紀錄、成績和App 管理員的備註都不送。一天寫一次。</div></div>
        <button class="ghost" onclick="famDailySet(${on ? 'false' : 'true'})">${on ? '✅ 開著' : '⬜ 關著'}</button></div>`;
  }
  window.famDailySet = async function (on) {
    try { await flush(); S = await call('setAiDaily', on); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    toast(on ? '✉️ 打開了，回到島上就會收到今天的信' : '關掉了，首頁的回覧板收起來了'); render();
  };
  function common2After(t) {
    const app = document.getElementById('app');
    if (t === 'plan' && scanOn()) {
      const f = document.getElementById('scanFile'), card = f && f.closest('.card'), m = card && card.querySelector('.muted');
      if (m && !card.querySelector('#famScanNote')) m.insertAdjacentHTML('afterend', `<div class="muted" id="famScanNote" style="margin-top:6px;font-size:12px">${SCAN_NOTE}</div>`);
    }
    if (t === 'abbr') app.querySelectorAll('[onclick*="go(\'items\')"]').forEach(b => b.remove());
    if (t === 'home' && dailyOn() && !S.save['daily:' + S.today]) ensureDaily0();
  }
  ['coinBook', 'coinGoal', 'coinFoot'].forEach(k => { if (OWN_CARDS.indexOf(k) < 0) OWN_CARDS.push(k); });   // COINBOOK_v1 家人自己的島也有島幣帳本、存錢目標
  // ---------- B1b（內容規則 10/28、工程顧問 10/28 四點，排在 11/13）：燈塔、紙船碼頭、小巷；跟 B1 同一個開關，不碰 AI ----------
  function b1bOpen() {
    OWN_TABS.push('light', 'paper'); KEEP_PLACE.push('light', 'paper');   // 燈塔只有海灘一層；燈室、航海日誌不開
    OWN_CARDS.push('link');   // 確認這週頁下面的小巷
    ['saveLighthouse', 'addPaper', 'saveLink'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    const lk = PLACE_LINKS.find(p => p.key === 'light'); if (lk) lk.on = () => true;   // 還沒取名也能從「去島上走走」進燈塔
    PLACES.lighthouse = Object.assign({}, PLACES.lighthouse, { lead: '燈塔由你請一位守燈人來顧：取名字、選樣子、寫個性。',
      about: ['這座燈塔每天晚上都會亮著，替你的島照路', '燈塔下面的岬角有一個紙船碼頭，做完一件事想記一下心得，就去那裡放一艘船', '樓上的燈室還在整理，之後會再開放'] });
    VISIT_NO.push('紙船上的心得、連結寫的那一句');
  }
  const famDir = code => ((isle() && isle().dirs) || []).find(d => SLOT[d.slot] === code);
  const dirPill = code => { const d = famDir(code); return `<span class="pill">${d ? esc(d.ic) + ' ' + esc(d.name) : '🌾'}</span>`; };
  // FAM_LIGHT2F_v1：樓層列四格，2F 航海日誌（爸爸 11/1「燈塔預設存在」：建物、守燈人、1F、碼頭、2F 每座島都有；3F 燈室、錯題跟學習類模組走，先「整理中」）
  // 美術 11/1：≤360 寬拿掉 emoji 只留兩行字；樓層編號 12px；「整理中」那格不用透明度（washi 底、1px 虛線、#5f5a55、12px）；所在樓層梅紅實心；數字標籤和週次不換行
  const FLOOR_CSS = '.floors button small{font-size:12px;opacity:1}.floors button:disabled:not(.on),button.floff:disabled{opacity:1;background:#fffdf8;border:1px dashed #5f5a55;color:#5f5a55}.floors button:disabled:not(.on) small{color:#5f5a55}.floors button.on:disabled{opacity:1}.hud .muted{white-space:nowrap}@media (max-width:360px){.floors .fi{display:none}}';
  function famFloors(cur) {
    if (!document.getElementById('famFloorsCss')) document.head.insertAdjacentHTML('beforeend', '<style id="famFloorsCss">' + FLOOR_CSS + '</style>');
    const f = [['light', '1F', '🌊', '海灘'], ['log', '2F', '📖', '航海日誌'], ['lamp', '3F', '🔭', '燈室'], ['paper', '岬角下', '⛵', '碼頭']];
    const f2 = f.filter(([t]) => t === 'lamp' || t === cur || OWN_TABS.includes(t));   // 11/9：家人島還沒開那個分頁（例如 FAM_B1 關著時的 1F、碼頭）就不畫那格，免得按了被擋回島上（own_buttons）
    return `<div class="floors">${f2.map(([t, n, ic, name]) => t === 'lamp' ? `<button disabled><small>${n}</small><span class="fi">${ic} </span>${name}<small>整理中</small></button>`
      : `<button class="${cur === t ? 'on' : ''}" ${cur === t ? 'disabled' : `onclick="go('${t}');window.scrollTo(0,0)"`}><small>${n}</small><span class="fi">${ic} </span>${name}</button>`).join('')}</div>`;
  }
  // 這週（週一到今天）完成幾次、碼頭上放了幾艘船：只算這位家人自己的存檔
  function famLightWeek() {
    const wk = mondayOf(S.today), wd = weekData(wk);
    return { done: Object.values(wd.done).reduce((a, b) => a + b, 0), boats: D.paperSessions.filter(x => x.date >= wk && x.date <= S.today).length };
  }
  // 守燈人的話：事先寫好的句子，只看這週有沒有完成項目、有沒有放船，不提高低、不比較
  const LIGHT_SAY = {
    both: ['這週做了好多事，也記下了心得，燈塔今晚照得特別亮。', '一邊做、一邊想，碼頭上的船都看得到喔。'],
    done: ['這週一件一件做著，燈塔都看在眼裡。想記一句心得的話，碼頭隨時都在。', '做完的事情，燈塔都替你記得。'],
    boats: ['碼頭上有新的船，我會幫你看著。', '寫下來的心得，會一直停在碼頭上。'],
    none: ['燈塔每天晚上都會亮著，慢慢來就好。', '今天也辛苦了，燈塔替你照著路。'] };
  function famLightSay(w) { const l = LIGHT_SAY[w.done && w.boats ? 'both' : w.done ? 'done' : w.boats ? 'boats' : 'none']; return l[daySeed() % l.length]; }
  const viewLight0 = viewLight;
  window.viewLight = function () {
    if (!b1On()) return viewLight0();
    if (!lighthouseName()) {
      const v = draft.lightName != null ? draft.lightName : '';
      return `<div class="card"><div class="big">🗼</div><h2 style="text-align:center">島的岬角上蓋了一座燈塔</h2>
        <div class="muted" style="text-align:center">燈塔每天晚上都會亮著，替你的島照路。先幫燈塔取個名字吧！</div>
        <div class="row" style="gap:6px;margin-top:12px;justify-content:center">${LIGHT_NAMES.map(n => `<button class="ghost" style="padding:6px 12px" onclick="draft.lightName='${n}';render()">${n}</button>`).join('')}</div>
        <label>燈塔的名字（也可以自己取）</label><input id="lhName" maxlength="12" value="${esc(v)}" placeholder="例如：燈塔岬" oninput="draft.lightName=this.value">
        <button style="width:100%;margin-top:12px" onclick="nameLighthouse()">就叫這個名字！</button></div>
        <div class="row"><button class="ghost grow" onclick="go('home')">回到小島 🏝️</button></div>`;
    }
    const kp = keeperOf('lighthouse'), w = famLightWeek(), intro = placeIntro('lighthouse');
    return `${famFloors('light')}<div class="card"><h2>🗼 ${esc(lightTitle())}</h2>
        ${intro || (kp ? `<div class="row" style="flex-wrap:nowrap;cursor:pointer" onclick="openKeeper('lighthouse')"><span style="font-size:32px">${kpPic(kp)}</span>
          <div class="speech grow"><b>${esc(kp.name)}</b>${kp.role ? '（' + esc(kp.role) + '）' : ''}：${esc(famLightSay(w))}</div></div>`
          : `<button class="ghost" style="width:100%" onclick="openKeeper('lighthouse')">🧓 燈塔在等一位守燈人，想的話可以請一位來守燈。</button>`)}
        <div class="hud" style="margin-top:10px"><div><b>${w.done}</b><span class="muted">✅ 這週完成</span></div><div><b>${w.boats}</b><span class="muted">⛵ 這週的船</span></div></div></div>
      ${typeof famInbox === 'function' ? card('famask', famInbox()) : ''}
      <div class="card"><div class="row" style="flex-wrap:nowrap"><span style="font-size:28px">⛵</span><div class="grow"><b>燈塔下面的紙船碼頭</b>
          <div class="muted">做完一件事，想記一句心得，就去碼頭放一艘船。</div></div>
        <button onclick="go('paper');window.scrollTo(0,0)">去碼頭</button></div></div>
      ${wordsOn() ? famWordCard() : ''}
      ${langActive() ? famBottleCards() : ''}
      <div class="row"><button class="ghost" onclick="renameLighthouse()">✏️ 改燈塔的名字</button><button class="ghost grow" onclick="go('home')">回到小島 🏝️</button></div>`;
  };
  // 紙船碼頭：做完一件事、想記一句心得就放一艘；沒有錯幾題、錯因、親子船。島幣照她的規則（一天第一艘 🪙2～4、+20 經驗值）
  const viewPaper0 = viewPaper;
  window.viewPaper = function () {
    if (!b1On()) return viewPaper0();
    const live = liveDirs(), f = draft.fpaper || (draft.fpaper = { lanes: [], note: '' });
    f.lanes = f.lanes.filter(l => live.some(d => SLOT[d.slot] === l));
    const used = D.paperSessions.some(x => x.date === S.today), gain = f.lanes.length ? Math.min(PAPER_MAX, 1 + f.lanes.length) : 0;
    const list = D.paperSessions.slice().reverse().slice(0, 20);
    const form = live.length ? `<div class="card">
        <label>這次跟哪幾個方向有關（可以多選）</label>
        <div class="row" style="gap:6px">${live.map(d => { const c = SLOT[d.slot]; return `<button class="${f.lanes.includes(c) ? '' : 'ghost'}" style="padding:6px 10px;font-size:14px" onclick="famPaperLane('${c}')">${esc(d.ic)} ${esc(d.name)}</button>`; }).join('')}</div>
        <label style="margin-top:10px">今天最大的收穫（一句話）</label>
        <input id="famPpNote" value="${esc(f.note)}" maxlength="200" placeholder="例如：早上先走 20 分鐘，下午比較有精神" oninput="draft.fpaper.note=this.value">
        <div class="muted" style="margin-top:10px">${used ? '今天已經放過紙船了，這艘會記下來，但不會再給島幣。' : gain ? `這艘船：🪙 +${gain}、+20 經驗值` : '第一個方向 2 枚島幣，每多一個方向 +1 枚，一次最多 4 枚。'}</div>
        <button style="width:100%;margin-top:10px" id="famPpGo" onclick="famSendPaper()">放船 ⛵</button></div>`
      : `<div class="card"><div class="muted">先到「更多 → 我的方向」訂一個方向，才能放船。</div><button class="ghost" style="width:100%;margin-top:8px" onclick="go('more')">去我的方向</button></div>`;
    return `${famFloors('paper')}<div class="card"><h2>⛵ 紙船碼頭</h2><div class="muted">做完一件事，想記一句心得，就放一艘船。船會停在燈塔下面的小碼頭，在島上只有你自己看得到。</div></div>
      ${form}
      <div class="card"><h3>🌊 碼頭上的船</h3>${list.length ? list.map(x => `<div class="item" style="display:block">
          <div class="row"><b class="grow">⛵ 紙船　${x.lanes.map(dirPill).join('')}</b><span class="muted">${short(x.date)}${x.paid ? '・🪙 +' + x.coins : ''}</span></div>
          <div style="margin-top:4px">💡 ${esc(x.note)}</div></div>`).join('')
        : '<div class="muted">碼頭還空空的，放第一艘船吧！</div>'}</div>
      <div class="row"><button class="ghost" onclick="go('light')">去燈塔 🗼</button><button class="ghost grow" onclick="go('home')">回到小島 🏝️</button></div>`;
  };
  const famPaperKeep = () => { const n = document.getElementById('famPpNote'); if (n) draft.fpaper.note = n.value; };
  window.famPaperLane = function (c) { famPaperKeep(); const f = draft.fpaper; f.lanes = f.lanes.includes(c) ? f.lanes.filter(x => x !== c) : f.lanes.concat([c]); render(); };
  window.famSendPaper = async function () {
    famPaperKeep(); const f = draft.fpaper;
    if (!f.lanes.length) return toast('選一下這次跟哪幾個方向有關');
    if (!f.note.trim()) return toast('寫一句今天最大的收穫');
    document.getElementById('famPpGo').disabled = true;
    const before = D.coins;
    try { await flush(); S = await call('addPaper', f.lanes, f.note); D = derive(S); }
    catch (e) { document.getElementById('famPpGo').disabled = false; return toast('放船失敗：' + (e.message || e)); }
    draft = {}; toast(D.coins > before ? '⛵ 船出發了！🪙 +' + (D.coins - before) : '⛵ 船停進碼頭了'); render(); window.scrollTo(0, 0);
  };
  // 小巷：確認這週頁下面，兩個方向之間的連結（+15 經驗值，兩位島民好感度上升）；少於兩個方向時不出現；一天最多 3 條、同一對不重複
  const viewLinkForm0 = viewLinkForm;
  window.viewLinkForm = function () {
    if (!b1On()) return viewLinkForm0();
    const live = liveDirs(); if (live.length < 2) return '';
    const n = (S.save.links || []).filter(l => l.date === S.today).length;
    const opts = pick => live.map((d, i) => `<option value="${SLOT[d.slot]}"${i === pick ? ' selected' : ''}>${esc(d.ic)} ${esc(d.name)}</option>`).join('');
    return `<div class="card" id="famLink"><h3>🔗 發現兩個方向的連結（選填）</h3>
      <div class="muted">例如「外語 × 健康：走路的時候聽外語 podcast」。每發現一條 +15 經驗值，兩位島民好感度上升。</div>
      ${n >= 3 ? '<div class="muted" style="margin-top:8px">今天已經記了 3 條連結，明天再來吧。</div>' : `<div class="row" style="margin-top:8px"><select id="famLa" class="grow">${opts(0)}</select><span>×</span><select id="famLb" class="grow">${opts(1)}</select></div>
      <label>它們怎麼連在一起？</label><input id="famLn" maxlength="100" placeholder="一句話就好">
      <div style="margin-top:8px"><button class="ghost" id="famAddLink" onclick="famAddLink()">記下這條連結</button></div>`}</div>`;
  };
  window.famAddLink = async function () {
    const $ = id => document.getElementById(id), a = $('famLa').value, b = $('famLb').value, note = $('famLn').value.trim();
    if (a === b) return toast('選兩個不同的方向喔');
    if ((S.save.links || []).some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return toast('這兩個方向已經連過了');
    if (!note) return toast('寫一句話說明它們怎麼連在一起');
    if ($('note')) draft.note = $('note').value;
    $('famAddLink').disabled = true;
    try { S = await call('saveLink', { a, b, note }); D = derive(S); }
    catch (e) { $('famAddLink').disabled = false; return toast('沒有存到：' + (e.message || e)); }
    toast(resident(a).name + ' 和 ' + resident(b).name + ' 的好感度上升了！'); render();
  };
  // ---------- FAM_LANG_A 語言先行：答錯的單字變瓶子（模組規格串，11/19）；P3 時整段登記進 lang／review，只搬家不改資料 ----------
  const LANG_DAY = 10;   // 一天最多漂回幾個（後端 FamLang.gs 的 FAM_LANG_DAY）
  const langCanOn = () => !!(S && S.langOk) && wordsOn();
  const langActive = () => langCanOn() && !!(S.save.lang_on && S.save.lang_on.on === true);
  let langReady = false, langAuto = false;
  function langOpen() {
    if (!langCanOn()) return;
    ['setLangOn', 'reviewLangBottle'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    // 預設開（爸爸 11/4：功能隨包上線就預設開放）：還沒設過的人，第一次進家人島自動打開一次（順便補瓶子）。工程顧問 11/4 五個條件：
    // 只在自己的島（ownMode）且 FAM_LANG 開著（langCanOn 已含 S.langOk）；狀態拿到了、lang_on 確定是 undefined 才叫；一次開 App 只叫一次；
    // 失敗不跳 toast、不擋畫面、這次開 App 不重試（下次開再試）；存成 on:false 的人永遠不會被改回開
    if (!langAuto && typeof ownMode === 'function' && ownMode() && S.save && S.save.lang_on === undefined) { langAuto = true;
      call('setLangOn', true).then(st => { S = st; D = derive(S); render(); }).catch(() => {}); }
    if (langReady || !langActive()) return; langReady = true;
    PLACES.lighthouse = Object.assign({}, PLACES.lighthouse, { about: PLACES.lighthouse.about.concat(['單字練習答錯的字會變成瓶子，漂到海灘；過幾天漂回來再練一次，答對三次就變成一盞燈籠']) });
    VISIT_NO.push('瓶子和燈籠');
  }
  // 自己的語言瓶子：pq: 裡 src 是 word、有四個選項的（她的島不會跑到這裡：family.js 只在家人島載入）
  function langBottles() {
    return Object.keys(S.save).filter(k => /^pq:\d+$/.test(k) && S.save[k] && S.save[k].src === 'word' && Array.isArray(S.save[k].o) && S.save[k].o.length === 4).sort()
      .map(k => { const b = S.save[k], rv = S.save['rv:' + k] || {};
        return { id: k, b, rv, lantern: rv.lantern || null, due: reviewDue(rv, b.at || b.date), today: (rv.tries || []).some(t => t.at === S.today) }; });
  }
  function langToday() {
    const all = langBottles(), done = all.filter(x => x.today).length;
    const due = all.filter(x => !x.today && x.due && x.due <= S.today).sort((a, b) => (!!a.lantern - !!b.lantern) || a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
    return { all, done, list: due.slice(0, Math.max(0, LANG_DAY - done)) };
  }
  // 常卡住的字：單字卡裡答錯兩次以上的字，只列字（不列錯幾次，工程顧問 11/2 條件 3）
  function langStuck() {
    const out = [];
    Object.keys(S.save).filter(k => /^vw:\d+$/.test(k)).sort().forEach(k => ((S.save[k] && S.save[k].words) || []).forEach(w => { if ((w.n || 0) - (w.ok || 0) >= 2 && out.indexOf(w.w) < 0) out.push(w.w); }));
    return out.slice(0, 20);
  }
  const langMark = l => l === 'ja' ? '<span class="lmk" style="background:var(--c-plum-39)">あ</span>' : '<span class="lmk" style="background:#3f7fa8">A</span>';
  window.famBottleCards = function () {
    const t = langToday(), st = langStuck(), lan = t.all.filter(x => x.lantern).length;
    const step = x => x.lantern ? '老朋友回來打招呼' : '第 ' + ((x.rv.tries || []).filter(y => !y.friend).length + 1) + ' 次漂回' + (reviewStreak(x.rv) === LANTERN_AT - 1 ? '・答對就變燈籠' : '');
    return `<style>.lmk{display:inline-flex;width:18px;height:18px;border-radius:5px;color:#fff;font-weight:700;font-size:11px;align-items:center;justify-content:center;vertical-align:-3px;margin-right:4px}</style>
      <div class="card" id="langBottles"><h3>🌊 今天漂回來的瓶子</h3>
      ${t.list.length ? t.list.map((x, n) => `<div class="row" style="flex-wrap:nowrap;padding:8px 0;border-bottom:1px dashed var(--plum-light)"><div class="grow"><div style="font-size:16px"${x.b.lang === 'ja' ? ' lang="ja"' : ''}>${esc(x.b.word)}</div>
          <div class="muted">${langMark(x.b.lang)}${step(x)}</div></div><button${n ? ' class="ghost"' : ''} onclick="langGo('${x.id}')">練一下</button></div>`).join('')
        : `<div class="muted">${t.done ? '今天漂回來的都練完了，明天再來看看海灘。' : '今天沒有瓶子漂回來。單字練習答錯的字，過一天會漂回這裡。'}</div>`}
      <div class="muted" style="margin-top:6px">一天最多漂回 ${LANG_DAY} 個，其他的會在海上慢慢漂，不會不見。${lan ? '已經有 ' + lan + ' 盞燈籠了。' : ''}</div></div>
      ${st.length ? `<div class="card"><h3>常卡住的字</h3><div class="muted">答錯兩次以上的字。多看幾眼就好，不用一次記住。</div>
        <div class="row" style="gap:6px;margin-top:6px">${st.map(w => `<span class="pill">${esc(w)}</span>`).join('')}</div></div>` : ''}`;
  };
  window.langGo = function (id) { draft = { lb: id, lbOrder: [0, 1, 2, 3].sort(() => Math.random() - 0.5) }; render(); window.scrollTo(0, 0); };
  const viewLightLang0 = window.viewLight;
  window.viewLight = function () {
    if (langActive() && draft && draft.lb) return viewLangBottle();
    const h = viewLightLang0();   // 有瓶子要練時，一頁只留一顆實心（美術 11/2）：去碼頭改淡底
    return langActive() && langToday().list.length ? h.replace(`<button onclick="go('paper');window.scrollTo(0,0)">去碼頭</button>`, `<button class="ghost" onclick="go('paper');window.scrollTo(0,0)">去碼頭</button>`) : h;
  };
  window.viewLangBottle = function () {
    const id = draft.lb, b = id && S.save[id];
    if (!langActive() || !b) return `<div class="card"><div class="muted">這個瓶子不在海灘上了。</div></div><div class="row"><button class="ghost grow" onclick="draft={};render()">回到海灘 🌊</button></div>`;
    const ord = draft.lbOrder || [0, 1, 2, 3], r = draft.lbRes, bl = b.lang === 'ja' ? ' lang="ja"' : '';
    const bq = String(b.q || '').trim() === String(b.word || '').trim() ? '哪一句的『' + b.word + '』用得對？' : b.q;   // WORDQ_v2 用法題（美術 11/6、文案審查 185 追記）
    return `<div class="card"><h2>🍶 <span${bl}>${esc(b.word)}</span></h2><div style="margin:8px 0 12px"${bl}>${esc(bq)}</div>
      ${ord.map(i => { const mine = r && r.choice === i, right = r && i === r.a, base = 'display:block;width:100%;text-align:left;margin-bottom:8px';
        if (!r) return `<button class="ghost" style="${base}" onclick="langAnswer(${i})"><span${bl}>${esc(b.o[i])}</span></button>`;
        // 答完（美術 11/2）：不用 disabled 淡化；正確＝完成色＋2px 框＋✓，選錯的＝生成り底鼠色字＋「你選的」，其他同底不加框；不用紅色
        const st = right ? 'background:#e5efe0;color:#2f5a3a;border:2px solid #2f5a3a' : 'background:#f7f1e5;color:#5f5a55;border:2px solid transparent';
        return `<button aria-disabled="true" tabindex="-1" style="${base};pointer-events:none;${st}">${right ? '✓ ' : ''}<span${bl}>${esc(b.o[i])}</span>${mine && !right ? ' <small style="font-size:12px">你選的</small>' : ''}</button>`; }).join('')}
      ${r ? `<div class="speech" style="margin-top:8px">${r.ok ? (r.lantern ? '答對三次，這個字變成一盞燈籠了。過一陣子它會以老朋友的身分回來打招呼。' : '答對了！過幾天它會再漂回來一次。') : '這次沒想起來也沒關係，明天它會再漂回來。'}</div>
        ${b.ex ? `<div class="muted" style="margin-top:8px">${esc(b.ex)}</div>` : ''}` : ''}</div>
      <div class="row"><button class="ghost grow" onclick="draft={};render();window.scrollTo(0,0)">回到海灘 🌊</button></div>`;
  };
  window.langAnswer = function (i) {
    const id = draft.lb;
    call('reviewLangBottle', id, i).then(res => {
      const rv = Object.assign({ tries: [] }, S.save['rv:' + id] || {}); rv.tries = (rv.tries || []).concat([Object.assign({ at: S.today, ok: res.ok }, rv.lantern ? { friend: true } : {})]);
      if (res.lantern) rv.lantern = S.today;
      S.save['rv:' + id] = rv; draft.lbRes = { choice: i, a: res.a, ok: res.ok, lantern: res.lantern }; render();
    }).catch(e => toast(e.message || String(e)));
  };
  window.famLangRow = function () {
    const on = langActive();
    return `<div class="row" style="flex-wrap:nowrap;margin-top:10px"><div class="grow"><b>🍶 答錯的字變成瓶子</b><div class="muted">打開以後，單字練習答錯的字會漂到燈塔海灘，過幾天漂回來再練一次。在 App 裡只有你自己看得到，其他家人都看不到。關掉時瓶子和燈籠都留著。</div></div>
      <button class="ghost" onclick="famLangSet(${on ? 'false' : 'true'})">${on ? '✅ 開著' : '⬜ 關著'}</button></div>`;
  };
  window.famLangSet = async function (on) {
    if (on && !(S.save.lang_on && S.save.lang_on.bf)) toast('整理中…');   // 第一次打開要補瓶子，會等幾秒（工程顧問 11/2）
    try { await flush(); S = await call('setLangOn', on); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }   // 回來的是整份狀態（第一次打開會補瓶子）
    const n = langBottles().length;
    toast(on ? (n ? '🍶 打開了，之前答錯的字也變成瓶子了，會陸續漂回海灘' : '🍶 打開了，答錯的字之後會漂到燈塔海灘') : '關掉了，瓶子和燈籠都留著'); render();
  };
  // ---------- 單字出題（11/13 簡化版）：FAM_WORDS 開了、燈塔也有了才出現；她的 viewWords 一字不動 ----------
  const wordsOn = () => !!(S && S.wordsOk) && b1On();
  let wordsReady = false;
  function wordsOpen() {
    if (wordsReady || !wordsOn()) return; wordsReady = true;
    OWN_TABS.push('words'); KEEP_PLACE.push('words');
    ['scanWords', 'saveWords', 'delWords', 'wordQuest', 'answerWord', 'agreeWords'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    PLACES.lighthouse = Object.assign({}, PLACES.lighthouse, { about: PLACES.lighthouse.about.concat(['燈塔一樓可以拍單字出題：要背的英文、日文單字拍下來或打字，AI 照你選的程度出題給你練']) });
    VISIT_NO.push('單字卡和練習的結果');
  }
  // 程度：每組單字卡自己選；新的一組的程度按鈕分英文、日文兩行，按鈕只寫「一般／學測／多益」「N5～N1」（美術 10/29），存了就不換（後端 FamWords.gs 的 FAM_WORD_LV）
  const WORD_LV = [['en-gen', '英文・一般'], ['en-gsat', '英文・學測'], ['en-toeic', '英文・多益'], ['ja-n5', '日文・N5'], ['ja-n4', '日文・N4'], ['ja-n3', '日文・N3'], ['ja-n2', '日文・N2'], ['ja-n1', '日文・N1']];
  const lvName = lv => (WORD_LV.find(x => x[0] === lv) || [0, ''])[1];
  const lvJa = lv => /^ja-/.test(String(lv));
  const famAiDay = () => (S && Number(S.wordsAiDay)) || 5;   // 家人 AI 每人每天幾次（後端 FAM_AI_DAY，和其他 AI 功能共用；「怎麼玩？」的說明在載入時算，用預設的 5）
  const famWordAi = () => Math.max(0, Number(S.wordsAi) || 0);   // 今天還能叫幾次 AI（後端算，和智慧島共用）
  // FAMWORDS_COPY_191：文案審查 191 改字（明天會恢復、資料存在哪裡）
  const FAM_WORD_HOW = '拍課本、講義、單字表或書上<b>印刷</b>的英文或日文單字，或直接打字，存成單字卡；每組自己選程度（英文：一般、學測、多益；日文：N5～N1）。按「出 5 題」，AI 照這個程度出題，之前沒答對、沒練過的字會先出。一天最多 ' + WORD_Q_DAILY + ' 題，答一題 +2 經驗值（一天最多 ' + WORD_XP_DAILY + '），不換島幣。AI 次數和其他 AI 功能（智慧島老師的回話、拍手寫計畫、島民的信）共用，一天 ' + famAiDay() + ' 次：拍一張算 1 次，出一組算 1 次。App 不留照片；單字卡和練習的結果存在 App 管理員的試算表，管理員技術上打得開；其他家人都看不到。請不要拍有個人資料或公司資料的東西。';
  function famWordToday() {
    const all = wordQuizzes();
    return { made: all.filter(q => q.date === S.today).reduce((a, q) => a + (q.items || []).length, 0),
      xp: all.reduce((a, q) => a + (q.items || []).filter(x => x.at === S.today).reduce((b, x) => b + (x.xp || 0), 0), 0),
      open: all.find(q => !q.done) || null, last: all[all.length - 1] || null, ai: famWordAi() };
  }
  // 擋下的原因（工程顧問 10/29 條件 6：每一種都要在畫面上說明）
  function famWordBlocked(t) {
    return t.open ? '上一組答完，才能出新的一組。' : t.made >= WORD_Q_DAILY ? `今天的 ${WORD_Q_DAILY} 題練完了，明天會再開放。`
      : t.ai < 1 ? `今天的 AI 次數用完了（和其他 AI 功能共用，一天 ${famAiDay()} 次），明天會恢復。打字存單字卡不用 AI，現在就可以先存。` : '';
  }
  window.famWordCard = function () {
    const t = famWordToday();
    return `<div class="card"><div class="row" style="flex-wrap:nowrap"><span style="font-size:28px">🔤</span><div class="grow"><b>拍單字出題</b>
        <div class="muted">要背的英文或日文單字拍下來或打字，AI 照你選的程度出題給你練。${t.open ? '有一組在答。' : '今天 ' + t.made + '／' + WORD_Q_DAILY + ' 題。'}</div></div>
      <button class="ghost" style="white-space:nowrap" onclick="go('words');window.scrollTo(0,0)">${t.open ? '繼續練' : '去練'}</button></div></div>`;
  };
  const consentCard = () => `<div class="card" id="fwConsent"><h3>🔒 開始之前</h3>
      <div>你拍的照片和單字卡上的字，會送到 Google 的 AI（Gemini）讀字和出題，不會被拿去訓練 AI；App 不留照片。單字卡和練習的結果存在 App 管理員的試算表，管理員技術上打得開；其他家人都看不到。請不要拍有個人資料或公司資料的東西。</div>
      <div class="muted" style="margin-top:6px">打字存單字卡不用 AI，不同意也可以先存。</div>
      <button style="width:100%;margin-top:10px" id="fwAgree" onclick="famAgreeWords()">我知道了，同意</button></div>`;
  window.famAgreeWords = async function () {
    document.getElementById('fwAgree').disabled = true;
    try { await flush(); S = await call('agreeWords'); D = derive(S); } catch (e) { document.getElementById('fwAgree').disabled = false; return toast('沒有存到：' + (e.message || e)); }
    render();
  };
  window.viewWords = function () {
    if (!wordsOn()) return `<div class="card"><h2>🔤 拍單字出題</h2><div class="muted">這一項要 App 管理員打開才能用。</div></div>
      <div class="row"><button class="x grow" onclick="go('light')">回燈塔 🗼</button></div>`;
    if (draft.wv) return famWordNew(draft.wv);
    const t = famWordToday(), kp = keeperOf('lighthouse'), sets = wordSets(), agreed = !!S.save.wordOk;
    const show = t.open || (t.last && t.last.done && !t.last.lean && draft.wqShow === t.last.id ? t.last : null);
    const block = famWordBlocked(t);
    const setRow = x => {
      const good = x.words.filter(wordGood).length, open = draft.wsOpen === x.id;
      return `<div class="item" style="flex-wrap:wrap"><div class="name grow"><b>${esc(x.name)}</b> <span class="pill" style="font-size:12px">${esc(lvName(x.lv))}</span><div class="muted">${x.words.length} 個字・練熟 ${good} 個</div>
          <div class="bar" style="margin-top:4px"><i style="width:${Math.round(good / Math.max(1, x.words.length) * 100)}%"></i></div></div>
        ${t.open && t.open.set === x.id ? '<span class="muted" style="padding:6px 4px">練習中…</span>' : agreed ? `<button style="padding:6px 12px" onclick="wordQuestQ('${x.id}')" ${wordBusy || block ? 'disabled' : ''}>出 ${Math.min(5, x.words.length, WORD_Q_DAILY - t.made) || 5} 題</button>` : ''}
        <button class="ghost" style="padding:6px 10px" onclick="draft.wsOpen=draft.wsOpen==='${x.id}'?null:'${x.id}';render()">${open ? '收起來' : '看字'}</button>
        ${open ? `<div style="width:100%;margin-top:6px">${x.words.map(w => `<div class="row" style="gap:6px;font-size:14px;padding:3px 0;border-bottom:1px solid #eee"><b class="grow"${lvJa(x.lv) ? ' lang="ja"' : ''}>${esc(w.w)}</b>${sayBtn(w.w, x.lv)}<span class="muted">${esc(w.pos)} ${esc(w.zh)}</span><span class="muted" style="min-width:52px;text-align:right">${w.n ? (wordGood(w) ? '✅ ' : '') + w.ok + '／' + w.n : '沒練過'}</span></div>`).join('')}
          <div class="row" style="margin-top:6px"><button class="ghost" onclick="famEditWords('${x.id}')">✏️ 修改</button><button class="ghost" onclick="famDelWords('${x.id}')">🗑️ 刪掉這組</button></div></div>` : ''}</div>`;
    };
    return `${famFloors('light')}<div class="card"><h2>🔤 拍單字出題</h2>
        ${kp ? `<div class="row" style="flex-wrap:nowrap"><span style="font-size:32px">${kpPic(kp)}</span><div class="speech grow"><b>${esc(kp.name)}</b>：把要背的單字拍給我，或打字給我，我照你選的程度出題給你練。沒答對的字，下次會先出。</div></div>` : ''}
        <div class="hud" style="margin-top:10px"><div><b>${t.made}／${WORD_Q_DAILY}</b><span class="muted">今天的單字題</span></div><div><b>${t.xp}／${WORD_XP_DAILY}</b><span class="muted">今天的經驗值</span></div><div><b>${t.ai} 次</b><span class="muted">今天還能用 AI</span></div></div>
        <details class="muted" style="margin-top:8px;font-size:13px"><summary>怎麼玩？</summary>${FAM_WORD_HOW} ${SAY_HOW}</details>${sayNote(sets)}</div>
      ${agreed ? '' : consentCard()}
      ${show ? famWordQuiz(show) : ''}
      ${wordBusy ? '<div class="card"><div class="muted">✍️ 守燈人正在照你的單字出題…（大約 10～30 秒）</div></div>' : ''}
      <div class="card"><h3>🔤 我的單字卡</h3>
        ${agreed && block && !t.open ? `<div style="margin-bottom:6px;color:var(--plum)">⏳ ${block}</div>` : ''}
        ${sets.length ? sets.map(setRow).join('') : '<div class="muted">單字卡會收在這裡。拍一張單字表，或直接打字，就能做一組。</div>'}
        <button class="${agreed && !(show && !show.done) ? '' : 'ghost'}" style="width:100%;margin-top:10px" onclick="famWordStart()">＋ 新的一組單字卡</button></div>
      <div class="row"><button class="x grow" onclick="go('light')">回燈塔 🗼</button></div>`;
  };
  // ---------- WORDQ_v2 大人單字新題型（爸爸 11/6 定樣）：例句挖空、用法、四選一三種題卡；答完一題先看解說，按「下一題」再往下 ----------
  const WQ_CSS = `<style>#wqCard .wqk{display:inline-block;font-size:12px;border-radius:6px;padding:2px 8px;background:#f7f1e5;color:#5f5a55;margin:10px 0 6px}
    #wqCard .wqq{font-size:17px;font-weight:700;margin:4px 0 12px;line-height:1.6;white-space:pre-wrap}
    #wqCard .wqq .blank{display:inline-block;min-width:64px;border-bottom:2px solid var(--plum);margin:0 4px}
    #wqCard .wqq .ul{text-decoration:underline;text-decoration-color:var(--plum);text-decoration-thickness:2px;text-underline-offset:5px}
    #wqCard .wqq .fill{color:#2f5a3a;font-weight:700;border-bottom:2px solid #2f5a3a;padding:0 4px;margin:0 2px}
    #wqCard .wqw{font-size:24px;font-weight:700;color:var(--plum);margin:2px 0 12px}
    #wqCard .wqo{display:block;width:100%;text-align:left;font-size:15px;padding:11px 14px;margin:0 0 8px;border-radius:12px;border:1.5px solid var(--plum-light);background:#fff;color:var(--ink);line-height:1.5}
    #wqCard .usage .wqo{font-size:16px;line-height:1.65;margin-bottom:10px}
    #wqCard .wqo.right{background:#e5efe0;color:#2f5a3a;border:2px solid #2f5a3a}
    #wqCard .wqo.mine,#wqCard .wqo.rest{background:#f7f1e5;color:#5f5a55;border:1.5px solid transparent}
    #wqCard .wqo.mine{border:1.5px dashed #5f5a55}
    #wqCard .wqo[aria-disabled]{pointer-events:none;opacity:1;cursor:default}
    #wqCard .wqo .wqwho{display:block;font-size:12px;font-weight:700;margin-bottom:2px}
    #wqCard .wqex{background:var(--sand);border-radius:12px;padding:10px 12px;font-size:14px;margin-top:4px;line-height:1.6}</style>`;
  const wqType = x => x && (x.type === 'cloze' || x.type === 'usage' || x.type === 'para') ? x.type : 'mc';
  function famWordQuiz(q) {
    const ABCD = 'ABCD', items = q.items || [], cur = items.findIndex(x => x.choice == null);
    const set = S.save[q.set], right = items.filter(x => x.correct).length, wrong = items.filter(x => x.choice != null && !x.correct).length;
    const ja = lvJa(set && set.lv), L = ja ? ' lang="ja"' : '';
    const just = cur < 0 ? items.length - 1 : cur - 1;
    const hold = just >= 0 && draft.wqGo !== q.id + ':' + cur;   // 剛答完的那題先留著看解說，按「下一題」才換
    const at = hold ? just : cur;
    // 題型名稱：日文照 JLPT 的叫法（文案審查 42）
    const kindName = (x, short) => { const t = wqType(x);
      if (t === 'cloze') return '例句挖空';
      if (t === 'usage' || x.kind === '用法') return short ? '用法' : '用法：哪一句用得對？';
      if (t === 'para' || x.kind === '言い換え') return short ? (ja ? '言い換え類義' : '意思最接近') : (ja ? '言い換え類義：意思最接近的是？' : '意思最接近的是？');   // 標籤要說要做什麼（美術 11/6）
      return ja ? (x.kind === '讀音' ? '漢字読み' : '文脈規定') : x.kind === '片語' ? '片語題' : '字彙題'; };
    const stem = x => { const t = wqType(x), answered = x.choice != null;
      if (t === 'usage') return `<div class="wqw"${L}>${esc(x.q)}</div>`;
      const h = t === 'cloze' ? esc(x.q).replace(/_{2,}/, answered ? `<span class="fill">${esc(x.o[x.a])}</span>` : '<span class="blank"></span>')
        : t === 'para' ? esc(x.q).replace(/「([^」]+)」/, '<span class="ul">$1</span>') : esc(x.q);   // 言い換え：「」標的字改畫底線（照 JLPT）
      return `<div class="wqq"${L}>${h}</div>`; };
    const opts = (x, i) => x.o.map((o, j) => {
      const t = `(${ABCD.charAt(j)}) <span${L}>${esc(o)}</span>`;
      if (x.choice == null) return `<button class="opt wqo" onclick="answerWordQ('${q.id}',${i},${j})">${t}</button>`;
      const c = j === x.a ? 'right' : j === x.choice ? 'mine' : 'rest';
      return `<button class="wqo ${c}" aria-disabled="true" tabindex="-1">${c === 'mine' ? '<span class="wqwho">你選的</span>' : ''}${c === 'right' ? '✓ ' : ''}${t}</button>`; }).join('');
    const body = (x, i) => `<div class="wqk">${kindName(x)}</div>${stem(x)}<div class="${wqType(x) === 'usage' ? 'usage' : ''}">${opts(x, i)}</div>
      ${x.choice != null ? `<div class="wqex">${x.correct ? '答對了！' : ''}${esc(x.ex)}</div>${saySentence(wqType(x) === 'usage' ? { q: x.o[x.a], o: x.o, a: x.a } : x, set && set.lv)}
        <div class="muted" style="font-size:12px;margin-top:4px">🤖 題目和解說是 AI 照你的單字卡出的，可能會錯；覺得怪怪的就查字典。</div>${typeof flagBtn === 'function' ? flagBtn(q.id + ':' + i, { q: x.q, o: x.o, a: x.a, choice: x.choice, ex: x.ex, subj: '🔤 單字' }) : ''}` : ''}`;
    const done = (x, i) => `<details class="item" style="display:block"><summary><b>${x.correct ? '✓ ' : ''}<span${L}>${esc(x.w)}</span></b> <span class="pill" style="font-size:12px;${x.correct ? 'background:#e5efe0;color:#2f5a3a' : 'background:#f7f1e5;color:#5f5a55'}">${x.correct ? '答對' : '再練'}</span><span class="muted">・${kindName(x, true)}</span></summary>${body(x, i)}</details>`;
    const head = q.done ? `這組答完了：答對 ${right}／${items.length} 題。${wrong ? '沒答對的 ' + wrong + ' 個字，下次出題會先出。' : '全部答對！'}` : `第 ${at + 1}／${items.length} 題・答一題 +2 經驗值`;
    return `${WQ_CSS}<div class="card" id="wqCard"><h3>🔤 ${esc(set ? set.name : '單字題')}</h3><div class="muted">${head}</div>
        ${items.slice(0, Math.max(0, at)).map(done).join('')}${at >= 0 && items[at] ? body(items[at], at) : ''}
        ${hold && cur >= 0 ? `<button style="display:block;width:100%;margin-top:10px" onclick="famWqNext('${q.id}',${cur})">下一題</button>` : ''}</div>`;
  }
  window.famWqNext = function (id, cur) {
    draft.wqGo = id + ':' + cur; render();
    const el = document.getElementById('wqCard'); if (el) el.scrollIntoView({ block: 'start' });
  };
  // 日文的字型（美術 11/6）：只套在標了 lang="ja" 的字上，沒有日文的畫面一個像素都不變
  if (typeof document !== 'undefined' && document.head && !document.getElementById('wqJaFont')) document.head.insertAdjacentHTML('beforeend', '<style id="wqJaFont">:lang(ja){font-family:"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic",sans-serif}</style>');
  window.famWordStart = function () {
    const last = wordSets()[0];
    draft.wv = { step: 'pick', name: '', items: [], text: '', lv: (last && last.lv) || 'en-gen' }; render(); window.scrollTo(0, 0);
  };
  window.famDelWords = async function (id) {
    const x = S.save[id]; if (!x || !confirm('刪掉「' + x.name + '」這組單字卡嗎？練習的紀錄也會一起刪掉。')) return;
    try { await flush(); S = await call('delWords', id); D = derive(S); } catch (e) { return toast('刪掉失敗：' + (e.message || e)); }
    draft.wsOpen = null; render();
  };
  window.famEditWords = function (id) {
    const x = S.save[id]; if (!x) return;
    draft.wv = { step: 'review', id, lv: x.lv, name: x.name, items: x.words.map(w => ({ w: w.w, zh: w.zh, pos: w.pos, use: true })) }; render(); window.scrollTo(0, 0);
  };
  // 打字：英文照她的 parseTypedWords；日文一行一個，第一個空白（或逗號、頓號、冒號）前面是字，後面是中文意思
  function famParseTyped(text, lv) {
    if (!lvJa(lv)) return parseTypedWords(text);
    return String(text || '').split(/\n+/).map(l => { const m = l.trim().match(/^([^\s,，、:：;；]+)[\s,，、:：;；]*(.*)$/); if (!m || !/[぀-ヿ㐀-鿿]/.test(m[1])) return null;
      return { w: m[1].slice(0, 30), zh: m[2].trim().slice(0, 20), pos: '', use: true }; }).filter(Boolean).slice(0, 30);
  }
  window.famWordNext = function () {
    const l = famParseTyped(draft.wv.text, draft.wv.lv);
    if (!l.length) return toast(lvJa(draft.wv.lv) ? '這張沒讀到日文單字' : '這張沒讀到英文單字');
    draft.wv.items = l; draft.wv.step = 'review'; render();
  };
  window.famWordPhoto = async function (input) {
    const file = input.files && input.files[0]; if (!file) return;
    input.value = '';
    try { draft.wv.shot = await shrinkPhoto(file); } catch (e) { return toast(e.message || '讀不到這張照片'); }
    famWordScan();
  };
  window.famWordScan = async function () {
    const w = draft.wv, t0 = Date.now(), photo = w && w.shot; if (!photo) return;
    const tick = () => scanOverlay(`<div class="big">🔍</div><h3 style="text-align:center">守燈人正在讀單字…</h3><div class="muted" style="text-align:center">大約 10 到 40 秒・已經 ${Math.round((Date.now() - t0) / 1000)} 秒</div>`);
    tick(); clearInterval(scanOverlay.t); scanOverlay.t = setInterval(tick, 1000);
    try {
      await flush();
      const res = await Promise.race([call('scanWords', photo, w.lv),
        new Promise((_, bad) => setTimeout(() => bad(new Error('等了 120 秒沒有結果，可能是網路或 AI 太忙，過一下再拍一次')), 120000))]);
      scanOverlayClose();
      w.items = w.items.concat(res.items.map(x => Object.assign(x, { use: true }))).slice(0, 30); w.shot = null; w.step = 'review';
      S.wordsAi = Math.max(0, famWordAi() - 1);   // 畫面上的次數先減，下次同步會換成後端的數字
      render(); window.scrollTo(0, 0);
    } catch (e) {
      clearInterval(scanOverlay.t);
      scanOverlay(`<div class="big">😵</div><h3 style="text-align:center">這次沒讀出來</h3><div class="muted" style="text-align:center">${esc(e.message || String(e))}</div><div class="row" style="margin-top:12px">${famWordAi() ? '<button class="grow" onclick="scanOverlayClose();famWordScan()">🔁 用同一張再試一次</button>' : ''}<button class="ghost" onclick="scanOverlayClose()">先不用</button></div>`);
    }
  };
  function famWordNew(w) {
    const back = `<div class="row"><button class="x grow" onclick="draft.wv=null;render()">返回</button></div>`, ja = lvJa(w.lv), lang = ja ? '日文' : '英文';
    if (w.step === 'pick') {
      const photo = !S.save.wordOk ? '<div class="muted" style="margin-top:12px">📷 拍照要先回上一頁看過說明、按同意；打字不用。</div>'
        : famWordAi() ? `<label class="btn" style="display:block;text-align:center;margin-top:12px">📷 拍單字表<input type="file" accept="image/*" hidden onchange="famWordPhoto(this)"></label>`
        : `<div class="muted" style="margin-top:12px">⏳ 今天的 AI 次數用完了（和其他 AI 功能共用，一天 ${famAiDay()} 次），明天才能拍照讀字；可以先用打字的。</div>`;
      return `<div class="card"><h2>🔤 新的一組單字卡</h2>
        <label>這組的程度（存了就不能換）</label>
        ${[['en', '英文'], ['ja', '日文']].map(([g, gn]) => `<div class="muted" style="font-size:12px;margin-top:6px">${gn}</div>
        <div class="row" style="gap:6px;flex-wrap:wrap">${WORD_LV.filter(([k]) => k.startsWith(g + '-')).map(([k, n]) => `<button class="${w.lv === k ? '' : 'ghost'}" data-lv="${k}" style="padding:6px 10px;font-size:14px" onclick="draft.wv.lv='${k}';render()">${n.split('・')[1]}</button>`).join('')}</div>`).join('')}
        <div style="margin-top:10px;color:var(--plum)">📖 請拍<b>印刷</b>的內容（課本、講義、單字表、書），不要拍自己寫的字。</div>
        <div class="muted" style="margin-top:6px">AI 只讀印刷的${lang}單字${ja ? '' : '和片語'}，手寫的會略過。App 不留照片，也請不要拍有個人資料或公司資料的東西。一次拍一頁，光線亮一點、字要拍清楚。</div>
        ${photo}
        <label style="margin-top:14px">或直接打字（一行一個，${lang}後面可以寫中文意思）</label>
        <textarea rows="6" placeholder="${ja ? '勉強 讀書&#10;予約 預約&#10;お願いします 拜託' : 'look forward to 期待&#10;reservation 預約&#10;luggage 行李'}" oninput="draft.wv.text=this.value;document.getElementById('wvNext').className=this.value.trim()?'':'ghost'">${esc(w.text || '')}</textarea>
        <button id="wvNext" class="${String(w.text || '').trim() ? '' : 'ghost'}" style="width:100%;margin-top:8px" onclick="famWordNext()">下一步</button></div>${back}`;
    }
    const n = w.items.filter(x => x.use && String(x.w).trim()).length;
    return `<div class="card"><h2>🔤 ${w.id ? '修改單字卡' : '讀到 ' + w.items.length + ' 個字'}</h2>
        <div class="muted">${esc(lvName(w.lv))}・勾選要練的字；讀錯的地方直接改。一組最多 30 個字。</div>
        <label>這組叫什麼？</label><input maxlength="20" value="${esc(w.name)}" placeholder="${ja ? '例如：N4 第 3 課' : '例如：旅行用字'}" oninput="draft.wv.name=this.value"></div>
      <div class="card">${w.items.length ? w.items.map((x, i) => `<div class="row${x.use ? '' : ' off'}" style="gap:6px;flex-wrap:nowrap">
          <input type="checkbox" class="check" ${x.use ? 'checked' : ''} onchange="draft.wv.items[${i}].use=this.checked;render()">
          <input style="flex:3" maxlength="40" value="${esc(x.w)}" oninput="draft.wv.items[${i}].w=this.value">
          <input style="flex:2" maxlength="20" value="${esc(x.zh)}" placeholder="中文意思" oninput="draft.wv.items[${i}].zh=this.value"></div>`).join('')
        : `<div class="muted">照片上沒讀到印刷的${lang}單字。換個角度、拍亮一點再試一次，或改用打字。</div>`}
        ${w.items.length < 30 ? `<button class="ghost" style="margin-top:8px" onclick="draft.wv.items.push({w:'',zh:'',pos:'',use:true});render()">＋ 加一個字</button>` : ''}</div>
      <button id="wvGo" style="width:100%" onclick="famSaveWords()" ${n ? '' : 'disabled'}>存成單字卡（${n} 個字）</button>
      <div class="row" style="margin-top:8px">${w.id ? '' : `<button class="ghost grow" onclick="draft.wv.step='pick';render()">再拍或打字</button>`}<button class="x" onclick="draft.wv=null;render()">取消</button></div>`;
  }
  window.famSaveWords = async function () {
    const w = draft.wv, list = w.items.filter(x => x.use && String(x.w).trim()).map(x => ({ w: x.w, zh: x.zh, pos: x.pos }));
    if (!list.length) return toast('勾一個要練的字');
    document.getElementById('wvGo').disabled = true;
    try { await flush(); S = await call('saveWords', w.id || '', w.name, list, w.lv); D = derive(S); }
    catch (e) { document.getElementById('wvGo').disabled = false; return toast('存檔失敗：' + (e.message || e)); }
    toast(S.save.wordOk ? '📚 存好了，按「出 5 題」開始練' : '📚 存好了。要出題的話，先看過上面的說明、按同意');
    draft = {}; render(); window.scrollTo(0, 0);
  };
  // FAM_NOSTREAK_v1（文案審查 95）：家人島不顯示連續類的字。運動獎勵照累積達標週數解鎖（中間斷掉也算），
  // 完走メダル改成拿到全部運動獎勵就解鎖（家人沒有會考週）；徽章「連續 N 週」改成「累積 N 週」，照有紀錄的週數算
  const derive0ns = derive;
  window.derive = function (st) {
    const d = derive0ns(st);
    if (d && d.exWeeks) { const n = Object.values(d.exWeeks).filter(x => x >= EX_GOAL).length; d.exStreak = n; d.exBest = n; }
    if (d && Array.isArray(d.badges)) d.badges = d.badges.map(b => { const m = /^連續 (\d+) 週$/.exec(b.name || '');
      return m ? Object.assign({}, b, { name: '累積 ' + m[1] + ' 週', ok: (d.recordedWeeks || 0) >= +m[1] }) : b; });
    return d;
  };
  EX_MEDAL.lock = '拿到全部的運動獎勵';
  window.exMedal = () => !!(D && EX_REWARDS.every(r => D.exBest >= r.weeks));
  const furnRewards0ns = furnRewards;
  window.furnRewards = () => furnRewards0ns().split('每週運動 3 天、連續達標就會解鎖，不用島幣。').join('每週運動 3 天就算一週，累積幾週就會解鎖，不用島幣。')
    .replace(/連續 (\d+) 週/g, '累積 $1 週');
  const habitCard0ns = habitCard;
  window.habitCard = () => habitCard0ns().replace(/已經連續 (\d+) 週達標 🔥/, '已經累積 $1 週').replace(/・連續 (\d+) 週可以拿到/, '・累積 $1 週可以拿到')
    .split('一週運動 3 天就達標').join('一週運動 3 天就算一週');   // FAM_TERMS197_v1：步道的管理員照叫管理員（文案審查 197，取代 97 的「主人」）
  // FAM_TERMS197_v1：地方的管理員兩島都叫「管理員」（文案審查 197，11/8 決策），不再換成「主人」；只留不用「他」指人那一句（文案審查 68）
  const host = s => s.split('。他每天會用自己的個性跟你說話').join('。每天會用自己的個性跟你說話');
  const viewKeeper0ns = viewKeeper, viewKizuna0ns = viewKizuna;
  window.viewKeeper = (...a) => host(viewKeeper0ns(...a));
  window.viewKizuna = (...a) => host(viewKizuna0ns(...a));
  const moveBlock0ns = moveBlock;
  window.moveBlock = (...a) => moveBlock0ns(...a).split('沒帶手機（體育課、校隊）').join('沒帶手機（例如打球、游泳）');
  if (PLACES.walk && PLACES.walk.about) PLACES.walk.about = PLACES.walk.about.map(s => s === '連續幾週都達標，可以拿到排球、浴衣這些運動家具' ? '累積幾週運動 3 天，就可以拿到排球、浴衣這些運動家具' : s);
  const flame = PLANTS.find(x => x.id === 'flame'); if (flame) flame.when = flame.when.split('，會考完、畢業的時候剛好開').join('，畢業季剛好開');
  // ---------- FAM_B2_v1 挑戰和故事（11/19）：FAM_B2 開了才有；頁面都畫在「更多」分頁底下（draft.fq），不加新分頁、不改 index.html ----------
  const b2On = () => !!(S && S.b2Ok);
  let b2Ready = false;
  function b2Open() {
    if (b2Ready || !b2On()) return; b2Ready = true;
    ['famQuest', 'famAnswer', 'famStory', 'famQuestAi'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
    VISIT_NO.push('挑戰和故事的對錯和進度');
  }
  const FQ_DIRS = [['lang', '外語'], ['read', '閱讀'], ['work', '工作'], ['health', '健康'], ['home', '家務'], ['hobby', '興趣']];
  const FQ_LVS = [['easy', '輕鬆'], ['mid', '普通'], ['hard', '有點難']];
  const FQ_DAILY = 3, FQ_L = i => '(' + 'ABCD'.charAt(i) + ') ';
  const fqDirName = d => (FQ_DIRS.find(x => x[0] === d) || [0, ''])[1], fqLvName = l => (FQ_LVS.find(x => x[0] === l) || [0, ''])[1];
  const FQ_NOTICE = '📖 挑戰和故事也會請 AI 出題、寫故事。送過去的只有你選的方向類別（例如「外語」）、難度和第幾章，不會有你取的名字或寫的字。';   // 文案 90
  const FQ_CSS = `<style>.fq-opt{display:block;width:100%;box-sizing:border-box;text-align:left;background:#fff;color:var(--ink);border:1.5px solid var(--plum-light);border-radius:12px;padding:10px 12px;font-size:16px;line-height:1.6;margin-top:8px}
    .fq-opt .fq-tag{display:block;font-size:12px;font-weight:700;margin-bottom:2px}.fq-opt.right{background:#e5efe0;border:2px solid #2f5a3a;color:#2f5a3a}.fq-opt.mine{border:1.5px dashed #5f5a55}.fq-opt.mine .fq-tag{color:#5f5a55}.fq-opt.other{background:#f7f1e5;border-color:#f7f1e5}
    .fq-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fq-chip{min-height:44px;border:1.5px solid var(--plum-light);border-radius:12px;background:#fff;color:var(--ink);font-size:15px;display:flex;align-items:center;justify-content:center;padding:0 6px}
    .fq-chip.on{background:var(--plum-light);border:2px solid var(--plum);color:var(--plum);font-weight:600}.fq-sep{height:1px;background:var(--plum-light);margin:12px 0}
    .fq-ex h4{margin:10px 0 2px;font-size:13px;font-weight:700}.fq-ex h4:first-child{margin-top:0}.fq-ex p{margin:0;font-size:15px;line-height:1.7}.fq-story{font-size:16px;line-height:1.8}
    .fq-txt{background:none;color:var(--plum);padding:6px 0;text-decoration:underline}.fq-line{background:#fff;color:var(--plum);border:1.5px solid var(--plum-light)}</style>`;
  // 事先準備好的題目和內建故事句：公開 repo 的兩個 json，載一次就留著；載不到就說「還在路上」，不叫後端
  let fqBankP = null, fqStoriesP = null;
  const fqBank = () => fqBankP || (fqBankP = fetch('famquest/bank.json').then(r => r.ok ? r.json() : null).catch(() => null).then(b => { if (!Array.isArray(b)) fqBankP = null; return Array.isArray(b) ? b : null; }));
  const fqStories = () => fqStoriesP || (fqStoriesP = fetch('famquest/stories.json').then(r => r.ok ? r.json() : null).catch(() => null).then(b => { if (!b || typeof b !== 'object') fqStoriesP = null; return b && typeof b === 'object' ? b : null; }));
  let fqStoryCache = null; fqStories().then(x => { fqStoryCache = x; });
  const fqRows = f => Object.keys(S.save).filter(k => k.startsWith('fq:') && S.save[k] && (!f || f(S.save[k]))).sort().map(k => Object.assign({ id: k }, S.save[k]));
  const fsRows = () => Object.keys(S.save).filter(k => k.startsWith('fs:') && S.save[k]).sort().map(k => Object.assign({ id: k }, S.save[k]));
  const fqToday = () => fqRows(r => r.date === S.today && !r.story), fqOpenRow = () => fqRows(r => !r.done && !r.story)[0] || null;
  const fsToday = () => fsRows().filter(r => r.date === S.today)[0] || null;
  const fqAiOn = () => !!(S.save.aiOk) && !S.save.questAiOff;
  const fqWho = () => '<b>' + esc((D.cfg && D.cfg.guide && D.cfg.guide.name) || '島主夥伴') + '</b>';
  const fqText = t => esc(t).split('{who}').join(fqWho());   // 先 esc 再換 {who}（工程顧問 11/7 ②：名字也 esc）
  let fqBusy = false;
  window.famQuestGo = function (page) { draft = { fq: page, fqDir: draft.fqDir || 'lang', fqLv: draft.fqLv || 'easy' }; tab = 'more'; render(); window.scrollTo(0, 0); };
  const fqBack = `<div style="text-align:center;margin-top:8px"><button class="fq-txt" onclick="draft={};render();window.scrollTo(0,0)">回到更多</button></div>`;
  // 選項順序：每一題打亂一次（存在 draft），送回後端的是原本的位置
  function fqOrder(q) {
    if (!draft.fqOrder || draft.fqOrder.id !== q.id) { const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } draft.fqOrder = { id: q.id, o }; }
    return draft.fqOrder.o;
  }
  const fqOptions = q => fqOrder(q).map((oi, i) => `<button class="fq-opt" onclick="famQuestAnswer('${q.id}',${oi})" ${fqBusy ? 'disabled' : ''}>${FQ_L(i)}${esc(q.o[oi])}</button>`).join('');
  function fqResult(r) {   // 答完：正確答案完成色＋✓、選的那顆虛線、其他 kinari（WORDQ_v2 規則）；「這題的答案是 X」照打亂後的位置
    const o = (draft.fqOrder && draft.fqOrder.id === r.id) ? draft.fqOrder.o : [0, 1, 2, 3], at = o.indexOf(r.a);
    return o.map((oi, i) => oi === r.a ? `<div class="fq-opt right"><span class="fq-tag">正確答案</span>✓ ${FQ_L(i)}${esc(r.o[oi])}</div>` : oi === r.choice ? `<div class="fq-opt mine"><span class="fq-tag">你選的</span>${FQ_L(i)}${esc(r.o[oi])}</div>` : `<div class="fq-opt other">${FQ_L(i)}${esc(r.o[oi])}</div>`).join('')
      + `<div style="font-size:15px;font-weight:700;margin:14px 0 8px">這題的答案是 ${'ABCD'.charAt(at)}</div>
      <div class="fq-ex" style="background:var(--sand);border-radius:14px;padding:12px 14px"><h4>道理</h4><p>${esc(r.ex)}</p><h4>你選的那個</h4><p>${esc((r.why || [])[r.choice] || '')}</p>${r.try ? `<h4>今天可以試試</h4><p>${esc(String(r.try).replace(/^今天可以試試[:：]\s*/, ''))}</p>` : ''}</div>`;
  }
  const fqHead = sub => `<h2>📖 挑戰和故事</h2>${sub ? `<div class="muted">${sub}</div>` : ''}`;
  function viewFamQuest() {
    const page = draft.fq, today = fqToday(), open = fqOpenRow();
    if (!b2On()) return `${FQ_CSS}<div class="card">${fqHead()}<div class="muted">這一項要 App 管理員打開才能用。</div>${fqBack}</div>`;
    if (page === 'top' && S.save.aiOk && !S.save.fqNotice) return `${FQ_CSS}<div class="card">${fqHead()}
      <div style="background:var(--sand);border-radius:14px;padding:12px 14px;line-height:1.7;font-size:15px">${FQ_NOTICE}</div>
      <div class="row" style="margin-top:12px"><button class="fq-line grow" onclick="famQuestAiSet(true)" ${fqBusy ? 'disabled' : ''}>好</button><button class="fq-line grow" onclick="famQuestAiSet(false)" ${fqBusy ? 'disabled' : ''}>挑戰先不用 AI</button></div>
      <div class="muted" style="font-size:13px;margin-top:10px">🔒 對錯和進度在 App 裡只有你自己看得到</div></div>`;
    if (page === 'quiz' || page === 'done') {
      const r = page === 'done' ? draft.fqRes : null, q = r || open;
      if (!q) return viewFamQuestTop();
      const n = r ? today.length : today.length;   // 答完的那題也算在今天的題數裡
      return `${FQ_CSS}<div class="card">${fqHead(`${esc(fqDirName(q.dir || draft.fqDir))} · ${esc(fqLvName(q.lv || draft.fqLv))} · 今天第 ${Math.max(1, n)} 題`)}
        ${q.note ? `<div class="muted" style="margin-top:6px">${esc(q.note)}</div>` : ''}
        <p style="font-size:16px;line-height:1.6;margin:10px 0 4px">${esc(q.q)}</p>
        ${r ? fqResult(r) : fqOptions(q)}
        ${r ? `<div class="row" style="margin-top:14px"><button class="grow" onclick="famQuestAsk()" ${fqBusy || today.length >= FQ_DAILY ? 'disabled' : ''}>再出一題</button></div>${today.length >= FQ_DAILY ? '<div class="muted" style="text-align:center;margin-top:8px">今天的三題做完了。</div>' : ''}` : ''}
        ${fqBack}</div>`;
    }
    if (page === 'story') return viewFamStory();
    return viewFamQuestTop();
  }
  function viewFamQuestTop() {
    const today = fqToday(), open = fqOpenRow(), done = today.length >= FQ_DAILY && !open;
    const aiLine = fqAiOn() ? `今天還能請 AI 出 ${Math.max(0, Number(S.b2Ai) || 0)} 題` : S.save.aiOk ? '挑戰先不用 AI：用事先準備好的題目和故事' : '用事先準備好的題目和故事';
    const consent = !S.save.aiOk ? `<div class="card" style="background:var(--c-kinari-95_12)"><div class="muted" style="line-height:1.7">${AI_OK}<br>${FQ_NOTICE}</div>
        <button class="ghost" style="width:100%;margin-top:8px" onclick="famQuestAgree()">我看過了，同意</button>
        <div class="muted" style="font-size:12px;margin-top:6px">先不同意也可以，會用事先準備好的題目和故事。</div></div>` : '';
    return `${FQ_CSS}<div class="card">${fqHead()}
      <div class="muted" style="font-size:13px">${aiLine} · 🔒 對錯和進度在 App 裡只有你自己看得到</div>
      <div class="fq-sep"></div>
      <div class="muted" style="margin-bottom:6px">選一個方向</div>
      <div class="fq-chips">${FQ_DIRS.map(([k, n]) => `<button class="fq-chip ${draft.fqDir === k ? 'on' : ''}" onclick="draft.fqDir='${k}';render()">${draft.fqDir === k ? '✓ ' : ''}${n}</button>`).join('')}</div>
      <div class="muted" style="margin:12px 0 6px">難度</div>
      <div class="fq-chips">${FQ_LVS.map(([k, n]) => `<button class="fq-chip ${draft.fqLv === k ? 'on' : ''}" onclick="draft.fqLv='${k}';render()">${draft.fqLv === k ? '✓ ' : ''}${n}</button>`).join('')}</div>
      <div class="row" style="margin-top:14px"><button class="grow" onclick="famQuestAsk()" ${fqBusy || done ? 'disabled' : ''}>${open ? '繼續答這一題' : '出題'}</button></div>
      ${done ? '<div class="muted" style="text-align:center;margin-top:8px">今天的三題做完了。</div>' : `<div class="muted" style="text-align:center;margin-top:8px;font-size:13px">今天 ${today.length}／${FQ_DAILY} 題</div>`}
      <div class="fq-sep"></div>
      <div class="row" style="flex-wrap:nowrap;min-height:44px;cursor:pointer" onclick="famQuestGo('story')"><div class="grow"><b>📖 看今天的故事</b></div><span style="color:var(--muted);font-size:20px;padding:0 4px">›</span></div>
      ${S.save.aiOk ? `<div class="muted" style="font-size:12px;margin-top:10px;text-align:center">挑戰用 AI：${S.save.questAiOff ? '先不用' : '開著'} <button class="fq-txt" style="font-size:12px" onclick="famQuestAiSet(${S.save.questAiOff ? 'true' : 'false'})">${S.save.questAiOff ? '打開' : '先不用'}</button></div>` : ''}
      ${fqBack}</div>${consent}`;
  }
  function viewFamStory() {
    const fs = fsToday(), who = fqWho();
    const back = `<div class="row" style="margin-top:14px"><button class="fq-line grow" onclick="famQuestGo('top')">回到挑戰和故事</button></div>`;
    if (!fs) return `${FQ_CSS}<div class="card"><h2>📖 今天的故事</h2><div class="muted">每天一章，${who}當主角，裡面有一題小題。</div>
      <div class="row" style="margin-top:14px"><button class="grow" onclick="famStoryStart()" ${fqBusy ? 'disabled' : ''}>看今天的故事</button></div>${back}</div>`;
    const q = S.save[fs.q] ? Object.assign({ id: fs.q }, S.save[fs.q]) : null, r = draft.fqRes && draft.fqRes.id === fs.q ? draft.fqRes : null;
    let text = null;
    if (fs.src === 'ai') text = { open: fs.open, ok: fs.ok, miss: fs.miss };
    else if (fqStoryCache && fqStoryCache[fs.dir] && fqStoryCache[fs.dir][fs.idx]) text = fqStoryCache[fs.dir][fs.idx];
    if (!text) { fqStories().then(x => { fqStoryCache = x; if (x) render(); }); return `${FQ_CSS}<div class="card"><h2>📖 今天的故事</h2><div class="muted">第 ${fs.n} 章</div><div class="muted" style="margin-top:10px">故事還在路上，等一下再試。</div>${back}</div>`; }
    const finished = !q || q.done, right = r ? r.correct : !!fs.right;
    return `${FQ_CSS}<div class="card"><h2>📖 今天的故事</h2><div class="muted">第 ${fs.n} 章${fs.note ? ' · ' + esc(fs.note) : ''}</div>
      <div class="fq-story" style="background:var(--sand);border-radius:14px;padding:12px 14px;margin-top:8px">${fqText(text.open)}</div>
      ${q ? `<p style="font-size:16px;line-height:1.6;margin:14px 0 4px">${esc(q.q)}</p>${r ? fqResult(r) : finished ? '' : fqOptions(q)}` : ''}
      ${finished ? `<div class="fq-story" style="background:var(--sand);border-radius:14px;padding:12px 14px;margin-top:12px">${fqText(right ? text.ok : text.miss)}</div>${r ? '' : '<div class="muted" style="text-align:center;margin-top:10px">今天的故事說完了。</div>'}` : ''}
      ${back}</div>`;
  }
  // 出題：先確定事先準備好的那一組載得到，再請後端抽（AI 出不出、用哪一題都由後端決定）
  window.famQuestAsk = async function () {
    if (fqBusy) return;
    if (fqOpenRow()) { draft.fq = 'quiz'; delete draft.fqRes; render(); return; }
    fqBusy = true; render();
    try {
      const bank = await fqBank(); if (!bank) throw new Error('題目還在路上，等一下再試。');
      const dir = draft.fqDir || 'lang', lv = draft.fqLv || 'easy', list = bank.filter(x => x.dir === dir && x.lv === lv);
      if (!list.length) throw new Error('題目還在路上，等一下再試。');
      await flush(); S = await call('famQuest', dir, lv, list); D = derive(S);
      fqBusy = false; draft.fq = 'quiz'; delete draft.fqRes; delete draft.fqOrder; render(); window.scrollTo(0, 0);
    } catch (e) { fqBusy = false; render(); toast(e.message || String(e)); }
  };
  window.famQuestAnswer = async function (id, choice) {
    if (fqBusy) return; fqBusy = true; render();
    try {
      await flush(); const r = await call('famAnswer', id, choice); S = r.st; D = derive(S);
      fqBusy = false; draft.fqRes = r.res; draft.fq = r.res.story ? 'story' : 'done'; render();
    } catch (e) { fqBusy = false; render(); toast(e.message || String(e)); }
  };
  window.famStoryStart = async function () {
    if (fqBusy) return; fqBusy = true; render();
    try {
      const bank = await fqBank(), st = await fqStories(); if (!bank || !st) throw new Error('故事還在路上，等一下再試。');
      fqStoryCache = st;
      const n = fsRows().reduce((m, r) => Math.max(m, Number(r.n) || 0), 0) + 1, dir = FQ_DIRS[(n - 1) % 6][0], list = bank.filter(x => x.dir === dir && x.lv === 'easy');
      if (!list.length) throw new Error('故事還在路上，等一下再試。');
      await flush(); S = await call('famStory', list); D = derive(S);
      fqBusy = false; delete draft.fqRes; delete draft.fqOrder; render(); window.scrollTo(0, 0);
    } catch (e) { fqBusy = false; render(); toast(e.message || String(e)); }
  };
  window.famQuestAgree = async function () {   // 和智慧島同一個 agreeAi，只有 toast 不同（文案 196）
    if (fqBusy) return; fqBusy = true; render();
    try { await flush(); S = await call('agreeAi'); D = derive(S); fqBusy = false; toast('好，記下了。智慧島和挑戰、故事都會用 AI。'); render(); }
    catch (e) { fqBusy = false; render(); toast('沒有存到：' + (e.message || e)); }
  };
  window.famQuestAiSet = async function (on) {
    if (fqBusy) return; fqBusy = true; render();
    try { await flush(); S = await call('famQuestAi', on); D = derive(S); fqBusy = false; render(); }
    catch (e) { fqBusy = false; render(); toast('沒有存到：' + (e.message || e)); }
  };
  const viewMore0fq = window.viewMore;
  window.viewMore = () => (draft.fq && b2On()) ? viewFamQuest() : viewMore0fq();
  // FAM_COINBOOK_FQ_v1（文案 412）：島幣帳本「進來」多一列「📖 挑戰和故事」。fq: 答完的（日期＝答題那天）和月結 fqm:（日期＝該月 1 號）一起算，
  // 和 derive 那段、後端 Coins.gs 的 ledger_ 同一個算法；沒有金額就不出現列（她的島沒有 fq:，帳本逐字不變）
  if (typeof COIN_ROWS !== 'undefined' && !COIN_ROWS.some(r => r.k === 'fq')) COIN_ROWS.splice(3, 0, { k: 'fq', ic: '📖', name: '挑戰和故事', inn: 1 });
  if (typeof window.coinBook === 'function') window.coinBook = (cb0 => function () {
    const log = cb0.apply(this, arguments);
    if (!ownMode() || !(S && S.b2Ok)) return log;
    const save = S.save || {};
    Object.keys(save).forEach(k => {
      const r = save[k]; if (!r || !(r.coins > 0)) return;
      if (/^fq:/.test(k) && r.done && r.date) log.push({ k: 'fq', n: r.coins, date: String(r.date).slice(0, 10) });
      else if (/^fqm:\d{4}-\d{2}$/.test(k)) log.push({ k: 'fq', n: r.coins, date: k.slice(4) + '-01' });
    });
    return log;
  })(window.coinBook);
  if (typeof window.viewCoins === 'function') window.viewCoins = (vc0 => function () {
    const h = vc0.apply(this, arguments);
    return ownMode() ? h.replace('開島禮物和經驗值換的島幣沒有日期（經驗值兌換只記累計），算在「全部」。', '開島禮物和經驗值換來的島幣沒有日期，只算在「全部」裡。') : h;
  })(window.viewCoins);
  // 經驗值、島幣：答完的 fq:（當月）＋月結 fqm: 一起算，和後端 Coins.gs 的 ledger_ 同一個算法（經驗值只給升級、島幣直接給，不經過兌換）
  const derive0fq = window.derive;
  window.derive = function (st) {
    const d = derive0fq(st), save = (st && st.save) || {};
    if (!d || !(st && st.b2Ok)) return d;
    const rows = Object.keys(save).filter(k => (k.startsWith('fq:') && save[k] && save[k].done) || (k.startsWith('fqm:') && save[k])).map(k => save[k]);
    const xp = rows.reduce((a, r) => a + (r.xp || 0), 0), coins = rows.reduce((a, r) => a + (r.coins || 0), 0);
    if (!xp && !coins) return d;
    d.xp += xp; d.coins += coins; if (d.coinParts) d.coinParts.fqCoins = coins;
    d.level = Math.floor(Math.sqrt(d.xp / 60)) + 1; d.lvBase = 60 * Math.pow(d.level - 1, 2); d.lvNext = 60 * Math.pow(d.level, 2);
    if (Array.isArray(d.badges)) d.badges = d.badges.map(b => b.name === '島嶼 Lv.10' ? Object.assign({}, b, { ok: d.level >= 10 }) : b);
    return d;
  };
  // ---------- 我的航程 PORTS2_v1（爸爸 11/1 定：家族航海圖 v2 第一步；美術、文案、工程顧問 11/1 審過）：家人自己島的航海日誌週頁，接在「📅 照計畫做」後面 ----------
  // 存檔 ports = [{ kind, name, date, share }]（自己的列，整份覆寫；後端 FamPorts.gs 驗格式）。只看、只記，不加分。
  // share 這一步只是記號，12/10 第二步家族匯整才用；ports 不進互訪、乘船券的快照。
  if (OWN_FNS.indexOf('savePorts') < 0) OWN_FNS.push('savePorts');
  const PORT_KIND = { exam: ['🖊️', '考試'], trip: ['🧳', '出遊'], event: ['🎪', '活動'], other: ['🗂️', '其他'] };   // 美術 11/1 定：📝 是讀書計畫、📌 是公告，不能用；🔸 實機太小，11/2 改 🗂️
  const PORT_MAX = 12, PORT_NAME_MAX = 20, PORT_MAP_MAX = 6;   // 海圖一次最多 6 個港：最近走過的 1 個＋接下來 5 個（爸爸 11/1）
  const P_NEZ = '#5f5a55', P_HINOKI = '#c9a273', P_PLUM = '#7b2d5c', P_LINE = '#e9dcc4';
  let portUi = '', portForm = null;   // 表單狀態不放 draft：換週（logGo 會重設 draft）要保留填到一半的字；存檔、取消、離開航海日誌分頁才清（工程顧問 11/2）
  function myPorts() { const l = S.save && S.save.ports; return Array.isArray(l) ? l.filter(x => x && x.date && x.name).slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0) : []; }
  const portMd = d => { const q = String(d).split('-'); return Number(q[1]) + '/' + Number(q[2]); };
  const portShift = (d, n) => { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  // 海圖：和聚會所的家族航海圖（VOYAGE_v1）同一套畫法，讀 index.html 的 PORT_PIN、PORT_RING（沒有就只留清單）；PORT_BEND、PORT_WAVE 有才用；12/6 抽 portChart 時一起收斂
  function portMapHtml(all) {
    if (typeof PORT_PIN === 'undefined' || typeof PORT_RING === 'undefined' || !all.length) return '';
    const today = S.today, past = P => today >= P.date;
    const pastN = all.filter(past).length, start = Math.max(0, Math.min(pastN - 1, all.length - PORT_MAP_MAX));
    const ports = all.slice(start, start + PORT_MAP_MAX), n = ports.length, hid = all.length - n, tall = n > 4;   // 5 個港以上港名一上一下交錯排（美術 11/1）
    const X = i => n > 1 ? i * 100 / (n - 1) : 50, Y = 22, B = typeof PORT_BEND !== 'undefined' && Array.isArray(PORT_BEND) ? PORT_BEND : [];
    const at = x => `left:calc(18px + (100% - 36px) * ${x / 100})`;
    const seg = ports.slice(1).map((P, k) => { const b = B[k % (B.length || 1)] || [.5, 0, .5, 0], x1 = X(k), x2 = X(k + 1);
      const look = past(P) ? 'stroke="#2b4a6f" stroke-width="2"' : 'stroke="#8a8580" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"';
      return `<path fill="none" vector-effect="non-scaling-stroke" ${look} d="M${x1} ${Y} C${x1 + (x2 - x1) * b[0]} ${Y + b[1] * .5} ${x2 - (x2 - x1) * b[2]} ${Y + b[3] * .5} ${x2} ${Y}"/>`; }).join('');
    const w = ports.findIndex((P, i) => i && !past(P));
    const wave = w > 0 && typeof PORT_WAVE !== 'undefined' ? `<span style="position:absolute;top:36px;${at((X(w - 1) + X(w)) / 2)};transform:translateX(-50%);line-height:0">${PORT_WAVE}</span>` : '';
    const shortName = x => x.length > 4 ? x.slice(0, 4) + '…' : x;   // 海圖上最多 4 字，全名在清單
    const pin = sv => String(sv).replace('width="16" height="16"', 'width="13.6" height="13.6"');
    const pt = ports.map((P, i) => { const first = n > 1 && i === 0, last = n > 1 && i === n - 1, alt = tall && i % 2 === 1, px = first ? 7.2 : last ? 23.2 : 15.2;
      return `<span style="position:absolute;top:0;${at(X(i))};width:44px;margin-left:${first ? -14 : last ? -30 : -22}px;padding-top:${alt ? 78 : 46}px;display:flex;flex-direction:column;align-items:${first ? 'flex-start' : last ? 'flex-end' : 'center'}">`
        + (alt ? `<span style="position:absolute;top:34px;left:${px + 6.8}px;height:42px;border-left:1px dotted #cfe8f3"></span>` : '')   // 下排港名：從港口拉一條細點線到字（美術 11/1 選做）
        + `<span style="position:absolute;top:15.2px;left:${px}px;line-height:0">${pin(past(P) ? PORT_PIN : PORT_RING)}</span>`
        + `<b style="font-size:12px;line-height:1.3;white-space:nowrap">${esc(shortName(P.name))}</b><small style="font-size:12px;line-height:1.3;color:${P_NEZ};white-space:nowrap">${portMd(P.date)}</small></span>`; }).join('');
    return `<div aria-hidden="true" style="position:relative;height:${tall ? 116 : 84}px;margin-top:6px;border-radius:12px;overflow:hidden;border:1.5px solid ${P_HINOKI};background-color:#f7f1e5;background-image:linear-gradient(#e9dcc4 1px,transparent 1px),linear-gradient(90deg,#e9dcc4 1px,transparent 1px);background-size:100% 36px,36px 100%">`
      + `<svg viewBox="0 0 100 44" preserveAspectRatio="none" style="position:absolute;top:0;left:18px;width:calc(100% - 36px);height:44px;overflow:visible">${seg}</svg>${wave}${pt}</div>`
      + `<span style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${ports.map(P => esc(P.name) + ' ' + portMd(P.date) + (past(P) ? '，已到' : '')).join('；')}</span>`
      + (hid > 0 ? `<div class="muted" style="font-size:12px;margin-top:4px"><span style="white-space:nowrap;display:inline-block">海圖只畫最近的 ${PORT_MAP_MAX} 個港，</span><span style="white-space:nowrap;display:inline-block">其他 ${hid} 個在下面的清單裡。</span></div>` : '');
  }
  function portsCardHtml() {
    const all = myPorts(), ui = portUi, f = portForm || {};
    const lnk = (t, on, extra, id) => `<button class="ghost"${id ? ` id="${id}"` : ''} style="background:none;border:0;color:${P_NEZ};font-size:14px;min-height:44px;min-width:44px;padding:0 8px;${extra || ''}" onclick="${on}">${t}</button>`;
    const rows = all.map((P, i) => { const K = PORT_KIND[P.kind] || PORT_KIND.other, asking = ui === 'del:' + i;
      return `<div style="display:flex;align-items:center;gap:10px;padding:8px 2px;min-height:44px;border-bottom:${asking ? 0 : '1px solid ' + P_LINE};${asking ? 'background:#ece4f0' : ''}"><span style="font-size:20px;line-height:1">${K[0]}</span>`
        + `<span style="flex:1;display:flex;flex-direction:column"><b>${esc(P.name)}</b><small style="font-size:12px;color:${P_NEZ}">${portMd(P.date)}・${K[1]}${P.share ? '・給家族看' : ''}</small></span>`
        + (asking ? '' : lnk('刪除', `famPortAsk(${i})`)) + '</div>'
        + (asking ? `<div style="display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:14px;color:${P_NEZ};padding:0 2px 6px;border-bottom:1px solid ${P_LINE};background:#ece4f0">要刪除「${esc(P.name)}」嗎？${lnk('刪除', `famPortDel(${i})`, `color:${P_PLUM};font-weight:700`, 'famPortDelGo')}${lnk('先不要', 'famPortAsk(-1)')}</div>` : ''); }).join('');
    const empty = `<div style="opacity:.55">${typeof PORT_PIN !== 'undefined' ? `<div aria-hidden="true" style="position:relative;height:84px;margin-top:6px;border-radius:12px;overflow:hidden;border:1.5px solid ${P_HINOKI};background-color:#f7f1e5;background-image:linear-gradient(#e9dcc4 1px,transparent 1px),linear-gradient(90deg,#e9dcc4 1px,transparent 1px);background-size:100% 36px,36px 100%"><span style="position:absolute;top:0;left:18px;width:44px;margin-left:-14px;padding-top:46px;display:flex;flex-direction:column;align-items:flex-start"><span style="position:absolute;top:15.2px;left:7.2px;line-height:0">${String(PORT_PIN).replace('width="16" height="16"', 'width="13.6" height="13.6"')}</span><b style="font-size:12px;line-height:1.3">出發</b></span></div>` : ''}</div>`
      + `<div class="muted" style="font-size:12px;margin-top:6px">把考試、出遊的日子加進來，日子到了港口就會亮燈。</div>`;
    const note = `<div class="muted" style="font-size:12px;margin-top:6px">${['最多 12 筆，', '日期要在今天前後一年內。', '記下的航程，', '在 App 裡只有你自己看得到。'].map(x => `<span style="white-space:nowrap;display:inline-block">${x}</span>`).join('')}</div>`;
    const seg = Object.keys(PORT_KIND).map(k => { const on = (f.kind || 'exam') === k;
      return `<button type="button" style="flex:1;min-height:44px;padding:6px 2px;white-space:nowrap;line-height:1.2;border-radius:10px;border:1.5px solid ${on ? P_PLUM : P_HINOKI};background:${on ? P_PLUM : '#fffdf8'};color:${on ? '#fff' : '#2f2a26'};font-size:15px" onclick="famPortKind('${k}')"><span style="display:block;font-size:18px">${PORT_KIND[k][0]}</span>${PORT_KIND[k][1]}</button>`; }).join('');
    const inp = `font-size:15px;padding:8px;border-radius:10px;border:1px solid ${P_HINOKI};background:#fffdf8;width:100%;box-sizing:border-box`;
    const form = ui === 'add' ? `<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--c-kinari-95_3);display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;gap:6px">${seg}</div>
      <input id="famPortName" maxlength="${PORT_NAME_MAX}" placeholder="名稱（${PORT_NAME_MAX} 字內）" value="${esc(f.name || '')}" style="${inp}" oninput="famPortField('name',this.value)">
      <input id="famPortDate" type="date" value="${esc(f.date || S.today)}" min="${portShift(S.today, -366)}" max="${portShift(S.today, 366)}" style="${inp}" onchange="famPortField('date',this.value)">
      <label style="font-size:13px;color:${P_NEZ};display:flex;gap:8px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" ${f.share ? 'checked' : ''} style="width:20px;height:20px;margin:0;flex:none;accent-color:var(--plum)" onchange="famPortField('share',this.checked)"><span>給家族看<span style="white-space:nowrap;display:inline-block">（準備中）</span></span></label>
      <div class="row" style="gap:8px;margin-top:2px"><button id="famPortGo" style="font-size:15px;padding:8px 14px;border-radius:12px;border:0;background:${P_PLUM};color:#fff" onclick="famPortSave()">加進航程</button><button class="ghost" style="font-size:15px;padding:8px 14px;border-radius:12px;border:0;background:var(--c-plum-light-92_4);color:${P_PLUM}" onclick="famPortOpen(false)">取消</button></div></div>`
      : all.length >= PORT_MAX ? `<div class="muted" style="font-size:12px;margin-top:10px">已經有 ${PORT_MAX} 筆了，要先刪掉一筆才能再加。</div>`
      : `<div class="row" style="margin-top:10px"><button class="ghost" style="font-size:15px;padding:8px 14px;border-radius:12px;border:0;background:var(--c-plum-light-92_4);color:${P_PLUM}" onclick="famPortOpen(true)">＋ 新增航程</button></div>`;
    return `<div class="card" id="famPortsCard"><h3>⚓ 我的航程</h3>${all.length ? portMapHtml(all) + `<div style="margin-top:8px;border-top:1px solid ${P_LINE}">${rows}</div>` : empty}${note}${form}</div>`;
  }
  window.famPortField = function (k, v) { if (portForm) portForm[k] = v; };
  window.famPortOpen = function (on) { portUi = on ? 'add' : ''; portForm = on ? { kind: 'exam', name: '', date: S.today, share: false } : null; render(); if (on) { const el = document.getElementById('famPortsCard'); if (el) el.scrollIntoView({ block: 'nearest' }); } };
  window.famPortKind = function (k) { if (!portForm) return; portForm.kind = k; render(); };
  window.famPortAsk = function (i) { portUi = i >= 0 ? 'del:' + i : ''; render(); };
  async function famPortsWrite(list, done) {
    try { await flush(); S = await call('savePorts', list); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    portUi = ''; portForm = null; toast(done); render();
  }
  window.famPortSave = async function () {
    const f = portForm || {}, name = String((document.getElementById('famPortName') || {}).value || f.name || '').replace(/\s+/g, ' ').trim().slice(0, PORT_NAME_MAX);
    const date = String((document.getElementById('famPortDate') || {}).value || f.date || '');
    if (!name) return toast('先寫名稱');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('選一個日期');
    if (date < portShift(S.today, -366) || date > portShift(S.today, 366)) return toast('日期要在今天前後一年內');
    const all = myPorts();
    if (all.length >= PORT_MAX) return toast('最多 ' + PORT_MAX + ' 筆');
    if (all.some(P => P.date === date && P.name === name)) return toast('同一天已經有「' + name + '」了');
    const go = document.getElementById('famPortGo'); if (go) go.disabled = true;
    await famPortsWrite(all.concat([{ kind: PORT_KIND[f.kind] ? f.kind : 'exam', name: name, date: date, share: f.share === true }]), '⚓ 加進航程了');
    if (go) go.disabled = false;
  };
  window.famPortDel = async function (i) { const all = myPorts(); if (!all[i]) return; all.splice(i, 1); await famPortsWrite(all, '刪掉了'); };
  const goPorts0 = window.go;   // 離開航海日誌分頁就把表單收掉；換週（logGo）不經過 go，表單留著
  window.go = function (t, ...a) { if (t !== 'log') { portUi = ''; portForm = null; } return goPorts0(t, ...a); };
  const viewLogPorts0 = window.viewLog;
  OWN_CARDS.push('ports');   // 登記在載入時（apply() 取交集前）；card() 包起來，test_own_buttons 規定新卡片要有 data-card
  window.viewLog = function () {
    const h = viewLogPorts0();
    if (draft.logMode === 'month' || draft.logMode === 'port') return h;   // 月末繪卷、航路那兩頁不動
    const box = document.createElement('div'); box.innerHTML = h;
    const plan = [...box.querySelectorAll('.card')].find(c => { const t = c.querySelector('h3'); return t && t.textContent.trim() === '📅 照計畫做'; });
    if (!plan) return h;
    plan.insertAdjacentHTML('afterend', window.card('ports', portsCardHtml()));
    return box.innerHTML;
  };
  if (typeof S !== 'undefined' && S) D = derive(S);   // family.js 載入前畫面已經用快取算過一次 D，這裡用家人版重算
  OWN_CARDS.push('famask');   // ASK_FAM_v1：家人想跟你一起檢討
  shopMarks();   // FAM_SHOP_v1
  // ---------- 乘船券（FAM_TICKET_v1）：家人也能發券請朋友來逛，畫面照她的「邀請朋友來島上」 ----------
  // 快照只用 guestView 算（後端 seeGuest_ 給的那一份：島的樣子、勾了「也放進乘船券」的日めくり）；後端再過互訪白名單，等級和房子一律最低
  OWN_TABS.push('visits');
  ['guestView', 'createTicket', 'revokeTicket', 'refreshTicket', 'diaryGuest', 'saveWelcome'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  const TICKET_YES = ['島名、島的樣子和背景', '方向的名字和圖示、島民和島主夥伴的名字', '你的家的外觀、種的樹、衛星小島', '你勾了「也放進乘船券」的日めくり'];
  const TICKET_NO = ['等級和房子大小（一律顯示最小的）', '計畫、每天的紀錄、達成率', '喝水、智慧島寫給老師的句子、紙船上的心得', '小巷連結寫的那一句、單字卡和練習結果',
    '書架上的書、讀完書長出來的地標', '你上傳的島民圖片和照片', '沒勾「也放進乘船券」的日めくり'];   // 文案審查 59：島上每一種自己做的內容都要出現在其中一邊（快照只放 famVisitClean_ 白名單，這些都不在）
  function ticketList() { return Object.keys(S.save).filter(k => k.indexOf('ticket:') === 0 && S.save[k]).map(k => S.save[k]).sort((a, b) => (b.created || '').localeCompare(a.created || '')); }
  function ticketState(t) { return t.status === 'active' && t.expires < S.today ? 'expired' : t.status; }
  function ticketCard() {
    if (!S.ticketOk) return '';
    const n = ticketList().filter(t => ticketState(t) === 'active').length;
    return `<div class="card" id="famTicketCard"><div class="row" style="flex-wrap:nowrap"><div class="grow"><b>🎟️ 邀請朋友來島上</b>
      <div class="muted">發一張乘船券（連結）給朋友，朋友可以來逛你的島，只能看。${n ? '現在有 ' + n + ' 張有效的。' : ''}</div></div>
      <button class="ghost" onclick="draft={}; go('visits')">打開</button></div></div>`;
  }
  async function ticketSnap() {
    const g = await call('guestView'), keepS = S, keepD = D;
    try { S = Object.assign({}, S, { save: g || {} }); D = derive(S); return famSnapOf(); }
    finally { S = keepS; D = keepD; }
  }
  function ticketHtml(t) {
    const url = visitUrl(t.code);
    return `<div class="famTicket" style="border:2px solid var(--c-hinoki-61_4);border-radius:12px;padding:12px;margin-top:10px;background:#fffdf8">
      <div class="row"><b class="grow">${esc(t.note || '乘船券')}</b><span class="muted">到 ${short(t.expires)}・${t.views || 0} 人次</span></div>
      <div class="muted">快照 ${short((t.snapshot && t.snapshot.at) || t.created)}</div>
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><div class="qr" data-url="${esc(url)}" style="flex:0 0 auto"></div>
        <input readonly value="${esc(url)}" onclick="this.select()" style="font-size:12px"></div>
      <div class="row" style="margin-top:8px"><button style="padding:6px 12px" onclick="shareVisit('${t.code}')">📤 分享</button>
        <button class="ghost" style="padding:6px 12px" onclick="famTicketRefresh('${t.code}')">📸 重拍</button>
        <button class="ghost" style="padding:6px 12px" onclick="famTicketRevoke('${t.code}')">收回</button></div></div>`;
  }
  window.viewVisits = function () {
    if (!S.ticketOk) return `<div class="card"><div class="muted">這一項要 App 管理員打開才能用。</div></div><div class="row"><button class="ghost grow" onclick="go('more')">回到更多</button></div>`;
    const w = (S.save.wisdom && S.save.wisdom.welcome) || '', list = ticketList(), g = guide();
    const active = list.filter(t => ticketState(t) === 'active'), past = list.filter(t => ticketState(t) !== 'active');
    return `<div class="card"><h2>🎟️ 邀請朋友來島上</h2><div class="muted">朋友會拿到一張乘船券（連結），可以逛你的 3D 小島。他們不能改任何東西。</div></div>
    <div class="card"><h3>✍️ 歡迎詞</h3><div class="muted">每位朋友到碼頭時，${esc(g.name)}會先念這段話。</div>
      <div class="row" style="align-items:flex-start;margin-top:8px;flex-wrap:nowrap"><span class="avatar">${g.pic}</span>
        <textarea id="welcome" maxlength="120" placeholder="例如：歡迎來我的島！這裡的房子都是我一週一週蓋起來的，慢慢逛～">${esc(draft.welcome != null ? draft.welcome : w)}</textarea></div>
      <button style="margin-top:8px" onclick="saveWelcomeText()">${w ? '更新歡迎詞' : '存好歡迎詞'}</button></div>
    <div class="card"><h3>🎟️ 發一張乘船券</h3>
      <label>要給誰（只有你看得到，選填）</label><input id="vNote" maxlength="30" placeholder="例如：老同學、同事" value="${esc(draft.vNote || '')}" oninput="draft.vNote=this.value">
      <label>有效天數</label><div class="row">${VISIT_DAYS.map(d => `<button class="${(draft.vDays || 7) === d ? '' : 'ghost'}" style="padding:6px 12px" onclick="draft.vDays=${d};render()">${d} 天</button>`).join('')}</div>
      <div class="row" style="align-items:flex-start;margin-top:8px"><div class="grow" style="min-width:150px"><b style="color:var(--c-matcha-46_2)">✅ 朋友看得到</b>
        <ul style="margin:4px 0;padding-left:18px">${TICKET_YES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="grow" style="min-width:150px"><b style="color:var(--plum)">🙈 看不到</b><ul style="margin:4px 0;padding-left:18px">${TICKET_NO.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <button style="width:100%;margin-top:10px" onclick="famNewTicket()" ${w ? '' : 'disabled'}>🎟️ 發一張乘船券</button>
      ${w ? '' : '<div class="muted" style="margin-top:6px">先在上面寫好歡迎詞，才能發券。</div>'}</div>
    ${active.length ? `<div class="card"><h3>🎟️ 有效的乘船券</h3>${active.map(ticketHtml).join('')}</div>` : ''}
    ${past.length ? `<div class="card"><details><summary class="muted">已收回或過期的乘船券（${past.length}）</summary>${past.map(t =>
      `<div class="item"><div class="name">${esc(t.note || '未命名')}<div class="muted">${ticketState(t) === 'revoked' ? '已收回' : '已過期'}・${t.views || 0} 人次</div></div></div>`).join('')}</details></div>` : ''}
    <div class="row"><button class="ghost grow" onclick="go('more')">回到更多</button></div>`;
  };
  window.famNewTicket = async function () {
    const note = ((document.getElementById('vNote') || {}).value || '').trim();
    let snap; try { snap = await ticketSnap(); } catch (e) { return toast(e.message || String(e)); }
    if (await visitCall('createTicket', { days: draft.vDays || 7, note, snapshot: snap })) { draft.vNote = ''; toast('乘船券發好了，分享連結給朋友吧'); }
  };
  window.famTicketRefresh = async function (code) {
    let snap; try { snap = await ticketSnap(); } catch (e) { return toast(e.message || String(e)); }
    if (await visitCall('refreshTicket', code, snap)) toast('用現在的小島重拍好了');
  };
  window.famTicketRevoke = async function (code) {
    if (!confirm('收回這張乘船券？連結會立刻失效。')) return;
    if (await visitCall('revokeTicket', code)) toast('收回了');
  };
  function famGuestBox(b) {   // 日めくり：分享按鈕那一列下面加「也放進乘船券」
    const m = /shareDiaryPage\('(\d{4}-\d{2}-\d{2})'\)/.exec(b.getAttribute('onclick') || b.getAttribute('onchange') || ''), row = b.tagName === 'INPUT' ? (b.closest('label') || b) : b.parentNode;   // 分享重整起是勾選框：接在那個勾選框下面
    if (!S.ticketOk || !m || !row || row.parentNode.querySelector('.famGuest')) return;
    const on = !!(S.save['diary:' + m[1]] || {}).guest;
    row.insertAdjacentHTML('afterend', `<label class="row famGuest" style="gap:6px;align-items:center;font-size:13px;margin-top:4px;flex-wrap:nowrap">
      <input type="checkbox" class="check" style="flex:0 0 auto" ${on ? 'checked' : ''} onchange="famDiaryGuest('${m[1]}', this.checked)"> 🎟️ 也放進乘船券（拿到乘船券的朋友看得到這一頁）</label>`);
  }
  window.famDiaryGuest = async function (date, on) {
    try { await flush(); S = await call('diaryGuest', date, on); D = derive(S); } catch (e) { toast('沒有存到：' + (e.message || e)); return render(); }
    toast(on ? '這一頁會放進乘船券' : '乘船券不放這一頁了'); render();
  };
  // ---------- P3A1_JW 語言模組 P3a-1：街區選單＋日文單字巷（N1 單字書卡冊） ----------
  const JW_PER = 10, JW_PAGE = 50, JW_MAX = 1852, JW_FLUSH = 20, JW_WAIT = 3000;
  let p3a1Ready = false;
  /* N3_BOOK_v1 */ const jwCache3 = {}; let jwLv = 'N1', jw3Max = 0, jw3Range = { k: 'all' };   // N3_BOOK_v1：N1／N3 兩本書各自的快取；N3 的編號上限由後端回傳（還沒收的批不算）
  try { const ca = window.MOD_TABLE.modules.core.api; ['n3Cards', 'n3Mark'].forEach(n => { if (ca.indexOf(n) < 0) ca.push(n); }); } catch (e) { /* 模組表不在就略過：N3 叫不到，N1 照舊 */ }   // 模組表（mods.js）的 core 列加兩個新函式，不用改 mods.js
  const jwMaxOf = () => jwLv === 'N3' ? jw3Max : JW_MAX, jwKey = () => jwLv === 'N3' ? 'lcards:ja3' : 'lcards:ja', jwC = () => jwLv === 'N3' ? jwCache3 : jwCache;
  const jwCache = {};   // 書裡編號 → { no, forms: [...] }（只在這次開 App 的記憶體，不存手機）
  let jwPending = {}, jwTimer = null, jwLoaded = false, jwErr = '';
  function p3a1Open() {
    if (p3a1Ready || !langCanOn()) return; p3a1Ready = true;
    ['n1Cards', 'n3Cards', 'n3Mark', /* N3_BOOK_v1 */ 'langGet', 'langSet', 'langMark', 'langStreet', 'enCards', 'rdGet', 'rdSite', 'rdLog', 'rdClass', 'gramGet', 'gramCards', 'gramMark', 'newsGet', 'newsAnswer']   /* P3B1_NW */    /* P3A2_EW */ /* JA_GRAM_GM */ .forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  }
  // 這條街區練哪一種語言：本人選的（lsl）優先；名字寫了日文／英文就照名字；都看不出來回 ''
  function famLangOfDir(d) {
    const m = (S.save && S.save.lsl) || {}, v = m[String(d.slot)];
    if (v === 'ja' || v === 'en') return v;
    const n = String(d.name || '');
    if (/日文|日語|日本/.test(n)) return 'ja';
    if (/英文|英語/.test(n)) return 'en';
    return '';
  }
  window.famLangPick = async function (slot, lang) {
    try { const r = await call('langStreet', slot, lang); S.save.lsl = r.lsl; } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    render();
  };
  // 巷子格：日文街區才有；回 null 表示這條街區不用巷子格（走原本的「去練單字」）
  function famLangLanes(d) {
    if (!langCanOn() || typeof ownMode !== 'function' || !ownMode()) return null;
    const lang = famLangOfDir(d);
    if (!lang) return `<div style="margin-top:8px"><div class="muted" style="font-size:13px">這個街區要練哪一種語言？</div>
      <div class="row" style="gap:8px;margin-top:6px"><button class="ghost grow" onclick="famLangPick(${d.slot},'ja')">日文</button><button class="ghost grow" onclick="famLangPick(${d.slot},'en')">英文</button></div></div>`;
    const off = n => `<div class="jwlane off" aria-disabled="true"><div>${n[0]}</div><div>${n[1]}</div><div class="muted" style="font-size:11px">準備中</div></div>`;
    return `<style>.jwlanes{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.jwlane{border:2px solid var(--plum-light,#f2c6cf);border-radius:12px;padding:10px 6px;text-align:center;background:#fff;min-height:44px}
      .jwlane.off{background:var(--c-kinari-95_13);color:var(--c-nezumi-39);border:1px dashed var(--c-gray-light-85);cursor:default}</style>
      <div class="jwlanes"><button class="jwlane" style="cursor:pointer;font:inherit;color:inherit" onclick="${lang === 'en' ? 'ewGo()' : 'jwGo()'}"><div>🔤</div><div>單字巷</div></button><button class="jwlane" style="cursor:pointer;font:inherit;color:inherit" onclick="rdGo('${lang}')"><div>📃</div><div>閱讀巷</div></button>${lang === 'ja' ? `<button class="jwlane" style="cursor:pointer;font:inherit;color:inherit" onclick="gmGo()"><div>🧱</div><div>文法巷</div></button>` : off(['🧱', '文法巷'])}${off(['🎧', '聽力巷'])}</div>`;
  }
  const jwMarks = () => Object.assign({}, (S.save && S.save[jwKey()]) || {}, jwPending);
  function jwRange() { if (jwLv === 'N3') return jw3Range; const r = (S.save && S.save['lrange:ja']) || { k: 'all' }; return r && r.k ? r : { k: 'all' }; }
  function jwDeck() {
    const r = jwRange(), m = jwMarks(), out = [];
    if (r.k === 'seg') { for (let n = Math.max(1, r.a || 1); n <= Math.min(jwMaxOf(), r.b || 50); n++) out.push(n); return out; }
    for (let n = 1; n <= jwMaxOf(); n++) { const v = m[String(n)]; if (r.k === 'again' ? v === 'a' : r.k === 'unseen' ? !v : true) out.push(n); }
    return out;
  }
  window.jwGo = async function () {
    go('words'); draft = { jw: { p: 0, ready: false } }; try { jwLv = localStorage.getItem('jwLv') === 'N3' ? 'N3' : 'N1'; } catch (e) { jwLv = 'N1'; } render(); window.scrollTo(0, 0);
    try {
      const g = await call('langGet', 'ja'); S.save['lcards:ja'] = g.cards; S.save['lrange:ja'] = g.range; S.save['llv:ja'] = { v: g.lv }; if (g.lsl) S.save.lsl = g.lsl;
      jwErr = '';
    } catch (e) { jwErr = '拿不到你的紀錄：' + (e.message || e); }
    if (jwLv === 'N3') await jwN3Init();
    jwLoaded = true; await jwLoad();
  };
  async function jwN3Init() {   // N3_BOOK_v1：拿 N3 的標記和目前有內容的最大編號
    try { const r = await call('n3Cards', 1, 1); S.save['lcards:ja3'] = r.marks || {}; jw3Max = r.max || 0; jwErr = ''; }
    catch (e) { jw3Max = 0; jwErr = 'N3 單字書載入失敗：' + (e.message || e); }
  }
  window.jwSetLv = async function (lv) {
    if (lv === jwLv || !draft || !draft.jw) return;
    await jwFlush(); if (Object.keys(jwPending).length) return toast('上一本的標記正在存，等一下再切換。');
    jwLv = lv === 'N3' ? 'N3' : 'N1'; try { localStorage.setItem('jwLv', jwLv); } catch (e) {}
    draft.jw = { p: 0, ready: false }; jwErr = ''; render(); window.scrollTo(0, 0);
    if (jwLv === 'N3') await jwN3Init();
    await jwLoad();
  };
  async function jwLoad() {
    if (!draft || !draft.jw) return;
    const deck = jwDeck(), p = draft.jw.p || 0, nos = deck.slice(p * JW_PER, p * JW_PER + JW_PER), need = {};
    nos.forEach(n => { if (!jwC()[n]) need[Math.floor((n - 1) / JW_PAGE) * JW_PAGE + 1] = 1; });
    try {
      const lv0 = jwLv;
      for (const st of Object.keys(need)) { const r = lv0 === 'N3' ? await call('n3Cards', Number(st), JW_PAGE) : await call('n1Cards', 'ja', Number(st), JW_PAGE); (r.cards || []).forEach(c => { (lv0 === 'N3' ? jwCache3 : jwCache)[c.no] = c; }); if (lv0 === 'N3' && r.max) jw3Max = r.max; }
      jwErr = '';
    } catch (e) { jwErr = '卡片載入失敗：' + (e.message || e); }
    if (draft && draft.jw) { draft.jw.ready = true; render(); }
  }
  window.jwPage = function (d) { const total = Math.max(1, Math.ceil(jwDeck().length / JW_PER)); draft.jw.p = Math.min(total - 1, Math.max(0, (draft.jw.p || 0) + d)); draft.jw.ready = false; render(); window.scrollTo(0, 0); jwLoad(); };
  window.jwRangeSet = async function (k) {
    const o = { k: k };
    if (k === 'seg') {
      const a = Number((document.getElementById('jwA') || {}).value), b = Number((document.getElementById('jwB') || {}).value);
      o.a = a >= 1 && a <= jwMaxOf() ? Math.floor(a) : 1; o.b = b >= o.a && b <= jwMaxOf() ? Math.floor(b) : Math.min(jwMaxOf(), o.a + 49);
    }
    await jwFlush();
    if (jwLv === 'N3') jw3Range = o;   // N3：範圍只記在這次開啟的畫面，不存後端
    else try { S = await call('langSet', 'ja', { range: o }); D = derive(S); } catch (e) { return toast('沒有存到：' + (e.message || e)); }
    draft.jw.p = 0; draft.jw.ready = false; render(); jwLoad();
  };
  window.jwFlip = function (n) { const el = document.getElementById('jwc' + n); if (el) el.classList.toggle('fl'); };
  window.jwMark = function (n, v, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const m = jwMarks(), cur = m[String(n)], next = cur === v ? null : v;   // 再按一次同一顆就取消
    jwPending[String(n)] = next;
    if (next) (S.save[jwKey()] = S.save[jwKey()] || {})[String(n)] = next; else if (S.save[jwKey()]) delete S.save[jwKey()][String(n)];
    const el = document.getElementById('jwc' + n);
    if (el) { el.classList.toggle('mk', next === 'k'); el.classList.toggle('ma', next === 'a'); el.querySelectorAll('[data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === next); b.setAttribute('aria-pressed', String(b.dataset.v === next)); }); }
    const cn = document.getElementById('jwCnt'), mm = jwMarks(); if (cn) cn.textContent = '記得了 ' + Object.keys(mm).filter(k => mm[k] === 'k').length + ' 張・再看一次 ' + Object.keys(mm).filter(k => mm[k] === 'a').length + ' 張';
    if (Object.keys(jwPending).length >= JW_FLUSH) jwFlush(); else { clearTimeout(jwTimer); jwTimer = setTimeout(jwFlush, JW_WAIT); }
  };
  async function jwFlush() {
    clearTimeout(jwTimer); const batch = jwPending; if (!Object.keys(batch).length) return; jwPending = {};
    try { if (jwLv === 'N3') await call('n3Mark', batch); else await call('langMark', 'ja', batch); } catch (e) { Object.keys(batch).forEach(k => { if (!(k in jwPending)) jwPending[k] = batch[k]; }); toast('這幾張的標記沒有存到，稍後會再試：' + (e.message || e)); clearTimeout(jwTimer); jwTimer = setTimeout(jwFlush, 15000); }
  }
  window.jwBack = async function () { await jwFlush(); draft = {}; go('home'); window.scrollTo(0, 0); };
  window.jwToWords = async function () { await jwFlush(); draft = {}; render(); window.scrollTo(0, 0); };
  function jwCardHtml(c, m) {
    const f = c.forms || [], v = m[String(c.no)], first = f[0] || {};
    const hi = (ex, x) => { const t = [x.w, x.base].find(y => y && ex.indexOf(y) >= 0); return t ? esc(ex).replace(esc(t), '<u>' + esc(t) + '</u>') : esc(ex); };
    return `<div class="jwc${v === 'k' ? ' mk' : ''}${v === 'a' ? ' ma' : ''}" id="jwc${c.no}" onclick="jwFlip(${c.no})" role="button" tabindex="0" aria-label="翻面">
      <div class="fr"><div class="muted" style="font-size:12px">${esc(first.lv || jwLv)}・No.${c.no}${first.page ? '・第 ' + first.page + ' 頁' : ''}</div>
        ${f.map(x => `<div class="row" style="flex-wrap:nowrap;gap:6px"><div class="grow" lang="ja"><span style="font-size:22px">${esc(x.w)}</span> <span class="muted">${esc(x.r)}</span></div><span onclick="event.stopPropagation()">${sayBtn(x.r || x.w, 'ja-n1')}</span></div>`).join('')}
        <div class="muted" style="font-size:12px;margin-top:4px">點一下看字義和例句</div></div>
      <div class="bk">${f.map(x => `<div style="margin-top:6px"><b lang="ja">${esc(x.w)}</b>　${esc(x.mean)}
        <div lang="ja" style="margin-top:2px">${hi(String(x.ex || ''), x)} <span onclick="event.stopPropagation()">${sayBtn(x.ex || '', 'ja-n1')}</span></div><div class="muted">${esc(x.exZh)}</div></div>`).join('')}</div>
      <div class="row" style="gap:8px;margin-top:8px" onclick="event.stopPropagation()"><button data-v="a" class="jwb${v === 'a' ? ' on' : ''} grow" aria-pressed="${v === 'a'}" onclick="jwMark(${c.no},'a',event)"><span class="ck">✓ </span><span class="ic">🔁 </span>再看一次</button><button data-v="k" class="jwb${v === 'k' ? ' on' : ''} grow" aria-pressed="${v === 'k'}" onclick="jwMark(${c.no},'k',event)"><span class="ck">✓ </span>記得了</button></div></div>`;
  }
  window.jwView = function () {
    const r = jwRange(), m = jwMarks(), deck = jwDeck(), p = draft.jw.p || 0, total = Math.max(1, Math.ceil(deck.length / JW_PER)), nos = deck.slice(p * JW_PER, p * JW_PER + JW_PER);
    const known = Object.keys(m).filter(k => m[k] === 'k').length, again = Object.keys(m).filter(k => m[k] === 'a').length;
    const rb = (k, t) => `<button class="jwb${r.k === k ? ' on' : ''}" style="padding:6px 12px;min-height:44px" aria-pressed="${r.k === k}" onclick="jwRangeSet('${k}')"><span class="ck">✓ </span>${t}</button>`;
    const body = !draft.jw.ready ? '<div class="loading">卡片載入中…</div>'
      : !nos.length ? `<div class="muted" style="padding:10px 0">${r.k === 'again' ? '沒有標「再看一次」的字。' : r.k === 'unseen' ? '每一張都標過了。' : '這個範圍沒有字。'}</div>`
      : nos.map(n => jwC()[n] ? jwCardHtml(jwC()[n], m) : '').join('');
    return `<style>.jwc{border:2px solid var(--plum-light,#f2c6cf);border-radius:14px;padding:12px;margin:10px 0;background:#fff;cursor:pointer}
      .jwc .bk{display:none}.jwc.fl .fr{display:none}.jwc.fl .bk{display:block}
      .jwc.mk{border-color:#2f5a3a;background:#e5efe0}.jwc.ma{border-style:dashed;background:#f7f1e5}
      .jwb{background:#fff;color:inherit;border:1px solid #d8d4ce;border-radius:12px;padding:8px 10px;min-height:44px;font:inherit;cursor:pointer}
      .jwb.on{background:var(--plum-light,#ece4f0);border:2px solid var(--plum,#5b3a6b)}
      .jwb .ck{display:none}.jwb.on .ck{display:inline}.jwb.on .ic{display:none}
      .jwoff{background:#f7f1e5;color:#5f5a55;border:1px dashed #d8d4ce;border-radius:12px;padding:8px 14px;min-height:44px;font:inherit}</style>
      <div class="card"><h2>🔤 日文單字巷</h2><div class="row" style="gap:6px;margin-bottom:6px">${['N1', 'N3'].map(l => `<button class="jwb${jwLv === l ? ' on' : ''}" style="padding:6px 14px;min-height:44px" aria-pressed="${jwLv === l}" onclick="jwSetLv('${l}')"><span class="ck">✓ </span>${l}</button>`).join('')}</div>
        <div class="muted">${jwLv === 'N3' ? `N3 單字書，全書 1393 個編號，目前先放了前 ${jw3Max} 個，其餘會陸續加入。` : `N1 單字書，一共 ${JW_MAX} 個編號。`}點卡片翻面，記得就按「記得了」，想再看就按「再看一次」。</div>
        <div class="muted" style="margin-top:4px" id="jwCnt">記得了 ${known} 張・再看一次 ${again} 張</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${rb('all', '全部')}${rb('seg', '挑一段編號')}${rb('again', '再看一次的字')}${rb('unseen', '新的字')}</div>
        ${r.k === 'seg' ? `<div class="row" style="gap:6px;margin-top:6px;align-items:center">No.<input id="jwA" type="number" min="1" max="${jwMaxOf()}" value="${r.a || 1}" style="width:80px"> ～ <input id="jwB" type="number" min="1" max="${jwMaxOf()}" value="${r.b || 50}" style="width:80px"><button class="ghost" onclick="jwRangeSet('seg')">套用</button></div>` : ''}
        ${jwErr ? `<div class="muted" style="color:var(--c-plum-39);margin-top:6px">${esc(jwErr)}</div>` : ''}</div>
      ${body}
      <div class="row" style="gap:8px">${p <= 0 ? '<button class="jwoff" disabled aria-disabled="true">上一頁</button>' : '<button class="ghost" onclick="jwPage(-1)">上一頁</button>'}<span class="muted grow" style="text-align:center;align-self:center">${deck.length ? (p + 1) + '／' + total : '0'}</span>${p >= total - 1 ? '<button class="jwoff" disabled aria-disabled="true">下一頁</button>' : '<button class="ghost" onclick="jwPage(1)">下一頁</button>'}</div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" onclick="jwToWords()">🔤 我的單字卡（拍照出題）</button></div>
      <div class="row"><button class="ghost grow" onclick="jwBack()">回到小島 🏝️</button></div>`;
  };
  const viewWordsJw0 = window.viewWords;
  window.viewWords = function () { return langCanOn() && draft && draft.jw ? jwView() : viewWordsJw0.apply(this, arguments); };
  // ---------- P3A2_EW 語言模組 P3a-2：英文單字巷＋閱讀巷＋記一堂課 ----------
  const EW_PER = 10, EW_PAGE = 50, EW_MAX = 6012, EW_FLUSH = 20, EW_WAIT = 3000;
  const ewCache = {};   // 編號 → 卡（只在這次開 App 的記憶體）
  let ewPending = {}, ewTimer = null, ewErr = '';
  const P3A2_CSS = `<style>.jwc{border:2px solid var(--plum-light,#f2c6cf);border-radius:14px;padding:12px;margin:10px 0;background:#fff;cursor:pointer}
      .jwc .bk{display:none}.jwc.fl .fr{display:none}.jwc.fl .bk{display:block}
      .jwc.mk{border-color:#2f5a3a;background:#e5efe0}.jwc.ma{border-style:dashed;background:#f7f1e5}
      .jwb{background:#fff;color:inherit;border:1px solid #d8d4ce;border-radius:12px;padding:8px 10px;min-height:44px;font:inherit;cursor:pointer}
      .jwb.on{background:var(--plum-light,#ece4f0);border:2px solid var(--plum,#5b3a6b)}
      .jwb .ck{display:none}.jwb.on .ck{display:inline}.jwb.on .ic{display:none}
      .jwoff{background:#f7f1e5;color:#5f5a55;border:1px dashed #d8d4ce;border-radius:12px;padding:8px 14px;min-height:44px;font:inherit}
      .rdsite{display:block;width:100%;box-sizing:border-box;text-align:left;text-decoration:none;color:inherit;background:#fff;border:1px solid #d8d4ce;border-radius:12px;padding:10px 12px;min-height:44px;margin-top:8px;font:inherit}
      .rdin{width:100%;box-sizing:border-box;min-height:44px;margin-top:6px}.gmar{display:inline-block;width:1em;transition:transform .15s}details[open]>summary .gmar{transform:rotate(90deg)}</style>`;
  const ewMarks = () => Object.assign({}, (S.save && S.save['lcards:en']) || {}, ewPending);
  function ewRange() { const r = (S.save && S.save['lrange:en']) || { k: 'all' }; return r && r.k ? r : { k: 'all' }; }
  function ewDeck() {
    const r = ewRange(), m = ewMarks(), out = [];
    if (r.k === 'seg') { for (let n = Math.max(1, r.a || 1); n <= Math.min(EW_MAX, r.b || 50); n++) out.push(n); return out; }
    for (let n = 1; n <= EW_MAX; n++) { const v = m[String(n)]; if (r.k === 'again' ? v === 'a' : r.k === 'unseen' ? !v : true) out.push(n); }
    return out;
  }
  window.ewGo = async function () {
    go('words'); draft = { ew: { p: 0, ready: false } }; render(); window.scrollTo(0, 0);
    try {
      const g = await call('langGet', 'en'); S.save['lcards:en'] = g.cards; S.save['lrange:en'] = g.range; S.save['llv:en'] = { v: g.lv }; if (g.lsl) S.save.lsl = g.lsl;
      ewErr = '';
    } catch (e) { ewErr = '拿不到你的紀錄：' + (e.message || e); }
    await ewLoad();
  };
  async function ewLoad() {
    if (!draft || !draft.ew) return;
    const deck = ewDeck(), p = draft.ew.p || 0, nos = deck.slice(p * EW_PER, p * EW_PER + EW_PER), need = {};
    nos.forEach(n => { if (!ewCache[n]) need[Math.floor((n - 1) / EW_PAGE) * EW_PAGE + 1] = 1; });
    try {
      for (const st of Object.keys(need)) { const r = await call('enCards', Number(st), EW_PAGE); (r.cards || []).forEach(c => { ewCache[c.no] = c; }); }
      ewErr = '';
    } catch (e) { ewErr = '卡片載入失敗：' + (e.message || e); }
    if (draft && draft.ew) { draft.ew.ready = true; render(); }
  }
  window.ewPage = function (d) { const total = Math.max(1, Math.ceil(ewDeck().length / EW_PER)); draft.ew.p = Math.min(total - 1, Math.max(0, (draft.ew.p || 0) + d)); draft.ew.ready = false; render(); window.scrollTo(0, 0); ewLoad(); };
  window.ewRangeSet = async function (k) {
    const o = { k: k };
    if (k === 'seg') {
      const a = Number((document.getElementById('ewA') || {}).value), b = Number((document.getElementById('ewB') || {}).value);
      o.a = a >= 1 && a <= EW_MAX ? Math.floor(a) : 1; o.b = b >= o.a && b <= EW_MAX ? Math.floor(b) : Math.min(EW_MAX, o.a + 49);
    }
    await ewFlush();
    try { S = await call('langSet', 'en', { range: o }); D = derive(S); const g = await call('langGet', 'en'); S.save['lcards:en'] = g.cards; } catch (e) { return toast('沒有存到：' + (e.message || e)); }   // langSet 回整份狀態，英文標記分六格存，要再合成一次
    draft.ew.p = 0; draft.ew.ready = false; render(); ewLoad();
  };
  window.ewFlip = function (n) { const el = document.getElementById('ewc' + n); if (el) el.classList.toggle('fl'); };
  window.ewMark = function (n, v, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const m = ewMarks(), cur = m[String(n)], next = cur === v ? null : v;   // 再按一次同一顆就取消
    ewPending[String(n)] = next;
    if (next) (S.save['lcards:en'] = S.save['lcards:en'] || {})[String(n)] = next; else if (S.save['lcards:en']) delete S.save['lcards:en'][String(n)];
    const el = document.getElementById('ewc' + n);
    if (el) { el.classList.toggle('mk', next === 'k'); el.classList.toggle('ma', next === 'a'); el.querySelectorAll('[data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === next); b.setAttribute('aria-pressed', String(b.dataset.v === next)); }); }
    const cn = document.getElementById('ewCnt'), mm = ewMarks(); if (cn) cn.textContent = '記得了 ' + Object.keys(mm).filter(k => mm[k] === 'k').length + ' 張・再看一次 ' + Object.keys(mm).filter(k => mm[k] === 'a').length + ' 張';
    if (Object.keys(ewPending).length >= EW_FLUSH) ewFlush(); else { clearTimeout(ewTimer); ewTimer = setTimeout(ewFlush, EW_WAIT); }
  };
  async function ewFlush() {
    clearTimeout(ewTimer); const batch = ewPending; if (!Object.keys(batch).length) return; ewPending = {};
    try { await call('langMark', 'en', batch); } catch (e) { Object.keys(batch).forEach(k => { if (!(k in ewPending)) ewPending[k] = batch[k]; }); toast('這幾張的標記沒有存到，稍後會再試：' + (e.message || e)); clearTimeout(ewTimer); ewTimer = setTimeout(ewFlush, 15000); }
  }
  window.ewBack = async function () { await ewFlush(); draft = {}; go('home'); window.scrollTo(0, 0); };
  window.ewToWords = async function () { await ewFlush(); draft = {}; render(); window.scrollTo(0, 0); };
  function ewCardHtml(c, m) {
    const v = m[String(c.no)], lvN = String(c.lv || '').replace(/^L/, '');
    const hi = ex => { const w = String(c.w || '').split('/')[0].replace(/\(.*?\)/g, ''); const re = w ? new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*', 'i') : null; const m2 = re && re.exec(ex); return m2 ? esc(ex.slice(0, m2.index)) + '<u>' + esc(m2[0]) + '</u>' + esc(ex.slice(m2.index + m2[0].length)) : esc(ex); };
    return `<div class="jwc${v === 'k' ? ' mk' : ''}${v === 'a' ? ' ma' : ''}" id="ewc${c.no}" onclick="ewFlip(${c.no})" role="button" tabindex="0" aria-label="翻面">
      <div class="fr"><div class="muted" style="font-size:12px">第 ${esc(lvN)} 級・No.${c.no}</div>
        <div class="row" style="flex-wrap:nowrap;gap:6px"><div class="grow" lang="en"><span style="font-size:22px">${esc(c.w)}</span> <span class="muted">${esc(c.pos)}</span></div><span onclick="event.stopPropagation()">${sayBtn(String(c.w).split('/')[0], 'en-gsat')}</span></div>
        <div class="muted" style="font-size:12px;margin-top:4px">點一下看字義和例句</div></div>
      <div class="bk"><div><b lang="en">${esc(c.w)}</b> <span class="muted">${esc(c.pos)}</span>　${esc(c.mean)}</div>
        <div lang="en" style="margin-top:6px">${hi(String(c.ex || ''))} <span onclick="event.stopPropagation()">${sayBtn(c.ex || '', 'en-gsat')}</span></div><div class="muted">${esc(c.exZh)}</div>
        <div class="muted" style="font-size:11px;margin-top:6px">出處：大學入學考試中心高中英文參考詞彙表</div></div>
      <div class="row" style="gap:8px;margin-top:8px" onclick="event.stopPropagation()"><button data-v="a" class="jwb${v === 'a' ? ' on' : ''} grow" aria-pressed="${v === 'a'}" onclick="ewMark(${c.no},'a',event)"><span class="ck">✓ </span><span class="ic">🔁 </span>再看一次</button><button data-v="k" class="jwb${v === 'k' ? ' on' : ''} grow" aria-pressed="${v === 'k'}" onclick="ewMark(${c.no},'k',event)"><span class="ck">✓ </span>記得了</button></div></div>`;
  }
  window.ewView = function () {
    const r = ewRange(), m = ewMarks(), deck = ewDeck(), p = draft.ew.p || 0, total = Math.max(1, Math.ceil(deck.length / EW_PER)), nos = deck.slice(p * EW_PER, p * EW_PER + EW_PER);
    const known = Object.keys(m).filter(k => m[k] === 'k').length, again = Object.keys(m).filter(k => m[k] === 'a').length;
    const rb = (k, t) => `<button class="jwb${r.k === k ? ' on' : ''}" style="padding:6px 12px;min-height:44px" aria-pressed="${r.k === k}" onclick="ewRangeSet('${k}')"><span class="ck">✓ </span>${t}</button>`;
    const body = !draft.ew.ready ? '<div class="loading">卡片載入中…</div>'
      : !nos.length ? `<div class="muted" style="padding:10px 0">${r.k === 'again' ? '沒有標「再看一次」的字。' : r.k === 'unseen' ? '每一張都標過了。' : '這個範圍沒有字。'}</div>`
      : nos.map(n => ewCache[n] ? ewCardHtml(ewCache[n], m) : '').join('');
    return P3A2_CSS + `<div class="card"><h2>🔤 英文單字巷</h2><div class="muted">大學入學考試中心高中英文參考詞彙表，一共 ${EW_MAX.toLocaleString('en-US')} 個字，分成第 1 級到第 6 級。點卡片翻面，記得就按「記得了」，想再看就按「再看一次」。</div>
        <div class="muted" style="margin-top:4px" id="ewCnt">記得了 ${known} 張・再看一次 ${again} 張</div>
        <div class="muted" style="margin-top:4px;font-size:13px">你按了「記得了」或「再看一次」的字，在 App 裡只有你自己看得到。</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${rb('all', '全部')}${rb('seg', '挑一段編號')}${rb('again', '再看一次的字')}${rb('unseen', '新的字')}</div>
        ${r.k === 'seg' ? `<div class="row" style="gap:6px;margin-top:6px;align-items:center">No.<input id="ewA" type="number" min="1" max="${EW_MAX}" value="${r.a || 1}" style="width:80px"> ～ <input id="ewB" type="number" min="1" max="${EW_MAX}" value="${r.b || 50}" style="width:80px"><button class="ghost" onclick="ewRangeSet('seg')">套用</button></div>` : ''}
        ${ewErr ? `<div class="muted" style="color:var(--c-plum-39);margin-top:6px">${esc(ewErr)}</div>` : ''}</div>
      ${body}
      <div class="row" style="gap:8px">${p <= 0 ? '<button class="jwoff" disabled aria-disabled="true">上一頁</button>' : '<button class="ghost" onclick="ewPage(-1)">上一頁</button>'}<span class="muted grow" style="text-align:center;align-self:center">${deck.length ? (p + 1) + '／' + total : '0'}</span>${p >= total - 1 ? '<button class="jwoff" disabled aria-disabled="true">下一頁</button>' : '<button class="ghost" onclick="ewPage(1)">下一頁</button>'}</div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" onclick="ewToWords()">🔤 我的單字卡（拍照出題）</button></div>
      <div class="row"><button class="ghost grow" onclick="ewBack()">回到小島 🏝️</button></div>`;
  };
  // ---------- 閱讀巷、記一堂課 ----------
  const RD_SITES = {
    ja: [['NHK NEWS WEB EASY', 'https://www3.nhk.or.jp/news/easy/'], ['NHK NEWS WEB', 'https://www3.nhk.or.jp/news/']],
    en: [['VOA Learning English', 'https://learningenglish.voanews.com/'], ['BBC News', 'https://www.bbc.com/news']]
  };
  let rdTick = null, rdData = {}, rdErr = '';
  const rdLangName = l => l === 'en' ? '英文' : '日文';
  const rdT0 = l => { try { return Number(localStorage.getItem('rdT0:' + l)) || 0; } catch (e) { return 0; } };
  const rdSetT0 = (l, v) => { try { if (v) localStorage.setItem('rdT0:' + l, String(v)); else localStorage.removeItem('rdT0:' + l); } catch (e) { /* 存不到就只在這次開著時有效 */ } };
  const rdFmt = ms => { const s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
  window.rdGo = async function (lang) {
    go('words'); draft = { rd: { lang: lang, ready: false } }; render(); window.scrollTo(0, 0);
    try { rdData[lang] = await call('rdGet', lang); rdErr = ''; } catch (e) { rdErr = '拿不到你的紀錄：' + (e.message || e); }
    try { rdNews[lang] = await call('newsGet', lang); } catch (e) { rdNews[lang] = null; }   // P3B1_NW：沒開放或拿不到就不顯示
    if (draft && draft.rd) { draft.rd.ready = true; render(); rdStartTick(); }
  };
  function rdStartTick() {
    clearInterval(rdTick);
    if (!draft || !draft.rd) return;
    const l = draft.rd.lang;
    if (rdT0(l)) rdTick = setInterval(() => { const el = document.getElementById('rdEl'); if (el && rdT0(l)) el.textContent = rdFmt(Date.now() - rdT0(l)); else if (!el) clearInterval(rdTick); }, 1000);
  }
  window.rdTimer = function (on) {
    const l = draft.rd.lang;
    if (on) rdSetT0(l, Date.now());
    else { const t0 = rdT0(l); draft.rd.min = t0 ? Math.min(600, Math.max(1, Math.ceil((Date.now() - t0) / 60000))) : (draft.rd.min || ''); rdSetT0(l, 0); }
    render(); rdStartTick();
  };
  window.rdAddSite = async function () {
    const l = draft.rd.lang, n = (document.getElementById('rdSn') || {}).value || '', u = (document.getElementById('rdSu') || {}).value || '';
    try { const r = await call('rdSite', l, { add: { n: n, u: u } }); rdData[l].sites = r.sites; toast('加好了'); } catch (e) { return toast('沒有加成功：' + (e.message || e)); }
    render(); rdStartTick();
  };
  window.rdDelSite = async function (i) {
    const l = draft.rd.lang, s = (rdData[l].sites || [])[i]; if (!s) return;
    try { const r = await call('rdSite', l, { del: s.u }); rdData[l].sites = r.sites; } catch (e) { return toast('沒有刪成功：' + (e.message || e)); }
    render(); rdStartTick();
  };
  window.rdSave = async function () {
    const l = draft.rd.lang, t = Number((document.getElementById('rdMin') || {}).value), n = (document.getElementById('rdTitle') || {}).value || '', u = (document.getElementById('rdUrl') || {}).value || '';
    if (!(t >= 1 && t <= 600)) return toast('讀了幾分鐘？請填 1 到 600');
    try { const r = await call('rdLog', l, { t: t, n: n, u: u, k: ((document.getElementById('rdKind') || {}).value) || undefined }); rdData[l].log = (rdData[l].log || []).concat([r.rec]).slice(-30); rdData[l].nLog = r.n; } catch (e) { return toast('沒有記到：' + (e.message || e)); }
    draft.rd.min = ''; toast('記下了：讀了 ' + t + ' 分鐘'); render(); rdStartTick();
  };
  window.rdClass = async function () {
    const l = draft.rd.lang, c = (document.getElementById('rdCn') || {}).value || '', m = (document.getElementById('rdCm') || {}).value || '';
    try { const r = await call('rdClass', l, { c: c, m: m === '' ? undefined : Number(m) }); rdData[l].cls = (rdData[l].cls || []).concat([r.rec]).slice(-30); rdData[l].nCls = r.n; toast('記下了：上了一堂課' + (r.rec.c ? '（' + r.rec.c + '）' : '')); } catch (e) { return toast('沒有記到：' + (e.message || e)); }
    render(); rdStartTick();
  };
  window.rdBack = function () { clearInterval(rdTick); draft = {}; go('home'); window.scrollTo(0, 0); };
  window.rdToWords = function () { clearInterval(rdTick); draft = {}; render(); window.scrollTo(0, 0); };
  window.rdView = function () {
    const l = draft.rd.lang, d = rdData[l] || {}, sites = d.sites || [], t0 = rdT0(l), md = x => String(x || '').slice(5).replace('-', '/');
    const site = (n, u) => `<a class="rdsite" href="${esc(u)}" target="_blank" rel="noopener noreferrer">去 ${esc(n)} ↗<span class="muted" style="display:block;font-size:13px">會開新的分頁</span></a>`;
    const recent = (d.log || []).slice(-5).reverse().map(x => `<div class="muted" style="font-size:13px;padding:2px 0">${md(x.d)}・${x.t} 分鐘${x.n ? '・' + esc(x.n) : ''}</div>`).join('');
    const recentC = (d.cls || []).slice(-3).reverse().map(x => `<div class="muted" style="font-size:13px;padding:2px 0">${md(x.d)}・上了一堂課${x.c ? '（' + esc(x.c) + '）' : ''}${x.m ? '・' + x.m + ' 分鐘' : ''}</div>`).join('');
    if (!draft.rd.ready) return P3A2_CSS + '<div class="card"><h2>📃 ' + rdLangName(l) + '閱讀巷</h2><div class="loading">載入中…</div></div>';
    return P3A2_CSS + `<div class="card"><h2>📃 ${rdLangName(l)}閱讀巷</h2>
        <div class="muted">去網站讀一篇，回來記下來。在網站上看了什麼，App 不會知道；記下來的那一篇，在 App 裡只有你自己看得到。</div>
        ${rdErr ? `<div class="muted" style="color:var(--c-plum-39);margin-top:6px">${esc(rdErr)}</div>` : ''}
        ${RD_SITES[l].map(x => site(x[0], x[1])).join('')}${sites.map(x => site(x.n, x.u)).join('')}</div>
      ${nwCard(l)}<div class="card"><h3 style="margin-top:14px">記一篇</h3>
        <label class="muted" style="font-size:13px">讀了幾分鐘<input class="rdin" id="rdMin" type="number" min="1" max="600" inputmode="numeric" value="${draft.rd.min || ''}"></label>
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">標題（可以不填）<input class="rdin" id="rdTitle" maxlength="60"></label>
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">網址（可以不填，https 開頭）<input class="rdin" id="rdUrl" maxlength="300" inputmode="url"></label>
        <button style="min-height:44px;margin-top:10px;width:100%" onclick="rdSave()">記一篇</button>
        ${d.nLog ? `<div class="muted" style="margin-top:8px;font-size:13px">記了 ${d.nLog} 篇</div>${recent}` : ''}</div>
      <div class="card"><details ${draft.rd.oc ? 'open' : ''} ontoggle="draft.rd.oc = this.open"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer"><span class="gmar">▸</span><b>🎓 記一堂課</b></summary><div class="muted">線上課、跟著影片學也算。</div>
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">課名或老師（可以不填）<input class="rdin" id="rdCn" maxlength="40"></label>
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">上了幾分鐘（可以不填）<input class="rdin" id="rdCm" type="number" min="1" max="600" inputmode="numeric"></label>
        <button class="ghost" style="min-height:44px;margin-top:10px;width:100%" onclick="rdClass()">🎓 記一堂課</button>
        ${d.nCls ? `<div class="muted" style="margin-top:8px;font-size:13px">記了 ${d.nCls} 堂</div>${recentC}` : ''}</details></div>
      <div class="card"><details ${draft.rd.os ? 'open' : ''} ontoggle="draft.rd.os = this.open"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer"><span class="gmar">▸</span><b>加上自己的網站</b></summary><div class="muted">想看別的網站，可以加在這裡（最多 5 個，只收 https 開頭的網址）。</div>
        ${sites.map((x, i) => `<div class="row" style="gap:6px;align-items:center;margin-top:6px"><span class="grow" style="overflow-wrap:anywhere">${esc(x.n)}</span><button class="ghost" style="min-height:44px" onclick="rdDelSite(${i})" aria-label="刪除 ${esc(x.n)}">刪除</button></div>`).join('')}
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">網站名稱（可以不填）<input class="rdin" id="rdSn" maxlength="30"></label>
        <label class="muted" style="font-size:13px;display:block;margin-top:6px">網址<input class="rdin" id="rdSu" maxlength="300" inputmode="url" placeholder="https://"></label>
        <button class="ghost" style="min-height:44px;margin-top:10px;width:100%" onclick="rdAddSite()">加上這個網站</button></details></div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="rdToWords()">🔤 我的單字卡（拍照出題）</button></div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="rdBack()">回到小島 🏝️</button></div>`;
  };
  const viewWordsEw0 = window.viewWords;
  window.viewWords = function () {
    if (langCanOn() && draft && draft.ew) return ewView();
    if (langCanOn() && draft && draft.rd) return rdView();
    return viewWordsEw0.apply(this, arguments);
  };
  /* KOTONOHA_TREE_v1：言の葉の木＋押し葉帳（只有本人在自己的島看得到；資料來自記一篇、記一堂課） */
  const KT_COL = { n: '#3d6694', s: '#9a3567', b: '#c98a1e', c: '#4f8a5b' }, KT_NAME = { n: '新聞', s: '小說', b: 'BL', c: '課程' };
  const KT_SH = {
    n: '<path d="M0 0 C8 -7 22 -6 32 0 C22 6 8 7 0 0 Z"/>',
    s: '<path d="M0 0 C0 -13 24 -13 24 0 C24 13 0 13 0 0 Z"/>',
    b: '<ellipse cx="14" cy="0" rx="14" ry="5.2"/><ellipse cx="9" cy="0" rx="9" ry="4.6" transform="rotate(-48)"/><ellipse cx="9" cy="0" rx="9" ry="4.6" transform="rotate(48)"/>',
    c: '<path d="M0 0 C6 -11 20 -11 26 0 C20 11 6 11 0 0 Z"/><path d="M2 0 L24 0" stroke="#fff" stroke-width="1.6" fill="none"/>'
  };
  const KT_SEASON = {
    spring: { name: '春', sky: '#ecd0de', ground: '#cfe6c4', canopy: '#f8e8ef', br: '#8a5a3c' },
    summer: { name: '夏', sky: '#d8eef2', ground: '#c6e6b8', canopy: '#8cc56c', br: '#8a5a3c' },
    autumn: { name: '秋', sky: '#f7ead7', ground: '#e8e0c4', canopy: '#f0c27a', br: '#8a5a3c' },
    winter: { name: '冬', sky: '#aebfd2', ground: '#e6ecf3', canopy: null, br: '#4e3322' }
  };
  const ktSeasonOf = m => m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
  // 葉子位置：全部落在三根枝條（左、右、上）上，離枝條 ≤ 9px（葉長 ≥ 24，美術 12/22 要求 ≤ 0.6 倍葉長）；依序先長在枝尖、再往樹幹方向
  const KT_SLOT = [[103,102,-114],[226,102,8],[167,54,-50],[102,113,-115],[217,96,9],[157,58,-50],[112,104,-116],[218,110,9],[169,64,-50],[109,120,-117],[206,98,9],[153,67,-50],[118,113,-117],[206,110,9],[163,72,-50],[120,120,-117],[199,107,9],[157,76,-51],[129,112,-118],[200,120,9],[169,82,-51],[125,130,-117],[188,106,9],[151,85,-52],[136,119,-117],[190,121,8],[165,90,-53],[135,132,-116],[181,113,8],[153,94,-54]];
  const ktScale = n => n <= 10 ? 1 : n <= 30 ? 1 - 0.25 * (n - 10) / 20 : 0.7;   // 美術 12/22：≤10 片 1.0、11～30 片線性縮到 0.75、30 片以上 0.7
  const ktLeaf = (x, y, r, k, sc) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc || 1})" fill="${KT_COL[k]}" stroke="#fff" stroke-opacity=".6" stroke-width="1">${KT_SH[k]}</g>`;
  const ktToday = () => (S && S.today) || new Date().toISOString().slice(0, 10);
  // 這種語言的全部葉子（依記錄日期排序；同一天記一篇在前、記一堂課在後）
  const ktAll = l => {
    const d = rdData[l] || {}, out = [];
    (d.log || []).forEach((x, i) => out.push({ d: String(x.d || ''), k: x.k === 's' || x.k === 'b' ? x.k : 'n', old: !(x.k === 'n' || x.k === 's' || x.k === 'b'), t: x.n || '一篇文章', m: x.t || 0, o: i }));
    (d.cls || []).forEach((x, i) => out.push({ d: String(x.d || ''), k: 'c', t: x.c || '一堂課', m: x.m || 0, o: 1000 + i }));
    return out.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.d)).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.o - b.o);
  };
  const ktMonthList = l => { const all = ktAll(l), cur = ktToday().slice(0, 7), past = {}; all.forEach(x => { const ym = x.d.slice(0, 7); if (ym < cur) (past[ym] = past[ym] || []).push(x); }); return { now: all.filter(x => x.d.slice(0, 7) === cur).slice(-30), past: past }; };
  function ktTreeSvg(season, leaves, sel) {
    const S0 = KT_SEASON[season], br = S0.br;
    let g = `<rect width="320" height="220" fill="${S0.sky}"/><rect x="0" y="196" width="320" height="24" rx="8" fill="${S0.ground}"/>`;
    g += `<path d="M160 200 C158 168 162 148 160 116" stroke="${br}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M160 140 C140 126 120 118 100 106" stroke="${br}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M161 130 C182 118 200 110 224 98" stroke="${br}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M160 118 C158 96 160 76 162 54" stroke="${br}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (S0.canopy) g += `<ellipse cx="160" cy="84" rx="${season === 'spring' ? 74 : 96}" ry="${season === 'spring' ? 46 : 58}" fill="${S0.canopy}" opacity="${season === 'summer' ? .55 : season === 'spring' ? .85 : .4}"/>`;
    if (season === 'spring') for (let i = 0; i < 16; i++) g += `<circle cx="${92 + (i % 8) * 10 + (i > 7 ? 5 : 0)}" cy="${64 + Math.floor(i / 8) * 18 + (i % 3) * 8}" r="6" fill="#e58aa8"/>`;
    if (season === 'autumn') for (let i = 0; i < 4; i++) g += `<ellipse cx="${60 + i * 62}" cy="${208 + (i % 2) * 2}" rx="9" ry="4" fill="${['#e8b25a', '#d98a3d'][i % 2]}"/>`;
    if (season === 'winter') g += '<ellipse cx="160" cy="205" rx="64" ry="8" fill="#fff"/><ellipse cx="86" cy="208" rx="26" ry="6" fill="#fff"/><ellipse cx="238" cy="208" rx="26" ry="6" fill="#fff"/>';
    const sc = ktScale(leaves.length);
    leaves.forEach((x, i) => { const p = KT_SLOT[i]; g += ktLeaf(p[0], p[1], p[2], x.k, sc); });
    if (typeof sel === 'number' && leaves[sel]) { const p = KT_SLOT[sel]; g += `<circle cx="${p[0] + 10 * sc}" cy="${p[1]}" r="${19 * sc}" fill="none" stroke="#5b3a6b" stroke-width="3"/>`; }
    return g;
  }
  window.ktTap = function (ev) {
    const svg = ev.currentTarget, r = svg.getBoundingClientRect(), L = ktMonthList((draft.rd || {}).lang).now;
    if (!r.width) return;
    const x = (ev.clientX - r.left) * 320 / r.width, y = (ev.clientY - r.top) * 220 / r.height;
    let best = -1, bd = 1e9;
    L.forEach((_, i) => { const p = KT_SLOT[i], d = Math.hypot(x - (p[0] + 10 * ktScale(L.length)), y - p[1]); if (d < bd) { bd = d; best = i; } });
    draft.rd.leaf = (best >= 0 && bd <= 24 * 1.0) ? (draft.rd.leaf === best ? undefined : best) : undefined; render();
  };
  window.ktPick = function (i) { draft.rd.leaf = draft.rd.leaf === i ? undefined : i; render(); };
  window.ktClose = function () { draft.rd.leaf = undefined; render(); };
  window.ktAlbum = function (on) { draft.rd.ob = !!on; render(); window.scrollTo(0, 0); };
  const ktCss = '<style>.ktleg{display:flex;flex-wrap:wrap;gap:10px;font-size:13px;margin-top:8px}.ktleg svg{width:32px;height:20px;vertical-align:-5px;margin-right:3px}.ktit{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--plum-light,#ece4f0);font-size:15px}.ktit:last-child{border:none}.ktit .ktdot{width:16px;height:12px;flex:none}.ktit small{color:var(--muted,#5f5a55);font-size:12px;display:block}.ktse{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.ktse figure{margin:0;text-align:center;font-size:12px;color:var(--muted,#5f5a55)}.ktse figure.now{color:#2f5a3a;font-weight:700}.ktse svg,.ktsv{width:100%;height:auto;display:block;border-radius:8px}.ktpop{border:2px solid #5b3a6b;background:#ece4f0;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14px}.ktal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.ktpg{background:#f7f1e5;border-radius:10px;padding:8px 6px;text-align:center;font-size:13px}.ktpg svg{width:100%;height:auto;display:block}.ktdt{border-radius:12px;background:#f7f1e5;margin-top:10px}.ktdt summary{list-style:none;cursor:pointer;padding:12px 14px;min-height:44px;display:flex;align-items:center;gap:8px;font-size:15px}.ktdt summary::-webkit-details-marker{display:none}.ktdt .in{padding:0 14px 12px}</style>';
  const ktLegend = () => '<div class="ktleg">' + ['n', 's', 'b', 'c'].map(k => `<span><svg viewBox="-2 -14 36 28" fill="${KT_COL[k]}">${KT_SH[k]}</svg>${KT_NAME[k]}</span>`).join('') + '</div>';
  const ktDot = k => `<svg class="ktdot" viewBox="-2 -14 36 28" fill="${KT_COL[k]}" aria-hidden="true">${KT_SH[k]}</svg>`;   // 清單小圖：和圖例同一個葉形（美術 12/22）
  const ktKn = x => x.old ? '文章' : KT_NAME[x.k];   // 沒分類的舊紀錄顯示「文章」（葉形用新聞的）
  const ktMd = d => Number(d.slice(5, 7)) + '/' + Number(d.slice(8, 10));
  const ktItems = L => L.map(x => `<div class="ktit">${ktDot(x.k)}<span>${esc(x.t)}<small>${ktKn(x)}・${ktMd(x.d)}${x.m ? '・' + x.m + ' 分鐘' : ''}</small></span></div>`).join('');
  function ktCard(l) {
    const M = ktMonthList(l), now = M.now, mo = Number(ktToday().slice(5, 7)), cur = ktSeasonOf(mo), sel = draft.rd.leaf, leaf = typeof sel === 'number' ? now[sel] : null;
    const label = KT_SEASON[cur].name + '天的樹' + (now.length ? '，這個月長了葉子' : '，這個月沒有葉子');
    return ktCss + `<div class="card"><h3>🌳 言の葉の木</h3>
      <svg class="ktsv" viewBox="0 0 320 220" role="img" aria-label="${label}" onclick="ktTap(event)">${ktTreeSvg(cur, now, sel)}</svg>
      ${leaf ? `<div class="ktpop" role="status"><b>✓ ${esc(leaf.t)}</b><div class="muted" style="margin-top:2px">${ktKn(leaf)}・${ktMd(leaf.d)} 記的${leaf.m ? '・' + leaf.m + ' 分鐘' : ''}</div></div><div class="row" style="margin-top:10px"><button class="ghost" style="min-height:44px" onclick="ktClose()">收起來</button></div>` : ''}
      ${ktLegend()}
      <div class="muted" style="margin-top:8px">${now.length ? '每記一篇文章或一堂課，就長一片葉子。' : '記一篇文章或一堂課，就會長出第一片葉子。'}樹會跟著月份換季節，月初葉子落下，收進押し葉帳。</div>
      <div class="row" style="margin-top:8px"><button class="ghost" style="min-height:44px" onclick="ktAlbum(true)">🍀 押し葉帳</button></div>
      ${now.length ? `<details class="ktdt" ${draft.rd.tl ? 'open' : ''} ontoggle="draft.rd.tl = this.open"><summary><span class="gmar">▸</span>葉子列表（這個月）</summary><div class="in">${now.map((x, i) => `<div class="ktit" onclick="ktPick(${i})" style="cursor:pointer">${ktDot(x.k)}<span>${esc(x.t)}<small>${ktKn(x)}・${ktMd(x.d)}${x.m ? '・' + x.m + ' 分鐘' : ''}</small></span></div>`).join('')}</div></details>` : ''}
      <div class="ktse">${['spring', 'summer', 'autumn', 'winter'].map(k => `<figure class="${k === cur ? 'now' : ''}"><svg viewBox="0 0 320 220" aria-hidden="true">${ktTreeSvg(k, now.slice(0, 9))}</svg>${KT_SEASON[k].name}${k === cur ? '（現在）' : ''}</figure>`).join('')}</div>
    </div>`;
  }
  function ktAlbumView(l) {
    const M = ktMonthList(l), yms = Object.keys(M.past).sort().reverse(), cy = ktToday().slice(0, 4);
    const lab = ym => (ym.slice(0, 4) === cy ? '' : ym.slice(0, 4) + ' 年 ') + Number(ym.slice(5, 7)) + ' 月';
    const pg = ym => { const L = M.past[ym].slice(-15); return `<div class="ktpg"><svg viewBox="0 0 80 64" aria-hidden="true">${L.map((x, i) => ktLeaf(8 + (i % 5) * 14, 12 + Math.floor(i / 5) * 16, (i * 47) % 90 - 45, x.k, 0.42)).join('')}</svg>${lab(ym)}</div>`; };
    return P3A2_CSS + ktCss + `<div class="card"><h2>🍀 押し葉帳</h2>
      <div class="muted" style="margin-bottom:10px">月初落下的葉子，會收在這裡。不比多少，翻翻看就好。</div>
      <div class="muted" style="font-size:12px;margin:-4px 0 10px">這棵樹和押し葉帳，在 App 裡只有你自己看得到。</div>
      ${yms.length ? `<div class="ktal">${yms.map(pg).join('')}</div>${yms.map((ym, i) => `<details class="ktdt" ${i === 0 ? 'open' : ''}><summary><span class="gmar">▸</span><b>${lab(ym)}</b>　收了這些葉子</summary><div class="in">${ktItems(M.past[ym])}</div></details>`).join('')}` : '<div class="muted">這裡沒有葉子。月初的時候，上個月落下的葉子會收在這裡。</div>'}
      ${ktLegend()}</div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="ktAlbum(false)">回到閱讀巷</button></div>`;
  };
  const rdViewKt0 = window.rdView;
  window.rdView = function () {
    const h = rdViewKt0.apply(this, arguments);
    if (!draft || !draft.rd || !draft.rd.ready || (typeof isFamily === 'function' && isFamily())) return h;
    const l = draft.rd.lang;
    if (draft.rd.ob) return ktAlbumView(l);
    const B = '<div class="card"><h3 style="margin-top:14px">記一篇</h3>', j = h.indexOf(B), at = j < 0 ? -1 : h.indexOf('<div class="card"><details', j);   // 樹放在「記一篇」那張卡之後（美術 12/13：常用動作不要被推到下面）
    const SB = '<button style="min-height:44px;margin-top:10px;width:100%" onclick="rdSave()">';
    let h2 = at < 0 ? h : h.slice(0, at) + ktCard(l) + h.slice(at);
    if (h2.indexOf(SB) >= 0 && h2.indexOf('id="rdKind"') < 0) h2 = h2.replace(SB, '<label class="muted" style="font-size:13px;display:block;margin-top:6px">這一篇是哪一種（可以不選）<select class="rdin" id="rdKind"><option value="">不分類</option><option value="n">新聞</option><option value="s">小說</option><option value="b">BL</option></select></label>' + SB);
    return h2;
  };
  // ---------- JA_GRAM_GM 日文文法巷 ---------- /* JA_GRAM_LV */
  const GM_FLUSH = 20, GM_WAIT = 3000, GM_PAGE = 40;
  const gmCache = {};   // 'N1:12' → 卡（只在這次開 App 的記憶體）
  let gmPending = {}, gmTimer = null, gmErr = '', gmInfo = { lvs: [], cur: '' };
  const gmMax = lv => { const x = (gmInfo.lvs || []).find(y => y.lv === lv); return x ? x.n : 0; };
  const gmMarks = lv => Object.assign({}, (S.save && S.save['gcards:' + lv]) || {}, gmPending);
  function gmDeck() {
    const g = draft.gm, m = gmMarks(g.lv), out = [];
    for (let n = 1; n <= gmMax(g.lv); n++) { const v = m[String(n)]; if (g.k === 'again' ? v === 'a' : g.k === 'unseen' ? !v : true) out.push(n); }
    return out;
  }
  window.gmGo = async function () {
    go('words'); draft = { gm: { lv: '', k: 'all', i: 0, fl: false, ready: false } }; render(); window.scrollTo(0, 0);
    try {
      const g = await call('gramGet'); gmInfo = { lvs: g.lvs || [], cur: g.cur || '' }; S.save = S.save || {};
      Object.keys(g.marks || {}).forEach(lv => { S.save['gcards:' + lv] = g.marks[lv]; });
      if (draft && draft.gm) draft.gm.lv = gmInfo.cur; gmErr = '';
    } catch (e) { gmErr = '拿不到你的紀錄：' + (e.message || e); }
    await gmLoad();
  };
  async function gmLoad() {
    if (!draft || !draft.gm) return;
    const g = draft.gm, deck = g.lv ? gmDeck() : [], n = deck[g.i || 0];
    try {
      if (n && !gmCache[g.lv + ':' + n]) {
        const st = Math.floor((n - 1) / GM_PAGE) * GM_PAGE + 1, r = await call('gramCards', g.lv, st, GM_PAGE);
        (r.cards || []).forEach(c => { gmCache[g.lv + ':' + c.no] = c; });
      }
      gmErr = '';
    } catch (e) { gmErr = '卡片載入失敗：' + (e.message || e); }
    if (draft && draft.gm) { draft.gm.ready = true; render(); }
  }
  window.gmStep = function (d) { const g = draft.gm, t = gmDeck().length; g.i = Math.min(Math.max(0, t - 1), Math.max(0, (g.i || 0) + d)); g.fl = false; g.ready = false; render(); window.scrollTo(0, 0); gmLoad(); };
  window.gmFlip = function () { draft.gm.fl = !draft.gm.fl; render(); };
  window.gmRange = async function (k) { await gmFlush(); const g = draft.gm; g.k = k; g.i = 0; g.fl = false; g.ready = false; render(); gmLoad(); };
  window.gmLevel = async function (lv) { await gmFlush(); const g = draft.gm; g.lv = lv; g.i = 0; g.fl = false; g.ready = false; render(); gmLoad(); };
  window.gmMark = function (n, v) {
    const g = draft.gm, m = gmMarks(g.lv), cur = m[String(n)], next = cur === v ? null : v, mode = g.k;   // 再按一次同一顆就取消
    gmPending[g.lv + ':' + n] = next;
    const key = 'gcards:' + g.lv; S.save[key] = S.save[key] || {};
    if (next) S.save[key][String(n)] = next; else delete S.save[key][String(n)];
    if (Object.keys(gmPending).length >= GM_FLUSH) gmFlush(); else { clearTimeout(gmTimer); gmTimer = setTimeout(gmFlush, GM_WAIT); }
    if (next) { const t = gmDeck().length; g.i = mode === 'all' ? Math.min(Math.max(0, t - 1), (g.i || 0) + 1) : Math.min(Math.max(0, t - 1), g.i || 0); g.fl = false; g.ready = false; render(); window.scrollTo(0, 0); gmLoad(); }
    else { render(); }
  };
  async function gmFlush() {
    clearTimeout(gmTimer); const batch = gmPending; if (!Object.keys(batch).length) return; gmPending = {};
    const by = {}; Object.keys(batch).forEach(k => { const p = k.split(':'); (by[p[0]] = by[p[0]] || {})[p[1]] = batch[k]; });
    for (const lv of Object.keys(by)) {
      try { await call('gramMark', lv, by[lv]); } catch (e) { Object.keys(by[lv]).forEach(n => { if (!((lv + ':' + n) in gmPending)) gmPending[lv + ':' + n] = by[lv][n]; }); toast('這幾張的標記沒有存到，稍後會再試：' + (e.message || e)); clearTimeout(gmTimer); gmTimer = setTimeout(gmFlush, 15000); }
    }
  }
  window.gmBack = async function () { await gmFlush(); draft = {}; go('home'); window.scrollTo(0, 0); };
  window.gmToWords = async function () { await gmFlush(); draft = {}; render(); window.scrollTo(0, 0); };
  window.gmView = function () {
    const g = draft.gm, lv = g.lv, m = gmMarks(lv), deck = lv ? gmDeck() : [], i = Math.min(g.i || 0, Math.max(0, deck.length - 1)), no = deck[i], c = no ? gmCache[lv + ':' + no] : null;
    const known = Object.keys(m).filter(k => m[k] === 'k').length, again = Object.keys(m).filter(k => m[k] === 'a').length;
    const rb = (k, t) => `<button class="jwb${g.k === k ? ' on' : ''}" style="padding:6px 12px;min-height:44px" aria-pressed="${g.k === k}" onclick="gmRange('${k}')"><span class="ck">✓ </span>${t}</button>`;
    const lb = x => `<button class="jwb${lv === x.lv ? ' on' : ''}" style="padding:6px 12px;min-height:44px" aria-pressed="${lv === x.lv}" onclick="gmLevel('${x.lv}')"><span class="ck">✓ </span>${x.lv}</button>`;
    let card;
    if (!g.ready) card = '<div class="card"><div class="loading">卡片載入中…</div></div>';
    else if (!lv) card = '<div class="card"><div class="muted">這一級的文法卡還在準備。</div></div>';
    else if (!no) card = `<div class="card"><div class="muted" style="padding:6px 0">${g.k === 'again' ? '沒有標「再看一次」的卡。' : g.k === 'unseen' ? '每一張都標過了。' : '這個範圍沒有卡。'}</div></div>`;
    else if (!c) card = `<div class="card"><div class="muted">${esc(gmErr || '這張卡載不出來。')}</div></div>`;
    else {
      const v = m[String(no)];
      const back = g.fl ? `<div style="margin-top:10px"><div><b>意思</b>　${esc(c.mean)}</div>
          <div style="margin-top:6px"><b>接續</b>　<span lang="ja">${esc(c.conn)}</span></div>
          ${c.ex.map(e => `<div style="margin-top:14px"><div lang="ja" style="font-size:18px">${esc(e.ja)} ${sayBtn(e.ja, 'ja-n1')}</div><div class="muted" style="font-size:14px;margin-top:4px">${esc(e.zh)}</div></div>`).join('')}
          <details style="margin-top:10px"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer"><span class="gmar">▸</span>講解影片</summary>
            ${c.tryNo ? `<div class="muted" style="font-size:13px">出口日語《TRY! ${c.lv || lv}》講解影片清單的第 ${c.tryNo} 支</div>` : ''}
            <a class="rdsite" href="https://www.youtube.com/watch?v=${encodeURIComponent(c.v)}" target="_blank" rel="noopener noreferrer">出口日語的講解影片<div class="muted" style="font-size:12px">（會開新的分頁）</div></a></details></div>` : '';
      card = `<div class="card jwc${v === 'k' ? ' mk' : ''}${v === 'a' ? ' ma' : ''}" id="gmc" style="cursor:default">
        <div class="muted" style="font-size:12px">${esc(lv)}・第 ${no} 項</div>
        <div lang="ja" style="font-size:24px;margin-top:2px">${String(c.g).split('・').map(x => `<span style="display:inline-block;max-width:100%;overflow-wrap:anywhere">${esc(x)}</span>`).join('・<wbr>')}</div>
        <div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="gmFlip()">${g.fl ? '翻回正面' : '翻面'}</button></div>
        ${back}
        <div class="row" style="gap:8px;margin-top:10px"><button data-v="a" class="jwb${v === 'a' ? ' on' : ''} grow" aria-pressed="${v === 'a'}" onclick="gmMark(${no},'a')"><span class="ck">✓ </span><span class="ic">🔁 </span>再看一次</button><button data-v="k" class="jwb${v === 'k' ? ' on' : ''} grow" aria-pressed="${v === 'k'}" onclick="gmMark(${no},'k')"><span class="ck">✓ </span><span class="ic">✅ </span>記得了</button></div></div>`;
    }
    return P3A2_CSS + `<style>.gmar{display:inline-block;width:1em;transition:transform .15s}details[open]>summary .gmar{transform:rotate(90deg)}</style><div class="row" style="align-items:center"><h2 style="margin:0" class="grow">🧱 日文文法巷</h2><span class="muted" style="font-size:13px">${deck.length ? (i + 1) + '／' + deck.length : '0'}</span></div>
      ${card}
      <div class="row" style="gap:8px">${i <= 0 ? '<button class="jwoff" disabled aria-disabled="true">上一張</button>' : '<button class="ghost" style="min-height:44px" onclick="gmStep(-1)">上一張</button>'}<span class="grow"></span>${i >= deck.length - 1 ? '<button class="jwoff" disabled aria-disabled="true">下一張</button>' : '<button class="ghost" style="min-height:44px" onclick="gmStep(1)">下一張</button>'}</div>
      <div class="card"><div class="muted">${lv ? `日文 ${lv} 文法，共 ${gmMax(lv)} 項。` : '日文文法。'}項目名稱和影片連結照出口日語的文法一覽，接續、意思和例句是另外寫的，不是從書或影片抄來的。</div>
        <div class="muted" style="margin-top:4px" id="gmCnt">記得了 ${known} 張・再看一次 ${again} 張</div>
        <div class="muted" style="margin-top:4px;font-size:13px">你按了「記得了」或「再看一次」的卡，在 App 裡只有你自己看得到。</div>
        ${(gmInfo.lvs || []).length > 1 ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${gmInfo.lvs.map(lb).join('')}</div>` : ''}
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${rb('all', '全部')}${rb('again', '再看一次的卡')}${rb('unseen', '新的卡')}</div>
        ${gmErr ? `<div class="muted" style="color:var(--c-plum-39);margin-top:6px">${esc(gmErr)}</div>` : ''}</div>
      <div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="gmToWords()">🔤 我的單字卡（拍照出題）</button></div>
      <div class="row"><button class="ghost grow" style="min-height:44px" onclick="gmBack()">回到小島 🏝️</button></div>`;
  };
  const viewWordsGm0 = window.viewWords;
  window.viewWords = function () { return langCanOn() && draft && draft.gm ? gmView() : viewWordsGm0.apply(this, arguments); };
  // ---------- P3B1_NW 今天的文章＋讀解 4 題 ----------
  const rdNews = {};
  function nwCard(l) {
    const n = rdNews[l]; if (!n || n.closed) return '';
    return `<div class="card"><h3>📃 今天的文章</h3><div lang="${esc(l)}" style="margin-top:4px">${esc(n.title)}</div>
      <div class="muted" style="font-size:13px;margin-top:4px">${esc(n.lv)} 程度・${esc(n.label)}${n.done ? '・今天答過了' : ''}</div>
      <button class="ghost" style="min-height:44px;margin-top:6px" onclick="nwGo('${esc(l)}')">${n.done ? '再看一次今天的文章' : '讀今天的文章'}</button></div>`;
  }
  window.nwGo = async function (lang) {
    go('words'); draft = { nw: { lang: lang, pick: [null, null, null, null], busy: false } }; render(); window.scrollTo(0, 0);
    try { rdNews[lang] = await call('newsGet', lang); } catch (e) { rdNews[lang] = null; }
    if (draft && draft.nw) render();
  };
  window.nwBack = function () { const l = draft.nw.lang; rdGo(l); };
  window.nwPick = function (i, j) { const g = draft.nw, n = rdNews[g.lang]; if (!n || n.done) return; g.pick[i] = j; render(); };
  window.nwWrong = function () { draft.nw.onlyWrong = !draft.nw.onlyWrong; render(); window.scrollTo(0, 0); };
  window.nwSubmit = async function () {
    const g = draft.nw, n = rdNews[g.lang]; if (!n || n.done || g.busy || g.pick.some(p => p === null)) return;
    g.busy = true;
    try { const r = await call('newsAnswer', g.lang, n.id, g.pick.slice()); n.done = r.done; g.busy = false; render(); window.scrollTo(0, 0); }
    catch (e) { g.busy = false; toast('沒有送出去：' + (e.message || e)); if (/換新了/.test(String(e.message || e))) { try { rdNews[g.lang] = await call('newsGet', g.lang); g.pick = [null, null, null, null]; } catch (e2) { /* 保留原畫面 */ } render(); } }
  };
  window.nwView = function () {
    const g = draft.nw, l = g.lang, n = rdNews[l];
    const back = '<div class="row" style="margin-top:8px"><button class="ghost grow" style="min-height:44px" onclick="nwBack()">回到閱讀巷</button></div>';
    if (!n || n.closed) return P3A2_CSS + `<div class="card"><h2>📃 今天的文章</h2><div class="muted">今天沒有文章。</div></div>${back}`;
    const done = n.done, url = n.src && n.src.url;
    const paras = String(n.body).split(/\n+/).filter(x => x.trim()).map(x => `<p lang="${esc(l)}" style="margin:8px 0;font-size:17px;line-height:1.7;overflow-wrap:anywhere">${esc(x)}</p>`).join('');
    const all = g.pick.every(p => p !== null), wrongN = done ? done.res.filter(x => !x.ok).length : 0;
    const qs = n.qs.map((q, i) => {
      if (done && g.onlyWrong && done.res[i].ok) return '';
      const r = done ? done.res[i] : null, pk = done ? done.picks[i] : g.pick[i];
      const ch = q.choices.map((c, j) => done
        ? `<div style="margin-top:6px;padding:10px 12px;min-height:44px;box-sizing:border-box;border-radius:12px;border:${j === r.a ? '2px solid #2f5a3a;background:#e5efe0' : j === pk ? '2px dashed #5f5a55' : '1px solid #d8d4ce'}" lang="${esc(l)}">${j === r.a ? '✓ ' : j === pk ? '你選的　' : ''}${esc(c)}</div>`
        : `<button class="jwb${pk === j ? ' on' : ''}" style="display:block;width:100%;text-align:left;margin-top:6px" aria-pressed="${pk === j}" onclick="nwPick(${i},${j})" lang="${esc(l)}"><span class="ck">✓ </span>${esc(c)}</button>`).join('');
      return `<div class="card"><div class="muted" style="font-size:12px">第 ${i + 1} 題</div><div lang="${esc(l)}" style="margin:4px 0">${esc(q.q)}</div>${ch}${done ? `<div style="margin-top:8px"><b>${r.ok ? '答對了' : '答錯了'}</b></div>${r.cite ? `<div class="muted" style="font-size:14px;margin-top:2px" lang="${esc(l)}">本文這一句：${esc(r.cite)}</div>` : ''}` : ''}</div>`;
    }).join('');
    return P3A2_CSS + `<div class="card"><div class="muted" style="font-size:12px">${esc(n.lv)} 程度・${esc(n.date)}</div><h2 lang="${esc(l)}" style="margin:4px 0">${esc(n.title)}</h2>
        <div class="muted" style="font-size:13px">${esc(n.label)}</div>${paras}
        ${url ? `<a class="rdsite" href="${esc(url)}" target="_blank" rel="noopener noreferrer">看原本的新聞 ↗<span class="muted" style="display:block;font-size:13px">會開新的分頁</span></a>` : ''}</div>
      ${done ? `<div class="card"><h3 style="margin:0">答過了</h3><div class="muted" style="font-size:13px;margin-top:4px">答過的文章不能再改。你的答案在 App 裡只有你自己看得到。</div>${wrongN ? `<button class="ghost" style="min-height:44px;margin-top:8px" onclick="nwWrong()">${g.onlyWrong ? '看全部 ' + done.res.length + ' 題' : '再看一次答錯的題'}</button>` : ''}</div>` : ''}
      ${qs}
      ${done ? '' : `<div class="row" style="margin-top:8px">${all ? `<button class="grow" style="min-height:44px" onclick="nwSubmit()">送出答案</button>` : '<button class="jwoff grow" disabled aria-disabled="true">每一題都選好，才能送出</button>'}</div>`}
      ${back}`;
  };
  const viewWordsNw0 = window.viewWords;
  window.viewWords = function () { return langCanOn() && draft && draft.nw ? nwView() : viewWordsNw0.apply(this, arguments); };
  /* LANG_TIMER_v1：外語街各巷計時（文案、美術定樣 12/4：語言街_計時_定樣） */
  const LT_MAX = 90, LT_IDLE = 30 * 60000, LT_LANES = ['jw', 'ew', 'rd', 'gm'];
  let ltMsg = {}, ltTickH = null;
  const ltKey = lane => 'ltT:' + lane + (lane === 'rd' ? ':' + ((draft && draft.rd && draft.rd.lang) || 'ja') : '');
  const ltLang = lane => lane === 'ew' ? 'en' : lane === 'rd' ? ((draft.rd && draft.rd.lang) || 'ja') : 'ja';
  const ltLaneOf = () => !(langCanOn() && draft) ? '' : draft.jw ? 'jw' : draft.ew ? 'ew' : draft.rd ? 'rd' : draft.gm ? 'gm' : '';
  function ltGet(lane) {
    const k = ltKey(lane);
    try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && v.s) return v; } catch (e) { /* 讀不到就當沒開始 */ }
    if (lane === 'rd') { const t0 = rdT0(ltLang(lane)); if (t0) { const v = { s: t0, last: Date.now() }; ltPut(lane, v); rdSetT0(ltLang(lane), 0); return v; } }
    return null;
  }
  function ltPut(lane, v) { try { if (v) localStorage.setItem(ltKey(lane), JSON.stringify(v)); else localStorage.removeItem(ltKey(lane)); } catch (e) { /* 存不到就只在這次開著時有效 */ } }
  // 最後操作：超過 30 分鐘沒動就不再往後延（之後的操作不算）
  function ltTouch() {
    const lane = ltLaneOf(); if (!lane) return; const v = ltGet(lane); if (!v) return;
    const now = Date.now(); if (now - v.last > LT_IDLE || now - v.last < 4000) return; v.last = now; ltPut(lane, v);
  }
  const ltFmt = ms => { const m = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60; return m + ':' + String(sec).padStart(2, '0'); };
  const ltYmd = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // 這個語言方向的第一個任務項目；沒有就 0
  function ltRow(lang) {
    try {
      const d = liveDirs().find(x => famLangOfDir(x) === lang); if (!d) return { row: 0, dir: false };
      const it = ((S && (S.allItems || S.items)) || []).find(x => x.subject === SLOT[d.slot] || x.subject === d.name);
      return { row: it ? Number(it.row) || 0 : 0, dir: !!it };
    } catch (e) { return { row: 0, dir: false }; }
  }
  // 讀當天既有 list、加一筆、整份送出（saveFocus 是整日覆寫，不能只送新的一筆）
  window.langTimerSave = function (lang, startMs, endMs, min) {
    const date = ltYmd(startMs), key = 'focus:' + date, r = ltRow(lang).row;
    const all = (((S.save[key] || {}).list) || []).slice();
    if (all.length >= 60) return false;
    all.push({ row: r, s: startMs, start: startMs, end: endMs, min: min, k: lang });
    S.save[key] = { list: all }; queueSave(key, 'saveFocus', date, all);
    try { D = derive(S); } catch (e) { /* 重算失敗不影響已存的紀錄 */ }
    return true;
  };
  window.ltStart = function (lane) {
    const now = Date.now(); ltPut(lane, { s: now, last: now }); delete ltMsg[lane]; render(); ltEnsureTick();
  };
  window.ltStop = function (lane) {
    const v = ltGet(lane); if (!v) return;
    const now = Date.now(), dayEnd = new Date(v.s).setHours(23, 59, 0, 0);
    let end = Math.min(now, dayEnd), idle = false;
    if (now - v.last > LT_IDLE) { end = Math.min(end, v.last); idle = true; }
    let min = Math.floor((end - v.s) / 60000);
    if (min > LT_MAX) { min = LT_MAX; end = v.s + LT_MAX * 60000; idle = true; }
    ltPut(lane, null);
    const lang = ltLang(lane);
    if (min < 1) ltMsg[lane] = { k: 'warn', t: '這次不到 1 分鐘，沒有記。' };
    else if (!langTimerSave(lang, v.s, end, min)) ltMsg[lane] = { k: 'warn', t: '今天記的次數太多了，這次沒有記。' };
    else {
      const who = ltRow(lang).dir ? '已經算進' + (lang === 'en' ? '英文' : '日文') + '的專心時間。' : '已經算進專心時間。';
      ltMsg[lane] = idle ? { k: 'warn', t: '你離開太久了，這次只記到最後操作的 ' + min + ' 分鐘。' } : { k: 'ok', t: '✓ 這次記了 ' + min + ' 分鐘，' + who };
      if (lane === 'rd' && draft.rd) draft.rd.min = min;
    }
    render();
  };
  function ltEnsureTick() {
    if (ltTickH) return;
    ltTickH = setInterval(() => {
      const el = document.getElementById('ltEl'), lane = ltLaneOf(); const v = lane && ltGet(lane);
      if (!el || !v) return; el.textContent = ltFmt(Math.min(LT_MAX * 60000, Math.max(0, Math.min(Date.now(), v.last + LT_IDLE) - v.s)));
    }, 1000);
  }
  function ltCard(lane) {
    const v = ltGet(lane), m = ltMsg[lane];
    const css = '<style>.lt{background:var(--kinari,#f7f1e5);border-radius:14px;padding:14px;margin-bottom:14px}.lt .time{font-size:34px;font-weight:700;color:var(--plum,#5b3a6b);font-variant-numeric:tabular-nums;line-height:1.1;margin:4px 0 10px}.lt .ltok{border:2px solid #2f5a3a;background:#e5efe0;border-radius:12px;padding:10px 12px;font-size:14px}.lt .ltwarn{border:1.5px dashed #5f5a55;background:#fffdf8;color:#5f5a55;border-radius:12px;padding:10px 12px;font-size:14px}.lt button{min-height:44px}</style>';
    if (v) { ltEnsureTick(); return css + `<div class="lt"><h3>⏱️ 計時中</h3><div class="time" id="ltEl">${ltFmt(Math.min(LT_MAX * 60000, Math.max(0, Math.min(Date.now(), v.last + LT_IDLE) - v.s)))}</div><div class="muted" style="margin-bottom:8px">離開這個畫面超過 30 分鐘，會只計到你最後操作的時間。</div><div class="row"><button class="grow" onclick="ltStop('${lane}')">停止計時</button></div></div>`; }
    if (m) return css + `<div class="lt"><h3>⏱️ 計時</h3><div class="${m.k === 'ok' ? 'ltok' : 'ltwarn'}">${esc(m.t)}</div><div class="row" style="margin-top:10px"><button class="ghost grow" onclick="ltStart('${lane}')">再開始一次</button></div></div>`;
    return css + `<div class="lt"><h3>⏱️ 計時</h3><div class="muted" style="margin-bottom:8px">想記下這次練了多久，就按開始。</div><div class="row"><button class="grow" onclick="ltStart('${lane}')">開始計時</button></div></div>`;
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, ltTouch, true));
  window.addEventListener('scroll', ltTouch, { passive: true, capture: true });
  const viewWordsLt0 = window.viewWords;
  window.viewWords = function () {
    const h = viewWordsLt0.apply(this, arguments), lane = ltLaneOf();
    return lane ? ltCard(lane) + h : h;
  };
  // FAM_TALK_v1：想找人說說（文案審查 245）。她那頁 viewTalk 的家人版：沒有學校輔導室、沒有「讓爸爸知道」那張卡（那顆按鈕會叫後端寄信），所以只動前端、不記錄。
  OWN_TABS.push('talk'); OWN_CARDS.push('talk', 'talkEntry');
  window.viewTalk = () => window.card('talk', `<div class="card"><h2 style="margin:0">🫶 想找人說說</h2>
    <div style="font-size:15px;margin-top:6px">不用說原因，想找人的時候就找。</div>
    ${TALK_LINES.map(([t, sub, ns]) => `<div class="hrow"><div class="grow"><b>${t}</b>${sub ? `<div class="muted" style="font-size:13px">${sub}</div>` : ''}</div>${ns.map(n => `<a class="call${ns.length > 1 ? ' n' : ''}" href="tel:${n}" aria-label="${TALK_ARIA[n]}">${ns.length > 1 ? n : '撥打'}</a>`).join('')}</div>`).join('')}
    <div class="muted" style="font-size:12px;margin:8px 0 12px">這一頁開過幾次不會記下來。</div>
    <div class="row"><button class="ghost grow" onclick="go(talkBack && talkBack !== 'talk' ? talkBack : 'more')">回去</button></div></div>`);
  const viewMore0talk = window.viewMore;
  window.viewMore = () => window.card('talkEntry', `<div class="card"><div class="mtop"><button class="ghost mtalk" onclick="openTalk()">🫶 想找人說說</button></div></div>`) + viewMore0talk();

  // ---------- 收到的禮物（GIFTS_v1，爸爸 11/3）：她在書店送你的書。後端 famGetState_ 帶 S.gifts（Gifts.gs，只有你和她看得到） ----------
  // 每一筆都帶 kind（目前只有 'book'）；之後家人互送時多一種 kind，紅點和郵便受け照用。不推播、不催回、不給獎勵；打開一次郵便受け紅點就熄
  OWN_TABS.push('book');
  OWN_CARDS.push('gift');
  ['myGifts', 'ownAnswerGift', 'saveGiftSeen'].forEach(f => { if (OWN_FNS.indexOf(f) < 0) OWN_FNS.push(f); });
  const GIFT_EMO = ['😊', '🥹', '📖', '🙏', '⭐', '🐈'];
  const GIFT_STYLE_C = { indigo: '#2b4a6f', ruled: '#a33a2a', ticket: '#c9a273' };   // 書籤信款式的色條（美術 11/3：ai、beni、hinoki，只是裝飾）；書籤信在郵便受け用 📑（💌 是鼓勵卡）
  const giftFrom = () => (S && S.herCall) || herCall();   // 她自己填的稱呼；沒填就用關係（女兒／妹妹／姪女）。S.herName 是島名，不拿來叫人
  const giftTs = g => Number(String(g.key).split(':').pop()) || 0;
  // book：她送的書（要找得到書）；letter：家人之間的書籤信（爸爸 11/3 要有通知；寄件人看不到你看過沒有，giftSeen 只存在你自己那列）
  function giftList() { return ((S && Array.isArray(S.gifts)) ? S.gifts : []).filter(g => g && (g.kind === 'book' ? (g.bk || catalogOf(g.book)) : g.kind === 'letter')).sort((a, b) => giftTs(b) - giftTs(a)); }
  const giftWho = g => g.kind === 'letter' ? String(g.from || '') : giftFrom();   // 書籤信寫寄件人的稱呼（和書籤信卡一樣）
  const giftHead = g => g.kind === 'letter' ? '📑 ' + esc(giftWho(g)) + '寄給你一張書籤信' : '🎁 ' + esc(giftFrom()) + '送你一本書';
  window.giftGo = key => { const g = giftList().find(x => x.key === key); if (g && g.kind === 'letter') { if (typeof openFamBooks === 'function') openFamBooks('shiori'); } else giftOpen(key); };
  function giftNew() { const seen = Number((S && S.save && S.save.giftSeen && S.save.giftSeen.ts) || 0); return giftList().filter(g => giftTs(g) > seen); }
  const giftBook = g => g.bk ? Object.assign({ id: g.book }, g.bk) : (g.book ? catalogOf(g.book) : null);
  const giftMd = d => short(String(d || ''));
  let giftSeenSent = 0;
  function giftMarkSeen() {   // 打開郵便受け：記最新一筆，紅點和首頁那條一起消失
    const ts = Math.max(0, ...giftNew().map(giftTs));
    if (!ts || ts <= giftSeenSent) return;
    giftSeenSent = ts;
    S.save.giftSeen = { ts: ts, at: S.today };
    call('saveGiftSeen', ts).catch(() => { giftSeenSent = 0; });
  }
  function giftCover(bk, w) {
    const h = Math.round(w * 1.4);
    return `<div class="bkcv" style="flex:0 0 ${w}px;width:${w}px;height:${h}px;background:${bk.color}"><span style="top:${Math.round(h * .12)}px;font-size:${Math.round(w * .36)}px">${bk.ic}</span><div class="t" style="font-size:9px;bottom:6px">${esc(bk.title.replace(/（.*）/, ''))}</div></div>`;
  }
  function giftMail() {
    const fresh = giftNew(), old = giftList().filter(g => fresh.indexOf(g) < 0);
    if (!fresh.length && !old.length) return '';
    const cards = fresh.map(g => { const bk = giftBook(g), who = esc(giftWho(g));
      return `<div class="card" style="border:2px solid var(--gold)"><h3 style="margin-top:0">${giftHead(g)}</h3>
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px">${bk ? giftCover(bk, 56) : ''}
          <div class="bknote grow" style="font-size:14px;line-height:1.7;padding:8px 12px 6px;background-image:none;transform:rotate(-.8deg)${g.kind === 'letter' ? ';border-left:4px solid ' + (GIFT_STYLE_C[g.style] || GIFT_STYLE_C.indigo) : ''}"><div class="tape"></div>
            <div style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(g.note)}</div><div class="who" style="line-height:1.4">—— ${who}</div></div></div>
        <div class="muted" style="margin-top:10px;font-size:13px">${giftMd(g.at)} ${g.kind === 'letter' ? '寄出' : '送出'}・只有你和${who}看得到這封</div>
        <div class="row" style="margin-top:10px"><button class="ghost grow" style="min-height:44px" onclick="giftGo('${esc(g.key)}')">${g.kind === 'letter' ? '去書店看' : '打開書'}</button></div></div>`; }).join('');
    const oldB = old.filter(g => g.kind === 'book');   // 以前的書籤信在書店的「📑 收到的書籤信」，這裡只收書
    const past = oldB.length ? `<div class="card"><details><summary style="cursor:pointer"><b>📚 以前收到的書（${oldB.length}）</b></summary>
        ${oldB.map(g => { const bk = giftBook(g); return `<button class="ghost" style="width:100%;margin-top:8px;text-align:left;min-height:44px" onclick="giftOpen('${g.key}')">${bk.ic} ${esc(bk.title)}<span class="muted" style="margin-left:6px;font-size:13px">${giftMd(g.at)}</span></button>`; }).join('')}</details></div>` : '';
    if (fresh.length) setTimeout(giftMarkSeen, 0);
    return window.card('gift', cards + past);
  }
  // 首頁 HUD 下面一條（美術 11/3：1px hinoki、kinari 底、🎁 跟字一樣大、一般字重、整條可點、高 ≥44px）
  const hud0 = window.hud;
  window.hud = function () {
    const h = hud0.apply(this, arguments), nw = giftNew();
    if (!nw.length) return h;
    const top = nw[0], line = top.kind === 'letter' ? esc(giftWho(top)) + '寄給你一張書籤信' : esc(giftFrom()) + '送你一本書';
    return h + window.card('gift', `<div class="card" role="button" style="background:var(--c-kinari-95_13);border:1px solid var(--c-hinoki-69_3);min-height:44px;display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer" onclick="go('mail')">
      <span style="font-size:20px">${top.kind === 'letter' ? '📑' : '🎁'}</span><div class="grow"><div>${line}</div><div class="muted" style="font-size:13px">放在郵便受け，有空再看</div></div><span class="muted">›</span></div>`);
  };
  // 打開書（家人島沒有書店，'book' 分頁只用來看收到的書）
  let giftKey = '';
  window.giftOpen = key => { giftKey = key; draft = {}; go('book'); window.scrollTo(0, 0); };
  window.viewBook = function () {
    const g = giftList().find(x => x.key === giftKey), back = `<button class="ghost" onclick="go('mail')">放回郵便受け</button>`;
    if (!g) return `<div class="card">找不到這本書。</div><div class="row">${back}</div>`;
    const bk = giftBook(g), who = esc(giftFrom()), hrs = bk.hours < 1 ? '十幾分鐘就能讀完' : '約 ' + bk.hours + ' 小時讀完';
    return `<div class="bkdesk"><div class="bkbook">
      <div class="bkpage">${g.readAt ? '<div class="bkrib"></div>' : ''}<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:14px">
        <div class="bkcv" style="background:${bk.color}"><span>${bk.ic}</span><div class="a">${esc(bk.author)}</div><div class="t">${esc(bk.title.replace(/（.*）/, ''))}</div></div>
        <div><h2 class="bkh">${esc(bk.title)}</h2><div class="muted" style="margin-top:4px">${esc(bk.author)}</div>
          <div>${(bk.tags || []).map(t => `<span class="bktag">${esc(t)}</span>`).join('')}<span class="bktag">${hrs}</span></div>
          <div class="muted" style="margin-top:8px">${giftMd(g.at)} ${who}送的${g.readAt ? '・' + giftMd(g.readAt) + ' 讀完' : ''}</div></div></div></div>
      <div class="bkpage"><div class="bksec">在講什麼</div><p class="bkp">${esc(bk.about)}</p>
        <div class="bksec" style="margin-top:16px">為什麼值得讀</div><div class="bkvalue"><p class="bkp">${esc(bk.value)}</p></div></div>
      <div class="bkpage" style="padding-top:22px"><div class="bknote"><div class="tape"></div>${esc(g.note)}<div class="who">—— ${who}</div></div></div>
      <div class="bkpage"><div class="muted">回${who}一個表情（${who}看得到）</div>
        <div class="row" style="margin-top:8px;gap:6px">${GIFT_EMO.map(e => `<button class="bkemo${g.emoji === e ? ' on' : ''}" onclick="giftAnswer('${g.key}', '${g.emoji === e ? '' : e}')">${e}</button>`).join('')}</div>
        <div class="muted" style="margin-top:12px">再回${who}一句話，可以不回。在 App 裡只有你和${who}看得到。</div>
        <textarea id="giftReply" maxlength="60" rows="2" style="margin-top:6px" placeholder="60 字內">${esc(g.reply || '')}</textarea>
        <div class="row" style="margin-top:6px"><button class="ghost" onclick="giftAnswer('${g.key}', null, null, document.getElementById('giftReply').value)">${g.reply ? '改一句' : '回一句'}</button></div>
        <div class="row" style="margin-top:14px"><button class="grow" onclick="giftAnswer('${g.key}', null, ${g.readAt ? 'false' : 'true'})">${g.readAt ? '↩️ 改回沒讀完' : '📖 讀過了'}</button>${back}</div></div>
    </div></div>`;
  };
  // 玩法說明多一張（文案審查 145）：插在「回到島上」那一列前面
  const guide0 = window.viewGuide;
  window.viewGuide = function () {
    const h = guide0.apply(this, arguments), i = h.lastIndexOf('<div class="row">');
    const c = window.card('gift', `<div class="card"><h3>📮 郵便受け</h3><p style="line-height:1.7">${esc(giftFrom())}在書店送你書時，📮 會亮紅點，信放在郵便受け，打開一次紅點就熄了。${typeof openFamBooks === 'function' ? '家人寄書籤信給你時也一樣。' : ''}</p></div>\n    `);
    return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
  };
  window.giftAnswer = async function (key, emoji, read, reply) {
    try { await flush(); S = await call('ownAnswerGift', key, emoji == null ? null : emoji, read == null ? null : read, reply == null ? null : String(reply).trim()); D = derive(S); }
    catch (e) { return toast(e.message || String(e)); }
    if (read === true) toast('🎀 讀過了，' + giftFrom() + '會看到');
    else if (reply != null) toast(String(reply).trim() ? '回好了，' + giftFrom() + '會看到' : '那一句收回了');
    render();
  };
  // FAM_STUDYTIME_v1（11/23 決策）：各方向的專心時間（唯讀）。專心計時和補登都寫在本人的 focus:日期（{ list: [{ row, min }] }），row 對到任務項目，項目的 subject 對到方向（畫面上是方向名，後端給欄位代號，兩種都認）；row 0 或對不到的算「沒指定項目」
  OWN_CARDS.push('studyTime');
  function studyTimes() {
    const dirs = liveDirs(), items = {}; ((S && (S.allItems || S.items)) || []).forEach(it => { items[it.row] = it; });
    const today = S.today, wk = mondayOf(today), d28 = addD(today, -27), per = {}, add = (key, date, m) => { const o = per[key] || (per[key] = { t: 0, w: 0, f: 0 }); if (date === today) o.t += m; if (date >= wk) o.w += m; if (date >= d28) o.f += m; };
    Object.keys((S && S.save) || {}).forEach(k => {
      if (!/^focus:\d{4}-\d{2}-\d{2}$/.test(k)) return; const date = k.slice(6); if (date > today || date < d28) return;
      ((S.save[k] && S.save[k].list) || []).forEach(x => { const m = Math.max(0, Math.round(Number(x && x.min) || 0)); if (!m) return;
        const it = items[x.row], d = it && (dirs.find(e => SLOT[e.slot] === it.subject) || dirs.find(e => e.name === it.subject)); add(d ? 's' + d.slot : (x.k === 'ja' || x.k === 'en') ? 'lang' : 'none', date, m); /* STUDYTIME_LANG_v1 */ });
    });
    return { dirs, per };
  }
  function studyFmt(m) { return m <= 0 ? '—' : m < 60 ? m + ' 分' : Math.floor(m / 60) + ' 小時' + (m % 60 ? ' ' + (m % 60) + ' 分' : ''); }
  function studyCard() {
    const { dirs, per } = studyTimes(); if (!dirs.length) return '';
    const rows = dirs.map(d => [esc(d.ic + ' ' + d.name), per['s' + d.slot] || { t: 0, w: 0, f: 0 }]).concat(per.lang ? [['🔤 外語街區', per.lang]] : []).concat(per.none ? [['<span style="display:inline-block;width:1.7em"></span>沒指定項目', per.none]] : []);   // 沒指定項目沒有 emoji，留一個 emoji 寬的空位對齊（美術 11/23）
    const all = rows.reduce((a, r) => a + r[1].f, 0);
    return `<div class="card"><h3>⏱️ 各方向的專心時間</h3>
      <div class="muted" style="margin-bottom:6px">專心計時和補記的時間，照方向加起來。本週從週一算起。</div>
      ${all ? rows.map(([n, o]) => `<div style="margin-top:8px"><div class="row" style="flex-wrap:nowrap"><b class="grow" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${n}</b><b style="white-space:nowrap${o.w > 0 ? '' : ';color:var(--muted)'}"${o.w > 0 ? '' : ' aria-label="本週 沒有紀錄"'}>本週 ${studyFmt(o.w)}</b></div>
        <div class="muted">今天 ${studyFmt(o.t)}・最近 4 週 ${studyFmt(o.f)}</div></div>`).join('') : '<div class="muted">用專心計時或補記時間後，這裡就會照方向加起來。</div>'}
      <div class="muted" style="font-size:12px;margin-top:10px">這張卡在 App 裡只有你自己看得到。</div></div>`;   // 文案 271：App 管理員的讀數工具（readStats）讀的是她的存檔，讀不到家人的 focus:，所以只寫這一句
  }
  const viewMore0study = window.viewMore;
  window.viewMore = () => { const h = viewMore0study(), c = window.card('studyTime', studyCard()), k = '<div class="card"><h3>📈 每週達成率</h3>'; return h.indexOf(k) >= 0 ? h.replace(k, () => c + k) : c + h; };
  window.FamIsle = { apply, after, cards: OWN_CARDS };
})();
