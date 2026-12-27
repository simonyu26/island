/**
 * 實實島 3D 房間：我的家、島民的家的室內
 * 依賴 three.min.js 與 OrbitControls.js（同資料夾），由 index.html 在需要時才載入。
 * Room3D.mount(container, opts)
 *   opts = { wall: '#rrggbb', accent: '#rrggbb', items: [{ ic, z: 'wall'|'floor'|'out', cell?, flip? }], visitor: { emoji, img }, visitorCell?, night }
 *   cell：地上 5×5 格（0 在左後角，往右、往前數）；沒有 cell 的照舊依序擺
 *   style（v2.50 ROOMS_v1）：沒有＝客廳；'wa' 和室、'bed' 二樓臥室。和室、臥室沒有門口，門口的東西放窗台
 */
(function () {
  /* PALETTE1：3D 色常數（只換名不改色；第 2 期只改這裡的值） */
  const P1C = {
    black_0: 0x000000,
    cream_96_2: 0xfff3c4,
    gray_light_80_2: 0xd8d4ce,
    hinoki_60_3: 0xc9a273,
    hinoki_71_4: 0xc9a98a,
    hinoki_77: 0xc9a273,
    hinoki_77_2: 0xc9a273,
    kinari_95_11: 0xf7f1e5,
    kinari_95_6: 0xf6efe6,
    kinari_96_3: 0xfff2dd,
    kon_16: 0x2a2440,
    kon_21: 0x1f2f4f,
    umi_88: 0xcfe8f3,
    white_100: 0xffffff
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

  let renderer, guard = null, scene, camera, controls, clock, container, content, visitorSp;
  let running = false, signature = '', t = 0;
  const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: 0.9, metalness: 0 }, extra));
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  function emojiTexture(emoji, flip) {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d');
    if (flip) { g.translate(N, 0); g.scale(-1, 1); }
    g.font = `${N * 0.78}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    drawEmoji(g, emoji, N / 2, N / 2 + 12);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    return tex;
  }
  // 地上的家具：像紙偶一樣永遠面向你，底下有一圈影子
  function floorItem(emoji, x, z, size, flip) {
    const g = new THREE.Group();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(emoji, flip), transparent: true }));
    sp.scale.set(size, size, 1); sp.position.y = size * 0.46;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(size * 0.36, 24), new THREE.MeshBasicMaterial({ color: P1C.black_0, transparent: true, opacity: 0.14 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02;
    g.add(sp, sh); g.position.set(x, 0, z);
    return g;
  }
  // 牆上的東西：貼在牆面上
  function wallItem(emoji, onLeft, u, y, size) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: emojiTexture(emoji), transparent: true }));
    if (onLeft) { m.rotation.y = Math.PI / 2; m.position.set(-3.94, y, u); } else m.position.set(u, y, -3.94);
    return m;
  }
  function avatarSprite(emoji, imgSrc) {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
    const base = () => { g.clearRect(0, 0, N, N); g.fillStyle = '#fff'; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 6, 0, Math.PI * 2); g.fill();
      g.lineWidth = 10; g.strokeStyle = '#5b3a6b'; g.stroke(); };
    base();
    g.font = `${N * 0.6}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!/\p{Extended_Pictographic}/u.test(emoji || '🙂')) g.fillStyle = '#4a3322';   // AVATAR_LD_v1：插畫代號認不得時畫名字首字
    drawEmoji(g, emoji || '🙂', N / 2, N / 2 + 10);
    if (imgSrc) {
      const im = new Image();
      im.onload = () => { base(); g.save(); g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 12, 0, Math.PI * 2); g.clip();
        g.drawImage(im, 12, 12, N - 24, N - 24); g.restore(); tex.needsUpdate = true; };
      im.src = imgSrc;
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.3, 1.3, 1);
    return sp;
  }

  // 地上擺放的位置：先靠牆，再往房間中間
  const FLOOR_SPOTS = [[-2.6, -2.8], [0, -3], [2.6, -2.8], [-3, -0.4], [-3, 2.2], [1.3, -1.4], [-1.3, -1.2], [3, -0.6],
    [-1.6, 1], [1.6, 1.2], [0, 2.6], [3, 2.4], [-1.2, 3.1], [2.2, -0.2], [-0.2, -0.2], [0.8, 3.2], [-2.2, -2], [2.2, 2.2], [-3.2, 0.9], [3.2, 1]];
  // 牆上的位置：[在左牆？, 沿牆位置, 高度]。編號不能動（存檔的 layout.w），只改座標（WALLSPOT_v2，美術 10/29）：
  // 對齊高 3.4、低 2.1 兩條線；離牆角和窗框至少半件寬。後牆從左到右 6、0、4、1；左牆從裡到外 2、5（窗戶裡側）、3、7（窗戶外側，預設鏡頭看得到整件）
  const WALL_SPOTS = [[false, -0.8, 3.4], [false, 2.4, 3.4], [true, -2.75, 3.4], [true, 1.9, 3.4], [false, 0.8, 2.1], [true, -2.75, 2.1], [false, -2.4, 2.1], [true, 1.9, 2.1]];

  const cellPos = c => [-3 + 1.5 * (c % 5), -3 + 1.5 * Math.floor(c / 5)];
  // v2.48.1（HOOKS_v1）窗台沿窗戶的三個位置（0 號是原本的位置）、門口石板上的三個位置
  const SILL_U = [-0.4, -1.05, 0.25], DOOR_X = [-2.0, 0, 2.0];
  const hookOk = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  // 好幾個長方體合成一個網格（各自的顏色存在頂點色），少幾次 draw call：[寬, 高, 深, x, y, z, 顏色, 繞 z 轉?]
  function mergeBoxes(list) {
    const pos = [], nor = [], col = [];
    list.forEach(([w, h, d, x, y, z, c, rz]) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); if (rz) g.rotateZ(rz); g.translate(x, y, z);
      const cc = new THREE.Color(c); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); g.dispose(); });
    const m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return m;
  }
  // ROOM_BONUS_v1 房間風格加成（美術 12/22 樣稿、工程顧問 12/16／12/22 條件）：只在窗戶上加一層「窗外」，每種 +1 dc；和風隨月份換花色，同一組 Points 不重建
  let bonusPts = null;
  const BONUS_SEASON = m => m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3;   // 櫻花、青楓、紅葉、小雪
  function bonusPetal(season) {
    const pc = document.createElement('canvas'); pc.width = pc.height = 64; const q = pc.getContext('2d'); q.translate(32, 32);
    if (season === 3) { q.fillStyle = '#fffdf8'; q.beginPath(); q.arc(0, 0, 16, 0, 7); q.fill(); q.lineWidth = 2; q.strokeStyle = 'rgba(95,90,85,.35)'; q.stroke(); return pc; }   // 小雪：白色加 2px 鼠色 35% 外圈（美術 12/22）
    if (season === 0) { q.rotate(0.5); q.fillStyle = '#f2c6cf'; q.beginPath(); q.moveTo(0, -26); q.bezierCurveTo(22, -18, 20, 14, 0, 26); q.bezierCurveTo(-20, 14, -22, -18, 0, -26); q.fill();
      q.fillStyle = '#fffdf8'; q.beginPath(); q.moveTo(0, -26); q.lineTo(5, -14); q.lineTo(-5, -14); q.fill(); return pc; }
    q.fillStyle = season === 1 ? '#6fb36a' : '#c8452d';   // 青楓／紅葉：五裂的楓葉
    q.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11 : 27; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fill();
    if (season === 2) { q.fillStyle = '#d9a03a'; q.beginPath(); q.arc(0, 2, 6, 0, 7); q.fill(); }
    return pc;
  }
  function addBonus(win, o) {
    bonusPts = null;
    const st = o.bonus, wa = o.style === 'wa';
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const g = cv.getContext('2d');
    const plane = z => { const x = new THREE.CanvasTexture(cv); if (THREE.sRGBEncoding) x.encoding = THREE.sRGBEncoding;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false })); m.position.z = z; win.add(m); };
    if (st === 'wa' && wa) {   // 和室紙門看不到窗外：枝影映在紙門上（不動）
      g.strokeStyle = o.night ? 'rgba(91,58,107,.65)' : 'rgba(95,90,85,.6)'; g.fillStyle = g.strokeStyle; g.lineCap = 'round';
      g.lineWidth = 10; g.beginPath(); g.moveTo(520, 40); g.quadraticCurveTo(380, 60, 300, 130); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(420, 60); g.quadraticCurveTo(390, 120, 330, 170); g.moveTo(330, 115); g.quadraticCurveTo(260, 120, 220, 160); g.stroke();
      [[300, 130], [330, 170], [220, 160], [360, 90], [260, 140], [400, 110], [245, 185], [350, 140]].forEach(([x, y], i) => { for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); g.fill(); } });
      return plane(0.012);
    }
    if (st === 'wa') {   // 24 片：2/3 在窗外，1/3 飄進窗邊（不低於家具頂、到了就淡出）
      const season = BONUS_SEASON(o.month || 4), N = 24, pos = new Float32Array(N * 3), al = new Float32Array(N), sp = []; let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < N; i++) { const inR = i % 3 === 0;
        pos[i * 3] = -0.95 + rnd() * 1.9; pos[i * 3 + 1] = -0.7 + rnd() * 1.4; pos[i * 3 + 2] = inR ? 0.2 + rnd() * 0.9 : 0.03 + rnd() * 0.06; al[i] = 1;
        sp.push({ inR, x0: pos[i * 3], ph: rnd() * 6.28 }); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('alpha', new THREE.BufferAttribute(al, 1));
      const mat = new THREE.PointsMaterial({ size: season === 3 ? 0.18 : 0.34, map: new THREE.CanvasTexture(bonusPetal(season)), transparent: true, alphaTest: 0.3, depthWrite: false, color: o.night ? 0xd8c4d8 : 0xffffff });
      mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute float alpha;\nvarying float vAl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAl = alpha;');
        sh.fragmentShader = 'varying float vAl;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a *= vAl;\n#include <alphatest_fragment>'); };
      const pt = new THREE.Points(geo, mat); win.add(pt); bonusPts = { pt, sp };
      return;
    }
    if (st === 'tw') {   // 鐵窗花＋窗台三盆小盆栽（靜態）
      const iron = o.night ? '#2f2a26' : '#4a4f5a'; g.strokeStyle = iron; g.lineWidth = 5; g.strokeRect(14, 14, 484, 356);
      for (let x = 14; x <= 498; x += 60.5) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, 370); g.stroke(); }
      g.lineWidth = 4; [120, 250].forEach(y => { g.beginPath(); g.moveTo(14, y); g.lineTo(498, y); g.stroke(); });
      for (let x = 44; x < 498; x += 60.5) { g.beginPath(); g.arc(x, 185, 20, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 160); g.lineTo(x + 24, 185); g.lineTo(x, 210); g.lineTo(x - 24, 185); g.closePath(); g.stroke(); }
      for (let x = 44; x < 498; x += 60.5) { g.beginPath(); g.moveTo(x - 28, 67); g.quadraticCurveTo(x, 30, x + 28, 67); g.stroke(); }
      [[90, '#b5603a', '#4f7a3e'], [256, '#d9a03a', '#6fb36a'], [420, '#b5603a', '#8cc56c']].forEach(([x, pc, lc]) => { g.fillStyle = lc; [[-16, -30], [0, -44], [16, -30], [-6, -22], [8, -24]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(x + dx, 360 + dy, 12, 20, dx / 30, 0, 7); g.fill(); });
        g.fillStyle = pc; g.beginPath(); g.moveTo(x - 24, 342); g.lineTo(x + 24, 342); g.lineTo(x + 18, 378); g.lineTo(x - 18, 378); g.closePath(); g.fill(); });
      return plane(0.02);
    }
    if (st === 'sea') {   // 海平線、波光、海鷗；晚上換月光的路
      g.fillStyle = o.night ? '#1f2f4f' : '#3f7fa8'; g.fillRect(0, 230, 512, 154); g.fillStyle = o.night ? '#2b4a6f' : '#6fb4d8'; g.fillRect(0, 226, 512, 10);
      g.strokeStyle = o.night ? 'rgba(255,241,194,.85)' : 'rgba(255,253,248,.9)'; g.lineCap = 'round';
      (o.night ? [[384, 250, 30], [378, 270, 40], [390, 292, 50], [380, 318, 58], [388, 346, 66]] : [[90, 262, 26], [200, 250, 18], [330, 280, 30], [420, 256, 20], [150, 310, 34], [380, 330, 28], [260, 352, 40]])
        .forEach(([x, y, w]) => { g.lineWidth = o.night ? 5 : 4; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); });
      g.strokeStyle = o.night ? '#ece4f0' : '#2f2a26'; g.lineWidth = 5;
      [[150, 110, 1], [230, 80, 0.7]].forEach(([x, y, k]) => { g.beginPath(); g.moveTo(x - 26 * k, y); g.quadraticCurveTo(x - 12 * k, y - 16 * k, x, y); g.quadraticCurveTo(x + 12 * k, y - 16 * k, x + 26 * k, y); g.stroke(); });
      return plane(0.02);
    }
  }
  function stepBonus(dt) {   // 窗外：從上往下慢慢落、左右輕擺；窗內那 1/3 在 y>1.2（窗的本地 -1.2）以前淡出。降級 1 級起關窗內，2 級起不動
    if (!bonusPts) return;
    const lv = window.FpsGuard ? FpsGuard.level() : 0, P = bonusPts.pt.geometry.attributes.position, A = bonusPts.pt.geometry.attributes.alpha;
    bonusPts.sp.forEach((p, i) => {
      if (p.inR && lv >= 1) { A.array[i] = 0; return; }
      if (dt > 0 && lv < 2) {
        let y = P.array[i * 3 + 1] - dt * 0.19; const lo = p.inR ? -1.15 : -0.72, hi = 0.72;
        if (y < lo) y = hi; P.array[i * 3 + 1] = y; p.ph += dt * 0.8; P.array[i * 3] = Math.max(-0.95, Math.min(0.95, p.x0 + Math.sin(p.ph) * 0.1));
        A.array[i] = Math.min(1, (hi - y) / 0.15, (y - lo) / 0.25);
      } else if (A.array[i] === 0) A.array[i] = 1;   // 從降級回來：窗內那幾片再出現
    });
    P.needsUpdate = true; A.needsUpdate = true;
  }
  function disposeAll(g) { g.traverse(m => { if (m.geometry) m.geometry.dispose(); [].concat(m.material || []).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); }); }
  function build(o) {
    if (content) { scene.remove(content); disposeAll(content); }   // 換房間：上一間還給 GPU
    content = new THREE.Group(); scene.add(content);
    const wallC = new THREE.Color(o.wall || '#f7f1e5'), accent = new THREE.Color(o.accent || '#5b3a6b');
    // 地板（木頭條紋）、兩面牆、踢腳板
    const floor = new THREE.Group();
    const FL = o.style === 'bed' ? [0xe9dcc4, 0xe9dcc4] : [0xc9a273, P1C.hinoki_77];   // 臥室：淺色木頭
    if (o.style === 'wa') {   // 和室：8 畳祝儀敷き（四個角不交在同一點），一張 4×2；底下深綠的一片當邊條；長押沿兩面牆。全部合成一個網格（美術 10/29）
      const B = [[8, 0.1, 8, 0, -0.07, 0, 0x2f5a3a]];
      [[0, 0, 1], [2, 0, 1], [0, 1, 0], [1, 1, 1], [3, 1, 0], [1, 2, 1], [0, 3, 1], [2, 3, 1]].forEach(([x, z, h], i) => {
        const c = i % 2 ? 0xb8b77a : 0xc4c286;
        B.push(h ? [3.98, 0.12, 1.9, -4 + 2 * x + 2, -0.04, -4 + 2 * z + 1, c] : [1.9, 0.12, 3.98, -4 + 2 * x + 1, -0.04, -4 + 2 * z + 2, c]); });
      B.push([8, 0.1, 0.03, 0, 3.4, -3.945, P1C.hinoki_60_3], [0.03, 0.1, 8, -3.945, 3.4, 0, P1C.hinoki_60_3]);   // 長押：窗戶上緣再上面一點，貼在牆面、掛的東西在它前面
      floor.add(new THREE.Mesh(mergeBoxes(B), std(P1C.white_100, { vertexColors: true })));
    } else
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 8), std(FL[i % 2]));
      b.position.set(-3.5 + i, -0.06, 0); floor.add(b);
    }
    content.add(floor);
    const wm = std(wallC, { side: THREE.DoubleSide });
    const back = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.6, 0.12), wm); back.position.set(0, 2.3, -4.02);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.6, 8.2), wm); left.position.set(-4.02, 2.3, 0);
    const trim = std(P1C.white_100);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 0.08), trim); tb.position.set(0, 0.15, -3.93);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 8), trim); tl.position.set(-3.93, 0.15, 0);
    content.add(back, left, tb, tl);
    // 窗戶：白天看得到天空，晚上是夜空
    const win = new THREE.Group();
    if (o.style === 'bed') {   // 臥室：圓窗
      win.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 28), new THREE.MeshBasicMaterial({ color: o.night ? P1C.kon_21 : P1C.umi_88 })));
      const fr = std(P1C.white_100), ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.07, 6, 28), fr); ring.position.z = 0.04; win.add(ring);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 0.1), fr); bar.position.z = 0.04; win.add(bar);
    } else {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ color: o.style === 'wa' ? (o.night ? 0xfff1c2 : P1C.kinari_95_11) : o.night ? P1C.kon_21 : P1C.umi_88 }));   // 和室：紙門（和紙白、淺木格子），晚上透出暖光
    const fr = std(o.style === 'wa' ? P1C.hinoki_60_3 : P1C.white_100);
    (o.style === 'wa' ? [[0, 0.8, 2.2, 0.12], [0, -0.8, 2.2, 0.12], [-1.05, 0, 0.12, 1.7], [1.05, 0, 0.12, 1.7], [-0.5, 0, 0.05, 1.6], [0, 0, 0.05, 1.6], [0.5, 0, 0.05, 1.6], [0, -0.4, 2, 0.05], [0, 0.05, 2, 0.05], [0, 0.45, 2, 0.05]]
      : [[0, 0.8, 2.2, 0.12], [0, -0.8, 2.2, 0.12], [-1.05, 0, 0.12, 1.7], [1.05, 0, 0.12, 1.7], [0, 0, 0.06, 1.6], [0, 0, 2, 0.06]]).forEach(f => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(f[2], f[3], 0.1), fr); b.position.set(f[0], f[1], 0.04); win.add(b);
    });
    win.add(glass);
    }
    win.rotation.y = Math.PI / 2; win.position.set(-3.95, 2.4, -0.4);
    if (o.night && o.style !== 'wa') { const moon = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: P1C.cream_96_2 })); moon.position.set(0.5, 0.35, 0.02); win.add(moon); }
    if (o.bonus && o.style !== 'bed') addBonus(win, o); else bonusPts = null;   // ROOM_BONUS_v1
    content.add(win);
    // 小地毯
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), std(accent.clone().lerp(new THREE.Color(P1C.white_100), 0.65)));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.015, 0.6); if (o.style !== 'wa') content.add(rug); else rug.geometry.dispose();   // 和室不鋪地毯
    if (o.style === 'bed') {   // 二樓：左邊一面淺杉木色的斜屋頂＋3 根椽木，合成一個網格（美術 10/29：縮小、改淺色）；在牆的上面，不擋掛點
      const A = 0.9, L = 1.5, at = (u, v) => [-4 + Math.sin(A) * u + Math.cos(A) * v, 4.6 + Math.cos(A) * u - Math.sin(A) * v];   // u 沿斜面往上、v 往房間裡
      const [px, py] = at(L / 2, 0.08), R = [[0.1, L, 8.1, px, py, 0, P1C.hinoki_77_2, -A]];   // 往房間裡收一點，不伸出牆外（美術複審）
      [-2.7, 0, 2.7].forEach(z => { const [x, y] = at(L / 2, 0.18); R.push([0.12, L, 0.14, x, y, z, 0xc9a273, -A]); });
      content.add(new THREE.Mesh(mergeBoxes(R), std(P1C.white_100, { vertexColors: true }))); }

    const items = o.items || [];
    let fi = 0, wi = 0, door = false;
    const usedW = {};   // 指定了牆上位置的先佔，其他的依序補空位
    items.forEach(it => { if (it.z === 'wall' && hookOk(it.w, WALL_SPOTS.length) && !usedW[it.w]) usedW[it.w] = it; });
    const nextW = () => { while (wi < WALL_SPOTS.length && usedW[wi]) wi++; return wi < WALL_SPOTS.length ? wi++ : -1; };
    items.forEach(it => {
      const wn = it.z === 'wall' ? (usedW[it.w] === it ? it.w : nextW()) : -1;
      if (wn >= 0) { const w = WALL_SPOTS[wn]; content.add(wallItem(it.ic, w[0], w[1], w[2], 1.1)); }
      else if (it.z === 'out' && hookOk(it.d, DOOR_X.length) && !o.style) { content.add(floorItem(it.ic, DOOR_X[it.d], 4.75, 1.2, it.flip)); door = true; }   // 門口
      else if (it.z === 'out') { const f = floorItem(it.ic, 0, 0, 0.7); f.rotation.y = Math.PI / 2; f.position.set(-3.6, 1.62, SILL_U[hookOk(it.s, SILL_U.length) ? it.s : 0]); content.add(f); }   // 窗台上
      else if (it.cell != null) { const p = cellPos(it.cell); content.add(floorItem(it.ic, p[0], p[1], 1.35, it.flip)); }
      else if (fi < FLOOR_SPOTS.length) { const p = FLOOR_SPOTS[fi++]; content.add(floorItem(it.ic, p[0], p[1], 1.45)); }
    });
    if (door) { const st = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.5), std(P1C.gray_light_80_2)); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.005, 4.75); content.add(st); }   // 門口的石板，有東西才畫
    visitorSp = null;
    if (o.visitor) {
      const vp = o.visitorCell != null ? cellPos(o.visitorCell) : [1.4, 1.9];
      visitorSp = avatarSprite(o.visitor.emoji, o.visitor.img);
      visitorSp.position.set(vp[0], 0.95, vp[1]); content.add(visitorSp);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ color: P1C.black_0, transparent: true, opacity: 0.14 }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(vp[0], 0.02, vp[1]); content.add(sh);
    }
    scene.background = new THREE.Color(o.night ? P1C.kon_16 : P1C.kinari_95_6);
    lamp.intensity = o.night ? 0.9 : 0.35;
    hemi.intensity = o.night ? 0.55 : 0.72;
  }

  let hemi, lamp;
  let dimA = null, lit = null;   /* GOODNIGHT_v1 */ // 晚安熄燈：只改燈的亮度，不加物件（dc 不變）；undim 復原
  function resize() {
    if (!container) return;
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!framed && w && h) {   // 直式畫面要拉遠一點，整個房間才放得下
      framed = true;
      camera.position.set(7.5, 6.2, 8.5).normalize().multiplyScalar(Math.min(16, 12.5 * Math.pow(Math.max(1, h / w), 0.7)));
    }
  }
  let framed = false;
  // v2.30 省電：系統開「減少動態效果」時，海浪、雲、船這些裝飾動畫停住（還是可以轉動、點選）；App 切到背景時不畫
  const CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function loop() {
    if (!renderer.domElement.isConnected) { running = false; return; }
    if (document.hidden) { setTimeout(() => requestAnimationFrame(loop), 1000); return; }
    const dt = CALM ? 0 : Math.min(clock.getDelta(), 0.1); t += dt;
    if (dimA && lit) { const k = dimA.ms ? Math.min(1, (performance.now() - dimA.s) / dimA.ms) : 1; lamp.intensity = lit.l + (0.05 - lit.l) * k; hemi.intensity = lit.h * (1 - 0.4 * k); if (k >= 1) dimA = null; }   /* GOODNIGHT_v1 */
    if (visitorSp) visitorSp.position.y = 0.95 + Math.abs(Math.sin(t * 2.2)) * 0.18;
    stepBonus(dt);   // ROOM_BONUS_v1：減少動態效果時 dt=0，不飄
    controls.update(); renderer.render(scene, camera);
    if (guard) guard.frame();
    requestAnimationFrame(loop);
  }
  function mount(el, opts) {
    container = el;
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));   // v2.30 省電：上限 1.5
      Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none' });
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(7.5, 6.2, 8.5);
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1.3, 0);
      controls.enableDamping = true; controls.enablePan = false;
      controls.minDistance = 6; controls.maxDistance = 18;
      controls.minPolarAngle = 0.45; controls.maxPolarAngle = 1.4;
      controls.minAzimuthAngle = 0.05; controls.maxAzimuthAngle = 1.5;   // 只能從開放的那兩邊看進房間
      hemi = new THREE.HemisphereLight(P1C.white_100, P1C.hinoki_71_4, 0.9); scene.add(hemi);
      const sun = new THREE.DirectionalLight(P1C.kinari_96_3, 0.4); sun.position.set(6, 9, 5); scene.add(sun);
      lamp = new THREE.PointLight(0xffd59a, 0.35, 14); lamp.position.set(0, 4, 0); scene.add(lamp);
      window.addEventListener('resize', resize);
      clock = new THREE.Clock();
      if (window.FpsGuard) guard = FpsGuard.create({ renderer });
    }
    el.appendChild(renderer.domElement);
    resize();
    const sig = JSON.stringify(opts);
    if (sig !== signature) { signature = sig; build(opts); }
    if (!running) { running = true; clock.getDelta(); loop(); }
  }
  function dim(ms) { if (!lamp) return; lit = lit || { l: lamp.intensity, h: hemi.intensity }; dimA = { s: performance.now(), ms: ms || 0 }; }
  function undim() { if (!lit) return; lamp.intensity = lit.l; hemi.intensity = lit.h; lit = null; dimA = null; }
  window.Room3D = { mount, dim, undim };
})();
