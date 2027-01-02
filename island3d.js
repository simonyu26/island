/**
 * 實實島 3D 視圖（原型）
 * 依賴 three.min.js 與 OrbitControls.js（同資料夾），由 index.html 在需要時才載入。
 * Island3D.mount(container, ctx)：把 3D 小島放進 container；ctx 由主程式提供資料與回呼。
 */
(function () {
  /* PALETTE1：3D 色常數（只換名不改色；第 2 期只改這裡的值） */
  const P1C = {
    ai_25: 0x1f3a6b,
    ai_29: 0x24456a,
    ai_36: 0x4a5370,
    ai_37: 0x2b4a6f,
    ai_39: 0x2b4a6f,
    ai_39_2: 0x2b4a6f,
    beni_30: 0x7a2e2a,
    beni_34: 0x8c2f2b,
    beni_40: 0xa33a2a,
    beni_49: 0xa33a2a,
    black_0: 0x000000,
    cha_26: 0x4a3322,
    cha_28: 0x4a3322,
    cha_32: 0x4a3322,
    cream_85_2: 0xe8d58a,
    cream_90: 0xffe08a,
    cream_95: 0xfff1c2,
    cream_95_3: 0xfff1c2,
    cream_95_5: 0xfff3b0,
    cream_97_2: 0xfff1c2,
    daidai_76: 0xffa94d,
    daidai_78: 0xffb347,
    daidai_83: 0xffc46b,
    daidai_86_2: 0xffd36b,
    fuji_44: 0x7a55b8,
    fuji_61_2: 0x7d8fe0,
    fuji_70_2: 0xb9a0e6,
    fukamidori_31: 0x2f5a3a,
    fukamidori_34_2: 0x2f5a3a,
    fukamidori_43: 0x2f5a3a,
    gray_49: 0x8a8580,
    gray_51: 0x8a8580,
    gray_51_2: 0x7a7a7a,
    gray_52_2: 0x6b7f8f,
    gray_52_3: 0x8a8580,
    gray_57_2: 0x8a8580,
    gray_57_4: 0x8a8580,
    gray_59: 0xa08a6e,
    gray_light_87: 0xd8d4ce,
    hinoki_60_4: 0xc9a273,
    hinoki_61: 0xc9a273,
    hinoki_61_2: 0xc9a273,
    hinoki_62: 0xc9a273,
    hinoki_67_3: 0xc9a273,
    hinoki_69_2: 0xc9a273,
    hinoki_71: 0xc9a273,
    hinoki_73_3: 0xf2a07b,
    hinoki_73_5: 0xc9a273,
    hinoki_76: 0xd9b86a,
    hinoki_77_2: 0xc9a273,
    hinoki_82: 0xe6c98e,
    hinoki_84: 0xffc89a,
    ishi_62_2: 0x7a9e7e,
    ishi_62_3: 0xa9a59c,
    ishi_63_4: 0xa9a59c,
    ishi_64: 0xa9a59c,
    ishi_65: 0x97a27e,
    ishi_67_2: 0xa9a59c,
    ishi_68: 0xa9a59c,
    ishi_72_3: 0xa9a59c,
    ishi_73_3: 0xaab6c0,
    kaki_51_2: 0xb5603a,
    kaki_61: 0xe0782f,
    kaki_74: 0xff9f6a,
    kinari_93_2: 0xf7f1e5,
    kinari_95_13: 0xf7f1e5,
    kinari_95_3: 0xf7f1e5,
    kinari_96_5: 0xf7f1e5,
    kinari_97: 0xfff4e0,
    kinari_97_5: 0xf7f1e5,
    kogane_81: 0xf1c40f,
    kogecha_28: 0x6b4a2b,
    kogecha_34_2: 0x6b4a2b,
    kogecha_35_2: 0x6b4a2b,
    kogecha_39_2: 0x7a5236,
    kogecha_41: 0x6b4a2b,
    kon_15: 0x1b2440,
    kon_25: 0x2e3a59,
    kuri_43: 0x8a5a2c,
    matcha_46: 0x4f7a3e,
    matcha_52_3: 0x4f7a3e,
    matcha_54_3: 0x4f8f4a,
    matcha_55_2: 0x4f7a3e,
    mizu_46: 0x2f6fae,
    mizu_51_2: 0x3f7fa8,
    mizu_51_3: 0x3f7fb8,
    mizu_52_2: 0x2f7fd1,
    mizu_55: 0x5d8aa6,
    moegi_65: 0x8cc56c,
    moegi_70_10: 0x8cc56c,
    moegi_70_6: 0x8cc56c,
    moegi_72_4: 0x8cc56c,
    moegi_74_2: 0x8cc56c,
    moegi_75: 0x8cc56c,
    moegi_75_3: 0x8cc56c,
    moegi_77: 0x8cc56c,
    moegi_77_2: 0x8cc56c,
    moegi_79: 0x8cc56c,
    moegi_79_3: 0x8cc56c,
    moegi_79_5: 0x8cc56c,
    nezumi_31_2: 0x4a4a4a,
    nezumi_34: 0x4a4f5a,
    nezumi_37: 0x2f5d62,
    nezumi_38: 0x5f5a55,
    nezumi_39: 0x5f5a55,
    plum_light_86_2: 0xece4f0,
    plum_light_91_2: 0xece4f0,
    sakura_70: 0xe98fb3,
    sakura_76_4: 0xf4a6c4,
    sakura_80_3: 0xf2c6cf,
    sakura_80_4: 0xf2c6cf,
    sakura_88_2: 0xf2c6cf,
    sakura_88_3: 0xf2c6cf,
    shu_45: 0xc8452d,
    shu_53: 0xe8442e,
    shu_55: 0xc8452d,
    sora_69: 0x5fb3c8,
    sora_70_2: 0x6fb4d8,
    sora_74_2: 0x6fb4d8,
    sora_75_2: 0x8dbde6,
    sora_78: 0x9fc6dd,
    sora_82: 0x9fd3f0,
    sumi_12: 0x1f1f1f,
    sumi_13: 0x2f2a26,
    sumi_17: 0x2f2a26,
    sumi_17_2: 0x2f2a26,
    sumi_19_2: 0x2f2a26,
    sumi_21_2: 0x2f2a26,
    sumi_24_2: 0x2f2a26,
    suna_80: 0xe9dcc4,
    suna_81_4: 0xe9dcc4,
    suna_81_7: 0xe9dcc4,
    suna_84: 0xf6c9a8,
    suna_84_2: 0xe9dcc4,
    suna_85: 0xe9dcc4,
    suna_88_4: 0xe9dcc4,
    suna_88_7: 0xe9dcc4,
    suna_92_2: 0xe9dcc4,
    suna_93: 0xe9dcc4,
    suna_96: 0xfff1d6,
    tsuchi_43: 0x8a5a3c,
    tsuchi_44_2: 0x9a6b4a,
    tsuchi_47_3: 0x9a6b4a,
    tsuchi_49: 0x9a6b4a,
    tsuchi_49_2: 0x9a6b4a,
    tsuchi_54: 0x9a6b4a,
    tsuchi_58_2: 0xb08356,
    umi_81: 0x8fd3e0,
    umi_88_2: 0xcfe0f0,
    umi_91: 0xcfe8f3,
    wakatake_57: 0x3f9a55,
    wakatake_58: 0x6fb36a,
    wakatake_58_2: 0x6fb36a,
    wakatake_59_2: 0x6fb36a,
    wakatake_59_4: 0x16a085,
    wakatake_59_7: 0x6fb36a,
    wakatake_60: 0x6fb36a,
    wakatake_61: 0x6fb36a,
    wakatake_63: 0x6fb36a,
    wakatake_63_3: 0x27ae60,
    wakatake_63_4: 0x6fb36a,
    wakatake_65_2: 0x6fb36a,
    wakatake_65_3: 0x6fb36a,
    wakatake_66: 0x6fb36a,
    wakatake_67: 0x6fb36a,
    wakatake_67_3: 0x6fb36a,
    wakatake_69: 0x6fb36a,
    wakatake_72: 0x6fb36a,
    wakatake_74: 0x6fb36a,
    wakatake_78: 0x8fd197,
    washi_94: 0xfffdf8,
    washi_98_3: 0xfffdf8,
    washi_98_4: 0xfffdf8,
    washi_99_2: 0xfffdf8,
    white_100: 0xffffff,
    yamabuki_63: 0xd08a1e,
    yamabuki_68_2: 0xd9a03a,
    yamabuki_70: 0xd9a03a,
    yamabuki_71_2: 0xd9a03a,
    yamabuki_77_2: 0xd9a03a,
    yamabuki_82: 0xf0c66a
  };
  // 紫色的烏龜：🐢 先畫在另一張畫布，把綠色轉成紫色再貼上（和 CSS 的 hue-rotate(185deg) saturate(1.4) 一樣）
  function drawEmoji(g, e, x, y) {
    if (!e || e.indexOf('🐢') < 0) return g.fillText(e, x, y);
    const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height;
    const t = c.getContext('2d'); t.font = g.font; t.textAlign = g.textAlign; t.textBaseline = g.textBaseline; t.fillText(e, x, y);
    const d = t.getImageData(0, 0, c.width, c.height), p = d.data, a = 185 * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), s = 1.4;
    const H = [0.213 + co * 0.787 - si * 0.213, 0.715 - co * 0.715 - si * 0.715, 0.072 - co * 0.072 + si * 0.928,
      0.213 - co * 0.213 + si * 0.143, 0.715 + co * 0.285 + si * 0.140, 0.072 - co * 0.072 - si * 0.283,
      0.213 - co * 0.213 - si * 0.787, 0.715 - co * 0.715 + si * 0.715, 0.072 + co * 0.928 + si * 0.072];
    const S = [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
      0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s];
    const M = [0, 1, 2].map(i => [0, 1, 2].map(j => S[i * 3] * H[j] + S[i * 3 + 1] * H[3 + j] + S[i * 3 + 2] * H[6 + j]));
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const r = p[i], gg = p[i + 1], b = p[i + 2];
      p[i] = M[0][0] * r + M[0][1] * gg + M[0][2] * b; p[i + 1] = M[1][0] * r + M[1][1] * gg + M[1][2] * b; p[i + 2] = M[2][0] * r + M[2][1] * gg + M[2][2] * b;
    }
    t.putImageData(d, 0, 0); g.drawImage(c, 0, 0);
  }

  const SUBJECTS = ['國', '英', '數', '自', '社'];
  const LANES = { 自: ['理化', '生物', '地科'], 社: ['歷史', '地理', '公民'] };
  const PLAZA = { 自: '自然', 社: '社會' };
  const PLATE = { 國: P1C.sakura_70, 英: P1C.sora_75_2, 數: P1C.yamabuki_82, 自: P1C.wakatake_78, 社: P1C.fuji_70_2 };
  const ROOF = { 國: 0xb8436f, 英: P1C.mizu_51_3, 數: P1C.yamabuki_63, 自: P1C.wakatake_57, 社: P1C.fuji_44 };
  const TIERS = [['castle', 80], ['tower', 20], ['community', 5], ['house', 1]];

  let renderer, scene, camera, controls, clock, ctx, container;
  let root, buildLayer, linkLayer, plates = {}, anchors = {}, popping = [];
  let plateLayer = null, plateOff = '';   // FAM3D_REMOUNT_v1：地板、錨點照哪一組 layout.off 建的
  let running = false, signature = '', weekIdx = null;
  // 家人島（做法 B）：ctx.layout 決定靜態版面；沒傳就是她的島，和以前完全一樣
  const LY = () => (ctx && ctx.layout) || {};
  const BG = () => LY().bg === 'space' || LY().bg === 'sky' ? LY().bg : 'sea';   // 家人島的背景
  const famLanes = () => { const L = LY().lanes; return !!L && typeof L === 'object'; };   // FAM_LANES_v1：家人版小巷
  const laneOf = s => LY().lanes === false ? null : famLanes() ? ((LY().lanes[s] || []).length >= 2 ? LY().lanes[s] : null) : LANES[s];
  let laneTags = [], laneFar = null, laneLineSpec = [];   // 家人版小巷的名牌：拉遠時只顯示小巷名；laneLineSpec：這次要畫的分隔線
  // 不隨距離縮放的名牌（sizeAttenuation 關掉）：userData.px 是螢幕上的高度（CSS 像素），視窗大小變了重算
  function fitFlat(sp) { if (!camera || !container) return; const H = container.clientHeight || 1, k = 2 * Math.tan(camera.fov * Math.PI / 360) / H; sp.scale.set(sp.userData.px * sp.userData.ar * k, sp.userData.px * k, 1); }
  function fitLaneTags() { laneTags.forEach(t => t.children.forEach(fitFlat)); }
  // 名牌重疊淡化（共用，工程顧問 10/29）：list() 回傳要比的名牌（Sprite）；只在 controls change 後算、最多每 100ms 一次；
  //   遠的和近的重疊（含 8px 間距）就淡到 0.4，透明度用補間；fpsguard 最低一級時全部回到 1、不再計算
  function labelDeclutter(list) {
    let dirty = true, last = -1e9, items = [], moving = false, wasLow = false; const v = new THREE.Vector3(), camP = new THREE.Vector3(), camQ = new THREE.Quaternion();
    return {
      mark() { dirty = true; },
      tick(now, dt) {
        if (!dirty && camera && (!camP.equals(camera.position) || !camQ.equals(camera.quaternion))) dirty = true;   // 鏡頭被程式移動（開場、拉近）也要重算
        if (dirty) items = list(); if (!items.length) return;
        const low = window.FpsGuard && FpsGuard.level() >= 2;
        if ((dirty || (low && !wasLow)) && now - last >= 100) { dirty = false; last = now; wasLow = low; moving = true; camP.copy(camera.position); camQ.copy(camera.quaternion);
          const W = container.clientWidth, H = container.clientHeight, t = Math.tan(camera.fov * Math.PI / 360), boxes = [];
          items.map(sp => { sp.getWorldPosition(v); const d = v.clone().applyMatrix4(camera.matrixWorldInverse).z * -1; v.project(camera);
            const ws = new THREE.Vector3(); sp.getWorldScale(ws); const hpx = sp.material.sizeAttenuation === false ? ws.y / t * H / 2 : ws.y / (Math.max(d, 0.1) * t) * H / 2;
            return { sp, d, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, h: hpx, w: hpx * ws.x / ws.y }; })
            .sort((a, b) => (b.sp.userData.dcKeep ? 1 : 0) - (a.sp.userData.dcKeep ? 1 : 0) || a.d - b.d).forEach(b => {   // dcKeep（島民名牌）先放、永遠不淡
              const hit = !low && !b.sp.userData.dcKeep && boxes.some(o => Math.abs(o.x - b.x) * 2 < o.w + b.w + 16 && Math.abs(o.y - b.y) * 2 < o.h + b.h + 16);
              b.sp.userData.fadeTo = hit ? 0.4 : 1; if (!hit) boxes.push(b); });
        }
        if (!moving) return; moving = false;
        items.forEach(sp => { const to = sp.userData.fadeTo == null ? 1 : sp.userData.fadeTo, m = sp.material; if (m.opacity !== to) { m.opacity = Math.abs(m.opacity - to) < 0.02 ? to : m.opacity + (to - m.opacity) * (dt > 0 ? Math.min(1, dt * 8) : 1); moving = true; } });
      }
    };
  }
  const laneDeclutter = labelDeclutter(() => { if (!laneTags.length || !buildLayer) return []; const out = [];
    buildLayer.children.forEach(m => { if (m.userData.laneTag) m.children.forEach(c => { if (c.visible) out.push(c); }); else if (m.userData.avatar === undefined && m.isGroup) m.children.forEach(c => { if (c.userData.declutter || (m.userData.subject && c.isSprite && c.material.map)) { c.userData.dcKeep = true; out.push(c); } }); });   // 島民名牌、頭像：不淡，小巷名牌讓它們
    return out; });
  const isOff = s => (LY().off || []).indexOf(s) >= 0;
  // ---------- 首頁方案 B（PLACE_PICK_v1）：島就是選單 ----------
  // 可以點的地方，照原本 onUp 的先後順序。test：往上找到哪個 userData 就算這個地方；direct：只看被點到的那個物件本身（燈室窗框）；
  // swallow：比街近就吞掉這一下（她的家：沒有 callback 也不往下判斷，和原本一樣）；arg：帶給 callback 的參數；pick：植木屋一組裡分植物和小屋
  const PLACE_CB = { mainIsle: 'onMainIsle', home: 'onHome', lamp: 'onLamp', light: 'onLight', mark: 'onMark', book: 'onBook', ferry: 'onFerry', yatai: 'onYatai', hall: 'onHall', islet: 'onIslet', plant: 'onPlant', garden: 'onGarden' };
  const PICKS = [
    { key: 'home', test: u => u.home, swallow: true },
    { key: 'lamp', direct: u => u.lampRoom },
    { key: 'light', test: u => u.light },
    { key: 'mark', test: u => u.mark != null, arg: u => u.mark },
    { key: 'book', test: u => u.book }, { key: 'ferry', test: u => u.ferry }, { key: 'yatai', test: u => u.yatai }, { key: 'hall', test: u => u.hall },
    { key: 'islet', test: u => u.islet, arg: u => u.islet },
    { key: 'garden', test: u => u.garden || u.plant, pick: u => [u.plant && ['plant', u.plant], u.garden && ['garden']].filter(Boolean) }];
  function canPlace(key) { return ctx.onPlace ? !ctx.places || !!ctx.places[key] : !!ctx[PLACE_CB[key]]; }
  function firePlace(key, arg, at) {
    const goNow = () => { if (ctx.onPlace) ctx.onPlace(key, arg); else ctx[PLACE_CB[key]](arg); };
    if (at && flyOk()) flyTo(at, goNow); else goNow();
  }
  // 往上找：stopAtSubject 時遇到街（subject）就停，跟原本一樣
  function upTo(o, test, stopAtSubject) { while (o && !test(o.userData) && !(stopAtSubject && o.userData.subject)) o = o.parent; return o && test(o.userData) ? o : null; }
  // 名牌（Sprite）屬於哪個地方：照 PICKS 的順序找第一個對得上的
  function tagPlace(sp) { for (const P of PICKS) { const o = P.direct ? (P.direct(sp.userData) ? sp : null) : upTo(sp, P.test, false); if (!o) continue;
      if (P.pick) { const c = P.pick(o.userData).find(x => canPlace(x[0])); return c ? { key: c[0], arg: c[1], o } : null; }
      return canPlace(P.key) || P.swallow ? { key: P.key, arg: P.arg ? P.arg(o.userData) : undefined, o, swallow: P.swallow } : null; }
    return null; }
  // ② 名牌連線
  let tags = [], tagLines = null, tagDots = null, tagDirty = true, tagLast = -1e9, tagNight = null;
  let tagRedo = false, tagRedoAt = -1e9, tagScan = -1e9;   // TAG_ORPHAN_v1：名牌被換掉卻沒重收時，下一幀自己重收（2 秒內最多 1 次）
  const tagIn = o => { while (o) { if (o === scene) return true; o = o.parent; } return false; };   // TAG_ORPHAN_v1：沿 parent 找得到場景才算在
  const TAG_GAP = 16;   // 名牌底邊離屋頂幾個 CSS 像素（連線的長度）
  const TAG_INK = P1C.sumi_17_2, TAG_INK_A = 0.55, TAG_NIGHT = P1C.washi_99_2, TAG_NIGHT_A = 0.6, TAG_PX = 2, TAG_DOT = 5, TAG_TIP = 5;   // 色票：美術 10/29（墨、和紙白）
  const placeDeclutter = labelDeclutter(() => tags.filter(t => t.sp.visible).map(t => t.sp));
  // 名牌重畫：和紙底 #fffdf8 0.9（美術 10/30）；一行 74 高（字 44，畫在螢幕 20px 高時字約 12px）、兩行 120 高
  function tagTex(text, sub, color) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    g.font = `700 44px ${font}`; const w1 = g.measureText(text).width; let w2 = 0; if (sub) { g.font = `500 32px ${font}`; w2 = g.measureText(sub).width; }
    const W = Math.ceil(Math.max(w1, w2) + 44), H = sub ? 120 : 74; cv.width = W; cv.height = H;
    g.fillStyle = 'rgba(255,253,248,0.9)'; roundRect(g, 2, 2, W - 4, H - 4, sub ? 22 : 18); g.fill();
    g.fillStyle = color || '#5b3a6b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 44px ${font}`; g.fillText(text, W / 2, sub ? 40 : H / 2);
    if (sub) { g.font = `500 32px ${font}`; g.fillStyle = '#8a6a7a'; g.fillText(sub, W / 2, 88); }
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if (CM) tex.encoding = THREE.sRGBEncoding; tex.userData = { ar: W / H, px: sub ? 42 : 20 }; return tex;
  }
  // 副標出不出現：看鏡頭到中心的距離，跟預設距離比；進 0.6 倍、出 0.66 倍（遲滯，不在門檻附近閃，工程顧問 10/30）
  let tagD0 = 0, tagTwo = false, tagTexs = [];
  function tagLines2(force) {
    const d = camera.position.distanceTo(controls.target); if (!tagD0) tagD0 = d;
    const two = tagTwo ? d < tagD0 * 0.66 : d < tagD0 * 0.6; if (two === tagTwo && !force) return; tagTwo = two;
    tags.forEach(t => { if (t.sp.userData.zoomOnly) t.sp.visible = two; });   // PLACEAT_v2
    tags.forEach(t => { const sp = t.sp, want = two && sp.userData.tex2 ? sp.userData.tex2 : sp.userData.tex1; if (sp.userData.two === want) return; sp.userData.two = want;
      sp.material.map = want; sp.material.needsUpdate = true; sp.userData.px = want.userData.px; sp.userData.ar = want.userData.ar; fitFlat(sp); });
    tagDirty = true; placeDeclutter.mark();
  }
  function collectTags() {
    const oldTexs = tagTexs; tagTexs = []; tags = []; scene.updateMatrixWorld(true);   // 剛蓋好的東西還沒畫過，先把位置算好
    const sps = []; root.traverse(o => { if (o.isSprite && (o.visible || o.userData.zoomOnly) && o.parent !== mainIsle && PICKS.some(P => (P.direct || P.test)(o.userData))) sps.push(o); });   // 只收自己帶地方旗標的名牌（先收齊再搬進錨點，不在走訪中改樹）
    sps.forEach(o => {
      const pl = tagPlace(o); if (!pl || pl.swallow && !canPlace(pl.key)) return;
      // 不隨距離縮放；重畫成和紙底兩種：一行（20px 高、字 12px、左右留白 6px）、兩行（42px，副標約 11px）。預設鏡頭只顯示一行，拉近到 0.6 倍以內才出副標（美術 10/30）
      if (!o.userData.tex1) { const L = o.userData.lbl || {}; o.userData.tex1 = tagTex(L.text || '', null, L.color); o.userData.tex2 = L.sub ? tagTex(L.text || '', L.sub, L.color) : null;
        if (o.material.map) o.material.map.dispose(); o.material.sizeAttenuation = false; o.renderOrder = 11; o.userData.two = null; }
      tagTexs.push(o.userData.tex1); if (o.userData.tex2) tagTexs.push(o.userData.tex2);
      // 錨點（給 12/10 搬建物）：同一層裡帶同一個地方旗標、離名牌水平最近的 group；名牌搬進錨點底下，搬建物只要動錨點，名牌、連線、點選都跟著走
      const flagOf = u => PICKS.find(P => (P.direct || P.test)(u)), F = flagOf(o.userData), at = new THREE.Vector3(); if (o.userData.base) at.copy(o.parent.localToWorld(o.userData.base.clone())); else o.getWorldPosition(at);   // 用名牌原本的位置（不是推過、抬高過的）
      let anchor = o.userData.anchor || null, best = 1e9;
      if (!anchor) { const want = F.arg ? F.arg(o.userData) : F.key; anchor = o.parent.children.find(c => c !== o && c.userData.placeRoot != null && (c.userData.placeRoot === want || F.key === 'light' && c.userData.placeRoot === 'lamp')) || null; }   // 12/10 主串在最外層 group 標 userData.placeRoot（小島標小島 key），優先用它
      if (!anchor) o.parent.children.forEach(c => {   // 備案：沒標 placeRoot 時，挑同一層帶同一個旗標、離名牌最近的 group
        if (c === o || c.isSprite || !c.isObject3D || flagOf(c.userData) !== F || (F.arg && F.arg(c.userData) !== F.arg(o.userData))) return;
        const w = c.getWorldPosition(new THREE.Vector3()), dd = Math.hypot(w.x - at.x, w.z - at.z); if (dd < best) { best = dd; anchor = c; } });
      if (anchor && o.parent !== anchor) { anchor.attach(o); o.userData.anchor = anchor; }
      // 屋頂：名牌正下方（水平 1.2 以內）同一層網格的最高點
      const b = new THREE.Box3(); let top = null; const grp = anchor ? anchor.parent : o.parent;
      grp.traverse(m => { if (!m.isMesh || !m.visible || m.userData.tagLine) return; b.setFromObject(m);
        if (at.x < b.min.x - 1.2 || at.x > b.max.x + 1.2 || at.z < b.min.z - 1.2 || at.z > b.max.z + 1.2) return; const y = Math.min(b.max.y, at.y - 0.3); top = top == null ? y : Math.max(top, y); });
      if (top == null) return;
      if (o.userData.topMin != null) top = Math.max(top, o.userData.topMin);   // PLACEAT_v2
      tags.push({ sp: o, key: pl.key, arg: pl.arg, top, anchor, dy: anchor ? top - anchor.getWorldPosition(new THREE.Vector3()).y : 0 }); });
    oldTexs.forEach(x => { if (tagTexs.indexOf(x) < 0) x.dispose(); });   // 被拆掉的名牌，另外畫的那一張也還給 GPU
    tagLines2(true);
    const n = tags.length;
    if (!tagLines) {
      tagLines = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: TAG_INK, transparent: true, opacity: TAG_INK_A, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      tagDots = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: TAG_INK, size: TAG_DOT, sizeAttenuation: false, toneMapped: false }));
      tagLines.renderOrder = 9; tagLines.frustumCulled = false; tagDots.frustumCulled = false; tagLines.userData.tagLine = tagDots.userData.tagLine = true;
      lin(tagLines.material.color); lin(tagDots.material.color); scene.add(tagLines); scene.add(tagDots); }
    tagLines.geometry.dispose(); tagDots.geometry.dispose();
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 9 * 3), 3)); lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 9 * 4).fill(1), 4)); tagLines.geometry = lg;   // TAG_ORPHAN_v1：第 4 個值是透明度   // 每條：長條 2 個三角形＋尖角 1 個
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); tagDots.geometry = dg;
    tagDirty = true; placeDeclutter.mark();
  }
  const _r = new THREE.Vector3(), _p = new THREE.Vector3(), _ws = new THREE.Vector3();
  let tagEdgeAt = -1e9, tagEdgeDirty = true;
  function tagEdges(now) {
    if (!tagEdgeDirty || now - tagEdgeAt < 100) return; tagEdgeDirty = false; tagEdgeAt = now;
    const W = container.clientWidth || 1, H = container.clientHeight || 1; let moved = false;
    // 沒推之前的位置：直接投影屋頂上那一點（不用「現在位置減 shift」反推，透視下推得很遠時會越推越偏）；離畫面太遠的不推
    tags.forEach(t => { if (!t.sp.parent) return;   /* TAG_ORPHAN_v1 */ const U = t.sp.userData; if (U.base) { _p.copy(U.base); t.sp.parent.localToWorld(_p); _p.y = t.top; } else t.sp.getWorldPosition(_p); _p.project(camera);
      const x = (_p.x + 1) / 2 * W, half = (U.px || 20) * (U.ar || 1) / 2, far = _p.z > 1 || _p.z < -1 || x < -W || x > 2 * W || Math.abs(_p.y) > 1.2;
      const s = far ? 0 : x - half < 8 ? 8 - (x - half) : x + half > W - 8 ? (W - 8) - (x + half) : 0; if (Math.abs(s - (t.sp.userData.shift || 0)) > 0.5) { t.sp.userData.shift = s; moved = true; } });
    if (moved) { tagDirty = true; placeDeclutter.mark(); }
  }
  function updateTags(now) {
    if (!tagLines) return;
    const low = window.FpsGuard && FpsGuard.level() >= 2; tagLines.visible = tagDots.visible = !low && tags.length > 0; if (low) return;
    if (tagRedo) { tagRedo = false; collectTags(); }   // TAG_ORPHAN_v1
    if (now - tagScan > 500) { tagScan = now; if (tags.some(t => !tagIn(t.sp))) tagDirty = true; }   // TAG_ORPHAN_v1：每 0.5 秒查一次有沒有名牌離開了場景
    { const C = tagLines.geometry.attributes.color; if (C) { let ch = false; tags.forEach((t, i) => { const a = Math.min(1, Math.max(0, t.sp.material.opacity)); if (t.ao !== a) { t.ao = a; for (let j = 0; j < 9; j++) C.array[(i * 9 + j) * 4 + 3] = a; ch = true; } }); if (ch) C.needsUpdate = true; const vc = tags.some(t => t.ao < 1); if (vc !== tagLines.material.vertexColors) { tagLines.material.vertexColors = vc; tagLines.material.needsUpdate = true; } } }   // TAG_ORPHAN_v1：引線透明度乘上名牌透明度；平常（全是 1）不開 vertexColors，畫面和改版前逐像素相同
    const night = envNow.phase === 'night'; if (night !== tagNight) { tagNight = night;
      tagLines.material.color.setHex(night ? TAG_NIGHT : TAG_INK); tagLines.material.opacity = night ? TAG_NIGHT_A : TAG_INK_A; tagDots.material.color.setHex(night ? TAG_NIGHT : TAG_INK); lin(tagLines.material.color); lin(tagDots.material.color); }
    if (!tagDirty && !flyAnim) return; tagDirty = false; tagLast = now;   // 鏡頭動了才算（工程顧問 10/29：頂點只在 change 時算；淡化另外每 100ms 一次）
    const H = container.clientHeight || 1, k = 2 * Math.tan(camera.fov * Math.PI / 360) / H;   // 一個 CSS 像素在距離 1 的世界長度
    _r.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
    const L = tagLines.geometry.attributes.position.array, D = tagDots.geometry.attributes.position.array;
    tags.forEach((t, i) => {
      if (!tagIn(t.sp)) { L.fill(0, i * 27, i * 27 + 27); D[i * 3] = D[i * 3 + 1] = D[i * 3 + 2] = NaN; if (now - tagRedoAt > 2000) { tagRedo = true; tagRedoAt = now; } return; }   // TAG_ORPHAN_v1：名牌已不在場景：線、尖角、點都不畫，並排下一幀重收
      if (t.anchor) t.top = t.anchor.getWorldPosition(_p).y + t.dy;   // 錨點被搬了，屋頂高度跟著
      t.sp.getWorldPosition(_p); const d = _p.distanceTo(camera.position), px = d * k, hp = t.sp.userData.px || 22;
      // 名牌浮在屋頂上方 TAG_GAP 像素（螢幕上的距離固定，拉遠拉近都看得到連線）
      // 錨點正上方（貼邊的名牌照 userData.shift 像素往內推，連線斜過去還是指到屋頂）
      const U = t.sp.userData; if (!U.base) U.base = t.sp.position.clone(); const sh = (U.shift || 0) * px;   // base：名牌原本的位置（只記一次）
      const root0 = t.sp.parent.localToWorld(U.base.clone()); root0.y = t.top;
      _p.set(root0.x + _r.x * sh, t.top + (TAG_GAP + hp / 2) * px, root0.z + _r.z * sh); t.sp.position.copy(t.sp.parent.worldToLocal(_p.clone())); t.sp.updateMatrixWorld();
      const yb = _p.y - hp / 2 * px, y0 = t.top + 0.05, w = TAG_PX / 2 * px, tw = 4 * px, th = TAG_TIP * px;
      const x = _p.x, z = _p.z, x0 = root0.x, z0 = root0.z, rx = _r.x, rz = _r.z, ys = Math.max(y0, yb - th), o = i * 27;
      const put = (j, bx, bz, y, sx) => { L[o + j * 3] = bx + rx * sx; L[o + j * 3 + 1] = y; L[o + j * 3 + 2] = bz + rz * sx; };
      put(0, x0, z0, y0, -w); put(1, x0, z0, y0, w); put(2, x, z, ys, w); put(3, x0, z0, y0, -w); put(4, x, z, ys, w); put(5, x, z, ys, -w);   // 連線（屋頂到尖角）
      put(6, x, z, yb, -tw); put(7, x, z, yb, tw); put(8, x, z, ys, 0);   // 名牌底邊中央的小尖角
      D[i * 3] = x0; D[i * 3 + 1] = y0; D[i * 3 + 2] = z0;
      if (!t.sp.visible || !t.sp.material.map || t.sp.material.opacity < 0.05) { L.fill(0, o, o + 27);   /* TAG_ORPHAN_v1 沒貼圖或幾乎透明的名牌也不畫連線 */ D[i * 3] = D[i * 3 + 1] = D[i * 3 + 2] = NaN; }   // PLACEAT_v2 藏起來的名牌不畫連線
    });
    tagLines.geometry.attributes.position.needsUpdate = true; tagDots.geometry.attributes.position.needsUpdate = true;
    tagLines.geometry.computeBoundingSphere();
  }
  // 名牌的點擊範圍：螢幕上的方框，至少 44px 高、44px 寬（被房子擋住也點得到）；淡掉的（重疊在後面的）不算
  function placeTagAt(cx, cy) {
    const rect = renderer.domElement.getBoundingClientRect(); let best = null;
    tags.forEach(t => { if (!t.sp.visible || t.sp.material.opacity < 0.7) return; t.sp.getWorldPosition(_p); const d = _p.distanceTo(camera.position); _p.project(camera); if (_p.z > 1) return;
      const x = rect.left + (_p.x + 1) / 2 * rect.width, y = rect.top + (1 - _p.y) / 2 * rect.height, h = Math.max(44, t.sp.userData.px || 0), w = Math.max(44, (t.sp.userData.px || 0) * (t.sp.userData.ar || 1));
      if (Math.abs(cx - x) * 2 <= w && Math.abs(cy - y) * 2 <= h && (!best || d < best.d)) best = { t, d }; });
    return best && best.t;
  }
  // ③ 鏡頭飛過去：約 0.6 秒、ease-in-out；回首頁時從那裡飛回原本的位置
  let flyAnim = null, flyBack = null;
  function flyOk() { return !CALM && ctx.fly !== false && !(window.FpsGuard && FpsGuard.level() >= 2) && !!controls; }
  function flyTo(at, done) {
    const t0 = controls.target.clone(), c0 = camera.position.clone(), t1 = at.clone(), c1 = t1.clone().add(c0.clone().sub(t0).multiplyScalar(0.42));
    flyBack = { t: t0, c: c0 }; flyAnim = { t0, c0, t1, c1, s: performance.now(), d: 600, done }; controls.enabled = false; controls.autoRotate = false;
  }
  function flyStep() {
    if (!flyAnim) return; const f = flyAnim, k = Math.min(1, (performance.now() - f.s) / f.d), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    controls.target.lerpVectors(f.t0, f.t1, e); camera.position.lerpVectors(f.c0, f.c1, e);
    if (k >= 1) { flyAnim = null; controls.enabled = true; if (f.done) f.done(); }
  }
  // 天色與天氣
  let homeLayer, homeSig = '', walkLayer, walkSig = '';
  let mateSp = null, mateSig = '', mateW = null, mateMoving = false;   /* HOME_MATE3D_v1 */
  // 燈塔（學習中心）：岬角上的燈塔、海灘的漂流瓶、海上的紙燈籠
  let lightLayer, lightSig = null, lamp = null, beam = null, floats = [];
  // 節氣：草地、樹葉的顏色與飄落的花瓣／楓葉／螢火蟲
  let grassMat, leafMats = [], seasonFx, seasonNow = null;
  // v2.30 省電：系統開「減少動態效果」時，海浪、雲、船這些裝飾動畫停住（還是可以轉動、點選）；App 切到背景時不畫
  const CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // 植樹（v2.10）：她用綠點種在街道之間空地格上的植物，和碼頭旁的植木屋
  let gardenLayer, gardenSig = null;
  // 獨立書店（v2.17）：碼頭左前方的巷口小書店
  let bookLayer, bookSig = null;
  // 智慧島的渡船碼頭（v2.24）：島左前方的海邊
  let ferryLayer, ferrySig = null, ferryBoat = null, ferryShadow = null;
  let yataiLayer, yataiSig = null;
  // 核心主島（家人島第二階段 2a）：遠海上的小剪影，只畫一次
  let mainIsle = null;
  // 音樂廳：碼頭廣場正前方的清水模現代音樂廳
  let hallLayer, hallSig = null;
  let hemi, sun, moon, water, wallMat, stars, rain, clouds, flash = 0, envNow = { phase: 'day', weather: 'clear' };
  // v2.22 畫質：高畫質開陰影、海浪細一點（舊手機可以在「更多」關掉）；色調映射和圓角方塊都開
  const HQ = (() => { try { const v = localStorage.getItem('island3dHQ'); if (v) return v === '1'; } catch (e) {} return !(navigator.deviceMemory && navigator.deviceMemory < 4); })();
  let guard = null, shadowOn = true, shadowDirty = true, lastShadow = 0, foam = null, capeFoam = null, waterY = -0.6, tideAt = 0;

  // ---------- 小工具 ----------
  // 顏色都用 sRGB 的 16 進位寫，轉成線性空間再算光（輸出是 sRGB＋ACES 色調映射）
  // ACES 會讓顏色變淡，轉線性時順便把飽和度拉高一點，維持原本玩具般的鮮豔
  const CM = true, hsl = {};
  const lin = c => { if (!CM || !c || !c.convertSRGBToLinear) return c; c.getHSL(hsl); if (hsl.s > 0.05) c.setHSL(hsl.h, Math.min(1, hsl.s * 1.3), hsl.l); return c.convertSRGBToLinear(); };
  const std = (color, extra) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: 0.85, metalness: 0 }, extra)); lin(m.color); lin(m.emissive); return m; };
  // 圓角方塊（v2.22）：邊角會反光，像模型玩具；太薄的板子維持直角。做法同 three.js 的 RoundedBoxGeometry，同尺寸共用
  const bxCache = {};
  function bx(w, h, d) {
    const m = Math.min(w, h, d);
    if (m < 0.15) return new THREE.BoxGeometry(w, h, d);
    const key = w + ',' + h + ',' + d; if (bxCache[key]) return bxCache[key];
    const seg = 5, r = m * 0.16, g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed();
    const pos = g.attributes.position.array, half = 0.5 / seg, n = new THREE.Vector3(), bxh = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      n.set(x - Math.sign(x) * half, y - Math.sign(y) * half, z - Math.sign(z) * half).normalize();
      pos[i] = bxh.x * Math.sign(x) + n.x * r; pos[i + 1] = bxh.y * Math.sign(y) + n.y * r; pos[i + 2] = bxh.z * Math.sign(z) + n.z * r;
    }
    g.computeVertexNormals(); g.userData.keep = 1; return (bxCache[key] = g);
  }
  // 拿掉的物件把 geometry、材質、貼圖還給 GPU（互訪：島和島之間往返不累積）；共用的圓角方塊、Sprite 共用的板子不丟
  function drop(o) {
    if (o) o.traverse(x => {
      if (x.geometry && !x.isSprite && !x.geometry.userData.keep) x.geometry.dispose();
      [].concat(x.material || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }
  function clearLayer(L) { while (L.children.length) { const c = L.children[0]; L.remove(c); drop(c); } }
  // MERGE_v1 網格合併（11/20，工程顧問 10/30）：group 裡的小 mesh 讀材質顏色烘成頂點色，材質屬性（roughness、metalness、emissive、flatShading、side、
  // wireframe、陰影）和點擊用的 userData 都一樣的才合成一個 mesh，放回同一個 group。執行時會改的材質不合：group 的 userData.glass／door、
  // grassMat、leafMats、wallMat、燈塔的 lamp；透明、有貼圖、已經是頂點色的也不合。keep：要留著不動的物件（會動的船、轉的風車）或材質
  function bake(g, keep) {
    keep = (keep || []).filter(Boolean);
    const skip = new Set([g.userData.glass, g.userData.door, grassMat, wallMat, lamp].concat(leafMats || []).concat(keep.filter(k => k.isMaterial)).filter(Boolean));
    const hold = new Set(keep.filter(k => k.isObject3D));
    g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), sets = new Map(), mats = new Set(), out = [];
    g.traverse(o => {
      if (!o.isMesh || o.isSprite) return;
      const ud = {}; let p = o;
      for (; p && p !== g; p = p.parent) { if (hold.has(p)) return; Object.keys(p.userData).forEach(k => { if (!(k in ud) && typeof p.userData[k] !== 'object') ud[k] = p.userData[k]; }); }
      if (p !== g) return;
      const m = o.material;
      if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || m.map || m.vertexColors || skip.has(m) || !o.geometry.attributes.position) return;
      const key = [m.roughness, m.metalness, m.emissive.getHexString(), m.emissiveIntensity, m.flatShading, m.side, m.wireframe, o.castShadow, o.receiveShadow, JSON.stringify(ud)].join('|');
      if (!sets.has(key)) sets.set(key, { m, ud, list: [] });
      sets.get(key).list.push(o);
    });
    sets.forEach(({ m, ud, list }) => {
      if (list.length < 2) return;   // 只有一個：留著，合了也不會少畫一次
      let n = 0; const parts = list.map(o => { const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        if (!geo.attributes.normal) geo.computeVertexNormals(); n += geo.attributes.position.count; return [geo, o.material.color]; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let at = 0;
      parts.forEach(([geo, c]) => { const k = geo.attributes.position.count; pos.set(geo.attributes.position.array, at * 3); nor.set(geo.attributes.normal.array, at * 3);
        for (let i = 0; i < k; i++) { col[(at + i) * 3] = c.r; col[(at + i) * 3 + 1] = c.g; col[(at + i) * 3 + 2] = c.b; }
        at += k; geo.dispose(); });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshStandardMaterial({ color: P1C.white_100, vertexColors: true, flatShading: m.flatShading, roughness: m.roughness, metalness: m.metalness,
        emissive: m.emissive.clone(), emissiveIntensity: m.emissiveIntensity, side: m.side, wireframe: m.wireframe });
      const one = new THREE.Mesh(geo, mat); Object.assign(one.userData, ud); one.castShadow = list[0].castShadow; one.receiveShadow = list[0].receiveShadow;
      list.forEach(o => { o.parent.remove(o); if (!o.geometry.userData.keep) o.geometry.dispose(); mats.add(o.material); });
      out.push(one);
    });
    out.forEach(one => g.add(one));
    const used = new Set(); g.traverse(o => [].concat(o.material || []).forEach(x => used.add(x)));
    mats.forEach(x => { if (!used.has(x) && !skip.has(x)) x.dispose(); });
    return g;
  }
  // 潮汐：用月齡推算月亮過中天的時間，一天漲退兩次（約 12 小時 25 分一輪），大潮小潮跟著月相；不是精確的潮汐表
  function tideNow() {
    const now = Date.now(), syn = 29.530589;
    const age = ((((now - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % syn) + syn) % syn;
    const h = ((now / 3600000 + 8) % 24 + 24) % 24, transit = 12 + age * 24 / syn;
    return Math.cos((h - transit) / 12.42 * Math.PI * 2) * (0.75 + 0.25 * Math.cos(age / syn * Math.PI * 4));
  }
  function shadowize() {
    if (!HQ || !scene) return;
    scene.traverse(o => { if (!o.isMesh) return; const m = o.material || {}; o.receiveShadow = true; o.castShadow = o !== water && !m.transparent && o !== foam && o !== capeFoam; });
  }
  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function streetName(n) { return /街區$/.test(n) ? n : /街$/.test(n) ? n + '區' : n + '街區'; }   // STREET_v1：家人自己打的方向名不動，顯示時補字；不會出現「日文街街區」
  /* NOREN_v1：語言街暖簾（樣稿 11/1 美術通過：模組/lang_開發中/樣稿/noren3d.html、說明.md）*/
  const NOREN_MARK = { en: { bg: '#3f7fa8', ch: 'A' }, ja: { bg: '#9a3567', ch: 'あ' } };
  const NOREN_CLOTH = { en: '#3f7fa8', ja: '#b24a82' };
  function norenMesh(list) {
    const parts = [], lin = c => new THREE.Color(c).convertSRGBToLinear();
    const WOOD = P1C.tsuchi_43, WASHI = P1C.washi_99_2, PH = 0.78, BW = 0.94, X0 = 1.15, Z0 = 1.25;
    list.forEach(([s, lang]) => {
      const c = anchors[s]; if (!c) return;
      const cloth = parseInt(NOREN_CLOTH[lang].slice(1), 16);   // 夜間看得見：布色比名牌記號亮約 12%（美術 12/14）
      const put = (geo, color, x, y, z) => {
        geo = geo.toNonIndexed(); geo.translate(x, y, z); geo.rotateY(-0.35); geo.translate(c.x, 0.3, c.z);
        const k = lin(color), n = geo.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.deleteAttribute('uv'); parts.push(geo);
      };
      put(new THREE.BoxGeometry(0.05, PH, 0.05), WOOD, X0 - BW / 2, PH / 2, Z0);
      put(new THREE.BoxGeometry(0.05, PH, 0.05), WOOD, X0 + BW / 2, PH / 2, Z0);
      put(new THREE.BoxGeometry(BW + 0.12, 0.04, 0.04), WOOD, X0, PH - 0.03, Z0);
      const gap = 0.02, pw = (BW - 0.06 - gap * 2) / 3, L = PH * 0.42, JIT = [0.02, -0.03, 0.01];
      for (let i = -1; i <= 1; i++) {
        const ph = L + JIT[i + 1], band = L * 0.18, x = X0 + i * (pw + gap), top = PH - 0.05;
        put(new THREE.PlaneGeometry(pw, ph - band, 2, 3), cloth, x, top - (ph - band) / 2, Z0 + 0.03);
        put(new THREE.PlaneGeometry(pw, band, 2, 1), WASHI, x, top - ph + band / 2, Z0 + 0.03);
      }
    });
    let n = 0; parts.forEach(g => n += g.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    parts.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * 0.22;'); };   // 夜間也看得見：發出布色約 22% 的光（美術 12/14；不增 dc、不增三角形）
    return new THREE.Mesh(geo, mat);
  }
  function labelSprite(text, sub, opts) {
    opts = opts || {};
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    const font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    g.font = `700 44px ${font}`;
    const subPx = opts.subPx || 32;
    if (opts.maxW) { const fit = (t, f) => { g.font = f; if (g.measureText(t).width <= opts.maxW) return t; let x = t; while (x.length > 1 && g.measureText(x + '…').width > opts.maxW) x = x.slice(0, -1); return x + '…'; };
      text = fit(text, `700 44px ${font}`); if (sub) sub = fit(sub, `500 ${subPx}px ${font}`); g.font = `700 44px ${font}`; }
    const w1 = g.measureText(text).width;
    g.font = `500 ${subPx}px ${font}`;
    const w2 = sub ? g.measureText(sub).width + (opts.mark ? 52 : 0) : 0;   // NOREN_v1：記號 40 寬＋空 12
    const W = Math.ceil(Math.max(w1, w2) + 48), H = sub ? 120 : 76;
    cv.width = W; cv.height = H;
    g.fillStyle = opts.bg || 'rgba(255,255,255,0.92)'; roundRect(g, 2, 2, W - 4, H - 4, 22); g.fill();
    g.fillStyle = opts.color || '#5b3a6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 44px ${font}`; g.fillText(text, W / 2, sub ? 40 : H / 2);
    if (sub && opts.mark) {   // NOREN_v1：街名左邊的小記號，底色同暖簾、白字（同一張 canvas，不加貼圖）
      g.font = `500 ${subPx}px ${font}`; const tw = g.measureText(sub).width, x0 = W / 2 - (tw + 52) / 2;
      g.fillStyle = opts.mark.bg; roundRect(g, x0, 70, 40, 38, 8); g.fill();
      g.fillStyle = '#ffffff'; g.font = `700 28px ${font}`; g.fillText(opts.mark.ch, x0 + 20, 90);
      g.font = `500 ${subPx}px ${font}`; g.fillStyle = '#8a6a7a'; g.textAlign = 'left'; g.fillText(sub, x0 + 52, 89); g.textAlign = 'center';
    } else if (sub) { g.font = `500 ${subPx}px ${font}`; g.fillStyle = '#8a6a7a'; g.fillText(sub, W / 2, 88); }
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if (CM) tex.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false })); sp.userData.lbl = { text, sub, color: opts.color };   // PLACE_PICK_v1
    const k = (opts.scale || 1) * 0.012;
    sp.scale.set(W * k, H * k, 1); sp.renderOrder = 10;
    if (opts.px) { sp.material.sizeAttenuation = false; sp.userData.px = opts.px; sp.userData.ar = W / H; sp.renderOrder = 12; fitFlat(sp); }   // FAM_LANES_v1
    return sp;
  }
  function avatarSprite(emoji, imgSrc) {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); if (CM) tex.encoding = THREE.sRGBEncoding;
    const drawBase = () => { g.clearRect(0, 0, N, N); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 6, 0, Math.PI * 2); g.fill();
      g.lineWidth = 10; g.strokeStyle = '#5b3a6b'; g.stroke(); };
    drawBase();
    g.font = `${N * 0.6}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!/\p{Extended_Pictographic}/u.test(emoji || '')) g.fillStyle = '#4a3322';   // AVATAR_LD_v1：插畫代號認不得時畫名字首字，不能用底圓的白色
    drawEmoji(g, emoji, N / 2, N / 2 + 10);
    if (imgSrc) {
      const im = new Image();
      im.onload = () => { drawBase(); g.save(); g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 12, 0, Math.PI * 2); g.clip();
        g.drawImage(im, 12, 12, N - 24, N - 24); g.restore(); tex.needsUpdate = true; };
      im.src = imgSrc;
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
    sp.scale.set(1.7, 1.7, 1);
    return sp;
  }

  // ---------- 建築 ----------
  function makeBuilding(kind, subj) {
    const grp = new THREE.Group();
    const wall = wallMat, roof = std(ROOF[subj]);
    const house = (x, z, s) => {
      const b = new THREE.Mesh(bx(0.42 * s, 0.34 * s, 0.42 * s), wall);
      b.position.set(x, 0.17 * s, z);
      const r = new THREE.Mesh(new THREE.ConeGeometry(0.36 * s, 0.3 * s, 4), roof);
      r.position.set(x, 0.34 * s + 0.15 * s, z); r.rotation.y = Math.PI / 4;
      grp.add(b, r);
    };
    if (kind === 'house') house(0, 0, 1);
    else if (kind === 'community') { house(-0.22, -0.15, 0.85); house(0.24, -0.12, 0.85); house(0, 0.24, 0.85); }
    else if (kind === 'tower') {
      const t = new THREE.Mesh(bx(0.5, 1.5, 0.5), std(0xf7f1e5));
      t.position.y = 0.75;
      const cap = new THREE.Mesh(bx(0.56, 0.12, 0.56), roof); cap.position.y = 1.56;
      for (let i = 0; i < 4; i++) {
        const w = new THREE.Mesh(bx(0.52, 0.06, 0.52), std(P1C.sora_78)); w.position.y = 0.35 + i * 0.3; grp.add(w);
      }
      grp.add(t, cap);
    } else if (kind === 'castle') {
      const stone = std(0xf7f1e5);
      const base = new THREE.Mesh(bx(0.9, 0.6, 0.9), stone); base.position.y = 0.3; grp.add(base);
      [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(([x, z]) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 8), stone); c.position.set(x, 0.47, z);
        const cn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 8), roof); cn.position.set(x, 1.12, z);
        grp.add(c, cn);
      });
      const keep = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.2, 8), stone); keep.position.y = 0.6;
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 8), roof); top.position.y = 1.45;
      grp.add(keep, top);
    }
    return grp;
  }
  function buildingsFor(points) {
    let n = Math.floor(points / 2); const list = [];
    TIERS.forEach(([kind, size]) => { const c = Math.floor(n / size); n %= size; for (let i = 0; i < c; i++) list.push(kind); });
    return list;
  }

  // ---------- 場景 ----------
  function districtPos(i) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    return new THREE.Vector3(Math.cos(a) * 7.2, 0, Math.sin(a) * 7.2);
  }
  // 在一個扇形（或整圈）裡產生建築位置，由內而外
  function slots(center, a0, a1, count) {
    const out = [];
    for (let ring = 0; out.length < count && ring < 6; ring++) {
      const r = 1.35 + ring * 0.75;
      const span = a1 - a0, cap = Math.max(1, Math.floor(span * r / 0.85));
      for (let k = 0; k < cap && out.length < count; k++) {
        const a = a0 + span * (k + 0.5) / cap;
        out.push(new THREE.Vector3(center.x + Math.cos(a) * r, 0.3, center.z + Math.sin(a) * r));
      }
    }
    return out;
  }

  // FAM3D_REMOUNT_v1：地板、頭像錨點、台座、小巷分隔線；每次 mount 發現 layout.off 和上次建的不同就重建（家人互訪：自己的島和別人的島開的區不一樣）
  function buildPlates() {
    if (plateLayer) { const old = new Set(Object.keys(plates).map(k => plates[k])); popping = popping.filter(q => !old.has(q.m)); root.remove(plateLayer); drop(plateLayer); }
    plateLayer = new THREE.Group(); root.add(plateLayer);
    plates = {}; anchors = {};
    SUBJECTS.forEach((s, i) => {
      const c = districtPos(i);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.75, 0.3, 6), std(isOff(s) ? P1C.suna_84_2 : PLATE[s]));
      plate.position.set(c.x, 0.2, c.z); if (!isOff(s)) plate.userData.subject = s; plateLayer.add(plate); plates[s] = plate;
      if (isOff(s)) return;   // 家人島還沒用到的區：只有一塊空地
      if (laneOf(s) && !famLanes()) {           // 三條小巷的分隔線
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + k * (Math.PI * 2 / 3) + Math.PI / 3;
          const line = new THREE.Mesh(bx(2.5, 0.04, 0.08), std(P1C.white_100));
          line.position.set(c.x + Math.cos(a) * 2.25, 0.37, c.z + Math.sin(a) * 2.25); line.rotation.y = -a; plateLayer.add(line);
        }
      }
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.5, 12), std(P1C.kinari_97_5));
      ped.position.set(c.x, 0.6, c.z); ped.userData.subject = s; plateLayer.add(ped);
      anchors[s] = new THREE.Vector3(c.x, 2.0, c.z);
    });
    plateOff = JSON.stringify(LY().off || []);
  }

  function buildStatic() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(P1C.umi_91);
    scene.fog = new THREE.Fog(P1C.umi_91, 45, 90);
    hemi = new THREE.HemisphereLight(P1C.white_100, 0x8fae80, 0.55); scene.add(hemi);
    sun = new THREE.DirectionalLight(P1C.kinari_97, 0.6); sun.position.set(10, 20, 8); scene.add(sun);
    if (HQ) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -19; sc.right = sc.top = 19; sc.near = 1; sc.far = 70; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; }
    moon = new THREE.DirectionalLight(0x9fb4ff, 0); moon.position.set(-12, 18, -6); scene.add(moon);
    wallMat = std(P1C.kinari_97_5);

    root = new THREE.Group(); scene.add(root);
    // 海（v2.22）：細格子的海面，在 animateSea 裡起伏；岸邊一圈浪花；海面高度跟著潮汐
    const WS = HQ ? 120 : 64;
    water = new THREE.Mesh(new THREE.PlaneGeometry(170, 170, WS, WS), std(P1C.sora_70_2, { roughness: 0.32, metalness: 0.05 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -0.6; root.add(water);
    { const p = water.geometry.attributes.position, amp = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)); amp[i] = d < 14 ? 0 : 0.3 + 0.7 * Math.min(1, (d - 15) / 10); }
      water.userData.amp = amp; }
    foam = new THREE.Mesh(new THREE.RingGeometry(1, 1.04, 128, 1), new THREE.MeshBasicMaterial({ color: P1C.white_100, transparent: true, opacity: 0.6, depthWrite: false }));
    lin(foam.material.color); foam.rotation.x = -Math.PI / 2; root.add(foam);
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(14.2, 15, 0.8, 40), std(P1C.hinoki_82)); sand.position.y = -0.4; root.add(sand);
    grassMat = std(P1C.moegi_74_2);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.4, 0.5, 40), grassMat); grass.position.y = -0.05; root.add(grass);
    floatBg = null;

    buildPlates();   // FAM3D_REMOUNT_v1

    // 樹（固定亂數，每次都長在同樣的位置）
    const rand = rng(20270515);
    leafMats = [std(P1C.wakatake_67_3), std(P1C.wakatake_74), std(P1C.wakatake_67_3)];
    let ti = 0;
    for (let i = 0; i < 46; i++) {
      const a = rand() * Math.PI * 2, r = 4 + rand() * 8.6;
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      if (SUBJECTS.some((s, j) => p.distanceTo(districtPos(j)) < 4.1)) continue;
      if (GARDEN_SLOTS.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 0.9) || Math.hypot(HUT.x - p.x, HUT.z - p.z) < 1.2 || Math.hypot(BOOK.x - p.x, BOOK.z - p.z) < 1.3 || Math.hypot(FERRY.x - p.x, FERRY.z - p.z) < 1.4 || Math.hypot(Math.cos(HALL.a) * HALL.r - p.x, Math.sin(HALL.a) * HALL.r - p.z) < 1.5) continue;
      if (SUBJECTS.some((s, j) => MARK_SLOTS.some(([mr, da]) => { const a = -Math.PI / 2 + j * (Math.PI * 2 / 5) + da; return Math.hypot(Math.cos(a) * mr - p.x, Math.sin(a) * mr - p.z) < 0.9; }))) continue;
      const h = 0.7 + rand() * 0.6;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 5), std(P1C.tsuchi_49_2)); trunk.position.set(p.x, 0.4, p.z);
      rand(); const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, h, 6), leafMats[ti++ % 3]); leaf.position.set(p.x, 0.6 + h / 2, p.z);
      root.add(trunk, leaf);
    }
    // 中央碼頭廣場
    const dock = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 24), std(P1C.plum_light_86_2)); dock.position.y = 0.15; root.add(dock);

    buildSky();
    homeLayer = new THREE.Group(); root.add(homeLayer);
    walkLayer = new THREE.Group(); root.add(walkLayer);
    lightLayer = new THREE.Group(); root.add(lightLayer);
    buildLayer = new THREE.Group(); root.add(buildLayer);
    linkLayer = new THREE.Group(); root.add(linkLayer);
    gardenLayer = new THREE.Group(); root.add(gardenLayer);
    bookLayer = new THREE.Group(); root.add(bookLayer);
    ferryLayer = new THREE.Group(); root.add(ferryLayer);
    yataiLayer = new THREE.Group(); root.add(yataiLayer);
    hallLayer = new THREE.Group(); root.add(hallLayer);
    isletLayer = new THREE.Group(); root.add(isletLayer);
    markLayer = new THREE.Group(); root.add(markLayer);
  }

  // ---------- 天色與天氣：跟著台北的時間和天氣 ----------
  function buildSky() {
    // 星星
    const sg = new THREE.BufferGeometry(), sp = [], r = rng(7);
    for (let i = 0; i < 400; i++) {
      const a = r() * Math.PI * 2, e = 0.15 + r() * 1.3, d = 85;
      sp.push(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d);
    }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: P1C.white_100, size: 0.7, sizeAttenuation: true, fog: false, transparent: true })); lin(stars.material.color);
    stars.visible = false; scene.add(stars);
    // 雨
    const rg = new THREE.BufferGeometry(), rp = [];
    for (let i = 0; i < 900; i++) {
      const x = (r() - 0.5) * 36, y = r() * 22, z = (r() - 0.5) * 36;
      rp.push(x, y, z, x - 0.05, y - 0.6, z);
    }
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
    rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: P1C.umi_88_2, transparent: true, opacity: 0.55 })); lin(rain.material.color);
    rain.visible = false; scene.add(rain);
    // 雲
    clouds = new THREE.Group();
    const cm = std(P1C.white_100, { transparent: true, opacity: 0.92 }); cloudMat0 = cm;
    for (let i = 0; i < 7; i++) {
      const c = new THREE.Group(), n = 3 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.8, 0), cm);
        b.position.set(k * 1.1 - n * 0.5, r() * 0.5, (r() - 0.5) * 0.8); c.add(b);
      }
      // 雲永遠在島的另一邊（跟著鏡頭轉），飄在遠處的天空，不會擋住街道
      c.userData.a = -Math.PI / 2 - 1.2 + (i / 7) * 2.4; c.userData.d = 30 + r() * 8;
      c.position.y = 5 + r() * 3; c.scale.setScalar(1.8);
      c.userData.speed = 0.15 + r() * 0.2; clouds.add(c);
    }
    clouds.userData.mat = cm; clouds.visible = false; scene.add(clouds);
    // 季節飄落物：花瓣、楓葉（白天）或螢火蟲（夏天晚上）；v2.30 從 140 片減到 60 片，停住的時候不顯示（散在草地上看起來很亂）
    const fg = new THREE.BufferGeometry(), fp = [];
    for (let i = 0; i < 60; i++) fp.push((r() - 0.5) * 26, 2 + r() * 8, (r() - 0.5) * 26);
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    seasonFx = new THREE.Points(fg, new THREE.PointsMaterial({ color: P1C.sakura_80_3, size: 0.22, transparent: true, opacity: 0.9 })); lin(seasonFx.material.color);
    seasonFx.visible = false; scene.add(seasonFx);
  }
  // 二十四節氣的景色：grass 草地、leaves 三種樹葉、fx 飄落物（petal 花瓣、maple 楓葉、firefly 螢火蟲）
  const SEASONS = {
    立春: { grass: P1C.moegi_75_3, leaves: [P1C.wakatake_67_3, 0xf2c6cf, P1C.wakatake_74] }, 雨水: { grass: P1C.moegi_77, leaves: [P1C.wakatake_67_3, P1C.sakura_80_3, P1C.wakatake_74], fx: 'petal' },
    驚蟄: { grass: P1C.moegi_79, leaves: [P1C.sakura_80_3, P1C.sakura_88_2, P1C.wakatake_74], fx: 'petal' }, 春分: { grass: P1C.moegi_79, leaves: [P1C.sakura_80_3, P1C.sakura_88_2, 0xf0a9bf], fx: 'petal' },
    清明: { grass: P1C.moegi_77_2, leaves: [P1C.sakura_80_3, P1C.wakatake_74, P1C.sakura_88_2], fx: 'petal' }, 穀雨: { grass: P1C.moegi_75, leaves: [P1C.wakatake_72, P1C.moegi_79_5, P1C.sakura_80_3] },
    立夏: { grass: 0x8cc56c, leaves: [P1C.wakatake_65_2, P1C.wakatake_72, P1C.wakatake_65_2] }, 小滿: { grass: 0x8cc56c, leaves: [P1C.wakatake_61, 0x6fb36a, P1C.wakatake_61] },
    芒種: { grass: 0x8cc56c, leaves: [P1C.wakatake_60, P1C.wakatake_67_3, P1C.wakatake_60], fx: 'firefly' }, 夏至: { grass: P1C.moegi_70_10, leaves: [P1C.wakatake_60, P1C.wakatake_67_3, P1C.wakatake_60], fx: 'firefly' },
    小暑: { grass: P1C.moegi_70_10, leaves: [P1C.wakatake_58_2, P1C.wakatake_66, P1C.wakatake_58_2], fx: 'firefly' }, 大暑: { grass: 0x8cc56c, leaves: [P1C.wakatake_58_2, P1C.wakatake_66, P1C.wakatake_58_2] },
    立秋: { grass: 0x8cc56c, leaves: [P1C.wakatake_63, P1C.wakatake_69, P1C.wakatake_63] }, 處暑: { grass: 0x8cc56c, leaves: [P1C.wakatake_63_4, P1C.moegi_70_6, 0xc9b24a] },
    白露: { grass: 0x8cc56c, leaves: [P1C.wakatake_63_4, 0xd9a03a, P1C.moegi_70_6] }, 秋分: { grass: 0x8cc56c, leaves: [0xd9a03a, P1C.wakatake_69, 0xd9a03a] },
    寒露: { grass: 0xa4b468, leaves: [0xc8452d, 0xd9a03a, 0x6fb36a], fx: 'maple' }, 霜降: { grass: 0xa9b06a, leaves: [0xc8452d, P1C.yamabuki_68_2, 0xc8452d], fx: 'maple' },
    立冬: { grass: 0xa2ac70, leaves: [0xb5603a, 0x8aa070, 0xd98a3d], fx: 'maple' }, 小雪: { grass: 0x9ea878, leaves: [P1C.matcha_55_2, P1C.ishi_62_2, 0xb5603a] },
    大雪: { grass: 0x99a47c, leaves: [P1C.matcha_55_2, P1C.ishi_62_2, P1C.matcha_55_2] }, 冬至: { grass: P1C.ishi_65, leaves: [P1C.matcha_55_2, P1C.ishi_62_2, 0xd94a5a] },
    小寒: { grass: P1C.ishi_65, leaves: [P1C.matcha_55_2, P1C.ishi_62_2, 0xe85a7a] }, 大寒: { grass: 0x95a37c, leaves: [P1C.matcha_55_2, P1C.ishi_62_2, P1C.sakura_80_3] }
  };
  function setSeason(term) {
    const t = SEASONS[term]; seasonNow = term;
    if (!t || !grassMat) return;
    lin(grassMat.color.setHex(t.grass));
    leafMats.forEach((m, i) => lin(m.color.setHex(t.leaves[i])));
    seasonFx.userData.kind = t.fx || null;
    lin(seasonFx.material.color.setHex(t.fx === 'maple' ? 0xc8452d : t.fx === 'firefly' ? 0xf6f08a : 0xf2c6cf));
    seasonFx.material.size = t.fx === 'firefly' ? 0.16 : 0.22;
    showSeasonFx();
    if (gardenLayer && ctx) { buildGarden(); tagRedo = true; }   // TAG_ORPHAN_v1
  }
  function showSeasonFx() {
    if (!seasonFx) return;
    const k = seasonFx.userData.kind, night = envNow.phase === 'night', wet = envNow.weather === 'rain' || envNow.weather === 'storm';
    seasonFx.visible = !!k && !wet && !CALM && (k === 'firefly' ? night : !night);   // v2.30.2：她想保留楓葉，但葉子不落地（見 animateSky）
  }
  const SKY = { dawn: P1C.suna_84, day: P1C.umi_91, dusk: P1C.hinoki_73_3, night: P1C.kon_15 };
  const GREY = { dawn: 0xb9aaa4, day: P1C.ishi_73_3, dusk: 0x9c8f92, night: 0x151b28 };
  function setEnvironment(e) {
    envNow = Object.assign({ phase: 'day', weather: 'clear' }, e || {});
    if (!scene) return;
    const ph = envNow.phase, w = envNow.weather, wet = w === 'rain' || w === 'storm';
    const sky = new THREE.Color(SKY[ph]);
    if (w === 'cloudy') sky.lerp(new THREE.Color(GREY[ph]), 0.35);
    if (wet || w === 'fog') sky.lerp(new THREE.Color(GREY[ph]), w === 'storm' ? 0.85 : 0.65);
    scene.background = sky;
    lin(scene.fog.color.copy(sky));
    scene.fog.near = w === 'fog' ? 18 : wet ? 30 : 45; scene.fog.far = w === 'fog' ? 50 : wet ? 75 : 90;
    const night = ph === 'night', dim = wet ? 0.7 : w === 'cloudy' ? 0.88 : 1;
    hemi.intensity = { dawn: 0.45, day: 0.55, dusk: 0.42, night: 0.3 }[ph] * dim * 0.7;   // v2.22：線性光照下天光調弱、太陽加強，影子和層次才出得來
    lin(hemi.color.setHex(night ? 0x8090c0 : P1C.white_100));
    sun.intensity = { dawn: 0.45, day: 0.6, dusk: 0.45, night: 0 }[ph] * (wet ? 0.4 : dim) * 1.7;
    lin(sun.color.setHex(ph === 'dawn' ? P1C.hinoki_84 : ph === 'dusk' ? P1C.kaki_74 : P1C.kinari_97));
    sun.position.set(ph === 'dawn' ? 18 : ph === 'dusk' ? -18 : 10, ph === 'day' ? 20 : 7, 8);
    moon.intensity = night ? 0.45 : 0;
    lin(water.material.color.setHex(night ? P1C.ai_29 : wet ? P1C.mizu_55 : P1C.sora_70_2));
    // 晚上和陰暗時房子亮燈
    lin(wallMat.emissive.setHex(night ? P1C.daidai_78 : wet && ph !== 'day' ? P1C.daidai_78 : P1C.black_0));
    wallMat.emissiveIntensity = night ? 0.8 : 0.35;
    homeLayer && homeLayer.children.forEach(c => { if (c.userData.glass) c.userData.glass.emissiveIntensity = night || (wet && ph !== 'day') ? 0.9 : 0; });
    bookLayer && bookLayer.children.forEach(c => { if (c.userData.glass) c.userData.glass.emissiveIntensity = night || (wet && ph !== 'day') ? 0.9 : 0.15; });
    ferryLayer && ferryLayer.children.forEach(c => { if (c.userData.glass) c.userData.glass.emissiveIntensity = night || (wet && ph !== 'day') ? 0.9 : 0.15; });
    yataiLayer && yataiLayer.children.forEach(c => { if (c.userData.glass) c.userData.glass.emissiveIntensity = night || ph === 'dusk' || wet ? 1.2 : 0.35; });
    // 音樂廳：這週有藝文紀錄才亮大玻璃，亮度比燈塔（1.4）弱；門燈晚上一定亮
    hallLayer && hallLayer.children.forEach(c => { if (c.userData.glass) c.userData.glass.emissiveIntensity = c.userData.lit && (night || (wet && ph !== 'day')) ? 0.6 : c.userData.lit && ph === 'dusk' ? 0.35 : 0.04;
      if (c.userData.door) c.userData.door.emissiveIntensity = night || (wet && ph !== 'day') ? 0.7 : 0; });
    if (lamp) lamp.emissiveIntensity = night ? 1.4 : ph === 'dusk' || wet ? 0.9 : 0.4;
    if (beam) beam.visible = night || ph === 'dusk' || w === 'fog';
    stars.visible = night && !wet && w !== 'fog';
    stars.material.opacity = w === 'cloudy' ? 0.4 : 1;
    rain.visible = wet;
    clouds.visible = w !== 'clear' || ph === 'day';
    lin(clouds.userData.mat.color.setHex(wet ? 0x7d8794 : night ? P1C.ai_36 : P1C.white_100));
    if (container) container.style.background = '#' + sky.getHexString();
    foam.userData.base = night ? 0.28 : wet ? 0.75 : 0.55;
    if (renderer) renderer.toneMappingExposure = (CM ? { dawn: 0.62, day: 0.58, dusk: 0.62, night: 0.75 } : { dawn: 0.75, day: 0.7, dusk: 0.75, night: 0.85 })[ph] * (wet ? 1.15 : 1);   // 白天光最強，曝光調低才不會一片淡
    shadowDirty = true;
    showSeasonFx();
    if (BG() !== 'sea') floatEnv(ph, w);
  }
  // 浮島（家人島）：島底下倒過來的岩塊＋幾顆小石頭；宇宙加行星和星星，天空加雲海
  let floatLayer = null, floatBg = null;
  function applyBg() {   // 換背景不用重新整理：拿掉舊的浮島，重新對鏡頭
    if (floatBg === BG()) return;
    if (floatBg) framed = false;
    floatBg = BG();
    if (floatLayer) { root.remove(floatLayer); drop(floatLayer); floatLayer = null; }
    if (stars.userData.seaMat) stars.material = stars.userData.seaMat;   // 宇宙的星星換過材質，回來先換回去
    if (!stars.userData.seaGeo) stars.userData.seaGeo = stars.geometry;
    if (stars.geometry !== stars.userData.seaGeo) stars.geometry.dispose();
    stars.geometry = stars.userData.seaGeo; stars.material.size = 0.7;
    water.visible = foam.visible = floatBg === 'sea';
    if (controls) controls.maxDistance = 50;
    if (floatBg !== 'sea') buildFloat();
    if (mainIsle) { dropMainIsle(); buildMainIsle(); }
  }
  function buildFloat() {
    floatLayer = new THREE.Group(); root.add(floatLayer);
    const rock = std(P1C.gray_59), dark = std(P1C.gray_49), r = rng(31);
    const under = new THREE.Mesh(new THREE.ConeGeometry(15, 14, 14, 3), rock); under.rotation.x = Math.PI; under.position.y = -7.8; floatLayer.add(under);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(5, 6, 8), dark); tip.rotation.x = Math.PI; tip.position.y = -16.5; floatLayer.add(tip);
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = 17 + r() * 9, sz = 0.5 + r() * 1.1;
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), i % 2 ? rock : dark);
      b.position.set(Math.cos(a) * d, -2 - r() * 6, Math.sin(a) * d); floatLayer.add(b);
      if (sz > 1) { const g = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.9, sz * 0.9, 0.2, 7), grassMat); g.position.set(b.position.x, b.position.y + sz * 0.75, b.position.z); floatLayer.add(g); }
    }
    if (BG() === 'space') {
      const planet = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), std(0xc9a273, { roughness: 1 }));
      planet.position.set(-12, 20, -75); floatLayer.add(planet);
      floatLayer.add(moodRing(planet.position));   // 行星環（和以前一樣的形狀、顏色）＋天の川光帶＋流星，一個網格
      const moonB = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), std(0xcfe8f3)); moonB.position.set(24, 14, -70); floatLayer.add(moonB);
      // 宇宙：上下四周都有星星；沿用原本那一個星星 Points，只換形狀（1,100 顆，工程顧問上限 1,500）
      const sg = new THREE.BufferGeometry(), sp = Array.from(stars.userData.seaGeo.attributes.position.array);
      for (let i = 0; i < 700; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, d = 90 + r() * 15, c = Math.sqrt(1 - u * u); sp.push(Math.cos(a) * c * d, u * d, Math.sin(a) * c * d); }
      const n0 = sp.length / 3, ms = [];   // 每顆星：相位（單雙數相反）、大小倍數、是不是天の川的暗星
      for (let i = 0; i < n0; i++) ms.push(i % 2 ? Math.PI : 0, 1, 0);
      const rm = rng(19), [mu, mv, mw] = MW_BASIS;   // 天の川：沿一條斜跨天空的大圓撒 320 顆暗星（只在氣氛開著時看得到）
      for (let i = 0; i < 320; i++) { const t = rm() * Math.PI * 2, off = (rm() + rm() + rm() - 1.5) * 9, c = Math.cos(t) * 100, sn = Math.sin(t) * 100;
        sp.push(mu.x * c + mv.x * sn + mw.x * off, mu.y * c + mv.y * sn + mw.y * off, mu.z * c + mv.z * sn + mw.z * off); ms.push(rm() * Math.PI * 2, 0.55, 1); }
      sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('ms', new THREE.Float32BufferAttribute(ms, 3));
      stars.geometry = sg; stars.material = moodStarMat(); stars.material.size = 1.0;
    } else {
      const cm = std(P1C.white_100, { transparent: true, opacity: 0.95 }), pos = [], ctr = [], o = new THREE.Object3D();
      for (let i = 0; i < 26; i++) {   // 雲海 26 朵併成一個網格（位置、大小的亂數順序和以前一樣）
        const a = (i / 26) * Math.PI * 2 + r() * 0.2, d = i % 3 ? 19 + r() * 22 : 32 + r() * 12;   // 和島一樣高的雲放遠一點，不擋住島
        const g = new THREE.IcosahedronGeometry(3 + r() * 3, 0), y = i % 3 ? -6 - r() * 3 : -1 + r() * 3;
        o.position.set(Math.cos(a) * d, y, Math.sin(a) * d); o.scale.set(1.6, 0.5, 1.2); o.updateMatrix(); g.applyMatrix4(o.matrix);
        pos.push(...g.attributes.position.array); ctr.push(o.position.clone()); g.dispose();
      }
      // 半透明裡最先畫（renderOrder -1）：燈塔光束、遠處的雲這些在它前面的，照樣疊在雲海上
      const mid = ctr.reduce((a, c) => a.add(c), new THREE.Vector3()).multiplyScalar(1 / ctr.length);   // 頂點存相對 26 朵質心的座標（數值小、捨入才和各自的網格一樣），網格放在質心
      for (let i = 0; i < pos.length; i += 3) { pos[i] -= mid.x; pos[i + 1] -= mid.y; pos[i + 2] -= mid.z; }
      ctr.forEach(c => c.sub(mid));
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.computeVertexNormals();
      sg.setIndex(Array.from({ length: 26 * 60 }, (_, i) => i));
      const sea = new THREE.Mesh(sg, cm); sea.position.copy(mid); sea.userData.ctr = ctr; sea.onBeforeRender = cloudSort; sea.renderOrder = -1;
      const pivot = new THREE.Group(); pivot.add(sea); floatLayer.add(pivot); floatLayer.userData.cloudSea = pivot;   // 整組繞島轉用 pivot（在島中心）
      floatLayer.userData.cloudMat = cm;
      floatLayer.userData.kasumi = buildKasumi(); floatLayer.add(floatLayer.userData.kasumi);
    }
    floatLayer.traverse(o => { o.raycast = () => {}; });   // 岩塊、雲海、行星都點不到，不會擋住剪影和小島
  }
  // ---------- 背景氣氛（美術 11/1 樣稿）：霞、雲海流動、星星眨眼、天の川、流星、行星環慢轉 ----------
  // 「減少動態效果」或 FpsGuard 降級時全部不做，畫面和沒有氣氛時逐像素一樣；都點不到、不給獎勵、不計任何東西
  const MW_BASIS = (() => {   // 天の川那條大圓的座標：從浮島的預設鏡頭看過去斜跨天空（固定不動）
    const dv = new THREE.Vector3(0, -3, 0).sub(new THREE.Vector3(0, 9, 26).normalize().multiplyScalar(52)).normalize();
    const w = new THREE.Vector3().crossVectors(dv, new THREE.Vector3(1, 0.9, 0).normalize()).normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(w).normalize(), v = new THREE.Vector3().crossVectors(w, u);
    return [u, v, w];
  })();
  const MOOD_V = new THREE.Vector2(), SORT_M = new THREE.Matrix4(), SORT_V = new THREE.Vector3(), SORT_Z = [];
  function cloudSort(renderer, scene, cam, geometry) {   // 併成一個網格的雲海每幀照遠近排 index（半透明：遠的先畫），和 26 個各自的網格畫出來一樣
    const ctr = this.userData.ctr, idx = geometry.index.array; let same = true;
    SORT_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld);
    for (let i = 0; i < ctr.length; i++) { const z = SORT_V.copy(ctr[i]).applyMatrix4(SORT_M).z; if (!SORT_Z[i]) SORT_Z[i] = { i, z }; else SORT_Z[i].z = z; }
    SORT_Z.sort((a, b) => b.z - a.z || a.i - b.i);
    for (let k = 0; k < SORT_Z.length; k++) if (idx[k * 60] !== SORT_Z[k].i * 60) { same = false; break; }
    if (same) return;
    for (let k = 0; k < SORT_Z.length; k++) { const b = SORT_Z[k].i * 60; for (let j = 0; j < 60; j++) idx[k * 60 + j] = b + j; }
    geometry.index.needsUpdate = true;
  }
  let moodT = 0, moodWas = null, meteorT = -1, meteorNext = 30 + Math.random() * 30;
  const MET = { from: new THREE.Vector3(), dir: new THREE.Vector3(), side: new THREE.Vector3(), head: new THREE.Vector3() };
  function moodOn() { return !CALM && floatBg && floatBg !== 'sea' && !(window.FpsGuard && FpsGuard.level() > 0); }
  // 霞：三條橫長條（一個網格、一張貼圖），每幀改 12 個頂點
  const KASUMI = [{ y: -3.2, d: 17, w: 23, ph: 0, sp: 1 }, { y: -6, d: 20, w: 31, ph: 2.2, sp: 0.8 }, { y: -11, d: 15, w: 19.5, ph: 4.1, sp: 1.15 }];   // 美術 11/2 複檢：半徑收到 17／20／15（寬度等比例），從島緣底下的崖面前飄過、不高過島頂
  function buildKasumi() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
    // 霞的樣子（爸爸 11/2：要自然一點，不要像兩個橢圓物體在動）：三十個橫向拉長的大柔光團沿著帶子撒，中間密、兩端疏，沒有硬輪廓；上下各 25%、左右各 15% 淡出
    const rr = rng(5);
    for (let i = 0; i < 30; i++) {   // 三十個橫向拉長（1.6:1）的大柔光團，單個較淡、靠疊加出濃淡，團和團連成一片橫著飄的霧（美術 11/2）
      const x = 20 + rr() * 472, yc = 48 + (rr() - 0.5) * 44 * (1 - Math.abs(x - 256) / 320), rad = 18 + rr() * 30;
      g.save(); g.translate(x, yc); g.scale(1.6, 1); const rg = g.createRadialGradient(0, 0, 0, 0, 0, rad); rg.addColorStop(0, 'rgba(255,255,255,0.51)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.255)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rad, 0, 7); g.fill(); g.restore(); }
    g.globalCompositeOperation = 'destination-in'; let gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.25, 'rgba(0,0,0,1)'); gr.addColorStop(0.75, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 96);
    gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.15, 'rgba(0,0,0,1)'); gr.addColorStop(0.85, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 96);
    const tex = new THREE.CanvasTexture(c), geo = new THREE.BufferGeometry(), uv = [], idx = [];
    for (let i = 0; i < 3; i++) { uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(36), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.renderOrder = 2; m.frustumCulled = false; m.visible = false; return m;
  }
  function kasumiStep(m, t) {
    const p = m.geometry.attributes.position.array;
    KASUMI.forEach((b, i) => {
      const a = b.ph + t * (Math.PI * 2 / 90) * b.sp, cx = Math.cos(a) * b.d, cz = Math.sin(a) * b.d, cy = b.y + Math.sin(t * 0.3 + b.ph) * 0.4;
      const ry = Math.atan2(camera.position.x - cx, camera.position.z - cz), rx = Math.cos(ry) * b.w / 2, rz = -Math.sin(ry) * b.w / 2, h = b.w * 96 / 512 / 2;
      p.set([cx - rx, cy - h, cz - rz, cx + rx, cy - h, cz + rz, cx + rx, cy + h, cz + rz, cx - rx, cy + h, cz - rz], i * 12);
    });
    m.geometry.attributes.position.needsUpdate = true;
  }
  // 星星：和 PointsMaterial 一樣的畫法，多了每顆一個相位的眨眼和天の川暗星；關著時（twinkle 0）和以前逐像素一樣
  function moodStarMat() {
    if (stars.userData.moodMat) return stars.userData.moodMat;
    const base = stars.userData.seaMat || (stars.userData.seaMat = stars.material);
    const m = new THREE.ShaderMaterial({ transparent: true, fog: false,
      uniforms: { diffuse: { value: base.color }, dim: { value: lin(new THREE.Color(0xece4f0)) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 300 }, time: { value: 0 }, twinkle: { value: 0 } },
      vertexShader: ['attribute vec3 ms; uniform float size, scale, time, twinkle; varying float vA, vDim;',
        'void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;',
        '  float k = 0.8 + 0.2 * sin(time * 1.5707963 + ms.x); vA = ms.z > 0.5 ? 0.7 * twinkle : mix(1.0, k, twinkle); vDim = ms.z;',
        '  gl_PointSize = size * ms.y * (scale / -mvPosition.z); }'].join('\n'),
      fragmentShader: ['uniform vec3 diffuse, dim; uniform float opacity; varying float vA, vDim;',
        'void main() { if (vA < 0.004) discard; gl_FragColor = vec4(mix(diffuse, dim, vDim), opacity * vA);',
        '  #include <tonemapping_fragment>', '  #include <encodings_fragment>', '}'].join('\n') });
    m.size = 1.0;
    stars.onBeforeRender = r => { const u = m.uniforms; u.size.value = m.size * r.getPixelRatio(); u.scale.value = r.getSize(MOOD_V).y * 0.5; u.opacity.value = m.opacity; };
    stars.userData.moodMat = m; return m;
  }
  // 行星環＋天の川光帶＋流星：一個網格、頂點色帶 alpha。頂點順序：光帶 147、環 98、流星 4；index 順序：環、光帶、流星（關著時 drawRange 只畫環）
  function moodRing(at) {
    const pos = [], col = [], idx = [], [mu, mv, mw] = MW_BASIS, bc = [200 / 255, 210 / 255, 1];
    for (let j = 0; j < 3; j++) for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2, c = Math.cos(t) * 98, sn = Math.sin(t) * 98, y = (j - 1) * 8;   // 半高 8（工程顧問 11/2：13 時 4× 降速 fps 掉 6.7～8%，是填色量；美術接受）
      pos.push(mu.x * c + mv.x * sn + mw.x * y - at.x, mu.y * c + mv.y * sn + mw.y * y - at.y, mu.z * c + mv.z * sn + mw.z * y - at.z); col.push(bc[0], bc[1], bc[2], j === 1 ? 0.26 : 0); }
    const rc = lin(new THREE.Color(0xfff1c2)), R0 = 147;
    for (let j = 0; j < 2; j++) for (let i = 0; i <= 48; i++) { pos.push(0, 0, 0); col.push(rc.r, rc.g, rc.b, 0.55); }
    for (let i = 0; i < 4; i++) { pos.push(0, -500, 0); col.push(1, 250 / 255, 230 / 255, 0); }
    for (let j = 0; j < 1; j++) for (let i = 0; i < 48; i++) { const a = R0 + i + 49 * j, b = R0 + i + 49 * (j + 1), c = R0 + i + 1 + 49 * (j + 1), d = R0 + i + 1 + 49 * j; idx.push(a, b, d, b, c, d); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 48; i++) { const a = i + 49 * j, b = i + 49 * (j + 1); idx.push(a, b, a + 1, b, b + 1, a + 1); }
    idx.push(R0 + 98, R0 + 99, R0 + 100, R0 + 98, R0 + 100, R0 + 101);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, fog: false }));   // 和以前的環一樣會寫深度：環後面的星星不會透出來
    m.position.copy(at); m.userData.at = at.clone(); m.userData.rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.2, 0.3, 0));
    floatLayer.userData.ring = m; ringSet(m, 0, false); return m;
  }
  const RING_V = new THREE.Vector3();
  function ringSet(m, rz, all) {   // 環的 98 個頂點（和 RingGeometry(12, 17, 48, 1) 一樣的點，轉了 rz）；all：連流星那 4 個頂點一起上傳
    const p = m.geometry.attributes.position, a = p.array, rot = m.userData.rot;
    for (let j = 0; j < 2; j++) for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2 + rz, r = 12 + j * 5, k = (147 + i + 49 * j) * 3;
      RING_V.set(r * Math.cos(t), r * Math.sin(t), 0).applyMatrix4(rot); a[k] = RING_V.x; a[k + 1] = RING_V.y; a[k + 2] = RING_V.z; }
    p.updateRange.offset = 147 * 3; p.updateRange.count = (all ? 102 : 98) * 3; p.needsUpdate = true;
  }
  function meteorSet(m, show) {   // 流星的 4 個頂點：頭兩個、尾兩個；alpha 頭亮尾透明
    const p = m.geometry.attributes.position.array, c = m.geometry.attributes.color, k = 245 * 3, kc = 245 * 4;
    if (!show) { for (let i = 0; i < 12; i += 3) { p[k + i] = 0; p[k + i + 1] = -500; p[k + i + 2] = 0; } c.array[kc + 3] = c.array[kc + 7] = 0; }
    else { const t = Math.min(meteorT, 1), al = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85, H = MET.head.copy(MET.from).addScaledVector(MET.dir, t * 26).sub(m.userData.at), S = MET.side;
      p.set([H.x + S.x, H.y + S.y, H.z + S.z, H.x - S.x, H.y - S.y, H.z - S.z, H.x - S.x - MET.dir.x * 13, H.y - S.y - MET.dir.y * 13, H.z - S.z - MET.dir.z * 13, H.x + S.x - MET.dir.x * 13, H.y + S.y - MET.dir.y * 13, H.z + S.z - MET.dir.z * 13], k);
      c.array[kc + 3] = c.array[kc + 7] = al; }
    c.updateRange.offset = kc; c.updateRange.count = 16; c.needsUpdate = true;
  }
  function meteorFire() {   // 在鏡頭看得到的天空裡，從左上往右下劃過（不經過島的正上方中央）
    const fw = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3();
    camera.getWorldDirection(fw); rt.crossVectors(fw, camera.up).normalize(); up.crossVectors(rt, fw).normalize();
    MET.from.copy(camera.position).addScaledVector(fw, 70).addScaledVector(rt, -17.5 + Math.random() * 11.7).addScaledVector(up, 15.2 + Math.random() * 4.7);   // 鏡頭前 70（光帶半徑 98 的裡面），樣稿的 120 等比例縮小
    MET.dir.copy(rt).addScaledVector(up, -0.45 - Math.random() * 0.2).normalize(); MET.side.crossVectors(fw, MET.dir).normalize().multiplyScalar(0.2); meteorT = 0;
  }
  function moodStep(dt) {
    if (!floatLayer) return;
    const on = moodOn(), U = floatLayer.userData;
    if (on !== moodWas || U.moodBg !== floatBg) {   // 開關切換、或剛換了背景：先全部回到「現在」的樣子
      moodWas = on; U.moodBg = floatBg; moodT = 0; meteorT = -1;
      if (U.cloudSea) U.cloudSea.rotation.y = 0;
      if (U.kasumi) U.kasumi.visible = on;
      if (U.ring) { ringSet(U.ring, 0, true); meteorSet(U.ring, false); U.ring.geometry.setDrawRange(0, on ? Infinity : 288);
        U.ring.geometry.boundingSphere = on ? new THREE.Sphere(U.ring.userData.at.clone().negate(), 130) : new THREE.Sphere(new THREE.Vector3(), 17); }   // 關著時和以前的環一樣會被視錐剔除
      if (stars.userData.moodMat) { stars.userData.moodMat.uniforms.twinkle.value = on ? 1 : 0; stars.userData.moodMat.uniforms.time.value = 0; }
    }
    if (!on) return;
    moodT += dt; const t = moodT;
    if (U.cloudSea) U.cloudSea.rotation.y = t * (Math.PI * 2 / 600);   // 雲海約 10 分鐘一圈
    if (U.kasumi) kasumiStep(U.kasumi, t);
    if (stars.userData.moodMat) stars.userData.moodMat.uniforms.time.value = t;
    if (U.ring) {
      if (meteorT < 0) { meteorNext -= dt; if (meteorNext <= 0) { meteorFire(); meteorNext = 30 + Math.random() * 30; } }
      else { meteorT += dt; }
      ringSet(U.ring, t * 0.02, meteorT >= 0);
      if (meteorT >= 0) { meteorSet(U.ring, meteorT < 1); if (meteorT >= 1) meteorT = -1; }
    }
  }
  window.__i3dMoodFire = () => { if (moodOn() && floatLayer && floatLayer.userData.ring) meteorFire(); };   // 測試用：馬上來一顆流星
  let fixLayer = null;
  function floatFix() {   // 在 mount／setWeek 之後跑一次（不在每一幀）
    if (fixLayer) { root.remove(fixLayer); drop(fixLayer); fixLayer = null; }
    if (floatBg === 'sea' || !floatBg) { if (capeFoam) capeFoam.visible = true; floats.forEach(f => { f.visible = true; }); return; }
    fixLayer = new THREE.Group(); root.add(fixLayer);
    if (capeFoam) capeFoam.visible = false;
    floats.forEach(f => { f.visible = false; });
    const rock = std(P1C.gray_59), under = (a, r, rad, h) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 9), rock); m.rotation.x = Math.PI; m.position.set(Math.cos(a) * r, -0.85 - h / 2, Math.sin(a) * r); fixLayer.add(m); };
    if (LY().light !== false) under(CAPE, 14.6, 2.6, 3.5);
    (ctx.islets || []).forEach(it => { const a = ISLET_A[it.slot]; if (a != null) under(a, ISLET_R, 3.8, 4.5); });
    if (ctx.ferry && ctx.ferry.far !== false) under(FERRY.a, 34, 5, 5.5);
    fixLayer.traverse(o => { o.raycast = () => {}; });   // 岩塊點不到，點擊穿過去給上面的島
  }
  const SPACE = { dawn: 0x1a1640, day: 0x141a3a, dusk: 0x1d1538, night: 0x0b0e22 };
  function floatEnv(ph, w) {
    if (BG() === 'space') {   // 宇宙沒有天氣：不下雨、沒有雲，星星一直都在
      const sky = new THREE.Color(SPACE[ph]);
      scene.background = sky; lin(scene.fog.color.copy(sky)); scene.fog.near = 90; scene.fog.far = 190;
      if (container) container.style.background = '#' + sky.getHexString();
      stars.visible = true; stars.material.opacity = 1; rain.visible = false; clouds.visible = false;
      if (seasonFx) seasonFx.visible = false;
      return;
    }
    // 天空：比海上的天色藍一點，雲海要看得到
    if (ph === 'day' && w === 'clear') { const sky = new THREE.Color(P1C.sora_82); scene.background = sky; lin(scene.fog.color.copy(sky)); if (container) container.style.background = '#9fd3f0'; }
    scene.fog.near = Math.max(scene.fog.near, 50); scene.fog.far = Math.max(scene.fog.far, 110);
    const cm = floatLayer && floatLayer.userData.cloudMat;
    if (cm) lin(cm.color.setHex(ph === 'night' ? P1C.ai_36 : ph === 'dusk' ? 0xf4c2a8 : ph === 'dawn' ? 0xf8d8c4 : P1C.white_100));
    const km = floatLayer && floatLayer.userData.kasumi && floatLayer.userData.kasumi.material;   // 霞：白天 washi 白、黃昏與黎明粉橘、晚上淡藍灰（美術 11/1）
    if (km) { lin(km.color.setHex(ph === 'night' ? 0x8e9ab8 : ph === 'dusk' || ph === 'dawn' ? 0xe9dcc4 : P1C.washi_99_2)); km.opacity = ph === 'night' ? 0.5 : 0.72; }
  }
  // 海浪與潮汐（v2.22）：海面用三組正弦波起伏，離岸越遠浪越大，下雨、颱風浪更大；岸邊的浪花一波一波湧上沙灘
  function animateSea(t) {
    if (!water || !water.visible) return;
    if (t - tideAt > 10 || !tideAt) { tideAt = t; water.userData.tide = tideNow(); }
    const w = envNow.weather, big = w === 'storm' ? 3 : w === 'rain' ? 1.8 : 1;
    const swell = Math.sin(t * 1.6);
    waterY = -0.6 + 0.17 * (water.userData.tide || 0);
    water.position.y = waterY;
    const p = water.geometry.attributes.position, amp = water.userData.amp, A = 0.11 * big;
    for (let i = 0; i < p.count; i++) {
      const a = amp[i]; if (!a) continue;
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, A * a * (Math.sin(x * 0.42 + t * 1.3) + 0.6 * Math.sin(y * 0.37 - t * 1.05) + 0.35 * Math.sin((x + y) * 0.8 + t * 2.1)));
    }
    p.needsUpdate = true;
    // 沙灘斜面：頂端半徑 14.2（y=0），每往下 0.8 半徑多 0.8；浪花貼在水線外側，跟著浪湧進退出
    const wy = waterY + 0.04 * swell;
    foam.position.y = wy + 0.02; foam.scale.setScalar(14.2 - wy + 0.12 * Math.sin(t * 1.6 + 1.2));
    foam.material.opacity = (foam.userData.base || 0.55) * (0.65 + 0.35 * (0.5 + 0.5 * swell));
    if (capeFoam && capeFoam.parent) { capeFoam.position.y = wy + 0.02; capeFoam.scale.setScalar(2.3 + (-0.02 - wy) / 0.78 * 0.3 + 0.06 * Math.sin(t * 1.6 + 1.2)); }
  }
  function animateSky(dt) {
    if (seasonFx && seasonFx.visible) {
      const p = seasonFx.geometry.attributes.position, fly = seasonFx.userData.kind === 'firefly', t = performance.now() / 1000;
      for (let i = 0; i < p.count; i++) {
        if (fly) { p.setY(i, 0.6 + 1.2 * (0.5 + 0.5 * Math.sin(t * 0.8 + i))); p.setX(i, p.getX(i) + Math.sin(t + i * 1.7) * dt * 0.4); continue; }
        let y = p.getY(i) - dt * 0.7;
        if (y < 2) y += 8;   // v2.30.2：飄到半空就回到上面，不會落在草地上看起來像垃圾
        p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 1.3 + i) * dt * 0.5);
      }
      p.needsUpdate = true;
      if (fly) seasonFx.material.opacity = 0.6 + 0.4 * Math.sin(t * 3);
    }
    if (rain && rain.visible) {
      const p = rain.geometry.attributes.position, speed = (envNow.weather === 'storm' ? 26 : 18) * dt;
      for (let i = 0; i < p.count; i += 2) {
        let y = p.getY(i) - speed;
        if (y < 0) y += 22;
        p.setY(i, y); p.setY(i + 1, y - 0.6);
      }
      p.needsUpdate = true;
    }
    if (clouds && clouds.visible) {
      clouds.rotation.y = Math.atan2(camera.position.x, camera.position.z);
      clouds.children.forEach(c => {
        c.userData.a += c.userData.speed * dt * 0.04;
        if (c.userData.a > -Math.PI / 2 + 1.2) c.userData.a -= 2.4;
        c.position.x = Math.cos(c.userData.a) * c.userData.d; c.position.z = Math.sin(c.userData.a) * c.userData.d;
      });
    }
    if (beam && beam.visible) beam.rotation.y += dt * 0.7;
    moodStep(dt);
    if (floats.length) { const t = CALM ? 0 : performance.now() / 1000; floats.forEach(f => { f.position.y = waterY + 0.05 + Math.sin(t * 1.2 + f.userData.phase) * 0.06; f.rotation.y = Math.sin(t * 0.4 + f.userData.phase) * 0.3; }); }
    // 雷雨偶爾閃電
    if (envNow.weather === 'storm') {
      if (flash <= 0 && Math.random() < dt * 0.15) flash = 0.35;
      if (flash > 0) { flash -= dt; hemi.intensity = flash > 0.2 || (flash > 0.05 && flash < 0.12) ? 1.6 : 0.35; if (flash <= 0) setEnvironment(envNow); }
    }
  }

  // 依週數計算每個分科的累積點數；week = null 代表全部
  function pointsUntil(week) {
    if (ctx.pointsUntil) return ctx.pointsUntil(week);
    const S = ctx.S, pts = {};
    const last = week == null ? S.weeks.length - 1 : week;
    S.items.forEach(it => {
      const g = S.grid[it.row] || [];
      for (let i = 0; i <= last && i < g.length; i++) {
        if (S.weeks[i].start > S.today) break;
        if (g[i] === 2) pts[it.subject] = (pts[it.subject] || 0) + 1;
        else if (g[i] === 1) pts[it.subject] = (pts[it.subject] || 0) + 0.5;
      }
    });
    return pts;
  }

  function buildDynamic(animateNew) {
    const old = new Map();
    buildLayer.children.forEach(m => old.set(m.userData.key, m));
    const keep = new Set();
    const pts = pointsUntil(weekIdx);
    const place = (subj, key, points, a0, a1, labelText, kindsIn) => {
      const kinds = kindsIn || buildingsFor(points);
      const pos = slots(districtPos(SUBJECTS.indexOf(subj)), a0, a1, kinds.length);
      kinds.forEach((kind, i) => {
        const k = `${key}:${i}:${kind}`; keep.add(k);
        if (old.has(k)) return;
        const b = makeBuilding(kind, subj);
        if (kindsIn && typeof bake === 'function') bake(b);   // FAM_LANES_v1：家人小巷的房子（她的島不走這裡）
        b.position.copy(pos[i]); b.userData.key = k; b.userData.subject = subj;
        b.rotation.y = (i * 1.3) % (Math.PI * 2);
        buildLayer.add(b);
        if (animateNew) { b.scale.setScalar(0.01); popping.push({ m: b, t: 0 }); }
      });
      if (labelText) {
        const lk = `label:${key}`; keep.add(lk);
        if (!old.has(lk)) {
          const mid = (a0 + a1) / 2, c = districtPos(SUBJECTS.indexOf(subj));
          const sp = labelSprite(labelText, null, { scale: 0.85 });
          sp.position.set(c.x + Math.cos(mid) * 3.2, 0.9, c.z + Math.sin(mid) * 3.2);
          sp.userData.key = lk; sp.userData.subject = subj; buildLayer.add(sp);
        }
      }
    };
    SUBJECTS.forEach(s => {
      if (isOff(s)) return;
      if (laneOf(s) && famLanes()) {   // FAM_LANES_v1
        const L = laneOf(s), n = L.length, c = districtPos(SUBJECTS.indexOf(s));
        const span = Math.PI * 2 / n, base = n === 2 ? Math.PI / 2 : -Math.PI * 5 / 6, gap = n === 2 ? 0.35 : 0.12;
        // 整個方向的點數決定蓋幾棟、多大，再照每條小巷的點數分下去：大的先分給還差最多的那條
        const SIZE = { castle: 80, tower: 20, community: 5, house: 1 }, rem = L.map(key => Math.floor((pts[key] || 0) / 2)), lists = L.map(() => []);
        buildingsFor(L.reduce((a, key) => a + (pts[key] || 0), 0)).forEach(kd => { let b = 0; rem.forEach((r, i) => { if (r > rem[b]) b = i; }); lists[b].push(kd); rem[b] -= SIZE[kd]; });
        L.forEach((key, i) => { if (!lists[i].length && (pts[key] || 0) >= 2) lists[i].push('house'); });   // 點數少的小巷也至少有一間小屋，不會空著
        laneLineSpec.push({ s, n, c, base, span });   // 分隔線：所有方向的合成一個網格，畫在島民頭像之前（工程顧問 10/30：少畫幾次）
        L.forEach((key, k) => {
          const a0 = base + k * span, a1 = a0 + span;
          place(s, key, 0, a0 + gap, a1 - gap, null, lists[k]);
          const info = ctx.laneInfo ? ctx.laneInfo(key) : { name: key, mate: '' };
          const tk = `ft:${key}:${n}:${k}:${info.name}:${info.mate || ''}`; keep.add(tk);
          if (!old.has(tk)) {
            const mid = (a0 + a1) / 2, grp = new THREE.Group();   // 三條同一規則：扇區外緣上方；疊到島民名牌時小巷名牌淡掉（美術複審 10/30）
            const full = labelSprite(info.name, info.mate || null, { subPx: 40, maxW: 352, px: info.mate ? 34 : 22 });
            const brief = labelSprite(info.name, null, { maxW: 352, px: 22 });
            full.userData.laneFull = true; brief.userData.laneBrief = true; full.renderOrder = brief.renderOrder = 9; grp.add(full, brief);
            grp.position.set(c.x + Math.cos(mid) * 3.45, 0.9, c.z + Math.sin(mid) * 3.45);
            grp.userData.key = tk; grp.userData.subject = s; grp.userData.laneTag = true; buildLayer.add(grp);
          }
        });
      } else if (laneOf(s)) {
        laneOf(s).forEach((sub, k) => {
          const a0 = -Math.PI / 2 + k * (Math.PI * 2 / 3) - Math.PI / 3, a1 = a0 + Math.PI * 2 / 3;
          const mate = ctx.roommate ? ctx.roommate(sub) : null;
          place(s, sub, pts[sub] || 0, a0 + 0.12, a1 - 0.12, (mate && mate.name) ? `${mate.name}（${sub}）` : sub);
        });
        // 綜合廣場（模卷、歷屆）放在島民旁邊的內圈
        const plaza = buildingsFor(pts[PLAZA[s]] || 0);
        const c = districtPos(SUBJECTS.indexOf(s));
        plaza.forEach((kind, i) => {
          const k = `${s}:plaza:${i}:${kind}`; keep.add(k);
          if (old.has(k)) return;
          const b = makeBuilding(kind, s), a = Math.PI / 2 + i * 0.9;
          b.position.set(c.x + Math.cos(a) * 0.95, 0.3, c.z + Math.sin(a) * 0.95); b.scale.setScalar(0.8);
          b.userData.key = k; b.userData.subject = s; buildLayer.add(b);
        });
      } else {
        place(s, s, pts[s] || 0, 0, Math.PI * 2, null);
      }
    });
    if (laneLineSpec.length) {   // FAM_LANES_v1：所有方向的小巷分隔線合成一個網格
      const lk = 'fl:' + laneLineSpec.map(o => o.s + o.n).join(','); keep.add(lk);
      if (!old.has(lk)) {
        const pos = [], nor = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), per = {};
        laneLineSpec.forEach(({ s, n, c, base, span }) => { per[s] = n;
          for (let k = 0; k < n; k++) { const a = base + k * span, g = new THREE.BoxGeometry(2.5, 0.04, 0.08).toNonIndexed();
            m4.compose(new THREE.Vector3(c.x + Math.cos(a) * 2.25, 0.37, c.z + Math.sin(a) * 2.25), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a), one); g.applyMatrix4(m4);
            pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.dispose(); } });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        const line = new THREE.Mesh(geo, std(P1C.white_100)); line.userData.key = lk; line.userData.laneLines = per; buildLayer.add(line);
      }
      laneLineSpec = [];
    }
    // 島民頭像與名牌
    walkList = null;   // WALK_v1：名牌重做後重新找會走的頭像
    SUBJECTS.forEach(s => {
      if (isOff(s)) return;
      const r = ctx.resident(s), gr = ctx.grade(s);
      const nl = ctx.laneLang ? ctx.laneLang(s) : '', k = `who:${s}:${r.name}:${gr || ''}:${r.emoji}:${ctx.imgOf(s) ? ctx.imgOf(s).length : 0}${nl ? ':' + nl : ''}`; keep.add(k);   // NOREN_v1
      if (old.has(k)) return;
      // AVATAR_LD_v1：插畫頭像當圖片畫進同一張 canvas（不加貼圖、不加 draw call）；認不得的代號畫名字首字
      const lds = ctx.ldSrc ? ctx.ldSrc(r.emoji) : (/^ld:(p(0[1-9]|[1-3]\d|4[0-6])|a(0[1-9]|1\d|2[0-3]))$/.test(r.emoji || '') ? 'avatars/' + r.emoji.slice(3) + '.webp' : '');
      const av = avatarSprite(/^ld:/.test(r.emoji || '') ? (Array.from(r.name || '')[0] || '🙂') : r.emoji, ctx.imgOf(s) || lds);
      av.position.copy(anchors[s]); av.userData.key = k; av.userData.subject = s; av.userData.avatar = true;
      const lb = labelSprite(r.name, `${ctx.subjIc && ctx.subjIc[s] ? ctx.subjIc[s] + ' ' : ''}${streetName(ctx.subjectName[s])}${gr ? '・' + gr : ''}`, { scale: 1.15, mark: NOREN_MARK[nl] || null });
      lb.position.set(anchors[s].x, anchors[s].y + 1.8, anchors[s].z); lb.userData.declutter = 1;
      const grp = new THREE.Group(); grp.add(av, lb); grp.userData.key = k; grp.userData.subject = s;
      buildLayer.add(grp);
    });
    carryBuild(keep, old);   // CARRY_v1
    { const nk = ctx.laneLang ? SUBJECTS.filter(s => !isOff(s) && ctx.laneLang(s)).map(s => s + ':' + ctx.laneLang(s)) : [];   // NOREN_v1
      if (nk.length) { const k = 'noren:' + nk.join(','); keep.add(k); if (!old.has(k)) { const m = norenMesh(nk.map(x => x.split(':'))); m.userData.key = k; buildLayer.add(m); } } }
    buildLayer.children.slice().forEach(m => { if (!keep.has(m.userData.key)) { buildLayer.remove(m); drop(m); } });
    laneTags = buildLayer.children.filter(m => m.userData.laneTag); laneFar = null; fitLaneTags(); laneDeclutter.mark();   // FAM_LANES_v1
    buildLinks();
    buildHome();
    buildWalk();
    buildLight();
    buildGarden();
    buildBook();
    buildFerry();
    buildYatai();
    buildHall();
    buildIslets();
    buildMarks();
  }

  // ---------- 植樹 ----------
  // 空地格：和 index.html 的 gardenSlot() 用同一個公式，改一邊就要改另一邊
  // 0–24 街與街之間的中線（由內往外）、25–34 外圈街道間兩側（Lv.5 開放）、35–39 外圈街道正前方（Lv.8 開放）
  const GARDEN_NEW = [[9.64, 1.10], [8.60, 4.70], [7.33, -7.28], [-2.33, 9.00], [-7.98, 5.69], [-4.70, -9.28]];   // PLANT1000_v1 主島新格 1000～1005（index.html 和 island3d.js 各一份，要一樣）
  function gardenSlot(i) {
    if (i >= 1000) { const q = GARDEN_NEW[i - 1000]; return q ? { x: q[0], z: q[1] } : null; }   // PLANT1000_v1
    if (i >= 40) { const s = Math.floor((i - 40) / 4), it = (ctx.islets || []).find(x => x.slot === s); return it ? isleTree(s, (i - 40) % 4, it.style) : null; }   // ISLET2_v1 小島
    const gap = j => -Math.PI / 2 + (j + 0.5) * (Math.PI * 2 / 5), dis = j => -Math.PI / 2 + j * (Math.PI * 2 / 5);
    let r, a;
    if (i < 25) { r = [4.8, 6.3, 7.8, 9.3, 10.8][Math.floor(i / 5)]; a = gap(i % 5); }
    else if (i < 35) { r = 12.1; a = gap((i - 25) % 5) + (i < 30 ? -0.16 : 0.16); }
    else { r = 12.2; a = dis(i - 35); }
    return { x: Math.cos(a) * r, z: Math.sin(a) * r };
  }
  const GARDEN_SLOTS = Array.from({ length: 40 }, (_, i) => gardenSlot(i));
  const HUT = { x: Math.cos(Math.PI / 10) * 3.2, z: Math.sin(Math.PI / 10) * 3.2 };   // 植木屋：碼頭右前方
  const BOOK = { x: Math.cos(Math.PI * 9 / 10) * 3.2, z: Math.sin(Math.PI * 9 / 10) * 3.2 };   // 獨立書店：碼頭左前方（和植木屋對稱）
  const YATAI = { a: Math.PI * 0.5 + 0.22, r: 12.2 };   // 島の屋台（v2.30.3）：島正前方的海邊（數學街和自然街之間），一打開就看得到
  const HALL = { a: Math.PI * 0.5, r: 3.3 };   // 音樂廳：碼頭廣場正前方（和植木屋、書店圍著廣場），直式手機一打開就看得到；海邊各街地標和步道都沒有空位
  const FERRY = { a: Math.PI * 0.9, x: Math.cos(Math.PI * 0.9) * 13.2, z: Math.sin(Math.PI * 0.9) * 13.2 };   // 智慧島渡船碼頭：島左前方的海邊（v2.24）
  const TERM_ORDER = ['立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種', '夏至', '小暑', '大暑',
    '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];

  // 一株植物：k 品種、ti 節氣（0＝立春…23＝大寒）、stage 0 小苗／1 小樹／2 長成
  function plantMesh(k, ti, stage) {
    const g = new THREE.Group();
    const S = (a, b) => a <= b ? ti >= a && ti <= b : ti >= a || ti <= b;   // 節氣區間，可以跨年（例如 19–1）
    const add = (geo, color, x, y, z, extra) => { const m = new THREE.Mesh(geo, std(color, extra)); m.position.set(x, y, z); g.add(m); return m; };
    const trunk = (h, r, c) => add(new THREE.CylinderGeometry(r * 0.7, r, h, 6), c || P1C.tsuchi_44_2, 0, h / 2, 0);
    const ball = (r, c, x, y, z) => add(new THREE.IcosahedronGeometry(r, 0), c, x, y, z);
    const dots = (n, r, c, R, y0, y1, seed) => { for (let i = 0; i < n; i++) { const a = i * 2.39 + (seed || 0), rr = R * (0.45 + 0.55 * ((i * 0.37) % 1));
      ball(r, c, Math.cos(a) * rr, y0 + (y1 - y0) * ((i * 0.61) % 1), Math.sin(a) * rr); } };
    const twigs = (h, c) => [[0.5, 0.3], [-0.6, -0.2], [0.1, 0.6]].forEach(([rz, rx]) => {
      const t = add(new THREE.CylinderGeometry(0.02, 0.035, 0.5, 4), c || P1C.kogecha_41, 0, h + 0.15, 0); t.rotation.set(rx, 0, rz); });
    const canopy = (c, y, sx, sy) => { const m = ball(0.55, c, 0, y, 0); m.scale.set(sx || 1, sy || 1, sx || 1);
      ball(0.38, c, 0.38 * (sx || 1), y - 0.08, 0.12); ball(0.38, c, -0.34 * (sx || 1), y - 0.05, -0.16); return m; };
    switch (k) {
      case 'hydrangea':   // 繡球花：芒種～小暑開藍紫色的花球
        if (S(19, 1)) { ball(0.22, 0x8a8a5a, 0, 0.18, 0); break; }
        ball(0.36, 0x6fb36a, 0, 0.3, 0); ball(0.26, 0x6fb36a, 0.25, 0.22, 0.1);
        if (S(8, 10)) [P1C.fuji_61_2, 0xa98ae0, 0x8fb8f0, 0xc79ae6, P1C.fuji_61_2].forEach((c, i) => { const a = i * 1.26; ball(0.15, c, Math.cos(a) * 0.3, 0.42 + (i % 2) * 0.1, Math.sin(a) * 0.3); });
        break;
      case 'cosmos':      // 波斯菊：白露～霜降一片粉白花田
        for (let i = 0; i < 9; i++) { const a = i * 2.39, rr = 0.12 + (i % 3) * 0.14, h = S(14, 17) ? 0.4 + (i % 3) * 0.08 : 0.18;
          const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
          add(new THREE.CylinderGeometry(0.012, 0.012, h, 3), P1C.moegi_65, x, h / 2, z);
          if (S(14, 17)) ball(0.07, [0xf4a6c6, P1C.white_100, 0xd9549a][i % 3], x, h, z); else ball(0.06, P1C.wakatake_72, x, h, z); }
        break;
      case 'sunflower':   // 向日葵：小滿～大暑
        for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.22, z = (i % 2) * 0.12, h = S(18, 4) ? 0.25 : 0.75 + i * 0.12;
          add(new THREE.CylinderGeometry(0.025, 0.03, h, 5), S(18, 4) ? 0x9a8a5a : P1C.wakatake_59_7, x, h / 2, z);
          if (S(7, 11)) { const f = add(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10), 0xf1c40f, x, h, z + 0.04); f.rotation.x = 1.2;
            const c = add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), 0x6b4a2b, x, h + 0.01, z + 0.06); c.rotation.x = 1.2; }
          else if (!S(18, 4)) ball(0.08, P1C.moegi_65, x, h, z); }
        break;
      case 'camellia':    // 山茶花（椿）：常綠，小雪～大寒開紅花
        ball(0.4, P1C.matcha_46, 0, 0.42, 0).scale.set(1, 1.2, 1); ball(0.28, P1C.matcha_46, 0.2, 0.75, 0.05);
        if (S(19, 23)) dots(7, 0.07, 0xd6334a, 0.38, 0.3, 0.9, 1);
        break;
      case 'bamboo':      // 竹子：全年常綠
        for (let i = 0; i < 5; i++) { const a = i * 1.3, x = Math.cos(a) * 0.18, z = Math.sin(a) * 0.18, h = 1.4 + (i % 3) * 0.25;
          add(new THREE.CylinderGeometry(0.035, 0.04, h, 5), 0x8cc56c, x, h / 2, z);
          ball(0.16, P1C.wakatake_59_7, x * 1.6, h, z * 1.6); }
        break;
      case 'kumquat':     // 金橘：常綠，冬至～立春結橘色果實（過年吉祥）
        trunk(0.3, 0.06); canopy(P1C.matcha_46, 0.6, 0.8, 0.9);
        if (S(21, 0)) dots(9, 0.06, 0xffb347, 0.42, 0.45, 0.85, 0.5);
        break;
      case 'sakura':      // 櫻花：驚蟄～清明滿樹粉紅
        trunk(0.8, 0.09, P1C.kogecha_35_2);
        if (S(19, 1)) { twigs(0.8); break; }
        canopy(S(2, 4) ? 0xf2c6cf : S(15, 18) ? 0xe0904a : P1C.wakatake_67_3, 1.05);
        if (S(2, 4)) dots(6, 0.09, P1C.white_100, 0.5, 0.85, 1.35);
        break;
      case 'maple':       // 楓樹：寒露～立冬紅葉
        trunk(0.75, 0.08, P1C.kogecha_35_2);
        if (S(19, 1)) { twigs(0.75); break; }
        { const c = S(16, 18) ? 0xc8452d : S(2, 4) ? P1C.moegi_79_5 : P1C.wakatake_63; canopy(c, 1.0);
          if (S(16, 18)) dots(5, 0.14, P1C.yamabuki_68_2, 0.45, 0.85, 1.25); }
        break;
      case 'tung':        // 油桐花：立夏～小滿白花（五月雪）
        trunk(0.85, 0.08);
        if (S(18, 1)) { twigs(0.85); break; }
        canopy(0x6fb36a, 1.1, 1.25, 0.7);
        if (S(6, 7)) dots(12, 0.08, P1C.white_100, 0.62, 1.0, 1.35, 2);
        break;
      case 'ginkgo':      // 銀杏：霜降～小雪金黃
        trunk(0.6, 0.08);
        if (S(20, 2)) { twigs(0.6); break; }
        add(new THREE.ConeGeometry(0.5, 1.3, 7), S(17, 19) ? 0xf1c40f : P1C.wakatake_69, 0, 1.15, 0);
        break;
      case 'pine':        // 黑松：常綠，冬天掛雪吊り
        { const t = add(new THREE.CylinderGeometry(0.06, 0.1, 1.1, 6), P1C.kogecha_35_2, 0.05, 0.55, 0); t.rotation.z = -0.18;
          [[0.25, 0.55, 0.42], [-0.15, 0.85, 0.34], [0.12, 1.15, 0.28]].forEach(([x, y, r]) => { const m = ball(r, 0x2f5a3a, x, y, 0); m.scale.set(1.3, 0.55, 1.1); });
          if (S(19, 1)) { add(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 4), 0xc9a273, 0, 0.95, 0);
            add(new THREE.ConeGeometry(0.75, 1.5, 10, 1, true), P1C.suna_81_4, 0, 1.15, 0, { wireframe: true }); } }
        break;
      case 'flame':       // 鳳凰木：芒種～小暑滿樹紅花（鳳凰花開，畢業季）
        trunk(0.9, 0.1);
        if (S(18, 2)) { canopy(0xa8b86a, 1.05, 1.1, 0.4).scale.multiplyScalar(0.8); break; }
        canopy(S(8, 10) ? P1C.shu_53 : P1C.moegi_65, 1.1, 1.5, 0.45);
        if (S(8, 10)) dots(8, 0.12, P1C.moegi_65, 0.7, 1.0, 1.2, 1); else if (S(11, 12)) dots(6, 0.1, P1C.shu_53, 0.7, 1.05, 1.25, 1);
        break;
    }
    g.scale.setScalar([0.4, 0.7, 1][stage] || 1);
    return bake(g);   // MERGE_v1
  }
  // 搬建物樣稿 v1：placeAt = { hut|book|yatai|hall: 小島 key }，沒有就是原位
  const BLD_Y = { sand: 0.17, pine: 0.05, port: 0.21, tea: 0.86, cane: 0.05 };
  const BLD_ROOF = { hut: 0.85, book: 1.8, yatai: 1.45, hall: 1.0 }, BLD_IC = { hut: '🌱', book: '📚', yatai: '🏮', hall: '🎼' };
  function placeMap() { return ctx.placeAt || {}; }   // PLACEAT_v2：她的 App、家人看她的島、訪客快照都由 ctx.placeAt 傳
  function movedTo(key) { const at = placeMap()[key]; const it = at && (ctx.islets || []).find(x => x.key === at); return it && ISLET_A[it.slot] != null ? it : null; }
  function movedHere(isle) { return Object.keys(BLD_FOOT).find(k => placeMap()[k] === isle && movedTo(k)) || null; }
  function clearPt(F, x, z) { return F && Math.abs(x) < F.hw + 1 && Math.abs(z - F.z) < F.hd + 1 ? [(x < 0 ? -1 : 1) * (F.hw + 1.05), z] : [x, z]; }   // 建物底座外擴 1 格內的布景往兩側推
  function placeObj(o, key, home) {
    const it = movedTo(key); if (!it) { home(); return null; }
    const a = ISLET_A[it.slot], F = bldFoot(key, it.style), q = isleXZ(a, 0, F.z), t = isleXZ(a, 0, -30), y = BLD_Y[it.style] || 0.05;
    o.position.set(q.x, y, q.z); o.lookAt(new THREE.Vector3(t.x, y, t.z)); o.userData.movedTo = it.key; return { x: q.x, z: q.z, y, s: F.s };
  }
  function signAt(layer, bk, x, z, face) {   // 原位小木牌；點了去那座小島（PLACEAT_v2）
    const g = new THREE.Group(), w = std(P1C.tsuchi_49_2), it = movedTo(bk); g.userData.islet = it.key;
    const post = new THREE.Mesh(bx(0.08, 0.6, 0.08), w); post.position.y = 0.3; g.add(post);
    const bd = new THREE.Mesh(bx(0.55, 0.3, 0.05), std(P1C.hinoki_71)); bd.position.y = 0.62; g.add(bd);
    g.position.set(x, 0.05, z); g.lookAt(new THREE.Vector3(face.x, 0.05, face.z)); layer.add(g);
    const bn = ({ hut: (ctx.garden && ctx.garden.name) || '植木屋', book: (ctx.book && ctx.book.name) || '獨立書店', yatai: (ctx.yatai && ctx.yatai.name) || '島の屋台', hall: (ctx.hall && ctx.hall.name) || '音樂廳' })[bk];
    const lb = labelSprite(bn + '搬到' + it.name + '了 →', null, { scale: 0.6, color: '#2f2a26' }); lb.position.set(x, 1.2, z); lb.userData.islet = it.key; lb.userData.zoomOnly = true; lb.visible = false; layer.add(lb);   // 拉近（和副標同一個門檻）才出字
  }
  function buildGarden() {
    const G = ctx.garden || null, ti = Math.max(0, TERM_ORDER.indexOf(seasonNow || ctx.season));
    const isl = (ctx.islets || []).map(it => [it.slot, it.style]), sig = JSON.stringify([G, ti, isl, placeMap()]);   // PLACEAT_v2_GLUE：搬家要重畫植木屋和樹格
    if (sig === gardenSig) return;
    gardenSig = sig;
    clearLayer(gardenLayer);
    if (!G) return;
    if (G.hut) {   // 植木屋：木造小棚、陶盆、綠色暖簾
      const hut = new THREE.Group(); hut.userData.garden = true;
      const box = (w, h, d, x, y, z, c) => { const b = new THREE.Mesh(bx(w, h, d), std(c)); b.position.set(x, y, z); hut.add(b); return b; };
      box(0.9, 0.55, 0.6, 0, 0.42, 0, P1C.hinoki_71);
      const roof = box(1.1, 0.06, 0.8, 0, 0.78, 0.05, P1C.fukamidori_43); roof.rotation.x = -0.18;
      box(0.4, 0.16, 0.02, 0, 0.6, 0.31, P1C.matcha_46);   // 暖簾
      box(0.9, 0.05, 0.25, 0, 0.3, 0.45, P1C.tsuchi_44_2);    // 店門口的花台
      [-0.3, 0, 0.3].forEach((x, i) => { box(0.12, 0.1, 0.12, x, 0.38, 0.45, P1C.kaki_51_2);
        const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), std([P1C.moegi_65, P1C.sakura_70, P1C.wakatake_69][i])); l.position.set(x, 0.5, 0.45); hut.add(l); });
      const hq = placeObj(hut, 'hut', () => { hut.position.set(HUT.x, 0.05, HUT.z); hut.lookAt(new THREE.Vector3(HUT.x * 2, 0.05, HUT.z * 2 + 2)); });
      if (hq) { signAt(gardenLayer, 'hut', HUT.x, HUT.z, { x: HUT.x * 2, z: HUT.z * 2 + 2 }); hut.scale.setScalar(hq.s); }
      bake(hut); gardenLayer.add(hut);   // MERGE_v1
      const lb = labelSprite('🌱 ' + (G.name || '植木屋'), null, { scale: 0.75, color: '#2f2a26' });
      lb.position.set(HUT.x, 1.55, HUT.z); lb.visible = !hq; lb.userData.garden = true; gardenLayer.add(lb);
    }
    (G.list || []).forEach(p => {
      const q = p.slot < 40 ? GARDEN_SLOTS[p.slot] : gardenSlot(p.slot); if (!q) return;
      const isle = p.slot >= 40 && p.slot < 1000;   // PLANT1000_v1 1000 以後是主島新格
      const m = plantMesh(p.k, ti, p.stage); if (isle) m.scale.setScalar(ISLET_TREE_S);   // 小島上的樹縮小，樹冠才不會超出沙灘
      m.position.set(q.x, isle ? isleGround(p.slot) : 0.2, q.z); m.rotation.y = (p.slot * 1.7) % (Math.PI * 2);
      m.userData.plant = p.id || String(p.slot);
      gardenLayer.add(m);
    });
  }

  // 獨立書店：台灣巷弄的兩層小街屋，藍白條紋遮雨棚、落地玻璃窗（晚上亮燈）、門口的書箱和招牌
  function buildBook() {
    const B = ctx.book || null, sig = JSON.stringify([B, placeMap().book || null, ctx.islets || []]);   // PLACEAT_v2
    if (sig === bookSig) return;
    bookSig = sig;
    clearLayer(bookLayer);
    if (!B) return;
    const shop = new THREE.Group(); shop.userData.book = true;
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(bx(w, h, d), m.isMaterial ? m : std(m)); b.position.set(x, y, z); shop.add(b); return b; };
    box(1.0, 1.1, 0.7, 0, 0.6, 0, P1C.suna_92_2);                    // 洗石子色的牆
    box(1.06, 0.06, 0.76, 0, 1.18, 0, P1C.kogecha_41);                // 二樓的簷
    box(0.3, 0.22, 0.02, -0.22, 0.92, 0.36, P1C.gray_52_2);          // 二樓小窗
    box(0.3, 0.22, 0.02, 0.22, 0.92, 0.36, P1C.gray_52_2);
    const glass = std(P1C.cream_95_3, { emissive: P1C.daidai_83, emissiveIntensity: 0.15 });
    box(0.56, 0.4, 0.02, -0.14, 0.37, 0.36, glass);             // 落地玻璃窗（晚上亮）
    box(0.56, 0.06, 0.06, -0.14, 0.15, 0.37, P1C.kogecha_34_2);
    box(0.2, 0.42, 0.03, 0.33, 0.36, 0.36, P1C.kogecha_34_2);           // 木門
    const awn = new THREE.Group();                              // 藍白條紋遮雨棚
    for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(bx(0.18, 0.03, 0.34), std(i % 2 ? P1C.washi_98_3 : P1C.mizu_46)); st.position.set(-0.45 + i * 0.18, 0, 0); awn.add(st); }
    awn.position.set(0, 0.68, 0.5); awn.rotation.x = 0.35; shop.add(awn);
    box(0.36, 0.14, 0.03, 0, 1.38, 0.2, P1C.washi_98_4);              // 屋頂招牌
    box(0.3, 0.12, 0.22, -0.2, 0.12, 0.56, P1C.hinoki_61_2);           // 門口的書箱
    [P1C.shu_45, P1C.kogane_81, P1C.wakatake_63_3, P1C.mizu_51_2].forEach((c, i) => box(0.05, 0.1, 0.16, -0.31 + i * 0.07, 0.22, 0.56, c));
    const bq = placeObj(shop, 'book', () => { shop.position.set(BOOK.x, 0.05, BOOK.z); shop.lookAt(new THREE.Vector3(BOOK.x * 2, 0.05, BOOK.z * 2 + 2)); });
    if (bq) signAt(bookLayer, 'book', BOOK.x, BOOK.z, { x: BOOK.x * 2, z: BOOK.z * 2 + 2 });
    shop.scale.setScalar(1.25); shop.userData.glass = glass;
    bake(shop);   // MERGE_v1
    bookLayer.add(shop);
    const lb = labelSprite('📚 ' + (B.name || '獨立書店'), B.sub || null, { scale: 0.75, color: '#2f2a26' });
    lb.position.set(BOOK.x, 1.95, BOOK.z); lb.visible = !bq; lb.userData.book = true; bookLayer.add(lb);
  }

  // ---------- 智慧島的渡船碼頭（v2.24） ----------
  // ctx.ferry = { open }：碼頭在島左前方的海邊（理化…和社會街之間的空隙，植樹空地格的外側），木棧橋伸進海裡、停一艘小渡船；
  // 遠方海上的霧裡看得到智慧島。點碼頭、渡船或木牌就呼叫 ctx.onFerry
  // 家人島的港口（10/27）：ctx.ferry 可再帶 label、sub（木牌的字）、far: false（不畫遠方的智慧島）；沒帶就照原本
  function buildFerry() {
    const F = ctx.ferry || null, sig = JSON.stringify(F);
    if (sig === ferrySig) return;
    ferrySig = sig;
    clearLayer(ferryLayer);
    ferryBoat = ferryShadow = null;
    if (!F) return;
    const pier = new THREE.Group(); pier.userData.ferry = true;
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m.isMaterial ? m : std(m)); o.position.set(x, y, z); pier.add(o); return o; };
    const plank = std(P1C.tsuchi_58_2), post = std(P1C.kogecha_39_2);
    for (let i = 0; i < 9; i++) add(bx(1.1, 0.07, 0.5), plank, 0, 0.18, -i * 0.52);   // 往海裡（-z）鋪
    for (let i = 0; i < 5; i++) [-0.52, 0.52].forEach(x => add(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 6), post, x, -0.2, -i * 1.05 - 0.3));
    // 岸邊的鳥居和木牌
    const red = std(P1C.shu_45);
    [-0.62, 0.62].forEach(x => add(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), red, x, 0.7, 0.5));
    add(bx(1.6, 0.09, 0.12), red, 0, 1.28, 0.5); add(bx(1.4, 0.07, 0.1), red, 0, 1.1, 0.5);
    add(bx(0.06, 0.6, 0.06), post, 0.95, 0.45, 0.3); add(bx(0.5, 0.3, 0.04), P1C.kinari_96_5, 0.95, 0.7, 0.32);
    // AIRSHIP_v1 飛船（11/20，美術 10/29、10/30）：數字照主島 mainisle3d.js port()：白吊艙、橘氣囊、兩根吊繩；吊艙一扇小窗沿用船艙的發光玻璃（晚上亮）
    const boat = new THREE.Group(); boat.userData.ferry = true;
    const sb = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(bx(w, h, d), m.isMaterial ? m : std(m)); o.position.set(x, y, z); boat.add(o); return o; };
    sb(0.42, 0.2, 0.7, P1C.white_100, 0, 0, 0);   // 吊艙
    const bal = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 4), std(P1C.kaki_61)); bal.scale.set(0.9, 0.75, 1.6); bal.position.y = 0.75; boat.add(bal);   // 氣囊
    [-0.15, 0.15].forEach(x => sb(0.03, 0.4, 0.03, P1C.tsuchi_49, x, 0.25, 0));   // 吊繩
    const glass = std(P1C.cream_95_3, { emissive: P1C.daidai_83, emissiveIntensity: 0.15 });
    glass.side = THREE.DoubleSide; const win = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), glass); win.position.set(0, 0.02, 0.355 + 0.01); win.castShadow = false; boat.add(win);   // 小窗 [0.2, 0.08, y 0.02, z 0.355]：和智慧島 AIRSHIP.win、主島同一組；一片平面貼在吊艙前緣（+2 三角形，工程顧問 10/30）
    sb(0.02, 0.7, 0.02, P1C.tsuchi_49, 0.18, -0.45, 0.3);   // 繫在棧橋盡頭的繩子
    boat.scale.setScalar(1.1); boat.position.set(-0.6, 1.1, -4.6); pier.add(boat); ferryBoat = boat;   // 棧橋左外側（和智慧島碼頭同一邊，美術 10/30）
    // 海上背景：水面一個不透明、比海略深的橢圓影子，看得出飛船浮著（顏色、高度每幀跟著海）
    const shade = std(0x6fb4d8, { roughness: 0.32, metalness: 0.05 });
    ferryShadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), shade); ferryShadow.rotation.x = -Math.PI / 2; ferryShadow.scale.set(1, 1.6, 1);
    ferryShadow.position.set(-0.6, -0.55, -4.6); ferryShadow.castShadow = ferryShadow.receiveShadow = false; pier.add(ferryShadow);
    pier.position.set(FERRY.x, 0, FERRY.z);
    pier.rotation.y = -FERRY.a - Math.PI / 2;   // -z 朝外海
    pier.userData.glass = glass;
    bake(boat, [glass]); bake(pier, [boat, ferryShadow]);   // MERGE_v1；飛船的影子跟著海變色，不合
    ferryLayer.add(pier);
    const lb = labelSprite(F.label || '🎈 飛船碼頭', F.sub != null ? F.sub : F.open ? '今日開航' : '今天的課上完了', { scale: 0.75, color: '#2f2a26' });
    lb.position.set(FERRY.x, 2.8, FERRY.z); lb.userData.ferry = true; ferryLayer.add(lb);   // AIRSHIP_v1：名牌留在岸邊（預設鏡頭看得到，美術 10/30），2.2 → 2.8，近看時不被氣囊擋住
    // 遠方霧裡的智慧島：小山丘、松樹、四間小屋的屋頂
    const far = new THREE.Group(); far.userData.ferry = true;
    const fa = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, std(c)); o.position.set(x, y, z); far.add(o); return o; };
    fa(new THREE.CylinderGeometry(4.2, 5, 1.2, 18), P1C.hinoki_82, 0, -0.3, 0); fa(new THREE.CylinderGeometry(3.6, 4.1, 0.8, 18), P1C.moegi_74_2, 0, 0.4, 0);
    fa(new THREE.ConeGeometry(2.4, 1.6, 10), P1C.moegi_79_3, 0, 1.4, 0);
    [[-2, 1.3, P1C.hinoki_60_4], [1.9, 1.1, P1C.nezumi_34], [-1.2, -2, P1C.shu_45], [1.4, -1.8, P1C.plum_light_91_2]].forEach(([x, z, c]) => { fa(bx(0.9, 0.6, 0.8), P1C.kinari_93_2, x, 1.1, z); fa(new THREE.ConeGeometry(0.75, 0.5, 4), c, x, 1.65, z).rotation.y = Math.PI / 4; });
    [[0, 2.6], [-0.8, 2.1], [0.9, 2.3]].forEach(([x, y]) => fa(new THREE.ConeGeometry(0.45, 1.3, 6), P1C.matcha_46, x, y, -0.3));
    far.position.set(Math.cos(FERRY.a) * 34, 0, Math.sin(FERRY.a) * 34); bake(far); if (F.far !== false) ferryLayer.add(far);
    setEnvironment(envNow);
  }

  // ---------- 島の屋台（v2.30.3）----------
  // ctx.yatai = { name }：碼頭邊的小攤子（日本屋台＋台灣夜市攤）：木頭攤車、紅白條紋暖簾、兩盞紅燈籠（晚上亮）、兩張小板凳；點它呼叫 ctx.onYatai
  function buildYatai() {
    const Y = ctx.yatai || null, sig = JSON.stringify([Y, placeMap().yatai || null, ctx.islets || []]);   // PLACEAT_v2
    if (sig === yataiSig) return;
    yataiSig = sig;
    clearLayer(yataiLayer);
    if (!Y) return;
    const cart = new THREE.Group(); cart.userData.yatai = true;
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(bx(w, h, d), m.isMaterial ? m : std(m)); b.position.set(x, y, z); cart.add(b); return b; };
    const wood = std(0x8a5a2c), dark = std(P1C.kogecha_34_2);
    box(1.1, 0.5, 0.55, 0, 0.35, 0, wood);                  // 攤車
    box(1.2, 0.06, 0.7, 0, 0.63, 0.06, P1C.hinoki_77_2);           // 檯面
    [-0.5, 0.5].forEach(x => box(0.06, 0.75, 0.06, x, 1.0, -0.2, dark));   // 柱子
    const roof = box(1.35, 0.06, 0.85, 0, 1.4, 0.02, 0xa33a2a); roof.rotation.x = -0.15;
    // YATAI_SEASON_v1 屋台季節外觀（美術 10/31）：Y.season＝winter／newyear／spring／null。暖簾只換顏色；季節擺設一次一組（每組 ≤300 三角形），
    // 和攤車同一種材質，bake 後併進同一個網格，draw call 不變。燈籠照舊單獨一組。季節由 index.html 的 yataiSeason() 決定，全列島同一套
    const NOREN = { winter: [0x3f7fa8, P1C.washi_99_2], newyear: [P1C.yamabuki_70, P1C.washi_99_2], spring: [0xf4a7b9, P1C.washi_99_2] }[Y.season] || [P1C.shu_45, P1C.washi_98_3];
    for (let i = 0; i < 6; i++) box(0.17, 0.2, 0.02, -0.43 + i * 0.172, 1.25, 0.38, NOREN[i % 2]);   // 暖簾（平常紅白）
    yataiDeco(Y.season, cart);
    const glow = std(0xff8a65, { emissive: 0xff5a36, emissiveIntensity: 0.35 });
    [-0.62, 0.62].forEach(x => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), glow); l.scale.y = 1.3; l.position.set(x, 1.15, 0.36); cart.add(l); });
    [[-0.32, 0.78], [0.32, 0.78]].forEach(([x, z]) => { box(0.22, 0.04, 0.22, x, 0.3, z, P1C.hinoki_71); box(0.05, 0.28, 0.05, x, 0.14, z, dark); });   // 小板凳
    [[0.25, 0.04, P1C.washi_98_3], [-0.2, 0.05, P1C.shu_53]].forEach(([x, r, c]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.08, 10), std(c)); b.position.set(x, 0.7, 0.1); cart.add(b); });   // 檯面上的碗
    const p = new THREE.Vector3(Math.cos(YATAI.a) * YATAI.r, 0.05, Math.sin(YATAI.a) * YATAI.r);
    const yq = placeObj(cart, 'yatai', () => { cart.position.copy(p); cart.lookAt(new THREE.Vector3(p.x * 2, 0.05, p.z * 2)); });
    if (yq) signAt(yataiLayer, 'yatai', p.x, p.z, { x: p.x * 2, z: p.z * 2 });   // 正面朝海、朝鏡頭 cart.scale.setScalar(1.1);
    cart.userData.glass = glow;
    bake(cart);   // MERGE_v1
    yataiLayer.add(cart);
    const lb = labelSprite('🏮 ' + (Y.name || '島の屋台'), Y.sub || null, { scale: 0.75, color: '#2f2a26' });
    lb.position.set(p.x, 2.35, p.z); lb.visible = !yq; lb.userData.yatai = true; yataiLayer.add(lb);
    setEnvironment(envNow);
  }

  // YATAI_SEASON_v1 季節擺設：winter 竹籃裡三顆柚子（檯面左邊）、newyear 一對小門松（攤車兩側地上；暖簾山吹與白）、spring 插一枝櫻花的小瓶（檯面中間，兩個碗之間）
  function yataiDeco(season, cart) {
    const put = (geo, c, x, y, z, rx, rz) => { const m = new THREE.Mesh(geo, std(c)); m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; cart.add(m); return m; };
    if (season === 'winter') {
      put(new THREE.CylinderGeometry(0.17, 0.12, 0.09, 8), 0xc9a273, -0.42, 0.7, 0.14);   // 竹籃
      [[-0.48, 0.1], [-0.36, 0.11], [-0.42, 0.21]].forEach(([x, z], i) => put(new THREE.SphereGeometry(0.075, 7, 5), 0xf1c40f, x, 0.79 + (i === 2 ? 0.03 : 0), z));   // 柚子
      put(new THREE.ConeGeometry(0.035, 0.1, 4), P1C.matcha_46, -0.38, 0.89, 0.22, 0, -1.1);   // 葉子
    } else if (season === 'newyear') {
      [-0.72, 0.72].forEach(x => {
        put(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 8), P1C.hinoki_71, x, 0.07, 0.42);   // 根元的草蓆
        [[0, 0.5], [-0.045, 0.4], [0.045, 0.34]].forEach(([dx, h]) => put(new THREE.CylinderGeometry(0.03, 0.03, h, 6), 0x8cc56c, x + dx, 0.14 + h / 2, 0.42 + (dx ? 0.025 : -0.02)));   // 竹（三根，高低不同）
        put(new THREE.ConeGeometry(0.12, 0.16, 6), P1C.matcha_46, x, 0.2, 0.42);   // 松
      });
    } else if (season === 'spring') {
      put(new THREE.CylinderGeometry(0.05, 0.07, 0.18, 8), 0xe9dcc4, 0.02, 0.75, 0.16);   // 小瓶
      put(new THREE.CylinderGeometry(0.01, 0.012, 0.3, 4), P1C.cha_28, 0.05, 0.95, 0.16, 0, -0.3);   // 枝
      put(new THREE.CylinderGeometry(0.008, 0.01, 0.18, 4), P1C.cha_28, -0.04, 0.94, 0.16, 0, 0.8);
      [[0.1, 1.08], [0.15, 1.0], [0.07, 0.95], [0.02, 1.04], [-0.09, 0.98], [0.17, 1.09], [0.06, 1.12], [-0.13, 1.0], [0.13, 0.9]].forEach(([x, y], i) => put(new THREE.IcosahedronGeometry(0.048, 0), i % 3 ? 0xf2c6cf : P1C.white_100, x, y, 0.16 + (i % 3 - 1) * 0.04));   // 花
    }
  }

  // ---------- 音樂廳----------
  // ctx.hall = { name, sub, lit }：東京文化會館風的清水模現代音樂廳：邊緣往上翹的大屋頂、整片玻璃、四根柱子、門前小廣場；
  // lit＝這週有藝文紀錄（晚上大玻璃亮）。點它呼叫 ctx.onHall。三角形數少：只有方塊和 4 根圓柱，同材質合併後只有 4 個網格
  function buildHall() {
    const H = ctx.hall || null, sig = JSON.stringify([H, placeMap().hall || null, ctx.islets || []]);   // PLACEAT_v2
    if (sig === hallSig) return;
    hallSig = sig;
    clearLayer(hallLayer);
    if (!H) return;
    const g = new THREE.Group(); g.userData.hall = true;
    const con = std(0xa9a59c), dk = std(P1C.nezumi_34);
    const glass = std(0xcfe3ea, { emissive: P1C.daidai_83, emissiveIntensity: 0.04 }), door = std(P1C.cream_95_3, { emissive: P1C.daidai_78, emissiveIntensity: 0 });
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(bx(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    box(1.8, 0.7, 1.1, 0, 0.4, 0, glass);                       // 一樓整片玻璃
    for (let k = -4; k <= 4; k++) box(0.03, 0.7, 0.03, k * 0.2, 0.4, 0.56, dk);   // 玻璃的直框
    box(0.3, 0.42, 0.03, 0, 0.26, 0.57, door);                  // 大門（晚上亮）
    box(1.1, 0.5, 0.7, 0.1, 1.0, -0.1, con);                    // 屋頂上的廳（大廳的量體）
    box(1.0, 0.12, 0.02, 0.1, 1.1, 0.26, glass);                 // 大廳正面的一條高窗（從上面看得到，晚上跟著亮）
    box(2.5, 0.1, 1.8, 0, 0.78, 0, con);                        // 大屋頂
    [0.9, -0.9].forEach(z => { const e = box(2.5, 0.22, 0.12, 0, 0.86, z, con); e.rotation.x = z > 0 ? -0.5 : 0.5; });   // 往上翹的屋簷
    [1.25, -1.25].forEach(x => { const e = box(0.12, 0.22, 1.8, x, 0.86, 0, con); e.rotation.z = x > 0 ? 0.5 : -0.5; });
    [-1.0, -0.35, 0.35, 1.0].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), con); c.position.set(x, 0.38, 0.75); g.add(c); });
    box(2.2, 0.04, 0.6, 0, 0.02, 1.05, con);         // 門前的小廣場
    // 同材質的方塊合併成一個網格，一種材質只畫一次（工程顧問 10/27：draw call 增加不超過 6 個）
    const byMat = new Map();
    g.children.slice().forEach(m => { m.updateMatrix(); const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      if (!byMat.has(m.material)) byMat.set(m.material, []); byMat.get(m.material).push(geo); g.remove(m); });
    byMat.forEach((list, mat) => {
      const n = list.reduce((a, x) => a + x.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
      list.forEach(x => { pos.set(x.attributes.position.array, o * 3); nor.set(x.attributes.normal.array, o * 3); o += x.attributes.position.count; x.dispose(); });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.add(new THREE.Mesh(geo, mat));
    });
    const p = new THREE.Vector3(Math.cos(HALL.a) * HALL.r, 0.05, Math.sin(HALL.a) * HALL.r);
    const lq = placeObj(g, 'hall', () => { g.position.copy(p); g.lookAt(new THREE.Vector3(p.x * 2, 0.05, p.z * 2)); });   // 正面朝海
    if (lq) signAt(hallLayer, 'hall', p.x, p.z, { x: p.x * 2, z: p.z * 2 });
    g.scale.setScalar(0.8 * (lq ? lq.s : 1));
    g.userData.glass = glass; g.userData.door = door; g.userData.lit = !!H.lit;
    bake(g);   // MERGE_v1
    hallLayer.add(g);
    const lb = labelSprite('🎼 ' + (H.name || '音樂廳'), H.sub || null, { scale: 0.75, color: '#2f2a26' });
    lb.position.set(p.x, 2.0, p.z); lb.visible = !lq; lb.userData.hall = true; hallLayer.add(lb);
    setEnvironment(envNow);
  }

  // ---------- 衛星小島（v2.26）----------
  // ctx.islets = [{ key, slot, style, name, ic, keeper }]：本島外的海上排好六個位置（避開燈塔岬 -0.62π、渡船 0.9π 和遠方的智慧島），
  // 每座小島用紅色太鼓橋接回本島；點小島或橋就呼叫 ctx.onIslet(key)
  const ISLET_A = [0.3, 0.06, -0.18, -0.4, 0.62, 1.15].map(k => k * Math.PI), ISLET_R = 21.5;
  // ISLET2_v1 小島種樹格：ISLET_TREE、isleTree 和 index.html 同一份，改一邊就要改另一邊。每種樣子 4 格 [離中心, 相對往本島方向的弧度]，
  // 避開布景、地標和橋；小島上的樹縮成 ISLET_TREE_S 倍，最大的鳳凰木樹冠也不超出沙灘（美術、工程顧問 10/29）
  const ISLET_TREE = { sand: [[1.8, -1.85], [2.5, -1.35], [2.5, 1.0], [2.5, 1.55]], pine: [[2.5, -1.6], [2.3, -0.95], [2.5, 0.95], [2.5, 1.5]], port: [[2.5, -1.55], [2.5, -1.0], [1.8, 0.95], [2.5, 1.45]], tea: [[1.8, -1.8], [2.5, -1.3], [1.8, 0.25], [2.2, 0.9]], cane: [[2.45, 0.9], [2.45, -0.9], [2.5, 2.85], [2.5, -2.85]] }, ISLET_TREE_S = 0.7;   // CANE_v1 甘蔗田（美術 11/3）
// MOVEBLD_v1 搬建物上小島時的樹格（美術、工程顧問 11/25 選 A）：存檔只存格號，位置由 isletTreeAt 算；這段在 index.html 和 island3d.js 逐字相同，改一邊就要改另一邊（測試會比）
// 本地座標 x 往右、−z 往本島。落在建物底座外擴 1 格（後方 0.9 格）內的樹格先往兩側推，不行再往前後推；推完要離小島邊緣 0.8 以上（離中心 ≤ 2.5）、和別棵樹、地標位都 1 格以上、不進 ISLET_KEEP 的布景區，做不到的組合不能搬（isletBldBlock 回原因）
// 小島的地標位（每座 2 個）：避開各樣子的布景；茶園的橋頭右邊有竹簍、左邊有茶畦，所以放在外側；松樹岩島的岩石大，往沙灘外緣挪（從 island3d.js 搬來共用）
const ISLET_MARK = { sand: [[1.25, -2.15], [-1.25, -2.15]], pine: [[1.55, -2.5], [-1.55, -2.5]], port: [[1.25, -2.15], [-1.25, -2.15]], tea: [[2.35, 1.75], [-2.35, 1.75]], cane: [[1.25, -2.15], [-1.25, -2.15]] };
const ISLET_KEEP = { cane: [[-2.75, -1.15, 2.2], [1.15, 2.65, 1.9]] };   // 推過的樹不能進的扇形 [從弧度, 到弧度, 離中心超過多少]（弧度和 ISLET_TREE 一樣，0 是往本島）：甘蔗田的兩排甘蔗、軌道、月台、車廂、郵筒
const BLD_FOOT = { hut: [0.5, 0.6], book: [0.7, 0.75], yatai: [0.75, 0.9], hall: [1.0, 1.1] };   // 半寬、半深（含門口的東西）
function bldFoot(key, style) { const s = style === 'tea' ? ({ hut: 1.15, hall: 0.85 })[key] || 1 : 1; return { s, z: style === 'tea' ? 0 : 0.35, hw: BLD_FOOT[key][0] * s, hd: BLD_FOOT[key][1] * s }; }
function isletBld(isleKey, placeAt) { return Object.keys(BLD_FOOT).find(k => (placeAt || {})[k] === isleKey) || null; }
function isletTreesLocal(style, bld) {
  const T = (ISLET_TREE[style] || []).map(([r, d]) => ({ x: r * Math.sin(d), z: -r * Math.cos(d) })), F = bldFoot(bld, style), RM = 2.5;
  const keep = q => !(ISLET_KEEP[style] || []).some(([f0, f1, r]) => { const f = Math.atan2(q.x, -q.z); return f >= f0 && f <= f1 && Math.hypot(q.x, q.z) > r; });
  const inF = p => Math.abs(p.x) < F.hw + 1 && p.z - F.z > -(F.hd + 1) && p.z - F.z < F.hd + 0.9,   // 建物後方（離本島那側）只外擴 0.9（美術 11/25 v2 審）
    sg = v => v < 0 ? -1 : 1;
  const side = p => { const x = sg(p.x) * (F.hw + 1.05); let z = p.z; if (Math.hypot(x, z) > RM) { if (Math.abs(x) >= RM) return null; z = sg(z) * Math.sqrt(RM * RM - x * x); } return { x, z }; };
  const fb = p => { const z = F.z + (p.z > F.z ? F.hd + 0.95 : -(F.hd + 1.05)); let x = p.x; if (Math.hypot(x, z) > RM) { if (Math.abs(z) >= RM) return null; x = sg(x) * Math.sqrt(RM * RM - z * z); } return { x, z }; };
  const M = T.map((p, k) => inF(p) ? k : -1).filter(k => k >= 0);
  for (let m = 0; m < 1 << M.length; m++) {   // 每格先試兩側、再試前後，所有搭配照固定順序試，第一個全部合格的就用（每次算都一樣）
    const P = T.slice(); M.forEach((k, i) => { P[k] = (m >> i) & 1 ? fb(T[k]) : side(T[k]); });
    if (P.every((q, k) => q && !inF(q) && (M.indexOf(k) < 0 || (keep(q) && (ISLET_MARK[style] || ISLET_MARK.sand).every(([x, z]) => Math.hypot(x - q.x, z - q.z) >= 1))) && P.every((o, j) => j <= k || (o && Math.hypot(o.x - q.x, o.z - q.z) >= 1)))) return P;
  }
  return null;
}
function isletBldBlock(style, bld) { return bld && !isletTreesLocal(style, bld) ? '島上的樹會擠在一起，這間店放不下' : ''; }   // 文案審查前的暫定句
function isletTreeAt(it, k, placeAt) {   // 小島 it（slot、style、key）第 k 格；沒搬建物來回 null（呼叫端照舊算，座標逐位元不變）
  const bld = it && isletBld(it.key, placeAt), P = bld && isletTreesLocal(it.style, bld), q = P && P[k], a = it && ISLET_A[it.slot]; if (!q || a == null) return null;
  return { lx: q.x, lz: q.z, x: Math.cos(a) * ISLET_R + q.x * Math.sin(a) + q.z * Math.cos(a), z: Math.sin(a) * ISLET_R - q.x * Math.cos(a) + q.z * Math.sin(a) };
}
  function isleTree(s, k, style) {   // 第 s 個位置、樣子 style 的小島上第 k 格的位置；[r, d]：離小島中心 r、相對「往本島」方向偏 d 弧度
    const a = ISLET_A[s], t = (ISLET_TREE[style] || [])[k]; if (a == null || !t) return null;
    const mq = isletTreeAt((ctx.islets || []).find(x => x.slot === s), k, placeMap()); if (mq) return { x: mq.x, z: mq.z };
    return { x: Math.cos(a) * ISLET_R - Math.cos(a + t[1]) * t[0], z: Math.sin(a) * ISLET_R - Math.sin(a + t[1]) * t[0] };
  }
  // 小島格的地面高度：沙洲的白沙台、漁港的草地、茶園的梯田比沙灘高
  function isleGround(i) {
    const s = Math.floor((i - 40) / 4), it = (ctx.islets || []).find(x => x.slot === s), t = it && (ISLET_TREE[it.style] || [])[(i - 40) % 4]; if (!t) return 0.05;
    const mq = isletTreeAt(it, (i - 40) % 4, placeMap()), lx = mq ? mq.lx : t[0] * Math.sin(t[1]), lz = mq ? mq.lz : -t[0] * Math.cos(t[1]), r0 = mq ? Math.hypot(lx, lz) : t[0];
    if (it.style === 'sand') return r0 < 2.9 ? 0.16 : 0.05;
    if (it.style === 'port') return Math.hypot(lx + 0.3, lz + 0.3) < 2.6 ? 0.2 : 0.05;
    if (it.style === 'tea') return r0 < 1.5 ? 0.85 : r0 < 2.1 ? 0.55 : r0 < 2.7 ? 0.25 : 0.05;
    return 0.05;
  }
  function isleXZ(a, x, z) { const t = -a + Math.PI / 2; return { x: Math.cos(a) * ISLET_R + x * Math.cos(t) + z * Math.sin(t), z: Math.sin(a) * ISLET_R - x * Math.sin(t) + z * Math.cos(t) }; }
  let isletLayer, isletSig = null;
  function isletMesh(style, bld) {
    const g = new THREE.Group(), F = bld ? bldFoot(bld, style) : null, SX = F ? F.hw + 1.05 : 0, TP = F ? isletTreesLocal(style, bld) || [] : [], PB = F ? Math.min(F.z + F.hd + 0.85, 2.3) : 0;
    const md = q => Math.min(9, ...TP.map(t => Math.hypot(t.x - q[0], t.z - q[1]))), CP = (x, z) => { const c = clearPt(F, x, z); if (c[0] === x) return c; const o = [-c[0], c[1]]; return md(o) > md(c) ? o : c; };   // 推到兩側：選離樹遠的那一側
    const PP = (x, z) => F ? [x + 0.1, PB + (z - 0.4) * 2 / 3] : [x, z];   // 漁港竿子和燈串：整組搬到建物右後方
    const add = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, c.isMaterial ? c : std(c)); o.position.set(x, y, z); g.add(o); return o; };
    add(new THREE.CylinderGeometry(3.3, 3.8, 0.9, 28), P1C.hinoki_82, 0, -0.4, 0);   // 沙灘
    const red = std(P1C.shu_45), wood = std(P1C.tsuchi_49_2);
    const pine = (x, z, s) => { add(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 0.9 * s, 6), wood, x, 0.45 * s + 0.1, z);
      [0.75, 1.05, 1.3].forEach((y, i) => add(new THREE.CylinderGeometry(0.15 * s, (0.62 - i * 0.16) * s, 0.22 * s, 8), P1C.matcha_46, x + (i - 1) * 0.08 * s, y * s + 0.1, z)); };
    const lantern = (x, z) => { add(bx(0.22, 0.5, 0.22), 0xa9a59c, x, 0.35, z); add(new THREE.ConeGeometry(0.24, 0.18, 4), 0xa9a59c, x, 0.68, z).rotation.y = Math.PI / 4; };
    if (style === 'sand') {
      add(new THREE.CylinderGeometry(2.9, 3.3, 0.12, 28), 0xfff1c2, 0, 0.1, 0);
      add(new THREE.CylinderGeometry(1.4, 1.6, 0.14, 18), P1C.moegi_79_3, F ? 0 : -0.6, 0.18, F ? F.z : -0.5);
      (F ? [[-(F.hw + 0.95), 1.5], [F.hw + 0.95, 1.5]] : [[-1.1, -0.8], [-0.2, -1.1]]).forEach(([x, z]) => { add(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 6), wood, x, 0.8, z);
        for (let k = 0; k < 5; k++) { const l = add(bx(0.7, 0.04, 0.18), P1C.wakatake_65_2, x + Math.cos(k * 1.26) * 0.3, 1.45, z + Math.sin(k * 1.26) * 0.3); l.rotation.y = -k * 1.26; l.rotation.z = 0.35; } });
      { let [x, z] = CP(0.9, -0.4); if (F && x !== 0.9 && md([x, z]) < 0.8) [x, z] = [0, F.z + F.hd + 1.05]; add(bx(0.5, 0.4, 0.45), P1C.kinari_93_2, x, 0.35, z); add(new THREE.ConeGeometry(0.45, 0.32, 4), red, x, 0.72, z).rotation.y = Math.PI / 4; }   // 小祠
      [[1.6, 1.2, 0xf2c6cf], [0.4, 1.9, P1C.kinari_97_5], [-1.5, 1.4, 0xf3c98a]].forEach(([x0, z0, c]) => { const [x, z] = CP(x0, z0); add(new THREE.SphereGeometry(0.12, 8, 6), c, x, 0.18, z); });
    } else if (style === 'pine') {
      const rock = std(P1C.ishi_63_4), n0 = g.children.length;
      [[0, 0, 1.9, 1.3], [-1.2, 0.6, 1.1, 0.8], [1.1, -0.7, 1.2, 0.9]].forEach(([x, z, r, h]) => { const m = add(new THREE.DodecahedronGeometry(r, 0), rock, x, h * 0.35, z); m.scale.y = h / r; });
      add(new THREE.CylinderGeometry(1.2, 1.5, 0.2, 12), 0x8cc56c, 0, 1.05, 0);
      pine(0.2, 0.1, 1.2); pine(-1.1, 0.7, 0.8); pine(1.2, -0.6, 0.9);
      lantern(1.8, 1.2);
      if (F) { const sc = new THREE.Group(); g.children.slice(n0).forEach(c => { g.remove(c); sc.add(c); }); sc.scale.setScalar(0.7); sc.position.set(0, 0, F.z + F.hd + 1.4); g.add(sc); }   // 岩石整塊往後、0.7 倍
    } else if (style === 'port') {
      add(new THREE.CylinderGeometry(2.6, 2.9, 0.3, 24), P1C.moegi_74_2, -0.3, 0.05, -0.3);
      { const [x, z] = F ? [-1.2, PB] : [-0.6, -0.6]; add(bx(1.0, 0.6, 0.8), P1C.kinari_93_2, x, 0.5, z); add(new THREE.ConeGeometry(0.85, 0.45, 4), red, x, 1.02, z).rotation.y = Math.PI / 4; }   // 漁寮
      for (let i = 0; i < 6; i++) add(bx(0.5, 0.06, 0.45), P1C.tsuchi_58_2, 1.6 + i * 0.4, 0.12, 1.1);   // 小碼頭
      const boat = new THREE.Group(); boat.position.set(2.6, -0.45, 1.75); g.add(boat);
      [[bx(0.5, 0.25, 1.3), P1C.mizu_46, 0.05], [bx(0.52, 0.06, 1.32), P1C.washi_98_3, 0.18]].forEach(([geo, c, y]) => { const o = new THREE.Mesh(geo, std(c)); o.position.y = y; boat.add(o); });
      boat.rotation.y = Math.PI / 2; g.userData.boat = boat;
      [[0.6, 0.4], [1.3, -0.2]].forEach(([x0, z0]) => { const [x, z] = PP(x0, z0); add(new THREE.CylinderGeometry(0.03, 0.04, 1.0, 5), wood, x, 0.6, z); });
      [0.75, 0.95, 1.15].forEach((t, i) => { const [x, z] = PP(0.6 + i * 0.35, 0.4 - i * 0.3); add(new THREE.SphereGeometry(0.08, 8, 6), std(P1C.suna_96, { emissive: P1C.daidai_78, emissiveIntensity: 0.6 }), x, 1.0 - i * 0.04, z); });
    } else if (style === 'cane') {   // CANE_v1 甘蔗田小島：布景都在外緣，中央留給搬建物
      g.add(caneScene());
    } else {   // tea：茶園梯田＋涼亭
      [[2.7, 0.3, 0.1], [2.1, 0.3, 0.4], [1.5, 0.3, 0.7]].forEach(([r, h, y]) => {
        add(new THREE.CylinderGeometry(r, r + 0.1, h, 24), P1C.moegi_74_2, 0, y, 0);
        add(new THREE.TorusGeometry(r - 0.2, 0.12, 6, 28), P1C.matcha_54_3, 0, y + h / 2 + 0.04, 0).rotation.x = Math.PI / 2;
      });
      if (!F) { [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(([x, z]) => add(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 5), red, x, 1.2, z));
      add(new THREE.ConeGeometry(0.85, 0.4, 4), P1C.nezumi_34, 0, 1.75, 0).rotation.y = Math.PI / 4; }   // 涼亭：建物搬上梯田頂時收起
      g.add(teaRows());   // TEA_v1 採茶（v2.50.1）
    }
    return bake(g, [g.userData.boat]);   // MERGE_v1
  }
  // 茶園採茶（v2.50.1）：面向本島那一側（小島本地 −z）在最下兩層梯田上各加一段弧形茶畦（和梯田同圓心、沿用梯田的綠 P1C.matcha_54_3，美術 10/29），橋頭另一邊一個裝了茶葉的竹簍；全部合成一個網格（頂點色），只多 1 個 draw call
  function teaRows() {
    const parts = [], put = (geo, c, x, y, z) => { const q = geo.index ? geo.toNonIndexed() : geo; if (q !== geo) geo.dispose(); q.translate(x, y, z); parts.push([q, c]); };
    const t0 = -Math.PI / 2 - 1.0;   // 本島方向是 −π/2，橋在正中間，茶畦從橋左邊 0.25 弧度外排到 1.0 弧度
    [[2.3, 0.31], [1.7, 0.61]].forEach(([r, y]) => put(new THREE.TorusGeometry(r, 0.08, 5, 10, 0.75).rotateX(Math.PI / 2).rotateY(-t0), P1C.matcha_54_3, 0, y, 0));   // 最下層、第二層梯田的內側（離沙灘邊 0.4 以上）
    const ba = -Math.PI / 2 + 0.55, bxz = [Math.cos(ba) * 3.05, Math.sin(ba) * 3.05];
    put(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10, 1, true), 0xc9a273, bxz[0], 0.2, bxz[1]);   // 竹簍
    put(new THREE.TorusGeometry(0.2, 0.03, 4, 10).rotateX(Math.PI / 2), P1C.tsuchi_49_2, bxz[0], 0.35, bxz[1]);
    put(new THREE.SphereGeometry(0.17, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0x8cc56c, bxz[0], 0.3, bxz[1]);   // 簍裡的茶葉
    const pos = [], nor = [], col = [];
    parts.forEach(([q, c]) => { q.computeVertexNormals(); const cc = lin(new THREE.Color(c)); pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array);
      for (let i = 0; i < q.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); q.dispose(); });
    const m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return new THREE.Mesh(m, std(P1C.white_100, { vertexColors: true }));
  }
  // CANE_v1 甘蔗田小島（v2.50.x，美術 11/3 定位樣稿）：小島本地座標 lx = r·sin φ、lz = −r·cos φ，φ=0 朝本島。
  // 甘蔗田窄帶在 φ −1.25 → −2.5；五分車軌道在 φ 1.25 → 2.55（r 2.68、2.92），車廂停在 φ 1.9；月台在車廂內側，郵筒在月台靠橋那一端。
  // 中央石基 r ≤ 1.6 與踏石路不放東西；全部合成一個網格（頂點色），三角形預算 600
  function caneScene() {
    const parts = [], put = (geo, c, x, y, z, ry) => { const q = geo.index ? geo.toNonIndexed() : geo; if (q !== geo) geo.dispose(); if (ry) q.rotateY(ry); q.translate(x, y, z); parts.push([q, c]); };
    const L = (r, f) => [r * Math.sin(f), -r * Math.cos(f)], th = f => f - Math.PI / 2;   // th：XZ 平面上的極角
    const crown = (w, y0, y1) => {   // 倒四角錐的葉冠（不封口，4 個三角形）：尖端朝下接在莖上，往外散開
      const v = []; for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2 + Math.PI / 4, a1 = a0 + Math.PI / 2; v.push(0, y0, 0, Math.cos(a0) * w, y1, Math.sin(a0) * w, Math.cos(a1) * w, y1, Math.sin(a1) * w); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return q; };
    for (let k = 0; k < 9; k++) [2.5, 2.85].forEach((r, j) => {   // 甘蔗：2 排 × 9 叢，高 0.6～0.8；每叢是黃綠的莖（四角柱不封口）＋淺綠的葉冠（美術 11/9）
      const f = -1.25 - (k + j * 0.5) * (1.25 / 8.5), [x, z] = L(r, f), h = 0.6 + ((k * 7 + j * 3) % 5) * 0.05;
      put(new THREE.CylinderGeometry(0.045, 0.05, h * 0.78, 4, 1, true), 0x8cc56c, x, 0.05 + h * 0.39, z, -th(f));
      put(crown(0.22, h * 0.6, h), 0x8cc56c, x, 0.05, z, -th(f));
    });
    [2.68, 2.92].forEach(r => put(new THREE.TorusGeometry(r, 0.03, 3, 12, 1.3).rotateX(Math.PI / 2).rotateY(-th(1.25)), P1C.nezumi_39, 0, 0.09, 0));   // 軌道
    for (let i = 0; i < 8; i++) { const f = 1.25 + i * (1.3 / 7), [x, z] = L(2.8, f); put(new THREE.BoxGeometry(0.4, 0.03, 0.08), P1C.tsuchi_47_3, x, 0.065, z, -th(f)); }   // 枕木
    const [cx, cz] = L(2.8, 1.9), ct = -(th(1.9) + Math.PI / 2);   // 車廂長邊沿軌道切線
    put(new THREE.BoxGeometry(1.0, 0.55, 0.55), P1C.kuri_43, cx, 0.345, cz, ct);   // 車身 kuri
    put(new THREE.BoxGeometry(1.08, 0.08, 0.62), P1C.beni_40, cx, 0.66, cz, ct);   // 車頂 beni（含車頂高 0.7）
    const [px, pz] = L(2.22, 1.875); put(new THREE.BoxGeometry(1.44, 0.12, 0.3), P1C.kinari_95_13, px, 0.11, pz, -(th(1.875) + Math.PI / 2));   // 小站月台 kinari
    const [mx, mz] = L(2.15, 1.4);   // 紅色丸型郵筒：和太鼓橋同一個紅，投信口一圈深色
    put(new THREE.CylinderGeometry(0.13, 0.13, 0.48, 8, 1, true), P1C.shu_45, mx, 0.29, mz);
    put(new THREE.SphereGeometry(0.13, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), P1C.shu_45, mx, 0.53, mz);
    put(new THREE.BoxGeometry(0.12, 0.025, 0.03), P1C.sumi_17_2, mx + Math.sin(1.4) * 0.12, 0.45, mz - Math.cos(1.4) * 0.12, -th(1.4) + Math.PI / 2);
    const pos = [], nor = [], col = [];
    parts.forEach(([q, c]) => { q.computeVertexNormals(); const cc = lin(new THREE.Color(c)); pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array);
      for (let i = 0; i < q.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); q.dispose(); });
    const m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return new THREE.Mesh(m, std(P1C.white_100, { vertexColors: true }));
  }
  // 紅色太鼓橋：從本島的沙灘拱到小島
  function drumBridge(a) {
    const g = new THREE.Group(), red = std(P1C.shu_45), plank = std(P1C.tsuchi_58_2), r0 = 14.4, r1 = ISLET_R - 3.4, N = 14, H = 1.15;
    const P = t => new THREE.Vector3(0, 0.15 + Math.sin(t * Math.PI) * H, 0).add(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(r0 + (r1 - r0) * t));
    for (let i = 0; i < N; i++) {
      const p0 = P(i / N), p1 = P((i + 1) / N), mid = p0.clone().add(p1).multiplyScalar(0.5), len = p0.distanceTo(p1);
      const b = new THREE.Mesh(bx(0.9, 0.08, len + 0.02), plank); b.position.copy(mid);
      b.lookAt(p1); g.add(b);
      [-0.45, 0.45].forEach(s => {
        const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(s);
        const rail = new THREE.Mesh(bx(0.06, 0.06, len + 0.02), red); rail.position.copy(mid).add(side); rail.position.y += 0.42; rail.lookAt(p1.clone().add(side).setY(p1.y + 0.42)); g.add(rail);
        if (i % 2 === 0) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), red); post.position.copy(p0).add(side); post.position.y += 0.2; g.add(post); }
      });
    }
    [0, 1].forEach(t => { const p = P(t); [-0.45, 0.45].forEach(s => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 6), red); leg.position.copy(p).add(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(s)); leg.position.y = -0.3; g.add(leg); }); });
    return bake(g);   // MERGE_v1
  }
  function buildIslets() {
    const L = ctx.islets || [], sig = JSON.stringify([L, placeMap()]);
    if (sig === isletSig) return;
    isletSig = sig;
    clearLayer(isletLayer);
    L.forEach(it => {
      const a = ISLET_A[it.slot]; if (a == null) return;
      const bk = movedHere(it.key), g = isletMesh(it.style, bk); g.userData.islet = it.key;
      g.position.set(Math.cos(a) * ISLET_R, 0, Math.sin(a) * ISLET_R); g.rotation.y = -a + Math.PI / 2;
      isletLayer.add(g);
      const br = drumBridge(a); br.userData.islet = it.key; isletLayer.add(br);
      // PLACEAT_v2 合成名牌（文案 278、爸爸 11/25 選「只寫建物的管理員」）：第二行＝建物圖示＋建物名・建物自己的管理員；屋台沒有人寫「還沒有店主」
      // ctx.placeKeep 只有她自己的 App 傳；家人和訪客看的版本只寫建物名，不加「・」
      const bn = bk && ({ hut: (ctx.garden && ctx.garden.name) || '植木屋', book: (ctx.book && ctx.book.name) || '獨立書店', yatai: (ctx.yatai && ctx.yatai.name) || '島の屋台', hall: (ctx.hall && ctx.hall.name) || '音樂廳' })[bk];
      const bkp = bk && ctx.placeKeep ? '・' + (ctx.placeKeep[bk] || (bk === 'yatai' ? '還沒有店主' : '還沒有管理員')) : '';
      const lb = labelSprite(it.ic + ' ' + it.name, bk ? BLD_IC[bk] + ' ' + bn + bkp : it.keeper || '', { scale: 0.75, color: '#2f2a26' });   // KEEPER_SUB_v1：沒有管理員時不補字（她的島由 index.html 傳「還沒有管理員」，家人島、訪客留空）
      const lq = bk ? isleXZ(a, 0, bldFoot(bk, it.style).z + bldFoot(bk, it.style).hd + 0.6) : null;   // 美術 12/19：合成名牌挪到建物後緣上方，屋頂至少露一半
      lb.position.set(lq ? lq.x : Math.cos(a) * ISLET_R, bk ? (BLD_Y[it.style] || 0.05) + BLD_ROOF[bk] * bldFoot(bk, it.style).s + 1.0 : 3.0, lq ? lq.z : Math.sin(a) * ISLET_R); lb.userData.islet = it.key; if (bk) lb.userData.topMin = (BLD_Y[it.style] || 0.05) + BLD_ROOF[bk] * bldFoot(bk, it.style).s + 0.5; isletLayer.add(lb);
    });
    if (controls) controls.maxDistance = L.length ? 66 : 50;
    shadowDirty = true;
  }

  // ---------- 讀完書長出的地標（v2.19） ----------
  // ctx.marks = [{ id, model, s, at }]：id 是書（書單 id 或智慧島的 key），model 是 3D 樣子（AI 補的書借用既有的樣子），s 是哪一區（國英數自社），at 是讀完的日期
  // 每區最多 18 個位置，在街區外圈靠海的草地上（避開植樹的空地格和燈塔岬角）；照讀完的先後排，超過 18 個的只列在街道資訊裡
  const MARK_SLOTS = [[11.5, 0.1], [11.5, -0.1], [11.5, 0.22], [11.5, -0.22], [11.5, 0.34], [11.5, -0.34], [12.35, 0.16], [12.35, -0.16], [12.35, 0.28], [12.35, -0.28],
    [13.0, 0.1], [13.0, -0.1], [13.0, 0.22], [13.0, -0.22], [13.0, 0.34], [13.0, -0.34], [13.0, 0.44], [13.0, -0.44]];
  let markLayer, markSig = null, spinners = [];
  function markMesh(id) {
    const g = new THREE.Group();
    const add = (geo, c, x, y, z, extra) => { const m = new THREE.Mesh(geo, c && c.isMaterial ? c : std(c, extra)); m.position.set(x, y, z); g.add(m); return m; };
    const box = (w, h, d, c, x, y, z, extra) => add(bx(w, h, d), c, x, y, z, extra);
    const cyl = (rt, rb, h, c, x, y, z, seg, extra) => add(new THREE.CylinderGeometry(rt, rb, h, seg || 8), c, x, y, z, extra);
    const cone = (r, h, c, x, y, z, seg) => add(new THREE.ConeGeometry(r, h, seg || 6), c, x, y, z);
    const ball = (r, c, x, y, z, extra) => add(new THREE.IcosahedronGeometry(r, 1), c, x, y, z, extra);
    const tree = (x, z, h, c) => { cyl(0.04, 0.06, h * 0.4, P1C.tsuchi_44_2, x, h * 0.2, z, 5); cone(0.18 + h * 0.1, h * 0.8, c || P1C.matcha_52_3, x, h * 0.75, z); };
    const glow = c => std(c, { emissive: c, emissiveIntensity: 0.7 });
    const R = P1C.shu_45, WOOD = P1C.tsuchi_49_2, DARK = P1C.kogecha_28, WHITE = P1C.washi_98_3, STONE = P1C.ishi_67_2;
    switch (id) {
      // 自然區
      case 'ginga': {   // 銀河鐵道之夜：觀星丘，天上有一列小火車沿著星星的軌道跑
        cyl(0.45, 0.8, 0.35, P1C.wakatake_67, 0, 0.17, 0, 10);
        cyl(0.025, 0.025, 0.4, DARK, 0.1, 0.5, 0, 5); const t = cyl(0.05, 0.07, 0.4, P1C.kon_25, 0.1, 0.78, 0, 8); t.rotation.z = -0.9;
        const train = new THREE.Group();
        [[P1C.shu_53, 0.22], [P1C.mizu_46, 0], [P1C.kogane_81, -0.22]].forEach(([c, x]) => { const b = new THREE.Mesh(bx(0.2, 0.12, 0.12), glow(c)); b.position.x = x; train.add(b); });
        train.position.set(0, 1.55, 0); train.rotation.z = 0.25; g.add(train);
        for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.28; ball(0.035, P1C.cream_95_5, Math.sin(a) * 0.95, 1.05 + Math.cos(a) * 0.55, -0.1, { emissive: P1C.cream_90, emissiveIntensity: 0.9 }); }
        break;
      }
      case 'kaze': {    // 風又三郎：山坡上的風車和芒草，葉片會轉
        cyl(0.1, 0.18, 1.3, WHITE, 0, 0.65, 0, 6); cone(0.17, 0.25, P1C.tsuchi_43, 0, 1.42, 0, 6);
        const hub = new THREE.Group(); hub.position.set(0, 1.25, 0.16);
        for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(bx(0.1, 0.62, 0.02), std(P1C.kinari_95_3)); b.position.y = 0.3; const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; arm.add(b); hub.add(arm); }
        g.add(hub); spinners.push({ m: hub, axis: 'z', v: 1.4 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9; const s = cone(0.05, 0.45, P1C.suna_81_4, Math.cos(a) * 0.45, 0.22, Math.sin(a) * 0.38 + 0.15, 4); s.rotation.z = 0.25 * Math.sin(i); }
        break;
      }
      case 'chumon': {  // 要求很多的餐廳：森林裡的「山貓軒」
        box(0.6, 0.4, 0.45, P1C.suna_92_2, 0, 0.2, 0); const r = cone(0.48, 0.32, P1C.beni_30, 0, 0.56, 0, 4); r.rotation.y = Math.PI / 4;
        box(0.14, 0.24, 0.02, DARK, 0, 0.12, 0.23); box(0.26, 0.08, 0.02, P1C.cream_97_2, 0, 0.32, 0.235);
        tree(-0.48, -0.2, 0.9, P1C.matcha_46); tree(0.5, -0.25, 1.1, 0x4f7a3e); tree(0.42, 0.3, 0.7, P1C.matcha_52_3);
        break;
      }
      case 'natsu': {   // 夏之庭：老爺爺的院子，開滿波斯菊
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(0.04, 0.16, 0.04, WOOD, Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55); }
        for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.12 + (i % 4) * 0.1; cyl(0.008, 0.008, 0.22, P1C.wakatake_58, Math.cos(a) * r, 0.11, Math.sin(a) * r, 4); ball(0.045, [P1C.sakura_76_4, WHITE, 0xe86a9a, P1C.sakura_88_3][i % 4], Math.cos(a) * r, 0.24, Math.sin(a) * r); }
        box(0.3, 0.26, 0.24, P1C.suna_80, 0.62, 0.13, -0.42); box(0.34, 0.03, 0.28, P1C.kogecha_34_2, 0.62, 0.28, -0.42);
        break;
      }
      case 'einstein': {   // 愛因斯坦的科學筆記：白色圓頂的小天文台
        cyl(0.36, 0.38, 0.5, WHITE, 0, 0.25, 0, 12);
        const dome = add(new THREE.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), P1C.plum_light_91_2, 0, 0.5, 0);
        box(0.1, 0.36, 0.02, P1C.kon_25, 0, 0.66, 0.3).rotation.x = -0.6;
        const t = cyl(0.04, 0.05, 0.34, P1C.kon_25, 0, 0.8, 0.22, 8); t.rotation.x = 0.9; box(0.12, 0.2, 0.02, DARK, 0, 0.1, 0.38);
        break;
      }
      case 'einstein2': {  // 下冊：氣象站（百葉箱和會轉的風杯）
        [-0.12, 0.12].forEach(x => [-0.1, 0.1].forEach(z => box(0.03, 0.45, 0.03, WHITE, x, 0.22, z)));
        box(0.34, 0.3, 0.3, WHITE, 0, 0.58, 0); for (let i = 0; i < 4; i++) box(0.35, 0.015, 0.31, 0xd8d4ce, 0, 0.47 + i * 0.07, 0);
        cyl(0.015, 0.015, 0.9, P1C.gray_57_4, 0.42, 0.45, 0, 5);
        const cups = new THREE.Group(); cups.position.set(0.42, 0.92, 0);
        for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, arm = new THREE.Mesh(bx(0.2, 0.01, 0.01), std(P1C.gray_57_4)); arm.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1); arm.rotation.y = -a; cups.add(arm);
          const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), std(R)); c.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); cups.add(c); }
        g.add(cups); spinners.push({ m: cups, axis: 'y', v: 3 });
        break;
      }
      case 'xiaomiao': {   // 湯屋的放鬆筆記：冒著熱氣的露天溫泉
        add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 16), std(P1C.umi_81, { emissive: P1C.sora_69, emissiveIntensity: 0.25 }), 0, 0.06, 0);
        for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; ball(0.1 + (i % 3) * 0.02, STONE, Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55); }
        for (let i = 0; i < 4; i++) ball(0.09 + i * 0.02, WHITE, -0.1 + i * 0.07, 0.3 + i * 0.18, 0.05 * (i % 2), { transparent: true, opacity: 0.45 });
        box(0.5, 0.04, 0.04, P1C.ai_39_2, 0.15, 0.62, -0.55); box(0.03, 0.62, 0.03, WOOD, -0.1, 0.31, -0.55); box(0.03, 0.62, 0.03, WOOD, 0.4, 0.31, -0.55);
        box(0.18, 0.2, 0.01, P1C.ai_39_2, 0.15, 0.5, -0.55);
        break;
      }
      case 'xiaomiao2': {  // 下冊：竹筒添水（ししおどし）和小石盆
        box(0.9, 0.5, 0.04, P1C.hinoki_73_5, 0, 0.25, -0.3); for (let i = 0; i < 9; i++) box(0.02, 0.5, 0.05, P1C.hinoki_61, -0.4 + i * 0.1, 0.25, -0.29);
        cyl(0.2, 0.24, 0.16, STONE, 0.2, 0.08, 0.1, 10); add(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 10), P1C.umi_81, 0.2, 0.16, 0.1);
        box(0.03, 0.26, 0.03, P1C.wakatake_65_3, -0.15, 0.13, 0.1); box(0.03, 0.26, 0.03, P1C.wakatake_65_3, -0.15, 0.13, 0.2);
        const bam = cyl(0.035, 0.035, 0.5, P1C.moegi_72_4, -0.08, 0.3, 0.15, 6); bam.rotation.z = 1.2;
        ball(0.06, 0x4f7a3e, 0.45, 0.06, 0.3); ball(0.08, P1C.gray_51, -0.45, 0.07, 0.25);
        break;
      }
      // 國文區
      case 'rashomon': {   // 羅生門：朱紅的古城門
        [-0.35, 0.35].forEach(x => cyl(0.06, 0.06, 0.9, R, x, 0.45, 0, 8));
        box(0.95, 0.08, 0.2, R, 0, 0.82, 0); box(1.15, 0.1, 0.45, P1C.nezumi_31_2, 0, 0.95, 0);
        box(0.6, 0.2, 0.3, R, 0, 1.1, 0); box(0.85, 0.08, 0.42, P1C.nezumi_31_2, 0, 1.24, 0);
        cyl(0.02, 0.02, 0.4, P1C.hinoki_67_3, 0.55, 0.2, 0.25, 4);   // 蜘蛛之絲：門邊垂下來的一條細絲
        break;
      }
      case 'izu': {    // 伊豆的舞孃：山路的茶屋，紅毯長凳和紅傘
        box(0.55, 0.4, 0.4, P1C.suna_88_7, -0.15, 0.2, -0.15); const r = cone(0.45, 0.25, P1C.fukamidori_43, -0.15, 0.52, -0.15, 4); r.rotation.y = Math.PI / 4;
        box(0.5, 0.06, 0.18, R, 0.2, 0.18, 0.32); [-0.02, 0.42].forEach(x => box(0.04, 0.15, 0.14, WOOD, x, 0.08, 0.32));
        cyl(0.012, 0.012, 0.7, WOOD, 0.45, 0.35, 0.15, 4); cone(0.32, 0.14, R, 0.45, 0.72, 0.15, 12);
        tree(-0.6, 0.3, 0.8, P1C.matcha_46);
        break;
      }
      case 'botchan': {   // 少爺：木造的老校舍和小鐘樓
        box(1.0, 0.38, 0.36, P1C.hinoki_77_2, 0, 0.19, 0); for (let i = 0; i < 5; i++) box(0.12, 0.12, 0.02, P1C.gray_52_2, -0.4 + i * 0.2, 0.22, 0.185);
        const r = box(1.08, 0.04, 0.44, P1C.ai_39, 0, 0.42, 0);
        box(0.18, 0.25, 0.18, P1C.hinoki_77_2, 0, 0.56, 0); cone(0.16, 0.18, P1C.ai_39, 0, 0.77, 0, 4).rotation.y = Math.PI / 4; ball(0.04, P1C.yamabuki_71_2, 0, 0.6, 0.1);
        break;
      }
      case 'taiyo': {    // 小太陽：曬滿陽光的小院，竹椅、晾衣繩和向日葵
        box(0.24, 0.04, 0.24, P1C.hinoki_73_5, -0.2, 0.2, 0.1); box(0.24, 0.24, 0.03, P1C.hinoki_73_5, -0.2, 0.32, -0.02); [-0.3, -0.1].forEach(x => [0, 0.2].forEach(z => box(0.02, 0.2, 0.02, P1C.hinoki_61, x, 0.1, z)));
        [-0.5, 0.5].forEach(x => cyl(0.015, 0.015, 0.6, WOOD, x, 0.3, -0.35, 4)); box(1.0, 0.01, 0.01, P1C.washi_94, 0, 0.58, -0.35);
        [P1C.yamabuki_77_2, P1C.sora_75_2, WHITE, P1C.sakura_76_4].forEach((c, i) => box(0.14, 0.18, 0.01, c, -0.3 + i * 0.2, 0.48, -0.35));
        [[0.35, 0.2], [0.5, 0.05]].forEach(([x, z]) => { cyl(0.012, 0.012, 0.5, P1C.wakatake_58, x, 0.25, z, 4); cyl(0.09, 0.09, 0.03, P1C.kogane_81, x, 0.52, z + 0.02, 10).rotation.x = 1.2; });
        break;
      }
      case 'magician': {   // 天橋上的魔術師：中華商場前的小天橋（橋上有一頂魔術帽）
        [-0.45, 0.45].forEach(x => { box(0.2, 0.7, 0.3, P1C.ishi_72_3, x, 0.35, 0); });
        box(1.1, 0.06, 0.3, P1C.ishi_62_3, 0, 0.72, 0); [-0.14, 0.14].forEach(z => box(1.1, 0.12, 0.02, 0x2f7f6a, 0, 0.82, z));
        cyl(0.07, 0.07, 0.12, P1C.sumi_13, 0.1, 0.81, 0, 10); cyl(0.11, 0.11, 0.015, P1C.sumi_13, 0.1, 0.755, 0, 10); box(0.14, 0.02, 0.02, R, 0.1, 0.78, 0.06);
        break;
      }
      case 'colorful': {   // 多彩的黑：畫架上的畫，用很多顏色畫成
        [[-0.15, -0.1], [0.15, -0.1], [0, 0.15]].forEach(([x, z]) => { const l = box(0.03, 0.9, 0.03, WOOD, x, 0.42, z); l.rotation.x = z > 0 ? -0.2 : 0.1; });
        box(0.5, 0.4, 0.03, WHITE, 0, 0.62, -0.12);
        [P1C.sumi_17, P1C.sora_75_2, P1C.sakura_70, P1C.kogane_81, P1C.wakatake_59_2].forEach((c, i) => box(0.08, 0.3, 0.01, c, -0.18 + i * 0.09, 0.62, -0.1));
        cyl(0.14, 0.14, 0.02, P1C.hinoki_77_2, 0.4, 0.05, 0.25, 10);
        break;
      }
      case 'doukyusei': {  // 同級生：櫻花樹下的長椅和一把吉他
        cyl(0.06, 0.09, 0.6, P1C.kogecha_39_2, -0.3, 0.3, -0.2, 6); ball(0.32, 0xf2c6cf, -0.3, 0.75, -0.2); ball(0.22, 0xf2c6cf, -0.1, 0.7, -0.05); ball(0.2, 0xf2c6cf, -0.5, 0.68, -0.05);
        box(0.6, 0.04, 0.18, WOOD, 0.2, 0.18, 0.15); box(0.6, 0.16, 0.03, WOOD, 0.2, 0.3, 0.07); [-0.05, 0.45].forEach(x => box(0.03, 0.16, 0.16, P1C.nezumi_31_2, x, 0.08, 0.15));
        const gb = ball(0.08, 0xc98a4a, 0.36, 0.3, 0.2); gb.scale.set(1, 1.3, 0.4); const nk = box(0.03, 0.25, 0.02, DARK, 0.36, 0.5, 0.2); nk.rotation.z = 0.1;
        break;
      }
      case 'totto': {    // 窗邊的小荳荳：巴學園的電車教室
        box(0.9, 0.36, 0.32, P1C.suna_93, 0, 0.3, 0); box(0.9, 0.1, 0.33, 0x2f5a3a, 0, 0.17, 0);
        for (let i = 0; i < 5; i++) box(0.12, 0.12, 0.33, P1C.sora_74_2, -0.32 + i * 0.16, 0.36, 0);
        add(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 10, 1, false, 0, Math.PI), P1C.gray_52_2, 0, 0.48, 0).rotation.z = Math.PI / 2;
        [-0.12, 0.12].forEach(z => box(1.1, 0.03, 0.03, P1C.gray_51_2, 0, 0.03, z));
        tree(0.65, -0.3, 0.8, P1C.wakatake_67_3);
        break;
      }
      // 英文區
      case 'prince': {   // 小王子：小小的星球，玻璃罩裡一朵玫瑰，還有兩座小火山
        cyl(0.03, 0.05, 0.45, WOOD, 0, 0.22, 0, 6); ball(0.42, 0xf0d58a, 0, 0.82, 0);
        cyl(0.01, 0.01, 0.16, P1C.matcha_46, 0, 1.3, 0, 4); ball(0.05, R, 0, 1.39, 0);
        add(new THREE.SphereGeometry(0.12, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(P1C.white_100, { transparent: true, opacity: 0.3 }), 0, 1.24, 0).scale.y = 1.6;
        const v1 = cone(0.08, 0.12, P1C.tsuchi_43, 0.3, 1.1, 0.15, 6); v1.lookAt(0.6, 1.4, 0.3); const v2 = cone(0.07, 0.1, P1C.tsuchi_43, -0.3, 1.08, 0.18, 6); v2.lookAt(-0.6, 1.36, 0.36);
        break;
      }
      case 'wonder': {   // 奇蹟男孩：發射台上的小火箭（奧吉最喜歡太空）
        box(0.6, 0.06, 0.6, P1C.ishi_62_3, 0, 0.03, 0);
        cyl(0.13, 0.13, 0.7, WHITE, 0, 0.45, 0, 10); cone(0.13, 0.28, R, 0, 0.94, 0, 10); ball(0.05, P1C.sora_75_2, 0, 0.6, 0.12);
        for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, f = box(0.02, 0.2, 0.14, R, Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15); f.rotation.y = -a; }
        box(0.04, 0.9, 0.04, P1C.gray_51_2, -0.3, 0.45, 0);
        break;
      }
      case 'henshaw': {   // 親愛的漢修先生：一綠一紅的郵筒，信寄出去也會有人回
        [[-0.16, 0x2f8a4a], [0.16, R]].forEach(([x, c]) => { box(0.24, 0.5, 0.2, c, x, 0.25, 0); cyl(0.12, 0.12, 0.2, c, x, 0.5, 0, 12).rotation.x = Math.PI / 2; box(0.14, 0.02, 0.01, P1C.sumi_13, x, 0.38, 0.105); });
        box(0.16, 0.1, 0.01, WHITE, 0.4, 0.12, 0.15).rotation.y = -0.4;
        break;
      }
      case 'kiki': {    // 魔女宅急便：海邊小鎮的鐘樓
        box(0.36, 1.1, 0.36, P1C.suna_92_2, 0, 0.55, 0); box(0.4, 0.06, 0.4, P1C.hinoki_61_2, 0, 1.12, 0);
        cyl(0.11, 0.11, 0.02, WHITE, 0, 0.88, 0.19, 12).rotation.x = Math.PI / 2; box(0.01, 0.08, 0.01, P1C.sumi_13, 0, 0.9, 0.2);
        cone(0.3, 0.45, 0x3f8a7a, 0, 1.38, 0, 4).rotation.y = Math.PI / 4;
        const broom = cyl(0.012, 0.012, 0.4, WOOD, 0.35, 1.3, 0.2, 4); broom.rotation.z = 1.3; cone(0.05, 0.12, P1C.suna_81_4, 0.15, 1.25, 0.2, 6).rotation.z = 1.3;
        break;
      }
      case 'subway': {   // 地下鐵：地鐵站的入口，有亮燈的招牌
        box(0.7, 0.04, 0.5, P1C.gray_57_4, 0, 0.02, 0); box(0.5, 0.04, 0.4, P1C.nezumi_31_2, 0, 0.03, 0.02);
        [-0.3, 0.3].forEach(x => { box(0.04, 0.6, 0.04, P1C.gray_51_2, x, 0.3, -0.2); box(0.03, 0.03, 0.45, P1C.ishi_64, x, 0.25, 0.02); });
        box(0.68, 0.18, 0.06, std(P1C.wakatake_59_4, { emissive: P1C.wakatake_59_4, emissiveIntensity: 0.4 }), 0, 0.68, -0.2); box(0.68, 0.04, 0.3, P1C.gray_51_2, 0, 0.6, -0.1);
        ball(0.06, P1C.cream_95_3, 0.42, 0.62, -0.2, { emissive: P1C.daidai_83, emissiveIntensity: 0.6 });
        break;
      }
      // 數學區
      case 'hakase': {   // 博士熱愛的算式：小小的棒球場
        const field = add(new THREE.CircleGeometry(0.75, 16, Math.PI * 0.25, Math.PI * 0.5), P1C.wakatake_67, 0, 0.03, 0.35); field.rotation.x = -Math.PI / 2;
        const inf = box(0.42, 0.02, 0.42, 0xc9a273, 0, 0.04, -0.05); inf.rotation.y = Math.PI / 4;
        [[0, 0.25], [0.3, -0.05], [0, -0.35], [-0.3, -0.05]].forEach(([x, z]) => box(0.06, 0.03, 0.06, WHITE, x, 0.06, z));
        box(0.6, 0.35, 0.02, std(P1C.gray_51_2, { transparent: true, opacity: 0.6 }), 0, 0.18, 0.42);
        cyl(0.02, 0.02, 0.8, P1C.gray_51_2, 0.55, 0.4, -0.45, 4); box(0.25, 0.12, 0.02, P1C.kogane_81, 0.55, 0.78, -0.45);   // 阪神虎的黃色旗
        break;
      }
      case 'namiya': {   // 解憂雜貨店：拉下鐵捲門的老雜貨店，門口有收信的牛奶箱
        box(0.7, 0.5, 0.45, 0xa9a59c, 0, 0.25, 0); box(0.78, 0.06, 0.52, P1C.cha_32, 0, 0.53, 0);
        for (let i = 0; i < 6; i++) box(0.5, 0.035, 0.02, P1C.ishi_63_4, 0, 0.06 + i * 0.05, 0.23);
        box(0.5, 0.09, 0.02, P1C.cream_97_2, 0, 0.44, 0.235); box(0.1, 0.12, 0.08, P1C.suna_88_7, 0.3, 0.28, 0.27);
        ball(0.05, P1C.cream_95_3, -0.36, 0.45, 0.26, { emissive: P1C.daidai_83, emissiveIntensity: 0.5 });
        break;
      }
      case 'yoru': {    // 夜間遠足：走了一整夜的路，路邊的里程路標和燈籠
        cyl(0.03, 0.03, 0.9, WOOD, 0, 0.45, 0, 5);
        [[0.25, 0.75, 0.2], [-0.2, 0.6, -0.3], [0.2, 0.45, 0.5]].forEach(([x, y, r]) => { const s = box(0.5, 0.1, 0.02, P1C.suna_88_7, x * 0.6, y, 0); s.rotation.z = r * 0.1; });
        for (let i = 0; i < 5; i++) box(0.16, 0.03, 0.12, STONE, -0.5 + i * 0.22, 0.02, 0.3 + (i % 2) * 0.08);
        cyl(0.07, 0.07, 0.14, std(P1C.suna_96, { emissive: P1C.daidai_76, emissiveIntensity: 0.8 }), 0.35, 0.3, 0.2, 8); cyl(0.01, 0.01, 0.25, WOOD, 0.35, 0.12, 0.2, 4);
        break;
      }
      case 'kongming': {  // 孫子兵法：石頭排成的八陣圖，中間插一面令旗
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cyl(0.06, 0.08, 0.3 + (i % 2) * 0.1, STONE, Math.cos(a) * 0.5, 0.15, Math.sin(a) * 0.5, 6); }
        cyl(0.18, 0.2, 0.1, STONE, 0, 0.05, 0, 8); cyl(0.015, 0.015, 0.9, WOOD, 0, 0.5, 0, 4); box(0.28, 0.18, 0.01, R, 0.14, 0.85, 0);
        break;
      }
      case 'kinou': {    // 昨日的美食：兩個人的餐桌，今天也好好吃飯
        box(0.6, 0.04, 0.4, WOOD, 0, 0.3, 0); [[-0.26, -0.16], [0.26, -0.16], [-0.26, 0.16], [0.26, 0.16]].forEach(([x, z]) => box(0.03, 0.28, 0.03, WOOD, x, 0.14, z));
        [-0.42, 0.42].forEach(x => { box(0.18, 0.03, 0.18, P1C.hinoki_61_2, x, 0.18, 0); box(0.03, 0.2, 0.18, P1C.hinoki_61_2, x + (x > 0 ? 0.08 : -0.08), 0.28, 0); });
        [-0.13, 0.13].forEach(x => { cyl(0.07, 0.07, 0.01, WHITE, x, 0.33, 0, 10); ball(0.04, P1C.suna_93, x, 0.36, 0); });
        cyl(0.05, 0.04, 0.08, P1C.beni_34, 0, 0.36, -0.1, 8);
        break;
      }
      // 社會區
      case 'tetsudo': {   // 11 元的鐵道旅行：鄉間的小車站和月台
        box(1.1, 0.12, 0.3, 0xd8d4ce, 0, 0.06, 0.15); box(0.45, 0.35, 0.3, P1C.suna_92_2, -0.2, 0.3, -0.2); box(0.55, 0.05, 0.4, P1C.ai_39_2, -0.2, 0.5, -0.2);
        box(0.3, 0.08, 0.02, WHITE, -0.2, 0.42, -0.04);
        [0.4, 0.55].forEach(z => box(1.3, 0.03, 0.03, P1C.gray_51_2, 0, 0.02, z)); for (let i = 0; i < 6; i++) box(0.05, 0.02, 0.22, WOOD, -0.55 + i * 0.22, 0.01, 0.475);
        cyl(0.015, 0.015, 0.5, P1C.gray_51_2, 0.4, 0.3, 0.05, 4); box(0.2, 0.12, 0.02, P1C.mizu_52_2, 0.4, 0.55, 0.05);
        break;
      }
      case 'koto': {    // 古都：朱紅的鳥居和北山杉
        [-0.25, 0.25].forEach(x => cyl(0.04, 0.045, 0.75, R, x, 0.37, 0.15, 8));
        box(0.75, 0.06, 0.08, R, 0, 0.76, 0.15); box(0.62, 0.04, 0.06, R, 0, 0.62, 0.15); box(0.8, 0.03, 0.1, P1C.sumi_17, 0, 0.8, 0.15);
        [-0.35, 0, 0.35].forEach((x, i) => { cyl(0.03, 0.04, 0.9, P1C.tsuchi_44_2, x, 0.45, -0.3, 5); cone(0.14, 0.7, P1C.fukamidori_34_2, x, 1.1 + (i % 2) * 0.1, -0.3, 6); });
        break;
      }
      case 'saigon': {   // 西貢小子：小吃攤推車、紅燈籠和塑膠小板凳
        box(0.55, 0.3, 0.3, 0xb5c9a8, 0, 0.25, 0); [-0.2, 0.2].forEach(x => cyl(0.07, 0.07, 0.03, P1C.sumi_21_2, x, 0.07, 0.16, 10).rotation.x = Math.PI / 2);
        [-0.25, 0.25].forEach(x => box(0.02, 0.4, 0.02, P1C.gray_51_2, x, 0.6, -0.12));
        for (let i = 0; i < 5; i++) box(0.12, 0.02, 0.4, i % 2 ? WHITE : 0xd35400, -0.24 + i * 0.12, 0.8, 0.02);
        [-0.18, 0.18].forEach(x => { ball(0.06, R, x, 0.68, 0.2, { emissive: R, emissiveIntensity: 0.4 }); });
        [[0.45, 0.25, P1C.shu_55], [0.5, -0.1, P1C.mizu_51_2]].forEach(([x, z, c]) => box(0.12, 0.12, 0.12, c, x, 0.06, z));
        break;
      }
      case 'saga': {    // 佐賀的超級阿嬤：河邊會轉的水車（阿嬤在這裡撿漂下來的菜）
        box(0.3, 0.04, 1.0, P1C.sora_70_2, -0.2, 0.03, 0, { emissive: 0x3f84a8, emissiveIntensity: 0.2 });
        const wheel = new THREE.Group(); wheel.position.set(0.05, 0.38, 0);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 16), std(WOOD)); rim.rotation.y = Math.PI / 2; wheel.add(rim);
        for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(bx(0.1, 0.64, 0.03), std(P1C.kogecha_39_2)); p.rotation.x = i * Math.PI / 8; wheel.add(p); }
        g.add(wheel); spinners.push({ m: wheel, axis: 'x', v: 0.8 });
        box(0.3, 0.5, 0.4, P1C.tsuchi_47_3, 0.35, 0.25, 0); cone(0.32, 0.22, 0x5f5a55, 0.35, 0.6, 0, 4).rotation.y = Math.PI / 4;
        ball(0.05, P1C.shu_55, -0.2, 0.08, 0.3); ball(0.05, P1C.wakatake_59_2, -0.22, 0.08, -0.2);
        break;
      }
      case 'seirei': {   // 精靈守護者：山谷上的吊橋
        [-0.5, 0.5].forEach(x => [-0.12, 0.12].forEach(z => cyl(0.03, 0.03, 0.6, WOOD, x, 0.3, z, 5)));
        for (let i = 0; i < 9; i++) { const x = -0.4 + i * 0.1, y = 0.42 - 0.12 * Math.sin((i + 0.5) / 9 * Math.PI); box(0.08, 0.02, 0.22, 0x9a6b4a, x, y, 0); }
        [-0.12, 0.12].forEach(z => { for (let i = 0; i < 10; i++) { const x = -0.45 + i * 0.1, y = 0.58 - 0.12 * Math.sin(i / 9 * Math.PI); box(0.1, 0.01, 0.01, P1C.suna_81_4, x, y, z); } });
        cone(0.3, 0.5, P1C.gray_57_2, -0.65, 0.2, 0, 5); cone(0.3, 0.5, P1C.gray_57_2, 0.65, 0.2, 0, 5);
        break;
      }
      case 'alu': {    // 巷口小報：街角的報亭
        box(0.5, 0.45, 0.4, P1C.nezumi_37, 0, 0.23, 0); box(0.6, 0.05, 0.5, P1C.hinoki_76, 0, 0.48, 0);
        box(0.4, 0.2, 0.02, P1C.cream_97_2, 0, 0.32, 0.21); for (let i = 0; i < 4; i++) box(0.08, 0.1, 0.01, [P1C.suna_93, P1C.suna_88_7, P1C.washi_98_3, P1C.suna_85][i], -0.15 + i * 0.1, 0.12, 0.215);
        box(0.18, 0.08, 0.02, R, 0, 0.56, 0);
        break;
      }
      case 'alu2': {    // 下冊：社區的公布欄和長椅
        [-0.3, 0.3].forEach(x => box(0.04, 0.7, 0.04, WOOD, x, 0.35, 0)); box(0.66, 0.4, 0.04, P1C.kuri_43, 0, 0.5, 0); box(0.72, 0.04, 0.12, P1C.kogecha_28, 0, 0.73, 0);
        [[-0.18, 0.55, P1C.cream_97_2], [0.05, 0.6, P1C.sakura_88_3], [0.2, 0.45, 0xcfe8f3], [-0.08, 0.42, P1C.cream_95_3]].forEach(([x, y, c]) => box(0.14, 0.16, 0.01, c, x, y, 0.025));
        box(0.5, 0.04, 0.15, WOOD, 0, 0.16, 0.35); [-0.2, 0.2].forEach(x => box(0.03, 0.14, 0.13, P1C.nezumi_31_2, x, 0.07, 0.35));
        break;
      }
      // ---- 第二批書單（v2.20）----
      // 國文街
      case 'chengnan': {   // 城南舊事：胡同口的駱駝隊
        box(0.9, 0.4, 0.08, P1C.ishi_62_3, 0, 0.2, -0.35); box(0.3, 0.42, 0.1, P1C.beni_30, 0, 0.21, -0.34); box(0.96, 0.05, 0.14, P1C.nezumi_31_2, 0, 0.42, -0.35);
        [[-0.25, 0.1], [0.3, 0.2]].forEach(([x, z]) => {
          const b = ball(0.16, P1C.hinoki_69_2, x, 0.4, z); b.scale.set(1.5, 0.8, 0.8);
          ball(0.07, P1C.hinoki_62, x - 0.05, 0.53, z); ball(0.07, P1C.hinoki_62, x + 0.08, 0.53, z);
          const nk = cyl(0.035, 0.045, 0.25, P1C.hinoki_69_2, x + 0.25, 0.52, z, 5); nk.rotation.z = -0.5; ball(0.06, P1C.hinoki_69_2, x + 0.33, 0.62, z);
          [-0.12, 0.12].forEach(dx => [-0.06, 0.06].forEach(dz => box(0.04, 0.3, 0.04, P1C.hinoki_62, x + dx, 0.15, z + dz)));
        });
        ball(0.03, P1C.yamabuki_71_2, 0.63, 0.5, 0.2);
        break;
      }
      case 'shediao': {    // 射鵰英雄傳：比武擂台，兩旁插著旗子
        box(0.9, 0.2, 0.7, P1C.tsuchi_49_2, 0, 0.1, 0); box(0.95, 0.03, 0.75, R, 0, 0.215, 0);
        [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]].forEach(([x, z], i) => { cyl(0.015, 0.015, 0.7, WOOD, x, 0.55, z, 4); box(0.2, 0.14, 0.01, i % 2 ? P1C.kogane_81 : R, x + 0.1, 0.82, z); });
        const bird = new THREE.Group(); [-1, 1].forEach(s => { const w = new THREE.Mesh(bx(0.3, 0.02, 0.08), std(P1C.sumi_24_2)); w.position.x = s * 0.15; w.rotation.z = s * 0.25; bird.add(w); });
        bird.position.set(0, 1.25, 0); g.add(bird);
        break;
      }
      case 'xiyouji': {    // 西遊記：花果山的水簾洞
        cone(0.55, 1.1, P1C.gray_57_2, -0.1, 0.55, -0.15, 6); cone(0.35, 0.7, 0xa9a59c, 0.4, 0.35, -0.2, 5); ball(0.18, P1C.wakatake_67_3, -0.15, 0.95, -0.1);
        box(0.3, 0.6, 0.03, std(P1C.umi_81, { transparent: true, opacity: 0.7, emissive: P1C.sora_69, emissiveIntensity: 0.2 }), 0.05, 0.3, 0.3);
        cyl(0.3, 0.3, 0.03, P1C.sora_70_2, 0.05, 0.02, 0.5, 12); ball(0.07, P1C.kaki_51_2, 0.45, 0.08, 0.4); ball(0.05, 0xc9a273, 0.45, 0.17, 0.43);
        ball(0.05, P1C.sakura_76_4, -0.4, 0.35, 0.2); ball(0.05, P1C.sakura_76_4, -0.3, 0.5, 0.15);   // 仙桃
        break;
      }
      case 'women': {      // 我們仨：三張書桌、三盞燈，一家人各讀各的書
        box(1.0, 0.04, 0.35, WOOD, 0, 0.3, 0); [[-0.45, -0.13], [0.45, -0.13], [-0.45, 0.13], [0.45, 0.13]].forEach(([x, z]) => box(0.03, 0.3, 0.03, WOOD, x, 0.15, z));
        [-0.32, 0, 0.32].forEach((x, i) => { cyl(0.01, 0.01, 0.2, P1C.nezumi_31_2, x - 0.08, 0.42, -0.1, 4); cone(0.06, 0.06, 0x2f6f5a, x - 0.08, 0.53, -0.1, 8); ball(0.025, P1C.cream_95_3, x - 0.08, 0.5, -0.1, { emissive: P1C.daidai_83, emissiveIntensity: 0.8 });
          box(0.14, 0.02, 0.1, [P1C.washi_98_3, P1C.suna_88_7, P1C.cream_97_2][i], x + 0.04, 0.33, 0.04); box(0.18, 0.18, 0.18, P1C.tsuchi_49_2, x, 0.09, 0.32); });
        break;
      }
      case 'lupine': {     // 魯冰花：茶園的茶樹行，和開在田埂的黃色魯冰花
        for (let r = 0; r < 3; r++) { const row = box(1.0, 0.18, 0.16, P1C.matcha_52_3, 0, 0.09, -0.35 + r * 0.3); row.scale.y = 1; for (let k = 0; k < 5; k++) ball(0.09, P1C.wakatake_58, -0.4 + k * 0.2, 0.2, -0.35 + r * 0.3); }
        for (let i = 0; i < 6; i++) { const x = -0.45 + i * 0.18; cyl(0.01, 0.01, 0.25, P1C.wakatake_58, x, 0.12, 0.5, 4); cone(0.04, 0.14, P1C.kogane_81, x, 0.3, 0.5, 6); }
        box(0.16, 0.2, 0.01, WHITE, 0.55, 0.35, 0.1); [[P1C.shu_55, -0.03], [P1C.mizu_51_2, 0.03]].forEach(([c, x]) => box(0.03, 0.08, 0.01, c, 0.55 + x, 0.37, 0.11));   // 阿明的畫
        break;
      }
      case 'sakinu': {     // 山豬・飛鼠・撒可努：排灣族的石板屋，屋簷下的山豬
        box(0.8, 0.35, 0.5, P1C.gray_51, 0, 0.17, 0); for (let i = 0; i < 4; i++) box(0.82, 0.02, 0.52, P1C.nezumi_38, 0, 0.06 + i * 0.09, 0);
        const r = box(0.9, 0.05, 0.62, P1C.nezumi_38, 0, 0.42, 0); r.rotation.x = 0.12; box(0.16, 0.24, 0.02, DARK, -0.15, 0.12, 0.26);
        box(0.1, 0.4, 0.04, P1C.tsuchi_49_2, 0.25, 0.2, 0.28); ball(0.04, R, 0.25, 0.36, 0.31); ball(0.03, P1C.kogane_81, 0.25, 0.28, 0.31);
        const boar = ball(0.12, P1C.cha_26, 0.55, 0.12, 0.35); boar.scale.set(1.5, 0.9, 0.9); ball(0.06, P1C.cha_26, 0.72, 0.13, 0.35);
        break;
      }
      // 英文街
      case 'anne': {       // 安妮日記：密室入口的旋轉書櫃，窗外的七葉樹
        box(0.5, 0.75, 0.15, P1C.kuri_43, 0, 0.37, 0); for (let i = 0; i < 3; i++) { box(0.46, 0.02, 0.13, DARK, 0, 0.15 + i * 0.22, 0.01); for (let k = 0; k < 5; k++) box(0.06, 0.14, 0.1, [P1C.shu_45, P1C.mizu_46, P1C.yamabuki_77_2, P1C.wakatake_63_3, P1C.suna_88_7][(k + i) % 5], -0.17 + k * 0.08, 0.23 + i * 0.22, 0.02); }
        box(0.3, 0.3, 0.02, P1C.sora_74_2, 0.45, 0.6, -0.1); box(0.32, 0.02, 0.04, WHITE, 0.45, 0.6, -0.09);
        tree(-0.55, -0.2, 1.1, P1C.wakatake_58);
        box(0.14, 0.04, 0.1, P1C.sakura_70, 0.4, 0.04, 0.3);   // 紅白格子封面的日記本
        break;
      }
      case 'oldman': {     // 老人與海：海邊的小漁船，船邊是那條大魚的骨架
        const hull = box(0.7, 0.14, 0.26, P1C.suna_88_7, -0.15, 0.08, 0); hull.scale.set(1, 1, 1); cone(0.13, 0.18, P1C.suna_88_7, 0.29, 0.08, 0, 4).rotation.z = -Math.PI / 2;
        cyl(0.012, 0.012, 0.7, WOOD, -0.15, 0.45, 0, 4); box(0.02, 0.5, 0.3, P1C.suna_81_4, -0.15, 0.5, 0.15).rotation.x = 0.2;
        box(0.8, 0.02, 0.02, WHITE, -0.05, 0.05, 0.4); for (let i = 0; i < 8; i++) box(0.015, 0.12 - Math.abs(i - 3.5) * 0.012, 0.015, WHITE, -0.38 + i * 0.09, 0.08, 0.4);
        cone(0.06, 0.15, WHITE, 0.42, 0.05, 0.4, 4).rotation.z = -Math.PI / 2; box(0.06, 0.15, 0.02, WHITE, -0.48, 0.06, 0.4);
        break;
      }
      case 'charlotte': {  // 夏綠蒂的網：紅色穀倉，門口的蜘蛛網上織著字
        box(0.7, 0.5, 0.5, 0xa33a2a, 0, 0.25, -0.1); const rf = cone(0.55, 0.3, P1C.cha_28, 0, 0.65, -0.1, 4); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.8);
        box(0.24, 0.32, 0.02, WHITE, 0, 0.16, 0.16); box(0.02, 0.32, 0.03, WHITE, 0, 0.16, 0.17);
        const web = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.006, 4, 12), std(P1C.white_100, { emissive: P1C.white_100, emissiveIntensity: 0.4 })); web.position.set(0.32, 0.42, 0.16); g.add(web);
        const web2 = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.006, 4, 10), web.material); web2.position.copy(web.position); g.add(web2);
        ball(0.025, 0x2f2a26, 0.32, 0.42, 0.17); const pig = ball(0.11, P1C.sakura_80_4, 0.4, 0.1, 0.4); pig.scale.set(1.4, 1, 1);
        break;
      }
      case 'hatchet': {    // 手斧男孩：湖邊的營火和小樹枝搭的棚子
        cyl(0.5, 0.5, 0.02, P1C.sora_70_2, -0.25, 0.01, -0.3, 14);
        for (let i = 0; i < 5; i++) { const s = cyl(0.015, 0.015, 0.55, WOOD, 0.3 + (i - 2) * 0.08, 0.2, -0.1, 4); s.rotation.x = 0.6; }
        for (let i = 0; i < 4; i++) { const l = cyl(0.025, 0.025, 0.22, P1C.kogecha_39_2, 0, 0.05, 0.3, 5); l.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); l.position.set(0, 0.04, 0.3); }
        cone(0.08, 0.2, std(0xff8a3d, { emissive: 0xff6a1d, emissiveIntensity: 0.9 }), 0, 0.15, 0.3, 6);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ball(0.04, STONE, Math.cos(a) * 0.14, 0.03, 0.3 + Math.sin(a) * 0.14); }
        box(0.03, 0.18, 0.03, WOOD, 0.35, 0.1, 0.35).rotation.z = 0.5; box(0.08, 0.05, 0.02, P1C.ishi_64, 0.4, 0.18, 0.35);
        break;
      }
      case 'giver': {      // 記憶傳承人：雪丘上的紅色雪橇（第一個回到喬納思腦中的顏色）
        const hill = ball(0.6, WHITE, 0, -0.15, 0); hill.scale.set(1, 0.6, 0.9);
        const sled = new THREE.Group(); const top = new THREE.Mesh(bx(0.36, 0.03, 0.16), std(R)); top.position.y = 0.06; sled.add(top);
        [-0.06, 0.06].forEach(z => { const run = new THREE.Mesh(bx(0.42, 0.015, 0.015), std(P1C.nezumi_31_2)); run.position.z = z; sled.add(run); });
        sled.position.set(0.1, 0.24, 0.15); sled.rotation.z = -0.3; g.add(sled);
        tree(-0.45, -0.2, 0.7, P1C.ishi_68); tree(0.5, -0.3, 0.6, P1C.ishi_68);
        break;
      }
      case 'alchemist': {  // 牧羊少年奇幻之旅：沙漠裡的金字塔，旁邊有一隻羊
        cyl(0.7, 0.75, 0.05, P1C.hinoki_82, 0, 0.02, 0, 14);
        const py = cone(0.5, 0.65, P1C.hinoki_76, -0.1, 0.37, -0.15, 4); py.rotation.y = Math.PI / 4; const p2 = cone(0.25, 0.32, P1C.hinoki_76, 0.4, 0.2, -0.3, 4); p2.rotation.y = Math.PI / 4;
        const sheep = ball(0.1, WHITE, 0.35, 0.15, 0.35); sheep.scale.set(1.3, 1, 1); ball(0.05, P1C.sumi_24_2, 0.49, 0.17, 0.35);
        [[0.3, 0.3], [0.42, 0.3], [0.3, 0.4], [0.42, 0.4]].forEach(([x, z]) => box(0.02, 0.1, 0.02, P1C.sumi_24_2, x, 0.05, z));
        ball(0.05, P1C.cream_95_5, -0.5, 1.0, -0.2, { emissive: P1C.cream_90, emissiveIntensity: 0.9 });   // 指路的星星
        break;
      }
      // 數學街
      case 'sugakugirl': { // 數學女孩：放學後的黑板，寫著算式
        [-0.4, 0.4].forEach(x => box(0.04, 0.8, 0.04, WOOD, x, 0.4, 0)); box(0.8, 0.45, 0.03, P1C.fukamidori_31, 0, 0.55, 0); box(0.84, 0.03, 0.06, WOOD, 0, 0.32, 0.02);
        [[-0.25, 0.65, 0.2], [0.05, 0.65, 0.25], [-0.2, 0.52, 0.3], [0.12, 0.45, 0.18]].forEach(([x, y, w]) => box(w, 0.015, 0.005, WHITE, x, y, 0.017));
        cyl(0.04, 0.04, 0.02, P1C.suna_88_7, 0.5, 0.04, 0.3, 8); box(0.14, 0.03, 0.1, 0xc2416b, -0.4, 0.02, 0.3);
        break;
      }
      case 'curious': {    // 深夜小狗神秘習題：花園裡的狗屋，旁邊的紅色玩具火車
        box(0.4, 0.3, 0.4, P1C.sora_74_2, 0, 0.15, -0.1); const rf = cone(0.34, 0.2, R, 0, 0.4, -0.1, 4); rf.rotation.y = Math.PI / 4;
        const hole = add(new THREE.CircleGeometry(0.08, 10), P1C.sumi_17, 0, 0.12, 0.105);
        const dog = ball(0.08, P1C.suna_88_4, 0.3, 0.1, 0.25); dog.scale.set(1.4, 1, 1); ball(0.05, P1C.suna_88_4, 0.42, 0.15, 0.25);
        [[-0.35, 0.3, R], [-0.2, 0.3, P1C.mizu_46], [-0.05, 0.3, P1C.kogane_81]].forEach(([x, z, c]) => box(0.12, 0.08, 0.08, c, x, 0.05, z));
        for (let i = 0; i < 3; i++) ball(0.02, P1C.cream_95_5, -0.3 + i * 0.25, 0.9 + (i % 2) * 0.1, -0.3, { emissive: P1C.cream_90, emissiveIntensity: 0.9 });
        break;
      }
      case 'fermat': {     // 費馬最後定理：刻著方程式的石碑
        box(0.5, 0.75, 0.12, P1C.ishi_72_3, 0, 0.38, 0); box(0.6, 0.06, 0.2, P1C.ishi_62_3, 0, 0.03, 0);
        cyl(0.25, 0.25, 0.12, P1C.ishi_72_3, 0, 0.75, 0, 12, {}).rotation.x = Math.PI / 2;
        [[0.55, 0.3], [0.45, 0.24], [0.35, 0.28], [0.25, 0.18]].forEach(([y, w]) => box(w, 0.025, 0.01, P1C.nezumi_31_2, 0, y, 0.065));
        box(0.2, 0.02, 0.15, P1C.cream_97_2, 0.4, 0.02, 0.3).rotation.y = 0.3;
        break;
      }
      case 'holmes': {     // 福爾摩斯冒險史：貝克街 221B 的黑門和煤氣路燈
        box(0.7, 0.8, 0.3, 0x8a4a3a, 0, 0.4, -0.15); box(0.22, 0.4, 0.02, P1C.sumi_12, 0, 0.2, 0.01); ball(0.02, P1C.yamabuki_71_2, 0.07, 0.2, 0.025);
        box(0.18, 0.06, 0.01, WHITE, 0, 0.47, 0.01); [-0.22, 0.22].forEach(x => box(0.14, 0.18, 0.02, P1C.gray_52_2, x, 0.6, 0.01));
        cyl(0.015, 0.02, 0.8, P1C.sumi_12, 0.5, 0.4, 0.2, 6); box(0.1, 0.12, 0.1, std(P1C.cream_95_3, { emissive: P1C.daidai_83, emissiveIntensity: 0.6 }), 0.5, 0.86, 0.2);
        break;
      }
      case 'orient': {     // 東方快車謀殺案：困在雪裡的藍色臥鋪列車
        cyl(0.6, 0.65, 0.05, WHITE, 0, 0.02, 0, 14);
        [[-0.3, P1C.ai_25], [0.2, P1C.ai_25]].forEach(([x, c]) => { box(0.45, 0.26, 0.24, c, x, 0.2, 0); box(0.47, 0.04, 0.26, WHITE, x, 0.35, 0); for (let i = 0; i < 3; i++) box(0.08, 0.07, 0.25, std(P1C.cream_95_3, { emissive: P1C.daidai_83, emissiveIntensity: 0.4 }), x - 0.13 + i * 0.13, 0.24, 0); });
        box(0.25, 0.22, 0.22, P1C.sumi_17, 0.58, 0.17, 0); cyl(0.04, 0.05, 0.14, P1C.sumi_17, 0.62, 0.35, 0, 8);
        ball(0.15, WHITE, 0.45, 0.08, 0.2); ball(0.12, WHITE, -0.55, 0.06, 0.18);
        break;
      }
      case 'eighty': {     // 環遊世界八十天：地球儀和懷錶（一天的時差就是結局的關鍵）
        cyl(0.12, 0.15, 0.06, WOOD, -0.2, 0.03, 0, 10); cyl(0.015, 0.015, 0.25, P1C.yamabuki_71_2, -0.2, 0.16, 0, 4);
        ball(0.24, 0x6fb4d8, -0.2, 0.5, 0); [[-0.25, 0.58, 0.12], [-0.08, 0.45, 0.1], [-0.3, 0.4, 0.09]].forEach(([x, y, r]) => ball(r, P1C.wakatake_67, x, y, 0.08));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 4, 20), std(P1C.yamabuki_71_2)); ring.position.set(-0.2, 0.5, 0); ring.rotation.y = 0.5; g.add(ring);
        const watch = cyl(0.12, 0.12, 0.03, P1C.yamabuki_71_2, 0.3, 0.13, 0.2, 14); watch.rotation.x = -1.2; add(new THREE.CircleGeometry(0.1, 14), WHITE, 0.3, 0.14, 0.215).rotation.x = -1.2 + Math.PI / 2 - Math.PI / 2;
        break;
      }
      // 自然街
      case 'whale': {      // 鯨生鯨世：從草地邊躍出的鯨魚尾巴
        cyl(0.45, 0.5, 0.04, P1C.sora_70_2, 0, 0.02, 0, 14);
        const tail = cyl(0.08, 0.14, 0.5, P1C.ai_37, 0, 0.27, 0, 8); tail.rotation.x = 0.2;
        [-1, 1].forEach(s => { const f = box(0.3, 0.03, 0.14, P1C.ai_37, s * 0.16, 0.55, 0.06); f.rotation.z = s * 0.35; });
        for (let i = 0; i < 4; i++) ball(0.04, WHITE, -0.3 + i * 0.2, 0.06, 0.3, { transparent: true, opacity: 0.7 });
        break;
      }
      case 'feynman': {    // 別鬧了，費曼先生：一對邦哥鼓和寫滿圖的黑板
        [[-0.12, 0.13], [0.12, 0.1]].forEach(([x, r]) => { cyl(r, r * 0.8, 0.3, P1C.kaki_51_2, x, 0.15, 0.2, 10); cyl(r, r, 0.01, P1C.suna_93, x, 0.305, 0.2, 10); });
        [-0.32, 0.32].forEach(x => box(0.03, 0.7, 0.03, WOOD, x, 0.35, -0.25)); box(0.62, 0.4, 0.02, P1C.fukamidori_31, 0, 0.55, -0.25);
        [[-0.1, 0.6, 0.6], [0.1, 0.5, -0.6], [0, 0.55, 0]].forEach(([x, y, r]) => { const l = box(0.18, 0.012, 0.005, WHITE, x, y, -0.238); l.rotation.z = r; });
        break;
      }
      case 'fabre': {      // 昆蟲記：荒石園，石頭邊有一隻推糞球的糞金龜
        for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.2 + (i % 3) * 0.17; ball(0.07 + (i % 3) * 0.03, STONE, Math.cos(a) * r, 0.05, Math.sin(a) * r); }
        cone(0.04, 0.3, P1C.moegi_72_4, -0.35, 0.15, 0.3, 4); cone(0.04, 0.25, P1C.wakatake_67, -0.3, 0.13, 0.35, 4);
        const beetle = ball(0.08, 0x1f2f4f, 0.3, 0.07, 0.3, { metalness: 0.4, roughness: 0.4 }); beetle.scale.set(1.2, 0.7, 1); ball(0.07, P1C.kogecha_39_2, 0.45, 0.07, 0.3);
        const bug = ball(0.05, P1C.wakatake_58, -0.1, 0.4, -0.1); bug.scale.set(0.6, 1.5, 0.6); cyl(0.008, 0.008, 0.4, P1C.wakatake_67, -0.1, 0.2, -0.1, 4);   // 螳螂和草莖
        break;
      }
      case 'lorenz': {     // 所羅門王的指環：一排跟在後面走的小灰雁
        const mom = ball(0.14, P1C.ishi_63_4, -0.3, 0.16, 0); mom.scale.set(1.4, 1, 1); cyl(0.035, 0.04, 0.2, P1C.ishi_63_4, -0.15, 0.3, 0, 6); ball(0.06, P1C.gray_51, -0.13, 0.42, 0); cone(0.025, 0.07, P1C.yamabuki_71_2, -0.07, 0.42, 0, 4).rotation.z = -Math.PI / 2;
        for (let i = 0; i < 4; i++) { const x = 0.05 + i * 0.15, k = ball(0.06, P1C.cream_85_2, x, 0.07, 0.05 * (i % 2)); k.scale.set(1.2, 1, 1); ball(0.035, P1C.cream_85_2, x + 0.06, 0.13, 0.05 * (i % 2)); }
        box(0.12, 0.25, 0.04, 0x5a6b7a, -0.55, 0.2, -0.2); ball(0.06, 0xe9dcc4, -0.55, 0.38, -0.2);   // 走在最前面的勞倫茲
        break;
      }
      case 'silent': {     // 寂靜的春天：樹上的鳥屋，春天又有鳥在唱歌
        cyl(0.06, 0.08, 0.6, P1C.kogecha_39_2, 0, 0.3, 0, 6); ball(0.3, P1C.wakatake_74, 0, 0.8, 0); ball(0.22, P1C.wakatake_67_3, 0.2, 0.7, 0.1);
        box(0.16, 0.18, 0.14, P1C.suna_88_7, 0.05, 0.45, 0.12); cone(0.14, 0.1, R, 0.05, 0.59, 0.12, 4).rotation.y = Math.PI / 4; add(new THREE.CircleGeometry(0.03, 8), P1C.sumi_17, 0.05, 0.47, 0.195);
        [[0.3, 0.55, 0.25, P1C.mizu_46], [-0.25, 0.65, 0.2, P1C.shu_53], [0.2, 1.0, 0, P1C.kogane_81]].forEach(([x, y, z, c]) => { const b = ball(0.045, c, x, y, z); b.scale.set(1.3, 1, 1); });
        break;
      }
      case 'sandcounty': { // 沙郡年記：老橡樹和農場的小木屋
        cyl(0.09, 0.13, 0.55, 0x6b4a2b, -0.3, 0.27, -0.1, 7); ball(0.38, 0x4f7a3e, -0.3, 0.8, -0.1); ball(0.25, 0x6fb36a, -0.05, 0.7, -0.05);
        box(0.4, 0.28, 0.3, P1C.tsuchi_54, 0.35, 0.14, 0.15); const rf = cone(0.3, 0.2, 0x4a3322, 0.35, 0.38, 0.15, 4); rf.rotation.y = Math.PI / 4;
        cyl(0.04, 0.04, 0.12, P1C.gray_51, 0.45, 0.47, 0.1, 6);
        break;
      }
      case 'treeman': {    // 種樹的男人：一排一排的小橡樹林
        for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const h = 0.45 + ((r + k) % 3) * 0.15; tree(-0.45 + k * 0.3, -0.3 + r * 0.3, h, [P1C.matcha_52_3, P1C.wakatake_58, P1C.wakatake_67_3][(r + k) % 3]); }
        cyl(0.012, 0.012, 0.5, WOOD, 0.6, 0.25, 0.4, 4); box(0.12, 0.08, 0.08, P1C.tsuchi_47_3, 0.6, 0.08, 0.45);   // 他的鐵棍和裝橡實的袋子
        break;
      }
      // 社會街
      case 'kavalan': {    // 少年噶瑪蘭：水邊的高腳屋和獨木舟
        [[-0.25, -0.15], [0.25, -0.15], [-0.25, 0.15], [0.25, 0.15]].forEach(([x, z]) => cyl(0.025, 0.025, 0.3, WOOD, x, 0.15, z, 5));
        box(0.6, 0.04, 0.4, P1C.tsuchi_54, 0, 0.31, 0); box(0.5, 0.25, 0.32, P1C.hinoki_73_5, 0, 0.45, 0); const rf = cone(0.42, 0.3, P1C.hinoki_61, 0, 0.72, 0, 4); rf.rotation.y = Math.PI / 4;
        cyl(0.4, 0.4, 0.02, P1C.sora_70_2, 0.1, 0.01, 0.45, 12); const boat = box(0.5, 0.06, 0.1, P1C.kogecha_39_2, 0.15, 0.04, 0.5); boat.rotation.y = 0.2;
        break;
      }
      case 'wangyang': {   // 汪洋中的一條船：澎湖的雙心石滬
        const stone = std(0x8a8580);
        [[-0.18, 0], [0.18, 0]].forEach(([cx]) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const b = new THREE.Mesh(bx(0.08, 0.06, 0.08), stone); b.position.set(cx + Math.cos(a) * 0.22, 0.03, Math.sin(a) * 0.22); g.add(b); } });
        cyl(0.55, 0.55, 0.015, P1C.sora_70_2, 0, 0.005, 0, 16);
        box(0.3, 0.07, 0.1, P1C.suna_88_7, 0.45, 0.06, 0.45); cyl(0.008, 0.008, 0.25, WOOD, 0.45, 0.2, 0.45, 4);
        break;
      }
      case 'bookthief': {  // 偷書賊：地下室的牆上寫滿字，旁邊一架手風琴
        box(0.7, 0.5, 0.06, P1C.suna_81_7, 0, 0.25, -0.2); for (let i = 0; i < 5; i++) box(0.4 + (i % 2) * 0.15, 0.015, 0.005, P1C.sumi_24_2, -0.05, 0.42 - i * 0.07, -0.165);
        [[0.3, 0.05], [0.32, 0.11], [0.29, 0.17]].forEach(([x, y], i) => box(0.18, 0.05, 0.13, [0x1f2f4f, P1C.beni_34, P1C.suna_88_7][i], x, y, 0.15));
        box(0.1, 0.18, 0.2, P1C.beni_34, -0.25, 0.1, 0.2); for (let i = 0; i < 5; i++) box(0.012, 0.18, 0.21, P1C.sumi_24_2, -0.31 + i * 0.03, 0.1, 0.2); box(0.08, 0.18, 0.2, P1C.beni_34, -0.4, 0.1, 0.2);
        break;
      }
      case 'animalfarm': { // 動物農莊：穀倉牆上寫著七誡，門口一隻豬
        box(0.8, 0.45, 0.35, P1C.suna_88_7, 0, 0.22, -0.15); const rf = cone(0.6, 0.25, P1C.kogecha_34_2, 0, 0.57, -0.15, 4); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.6);
        box(0.4, 0.3, 0.01, P1C.sumi_17, -0.1, 0.25, 0.03); for (let i = 0; i < 7; i++) box(0.3, 0.012, 0.005, WHITE, -0.1, 0.36 - i * 0.035, 0.037);
        const pig = ball(0.12, P1C.sakura_80_4, 0.35, 0.12, 0.3); pig.scale.set(1.4, 1, 1); ball(0.07, P1C.sakura_80_4, 0.5, 0.15, 0.3); cyl(0.02, 0.02, 0.03, P1C.sakura_70, 0.57, 0.15, 0.3, 6).rotation.z = Math.PI / 2;
        break;
      }
      case 'nijushi': {    // 二十四隻瞳：海岬上的分校和老師的腳踏車
        box(0.7, 0.32, 0.3, P1C.suna_88_7, 0, 0.16, -0.15); const rf = box(0.76, 0.04, 0.38, P1C.ai_39, 0, 0.34, -0.15); for (let i = 0; i < 4; i++) box(0.1, 0.12, 0.01, P1C.gray_52_2, -0.24 + i * 0.16, 0.18, 0.005);
        [-0.12, 0.12].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.01, 4, 12), std(P1C.sumi_24_2)); w.position.set(0.3 + x, 0.08, 0.3); g.add(w); });
        box(0.24, 0.015, 0.015, P1C.gray_light_87, 0.3, 0.14, 0.3); box(0.015, 0.1, 0.015, P1C.gray_light_87, 0.4, 0.17, 0.3);
        cyl(0.45, 0.45, 0.015, P1C.sora_70_2, -0.3, 0.005, 0.45, 12);
        break;
      }
      // ---- 智慧島三位新老師的書（NEWMARKS_v1，11/20）----
      case 'yirong': {   // 怡容的老教室：紅磚牆上掛著一排泛黃的老照片
        box(0.9, 0.62, 0.1, 0xb5603a, 0, 0.31, -0.1); box(0.96, 0.05, 0.16, 0x7a3a2a, 0, 0.64, -0.1);
        [[-0.3, 0.42, 0xe9dcc4], [-0.08, 0.46, 0xc9a273], [0.16, 0.4, 0xe9dcc4], [0.34, 0.47, 0xa9a59c], [0.05, 0.22, 0xe9dcc4]].forEach(([x, y, c]) => {
          const tilt = x === -0.08 ? 0.07 : x === 0.34 ? -0.06 : 0;   // 美術 10/30：一兩張歪一點，像手掛的
          box(0.17, 0.15, 0.015, DARK, x, y, -0.04).rotation.z = tilt; box(0.13, 0.11, 0.01, c, x, y, -0.03).rotation.z = tilt; });
        box(0.44, 0.04, 0.14, WOOD, 0, 0.16, 0.25); [-0.17, 0.17].forEach(x => box(0.03, 0.14, 0.12, P1C.nezumi_31_2, x, 0.07, 0.25));
        break;
      }
      case 'mi': {   // 瞇的暗房：稻田旁邊一面白牆，牆上直書三行詩（由右往左）
        box(0.8, 0.5, 0.08, WHITE, -0.05, 0.25, -0.25); box(0.84, 0.03, 0.1, 0x5f5a55, -0.05, 0.515, -0.25);
        [[0.14, 0.32], [0.04, 0.24], [-0.06, 0.28]].forEach(([x, h]) => box(0.025, h, 0.01, P1C.sumi_24_2, x, 0.44 - h / 2, -0.205));   // 美術 10/30：直書、由右往左
        box(0.9, 0.04, 0.5, P1C.sora_70_2, 0, 0.02, 0.2);   // 水田：島上的海水色
        const rice = new THREE.ConeGeometry(0.05, 0.16, 3, 1, true), tip = new THREE.TetrahedronGeometry(0.024), GR = std(0x9bb062), YE = std(0xf1c40f);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -0.3 + c * 0.2, z = 0.05 + r * 0.15;   // 3 排 × 4 叢，尖端一點山吹色
          add(rice, GR, x, 0.12, z); add(tip, YE, x, 0.205, z); }   // 一叢 6＋穗 4 個三角形，整座 ≤200
        break;
      }
      case 'guo': {   // 郭哥的物理治療所：海邊沙灘上的單槓，掛著一條毛巾
        box(0.9, 0.03, 0.6, 0xfff1c2, 0, 0.015, 0);   // 沙地
        [-0.3, 0.3].forEach(x => box(0.05, 0.7, 0.05, 0x5e7f8f, x, 0.36, 0));
        cyl(0.018, 0.018, 0.64, 0xd8d4ce, 0, 0.68, 0, 6).rotation.z = Math.PI / 2;
        box(0.12, 0.22, 0.01, 0xd9a03a, 0.12, 0.56, 0.02);   // 毛巾
        box(0.13, 0.2, 0.08, P1C.matcha_52_3, -0.42, 0.11, 0.18); box(0.1, 0.05, 0.03, 0x4f7a3e, -0.42, 0.07, 0.23);   // 美術 10/30：只留背包，約柱子三分之一高，前面一片翻蓋
        break;
      }
      default: { cyl(0.04, 0.05, 0.6, WOOD, 0, 0.3, 0, 5); box(0.4, 0.25, 0.03, P1C.suna_88_7, 0, 0.6, 0); }   // 沒有專屬模型的書：小木牌
    }
    g.traverse(o => { if (o.isMesh) o.userData.markPart = true; });
    const spin = new Set(); g.traverse(o => spin.add(o));
    return bake(g, spinners.filter(sp => spin.has(sp.m)).map(sp => sp.m));   // MERGE_v1
  }
  function buildMarks() {
    const end = weekIdx != null && ctx.S.weeks[weekIdx] ? ctx.S.weeks[weekIdx].end : null;
    const list = (ctx.marks || []).filter(m => !end || !m.at || m.at <= end), isl = ctx.islets || [], sig = JSON.stringify([list, isl.map(it => [it.slot, it.style])]);
    if (sig === markSig) return;
    const had = markSig === null ? null : new Set(markLayer.children.map(c => c.userData.mark));
    markSig = sig;
    clearLayer(markLayer);
    spinners = [];
    const used = {}; let over = 0;
    list.forEach(m => {
      const j = SUBJECTS.indexOf(m.s); if (j < 0) return;
      const n = used[m.s] = (used[m.s] || 0) + 1, mk = n <= MARK_SLOTS.length || isl[Math.floor(over / 2)] ? markMesh(m.model || m.id) : null;
      if (n > MARK_SLOTS.length) {   // ISLET2_v1 本島這條街滿了：長到小島上，正面朝外海
        const it = isl[Math.floor(over / 2)], k = over++ % 2; if (!it || ISLET_A[it.slot] == null) return;
        const a = ISLET_A[it.slot], bk = movedHere(it.key), sp = clearPt(bk ? bldFoot(bk, it.style) : null, ...(ISLET_MARK[it.style] || ISLET_MARK.sand)[k]), q = isleXZ(a, sp[0], sp[1]), o = isleXZ(a, sp[0] * 3, sp[1] * 3);
        mk.position.set(q.x, 0.05, q.z); mk.lookAt(o.x, 0.05, o.z);
      } else {
      const [r, da] = MARK_SLOTS[n - 1], a = -Math.PI / 2 + j * (Math.PI * 2 / 5) + da;
      mk.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r);
      mk.lookAt(Math.cos(a) * (r + 5), 0.18, Math.sin(a) * (r + 5));   // 正面朝海
      }
      mk.userData.mark = m.id;
      markLayer.add(mk);
      // 這次打開 App 之後才讀完的：冒出來
      if (had && !had.has(m.id)) { mk.scale.setScalar(0.01); popping.push({ m: mk, t: 0 }); }
    });
  }

  // 她的家：蓋在中央碼頭，跟著島嶼等級擴建
  function buildHome() {
    const h = ctx.home, sig = JSON.stringify(h || null);
    if (sig === homeSig) return;
    homeSig = sig;
    clearLayer(homeLayer);
    if (!h) return;
    if (h.style && h.main >= 1 && buildHome3(h)) return;   // HOUSE3_v1：選了風格的家走五條線；沒選的照舊（classic，逐像素不變）
    const g = new THREE.Group(); g.userData.home = true;
    const wall = std(new THREE.Color(h.wall).getHex(), { emissive: P1C.black_0 }), roof = std(new THREE.Color(h.roof).getHex());
    const box = (w, hh, d, x, y, z, m) => { const b = new THREE.Mesh(bx(w, hh, d), m); b.position.set(x, y, z); g.add(b); return b; };
    const pyramid = (r, hh, x, y, z) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 4), roof); c.position.set(x, y, z); c.rotation.y = Math.PI / 4; g.add(c); };
    const door = std(P1C.tsuchi_43), glass = std(P1C.sora_78, { emissive: P1C.daidai_78, emissiveIntensity: 0 });
    if (h.tier === 'tent') {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.0, 4), roof); t.position.y = 0.78; t.rotation.y = Math.PI / 4; g.add(t);
      box(0.28, 0.4, 0.05, 0, 0.48, 0.52, door);
    } else if (h.tier === 'cabin') {
      box(1.1, 0.7, 0.9, 0, 0.62, 0, wall); pyramid(0.95, 0.6, 0, 1.27, 0);
      box(0.24, 0.42, 0.05, 0, 0.48, 0.46, door); box(0.22, 0.2, 0.05, 0.34, 0.7, 0.46, glass);
    } else {
      const big = h.tier === 'manor';
      box(1.2, 1.2, 1.0, 0, 0.87, 0, wall); pyramid(1.05, 0.7, 0, 1.82, 0);
      box(0.26, 0.45, 0.05, 0, 0.5, 0.51, door);
      [[-0.35, 0.72], [0.35, 0.72], [-0.35, 1.15], [0.35, 1.15]].forEach(([x, y]) => box(0.22, 0.2, 0.05, x, y, 0.51, glass));
      box(0.14, 0.4, 0.14, 0.38, 1.95, -0.2, std(P1C.tsuchi_49_2));   // 煙囪
      if (big) {
        box(0.8, 0.8, 0.8, -1.0, 0.67, -0.1, wall); pyramid(0.7, 0.5, -1.0, 1.32, -0.1);
        box(0.2, 0.18, 0.05, -1.0, 0.75, 0.31, glass);
      }
    }
    if (h.flowers) [[-0.7, 0.6], [0.7, 0.6], [-0.5, 0.85], [0.5, 0.85]].forEach(([x, z], i) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), std([P1C.sakura_70, P1C.yamabuki_82, P1C.white_100, P1C.fuji_70_2][i])); f.position.set(x, 0.38, z); g.add(f);
    });
    // 信箱
    box(0.05, 0.4, 0.05, 0.85, 0.47, 0.9, std(P1C.tsuchi_49_2)); box(0.2, 0.14, 0.14, 0.85, 0.72, 0.9, std(P1C.beni_49));
    g.position.y = 0.05; g.scale.setScalar(1.35);
    g.userData.glass = glass;
    bake(g);   // MERGE_v1
    homeLayer.add(g);
    const lb = labelSprite('🏠 ' + (h.name || '我的家'), null, { scale: 1.0, color: '#2f2a26' });
    lb.position.set(0, h.tier === 'tent' ? 2.1 : h.tier === 'cabin' ? 2.6 : 3.4, 0); lb.userData.home = true; homeLayer.add(lb);
    setEnvironment(envNow);
  }

  // HOUSE3_v1 我的家五條線（美術 11/9 定樣、工程顧問規格）：零件由 home3d.js 產生（用到才載入），
  // 這裡按「一般／玻璃」併成 2 個 mesh（頂點色），dc 固定 2（＋名牌）；scale 1.3（classic 照舊 1.35）
  let home3Loading = false, buildHome3Fail = false;
  function buildHome3(h) {
    if (buildHome3Fail) return false;
    if (!window.Home3D) {
      if (!home3Loading) {
        home3Loading = true;
        const s = document.createElement('script'); s.src = 'home3d.js';
        s.onload = () => { homeSig = ''; buildHome(); shadowDirty = true; tagRedo = true; };   // TAG_ORPHAN_v1
        s.onerror = () => { home3Loading = false; homeSig = ''; buildHome3Fail = true; buildHome(); tagRedo = true; };   // TAG_ORPHAN_v1
        document.head.appendChild(s);
      }
      return !buildHome3Fail;   // 載入中先不畫；載不到就退回 classic
    }
    const src = Home3D.build(h.style, h.main, h.annex || 0, h.first, !!h.flowers);
    if (!src) return false;
    src.updateMatrixWorld(true);
    const role = Home3D.ROLE[h.style] || {}, wallC = new THREE.Color(h.wall).getHex(), roofC = new THREE.Color(h.roof).getHex();
    const acc = [[], []];   // 0 一般、1 玻璃
    let top = 0;
    src.traverse(o => {
      if (!o.isMesh) return;
      let c = o.userData.c;
      if (!o.userData.fixed) { if ((role.wall || []).indexOf(c) >= 0) c = wallC; else if ((role.roof || []).indexOf(c) >= 0) c = roofC; }
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
      const a = geo.attributes.position.array; for (let i = 1; i < a.length; i += 3) top = Math.max(top, a[i]);
      acc[o.userData.glass ? 1 : 0].push([a, lin(new THREE.Color(c))]); geo.dispose(); o.geometry.dispose();
    });
    const merge = list => { let n = 0; list.forEach(p => { n += p[0].length; });
      const pos = new Float32Array(n), col = new Float32Array(n); let k = 0;
      list.forEach(([a, c]) => { pos.set(a, k); for (let i = 0; i < a.length; i += 3) { col[k + i] = c.r; col[k + i + 1] = c.g; col[k + i + 2] = c.b; } k += a.length; });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ge.setAttribute('color', new THREE.BufferAttribute(col, 3)); ge.computeVertexNormals(); return ge; };
    const g = new THREE.Group(); g.userData.home = true;
    const body = std(P1C.white_100, { vertexColors: true, side: THREE.DoubleSide }), glass = std(P1C.white_100, { vertexColors: true, side: THREE.DoubleSide, emissive: P1C.daidai_78, emissiveIntensity: 0 });
    g.add(new THREE.Mesh(merge(acc[0]), body));
    if (acc[1].length) g.add(new THREE.Mesh(merge(acc[1]), glass));
    g.position.y = 0.05; g.scale.setScalar(1.3);
    g.userData.glass = glass;
    homeLayer.add(g);
    const lb = labelSprite('🏠 ' + (h.name || '我的家'), null, { scale: 1.0, color: '#2f2a26' });
    lb.position.set(0, top * 1.3 + 0.75, 0); lb.userData.home = true; homeLayer.add(lb);
    if (h.rebuild) rebuildShow(g);   // 第一次選風格：鷹架和布幕圍 2 秒再拉開（只演一次，index.html 控制）
    setEnvironment(envNow); shadowDirty = true;
    return true;
  }
  function rebuildShow(g) {
    g.visible = false;
    const sc = new THREE.Group(), pole = std(P1C.tsuchi_43), cloth = std(0xece4f0);
    [[-1.1, -0.9], [1.1, -0.9], [-1.1, 0.9], [1.1, 0.9]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5), pole); p.position.set(x, 1.2, z); sc.add(p); });
    const c = new THREE.Mesh(bx(2.3, 1.9, 1.9), cloth); c.position.y = 1.0; sc.add(c);
    sc.scale.setScalar(1.3); sc.userData.home = true; homeLayer.add(sc);
    setTimeout(() => { if (sc.parent) { homeLayer.remove(sc); drop(sc); } g.visible = true; g.scale.setScalar(0.01); popping.push({ m: g, t: 0, to: 1.3 }); shadowDirty = true; }, 2000);
  }

  // 海邊步道：每蓋一個運動章鋪一段木棧道，每三章多一盞燈籠
  function buildWalk() {
    const n = Math.min(ctx.walk || 0, 120), sig = String(n);
    if (sig === walkSig) return;
    walkSig = sig;
    clearLayer(walkLayer);
    if (!n) return;
    const plank = std(P1C.tsuchi_58_2), post = std(P1C.kogecha_39_2), paper = std(P1C.suna_96, { emissive: P1C.daidai_78, emissiveIntensity: 0.6 });
    const R = 13.75, step = 0.075, a0 = Math.PI * 0.42;   // 從島的前方海邊開始往右鋪
    for (let i = 0; i < n; i++) {
      const a = a0 - i * step;
      const b = new THREE.Mesh(bx(1.0, 0.06, 0.9), plank);
      b.position.set(Math.cos(a) * R, 0.05, Math.sin(a) * R); b.rotation.y = -a; walkLayer.add(b);
      if (i % 3 === 2) {
        const la = a, lr = R + 0.62;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 5), post); p.position.set(Math.cos(la) * lr, 0.3, Math.sin(la) * lr);
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 8), paper); l.position.set(Math.cos(la) * lr, 0.68, Math.sin(la) * lr);
        walkLayer.add(p, l);
      }
    }
  }

  // 燈塔：蓋在島左後方的岬角（社會街和國文街中間的空隙，直式手機也看得到），白塔紅帶、晚上燈會轉；瓶子數＝海灘上的錯題，燈籠＝變成燈籠的錯題
  const CAPE = -Math.PI * 0.62;
  function buildLight() {
    const L = ctx.light || null, sig = JSON.stringify(L);
    if (sig === lightSig) return;
    lightSig = sig;
    clearLayer(lightLayer);
    floats = []; lamp = null; beam = null;
    if (LY().light === false) return;   // 家人島沒有燈塔
    const at = (r, da) => new THREE.Vector3(Math.cos(CAPE + (da || 0)) * r, 0, Math.sin(CAPE + (da || 0)) * r);
    const c = at(14.6);
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.78, 24), std(P1C.hinoki_82)); sand.position.set(c.x, -0.41, c.z); lightLayer.add(sand);
    capeFoam = new THREE.Mesh(new THREE.RingGeometry(1, 1.12, 48, 1), foam.material); capeFoam.rotation.x = -Math.PI / 2; capeFoam.position.set(c.x, 0, c.z); lightLayer.add(capeFoam);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.5, 20), grassMat); const g0 = at(14.0); grass.position.set(g0.x, -0.06, g0.z); lightLayer.add(grass);
    const tower = new THREE.Group(); tower.userData.light = true;
    const white = std(P1C.washi_98_3), red = std(P1C.shu_45);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.58, 2.6, 16), white); body.position.y = 1.5; tower.add(body);
    [0.8, 1.7].forEach(y => { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.53 - y * 0.06, 0.55 - y * 0.06, 0.32, 16), red); band.position.y = y; tower.add(band); });
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), std(P1C.sumi_19_2)); deck.position.y = 2.84; tower.add(deck);
    lamp = std(P1C.cream_95_3, { emissive: P1C.daidai_86_2, emissiveIntensity: 0.5 });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.45, 12), lamp); glass.position.y = 3.1; tower.add(glass);
    // v2.31：頂樓的燈室，點燈的地方就進燈室（學習分析）；窗框讓燈室看起來像一間房間
    glass.userData.lampRoom = true;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, f = new THREE.Mesh(bx(0.04, 0.45, 0.04), std(P1C.sumi_19_2)); f.position.set(Math.cos(a) * 0.35, 3.1, Math.sin(a) * 0.35); f.userData.lampRoom = true; tower.add(f); }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.45, 12), red); cap.position.y = 3.55; tower.add(cap);
    const door = new THREE.Mesh(bx(0.26, 0.42, 0.05), std(P1C.tsuchi_43)); door.position.set(0, 0.42, 0.53); tower.add(door);
    // 守燈人的小屋（暖簾的日式小屋）
    const hut = new THREE.Group(); hut.userData.light = true;
    const hw = new THREE.Mesh(bx(0.8, 0.5, 0.6), std(0xe9dcc4)); hw.position.y = 0.5; hut.add(hw);
    const hr = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.35, 4), std(P1C.ai_39)); hr.position.y = 0.92; hr.rotation.y = Math.PI / 4; hut.add(hr);
    const noren = new THREE.Mesh(bx(0.34, 0.16, 0.02), std(P1C.ai_39_2)); noren.position.set(0, 0.62, 0.31); hut.add(noren);
    // 晚上的光束
    beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: P1C.cream_95, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); lin(beam.material.color);
    beam.geometry.translate(0, -3.5, 0); beam.rotation.z = Math.PI / 2;
    const pivot = new THREE.Group(); pivot.position.y = 3.1; pivot.add(beam); tower.add(pivot); beam = pivot; beam.visible = false;
    const tp = at(14.9), hp = at(13.7, -0.1);
    tower.position.set(tp.x, 0.05, tp.z); tower.rotation.y = -CAPE + Math.PI / 2; tower.scale.setScalar(1.1);
    hut.position.set(hp.x, 0.05, hp.z); hut.rotation.y = -CAPE - Math.PI / 2;
    bake(tower); bake(hut);   // MERGE_v1
    lightLayer.add(tower, hut);
    if (L) {
      const lb = labelSprite('🗼 ' + (L.name || '燈塔'), L.due ? '🍶 今天漂回 ' + L.due + ' 個' + (L.friends ? '・🏮 老朋友 ' + L.friends : '') : null, { scale: 1.0, color: '#2f2a26' });
      lb.position.set(tp.x, 4.9, tp.z); lb.userData.light = true; lightLayer.add(lb);
      // 漂流瓶不畫在 3D 島上了（v2.30.1：她說瓶子看起來像垃圾）；今天漂回幾個看燈塔標籤，瓶子都在燈塔頁
      // v2.31：今天當「老朋友」漂回來的燈籠（最多 2 盞）：浮在岬角前面的水上、比較亮，不放在沙灘上（她說沙灘上的瓶子像垃圾）
      const fr = Math.min(L.friends || 0, 2), fpaper = std(P1C.suna_96, { emissive: P1C.daidai_76, emissiveIntensity: 1.2 }), fbase = std(P1C.kogecha_39_2);
      for (let i = 0; i < fr; i++) {
        const p = at(17.3, (i ? 0.12 : -0.12)), lt = new THREE.Group(); lt.userData.light = true;
        const box = new THREE.Mesh(bx(0.3, 0.28, 0.3), fpaper); box.position.y = 0.22; lt.add(box);
        const raft = new THREE.Mesh(bx(0.38, 0.05, 0.38), fbase); lt.add(raft);
        lt.position.set(p.x, -0.55, p.z); lt.userData.phase = i * 2.3; lightLayer.add(lt); floats.push(lt);
      }
      // 海上的紙燈籠（最多 40 盞），慢慢上下漂
      const k = Math.min(L.lanterns || 0, 40), paper = std(P1C.suna_96, { emissive: P1C.daidai_76, emissiveIntensity: 0.8 }), base = std(P1C.kogecha_39_2);
      for (let i = 0; i < k; i++) {
        const r = 17.6 + (i % 5) * 1.3 + Math.floor(i / 10) * 0.6, da = ((i * 0.618) % 1 - 0.5) * 1.1, p = at(r, da);
        const lt = new THREE.Group();
        const box = new THREE.Mesh(bx(0.26, 0.24, 0.26), paper); box.position.y = 0.2; lt.add(box);
        const raft = new THREE.Mesh(bx(0.34, 0.05, 0.34), base); lt.add(raft);
        lt.position.set(p.x, -0.55, p.z); lt.userData.phase = i * 1.7;
        lightLayer.add(lt); floats.push(lt);
      }
    }
    setEnvironment(envNow);
  }

  function buildLinks() {
    clearLayer(linkLayer);
    const bond = ctx.bond || {};
    Object.keys(bond).forEach(k => {
      const a = anchors[k[0]], b = anchors[k[1]]; if (!a || !b) return;
      const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = 3.2 + a.distanceTo(b) * 0.18;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.06 + Math.min(bond[k], 6) * 0.03, 6, false),
        std(0xe05a9a, { emissive: 0x7a1f48, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 }));
      tube.userData.pair = k; linkLayer.add(tube);
    });
    linkVis();
  }
  // v2.48.1 拱橋不礙眼（ARCS_PICK_v1）：成長回放畫全部；平常只畫選到的島民的橋，沒選就都不畫
  function linkVis() { if (linkLayer) linkLayer.children.forEach(t => { t.visible = weekIdx != null || (!!selected && String(t.userData.pair || '').indexOf(selected) >= 0); }); }

  // ---------- 互動 ----------
  let downAt = null;
  function onDown(e) { downAt = { x: e.clientX, y: e.clientY }; if (controls) controls.autoRotate = false; }
  function onUp(e) {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(v, camera);
    const hits = ray.intersectObjects(root.children, true);
    const tagAt = hits.findIndex(h => h.object.visible && h.object.parent && h.object.parent.userData.laneTag);   // FAM_LANES_v1
    if (tagAt > 0) hits.unshift(Object.assign({}, hits.splice(tagAt, 1)[0], { distance: 0 }));
    if (mateHit(e)) { if (ctx.mate && !ctx.mate.noClick && ctx.onMate) ctx.onMate(); return; }   // HOME_MATE3D_v1：點夥伴先算；家人看 本人 的島（noClick）點了沒有反應，也不穿到主屋
    const tg = placeTagAt(e.clientX, e.clientY);   // PLACE_PICK_v1：名牌（44px 方框）先算
    if (tg) { tg.sp.getWorldPosition(_p); firePlace(tg.key, tg.arg, _p.clone().setY(tg.top)); return; }
    for (let i = hits.length - 1; i >= 0; i--) if (tags.some(t => t.sp === hits[i].object)) hits.splice(i, 1);   // 名牌只用上面的方框判斷（淡掉的名牌不擋下面的東西）
    if (hits.length && canPlace('mainIsle')) { let o = hits[0].object; while (o && !o.userData.mainIsle) o = o.parent; if (o) { firePlace('mainIsle'); return; } }
    const ch = hits.slice(0, 2).find(h => h.object.userData && h.object.userData.carry !== undefined && h.object.visible && h.object.parent && h.object.parent.visible);   // CARRY_v1：點搬運小人
    if (ch && ctx.onCarry && Array.isArray(ctx.carry) && ctx.carry[ch.object.userData.carry]) { ctx.onCarry(ctx.carry[ch.object.userData.carry]); return; }
    const hit = hits.find(h => { let o = h.object; while (o && !o.userData.subject) o = o.parent; return !!o; });
    for (const P of PICKS) {
      const h = hits.find(x => P.direct ? P.direct(x.object.userData) : upTo(x.object, P.test, true));
      if (!h || hit && h.distance > hit.distance) continue;
      if (P.key === 'islet' && hits.some(x => x.distance < h.distance && upTo(x.object, u => u.movedTo, false))) continue;   // PLACEAT_v2：小島上搬來的建物在前面，先給建物
      const o = P.direct ? h.object : upTo(h.object, P.test, true);
      if (P.pick) { const c = P.pick(o.userData).find(x => canPlace(x[0])); if (c) { firePlace(c[0], c[1], h.point); return; } continue; }
      if (canPlace(P.key)) { firePlace(P.key, P.arg ? P.arg(o.userData) : undefined, h.point); return; }
      if (P.swallow) return;
    }
    if (!hit) { unselect(); return; }   // 點空白處：收起拱橋和選取
    let o = hit.object; while (!o.userData.subject) o = o.parent;
    if (o.userData.subject === selected) unselect();   // 再點同一位島民：收起拱橋（爸爸 10/30）
    else select(o.userData.subject);
  }
  let selected = null;
  function unselect() {
    if (!selected) return;
    selected = null; Object.keys(plates).forEach(k => plates[k].material.emissive = lin(new THREE.Color(P1C.black_0))); linkVis();
  }
  function select(s) {
    selected = s;
    Object.keys(plates).forEach(k => plates[k].material.emissive = lin(new THREE.Color(k === s ? 0x9a6f22 : P1C.black_0)));   // 選到的街：暖黃（美術 10/29）
    popping.push({ m: plates[s], t: 0, bounce: true });
    linkVis();
    if (ctx.onSelect) ctx.onSelect(s);
  }

  // 幾個小 geometry 併成一個（都轉成非索引，只留位置和法線）
  function mergeGeo(list) {
    const pos = [], nor = [];
    list.forEach(g => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); if (n !== g) n.dispose(); g.dispose(); });
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return m;
  }
  let mainLabel = null, cloudMat0 = null;
  function fixMainLabel() {   // 名牌字 44px 畫在 76px 高的板子上：要 12px 字，板子就是 12×76/44 px 高；不隨距離縮放時 scale 是「離鏡頭 1 的大小」
    if (!mainLabel || !camera || !renderer) return;
    const h = renderer.domElement.clientHeight || 600, y = 12 * 76 / 44 / h * 2 * Math.tan(camera.fov * Math.PI / 360) / 1.6;   // 整組放大 1.6 倍，先除掉
    mainLabel.scale.set(y * mainLabel.userData.fixed, y, 1);
  }
  function dropMainIsle() {   // 換背景重做：geometry、材質、名牌貼圖都還回去；和背景共用的雲材質不丟
    root.remove(mainIsle);
    mainIsle.traverse(x => { if (x.geometry && !x.isSprite) x.geometry.dispose(); if (x.material && !x.userData.shared) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } });
    mainIsle = null; mainLabel = null;
  }
  // 主島剪影：簡化的台灣外形（12 點）＋三座小山，浮在遠海上空、底下一塊岩塊，名牌小而淡
  function buildMainIsle() {
    const P = [[0.4, -2.6], [0.95, -2.2], [1.0, -1.2], [0.85, 0.2], [0.55, 1.4], [0.2, 2.6], [-0.05, 2.5], [-0.5, 1.2], [-0.95, 0.2], [-0.85, -0.9], [-0.55, -1.8], [-0.1, -2.5]];
    const sh = new THREE.Shape(); P.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2);
    mainIsle = new THREE.Group(); mainIsle.userData.mainIsle = true;
    const UP = 1.8;   // 浮起來的高度（剪影自己的單位，整組會再放大 1.6 倍）；草地底離海面約 2.6，岩塊整個在海面上（爸爸 10/30：主島在天上）
    const land = new THREE.Mesh(g, std(0x9cb89a)); land.position.y = -0.55 + UP; mainIsle.add(land);
    const at = (g, x, y, z, sx, sy, sz, rx) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (rx) o.rotation.x = rx; o.updateMatrix(); return g.applyMatrix4(o.matrix); };
    const under = new THREE.Mesh(mergeGeo([at(new THREE.ConeGeometry(0.85, 1.4, 5, 1), 0, -0.9 + UP, 0, 1, 1, 2.6, Math.PI),   // 岩塊＋吊在尖端旁的兩顆小石頭，一個網格
      at(new THREE.OctahedronGeometry(0.26, 0), 0.25, UP - 1.75, -0.8, 1, 1.7, 1), at(new THREE.OctahedronGeometry(0.2, 0), -0.2, UP - 1.68, 0.7, 1, 1.7, 1)]), std(P1C.gray_52_3)); mainIsle.add(under);
    [[0.1, -1.0, 0.9], [0.0, 0.0, 1.3], [-0.15, 1.0, 0.8]].forEach(m => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, m[2], 5, 1), std(0x7f9f80)); c.position.set(m[0], m[2] / 2 - 0.2 + UP, m[1]); mainIsle.add(c); });
    const bg = BG(), ring = bg === 'space', cm = ring ? std(0xb9bfd0) : bg === 'sky' && floatLayer && floatLayer.userData.cloudMat || cloudMat0;   // 托雲和背景的雲同一個材質；宇宙沒有背景雲，用藍灰、吃和島一樣的光，不比島亮（美術 10/30）
    const puffs = ring ? [0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 + 0.3; return [Math.cos(a) * 0.95, UP - 0.95, Math.sin(a) * 2.1, 0.62]; })
      : [[0.95, UP - 0.55, -1.5, 0.6], [-0.95, UP - 0.55, -0.2, 0.66], [0.8, UP - 0.55, 1.2, 0.54]];
    const cl = new THREE.Mesh(mergeGeo(puffs.map(([x, y, z, r]) => at(new THREE.IcosahedronGeometry(r, 0), x, y, z, 1.4, 0.5, 1.4))), cm); cl.userData.shared = !ring; mainIsle.add(cl);   // 海上、天空 3 朵；宇宙 5 朵圍一圈托在島底下
    if (bg === 'sea') {   // 海面一塊影子，往太陽的反方向偏一點：看得出島和海中間隔了一段天空
      const sd = new THREE.Vector2(-sun.position.x, -sun.position.z).normalize().multiplyScalar(0.8);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ color: P1C.sumi_17_2, transparent: true, opacity: 0.18, depthWrite: false })); lin(sh.material.color);
      sh.rotation.x = -Math.PI / 2; sh.scale.set(1.2, 3.0, 1); sh.position.set(sd.x, (waterY + 0.04) / 1.6, sd.y); mainIsle.add(sh);
    }
    const sp = labelSprite('⛰️ 主島', null, { scale: 0.6, color: '#5a6a7a' }); sp.position.y = 1.5 + UP; mainIsle.add(sp);   // 和其他名牌一樣不透明白底（美術 10/30）
    sp.material.sizeAttenuation = false; sp.material.fog = false; sp.userData.fixed = sp.scale.x / sp.scale.y; mainLabel = sp; fixMainLabel();   // 名牌固定 12px 字，不隨距離縮放
    const a = Math.PI * (ctx.mainIsle.a != null ? ctx.mainIsle.a : -0.5), R = 24;   // 主島在遠海的哪個方位：預設是島的正後方，打開就看得到（工程顧問 2a 完工審查）
    mainIsle.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); mainIsle.scale.setScalar(1.6);
    root.add(mainIsle);
  }

  // ---------- 主迴圈 ----------
  let framed = false;
  function resize() {
    if (!container) return;
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); fixMainLabel(); fitLaneTags(); laneDeclutter.mark(); tags.forEach(t => fitFlat(t.sp)); tagDirty = true;
    if (!framed && w && h) {      // 直式手機畫面要拉遠一點，整座島才放得下
      framed = true;
      const d = Math.min(62, 31 * Math.pow(Math.max(1, h / w), 0.9) * (ctx.islets && ctx.islets.length ? 1.32 : 1));   // 有衛星小島時再拉遠一點
      camera.position.copy(new THREE.Vector3(0, 21, 23).normalize().multiplyScalar(d));
      if (BG() !== 'sea') { camera.position.copy(new THREE.Vector3(0, 9, 26).normalize().multiplyScalar(Math.min(60, d * 1.2))); controls.maxDistance = 64; }   // 浮島：鏡頭低一點、遠一點，看得到島底下
    }
  }
  // ---------- WALK_v1 島民散步（爸爸 11/2 選擇卡）：頭像在自己那條街和鄰街之間慢慢走，名牌留街中央 ----------
  // walkPos 是純函式（搬運 CARRY 共用）：科目、時間 t（秒）、ctx.bond 的鄰街 → { x, z, moving }
  let walkList = null;
  function walkHour() { return window.WALK_HOUR ? window.WALK_HOUR() : new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000).getHours(); }   // 台北時間
  function walkHash(s, n, k) { let x = 2166136261; const str = s + ':' + n + ':' + k; for (let i = 0; i < str.length; i++) x = Math.imul(x ^ str.charCodeAt(i), 16777619); x ^= x >>> 13; x = Math.imul(x, 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
  function walkNeighbours(s) {
    const out = [], bond = window.WALK_BOND || (ctx && ctx.bond) || {};   // WALK_BOND：測試用，蓋掉 ctx.bond
    Object.keys(bond).forEach(k => { if (k.length < 2 || !(bond[k] > 0)) return; const o = k[0] === s ? k[1] : k[1] === s ? k[0] : null; if (o && o !== s && anchors[o] && out.indexOf(o) < 0) out.push(o); });
    return out.sort();
  }
  function walkSpot(s, n, nbrs) {
    const c = anchors[s];
    if (nbrs.length && walkHash(s, n, 4) < 0.3 && walkHash(s, n - 1, 4) >= 0.3) {   // 拜訪鄰街（前一個落點不是拜訪才會去，所以拜訪完一定回自己街）
      const m = nbrs[Math.floor(walkHash(s, n, 5) * nbrs.length) % nbrs.length], cm = anchors[m];
      const dx = c.x - cm.x, dz = c.z - cm.z, L = Math.hypot(dx, dz) || 1;
      return { x: cm.x + dx / L, z: cm.z + dz / L };
    }
    const a = walkHash(s, n, 6) * Math.PI * 2, r = 0.6 + 0.5 * walkHash(s, n, 7);
    return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
  }
  function walkPos(s, t) {
    const c = anchors[s]; if (!c) return null;
    const nbrs = walkNeighbours(s), dw = 20 + 20 * walkHash(s, 0, 1), ds = 20 + 20 * walkHash(s, 0, 2), P = dw + ds, tt = t + P * walkHash(s, 0, 3);
    const n = Math.floor(tt / P), u = tt - n * P, B = walkSpot(s, n, nbrs);
    if (u >= dw) return { x: B.x, z: B.z, moving: false };
    const A = walkSpot(s, n - 1, nbrs), f = u / dw, r = 0.15, e = f < r ? f * f / (2 * r * (1 - r)) : f > 1 - r ? 1 - (1 - f) * (1 - f) / (2 * r * (1 - r)) : (f - r / 2) / (1 - r);   // 起步、停步各 15% 緩衝，中間等速（最快速度只比平均快 18%）
    return { x: A.x + (B.x - A.x) * e, z: A.z + (B.z - A.z) * e, moving: true };
  }
  function walkTick(dt, now) {
    if (!ctx || !buildLayer) return;
    const K = window.WALK_TS || 1; dt *= K; now *= K;   // WALK_TS：給美術錄影用的快轉倍數（正式版沒人設，等於 1）
    if (!walkList) walkList = buildLayer.children.filter(m => m.userData.subject && m.children.length === 2 && m.children[0].userData && m.children[0].userData.avatar);
    if (CALM || ctx.walkOff || window.WALK_OFF) return;
    if (window.FpsGuard && FpsGuard.level() >= 2) return;   // 降級時停在原地
    const h = walkHour(), night = h >= 19 || h < 5;
    for (const g of walkList) {
      const s = g.userData.subject, av = g.children[0], c = anchors[s]; if (!c) continue;
      let tx = c.x, tz = c.z, mv = false;
      if (!night) { const p = walkPos(s, now); if (p) { tx = p.x; tz = p.z; mv = p.moving; } }
      const w = av.userData.w || (av.userData.w = { x: tx, z: tz });   // 第一幀直接放到位置
      const dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz), step = 1.1 * dt;
      if (d <= step) { w.x = tx; w.z = tz; } else { w.x += dx / d * step; w.z += dz / d * step; mv = true; }
      const away = Math.hypot(w.x - c.x, w.z - c.z);
      av.position.set(w.x, c.y - 0.9 * Math.min(1, away / 0.7) + (mv ? Math.abs(Math.sin(now * 7)) * 0.06 : 0), w.z); av.userData.ox = 0;
    }
    for (let i = 0; i < walkList.length; i++) for (let j = i + 1; j < walkList.length; j++) {   // 兩位以上同街：頭像左右錯開，不互相蓋住（只動顯示位置，不動 w）
      const a = walkList[i].children[0], b = walkList[j].children[0], d = Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z);
      if (d < 1.0) { const k = (1 - d / 1.0) * 0.4; a.userData.ox = (a.userData.ox || 0) - k; b.userData.ox = (b.userData.ox || 0) + k; }
    }
    for (const g of walkList) { const av = g.children[0]; if (av.userData.ox) av.position.x += av.userData.ox; }
  }
  function walkState() { return (walkList || []).map(g => ({ s: g.userData.subject, x: g.children[0].position.x, y: g.children[0].position.y, z: g.children[0].position.z, lx: g.children[1].position.x, ly: g.children[1].position.y, lz: g.children[1].position.z })); }
  // ---------- HOME_MATE3D_v1 同住夥伴在家附近走動（B 小身影：貼紙白邊＋腳下影子，大小 1.3，1 個 sprite＝1 個 draw call） ----------
  // 夥伴只在「我的家」庭院 1.2～2.0 的範圍走；晚上 19:00～5:00、CALM、FpsGuard 降級時停在門口右前方。點選不靠 sprite 的 raycast（它不看透明度），改用比身體小一點的圓形 hitbox。
  const MATE_SIZE = 1.3, MATE_HIT = 0.7, _mq = new THREE.Quaternion(), _me = new THREE.Euler(), _mp2 = new THREE.Vector3(), _mp3 = new THREE.Vector3();
  function mateHash(n, k) { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function mateSpot(n) {   // 相對家的局部座標（z>0 是家的正前方）；正前方中間會被前面的建物擋住，抽到就丟掉重抽，最多 5 次，不行就退到左右兩側
    for (let t = 0; t < 5; t++) {
      const a = mateHash(n, t * 2 + 1) * Math.PI * 2, r = 1.2 + 0.8 * mateHash(n, t * 2 + 2), lx = Math.cos(a) * r, lz = Math.sin(a) * r;
      if (!(lz > 0 && Math.abs(lx) < 0.8)) return { x: lx, z: lz };
    }
    return { x: (mateHash(n, 9) < 0.5 ? -1 : 1) * 1.6, z: 0.2 };
  }
  const MATE_DOOR = { x: 1.0, z: 1.25 };
  function mateArc(A, B, f) {   // 沿著家的外圍走弧線（角度走最短邊、半徑線性變），不會穿過家
    const a1 = Math.atan2(A.z, A.x), a2 = Math.atan2(B.z, B.x), r1 = Math.hypot(A.x, A.z), r2 = Math.hypot(B.x, B.z);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const a = a1 + da * f, r = r1 + (r2 - r1) * f; return { x: Math.cos(a) * r, z: Math.sin(a) * r };
  }
  function matePos(t) {   // 一輪 P 秒：走 dw 秒到新落點，其餘時間停著；起步停步各 15% 緩衝
    const P = 26 + 8 * mateHash(0, 3), dw = 12, n = Math.floor(t / P), u = t - n * P, B = mateSpot(n);
    if (u >= dw) return { x: B.x, z: B.z, moving: false };
    const A = mateSpot(n - 1), f = u / dw, r = 0.15, e = f < r ? f * f / (2 * r * (1 - r)) : f > 1 - r ? 1 - (1 - f) * (1 - f) / (2 * r * (1 - r)) : (f - r / 2) / (1 - r);
    const q = mateArc(A, B, e); q.moving = true; return q;
  }
  function mateDraw(m, img) {   // 256×256：影子、白邊（剪影往 16 個方向各位移 9px）、本體；照片裁成圓角方形
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    g.fillStyle = 'rgba(58,42,51,0.28)'; g.beginPath(); g.ellipse(N / 2, N - 22, N * 0.30, 16, 0, 0, Math.PI * 2); g.fill();
    const o = document.createElement('canvas'); o.width = o.height = N; const og = o.getContext('2d');
    if (img) { const sz = N * 0.66, x = (N - sz) / 2, y = N / 2 - 4 - sz / 2, r = sz * 0.22;
      og.beginPath(); og.moveTo(x + r, y); og.arcTo(x + sz, y, x + sz, y + sz, r); og.arcTo(x + sz, y + sz, x, y + sz, r); og.arcTo(x, y + sz, x, y, r); og.arcTo(x, y, x + sz, y, r); og.closePath(); og.clip();
      const k = Math.max(sz / img.width, sz / img.height); og.drawImage(img, x + (sz - img.width * k) / 2, y + (sz - img.height * k) / 2, img.width * k, img.height * k);
    } else { og.font = `${N * 0.70}px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(m.emoji || '🙂', N / 2, N / 2 - 4); }
    const w = document.createElement('canvas'); w.width = w.height = N; const wg = w.getContext('2d'); wg.drawImage(o, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, N, N);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.drawImage(w, Math.cos(a) * 9, Math.sin(a) * 9); }
    g.drawImage(o, 0, 0);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if (CM) tex.encoding = THREE.sRGBEncoding; return tex;
  }
  function mateEnsure(m) {
    const sig = (m.src || '') + '|' + (m.emoji || '');
    if (mateSp && sig === mateSig) return;
    mateSig = sig; mateW = null;
    if (mateSp) { root.remove(mateSp); drop(mateSp); mateSp = null; }
    const make = img => {
      if (sig !== mateSig) return;   // 等圖片時已經換了
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mateDraw(m, img), transparent: true, toneMapped: false, depthWrite: false }));
      sp.scale.set(MATE_SIZE, MATE_SIZE, 1); sp.renderOrder = 9; sp.userData.mate = true; sp.visible = false; root.add(sp); mateSp = sp;
    };
    if (m.src) { const im = new Image(); if (/^https?:/.test(m.src)) im.crossOrigin = 'anonymous'; im.onload = () => make(im); im.onerror = () => make(null); im.src = m.src; } else make(null);
  }
  function mateTick(dt, now) {
    const m = ctx && ctx.mate;
    if (!m || !homeLayer) { if (mateSp) mateSp.visible = false; return; }
    mateEnsure(m);
    const hg = homeLayer.children.find(c => c.userData.home && !c.isSprite);
    if (!mateSp || !hg || !hg.visible) { if (mateSp) mateSp.visible = false; return; }
    hg.getWorldPosition(_mp2); hg.getWorldQuaternion(_mq); _me.setFromQuaternion(_mq, 'YXZ');
    const yaw = _me.y, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const K = window.WALK_TS || 1, h = walkHour(), night = h >= 19 || h < 5;
    const still = CALM || ctx.walkOff || window.WALK_OFF || night || (window.FpsGuard && FpsGuard.level() >= 2);
    let tx = MATE_DOOR.x, tz = MATE_DOOR.z, mv = false;
    if (!still) { const p = matePos(now * K); tx = p.x; tz = p.z; mv = p.moving; }
    const w = mateW || (mateW = { x: tx, z: tz });   // 第一幀直接放到位置（局部座標）
    const step = 0.8 * dt * K, ar = Math.atan2(w.z, w.x), rr = Math.hypot(w.x, w.z), tr = Math.hypot(tx, tz);   // 追目標也沿著弧線（極座標），中途不會切過家
    let da = Math.atan2(tz, tx) - ar; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const dr = tr - rr, d = Math.hypot(dr, rr * da);
    if (d <= step) { w.x = tx; w.z = tz; } else { const f = step / d, a2 = ar + da * f, r2 = rr + dr * f; w.x = Math.cos(a2) * r2; w.z = Math.sin(a2) * r2; mv = true; }
    mateMoving = mv;
    const wx = _mp2.x + w.x * cy + w.z * sy, wz = _mp2.z - w.x * sy + w.z * cy;
    mateSp.position.set(wx, _mp2.y + 0.05 + MATE_SIZE * 0.41 + (mv ? Math.abs(Math.sin(now * 7)) * 0.06 : 0), wz);
    mateSp.visible = true;
  }
  function mateHit(e) {   // 點在夥伴身上（比身體小一點的圓，至少 22px 半徑）
    if (!mateSp || !mateSp.visible || !ctx || !ctx.mate) return false;
    const rect = renderer.domElement.getBoundingClientRect();
    mateSp.getWorldPosition(_mp3); const c = _mp3.clone().project(camera); if (c.z > 1) return false;
    const px = rect.left + (c.x + 1) / 2 * rect.width, py = rect.top + (1 - c.y) / 2 * rect.height;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(MATE_SIZE * 0.5 * MATE_HIT).add(_mp3).project(camera);
    const rad = Math.max(22, Math.abs((right.x - c.x) / 2 * rect.width));
    return Math.hypot(e.clientX - px, e.clientY - py) <= rad;
  }
  function mateState() {   // 測試用：世界座標、螢幕座標、離家多遠
    if (!mateSp) return null;
    const rect = renderer.domElement.getBoundingClientRect(), c = mateSp.getWorldPosition(new THREE.Vector3()).project(camera), hg = homeLayer && homeLayer.children.find(o => o.userData.home && !o.isSprite), hp = hg ? hg.getWorldPosition(new THREE.Vector3()) : null;
    return { x: mateSp.position.x, y: mateSp.position.y, z: mateSp.position.z, visible: mateSp.visible, moving: mateMoving, sx: rect.left + (c.x + 1) / 2 * rect.width, sy: rect.top + (1 - c.y) / 2 * rect.height, dist: hp ? Math.hypot(mateSp.position.x - hp.x, mateSp.position.z - hp.z) : null, home: hp && { x: hp.x, z: hp.z }, inScene: (o => { while (o) { if (o === scene) return true; o = o.parent; } return false; })(mateSp) };
  }
  // ---------- CARRY_v1 跨科連結搬運：a 科島民頭像（0.8 倍）頭頂箱子，在 a 街和 b 街之間來回 ----------
  let carryList = [], carryBoxes = null;
  function carryRoute(it) {
    const A = anchors[it.a], B = anchors[it.b]; if (!A || !B) return null;
    const dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, k = it.a + it.b;
    return { P0: { x: A.x + ux, z: A.z + uz }, P1: { x: B.x - ux, z: B.z - uz }, dw: 20 + 20 * walkHash(k, 0, 11), ds: 20 + 20 * walkHash(k, 0, 12), off: walkHash(k, 0, 13) };
  }
  function carryAt(R, t) {   // 走 dw 到 b 旁、停 ds、走 dw 回 a 旁、停 ds；起步停步各 15% 緩衝
    const P = 2 * (R.dw + R.ds), tt = t + P * R.off, u = tt - Math.floor(tt / P) * P;
    let F, T, f;
    if (u < R.dw) { F = R.P0; T = R.P1; f = u / R.dw; }
    else if (u < R.dw + R.ds) return { x: R.P1.x, z: R.P1.z, moving: false };
    else if (u < 2 * R.dw + R.ds) { F = R.P1; T = R.P0; f = (u - R.dw - R.ds) / R.dw; }
    else return { x: R.P0.x, z: R.P0.z, moving: false };
    const r = 0.15, e = f < r ? f * f / (2 * r * (1 - r)) : f > 1 - r ? 1 - (1 - f) * (1 - f) / (2 * r * (1 - r)) : (f - r / 2) / (1 - r);
    return { x: F.x + (T.x - F.x) * e, z: F.z + (T.z - F.z) * e, moving: true };
  }
  function carryBuild(keep, old) {
    carryList = []; carryBoxes = null;
    const items = Array.isArray(ctx.carry) && !window.CARRY_OFF ? ctx.carry.slice(0, 3).filter(it => it && anchors[it.a] && anchors[it.b]) : [];
    if (!items.length) return;   // 沒有連結：不建任何東西（dc 0）
    const E = 1.36 * 0.25, keys = [];
    items.forEach((it, i) => {
      const wg = buildLayer.children.find(m => m.userData.subject === it.a && m.children.length === 2 && m.children[0].userData && m.children[0].userData.avatar), key = `carry:${i}:${it.a}${it.b}:${wg ? wg.userData.key : ''}`;
      keys.push(key); keep.add(key);
      let g = old.get(key);
      if (!g) {
        const r = ctx.resident(it.a), lds = ctx.ldSrc ? ctx.ldSrc(r.emoji) : '';
        const sp = avatarSprite(/^ld:/.test(r.emoji || '') ? (Array.from(r.name || '')[0] || '🙂') : r.emoji, ctx.imgOf(it.a) || lds);
        sp.scale.set(1.36, 1.36, 1); sp.userData.carry = i;
        g = new THREE.Group(); g.add(sp); g.userData.key = key; buildLayer.add(g);
      }
      g.children[0].userData.carry = i;
      carryList.push({ g, it, R: carryRoute(it) });
    });
    const bk = 'carry:boxes:' + keys.join('|'); keep.add(bk);
    let bm = old.get(bk);
    if (!bm) {
      const body = lin(new THREE.Color(0xc9a273)), rope = lin(new THREE.Color(0x9a6b4a)), pos = [], nor = [], col = [];
      const quad = (p0, p1, p2, p3, n, c) => { [p0, p1, p2, p0, p2, p3].forEach(p => { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(c.r, c.g, c.b); }); };   // 兩個三角形
      const h = 0.5;   // 單位方塊：四個側面（8 三角形）＋頂面切三條窄帶、中間一條繩色（6 三角形）＝14；沒有底面（看不到）
      quad([-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], [0, 0, 1], body); quad([h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h], [0, 0, -1], body);
      quad([h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h], [1, 0, 0], body); quad([-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h], [-1, 0, 0], body);
      [[-h, -0.1, body], [-0.1, 0.1, rope], [0.1, h, body]].forEach(([x0, x1, c]) => quad([x0, h, h], [x1, h, h], [x1, h, -h], [x0, h, -h], [0, 1, 0], c));
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      bm = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, metalness: 0, emissive: lin(new THREE.Color(0x8a7a52)), emissiveIntensity: 0.45 }), items.length);
      bm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bm.frustumCulled = false; bm.userData.key = bk; buildLayer.add(bm);
    }
    carryBoxes = bm;
  }
  const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _ce = new THREE.Euler(), _cp = new THREE.Vector3(), _cs = new THREE.Vector3();
  function carryTick(dt, now) {
    if (!carryList.length || !carryBoxes) return;
    const K = window.WALK_TS || 1; dt *= K; now *= K;
    const off = !!(window.FpsGuard && FpsGuard.level() >= 2), calm = CALM || ctx.walkOff || window.WALK_OFF || window.CARRY_OFF, h = walkHour(), night = h >= 19 || h < 5, E = 1.36 * 0.25;
    carryBoxes.visible = !off;
    carryList.forEach((c, i) => {
      c.g.visible = !off; if (off) return;
      const A = anchors[c.it.a]; let tx = A.x, tz = A.z, mv = false;
      if (!calm && !night && c.R) { const p = carryAt(c.R, now); tx = p.x; tz = p.z; mv = p.moving; }
      const w = c.g.userData.w || (c.g.userData.w = { x: tx, z: tz }), dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz), step = 1.1 * dt;
      if (d <= step) { w.x = tx; w.z = tz; } else { w.x += dx / d * step; w.z += dz / d * step; mv = true; }
      const sy = A.y - 1.07 + (mv ? Math.abs(Math.sin(now * 7)) * 0.05 : 0);
      c.g.children[0].position.set(w.x, sy, w.z);
      const sway = mv && !CALM ? Math.sin(now * Math.PI * 2 / 0.8) * 0.035 : 0;
      _ce.set(0, 0, sway); _cq.setFromEuler(_ce); _cp.set(w.x, sy + 0.68 + E / 2 + 0.02, w.z); _cs.set(E, E, E);
      _cm.compose(_cp, _cq, _cs); carryBoxes.setMatrixAt(i, _cm);
    });
    carryBoxes.instanceMatrix.needsUpdate = true;
  }
  function carryState() { return carryList.map(c => { const p = c.g.children[0].position; return { a: c.it.a, b: c.it.b, x: p.x, y: p.y, z: p.z, visible: c.g.visible && !!carryBoxes && carryBoxes.visible }; }); }
  function loop() {
    if (!renderer.domElement.isConnected) { running = false; return; }
    if (document.hidden) { setTimeout(() => requestAnimationFrame(loop), 1000); return; }
    const realDt = Math.min(clock.getDelta(), 0.1), dt = CALM ? 0 : realDt, now = CALM ? 0 : performance.now() / 1000;
    animateSky(dt);
    animateSea(now);
    if (HQ && shadowOn && (shadowDirty || popping.length || now - lastShadow > 1)) { if (shadowDirty) shadowize(); renderer.shadowMap.needsUpdate = true; lastShadow = now; shadowDirty = false; }
    spinners.forEach(sp => { sp.m.rotation[sp.axis] += sp.v * dt; });
    walkTick(dt, now);   // WALK_v1
    carryTick(dt, now);   // CARRY_v1
    mateTick(dt, now);   // HOME_MATE3D_v1
    if (ferryBoat) { ferryBoat.position.y = 1.1 + Math.sin(now * 1.3) * 0.05; ferryBoat.rotation.z = Math.sin(now * 0.9) * 0.02; }   // AIRSHIP_v1：飛船輕輕上下晃
    if (ferryShadow) { ferryShadow.visible = !!(water && water.visible); if (ferryShadow.visible) { ferryShadow.position.y = waterY + 0.13; ferryShadow.material.color.copy(water.material.color).multiplyScalar(0.82); } }
    popping = popping.filter(p => {
      p.t += realDt / 0.45;
      const t = Math.min(p.t, 1);
      if (p.bounce) { p.m.position.y = 0.2 + Math.sin(t * Math.PI) * 0.25; }
      else { const e = 1 - Math.pow(1 - t, 3); p.m.scale.setScalar(Math.max(0.01, e * (p.to || 1) * (1 + 0.15 * Math.sin(t * Math.PI)))); }
      return t < 1;
    });
    flyStep(); controls.update(); if (tags.length) { tagEdges(performance.now()); tagLines2(); placeDeclutter.tick(performance.now(), realDt); } updateTags(performance.now());   // PLACE_PICK_v1
    if (laneTags.length) { const far = camera.position.length() > 42;   // FAM_LANES_v1：拉遠時只顯示小巷名
      if (far !== laneFar) { laneFar = far; laneTags.forEach(t => t.children.forEach(c => { c.visible = c.userData.laneFull ? !far : far; })); laneDeclutter.mark(); }
      laneDeclutter.tick(performance.now(), realDt); }
    renderer.render(scene, camera);
    if (guard) guard.frame();
    requestAnimationFrame(loop);
  }

  function mount(el, context) {
    container = el; ctx = context;
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));   // v2.30 省電：上限 1.5
      if (CM) renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
      if (HQ) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; }
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
      camera.position.set(0, 21, 23);
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.enablePan = false;
      controls.minDistance = 12; controls.maxDistance = 50; controls.maxPolarAngle = 1.25;
      controls.autoRotate = true; controls.autoRotateSpeed = 0.5;
      controls.addEventListener('change', () => laneDeclutter.mark());   // FAM_LANES_v1
      controls.addEventListener('change', () => { tagDirty = true; tagEdgeDirty = true; placeDeclutter.mark(); });   // PLACE_PICK_v1
      renderer.domElement.addEventListener('pointerdown', onDown);
      renderer.domElement.addEventListener('pointerup', onUp);
      window.addEventListener('resize', resize);
      clock = new THREE.Clock();
      buildStatic();
      if (window.FpsGuard) guard = FpsGuard.create({ renderer, hasShadow: HQ, shadows: on => { shadowOn = on; sun.castShadow = HQ && on; shadowDirty = true; } });
    }
    if (plateOff !== JSON.stringify(LY().off || [])) { buildPlates(); clearLayer(buildLayer); signature = ''; selected = null; }   // FAM3D_REMOUNT_v1：換了一座開的區不同的島
    setEnvironment(envNow);
    if (ctx.season && ctx.season !== seasonNow) setSeason(ctx.season);
    if (ctx.mainIsle && !mainIsle) buildMainIsle();
    applyBg(); setEnvironment(envNow);
    el.appendChild(renderer.domElement);
    resize();
    const sig = JSON.stringify([ctx.walk || 0, ctx.sig || ctx.S.grid, ctx.S.assessments.length, ctx.bond, ctx.carry, ctx.S.save && ctx.S.save.config, ctx.S.save && ctx.S.save.imgv /* IMGSIG_v1 換圖片也重畫 */, ctx.home, ctx.light, ctx.garden, ctx.marks, ctx.islets, ctx.hall, ctx.placeAt || null /* PLACEAT_v2 搬家要重畫 */]) + weekIdx;
    if (sig !== signature) { signature = sig; buildDynamic(false); }
    floatFix();
    shadowDirty = true;
    if (selected && ctx.onSelect) ctx.onSelect(selected);
    collectTags();   // PLACE_PICK_v1
    if (flyBack && flyOk()) { const fb = flyBack; flyBack = null; flyAnim = { t0: controls.target.clone(), c0: camera.position.clone(), t1: fb.t, c1: fb.c, s: performance.now(), d: 600 }; controls.enabled = false; } else if (flyBack) { controls.target.copy(flyBack.t); camera.position.copy(flyBack.c); flyBack = null; }
    if (!running) { running = true; clock.getDelta(); loop(); }
  }

  // 成長回放：顯示到第 i 週為止的島（null = 現在）
  function setWeek(i, animate) {
    weekIdx = i;
    signature = '';
    buildDynamic(animate !== false); floatFix(); shadowDirty = true; collectTags();
  }

  // 主島剪影在畫面上的位置（看不到時是 null），端到端測試點剪影用
  function mainIsleAt() {
    if (!mainIsle || !camera) return null;
    const p = new THREE.Vector3(0, 1.0, 0).applyMatrix4(mainIsle.matrixWorld).project(camera), r = renderer.domElement.getBoundingClientRect();
    return Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && p.z < 1 ? { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height } : null;
  }
  // 端到端測試用：某一類可以點的東西（light、islet、ferry、mainIsle）在畫面上的位置，看不到時是 null
  function pointAt(kind) {
    if (!camera) return null;
    const r = renderer.domElement.getBoundingClientRect(), out = [];
    root.traverse(o => { if (o.userData && o.userData[kind] && o.visible && (o.isMesh || o.isSprite)) out.push(o); });
    for (const o of out) {
      const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).project(camera);
      if (Math.abs(p.x) < 0.9 && Math.abs(p.y) < 0.9 && p.z < 1) return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
    }
    return null;
  }
  function tagsAt() { const r = renderer.domElement.getBoundingClientRect(); return tags.map(t => { t.sp.getWorldPosition(_p); _p.project(camera); return { key: t.key, arg: t.arg, x: r.left + (_p.x + 1) / 2 * r.width, y: r.top + (1 - _p.y) / 2 * r.height, on: _p.z < 1 && t.sp.visible, op: t.sp.material.opacity, h: Math.max(44, t.sp.userData.px || 0), w: Math.max(44, (t.sp.userData.px || 0) * (t.sp.userData.ar || 1)) }; }); }
  // 12/10 搬建物的介面（PLACE_PICK_v1）：placeAnchor(key, arg) 回傳那個地方的錨點 group；只改它的 position／rotation.y，改完呼叫 placesMoved()
  function placeAnchor(key, arg) { const t = tags.find(x => x.key === key && (arg == null || x.arg === arg)); return t ? t.anchor : null; }
  function placesMoved() { scene.updateMatrixWorld(true); tagDirty = true; placeDeclutter.mark(); }
  window.Island3D = { __mate: () => mateState(), __plates: () => ({ off: plateOff, anchors: Object.keys(anchors), plates: Object.keys(plates), color: Object.keys(plates).reduce((o, k) => { o[k] = plates[k].material.color.getHexString(); return o; }, {}), layers: root.children.filter(c => c === plateLayer).length }), __cam(x, y, z, tx, ty, tz) { controls.enableDamping = false; camera.position.set(x, y, z); controls.target.set(tx, ty, tz); controls.update(); camera.updateMatrixWorld(); renderer.render(scene, camera); }, __isle: (s, x, z) => isleXZ(ISLET_A[s], x, z), HQ, walkPos: (s, t) => walkPos(s, t), walkState, carryState, mount, tagsAt, flying: () => !!flyAnim, placeAnchor, placesMoved, mainIsleAt, pointAt, setWeek, setEnvironment, setSeason, pointsUntil: w => pointsUntil(w), select, plantMesh: (k, ti, st) => plantMesh(k, ti, st), get selected() { return selected; } };
})();
