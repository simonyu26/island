/* 實實島：核心主島 3D（家人島第二階段 2a，爸爸 草圖 2026-10-26）
 * 台灣形狀的主島，五棟建物照台灣的地理放：北端交易所、西北教會、西岸媽祖廟、西南港口、中央玉山聚會所。
 * 主島外面的海上是列島：她的島、每位家人的島、智慧島，從港口有渡船航線連過去。
 * 只有點了「主島」才下載這個檔（工程顧問條件：她的 index.html 不變大、打開 App 不多載入）；全島 3,000 個三角形以內。
 * MainIsle3D.mount(el, ctx)：ctx = {
 *   env: { phase, weather }, places: { port|hall|temple|church|exchange: { name, sub, closed } },
 *   isles: [{ key, name, sub, slot, a（方位，角度÷π）, mine, open }], onPlace(key), onIsle(key) }
 * 去主島、廟、教會都沒有獎勵；這裡不畫紅點、不閃。
 */
(function () {
  /* PALETTE1：3D 色常數（只換名不改色；第 2 期只改這裡的值） */
  const P1C = {
    ai_29: 0x24456a,
    ai_39_2: 0x2b4a6f,
    beni_29: 0x7a2a1f,
    beni_49: 0xa33a2a,
    cha_32: 0x4a3322,
    cha_33_2: 0x5f5a55,
    cream_89_3: 0xfff1c2,
    cream_96_2: 0xfff3c4,
    daidai_80: 0xffb347,
    gray_49: 0x8a8580,
    gray_59: 0xa08a6e,
    gray_light_80: 0xd8d4ce,
    hinoki_73_3: 0xf2a07b,
    hinoki_84: 0xffc89a,
    ishi_73_3: 0xaab6c0,
    kaki_61: 0xe0782f,
    kaki_74: 0xff9f6a,
    kinari_97: 0xfff4e0,
    kinari_97_5: 0xf7f1e5,
    kon_15: 0x1b2440,
    kon_25: 0x2e3a59,
    matcha_47: 0x4f7a3e,
    matcha_55: 0x4f7a3e,
    matcha_59: 0x6f9a5b,
    mizu_55: 0x5d8aa6,
    moegi_69_2: 0x8cc56c,
    moegi_70_8: 0x8cc56c,
    moegi_72_3: 0x8cc56c,
    moegi_74_3: 0x8cc56c,
    moegi_75: 0x8cc56c,
    moegi_75_3: 0x8cc56c,
    moegi_77: 0x8cc56c,
    moegi_77_2: 0x8cc56c,
    moegi_79: 0x8cc56c,
    nezumi_37: 0x2f5d62,
    shu_46: 0xc8452d,
    shu_48: 0xc8452d,
    sora_70_2: 0x6fb4d8,
    sumi_17_2: 0x2f2a26,
    suna_82_3: 0xe9dcc4,
    suna_83_4: 0xd8d4ce,
    suna_84: 0xf6c9a8,
    suna_84_2: 0xe9dcc4,
    suna_88_5: 0xe9dcc4,
    tsuchi_47_3: 0x9a6b4a,
    tsuchi_49: 0x9a6b4a,
    umi_88_2: 0xcfe0f0,
    umi_89_4: 0xcfe8f3,
    umi_91: 0xcfe8f3,
    wakatake_57_2: 0x6fb36a,
    wakatake_61: 0x6fb36a,
    wakatake_64: 0x6fb36a,
    wakatake_67_3: 0x6fb36a,
    wakatake_72: 0x6fb36a,
    wakatake_74: 0x6fb36a,
    washi_99_2: 0xfffdf8,
    white_100: 0xffffff,
    yamabuki_67: 0xd9a03a,
    yamabuki_70: 0xd9a03a,
    yamabuki_80: 0xd9a03a
  };
  // 台灣外形：經緯度關鍵點（順時針，從北端富貴角開始），Catmull-Rom 平滑成 120 點
  const TW = [[121.56, 25.30], [121.75, 25.15], [121.93, 25.02], [121.85, 24.85], [121.83, 24.60], [121.86, 24.50], [121.70, 24.20], [121.62, 23.98],
    [121.55, 23.60], [121.45, 23.30], [121.37, 23.05], [121.18, 22.80], [120.95, 22.50], [120.88, 22.25], [120.85, 21.90], [120.70, 21.95],
    [120.63, 22.30], [120.45, 22.50], [120.27, 22.62], [120.17, 22.95], [120.10, 23.10], [120.15, 23.40], [120.20, 23.70], [120.35, 24.00],
    [120.50, 24.25], [120.70, 24.60], [120.90, 24.85], [121.05, 25.05], [121.30, 25.15], [121.40, 25.25]];
  const LON0 = 121.0, LAT0 = 23.6, K = 7.6, COS = Math.cos(LAT0 * Math.PI / 180);
  const xz = (lon, lat) => ({ x: (lon - LON0) * COS * K, z: -(lat - LAT0) * K });   // 北邊在 -z（鏡頭從南方看過去）
  // 五棟建物：爸爸 草圖的位置
  const PLACE = {
    exchange: Object.assign(xz(121.55, 25.03), { ic: '🧮' }),   // 北端（台北）
    church: Object.assign(xz(121.02, 22.72), { ic: '' }),     // 台東（爸爸 10/27 從新竹一帶搬過來，和預留空位對調）
    temple: Object.assign(xz(120.51, 24.05), { ic: '' }),   // 媽祖廟、教會的名牌不放圖示，兩邊對等（美術 10/30）     // 西岸中部（鹿港）
    port: Object.assign(xz(120.22, 23.00), { ic: '🎈' }),       // 西南（安平）：飛船碼頭（10/27 主島浮空）
    hall: Object.assign(xz(120.96, 23.47), { ic: '🏔️', top: 2.6 })   // 玉山山頂（爸爸 10/27：聚會所在山上，不是山旁邊）
  };
  // 預留 5 個建物空位（10/27 決定）：先不畫，只讓樹避開；以後新增建物就放進其中一格
  const SPARE = [xz(121.75, 24.70), xz(121.25, 23.25), xz(120.98, 24.72), xz(120.74, 22.02), xz(120.80, 24.30)];
  const TREES = [];
  const LIFT = 3.5;   // 主島完全浮在空中、脫離海面（爸爸 10/27）：整座島和名牌抬高這麼多；底下照舊是整片海
  const PEAK = xz(120.96, 23.47);   // 玉山
  const RIDGE = [[121.64, 24.66, 1.6], [121.40, 24.55, 2.0], [121.28, 24.25, 2.4], [121.15, 23.95, 2.6], [120.82, 23.20, 2.6], [120.80, 22.90, 2.2], [120.78, 22.55, 1.6], [120.80, 22.25, 1.1]];
  // 列島：以主島為中心，各島方位固定（爸爸 2026-10-26：她東、爸爸西、媽媽南、姐姐北、姑姑西南；s.a 是角度÷π，0 東、0.5 南、1 西、-0.5 北）
  const RAIN_N = 1200, RAIN_LEN = 1.0, RAIN_DX = -0.08;   // WEATHER_SYNC_v1：總覽的雨（線）
  const RX = 13.5, RZ = 19;   // 列島排成橢圓（主島南北長），直式手機也放得下

  let renderer, scene, camera, controls, clock, container, ctx, root, isleLayer, labelLayer, water, hemi, sun, glassMat;
  let guard = null;   // 自動調畫質（v2.39 共用的 fpsguard.js）；主島沒有影子，只調解析度
  let running = false, boat = null, downAt = null, sigIsles = '', mist = null, rain = null, flash = 0;
  const CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hsl = {};
  const lin = c => { if (!c || !c.convertSRGBToLinear) return c; c.getHSL(hsl); if (hsl.s > 0.05) c.setHSL(hsl.h, Math.min(1, hsl.s * 1.3), hsl.l); return c.convertSRGBToLinear(); };
  const std = (color, extra) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: 0.85, metalness: 0 }, extra)); lin(m.color); lin(m.emissive); return m; };
  const M = {};
  const mat = (k, c, x) => M[k] || (M[k] = std(c, x));
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x || 0, (y || 0) + h / 2, z || 0); return b; };
  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  function outline() {
    const n = TW.length, P = TW.map(p => xz(p[0], p[1])), out = [];
    const cr = (a, b, c, d, t, k) => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t * t * t);
    for (let i = 0; i < n; i++) for (let s = 0; s < 4; s++) {
      const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n], t = s / 4;
      out.push({ x: cr(a, b, c, d, t, 'x'), z: cr(a, b, c, d, t, 'z') });
    }
    return out;
  }
  function slab(pts, scale, depth, y, m) {
    const sh = new THREE.Shape();
    pts.forEach((p, i) => { const x = p.x * scale, yy = -p.z * scale; if (i) sh.lineTo(x, yy); else sh.moveTo(x, yy); });
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(g, m); mesh.position.y = y; return mesh;
  }

  // 浮空群島（FLOAT_v1）：幾個小網格合成一個（雲海、岩底、瀑布各 1 個 draw call），頂點顏色依高度上亮下暗
  function merged(parts) {
    const P = [], N = [], C = [], c = new THREE.Color();
    parts.forEach(p => {
      p.geo.applyMatrix4(p.m); const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
      g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, a = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < a.length; i += 3) { P.push(a[i], a[i + 1], a[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); c.copy(p.bot).lerp(p.top, y1 > y0 ? (a[i + 1] - y0) / (y1 - y0) : 1); C.push(c.r, c.g, c.b); }
      if (g !== p.geo) g.dispose(); p.geo.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return out;
  }
  const at = (x, y, z, sx, sy, sz, ry) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry || 0), new THREE.Vector3(sx, sy, sz));
  const linC = h => new THREE.Color(h).convertSRGBToLinear();
  // 雲海：下層一大片暗底＋12 片扁平的雲（每片 16 個三角形），三種大小、兩層高度、相鄰重疊三成以上（美術 10/29）；雲不動
  // 顏色自己算在頂點上（不受光、不套色調映射、平滑）：上亮下暗只差一點；越往外越接近天色，外緣就是天色，看不到雲海的邊（不透明，工程顧問 10/29）
  // 雲色：總覽的雲只吃三成天色、其餘是紙米白；晚上比天空亮一階；雨天灰（美術 10/29）
  const FLOAT = { pebble: 0, puffs: 1, seaN: 9 };   // 三角形超過時照這個順序減：浮石、雲海片數、小島的浮雲留 1 朵（工程顧問 10/29）
  const PAPER = P1C.washi_99_2, CLOUD_NIGHT = 0x56659c, CLOUD_WET = 0xa9a59c;
  let cloudSea = null, cloudBase = null, puffs = null, puffBase = null, lastCloud = null, lastSky = null, lodTrees = [], lodFar = false, mistOn = false;
  function buildCloudSea() {
    const r = rng(97), parts = [], one = new THREE.Color(1, 1, 1), dim = new THREE.Color(0.9, 0.9, 0.9);
    parts.push({ geo: new THREE.CircleGeometry(95, 12).rotateX(-Math.PI / 2), m: at(0, -8.6, 0, 1, 1, 1), top: dim, bot: dim });   // 縫隙底下的暗底
    const ring = [[0, 0, 22, -6.8]].concat(
      [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2 + 0.3; return [Math.cos(a) * 24, Math.sin(a) * 30, 19 + r() * 4, -7.4]; }),
      [0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 + 0.9; return [Math.cos(a) * 50, Math.sin(a) * 54, 30 + r() * 5, -8.1]; })).slice(0, FLOAT.seaN);   // 雲海放低，島的岩底整個露出來、浮在雲上
    ring.forEach(([x, z, R, y]) => parts.push({ geo: new THREE.SphereGeometry(1, 8, 2), m: at(x, y, z, R * (1.15 + r() * 0.2), 1.6 + R * 0.04, R, r() * 3), top: one, bot: dim }));
    const geo = merged(parts); cloudBase = shadeOf(geo, true);   // 離中心 45 以內是雲色，75 以外就是天色（地平線柔和）
    cloudSea = new THREE.Mesh(geo, M.cloudSea = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }));   // 遠近已經算在頂點色裡，不再疊場景的霧
    scene.add(cloudSea);
  }
  function shadeOf(geo, far) {   // 每個頂點：明暗（0.9～1）、換成天色的比例
    const a = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array, cnt = a.length / 3, b = new Float32Array(cnt * 2);
    for (let i = 0; i < cnt; i++) b[i * 2] = c[i * 3] * (0.94 + 0.06 * Math.max(0, n[i * 3 + 1])), b[i * 2 + 1] = far ? Math.max(0, Math.min(1, (Math.hypot(a[i * 3], a[i * 3 + 2]) - 45) / 30)) : 0;
    return b;
  }
  function paint(mesh, base, cloud, sky) {
    const col = mesh.geometry.attributes.color, c = col.array, t = new THREE.Color();
    for (let i = 0; i < base.length / 2; i++) { t.copy(cloud).multiplyScalar(base[i * 2]).lerp(sky, base[i * 2 + 1]); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
    col.needsUpdate = true;
  }
  function paintClouds(cloud, sky) {   // 天色一變就重算頂點色（雲海約 300 個頂點、島邊的浮雲約 300 個）
    lastCloud = cloud; lastSky = sky;
    if (cloudSea) paint(cloudSea, cloudBase, cloud, sky);
    if (puffs) paint(puffs, puffBase, cloud, sky);
  }
  // 拿掉一層物件並釋放 GPU 資源：名牌的貼圖和材質、各島自己的 geometry；共用的材質（mat() 快取、星星）和 Sprite 的 geometry 不丟
  function clearLayer(L) {
    while (L.children.length) {
      const c = L.children[0]; L.remove(c);
      c.traverse(o => {
        if (o.isSprite) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        else if (o.geometry) o.geometry.dispose();
      });
    }
  }
  function labelSprite(text, sub, opts) {
    opts = opts || {};
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    const font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    g.font = `700 44px ${font}`; const w1 = g.measureText(text).width;
    g.font = `500 32px ${font}`; const w2 = sub ? g.measureText(sub).width : 0;
    const H = sub ? 120 : 76, eb = opts.badge ? Math.round(H * 1.15) : 0, pad = eb ? Math.round(eb * 0.4) + 6 : 0, W = Math.ceil(Math.max(w1, w2) + 48) + pad, rx = eb ? Math.round(eb * 0.6) : 0, top = eb ? Math.round(eb * 0.35) : 0;   // ISLE_QUEST_v1 信封像郵票貼在名牌右上角（爸爸 11/8 選；美術 11/8）：約名牌高 1.15 倍，橫向約四成壓進名牌框內、縱向約一半；名牌右邊多留 pad（壓進去的寬度＋約 2px），文字往左排、名牌加寬，郵票不蓋字；貼圖左右各多 rx、上面多 top，名牌中心位置不動
    cv.width = W + rx * 2; cv.height = H + top;
    if (eb) g.translate(rx, top);
    g.fillStyle = opts.bg || 'rgba(255,255,255,0.92)';
    g.beginPath(); const r = 22; g.moveTo(2 + r, 2); g.arcTo(W - 2, 2, W - 2, H - 2, r); g.arcTo(W - 2, H - 2, 2, H - 2, r); g.arcTo(2, H - 2, 2, 2, r); g.arcTo(2, 2, W - 2, 2, r); g.fill();
    g.fillStyle = opts.color || '#5b3a6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 44px ${font}`; g.fillText(text, (W - pad) / 2, sub ? 40 : H / 2);
    if (sub) { g.font = `500 32px ${font}`; g.fillStyle = '#8a6a7a'; g.fillText(sub, (W - pad) / 2, 88); }
    if (eb) { g.setTransform(1, 0, 0, 1, 0, 0); const b = opts.badge, sw = b.img.width / 2; g.drawImage(b.img, b.open ? sw : 0, 0, sw, b.img.height, rx + W - eb * 0.4, 0, eb, eb); }   // ISLE_QUEST_v1：名牌畫完再貼信封，蓋過外框；左半封著、右半打開
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false }));
    const k = (opts.scale || 1) * 0.012; sp.scale.set((W + rx * 2) * k, (H + top) * k, 1); sp.renderOrder = top ? 11 : 10; if (top) { sp.userData.lift = top / 2 * k; sp.userData.badge = opts.badge.open ? 'seen' : 'new'; }   // ISLE_QUEST_v1：有徽章時貼圖變高，中心要抬高 lift 名牌底邊才不動
    return sp;
  }

  // ---------- 五棟建物（每棟一個 group，userData.place 是點了要開的地方） ----------
  let glowK = 0.8;
  const lampMat = () => M.lamp || (M.lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(P1C.yamabuki_80).multiplyScalar(glowK), toneMapped: false }));   // BUILD_v1：三棟共用的夜光
  function windows(g, n, w, y, z, h) { for (let i = 0; i < n; i++) g.add(box(0.16, h || 0.22, 0.04, glassMat, (i - (n - 1) / 2) * w, y, z)); }
  function exchange() {   // EXCHANGE3D_v1 交易所（大稻埕洋樓風，遠版 ≤144）：兩層街屋、山頭弧形、一樓亭仔腳柱列、二樓三扇窗
    const g = new THREE.Group(), wash = mat('washStone', P1C.suna_83_4), col = mat('stone', 0xf7f1e5);
    g.add(box(1.9, 1.25, 1.1, wash, 0, 0, -0.1));
    g.add(box(2.0, 0.1, 0.25, col, 0, 0.55, 0.52));   // 一樓騎樓上緣
    for (let i = 0; i < 4; i++) g.add(box(0.14, 0.55, 0.14, col, -0.75 + i * 0.5, 0, 0.58));   // 亭仔腳的柱子
    g.add(box(2.0, 0.22, 0.12, wash, 0, 1.25, 0.4));   // 女兒牆
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 6, 1, false, -Math.PI / 2, Math.PI), wash); arc.rotation.x = -Math.PI / 2; arc.position.set(0, 1.44, 0.4); g.add(arc);   // 山頭的弧形
    for (let i = 0; i < 3; i++) g.add(box(0.16, 0.32, 0.04, lampMat(), (i - 1) * 0.55, 0.7, 0.46));   // 二樓三扇窗（夜光和廟燈籠、教會彩窗同一個強度；深綠窗框和半圓拱留給近版）
    return g;
  }
  function church() {   // 教會（CHURCH_BACK_v1：公東教堂風＋鐘樓，遠版 ≤84）：清水混凝土方塊、頂樓小堂、正面右側高鐘樓、鐘樓頂金十字架、彩繪玻璃窗帶
    const g = new THREE.Group(), conc = mat('concrete', P1C.gray_light_80), gold = mat('crossGold', P1C.yamabuki_70);
    g.add(box(1.3, 1.45, 1.0, conc));
    const chap = box(0.75, 0.42, 0.65, conc, -0.15, 1.45, -0.1); g.add(chap);
    const roof = box(0.85, 0.08, 0.78, mat('roofDark', 0x4a3322), -0.15, 1.9, -0.1); roof.rotation.z = 0.22; g.add(roof);
    g.add(box(0.32, 2.55, 0.32, mat('towerWhite', 0xf7f1e5), 0.62, 0, 0.36));   // 鐘樓（10/27 示意圖那座，比主體高一截）
    [box(0.075, 0.55, 0.075, gold, 0.62, 2.55, 0.36), box(0.31, 0.08, 0.08, gold, 0.62, 2.88, 0.36)].forEach(c => { c.userData.tint = new THREE.Color(0.69, 0.46, 0.115); g.add(c); });   // 鐘樓頂的金十字架：放大 1.25、加粗 1.3、山吹（美術 10/31）；併進發光網格，晚上看得到；tint 照畫面實測：晚上（夜光最強）等於彩窗山吹格、不比彩窗亮，白天暗一階（美術 10/31 18:20、18:24）
    g.add(box(0.9, 0.5, 0.05, lampMat(), -0.12, 0.55, 0.51));   // 正面的彩繪玻璃窗帶（近版才分成 3×4 格）
    return g;
  }
  function temple() {   // 媽祖廟（鹿港天后宮風，遠版 ≤156）：紅牆三開間、屋頂中高兩低、燕尾更翹、兩盞燈籠
    const g = new THREE.Group(), red = mat('templeRed', P1C.shu_46), tile = mat('tile', P1C.kaki_61), gold = mat('gold', P1C.daidai_80);
    g.add(box(1.8, 0.2, 1.2, mat('step', P1C.suna_82_3)));
    g.add(box(1.5, 0.72, 0.9, red, 0, 0.2, 0));
    const ridge = (w, h, y, x) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(h, h, w, 3, 1), tile); r.rotation.z = Math.PI / 2; r.scale.set(1, 1, 0.85); r.position.set(x, y, 0); g.add(r); };
    ridge(0.9, 0.55, 1.35, 0); ridge(0.62, 0.42, 1.12, -0.72); ridge(0.62, 0.42, 1.12, 0.72);   // 三川脊：中間高、兩側低
    const ridgeC = mat('tileDeep', 0xc0601f);   // 屋脊和燕尾用瓦橘深一階，金色只留門楣和簷下橫帶（美術 10/30）
    g.add(box(1.5, 0.06, 0.05, gold, 0, 0.86, 0.47));   // 簷下金色橫帶
    [-1, 1].forEach(s => { const tail = box(0.08, 0.25, 0.07, ridgeC, s * 0.5, 1.6, 0); tail.rotation.z = -s * 0.85; g.add(tail);   // 燕尾：短四成、角度照舊（美術 10/30：不要像牛角）
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 3), lampMat()); lan.position.set(s * 0.45, 0.82, 0.55); g.add(lan); });
    g.add(box(0.5, 0.48, 0.05, mat('door', P1C.beni_29), 0, 0.2, 0.46));
    return g;
  }
  function port() {   // 飛船碼頭（主島浮在空中，10/27）：伸出島邊的木棧橋、碼頭小屋、一艘小飛船
    const g = new THREE.Group(), wood = mat('wood', P1C.tsuchi_49);
    g.add(box(0.9, 0.7, 0.8, mat('hut', 0xf7f1e5), 0, 0, 0));
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 4, 1), mat('roofBlue', 0x3f7fa8)); r.rotation.y = Math.PI / 4; r.position.y = 0.92; g.add(r);
    windows(g, 2, 0.35, 0.3, 0.41);
    const pier = box(0.45, 0.1, 2.6, wood, -1.0, -0.25, 1.0); pier.rotation.y = 0.6; g.add(pier);
    boat = new THREE.Group();
    boat.add(box(0.42, 0.2, 0.7, mat('hull', P1C.white_100)));   // 吊艙
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), glassMat); win.position.set(0, 0.1 + 0.02, 0.355 + 0.01); win.castShadow = false; boat.add(win);   // 小窗 [0.2, 0.08, 0.02, 0.02, 0.355]：和智慧島 AIRSHIP.win 同一組（相對吊艙中心，吊艙中心 y = 0.1）；做成一片平面貼在盒子正面的位置（+2 三角形，工程顧問 10/30），從後面看本來就被吊艙擋住；用窗戶的 glassMat，跟著天色亮
    const bal = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 4), mat('balloon', P1C.kaki_61)); bal.scale.set(0.9, 0.75, 1.6); bal.position.y = 0.75; boat.add(bal);   // 氣囊
    boat.add(box(0.03, 0.4, 0.03, mat('wood', P1C.tsuchi_49), -0.15, 0.25, 0)); boat.add(box(0.03, 0.4, 0.03, mat('wood', P1C.tsuchi_49), 0.15, 0.25, 0));
    { const ms = boat.children.filter(c => c.material !== glassMat); ms.forEach(c => boat.remove(c)); boat.add(bakeColor(ms)); }   // MAINMERGE_v1：吊艙、氣囊、桿 4 → 1
    boat.position.set(-1.9, -0.25, 2.0); boat.rotation.y = 0.6; g.add(boat);
    return g;
  }
  function hall() {   // 玉山聚會所：木造大屋頂（草圖的三角形屋頂），門口一塊公告板
    const g = new THREE.Group(), wood = mat('hallWood', 0x9a6b4a);
    g.add(box(1.5, 0.6, 1.2, wood));
    const r = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.2, 4, 1), mat('hallRoof', P1C.cha_32)); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.85); r.position.y = 1.2; g.add(r);
    g.add(box(0.5, 0.45, 0.05, mat('board', 0x4f7a3e), 0.95, 0.15, 0.7));
    g.add(box(0.05, 0.45, 0.05, wood, 0.95, -0.15, 0.7));
    windows(g, 2, 0.6, 0.25, 0.61);
    return g;
  }
  const BUILD = { exchange, church, temple, port, hall };
  // 近版（BUILD_v1）：每棟一個細節網格＋一個發光網格；第一次需要時才建（工程顧問 10/29）
  const PAL = { templeRed: P1C.shu_46, pillar: 0xa33a2a, plinth: P1C.suna_82_3, gold: P1C.daidai_80, door: P1C.beni_29, jade: 0x2f8a6a, ai: P1C.ai_39_2, concrete: P1C.gray_light_80, line: 0xa9a59c, dark: 0x2f2a26,
    washi: P1C.washi_99_2, wash: P1C.suna_83_4, washLine: 0xa9a59c, frame: P1C.nezumi_37, medal: 0xa9a59c,
    shu: P1C.shu_48, yamabuki: P1C.yamabuki_70, matcha: P1C.matcha_47, glassAi: P1C.ai_39_2, lamp: 0xffd98a, lampWarm: P1C.yamabuki_80 };   // 新顏色（美術 10/29；色票表 C.*）
  Object.assign(PAL, { plankLine: 0x6b4a2b, rail: 0x9a6b4a, bollard: P1C.cha_33_2, rope: P1C.suna_82_3, sign: P1C.suna_88_5, hallBeam: 0x6b4a2b, hallRoof: 0x6b4a2b });   // NEAR2_v1：木色深一階、繫繩石階色、招牌淺紙色
  const NEAR_IN = 16, NEAR_OUT = 19; const NEAR_FAR = 22, NEAR_FAR_OUT = 21; const NEAR_BUDGET = 340, NEAR_SWAP = 2; let farOn = false;   // NEAR22_v1 鏡頭到視線中心 ≥22 就不換近版（比的時候留 0.01，正好 22 的浮點誤差不會漏）；拉回 21 以下才恢復照距離換
  // 教會彩繪玻璃（CHURCH_BACK_v1，美術 11/1）：四色降彩度，上到下 BGAB／ARBG／GBRA
  const GLASS = { B: 0x2b4a6f, G: 0x6f8f6a, A: P1C.yamabuki_67, R: 0xa8584a }, GLASS_ROWS = ['BGAB', 'ARBG', 'GBRA'], GW = 0.21, GH = 0.15, GX = -0.12, GY = 0.66, GZ = 0.556, GIN = 0.07;
  function glassCols(hex, night) {   // 一格四角 [左上, 右上, 左下, 右下]（sRGB 算完再轉線性）
    const mix = (c, h, t) => c.clone().lerp(new THREE.Color(h), t), base = new THREE.Color(hex);
    let q;
    if (!night) { const b = base.clone().multiplyScalar(0.7), top = mix(b, P1C.umi_89_4, 0.3), bot = b.clone().multiplyScalar(0.78); q = [mix(top, P1C.umi_89_4, 0.5), top, bot, bot]; }   // 白天：外面看偏暗、上緣反天空、左上角斜向反光
    else { const b = mix(base.clone().multiplyScalar(1.1), 0xffc070, 0.18), top = b.clone().multiplyScalar(0.85), bot = mix(b, 0xfff1c2, 0.15); q = [top, top, bot, bot]; }   // 晚上：裡面透出暖光（美術建議 ×1.35，畫面實測最亮那格比十字架亮兩成多，改 ×1.1）
    return q.map(c => new THREE.Color(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)).convertSRGBToLinear());
  }
  function glassInit(n) {   // 發光網格前 72 個頂點是 12 格玻璃（PlaneGeometry 展開的順序：左上、左下、右上、左下、右下、右上）
    n.glass = {};
    [false, true].forEach(night => { const arr = new Float32Array(72 * 3); let v = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const q = glassCols(GLASS[GLASS_ROWS[2 - r][c]], night); [0, 2, 1, 2, 3, 1].forEach(i => { arr.set([q[i].r, q[i].g, q[i].b], v * 3); v++; }); }
      n.glass[night ? 'n' : 'd'] = arr; });
    glassSet(n);
  }
  function glassSet(n) { if (!n.glass || !n.glow) return; const a = n.glow.geometry.attributes.color; a.array.set(glowK >= 1 ? n.glass.n : n.glass.d, 0); a.needsUpdate = true; }
  const near = {};   // k → { body, glow, on }
  const bx = (w, h, d, c, x, y, z, rz, ry, glow) => ({ geo: new THREE.BoxGeometry(w, h, d), m: new THREE.Matrix4().compose(new THREE.Vector3(x || 0, (y || 0) + h / 2, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c), glow });
  const disc = (r, n, half, c, x, y, z, glow) => ({ geo: new THREE.CircleGeometry(r, n, 0, half ? Math.PI : Math.PI * 2), m: new THREE.Matrix4().makeTranslation(x, y, z), top: linC(c), bot: linC(c), glow });
  const quad = (w, h, c, x, y, z) => ({ geo: new THREE.PlaneGeometry(w, h), m: new THREE.Matrix4().makeTranslation(x, y, z), top: linC(c), bot: linC(c), glow: 1 });
  const NEAR = {
    temple: () => [   // 三川殿正面 4 根紅柱和石柱礎、兩側小門、屋脊剪黏、門楣
      ...[-0.68, -0.35, 0.35, 0.68].map(x => bx(0.09, 0.64, 0.09, PAL.pillar, x, 0.28, 0.52)), bx(1.5, 0.08, 0.14, PAL.plinth, 0, 0.2, 0.52),   // 深一階的紅柱＋石柱礎（石階色）
      bx(0.26, 0.38, 0.04, PAL.door, -0.53, 0.2, 0.465), bx(0.26, 0.38, 0.04, PAL.door, 0.53, 0.2, 0.465),
      bx(0.15, 0.15, 0.06, PAL.jade, -0.11, 1.6, 0, Math.PI / 4), bx(0.15, 0.15, 0.06, PAL.ai, 0.11, 1.6, 0, Math.PI / 4),
      bx(0.5, 0.06, 0.03, PAL.gold, 0, 0.6, 0.49)],   // 門楣（金）
    church: () => {   // 正面 3×4 彩繪玻璃格窗＋淺石框、窗下入口深色門、側面兩道細長窗（避開鐘樓）、鐘樓的鐘窗、樓層線（CHURCH_BACK_v1）
      const out = [];
      out.push(bx(1.0, 0.53, 0.02, PAL.washi, -0.12, 0.555, 0.54));   // 淺石框（白天彩窗和清水混凝土分得開）
      out.push({ geo: new THREE.PlaneGeometry(4 * GW, 3 * GH), m: new THREE.Matrix4().makeTranslation(GX, GY + GH, GZ - 0.003), top: linC(P1C.sumi_17_2), bot: linC(P1C.sumi_17_2) });   // 鉛條：墨色底板，玻璃往內縮露出縫（美術 11/1）
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push(quad(GW * (1 - 2 * GIN), GH - GW * 2 * GIN, P1C.white_100, GX + (c - 1.5) * GW, GY + r * GH, GZ));   // 12 格玻璃（顏色由 glassInit 依白天／晚上填）
      out.push(bx(0.3, 0.44, 0.04, PAL.dark, -0.12, 0, 0.51));
      out.push(bx(0.04, 0.5, 0.12, PAL.lamp, -0.66, 0.45, 0.2, 0, 0, 1), bx(0.04, 0.5, 0.12, PAL.lamp, -0.66, 0.45, -0.2, 0, 0, 1));
      out.push(bx(0.16, 0.3, 0.02, PAL.dark, 0.62, 1.95, 0.525));   // 鐘樓的鐘窗
      out.push(bx(1.34, 0.05, 1.04, PAL.line, -0.0, 1.18, 0));
      return out;
    },

    // NEAR2_v1 飛船碼頭（美術 10/31 原則＋11/2 九點；三角形預算：每棟近版 ≤ 170，和廟／教會／交易所近版（98～120）同一級；工程顧問 10/29：零件全 inline、夜光併 glowV）
    //   省面的做法：柱、桿、扶手、椽頭、風向袋用 4 面開口方柱（CylinderGeometry 4 段 openEnded，8 面，不畫上下蓋）；門、招牌、紙片、繫繩用單面平面（2 面）；只有要從上面看到頂面的零件（繫船柱、台階、屋簷、燈頭）才用盒子（12 面）
    port: () => {
      const RY = 0.6, s6 = Math.sin(RY), c6 = Math.cos(RY), PC = [-1.0, 1.0];   // 棧橋中心（遠版 pier）、長 2.6、寬 0.45、面 y -0.15；海側末端是 −along 那一頭
      const at = (along, lat) => [PC[0] + along * s6 + lat * c6, PC[1] + along * c6 - lat * s6];   // 棧橋座標 → 建物座標
      const pb = (w, h, d, c, along, lat, y, glow) => { const q = at(along, lat); return bx(w, h, d, c, q[0], y, q[1], 0, RY, glow); };
      const vp = (w, h, c, along, lat, y) => { const q = at(along, lat); return { geo: new THREE.CylinderGeometry(w * 0.6, w * 0.6, h, 3, 1, true), m: new THREE.Matrix4().compose(new THREE.Vector3(q[0], y + h / 2, q[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, RY + Math.PI / 4, 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) }; };   // 直立 3 面開口柱（6 面；0.04 寬的柱子看不出是三角形）
      const hp = (w, len, c, along, lat, y, ry, r2) => { const q = at(along, lat), g = new THREE.CylinderGeometry((r2 == null ? w : r2) / Math.SQRT2, w / Math.SQRT2, len, r2 == null ? 3 : 4, 1, true); if (r2 != null) g.rotateY(Math.PI / 4); g.rotateX(Math.PI / 2); return { geo: g, m: new THREE.Matrix4().compose(new THREE.Vector3(q[0], y, q[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, RY + (ry || 0), 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) }; };   // 橫放開口柱（沿 along；ry π/2 改沿 lat）、y 是中心；扶手 3 面，r2 給就是 4 面漸細（風向袋）
      const pq = (w, h, c, x, y, z, ry, rz) => ({ geo: new THREE.PlaneGeometry(w, h), m: new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) });   // 單面平面（貼在牆上的門、招牌）
      const rope = (a, b, y1, y2, c) => { const A = at(a[0], a[1]), B = at(b[0], b[1]), dx = B[0] - A[0], dz = B[1] - A[1], dy = y2 - y1, L = Math.hypot(dx, dy, dz), g = new THREE.PlaneGeometry(0.03, L); g.rotateX(Math.PI / 2);
        return { geo: g, m: new THREE.Matrix4().compose(new THREE.Vector3((A[0] + B[0]) / 2, (y1 + y2) / 2, (A[1] + B[1]) / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(dy / L), Math.atan2(dx, dz), 0, 'YXZ')), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) }; };   // 繫繩：一條平面（2 面）
      const out = [];
      [-0.12, 0, 0.12].forEach(l => { const q = at(0, l), o = pq(0.012, 2.5, PAL.plankLine, q[0], -0.149 - 1.25, q[1], RY); o.m.multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)); out.push(o); });   // 三條板縫線（平面躺平：pq 的 y 是底、中心在 y＋1.25，所以先減 1.25，躺平後中心才在 y −0.149）
      [-1.0, 0.9].forEach(a => [-0.2, 0.2].forEach(l => out.push(vp(0.04, 0.3, PAL.rail, a, l, -0.15))));   // 欄杆柱每側 2 根
      [-0.2, 0.2].forEach(l => out.push(hp(0.03, 1.94, PAL.rail, -0.05, l, 0.145)));   // 每側一根橫扶手連起柱頂（美術 11/2 ①）
      [[-1.22, -0.16], [-0.45, -0.2]].forEach(([a, l]) => out.push(pb(0.07, 0.16, 0.07, PAL.bollard, a, l, -0.15)));   // 飛船那一側兩根繫船柱（末端一根、中段一根；盒子，從上面看得到頂）
      out.push(vp(0.04, 0.62, PAL.rail, -1.2, 0.17, -0.15)); out.push(pb(0.1, 0.1, 0.1, PAL.lamp, -1.31, 0.17, 0.41, 1));   // 棧橋末端燈柱，燈頭往末端外側挑出 0.11（美術 11/2 ④，不和繫繩疊）（夜光 1）
      out.push(vp(0.025, 0.75, PAL.rail, -1.15, -0.19, -0.15));   // 風向袋桿（末端飛船側）
      [0, 1, 2, 3, 4].forEach(i => { const w0 = 0.11 * (1 - 0.1 * i), w1 = 0.11 * (1 - 0.1 * (i + 1)), dd = 0.12 + i * 0.11, yc = 0.56 - dd * 0.23; const o = hp(w0, 0.11, i % 2 ? PAL.washi : PAL.shu, -1.15, -0.19 - dd, yc, Math.PI / 2, w1); o.m.multiply(new THREE.Matrix4().makeRotationX(0.23)); out.push(o); });   // 風向袋 5 段：朱 washi 相間、往下垂約 13°、尾端漸細到 60%，開口方柱正好像袋口（美術 11/2 ②）
      out.push(rope([-1.22, -0.16], [-0.1, -1.25], -0.06, -0.08, PAL.rope)); out.push(rope([-0.45, -0.2], [0.7, -1.25], -0.06, -0.08, PAL.rope));   // 吊艙兩條繫繩到繫船柱（飛船停在棧橋 −lat 外側，船位約 along 0.3、lat −1.3）
      out.push(pq(0.26, 0.42, PAL.dark, -0.454, 0, 0.1, -Math.PI / 2)); out.push(pq(0.37, 0.15, PAL.dark, -0.454, 0.455, 0.1, -Math.PI / 2)); out.push(pq(0.34, 0.12, PAL.sign, -0.458, 0.47, 0.1, -Math.PI / 2));   // 登船口：小屋朝棧橋那一面的深色門、門上不寫字的小招牌（深色框，淺牆上才看得到；正面兩扇窗不動）
      out.push(Object.assign(pq(0.1, 0.1, PAL.lamp, -0.47, 0.58, -0.16, -Math.PI / 2), { glow: 1 }));   // 登船口屋簷下一盞燈：貼牆的發光方片（夜光 2）
      return out;   // 約 142 面
    },
    // NEAR2_v1 玉山聚會所（美術 10/31：原住民元素只到建築構造：椽頭、木台階、石板基座；不放圖騰紋樣；夜光 1 盞門廊）
    hall: () => {
      const vp = (w, h, c, x, y, z) => ({ geo: new THREE.CylinderGeometry(w * 0.6, w * 0.6, h, 3, 1, true), m: new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 6, 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) });   // 直立 3 面開口柱（6 面）
      const hz = (w, len, c, x, y, z, n) => { const g = new THREE.CylinderGeometry(w * 0.6, w * 0.6, len, n || 3, 1, true); if (!n) g.rotateY(Math.PI / 6); g.rotateX(Math.PI / 2); return { geo: g, m: new THREE.Matrix4().makeTranslation(x, y, z), top: linC(c), bot: linC(c) }; };   // 沿 z 橫放的開口柱（3 面椽頭或 n 面圓木）、y 是中心
      const pq = (w, h, c, x, y, z, rz) => ({ geo: new THREE.PlaneGeometry(w, h), m: new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz || 0)), new THREE.Vector3(1, 1, 1)), top: linC(c), bot: linC(c) });   // 貼在朝 +z 牆面上的單面平面
      const out = [];
      out.push(bx(0.12, 0.12, 0.12, PAL.hallBeam, 0, 1.72, 0, 0, Math.PI / 4));   // 屋頂尖的木構件（四坡頂沒有屋脊，改成頂端一塊）
      [-0.55, -0.18, 0.18, 0.55].forEach(x => out.push(hz(0.07, 0.16, PAL.hallBeam, x, 0.635, 0.93)));   // 前山牆露出的椽頭
      [-0.42, 0.42].forEach(x => out.push(vp(0.08, 0.62, PAL.hallBeam, x, 0, 0.78)));   // 門廊柱
      [0, 1].forEach(i => out.push(bx(0.72, 0.05, 0.1, PAL.plinth, 0, -0.05 * i, 0.68 + i * 0.1)));   // 兩級木台階（門口往外一級一級下，收在台基範圍內）
      out.push(pq(0.4, 0.46, PAL.dark, 0, 0.0, 0.604)); out.push(pq(0.012, 0.44, PAL.hallBeam, 0, 0.01, 0.607));   // 深色雙開門＋中縫（兩扇窗在 x ±0.3，不碰）
      [[-0.17, 0.07], [0, -0.07], [0.17, 0.07]].forEach(([dx, rz]) => out.push(pq(0.13, 0.19, PAL.washi, 0.95 + dx, 0.17, 0.729, rz)));   // 公告板貼三張獨立的淺色紙片、中間留縫、各轉 ±4°（美術 11/2 ①；不寫字）
      out.push(bx(0.58, 0.03, 0.12, PAL.hallRoof, 0.95, 0.6, 0.72));   // 公告板上緣小屋簷（置中，比板寬 0.5 兩邊各多 8%）
      out.push(bx(0.09, 0.09, 0.09, PAL.lamp, 0, 0.66, 0.72, 0, 0, 1));   // 門廊一盞燈（夜光 1）
      [[-0.84, 0.045], [-0.94, 0.045], [-0.89, 0.125]].forEach(([x, y]) => { out.push(hz(0.09, 0.3, PAL.hallBeam, x, y, 0.42, 5)); out.push(disc(0.054, 5, 0, PAL.hallBeam, x, y, 0.571)); });   // 牆角一小堆短圓木（5 面）：下二上一、橫放、貼左前牆角，高 0.17，只封朝前的一端（美術 11/2 ②：不超過台階兩倍）
      return out;   // 約 151 面
    },
    exchange: () => [   // 二樓拱窗（深綠窗框＋半圓拱）、山頭圓徽、兩側柱頭、騎樓招牌帶（不寫字）、洗石子分格線
      ...[-0.55, 0, 0.55].map(x => bx(0.32, 0.4, 0.03, PAL.frame, x, 0.66, 0.445)),
      ...[-0.55, 0, 0.55].map(x => disc(0.16, 4, 1, PAL.frame, x, 1.06, 0.462)),
      disc(0.12, 8, 0, PAL.medal, 0, 1.56, 0.47),
      bx(0.1, 0.18, 0.1, PAL.wash, -0.95, 1.47, 0.4), bx(0.1, 0.18, 0.1, PAL.wash, 0.95, 1.47, 0.4),
      bx(1.2, 0.08, 0.02, PAL.frame, 0, 0.56, 0.655),
      bx(1.9, 0.025, 0.02, PAL.washLine, 0, 0.6, 0.455), bx(1.9, 0.025, 0.02, PAL.washLine, 0, 1.12, 0.455)]
  };
  function keepFlat(k, g) {   // NEAR2_v1：聚會所的公告板和它的柱子前後都共面（一樣厚 0.05、同一個 z）。線上兩件材質同一個 program，照材質 id 排序，公告板（後建）後畫、永遠在上面；併進同一個網格會變成柱子在上面（差 40 像素）。所以公告板留原物件、renderOrder 1（不管 program 順序都最後畫），柱子照併；遠版 6→4 個 draw call、近版開著 +2 = 6，仍 ≤ 線上
    if (k === 'hall') g.children.forEach(c => { if (c.isMesh && c.material === M.board) { c.userData.keep = 1; c.renderOrder = 1; } });
    return g;
  }
  // MAINMERGE_v1（11/2，爸爸 選「draw call 盤點合併」）：只合併不改外觀。
  //   bakeSame：同一個材質的幾個網格併成一個，材質照舊（草地、樹的節氣換色、窗的晚上發亮都照舊）；bakeColor：不同顏色的烤成頂點色，用和遠版同一個材質（M.nearBody）。
  //   顏色直接讀 material.color（已經過 lin()），和原本一樣；多材質（石台、草地側面）只取會畫的那一組。合併後整塊一起畫、不再一件一件剔除，三角形預算見 網格合併_開發中/盤點.md
  const WHITE = new THREE.Color(1, 1, 1);
  function geoOf(c) {   // 多材質的 geometry 只取第一個看得見的材質那一組（ExtrudeGeometry：0 上下蓋、1 側面）
    const g = c.geometry; if (!Array.isArray(c.material)) return g;
    const gi = c.material.findIndex(m => m && m.visible !== false), grp = g.groups.find(x => x.materialIndex === gi), src = g.index ? g.toNonIndexed() : g;
    const out = new THREE.BufferGeometry(), a0 = grp.start, a1 = grp.count === Infinity ? src.attributes.position.count : grp.start + grp.count;
    ['position', 'normal'].forEach(k => { const at = src.attributes[k]; out.setAttribute(k, new THREE.Float32BufferAttribute(at.array.slice(a0 * at.itemSize, a1 * at.itemSize), at.itemSize)); });
    if (src !== g) src.dispose(); g.dispose(); return out;
  }
  function matOf(c) { return Array.isArray(c.material) ? c.material.find(m => m && m.visible !== false) : c.material; }
  function bakeSame(ms, m) { const o = new THREE.Mesh(merged(ms.map(c => { c.updateMatrix(); return { geo: geoOf(c), m: c.matrix.clone(), top: WHITE, bot: WHITE }; })), m); return o; }
  function bakeColor(ms) { return new THREE.Mesh(merged(ms.map(c => { c.updateMatrix(); const col = matOf(c).color.clone(); return { geo: geoOf(c), m: c.matrix.clone(), top: col, bot: col }; })), M.nearBody || (M.nearBody = std(P1C.white_100, { vertexColors: true }))); }
  function bakeFar(g) {   // 遠版：同一個不受光以外的物件都合成一個頂點色網格；夜光（lampMat）的合成另一個
    const body = [], lit = [];
    g.children.slice().forEach(c => { if (!c.isMesh || c.material === glassMat || c.userData.keep) return; c.updateMatrix(); const lamp = c.material === M.lamp || !!c.userData.tint, col = c.userData.tint ? c.userData.tint.clone() : lamp ? new THREE.Color(1, 1, 1) : c.material.color.clone();
      (lamp ? lit : body).push({ geo: c.geometry, m: c.matrix.clone(), top: col, bot: col }); g.remove(c); });
    if (body.length) g.add(new THREE.Mesh(merged(body), M.nearBody || (M.nearBody = std(P1C.white_100, { vertexColors: true }))));
    if (lit.length) { const lm = lampMat().clone(); lm.vertexColors = true; g.add(new THREE.Mesh(merged(lit), M.lampV || (M.lampV = Object.assign(lm, {})))); }
    const gl = g.children.filter(c => c.isMesh && c.material === glassMat); if (gl.length > 1) { gl.forEach(c => g.remove(c)); g.add(bakeSame(gl, glassMat)); }   // MAINMERGE_v1：窗併成一個（晚上一起亮照舊）
    return g;
  }
  function nearBuild(k) {
    const g = root.children.find(o => o.userData.place === k); if (!g) return null;
    const parts = NEAR[k](), body = parts.filter(p => !p.glow), lit = parts.filter(p => p.glow), n = { on: false };
    n.body = new THREE.Mesh(merged(body), M.nearBody || (M.nearBody = std(P1C.white_100, { vertexColors: true })));
    g.add(n.body);
    if (lit.length) { if (!M.glowV) { M.glowV = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }); M.glowV.color.setScalar(glowK); } n.glow = new THREE.Mesh(merged(lit), M.glowV); g.add(n.glow); if (k === 'church') glassInit(n); }
    [n.body, n.glow].forEach(o => { if (o) { o.visible = false; o.userData.near = 1; } });
    n.tri = [n.body, n.glow].reduce((t, o) => t + (o ? (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 : 0), 0);   // NEAR2_v1：這棟近版幾面（算預算用；indexed、non-indexed 都算對，工程顧問 11/2）
    return (near[k] = n);
  }
  function nearAll(drop) {   // 離開主島畫面時釋放（工程顧問 10/29）
    Object.keys(near).forEach(k => { const n = near[k]; [n.body, n.glow].forEach(o => { if (o) { o.parent && o.parent.remove(o); o.geometry.dispose(); } }); delete near[k]; });
  }
  function nearStep() {   // 每一幀只算 5 個距離（NEAR2_v1）
    const P = ctx.places || {}, w = new THREE.Vector3(), dc = camera.position.distanceTo(controls.target), far = (farOn = farOn ? dc > NEAR_FAR_OUT : dc > NEAR_FAR - 0.01);   // NEAR22_v1：拉遠（鏡頭到視線中心 ≥22）一律遠版，整座島都在畫面裡時近版細節看不到；21 以下才解除（工程顧問 11/1 04:58：沒有遲滯會三棟一起閃）
    const cand = [], on = []; let used = 0;   // NEAR2_v1：五棟都有近版，但同時開著的近版總共最多 NEAR_BUDGET 面。先後順序：視線中心 3 以內的那棟（玩家對準的）永遠第一，其他照離鏡頭多近；要換掉已開的，得比已開的最遠那棟再近 NEAR_SWAP 以上，所以不會兩棟互相閃
    ['temple', 'church', 'exchange', 'port', 'hall'].forEach(k => {
      const open = P[k] && !P[k].closed, n = near[k];
      const off = () => { if (n && n.on) { n.on = false; n.body.visible = false; if (n.glow) n.glow.visible = false; } };
      if (!open) return off();   // 準備中一律遠版
      w.set(PLACE[k].x, LIFT + (PLACE[k].top || 0), PLACE[k].z);
      const d = camera.position.distanceTo(w), want = !far && (n && n.on ? d <= NEAR_OUT : d <= NEAR_IN);   // NEAR22_v1
      const dt = controls.target.distanceTo(w), key = dt < 3 ? dt : d;   // 對準的那棟排第一，其他看離鏡頭多近
      if (n && n.on) { if (want) { on.push([key, n]); used += n.tri; } else off(); } else if (want) cand.push([key, k]);
    });
    cand.sort((a, b) => a[0] - b[0]); on.sort((a, b) => b[0] - a[0]);
    for (const [d, k] of cand) {
      const n = near[k] || nearBuild(k); if (!n) continue;
      if (used + n.tri > NEAR_BUDGET) { const f = on[0]; if (!f || f[0] < d + NEAR_SWAP || used - f[1].tri + n.tri > NEAR_BUDGET) break; f[1].on = false; f[1].body.visible = false; if (f[1].glow) f[1].glow.visible = false; used -= f[1].tri; on.shift(); }
      n.on = true; n.body.visible = true; if (n.glow) n.glow.visible = true; used += n.tri; on.push([d, n]); on.sort((a, b) => b[0] - a[0]);
    }
  }

  // ---------- 靜態：海、主島、山脈、樹 ----------
  function buildStatic() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(P1C.umi_91, 55, 110);
    hemi = new THREE.HemisphereLight(P1C.white_100, 0x6b8a5a, 0.55); scene.add(hemi);
    sun = new THREE.DirectionalLight(P1C.kinari_97, 1.0); sun.position.set(10, 20, 8); scene.add(sun);
    glassMat = std(P1C.cream_96_2, { emissive: 0xffc35a, emissiveIntensity: 0.15 });
    root = new THREE.Group(); root.position.y = LIFT; scene.add(root);
    const wg = new THREE.CircleGeometry(90, 24); wg.rotateX(-Math.PI / 2);
    water = new THREE.Mesh(wg, std(P1C.sora_70_2, { roughness: 0.4 })); water.position.y = -0.55;   // 浮空群島：海面不畫（物件留著，setEnvironment 照舊改顏色）
    buildCloudSea();   // 底下保留整片海（爸爸 10/27）
    // 天氣的霧和雨（台北的天氣）：霧是幾團貼著島的淡白霧氣，雨是一個 Points（都不算三角形預算以外的大物件）
    mist = new THREE.Group(); const mm = new THREE.MeshBasicMaterial({ color: P1C.white_100, transparent: true, opacity: 0.25, depthWrite: false }), mr = rng(41);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + mr() * 0.5, d = 6 + mr() * 8, c = new THREE.Mesh(new THREE.SphereGeometry(2.6 + mr() * 1.2, 6, 2), mm); c.scale.set(1.8, 0.35, 1.2); c.position.set(Math.cos(a) * d, LIFT - 0.6 + mr() * 1.2, Math.sin(a) * d); mist.add(c); }
    mist.visible = false; scene.add(mist);
    // WEATHER_SYNC_v1：雨改成線（美術 11/2：和 她的島同一種樣子；一個 LineSegments，dc 不變；總覽鏡頭遠，線長 1.0）
    const rp = new Float32Array(RAIN_N * 6), rr = rng(43);
    for (let i = 0; i < RAIN_N; i++) { const x = (rr() - 0.5) * 50, y = rr() * 16, z = (rr() - 0.5) * 50; rp.set([x, y, z, x + RAIN_DX, y - RAIN_LEN, z], i * 6); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: P1C.umi_88_2, transparent: true, opacity: 0.55 })); lin(rain.material.color); rain.visible = false; scene.add(rain);
    const pts = outline();
    const ter = [], treeMs = [];   // MAINMERGE_v1：地形件先收著，最後烤成一個
    ter.push(slab(pts.filter((q, i) => i % 2 === 0), 1.06, 0.45, -0.75, mat('sand', P1C.cream_89_3)));   // 沙灘只露一圈邊，用一半的點就夠（省下的三角形給浮空的岩塊和雲）
    // 島底下：一層層往內收的石台（爸爸 10/27 給的造型概念），最下面垂著幾根岩根
    // 用原始外形每隔一點取一點（15 點），每層約 56 個三角形
    const HIDE = new THREE.MeshBasicMaterial({ visible: false });
    const P15 = TW.filter((q, i) => i % 2 === 0).map(q => xz(q[0], q[1]));
    [[0.97, 0.8, -1.55, P1C.gray_59], [0.84, 0.75, -2.3, 0x8a8580], [0.68, 0.7, -3.0, P1C.gray_49]].forEach(([k, d, y, c], i) => {
      const t = slab(P15, k, d, y, [HIDE, mat('tier' + i, c)]); t.position.z = -0.25 * i; ter.push(t);   // 上下兩面被上一層蓋住、鏡頭也看不到底面，只畫側面
    });
    const rootMat = mat('rockRoot', P1C.gray_49);
    [[121.0, 24.2, 2.6, 0.9], [120.75, 23.4, 3.4, 1.1], [120.95, 22.8, 2.4, 0.8], [121.25, 23.9, 2.0, 0.7], [120.55, 23.9, 1.8, 0.6]].forEach(([lon, lat, h, r]) => {
      const p = xz(lon, lat), m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5, 1), rootMat); m.rotation.x = Math.PI; m.position.set(p.x * 0.6, -3.0 - h / 2, p.z * 0.6 - 0.6); ter.push(m);
    });
    // 島腳的雲（4 朵）
    const cloud = mat('footCloud', P1C.white_100, { emissive: P1C.white_100, emissiveIntensity: 0.55, flatShading: false });
    if (0) [[121.8, 24.4, 1.5], [120.3, 23.6, 1.7], [121.2, 22.9, 1.4], [120.9, 24.9, 1.3]].forEach(([lon, lat, r]) => {   // 浮空群島：托雲改由雲海取代
      const p = xz(lon, lat), c = new THREE.Mesh(new THREE.SphereGeometry(r, 5, 3), cloud); c.scale.y = 0.45; c.position.set(p.x * 1.08, -1.6, p.z * 1.05); root.add(c);
    });
    const gside = slab(pts, 1.0, 0.5, -0.5, [HIDE, mat('grass', P1C.moegi_74_3)]);   // 浮空群島：草地只畫側面＋上面一片（底面永遠看不到，省約 118 個三角形）
    { const sh = new THREE.Shape(); pts.forEach((p, i) => { if (i) sh.lineTo(p.x, -p.z); else sh.moveTo(p.x, -p.z); }); const tg = new THREE.ShapeGeometry(sh, 1); tg.rotateX(-Math.PI / 2); root.add(bakeSame([gside, new THREE.Mesh(tg, M.grass)], M.grass)); }   // MAINMERGE_v1：側面＋上面 2 → 1
    // 中央山脈：沿脊線排幾座低多邊形山，玉山最高、山頂一點白
    const rock = mat('mountain', P1C.matcha_59), snow = mat('snow', 0xfffdf8);
    RIDGE.forEach(([lon, lat, h], i) => {
      const p = xz(lon, lat), m = new THREE.Mesh(new THREE.ConeGeometry(0.9 + h * 0.18, h, 6, 1), rock);
      m.position.set(p.x, h / 2, p.z); m.rotation.y = i; ter.push(m);
    });
    // 玉山：山頂削平一塊，玉山聚會所蓋在上面；山腰一圈白（冬天的雪、平常的雲）
    const yu = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.9, 2.6, 7, 1), rock); yu.position.set(PEAK.x, 1.3, PEAK.z); root.add(yu);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.25, 0.35, 7, 1), snow); cap.position.set(PEAK.x, 2.2, PEAK.z); root.add(cap);
    root.add(bakeColor(ter));   // MAINMERGE_v1：沙灘 1＋石台 3＋岩根 5＋山脈 8 = 17 → 1（玉山、雪帽留著：雪帽插在山體裡，交線要一模一樣；雪帽節氣換色）
    // 平地上的樹：固定種子，每次一樣
    TREES.length = 0;
    const r = rng(23), tree = mat('tree', P1C.wakatake_57_2), trunk = mat('trunk', P1C.tsuchi_47_3);
    for (let i = 0, n = 0; i < 400 && n < 26; i++) {
      const lon = 120.2 + r() * 1.6, lat = 22.1 + r() * 3.1, p = xz(lon, lat);
      if (!inside(pts, p.x, p.z) || nearAny(p, 2.2) || Math.abs(lon - ridgeLon(lat)) < 0.28) continue;
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 5, 1), tree); t.position.set(p.x, 0.55, p.z); treeMs.push(t); TREES.push(p);
      t.userData.inland = Math.min(...pts.map(q => Math.hypot(q.x - p.x, q.z - p.z))) * (Math.abs(lon - ridgeLon(lat)) > 0.45 ? 1 : 0);   // 離海岸多遠；靠山脊的算 0
      n++;
    }
    const lodPick = treeMs.filter(o => o.userData.inland > 0).sort((a, b) => b.userData.inland - a.userData.inland).slice(0, 14);
    root.add(bakeSame(treeMs.filter(o => lodPick.indexOf(o) < 0), tree));   // MAINMERGE_v1：常駐的樹 → 1（材質照舊，節氣換色照舊）
    const lodMesh = bakeSame(lodPick, tree); lodMesh.userData.inland = 1; root.add(lodMesh); lodTrees = [lodMesh];   // 內陸樹 → 1，farNear 切這一個的 visible   // 遠看藏起來的 14 棵（騰出島邊浮雲的預算）
    Object.keys(BUILD).forEach(k => {
      const g = NEAR[k] ? bakeFar(keepFlat(k, BUILD[k]())) : BUILD[k](), p = PLACE[k];   // 三棟的遠版合成一個網格（夜光的另一個），draw call 每棟 2 個
      g.position.set(p.x, p.top || 0, p.z); g.userData.place = k;
      if (k === 'port') g.rotation.y = 0.5;
      if (k === 'temple') g.rotation.y = -Math.PI / 2;   // MAZU_WEST_v1：媽祖廟正面（+z）轉向 -x＝朝西（爸爸 12/25）
      if (k === 'exchange') g.rotation.y = Math.PI;   // 交易所在北端海邊，正面朝外海，主島轉到北邊時整面看得到（爸爸 10/30）
      root.add(g);
    });
    isleLayer = new THREE.Group(); scene.add(isleLayer);
    labelLayer = new THREE.Group(); labelLayer.position.y = LIFT; scene.add(labelLayer);
  }
  function ridgeLon(lat) { for (let i = 0; i < RIDGE.length - 1; i++) { const a = RIDGE[i], b = RIDGE[i + 1]; if (lat <= a[1] && lat >= b[1]) return a[0] + (b[0] - a[0]) * (a[1] - lat) / (a[1] - b[1]); } return 0; }
  function nearAny(p, d) { return Object.values(PLACE).concat([PEAK, xz(121.28, 23.68)], SPARE).some(q => Math.hypot(q.x - p.x, q.z - p.z) < d); }
  function inside(pts, x, z) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; }

  // ---------- 會變的：建物的名牌、列島的小島與航線 ----------
  function buildDynamic() {
    clearLayer(labelLayer);
    const P = ctx.places || {};
    Object.keys(PLACE).forEach(k => {
      const p = P[k]; if (!p) return;
      const sp = labelSprite((PLACE[k].ic ? PLACE[k].ic + ' ' : '') + p.name, p.sub || null, { scale: 1.5, color: p.closed ? '#5f5a55' : '#5b3a6b', badge: p.quest && ctx.badge ? { img: ctx.badge, open: p.quest === 'seen' } : null });   // ISLE_QUEST_v1：今天輪到的島民，名牌上方畫信封
      // 教會名牌底邊在十字架頂（2.96）上面，不蓋住十字架（CHURCH_BACK_v1）
      sp.position.set(PLACE[k].x, (k === 'church' ? 3.25 + sp.scale.y / 2 : 2.6 + (sp.userData.lift || 0)) + (PLACE[k].top || 0), PLACE[k].z); sp.userData.place = k; labelLayer.add(sp);
    });
    const sig = JSON.stringify(ctx.isles || []);
    if (sig === sigIsles) return;
    sigIsles = sig;
    rainAvoid((ctx.isles || []).filter(s => s.bg === 'space').map(s => { const a = (s.a || 0) * Math.PI; return [Math.cos(a) * RX, Math.sin(a) * RZ, 3.4 * (s.mine ? 1.0 : 0.8) * 1.2]; }));   // WEATHER_SYNC_v1：宇宙沒有天氣
    clearLayer(isleLayer);
    const sand = mat('sand', P1C.cream_89_3), grass = mat('grass', P1C.moegi_74_3), off = mat('offIsle', P1C.suna_84_2);
    const rocks = [], falls = [], puffParts = [], one = new THREE.Color(1, 1, 1), dim = new THREE.Color(0.9, 0.9, 0.9);
    (ctx.isles || []).forEach(s => {
      const a = (s.a || 0) * Math.PI, x = Math.cos(a) * RX, z = Math.sin(a) * RZ;
      const up = 1.3;   // 浮空群島：每座島一樣高（美術 10/29：高低會被讀成排名）
      const g = new THREE.Group(); g.position.set(x, up, z); g.userData.isle = s.key;
      const big = (s.mine ? 1.0 : 0.8) * 1.2;   // 浮空群島：總覽裡小島放大 1.2 倍，岩底和浮雲才看得清楚（美術 10/29；鏡頭不拉近，四角的島都要看得到）
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.4 * big, 2.7 * big, 0.5, 7), sand); b.position.y = -0.4; g.add(b);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(2.0 * big, 2.2 * big, 0.3, 7), s.open === false ? off : grass); t.position.y = -0.1;
      if (s.open === false) { g.remove(b); g.add(bakeColor([b, t])); } else g.add(t);   // MAINMERGE_v1：未開的島沙台＋灰台 2 → 1；開著的島草台留著（節氣換色）、房子屋頂不併（工程顧問 11/2：三角形餘裕）
      if (s.open !== false) {
        g.add(box(0.7, 0.5, 0.6, mat('isleHouse', P1C.kinari_97_5), 0, 0.05, 0));
        const r = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.4, 4, 1), mat(s.slot === 'wisdom' ? 'roofWis' : 'roofRed', s.slot === 'wisdom' ? P1C.kon_25 : P1C.beni_49)); r.rotation.y = Math.PI / 4; r.position.y = 0.75; g.add(r);
      }
      // 浮空群島：岩底（倒圓錐 6 面、不封口，12 個三角形）和海島的小瀑布（朝預設鏡頭那側）都先收起來，最後各合成一個網格
      // 島下方照家人島 3D 的浮島造型（爸爸 10/29）：深的倒圓錐岩塊（8 面）＋深色尖端＋一顆小浮石，上亮下暗；一座 34 個三角形
      // 島下方和 island3d.js 的浮島同一套造型（爸爸 10/29；美術：總覽和進到島上要長得一樣）：倒圓錐 7 面 3 段（地層感）＋深色尖端（7 面、同一個轉角，上緣剛好貼在倒錐面上，接縫密合），
      // 顏色上端 #a08a6e、下端 #8a8580；一座 56 個三角形。位置都用同一套規則（不隨機），對所有人一樣
      const rb = 2.75 * big, ry = up - 0.65, L = (dx, dz, k) => [x + dx * rb * k, z + dz * rb * k];
      rocks.push({ geo: new THREE.ConeGeometry(rb, rb * 1.3, 7, 3, true).rotateX(Math.PI), m: at(x, ry - rb * 0.65, z, 1, 1, 1, 0.2), top: linC(P1C.gray_59), bot: linC(0x8a8580) });
      rocks.push({ geo: new THREE.ConeGeometry(rb * 0.36, rb * 0.818, 7, 1, true).rotateX(Math.PI), m: at(x, ry - rb * 1.241, z, 1, 1, 1, 0.2), top: linC(P1C.gray_49), bot: linC(P1C.gray_49) });
      if (FLOAT.pebble) { const [px, pz] = L(0.75, -0.65, 1.05); rocks.push({ geo: new THREE.OctahedronGeometry(0.3 * big, 0), m: at(px, ry - 1.7, pz, 1, 0.8, 1), top: linC(P1C.gray_59), bot: linC(P1C.gray_49) }); }   // 浮石：右後下方，不在島和鏡頭之間
      // 島緣的浮雲是主角（爸爸 10/29）：buildFloat 那種扁二十面體，左前一朵、右後一朵（FLOAT.puffs 決定幾朵），半截藏在岩塊後，不蓋名牌和房子
      [[-0.78, 0.62, 1.0], [0.8, -0.6, 0.85]].slice(0, FLOAT.puffs).forEach(([dx, dz, k]) => { const [px, pz] = L(dx, dz, 0.92); puffParts.push({ geo: new THREE.IcosahedronGeometry(rb * 0.42 * k, 0), m: at(px, ry - 0.5, pz, 1.6, 0.5, 1.2), top: one, bot: dim }); });
      if (s.bg === 'sea') falls.push({ geo: (() => { const g = new THREE.PlaneGeometry(0.55, 2.1), q = g.attributes.position; for (let v = 0; v < q.count; v++) if (q.getY(v) > 0) q.setX(v, q.getX(v) * 1.35); return g; })(), m: at(x + 0.6 * big, up - 1.75, z + 2.62 * big, 1, 1, 1), top: linC(0xcfe8f3), bot: linC(0xf7f1e5) });   // 由上往下漸變成雲色，像散進雲裡（美術 10/29）
      if (s.bg === 'space') g.add(starRing(2.9 * big));   // 宇宙的島：一圈小星星照舊
      isleLayer.add(g);
      const sp = labelSprite(s.name, s.sub || null, { scale: s.mine ? 1.6 : 1.4, color: s.open === false ? '#5f5a55' : '#2b4a6f' });
      sp.position.set(x, 1.8 + up, z); sp.userData.isle = s.key; isleLayer.add(sp);
    });
    [[120.25, 22.75, 1.0], [121.85, 24.95, 0.8]].forEach(([lon, lat, k]) => { const p = xz(lon, lat); puffParts.push({ geo: new THREE.IcosahedronGeometry(2.3 * k, 0), m: at(p.x * 1.02, LIFT - 1.3, p.z * 1.02, 1.6, 0.5, 1.2), top: one, bot: dim }); });   // 主島邊也兩朵（美術 10/29）
    if (puffParts.length) { const pg = merged(puffParts); puffBase = shadeOf(pg, false); puffs = new THREE.Mesh(pg, M.cloudSea); isleLayer.add(puffs); if (lastCloud) paint(puffs, puffBase, lastCloud, lastSky); } else puffs = null;
    if (rocks.length) isleLayer.add(new THREE.Mesh(merged(rocks), mat('isleRockV', P1C.white_100, { vertexColors: true, emissive: 0x5f5a55 })));   // 背光面也看得出土色（美術：暗是對的，但不要黑）
    if (falls.length) isleLayer.add(new THREE.Mesh(merged(falls), M.fall || (M.fall = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }))));
  }

  // 宇宙的島：一圈小星星（固定種子，每次一樣；Points 不算三角形）
  function starRing(r) {
    const n = 40, pos = new Float32Array(n * 3), rr = rng(71);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * 0.2, d = r + rr() * 0.9; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = -0.6 + (rr() - 0.5) * 1.4; pos[i * 3 + 2] = Math.sin(a) * d; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, starMat || (starMat = new THREE.PointsMaterial({ color: P1C.cream_96_2, size: 0.4 })));
  }
  let starMat = null;

  const SKY = { dawn: P1C.suna_84, day: P1C.umi_91, dusk: P1C.hinoki_73_3, night: P1C.kon_15 };
  // 節氣：草地和樹的顏色跟著她島上的節氣走（顏色取自 island3d.js 的 SEASONS，只取草地和第一種葉子）
  const SEASON_GRASS = { 立春: [P1C.moegi_75_3, P1C.wakatake_67_3], 雨水: [P1C.moegi_77, P1C.wakatake_67_3], 驚蟄: [P1C.moegi_79, P1C.wakatake_74], 春分: [P1C.moegi_79, P1C.wakatake_74], 清明: [P1C.moegi_77_2, P1C.wakatake_74], 穀雨: [P1C.moegi_75, P1C.wakatake_72],
    立夏: [P1C.moegi_72_3, P1C.wakatake_64], 小滿: [P1C.moegi_72_3, P1C.wakatake_64], 芒種: [P1C.moegi_70_8, P1C.wakatake_61], 夏至: [P1C.moegi_70_8, P1C.wakatake_61], 小暑: [P1C.moegi_69_2, P1C.wakatake_57_2], 大暑: [P1C.moegi_69_2, P1C.wakatake_57_2],
    立秋: [P1C.moegi_74_3, P1C.wakatake_57_2], 處暑: [0x8cc56c, 0x6fb36a], 白露: [0x8cc56c, 0x8a9a42], 秋分: [0x8cc56c, 0xb08a3a], 寒露: [0xa9b866, 0xb5603a], 霜降: [0xadb264, 0xb5603a],
    立冬: [0xa6b06a, 0x8a9a52], 小雪: [0x9fab6c, P1C.matcha_59], 大雪: [0x98a870, P1C.matcha_55], 冬至: [0x94a672, P1C.matcha_55], 小寒: [0x92a574, P1C.matcha_55], 大寒: [0x93a875, P1C.matcha_59] };
  function setSeason(term) {
    const c = SEASON_GRASS[term]; if (!c || !M.grass) return;
    lin(M.grass.color.setHex(c[0])); if (M.tree) lin(M.tree.color.setHex(c[1]));
    if (M.snow) lin(M.snow.color.setHex(/小雪|大雪|冬至|小寒|大寒/.test(term) ? P1C.white_100 : 0xffffff));
  }
  // WEATHER_SYNC_v1：雨避開宇宙裡的島（每條線看上端，xz 在圈內的整條推到圈邊；記住原位置，重算不會越推越遠；只改既有的 position，不新建幾何）
  function rainAvoid(holes) {
    if (!rain) return; const pa = rain.geometry.attributes.position, ra = pa.array, n = ra.length / 6;
    const o = rain.userData.xz || (rain.userData.xz = Float32Array.from({ length: n * 2 }, (_, k) => ra[(k >> 1) * 6 + (k & 1 ? 2 : 0)]));
    for (let i = 0; i < n; i++) {
      let x = o[i * 2], z = o[i * 2 + 1];
      holes.forEach(([hx, hz, r0]) => { const r = r0 + 0.1, dx = x - hx, dz = z - hz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-6) { x = hx + dx * r / d; z = hz + dz * r / d; } else x = hx + r; } });
      ra[i * 6] = x; ra[i * 6 + 2] = z; ra[i * 6 + 3] = x + RAIN_DX; ra[i * 6 + 5] = z;
    }
    pa.needsUpdate = true;
  }
  function setEnvironment(e) {
    const env = Object.assign({ phase: 'day', weather: 'clear' }, e || {}), ph = env.phase, wet = env.weather === 'rain' || env.weather === 'storm', night = ph === 'night';
    const fog = env.weather === 'fog', cloudy = env.weather === 'cloudy';
    const sky = new THREE.Color(SKY[ph]); if (ph === 'dusk') { sky.getHSL(hsl); sky.setHSL(hsl.h, hsl.s * 0.8, hsl.l); }   // 浮空群島：黃昏的天空飽和度降兩成（美術 10/29） if (wet) sky.lerp(new THREE.Color(P1C.ishi_73_3), 0.5); else if (fog) sky.lerp(new THREE.Color(0xdfe5ea), 0.6); else if (cloudy) sky.lerp(new THREE.Color(0xc4ced6), 0.35);
    scene.background = sky; lin(scene.fog.color.copy(sky));
    hemi.intensity = (night ? 0.3 : 0.5) * (wet ? 0.75 : 1);
    sun.intensity = (night ? 0.05 : ph === 'day' ? 1.0 : 0.75) * (wet ? 0.5 : 1);
    lin(sun.color.setHex(ph === 'dawn' ? P1C.hinoki_84 : ph === 'dusk' ? P1C.kaki_74 : P1C.kinari_97));
    lin(water.material.color.setHex(night ? P1C.ai_29 : wet ? P1C.mizu_55 : fog ? 0x9fbccc : P1C.sora_70_2));
    scene.fog.near = fog ? 34 : wet ? 40 : 55; scene.fog.far = fog ? 88 : wet ? 100 : 110;   // 起霧時遠處的島看不太清楚
    mistOn = fog || wet || cloudy;   // 霧依相機距離漸淡（loop 裡算）
    { const sk = sky.clone().convertSRGBToLinear();   // 和背景完全同色，雲海外緣才會變成柔和的地平線（美術 10/29）
      paintClouds(wet ? linC(CLOUD_WET) : night ? linC(CLOUD_NIGHT) : linC(PAPER).lerp(sk, 0.3).multiplyScalar(fog || cloudy ? 0.94 : 1), sk); }
    scene.fog.near = fog ? 45 : wet ? 55 : 70; scene.fog.far = fog ? 110 : wet ? 125 : 140;   // 總覽：島都在 90 以內，不要被霧洗白（美術 10/29）
    if (rain) rain.visible = wet;   // WEATHER_SYNC_v1：減少動態效果時雨照畫、不落下（美術 11/2）
    flash = env.weather === 'storm' && !CALM ? 1 : 0;
    glassMat.emissiveIntensity = night || ph === 'dusk' || wet ? 1.0 : 0.15;
    glowK = night || ph === 'dusk' || wet ? 1.0 : 0.8; if (M.glowV) M.glowV.color.setScalar(glowK); if (M.lamp) M.lamp.color.setHex(P1C.yamabuki_80).multiplyScalar(glowK); if (M.lampV) M.lampV.color.setHex(P1C.yamabuki_80).multiplyScalar(glowK); Object.keys(near).forEach(k => glassSet(near[k]));   // 三棟同一個夜光強度（燈籠、彩色玻璃、交易所窗）
    if (container) container.style.background = '#' + sky.getHexString();
    if (renderer) renderer.toneMappingExposure = night ? 0.8 : 0.62;
  }

  function onDown(e) { downAt = { x: e.clientX, y: e.clientY }; turn = null; if (controls) controls.autoRotate = false; }
  function onUp(e) {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(v, camera);
    const hits = ray.intersectObjects([root, labelLayer, isleLayer], true);
    for (const h of hits) {
      let o = h.object; while (o && !o.userData.place && !o.userData.isle) o = o.parent;
      if (!o) continue;
      if (o.userData.place && ctx.onPlace) return ctx.onPlace(o.userData.place);
      if (o.userData.isle && ctx.onIsle) return ctx.onIsle(o.userData.isle);
    }
  }
  function resize() {
    if (!container) return;
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const d = Math.min(80, 52 * Math.pow(Math.max(1, h / w), 0.8));   // 斜角看下來，南邊的島比較靠近鏡頭，拉遠一點才放得下   // 直式手機拉遠一點，列島才放得下
    camera.position.copy(new THREE.Vector3(0, Math.tan(35 * Math.PI / 180), 1).normalize().multiplyScalar(d));   // 35° 斜角鳥瞰，看得到每座島的岩底浮在雲海上（浮空群島，美術 10/29）
  }
  // 鏡頭轉到某座島那一側，島在前景（工程顧問 10/27）；減少動態效果時直接跳過去
  let turn = null;
  function focus(key) {
    const s = (ctx && ctx.isles || []).find(x => x.key === key); if (!s || !camera) return;
    const a = (s.a || 0) * Math.PI, want = Math.atan2(Math.sin(a) * RZ, Math.cos(a) * RX);
    controls.autoRotate = false;
    const off = camera.position.clone().sub(controls.target), sp = new THREE.Spherical().setFromVector3(off);
    const goal = Math.PI / 2 - want;   // Spherical 的 theta 從 +z 軸量起
    let d = goal - sp.theta; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (CALM) { sp.theta += d; camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sp)); return; }
    turn = { from: sp.theta, d, t0: performance.now() };
  }
  function turnStep() {
    if (!turn) return;
    const k = Math.min(1, (performance.now() - turn.t0) / 700), e = k * k * (3 - 2 * k);
    const sp = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); sp.theta = turn.from + turn.d * e;
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sp));
    if (k >= 1) turn = null;
  }
  function loop() {
    if (!renderer.domElement.isConnected) { running = false; nearAll(); return; }
    if (document.hidden) { setTimeout(() => requestAnimationFrame(loop), 1000); return; }
    const t = CALM ? 0 : performance.now() / 1000;
    if (rain && rain.visible && !CALM) { const ra = rain.geometry.attributes.position.array; for (let i = 1; i < ra.length; i += 6) { let y = ra[i] - 0.25; if (y < -0.5) y += 16; ra[i] = y; ra[i + 3] = y - RAIN_LEN; } rain.geometry.attributes.position.needsUpdate = true; }   // WEATHER_SYNC_v1：一條線兩個點一起落
    if (flash) { const f = Math.sin(t * 0.7) > 0.995; hemi.intensity = f ? 1.6 : 0.37; }   // 雷雨：偶爾閃一下
    if (boat) { boat.position.y = -0.25 + Math.sin(t * 1.3) * 0.06; boat.rotation.z = Math.sin(t * 0.9) * 0.03; }
    turnStep(); controls.update(); farNear(); nearStep(); renderer.render(scene, camera);
    if (guard) guard.frame();
    requestAnimationFrame(loop);
  }
  // 遠近：主島的 14 棵內陸樹 28 以內才畫、31 以外才藏（中間不換，不會來回閃）；霧 20 以內最濃、28 以外不畫；降到最低畫質就不畫霧
  function farNear() {
    const d = camera.position.distanceTo(controls.target);
    const far = lodFar ? d > 28 : d > 31;
    if (far !== lodFar) { lodFar = far; lodTrees.forEach(t => { t.visible = !far; }); }
    const k = mistOn && !(window.FpsGuard && FpsGuard.level() >= 2) ? Math.max(0, Math.min(1, (28 - d) / 8)) : 0;
    if (mist) { mist.visible = k > 0; if (k > 0) mist.children[0].material.opacity = 0.25 * k; }
  }
  function mount(el, context) {
    container = el; ctx = context || {};
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
      if (window.FpsGuard) guard = FpsGuard.create({ renderer });
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 260);
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 16; controls.maxDistance = 90; controls.minPolarAngle = Math.PI / 2 - 50 * Math.PI / 180; controls.maxPolarAngle = Math.PI / 2 - 25 * Math.PI / 180; controls.target.set(0, 1.2, 0);   // 主島浮起來，視線中心跟著抬一點
      controls.autoRotate = !CALM; controls.autoRotateSpeed = 0.3;
      renderer.domElement.addEventListener('pointerdown', onDown);
      renderer.domElement.addEventListener('pointerup', onUp);
      window.addEventListener('resize', resize);
      clock = new THREE.Clock();
      buildStatic();
    }
    setEnvironment(ctx.env);
    if (ctx.season) setSeason(ctx.season);
    buildDynamic();
    el.appendChild(renderer.domElement);
    resize();
    if (!running) { running = true; loop(); }
  }
  window.MainIsle3D = { mount, focus, setPlaces: p => { if (!scene || !ctx) return; ctx.places = p || {}; buildDynamic(); } /* ISLE_QUEST_v1：只重畫名牌層 */, setEnvironment: e => scene && setEnvironment(e), triangles: () => renderer ? renderer.info.render.triangles : 0, layout: () => ({ spare: SPARE, trees: TREES.slice(), ridge: RIDGE.map(([lon, lat, h]) => Object.assign(xz(lon, lat), { r: 0.9 + h * 0.18 })), place: PLACE }) };
})();
