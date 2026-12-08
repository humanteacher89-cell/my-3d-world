/* 휴먼쌤월드 C안 시제품 — '우주 교실' 하나 + 태양계 한 가지 (2026-12-08, 컨셉 잡기용)
   흐름: 교실(칠판에서 고르기) → 변신(벽 · 천장이 빛가루로 흩어지고 교실 마루가 우주에 뜸) → 우주 교실(태양계 하나 — 12-08 휴먼쌤 '태양계만 남겨')
        → 태양계 수업 → '교실로'(빛가루가 다시 모여 벽이 섬)
   태양계 수업은 github-pages/solar(「손 위의 태양계」 v0.1)의 천체 자료 · 무늬 · 두 축척 · 미션 다섯을 가져와 교실에 맞게 다시 붙였다(바깥 주소로 잇지 않음).
   - 크기 비교: 지구 지름 3cm. 행성 줄은 칠판 앞 통로에, 지름 3.3m 태양은 앞 벽이 있던 자리 위(칠판 너머)에 뜬다.
   - 거리 비교: 1AU = 1m, 태양은 교실 한가운데. 목성(5.2m)까지는 교실 안, 토성(9.57m)부터는 벽이 있던 자리 밖(교실 반너비 약 8m).
   - 계기판 → 칠판(고른 천체 · 오늘 할 일 · 오늘 알아낸 것). 말은 휴먼쌤(묻고 시킴) · 리니(풀어 줌).
   숫자는 solar/content.js와 같다(NASA 행성 자료표, 근거대장 51번 2026-10-31 확인). ?auto=1 은 검수용 자동 진행. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const UP = V3(0, 1, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const Q = new URLSearchParams(location.search);
  const LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  const SITE = document.documentElement.dataset;   /* 올린 곳마다 <html data-asset · data-vr>로 모델 자리와 VR을 정한다(to_repo.py) */
  const ASSET = SITE.asset || (LOCAL ? '../../assets/' : 'assets/');
  const VR_OK = SITE.vr !== 'off';   /* 12-08 휴먼쌤 "우선 휴먼쌤의 교실에만 웹판" — world.human-teacher.com/space/는 VR을 끔 */
  const BLOB = {   /* 비공개 주소(아티팩트)에 올린 모델 파일 자리 */
    'stage-classroom.glb': '/_blob/11f24b1dc9323b486aae2b14ab1b80fa', 'stage-classroom-m.glb': '/_blob/a437add5524539d30f4dd5023ba6cdb3',
    'humanssam_toon-clean.glb': '/_blob/ed880fae9c6c851f37ed4d698c2a2a49', 'rini-clean.glb': '/_blob/a43c6bc35cdfea34274390cab6e20da5'
  };
  const assetUrl = f => LOCAL || SITE.asset ? ASSET + f : (BLOB[f] || ASSET + f);
  const AUTO = Q.has('auto');
  const VRSIM = VR_OK && Q.has('vrsim');   /* 데스크톱에서 VR 흐름 미리보기 */
  const PHONE = Q.has('m') || matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
  const log = (...a) => console.log('[SPACE]', ...a);
  function stage(s) { window.__stage = s; (window.__stages = window.__stages || []).push(s); log('stage', s); }

  // ───────────── 천체 자료(solar/content.js 그대로) ─────────────
  const SUN = { id: 'sun', name: '태양', d: 1391400, x: '109', note: '스스로 빛을 내는 별이에요.' };
  const PLANETS = [
    { id: 'mercury', name: '수성', is: '수성이에요', d: 4879, x: '0.38', au: 0.39, km: '약 5,800만 km', period: '88일', days: 88, note: '태양에 가장 가까운 행성이에요.' },
    { id: 'venus', name: '금성', is: '금성이에요', d: 12104, x: '0.95', au: 0.72, km: '약 1억 800만 km', period: '225일', days: 225, note: '크기가 지구와 거의 비슷해요.' },
    { id: 'earth', name: '지구', is: '지구예요', d: 12756, x: '1', au: 1.0, km: '약 1억 5,000만 km', period: '365일 (1년)', days: 365.25, note: '우리가 사는 행성이에요.' },
    { id: 'mars', name: '화성', is: '화성이에요', d: 6792, x: '0.53', au: 1.52, km: '약 2억 2,800만 km', period: '687일 (약 1.9년)', days: 687, note: '지구의 절반쯤 되는 붉은 행성이에요.' },
    { id: 'jupiter', name: '목성', is: '목성이에요', d: 142984, x: '11.2', au: 5.2, km: '약 7억 7,900만 km', period: '약 11.9년', days: 4333, note: '태양계에서 가장 큰 행성이에요.' },
    { id: 'saturn', name: '토성', is: '토성이에요', d: 120536, x: '9.45', au: 9.57, km: '약 14억 3,000만 km', period: '약 29.5년', days: 10756, note: '멋진 고리가 있어요.' },
    { id: 'uranus', name: '천왕성', is: '천왕성이에요', d: 51118, x: '4.0', au: 19.2, km: '약 28억 7,000만 km', period: '약 84년', days: 30687, note: '옆으로 누운 채 돌아요.' },
    { id: 'neptune', name: '해왕성', is: '해왕성이에요', d: 49528, x: '3.9', au: 30.2, km: '약 45억 km', period: '약 165년', days: 60190, note: '태양에서 가장 먼 행성이에요.' }
  ];
  const MOON = { id: 'moon', name: '달', d: 3475, x: '0.27', far: '지구에서 약 38만 km', period: '약 27.3일 (지구 둘레)', note: '지구 둘레를 도는 위성이에요.' };

  // ───────────── 말(휴먼쌤 = 묻고 시킴, 리니 = 풀어 줌) ─────────────
  const HS = { name: '휴먼쌤', cls: 'hs' }, RN = { name: '리니', cls: 'rn' };
  const L = {
    hello: '어서 와요! 오늘은 어느 교실로 가 볼까요? 칠판에서 골라 보세요.',
    pick: '칠판에서 고르기', soon: '곧 열려요',
    noWalls: '우리 반 교실에는 벽이 없어요. 오늘은 우주에서 수업해요!',
    question: '질문 하나! 지구가 구슬만 하다면, 태양은 얼마나 클까요?',
    hook: '하늘에 떠 있는 태양계를 눌러서 알아봐요!', hookTask: '태양계 누르기',
    bring: '태양과 여덟 행성을 교실로 불러올게요. 지구를 지름 3cm 구슬로 줄여서요!',
    sunBig: '태양은 지름이 약 3.3m! 교실 벽 높이만 해요. 태양 지름은 지구의 약 109배예요.',
    m1: { ask: '파란 지구를 눌러 보세요.', task: '지구 누르기', done: '칠판에 지구가 나왔어요. 지름 약 12,756km, 태양까지 1AU, 한 바퀴 도는 데 365일(1년)이에요.' },
    m2: { ask: '이번엔 가장 큰 행성을 찾아 눌러 보세요.', task: '가장 큰 행성 찾기', wrong: '그건 {is}. 더 큰 행성이 있어요!', saturn: '토성은 고리까지 넓지만, 몸통은 더 큰 행성이 있어요!', sun: '태양은 행성이 아니라 별이에요. 행성 중에서 찾아봐요!', done: '맞아요, 목성! 지름이 지구의 약 11배라서, 목성 안에 지구가 1,300개 넘게 들어가요.' },
    m3: { ask: "이제 진짜 거리 비율로 펼쳐 볼게요. '거리로 펼치기'를 눌러 보세요.", task: '거리로 펼치기', inOut: '지구에서 태양까지 1AU(약 1억 5천만 km)를 1m로 줄였어요. 그러면 목성까지는 교실 안, 토성부터는 교실 벽 너머예요!', far: '해왕성은 30m 앞! 교실 벽 너머 저 멀리에 있어요.', note: '크기는 잘 보이게 아주 크게 키웠어요. 이 축척 그대로면 태양은 약 9mm 구슬, 지구는 0.1mm도 안 되는 먼지예요.' },
    m4: { ask: '‘1년 돌려 보기’를 눌러 봐요. 지구가 태양을 한 바퀴 도는 동안 다른 행성은 몇 바퀴 돌까요?', task: '1년 돌려 보기 누르기', done: '딱 1년! 지구가 한 바퀴 도는 동안 수성은 4바퀴 넘게, 화성은 반 바퀴쯤 돌았어요.', note: '태양에 가까운 행성일수록 한 바퀴가 짧아요. 해왕성은 한 바퀴에 약 165년!' },
    m5: { ask: '다시 크기 비율로 모았어요. 회색 달을 누르면 지구에서 알맞은 거리로 날아가요.', task: '달 누르기', far: '지구에서 {cm}cm (지구 지름의 {k}배)', done: '달 지름은 지구의 약 1/4, 거리는 지구 지름의 약 30배(약 38만 km)예요. 생각보다 멀죠?' },
    end: '오늘 교실에서 태양계를 줄이고, 펼치고, 돌려 봤어요. 우주는 정말 크고 넓죠?',
    endRows: ['태양 지름은 지구의 약 109배', '가장 큰 행성 목성은 지구의 약 11배', '지구~태양 1AU = 약 1억 5천만 km', '지구가 1바퀴 돌 때 수성은 4바퀴 넘게', '달은 지구 지름 30개만큼 떨어져 있어요'],
    back: '다른 교실도 곧 열려요. 우주 교실에 또 가 볼까요?',
    missions: ['지구 찾기', '가장 큰 행성 찾기', '거리로 펼치기', '지구 1바퀴 돌리기', '달 놓아 보기'],
    rooms: ['우주 교실', '우리 동네', '생각 섬', '쌓기나무 성'],
    objs: ['태양계'],
    sw: { toDist: '거리로 펼치기', toSize: '크기로 모으기' },
    play: { go: '1년 돌려 보기', on: '도는 중…', again: '1년 더 보기' },
    time: { day: '{n}일 지남', laps: '지구 {e}바퀴 · 수성 {m}바퀴' },
    info: { d: '지름 약 {d}km (지구의 {x}배)', au: '태양까지 {au}AU · {km}', period: '공전 주기 {p}' },
    hint: '행성을 눌러 보세요', todo: '오늘 할 일', learned: '오늘 알아낸 것', scale: '1AU = 1m'
  };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  function infoLines(b) {
    const out = [L.info.d.replace('{d}', fmt(b.d)).replace('{x}', b.x)];
    if (b.au) out.push(L.info.au.replace('{au}', b.au).replace('{km}', b.km));
    if (b.far) out.push(b.far);
    if (b.period) out.push(L.info.period.replace('{p}', b.period));
    return out;
  }

  // ───────────── 그리기 바탕 ─────────────
  const canvas = $('#c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: Q.has('shot') });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, PHONE ? 1.75 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const CLASS_BG = new THREE.Color('#efe6d4'), SPACE_BG = new THREE.Color('#060a1c');
  scene.background = CLASS_BG.clone();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 1200);
  const camW = V3();   /* 눈의 세계 위치(VR에서는 몸 받침 rig 안에 있어서 따로 잰다) */
  let xrOn = false;   /* VR 흐름(헤드셋 또는 ?vrsim) */
  const hemi = new THREE.HemisphereLight('#fffaf2', '#c9b59a', 0.62); scene.add(hemi);
  const dirL = new THREE.DirectionalLight('#fff1dc', 0.6); dirL.position.set(-12, 14, 8); scene.add(dirL);

  // ───────────── 시간 · 흐름 ─────────────
  let epoch = 0, now = 0;
  const tweens = [], waiters = [], mixers = [];
  const ABORT = new Error('abort');
  function tween(dur, fn) { const ep = epoch; return new Promise(res => tweens.push({ t: 0, dur: Math.max(0.0001, dur), fn, res, ep })); }
  const wait = s => tween(s, () => { });
  function until(fn) { const ep = epoch; return new Promise(res => waiters.push({ fn, res, ep })); }
  /* 흐름 하나를 시작한다. 새 흐름이 시작되면(교실로 등) 앞 흐름의 기다림 · 움직임은 모두 끊긴다 */
  function run(fn) {
    epoch++; closeSay(-1); const my = epoch;
    const c = { w: async p => { const r = await p; if (my !== epoch) throw ABORT; return r; } };
    return fn(c).catch(e => { if (e !== ABORT) { console.error(e); window.__err = String(e && e.stack || e); } });
  }

  // ───────────── 소리(파일 없이 짧게) ─────────────
  let AC = null;
  function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
  function tone(f, t0, dur, type, vol) {
    const a = AC; if (!a || a.state !== 'running') return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    tap: () => tone(880, 0, 0.12, 'triangle', 0.05),
    select: () => { tone(740, 0, 0.14, 'sine', 0.06); tone(1110, 0.06, 0.16, 'sine', 0.04); },
    pop: () => tone(620 + Math.random() * 320, 0, 0.2, 'sine', 0.06),
    sparkle: () => { for (let i = 0; i < 22; i++) tone(1300 + Math.random() * 1700, i * 0.11 + Math.random() * 0.05, 0.45, 'sine', 0.025); [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, 0.15 + i * 0.14, 2.4, 'sine', 0.045)); },
    whoosh: () => { tone(180, 0, 0.9, 'sine', 0.05); tone(270, 0.1, 0.8, 'sine', 0.035); },
    done: () => [523.3, 659.3, 784].forEach((f, i) => tone(f, i * 0.09, 0.35, 'triangle', 0.06))
  };

  // ───────────── 캔버스 · 빛 무늬 ─────────────
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
  const GLOW_T = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  function glowSprite(color, op) { return new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_T, color, transparent: true, opacity: op == null ? 1 : op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /* 화면 크기가 늘 같은 이름표(그림 글자) */
  function labelSprite() { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 20; s.visible = false; scene.add(s); return s; }
  function setSpriteText(sp, lines, bg) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), pad = 14, fam = '"Noto Sans KR","Malgun Gothic",sans-serif';
    let w = 0, h = pad * 2;
    for (const l of lines) { g.font = (l.bold ? 700 : 400) + ' ' + l.size + 'px ' + fam; w = Math.max(w, g.measureText(l.t).width); h += l.size * 1.22; }
    c.width = Math.ceil(w + pad * 2.6); c.height = Math.ceil(h);
    g.fillStyle = bg || 'rgba(18,20,40,0.8)'; roundRect(g, 0, 0, c.width, c.height, Math.min(c.height / 2, 24)); g.fill();
    let y = pad;
    for (const l of lines) { g.font = (l.bold ? 700 : 400) + ' ' + l.size + 'px ' + fam; g.fillStyle = l.color || '#fff'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(l.t, c.width / 2, y + l.size * 0.06); y += l.size * 1.22; }
    if (sp.material.map) sp.material.map.dispose();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    sp.material.map = t; sp.material.needsUpdate = true; sp.userData.aspect = c.width / c.height; sp.userData.px = c.height * 0.36;
  }
  const tanV = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = () => tanV() * camera.aspect;
  const pxW = d => renderer.xr.isPresenting ? d * 0.0016 : 2 * d * tanV() / Math.max(1, innerHeight);   /* 거리 d에서 화면 1픽셀의 크기(m) */
  function placeLabel(sp, at, below, gap) {   /* at 위(또는 아래)로 gap(m)만큼 띄워, 화면에서 같은 크기로 */
    const d = at.distanceTo(camW), h = pxW(d) * sp.userData.px;
    sp.scale.set(h * sp.userData.aspect, h, 1); sp.position.copy(at); sp.position.y += (below ? -1 : 1) * (gap + h / 2 + pxW(d) * 4);
  }

  // ───────────── 우주(하늘 · 별) ─────────────
  const skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false,
    map: canvasTex(1024, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03050f'); gr.addColorStop(0.42, '#0b1433'); gr.addColorStop(0.62, '#1a1a4a'); gr.addColorStop(1, '#2a1a4c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (const [x, y, rad, col] of [[180, 230, 210, 'rgba(120,90,200,.22)'], [520, 300, 260, 'rgba(60,140,190,.16)'], [820, 210, 190, 'rgba(200,90,150,.14)'], [690, 330, 150, 'rgba(255,190,120,.08)']]) {
        for (let i = 0; i < 6; i++) { const gx = x + (r() - 0.5) * rad, gy = y + (r() - 0.5) * rad * 0.5, rr = rad * (0.4 + r() * 0.5); const rg = g.createRadialGradient(gx, gy, 0, gx, gy, rr); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); }
      }
    }) });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), skyMat); sky.renderOrder = -2; sky.visible = false; scene.add(sky);
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const starBig = new THREE.PointsMaterial({ map: GLOW_T, color: '#dfe8ff', size: 7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  function starCloud(n, r) { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; }
  const stars = new THREE.Points(starCloud(PHONE ? 2200 : 3400, 520), starMat); stars.renderOrder = -1; stars.visible = false; scene.add(stars);
  const stars2 = new THREE.Points(starCloud(140, 500), starBig); stars2.renderOrder = -1; stars2.visible = false; scene.add(stars2);

  // ───────────── 불러오기 ─────────────
  const DRACO = new THREE.DRACOLoader(); DRACO.setDecoderPath('draco/');
  const SIZES = [PHONE ? 642828 : 2778220, 4734236, 2920416];
  const got = [0, 0, 0], tot = SIZES.slice();
  function prog() { const a = got.reduce((s, x) => s + x, 0), b = tot.reduce((s, x) => s + x, 0); $('#lbar').style.width = Math.min(100, a / b * 100).toFixed(1) + '%'; }
  async function fetchBuf(url, i) {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
    tot[i] = +r.headers.get('content-length') || SIZES[i];
    if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); got[i] = b.byteLength; prog(); return b; }
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[i] = n; prog(); }
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
  }
  const parseGLB = buf => new Promise((ok, no) => { const l = new THREE.GLTFLoader(); l.setDRACOLoader(DRACO); l.parse(buf, '', ok, no); });
  function fitHeight(obj, h) { const b = new THREE.Box3().setFromObject(obj); obj.scale.setScalar(h / (b.max.y - b.min.y)); const b2 = new THREE.Box3().setFromObject(obj); obj.position.y -= b2.min.y; }

  // ───────────── 교실(벽이 녹아 사라지는 셰이더) ─────────────
  const dis = { uProg: { value: 0 }, uEdge: { value: new THREE.Color('#ffd98a') } };
  const NOISE = `
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float disN(vec3 p){ float n = vn(p * 1.7) * 0.55 + vn(p * 4.3) * 0.25; float hg = clamp(1.0 - p.y / 3.8, 0.0, 1.0); return n * 0.55 + hg * 0.45; }
`;
  function dissolvable(mat, minY) {
    const MY = (minY == null ? -100 : minY).toFixed(2);
    mat.onBeforeCompile = sh => {
      sh.uniforms.uProg = dis.uProg; sh.uniforms.uEdge = dis.uEdge;
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float uProg; uniform vec3 uEdge; varying vec3 vWP;\n' + NOISE + sh.fragmentShader
        .replace('void main() {', 'void main() {\n float dn = disN(vWP); if (dn < uProg && vWP.y > ' + MY + ') discard;')
        .replace('#include <output_fragment>', '#include <output_fragment>\n float eg = (1.0 - smoothstep(0.0, 0.06, dn - uProg)) * step(0.001, uProg) * step(' + MY + ', vWP.y); gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdge * 1.4, eg);');
    };
    mat.customProgramCacheKey = () => 'dissolve' + MY;
  }
  const CLOCK_Y = 2.62;   /* 칠판 틀 위(앞 벽 시계)만 녹인다 */
  let walls = [];   /* 사라지는 것: 벽 · 천장 · 뒷벽 · 창밖 · 문 · 등 · 바닥 표시 */
  const WALLS = ['BK_walls', 'BK_ceiling', 'BK_back', 'BK_outside', 'EM_door', 'EM_lamps', 'EM_marks'];
  function setupRoom(room) {
    const meshes = [];
    room.traverse(o => {
      if (!o.isMesh) return;
      const nm = o.name || (o.parent && o.parent.name) || ''; meshes.push([nm, o]);
      if (nm.indexOf('BK_') === 0) { const map = o.material.map; o.material = new THREE.MeshBasicMaterial({ map: map || null, color: map ? '#ffffff' : '#d9cbb5', toneMapped: false }); }
      else if (nm.indexOf('EM_') === 0) o.material = new THREE.MeshBasicMaterial({ color: nm.indexOf('EM_lamps') === 0 ? '#fff8e8' : '#ffe9b8', toneMapped: false, transparent: nm.indexOf('EM_marks') === 0, opacity: nm.indexOf('EM_marks') === 0 ? 0.55 : 1 });
    });
    walls = meshes.filter(([n]) => WALLS.some(p => n.indexOf(p) === 0));
    walls.forEach(([, o]) => dissolvable(o.material));
    meshes.filter(([n]) => n.indexOf('BK_front') === 0).forEach(([, o]) => dissolvable(o.material, CLOCK_Y));
    return walls;
  }

  // 빛가루(벽 표면에서 뽑은 점들이 흩어졌다가 되감으면 다시 모인다)
  function samplePoints(meshes, n) {
    const A = V3(), B = V3(), C = V3(), e1 = V3(), e2 = V3(), tri = [], cum = []; let total = 0;
    for (const m of meshes) {
      m.updateWorldMatrix(true, false);
      const g = m.geometry, pos = g.attributes.position, idx = g.index, cnt = idx ? idx.count : pos.count;
      for (let i = 0; i + 2 < cnt; i += 3) {
        A.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(m.matrixWorld);
        B.fromBufferAttribute(pos, idx ? idx.getX(i + 1) : i + 1).applyMatrix4(m.matrixWorld);
        C.fromBufferAttribute(pos, idx ? idx.getX(i + 2) : i + 2).applyMatrix4(m.matrixWorld);
        const area = e1.subVectors(B, A).cross(e2.subVectors(C, A)).length() / 2; if (area < 1e-5) continue;
        total += area; cum.push(total); tri.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
      }
    }
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = Math.random() * total; let lo = 0, hi = cum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
      let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const k = lo * 9; for (let a = 0; a < 3; a++) out[i * 3 + a] = tri[k + a] + (tri[k + 3 + a] - tri[k + a]) * u + (tri[k + 6 + a] - tri[k + a]) * v;
    }
    return out;
  }
  const DIS_T = 2.4, WD = 3.6;   /* 벽이 다 녹는 데 2.4초, 변신 전체 3.6초 */
  const pmat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uTex: { value: GLOW_T }, uScale: { value: 400 } },
    vertexShader: `attribute vec3 vel; attribute float born; attribute vec3 col; uniform float uT; uniform float uScale; varying float vA; varying vec3 vC;
void main(){ float t = max(uT - born, 0.0); vec3 p = position + vel * t + vec3(0.0, 0.35 * t * t, 0.0);
 float a = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.5, 1.2, t)) * step(0.0001, uT - born); vA = a; vC = col;
 vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uScale * 0.075 / -mv.z * (0.5 + 0.8 * a); }`,
    fragmentShader: `uniform sampler2D uTex; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); float a = t.a * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * t.rgb, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  let dust = null;
  function buildDust() {
    const src = walls.filter(([n]) => n.indexOf('BK_outside') !== 0 && n.indexOf('EM_marks') !== 0).map(([, o]) => o);
    const n = PHONE ? 2600 : 5200, pos = samplePoints(src, n), vel = new Float32Array(n * 3), born = new Float32Array(n), col = new Float32Array(n * 3);
    const cols = [new THREE.Color('#ffd98a'), new THREE.Color('#fff6e0'), new THREE.Color('#bfe6ff'), new THREE.Color('#ffc46b')];
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], h = Math.hypot(x, z) || 1, sp = 0.3 + Math.random() * 1.1;
      vel.set([x / h * sp + (Math.random() - 0.5) * 0.4, 0.25 + Math.random() * 0.8, z / h * sp + (Math.random() - 0.5) * 0.4], i * 3);
      born[i] = (clamp(1 - y / 3.8, 0, 1) * 0.45 + Math.random() * 0.44) / 0.95 * DIS_T;
      const c = cols[(Math.random() * cols.length) | 0]; col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('vel', new THREE.BufferAttribute(vel, 3)); g.setAttribute('born', new THREE.BufferAttribute(born, 1)); g.setAttribute('col', new THREE.BufferAttribute(col, 3));
    dust = new THREE.Points(g, pmat); dust.frustumCulled = false; dust.visible = false; dust.renderOrder = 5; scene.add(dust);
  }

  // 떠 있는 마루(벽이 사라진 뒤 교실 바닥이 공간에 뜬 판으로 보이게) · 벽이 있던 자리(거리 비교에서 잠깐)
  const slab = new THREE.Group(); scene.add(slab);
  (() => {
    const lam = c => new THREE.MeshLambertMaterial({ color: c });
    const r = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.5, 13.0), lam('#b8915f')); r.position.y = -0.36; slab.add(r);
    for (const [w, d, x, z] of [[16.3, 0.4, 0, 6.45], [16.3, 0.4, 0, -6.45], [0.4, 13.2, 7.95, 0], [0.4, 13.2, -7.95, 0]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), lam('#c08f5a')); t.position.set(x, 0.05, z); slab.add(t); }
    const g = glowSprite('#ffd68c', 0.3); g.scale.setScalar(30); g.position.set(0, -1.4, 0); slab.add(g); slab.userData.glow = g; g.visible = false;
  })();
  const ghost = new THREE.Group(); ghost.visible = false; scene.add(ghost);
  const ghostMats = [];
  (() => {
    const box = new THREE.BoxGeometry(16.4, 3.6, 13.4);
    const fm = new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
    const lm = new THREE.LineBasicMaterial({ color: '#cfe9ff', transparent: true, opacity: 0, toneMapped: false });
    const f = new THREE.Mesh(box, fm); f.position.y = 1.8; const e = new THREE.LineSegments(new THREE.EdgesGeometry(box), lm); e.position.y = 1.8;
    ghost.add(f, e); ghostMats.push([fm, 0.07], [lm, 0.85]);
  })();
  const setGhost = k => { ghost.visible = k > 0.001; ghostMats.forEach(([m, o]) => { m.opacity = o * k; }); };

  // ───────────── 칠판(뒤 판 + 글 판, 글은 분필로 쓰듯 왼쪽부터 드러남) ─────────────
  const BW = 2048, BH = 584;
  const bgTex = canvasTex(1024, 292, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#34594b'); gr.addColorStop(1, '#2c4e41'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.globalAlpha = 0.05; g.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 130, 14 + r() * 30, r() * 0.4 - 0.2, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  });
  const boardBg = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.45), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false })); boardBg.position.set(0, 1.75, -6.392); scene.add(boardBg);
  const bcan = document.createElement('canvas'); bcan.width = BW; bcan.height = BH; const bx = bcan.getContext('2d');
  const btex = new THREE.CanvasTexture(bcan); btex.encoding = THREE.sRGBEncoding; btex.anisotropy = 8;
  const clipPlane = new THREE.Plane(V3(-1, 0, 0), 9);
  const boardText = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.45), new THREE.MeshBasicMaterial({ map: btex, transparent: true, toneMapped: false, clippingPlanes: [clipPlane] }));
  boardText.position.set(0, 1.75, -6.386); scene.add(boardText);
  const boardGlow = glowSprite('#ffe0a0', 0); boardGlow.scale.set(11, 5, 1); boardGlow.position.set(0, 1.75, -6.2); scene.add(boardGlow);
  const CHALK = '#f6f3e8', GOLD = '#ffd98a', DIMC = 'rgba(246,243,232,.42)', SOFT = 'rgba(246,243,232,.8)';
  const OPT = [0, 1, 2, 3].map(i => ({ x: 84 + i * 480, y: 236, w: 440, h: 272 }));
  let boardMode = 'select';
  function ct(t, x, y, size, color, align, maxW, weight) {
    bx.font = (weight || 700) + ' ' + size + 'px Gaegu, "Noto Sans KR", sans-serif'; bx.textAlign = align || 'center'; bx.textBaseline = 'middle';
    bx.fillStyle = color || CHALK; bx.shadowColor = 'rgba(255,255,255,.3)'; bx.shadowBlur = 5; bx.fillText(t, x, y, maxW || BW - 120); bx.shadowBlur = 0;
  }
  function chalkRect(x, y, w, h, color, lw) { bx.strokeStyle = color; bx.lineWidth = lw; bx.lineJoin = 'round'; roundRect(bx, x, y, w, h, 28); bx.stroke(); }
  function chalkLine(x0, y0, x1, y1, color, lw) { bx.strokeStyle = color; bx.lineWidth = lw; bx.lineCap = 'round'; bx.beginPath(); bx.moveTo(x0, y0); bx.lineTo(x1, y1); bx.stroke(); }
  function mark(kind, x, y, s) {
    bx.lineWidth = 7; bx.lineCap = 'round'; bx.lineJoin = 'round';
    if (kind === 'done') { bx.strokeStyle = GOLD; bx.beginPath(); bx.moveTo(x - s * 0.5, y); bx.lineTo(x - s * 0.12, y + s * 0.38); bx.lineTo(x + s * 0.55, y - s * 0.45); bx.stroke(); }
    else if (kind === 'now') { bx.fillStyle = GOLD; bx.beginPath(); bx.moveTo(x - s * 0.32, y - s * 0.4); bx.lineTo(x + s * 0.45, y); bx.lineTo(x - s * 0.32, y + s * 0.4); bx.closePath(); bx.fill(); }
    else { bx.strokeStyle = DIMC; bx.lineWidth = 5; bx.beginPath(); bx.arc(x, y, s * 0.34, 0, Math.PI * 2); bx.stroke(); }
  }
  function paintBoard(mode, arg) {
    boardMode = mode; bx.clearRect(0, 0, BW, BH);
    if (mode === 'select') {
      ct('오늘의 교실', BW / 2, 116, 112);
      OPT.forEach((r, i) => {
        const on = i === 0; chalkRect(r.x, r.y, r.w, r.h, on ? GOLD : DIMC, on ? 9 : 5);
        if (on) ct(L.rooms[i], r.x + r.w / 2, r.y + r.h / 2 + 4, 100, GOLD, 'center', r.w - 50);
        else ct('?', r.x + r.w / 2, r.y + r.h / 2 + 6, 150, DIMC, 'center');   /* 12-08 휴먼쌤 "우주교실 외에 나머지들은 전부다 물음표로" */
      });
    } else if (mode === 'write') ct(arg, BW / 2, BH / 2 + 8, 210);
    else if (mode === 'space') {
      ct(L.rooms[0], 90, 82, 70, GOLD, 'left');
      ct('지구가 구슬만 하다면,', BW / 2, 268, 128); ct('태양은 얼마나 클까요?', BW / 2, 424, 128);
    } else if (mode === 'lesson') {
      const b = sel && sel.b;
      if (b) {
        ct(b.name, 90, 112, 120, GOLD, 'left', 700);
        ct(b.note, 90, 218, 56, SOFT, 'left', 1150, 400);
        infoLines(b).forEach((t, i) => ct(t, 90, 308 + i * 80, 58, CHALK, 'left', 1150));
      } else ct(L.hint, 90, 292, 84, DIMC, 'left');
      if (morph > 0.5) ct(L.scale, 1236, 92, 54, '#9fd0ff', 'right');
      chalkLine(1290, 48, 1290, 536, 'rgba(246,243,232,.35)', 5);
      ct(L.todo, 1340, 92, 64, GOLD, 'left');
      const cur = done.indexOf(false);
      L.missions.forEach((t, i) => { const y = 182 + i * 76; mark(done[i] ? 'done' : i === cur && curMission >= 0 ? 'now' : 'todo', 1368, y, 40); ct(t, 1412, y, 52, done[i] ? SOFT : i === cur ? CHALK : DIMC, 'left', 600); });
    } else if (mode === 'end') {
      ct(L.learned, BW / 2, 90, 100, GOLD);
      L.endRows.forEach((t, i) => { const y = 196 + i * 78; mark('done', 420, y, 44); ct(t, 476, y, 60, CHALK, 'left', 1480); });
    }
    btex.needsUpdate = true;
  }

  // ───────────── 사람(휴먼쌤 · 리니 — 지금 월드와 같은 모델) ─────────────
  function makeChar(gl, h, x, z, ry) {
    const o = gl.scene; fitHeight(o, h); o.position.x = x; o.position.z = z; o.rotation.y = ry; scene.add(o);
    o.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
    const mx = new THREE.AnimationMixer(o), acts = {}; gl.animations.forEach(a => { acts[a.name] = mx.clipAction(a); }); mixers.push(mx);
    let cur = null;
    const play = n => { const a = acts[n] || acts.idle; if (!a || a === cur) return; a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.fadeIn(0.3).play(); if (cur) cur.fadeOut(0.3); cur = a; };
    const once = n => { const a = acts[n]; if (!a) return; a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; a.fadeIn(0.2).play(); if (cur && cur !== a) cur.fadeOut(0.2); cur = a; setTimeout(() => { if (cur === a) { cur = null; play('idle'); } }, Math.max(0.6, a.getClip().duration - 0.25) * 1000); };
    play('idle');
    return { o, play, once };
  }
  let hs = null, rini = null;

  // ───────────── 우주 교실의 물건: 태양계 하나 ─────────────
  const geoSphere = new THREE.SphereGeometry(0.5, 48, 32), geoLow = new THREE.SphereGeometry(0.5, 10, 8);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const exhibits = [];
  let orreryHot = false;
  function exhibit(i, pos, build, locked) {
    const root = new THREE.Group(); root.position.copy(pos); root.visible = false; scene.add(root);
    const inner = new THREE.Group(); root.add(inner);
    const mats = [];
    const mat = (c, o) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.28, transparent: true, opacity: locked ? 0.62 : 1 }, o || {})); mats.push([m, m.opacity]); return m; };
    build(inner, mat);
    const glow = glowSprite(locked ? '#9fb0ff' : '#ffd98a', 0); glow.scale.setScalar(locked ? 3.6 : 4.6); root.add(glow);
    const hit = new THREE.Mesh(geoLow, hitMat); hit.scale.setScalar(3.4); root.add(hit);
    const label = labelSprite();
    setSpriteText(label, locked ? [{ t: L.objs[i], size: 38, color: '#ffffff', bold: true }, { t: L.soon, size: 28, color: '#c9c4d6' }] : [{ t: L.objs[i], size: 44, color: '#ffffff', bold: true }], locked ? 'rgba(18,20,40,0.66)' : 'rgba(18,20,40,0.85)');
    const e = { i, root, inner, glow, hit, label, mats, base: pos.clone(), locked, rise: 0, dim: 1, scale: 1, size: 1, gone: false };
    hit.userData.owner = { kind: 'exhibit', e };
    exhibits.push(e); return e;
  }
  let orbitBits = [];
  const orrery = exhibit(0, V3(0, 3.6, 0), (g, mat) => {   /* 교실 한가운데 머리 위(12-08 휴먼쌤 '당겨 봐' — 처음엔 칠판 뒤 하늘 (0, 4.4, -10.2)) */
    const tilt = new THREE.Group(); tilt.rotation.x = 1.1; g.add(tilt);   /* 아래에서 올려다봐도 궤도가 둥글게 보이게 앞으로 기울임 */
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 20), new THREE.MeshBasicMaterial({ color: '#ffc24d', toneMapped: false })); tilt.add(s);
    const sg = glowSprite('#ffb347', 0.8); sg.scale.setScalar(2.2); tilt.add(sg);
    [[0.95, 0.12, '#7fb2ff'], [1.35, 0.16, '#ff8a5c'], [1.8, 0.26, '#e8c48a']].forEach(([r, pr, c], k) => {
      const pts = []; for (let i = 0; i <= 96; i++) { const t = i / 96 * Math.PI * 2; pts.push(V3(Math.cos(t) * r, 0, Math.sin(t) * r)); }
      tilt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#bcd7ff', transparent: true, opacity: 0.45 })));
      const p = new THREE.Mesh(new THREE.SphereGeometry(pr, 24, 16), mat(c)); tilt.add(p);
      if (k === 2) { const ring = new THREE.Mesh(new THREE.RingGeometry(pr * 1.3, pr * 2.1, 40), mat('#f1dcb0', { side: THREE.DoubleSide })); ring.rotation.x = -1.2; p.add(ring); }
      orbitBits.push({ p, r, w: 1.1 / (k + 1), a: k * 2.1 });
    });
  }, false);
  function updateExhibits(dt) {
    for (const e of exhibits) {
      const r = e.rise, er = ease(r); e.root.visible = r > 0.002 && !e.gone && e.scale > 0.01;
      e.label.visible = e.root.visible && er > 0.9 && e.scale > 0.6 && e.dim > 0.99;
      if (!e.root.visible) continue;
      e.root.position.set(e.base.x, e.base.y + (1 - er) * 7 * e.size + Math.sin(now * 0.8 + e.i * 1.7) * 0.12 * e.size, e.base.z);   /* 천장이 사라진 하늘에서 내려온다 */
      e.root.scale.setScalar((0.35 + 0.65 * er) * e.scale * e.size);
      e.inner.rotation.y += dt * (e.i === 0 ? 0.12 : 0.3);
      const hot = e.i === 0 && orreryHot;
      e.glow.material.opacity = (e.locked ? 0.22 : 0.45 + (hot ? 0.25 + Math.sin(now * 4) * 0.25 : 0)) * er * e.dim;
      if (hot) e.glow.scale.setScalar(4.6 + Math.sin(now * 4) * 0.5);
      e.mats.forEach(([m, o]) => { m.opacity = o * e.dim; });
      if (e.label.visible) { placeLabel(e.label, e.root.position, e.i !== 0, (e.i === 0 ? 1.9 : 1.35) * e.size); e.label.material.opacity = e.dim; }   /* 태양계 이름은 위 하늘에(아래는 칠판) */
    }
    for (const b of orbitBits) { b.a += dt * b.w; b.p.position.set(Math.cos(b.a) * b.r, 0, -Math.sin(b.a) * b.r); }
  }

  // ───────────── 태양계(solar.js에서 가져와 교실 축척으로) ─────────────
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function bands(g, w, h, cols, n, wob) {
    let y = 0; const step = h / n;
    for (let i = 0; i < n; i++) {
      const hh = step * (0.6 + rnd() * 0.8); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * (2 + i % 3) + i) * wob);
      g.lineTo(w, y + hh + 2); for (let x = w; x >= 0; x -= 16) g.lineTo(x, y + hh + 2 + Math.sin(x / w * Math.PI * (3 + i % 2) + i * 2) * wob); g.closePath(); g.fill();
      y += hh; if (y > h) break;
    }
    if (y < h) { g.fillStyle = cols[0]; g.fillRect(0, y, w, h - y); }
  }
  function spots(g, w, h, n, cols, r0, r1, alpha, yBand) {
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = yBand ? yBand[0] + rnd() * (yBand[1] - yBand[0]) : rnd() * h, r = r0 + rnd() * (r1 - r0);
      g.globalAlpha = alpha; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(x, y, r * (1 + rnd()), r, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }
  const TEX = {
    sun: (g, w, h) => { g.fillStyle = '#ffb12e'; g.fillRect(0, 0, w, h); spots(g, w, h, 2600, ['#ffd56b', '#f59a2a', '#ffe59a'], 1, 3, 0.3); spots(g, w, h, 6, ['#c4561a'], 5, 9, 0.5, [h * 0.3, h * 0.7]); },
    mercury: (g, w, h) => { g.fillStyle = '#9b958c'; g.fillRect(0, 0, w, h); spots(g, w, h, 160, ['#7d776f', '#b3ada3', '#6c665f'], 3, 14, 0.55); },
    venus: (g, w, h) => { bands(g, w, h, ['#e8cf9c', '#dcbc82', '#efdcae', '#d6b276'], 14, 6); spots(g, w, h, 40, ['#f3e2b8'], 10, 30, 0.25); },
    earth: (g, w, h) => {
      g.fillStyle = '#2a62c9'; g.fillRect(0, 0, w, h);
      for (let c = 0; c < 7; c++) { const cx = rnd() * w, cy = h * (0.25 + rnd() * 0.5); for (let i = 0; i < 9; i++) { g.fillStyle = rnd() < 0.7 ? '#3f8f4a' : '#a08a5a'; g.beginPath(); g.ellipse(cx + (rnd() - 0.5) * 70, cy + (rnd() - 0.5) * 50, 12 + rnd() * 26, 8 + rnd() * 18, rnd() * 3, 0, Math.PI * 2); g.fill(); } }
      g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06);
      spots(g, w, h, 60, ['#ffffff'], 6, 18, 0.35);
    },
    mars: (g, w, h) => { g.fillStyle = '#c1532f'; g.fillRect(0, 0, w, h); spots(g, w, h, 50, ['#8e3a22', '#a8462a', '#d77a4c'], 8, 30, 0.45); g.fillStyle = '#f6efe8'; g.fillRect(0, 0, w, h * 0.04); g.fillRect(0, h * 0.96, w, h * 0.04); },
    jupiter: (g, w, h) => { bands(g, w, h, ['#d8c3a5', '#b07f56', '#e9dcc6', '#a8693f', '#d9b48a', '#c99c70', '#efe4d2'], 22, 4); g.fillStyle = '#c0553a'; g.beginPath(); g.ellipse(w * 0.64, h * 0.64, 26, 13, 0, 0, Math.PI * 2); g.fill(); },
    saturn: (g, w, h) => { bands(g, w, h, ['#e6d3a3', '#d2b679', '#efe0b9', '#c9a96a', '#ddc58f'], 18, 3); },
    uranus: (g, w, h) => { bands(g, w, h, ['#9fd8df', '#a9e0e6', '#93cfd8', '#a3dbe1'], 10, 2); },
    neptune: (g, w, h) => { bands(g, w, h, ['#3b62d6', '#3558c8', '#4a73e0', '#2f50b8'], 12, 3); g.fillStyle = '#22388f'; g.beginPath(); g.ellipse(w * 0.3, h * 0.62, 20, 10, 0, 0, Math.PI * 2); g.fill(); },
    moon: (g, w, h) => { g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, w, h); spots(g, w, h, 30, ['#8f8c85'], 14, 34, 0.5); spots(g, w, h, 140, ['#a19e97', '#cfccc4'], 2, 9, 0.6); }
  };
  const ringTex = () => canvasTex(512, 512, g => {
    const R = 256, ring = (r0, r1, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(R, R, r1 * R, 0, Math.PI * 2); g.arc(R, R, r0 * R, 0, Math.PI * 2, true); g.fill(); };
    ring(0.545, 0.673, '#a89a7e', 0.35); ring(0.673, 0.86, '#e2cf9e', 0.9);
    for (let r = 0.68; r < 0.86; r += 0.012) ring(r, r + 0.004, '#c9b07a', 0.5);
    ring(0.893, 1.0, '#cdb889', 0.75); ring(0.97, 0.975, '#8a7a5e', 0.6); g.globalAlpha = 1;
  });
  const TILT = { earth: 0.41, saturn: 0.47, uranus: 1.71, mars: 0.44, neptune: 0.49, jupiter: 0.05 };
  const GLOW = { mercury: '#d8d2c8', venus: '#ffe2a6', earth: '#7fb2ff', mars: '#ff8a5c', jupiter: '#ffd9a8', saturn: '#ffe6a8', uranus: '#a8f0f6', neptune: '#7d9bff', moon: '#ffffff' };

  const KM = 0.03 / 12756;                                  /* 크기 비교: 지구 지름 12,756km → 3cm */
  let ROW_Y = 1.0, ROW_Z = -3.7;                          /* 행성 줄: 칠판 앞 통로(교탁 앞 ~ 첫 책상 사이) */
  const SUN_BIG = V3(0, 4.15, -8.6), SUN_BIG_D = SUN.d * KM; /* 태양 약 3.3m: 앞 벽이 있던 자리 위, 칠판 너머 */
  const DCEN = V3(0, 2.0, 0.6), SUN_SMALL_D = 0.42, DIST_K = 0.11;   /* 거리 비교: 교실 한가운데, 머리 위 2m 높이 */
  const ALIGN = Math.PI;                                    /* 처음 펼칠 때 행성이 늘어서는 쪽(교실 왼쪽 벽 너머로) */
  const EARTH_STAGE = V3(-0.452, 0.8, -3.15), MOON_T = V3(0.452, 0.8, -3.15), MOON_START = V3(-0.28, 0.75, -2.95);   /* 지구~달 90.4cm = 지구 지름 30.1개 */
  const lesson = new THREE.Group(); scene.add(lesson);
  const planets = [];
  function makeBody(b) {
    const g = new THREE.Group(); lesson.add(g);
    const tilt = new THREE.Group(); g.add(tilt); tilt.rotation.set(b.id === 'saturn' ? 0.42 : 0, 0, TILT[b.id] || 0);
    const tex = canvasTex(512, 256, TEX[b.id]);
    const body = new THREE.Mesh(geoSphere, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, metalness: 0, map: tex, emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: 0.16 })); tilt.add(body);
    if (b.id === 'saturn') {
      const rg = new THREE.RingGeometry(0.618, 1.135, 128, 1).rotateX(-Math.PI / 2);
      const rm = new THREE.MeshStandardMaterial({ map: ringTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.12 }); rm.emissiveMap = rm.map;
      body.add(new THREE.Mesh(rg, rm));
    }
    const hit = new THREE.Mesh(geoLow, hitMat); g.add(hit);
    const halo = glowSprite(GLOW[b.id] || '#ffffff', 0); halo.scale.setScalar(0.1); g.add(halo);
    const o = { b, g, tilt, body, hit, halo, spin: 0.3 + rnd() * 0.5, pop: 0, fly: null };
    hit.userData.owner = { kind: 'body', o };
    return o;
  }
  function drawLabel(o, dist) { setSpriteText(o.label, dist && o.b.au ? [{ t: o.b.name, size: 38, bold: true }, { t: o.b.au + 'AU', size: 30, color: '#ffd27a', bold: true }] : [{ t: o.b.name, size: 38, bold: true }]); }
  for (const b of PLANETS) {
    const o = makeBody(b); o.sizeD = b.d * KM; o.distD = DIST_K * Math.sqrt(b.d / 12756);
    o.sizePos = V3(0, ROW_Y, ROW_Z); o.shelf = V3(); o.lock = false; o.alt = b.id === 'venus' || b.id === 'mars';
    o.label = labelSprite(); drawLabel(o, false); o.g.visible = false; planets.push(o);
  }
  const byId = id => planets.find(p => p.b.id === id);
  let rowHalf = 0.9;
  function shelfLayout(portrait, gapOver) {
    const w = o => o.b.id === 'saturn' ? o.sizeD * 2.27 : o.sizeD;
    const rows = portrait ? [planets.slice(0, 5), planets.slice(5)] : [planets];
    const gap = gapOver || (portrait ? 0.05 : 0.06); let half = 0;
    rows.forEach((row, ri) => {
      const total = row.reduce((s, o) => s + w(o), 0) + gap * (row.length - 1); half = Math.max(half, total / 2);
      let x = -total / 2; const y = rows.length > 1 ? ROW_Y + (ri === 0 ? 0.24 : -0.2) : ROW_Y;
      for (const o of row) { o.shelf.set(x + w(o) / 2, y, ROW_Z); x += w(o) + gap; }
    });
    return half;
  }
  // 태양
  const sunO = (() => {
    const g = new THREE.Group(); lesson.add(g);
    const body = new THREE.Mesh(geoSphere, new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, TEX.sun), toneMapped: false, fog: false })); g.add(body);
    const halo = glowSprite('#ffb347', 0.55); g.add(halo);
    g.visible = false; const o = { b: SUN, g, body, halo, pop: 0, fly: null };
    body.userData.owner = { kind: 'body', o }; return o;
  })();
  // 달
  const moonO = makeBody(MOON); moonO.body.scale.setScalar(MOON.d * KM); moonO.hit.scale.setScalar(0.09); moonO.g.visible = false; moonO.pop = 1;
  let moonPos = MOON_START.clone(), moonShown = false, moonPlaced = false;
  const moonGhost = new THREE.Group(); moonGhost.position.copy(MOON_T); moonGhost.visible = false; lesson.add(moonGhost);
  moonGhost.add(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.0025, 8, 48), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.85 })));
  const mg = glowSprite('#bfe6ff', 0.35); mg.scale.setScalar(0.12); moonGhost.add(mg);
  const moonLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([EARTH_STAGE, MOON_T]), new THREE.LineDashedMaterial({ color: '#bfe6ff', dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.7 }));
  moonLine.computeLineDistances(); moonLine.visible = false; lesson.add(moonLine);
  const moonTag = labelSprite();
  // 공전 궤도 선(거리 비교에서만)
  const orbitMats = []; let orbitG = null;
  (() => {
    const og = new THREE.Group(); og.position.copy(DCEN); lesson.add(og); orbitG = og;
    for (const o of planets) {
      const r = o.b.au, pts = []; for (let i = 0; i <= 256; i++) { const t = i / 256 * Math.PI * 2; pts.push(V3(r * Math.cos(t), 0, -r * Math.sin(t))); }
      const m = new THREE.LineBasicMaterial({ color: GLOW[o.b.id], transparent: true, opacity: 0, depthWrite: false });
      og.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); orbitMats.push(m);
    }
  })();

  // 축척 · 시간
  let mode = 'size', morph = 0, morphing = false, simDays = 0, playing = false, playT = 0, playFrom = null, m4goal = 0, m4Reached = false, m4Day0 = null, labelMode = 'size', lessonOn = false;
  let sel = null, curMission = -1, gotEarth = false, gotJupiter = false, lastWrong = -9, hookTapped = false, lastToggle = -9;
  const done = [false, false, false, false, false];
  const orbitPos = o => { const t = ALIGN + Math.PI * 2 * simDays / o.b.days, r = o.b.au; return V3(DCEN.x + r * Math.cos(t), DCEN.y, DCEN.z - r * Math.sin(t)); };
  const lerpLog = (a, b, k) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
  async function setMode(m) {
    if (morphing || m === mode) return; morphing = true; mode = m; sfx.whoosh(); log('mode', m);
    if (m === 'size') for (const o of planets) if (!o.lock) o.sizePos.copy(o.shelf);
    drawSwitch();
    const a = morph, b = m === 'dist' ? 1 : 0;
    setView(m === 'dist' ? (curMission === 2 ? VIEW.distAll : VIEW.dist) : (state === 'free' ? VIEW.end : VIEW.size), 2.4);
    await tween(2.4, k => { morph = a + (b - a) * k; });
    morph = b; morphing = false; if (boardMode === 'lesson') paintBoard('lesson');
  }
  function toggleMode() { if (morphing || now - lastToggle < 0.8 || !lessonOn) return; lastToggle = now; setMode(mode === 'dist' ? 'size' : 'dist'); }
  /* 시간: 손잡이로 빨리 돌리지 않고, 눌러서 지구 1년을 천천히 한 번 본다(12-08 휴먼쌤 "그냥 눌러서 한번 살펴보는 방향으로") */
  const YEAR_SEC = 12;
  function startYear() { if (playing || !lessonOn) return; ac(); sfx.tap(); $('#play').classList.remove('glow'); if (mode !== 'dist') { setMode('dist').then(() => beginYear()); } else if (!morphing) beginYear(); }
  function beginYear() { if (playing) return; playing = true; playT = 0; playFrom = simDays; drawPlay(); log('year'); }
  function stopYear() { playing = false; playT = 0; drawPlay(); }
  function drawPlay() { const b = $('#play'); b.disabled = playing; b.textContent = playing ? L.play.on : playFrom == null ? L.play.go : L.play.again; }
  function drawSwitch() { const sw = $('#sw'); sw.textContent = mode === 'dist' ? L.sw.toSize : L.sw.toDist; sw.classList.toggle('dist', mode === 'dist'); }
  let lastClock = '';
  function drawClock() {
    if ($('#play').hidden || $('#ctl').hidden) return;
    let t = ''; if (playFrom != null) { const e = simDays - playFrom; t = L.time.day.replace('{n}', Math.round(e)) + ' · ' + L.time.laps.replace('{e}', (e / 365.25).toFixed(1)).replace('{m}', (e / 87.97).toFixed(1)); }
    if (t !== lastClock) { lastClock = t; $('#clock').textContent = t; }
  }

  function updateLesson(dt) {
    if (mode === 'dist' && morph >= 1 && playing) {
      playT += dt; const k = clamp(playT / YEAR_SEC, 0, 1);
      simDays = playFrom + 365.25 * (k * k * (3 - 2 * k));   /* 천천히 출발해 천천히 멈춤 */
      if (k >= 1) { playing = false; drawPlay(); if (m4goal) { m4goal = 0; m4Reached = true; } }
    }
    const k = ease(morph), lm = k > 0.5 ? 'dist' : 'size', cp = camW;
    if (lm !== labelMode) { labelMode = lm; planets.forEach(o => { o.lapTxt = null; drawLabel(o, lm === 'dist'); }); }
    for (const o of planets) {
      const D = lerpLog(o.sizeD, o.distD, k) * Math.max(0.001, o.pop);
      if (o.fly) o.g.position.copy(o.fly); else o.g.position.lerpVectors(o.sizePos, k > 0 ? orbitPos(o) : o.sizePos, k);
      o.body.scale.setScalar(D); o.body.rotation.y += dt * o.spin;
      const px = pxW(o.g.position.distanceTo(cp));
      o.hit.scale.setScalar(Math.max(k > 0.5 ? D * 1.6 : (o.b.id === 'saturn' ? D * 2.27 : D) * 1.15, px * 44));
      const hal = k > 0.5 ? 0.6 : sel === o ? 0.5 : 0;
      o.halo.material.opacity += (hal * Math.min(1, o.pop) - o.halo.material.opacity) * Math.min(1, dt * 8);
      o.halo.scale.setScalar(k > 0.5 ? Math.max(D * 2.6, px * 18) : D * 2.2 + 0.03);
      const lab = o.label; lab.visible = o.g.visible && o.pop > 0.5 && !o.fly && lessonOn && !morphing;
      if (lab.visible) { const up = lm === 'dist' || (o.alt && !o.lock); placeLabel(lab, o.g.position, !up, (o.b.id === 'saturn' && !up ? D * 0.75 : D / 2)); }
    }
    const D = lerpLog(SUN_BIG_D, SUN_SMALL_D, k) * Math.max(0.001, sunO.pop);
    if (sunO.fly) sunO.g.position.copy(sunO.fly); else sunO.g.position.lerpVectors(SUN_BIG, DCEN, k);
    sunO.body.scale.setScalar(D); sunO.body.rotation.y += dt * 0.05;
    sunO.halo.scale.setScalar(Math.max(D * (k > 0.5 ? 3.2 : 1.45), pxW(sunO.g.position.distanceTo(cp)) * 70 * k));
    orbitMats.forEach(m => { m.opacity = 0.45 * k * (lessonOn ? 1 : 0); });
    cullLabels();
    const showMoon = moonShown && morph < 0.02;
    moonO.g.visible = showMoon; moonGhost.visible = showMoon && !moonPlaced; moonLine.visible = showMoon; moonTag.visible = showMoon && moonPlaced;
    if (showMoon) {
      moonO.g.position.copy(moonPos); moonO.body.rotation.y += dt * 0.2; moonO.halo.scale.setScalar(0.05); moonO.halo.material.opacity = 0.3;
      moonGhost.scale.setScalar(1 + Math.sin(now * 4) * 0.12); moonGhost.lookAt(cp);
      if (moonPlaced) placeLabel(moonTag, EARTH_STAGE.clone().lerp(MOON_T, 0.5), false, 0.05);
    }
  }

  const LORDER = ['earth', 'jupiter', 'saturn', 'neptune', 'uranus', 'mars', 'venus', 'mercury'];
  const lp = V3();
  function cullLabels() {
    if (renderer.xr.isPresenting) return;
    const shown = [], list = LORDER.map(byId); if (sel && sel.label) { list.splice(list.indexOf(sel), 1); list.unshift(sel); }
    for (const o of list) {
      const lab = o.label; if (!lab.visible) continue;
      lp.copy(lab.position).project(camera);
      const hp = lab.scale.y / pxW(lab.position.distanceTo(camW)), wp = hp * lab.userData.aspect;
      const x = (lp.x + 1) / 2 * innerWidth, y = (1 - lp.y) / 2 * innerHeight, r = [x - wp / 2, y - hp / 2, x + wp / 2, y + hp / 2];
      if (shown.some(q => !(r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3]))) lab.visible = false; else shown.push(r);
    }
  }

  // ───────────── 말풍선 · 화면 글 ─────────────
  let sayRes = null, sayHasChoices = false, sayT = 0, sayId = 0;
  function say(who, text, choices) {
    closeSay(-1);
    const el = $('#say'), w = el.querySelector('.who'); w.textContent = who.name; w.className = 'who ' + who.cls; el.querySelector('p').textContent = text;
    const ch = el.querySelector('.ch'); ch.textContent = '';
    (choices || []).forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); closeSay(i); }); ch.appendChild(b); });
    sayHasChoices = !!(choices && choices.length); el.classList.toggle('more', !sayHasChoices); el.hidden = false; document.body.classList.add('talking'); sayT = now;
    if (who === RN && rini) rini.play('talk');
    const id = ++sayId;
    return new Promise(res => { sayRes = res; if (AUTO) setTimeout(() => { if (sayRes && id === sayId) closeSay(0); }, 1100); });
  }
  function closeSay(v) { const r = sayRes; sayRes = null; $('#say').hidden = true; document.body.classList.remove('talking'); if (rini) rini.play('idle'); if (r) r(v); }
  $('#say').addEventListener('click', () => { if (sayRes && !sayHasChoices && now - sayT > 0.25) { sfx.tap(); closeSay(0); } });
  addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && sayRes && !sayHasChoices) { e.preventDefault(); closeSay(0); } });
  function task(t) { const el = $('#task'); el.textContent = t || ''; el.hidden = !t; }
  let toastT = 0;
  function toast(t, sec) { const el = $('#toast'); el.textContent = t; el.hidden = false; const id = ++toastT; setTimeout(() => { if (id === toastT) el.hidden = true; }, (sec || 2) * 1000); }
  function infoShow(b) {
    const el = $('#info'); if (!b) { el.hidden = true; return; }
    el.classList.remove('list'); el.textContent = ''; const n = document.createElement('b'); n.textContent = b.name; el.appendChild(n);
    infoLines(b).forEach(t => { const s = document.createElement('span'); s.textContent = t; el.appendChild(s); }); el.hidden = false;
  }
  function infoList(title, rows) {
    const el = $('#info'); el.classList.add('list'); el.textContent = ''; const n = document.createElement('b'); n.textContent = title; el.appendChild(n);
    rows.forEach(t => { const s = document.createElement('span'); s.textContent = '\u2713 ' + t; el.appendChild(s); }); el.hidden = false;
  }
  function ctlShow(sw, spd) { $('#ctl').hidden = !(sw || spd); $('#sw').hidden = !sw; $('#play').hidden = !spd; $('#clock').hidden = !spd; lastClock = ''; drawSwitch(); drawPlay(); }
  $('#sw').addEventListener('click', () => { sfx.tap(); toggleMode(); });
  $('#play').addEventListener('click', startYear);
  $('#back').addEventListener('click', () => { ac(); sfx.tap(); run(toClass); });

  // ───────────── 카메라(정해 둔 자리 사이를 날고, 끌면 둘러보기 · 두 손가락이나 휠로 가까이) ─────────────
  const cam = { pos: V3(0.5, 1.72, 5.55), tgt: V3(0, 1.62, -6.4), yaw: 0, pitch: 0, zoom: 1 };
  let camMode = 'look', viewFn = null, flyId = 0, flying = 0;
  const fitD = (hw, hh) => Math.max(hw / tanH(), hh / tanV());
  const VIEW = {
    class: () => [V3(0.5, 1.72, 5.55), V3(0, 1.62, -6.4)],
    space: () => { const t = V3(0, 1.6, -2.2), d = clamp(fitD(9.2, 6.6), 18, 48); return [t.clone().addScaledVector(V3(0, 0.42, 1).normalize(), d), t]; },   /* 밖에서 본 떠 있는 교실 */
    hook: () => { const z = clamp(Math.max(2.6 / tanH(), 3.2 / tanV()), 5.2, 12); return [V3(0, 2.15, z), V3(0, 3.25, -2.0)]; },   /* 교실 뒤쪽 아이 눈높이에서 머리 위 태양계를 올려다봄 */
    size: () => { const d = clamp((rowHalf + 0.15) / tanH(), 2.0, 3.6), z = ROW_Z + d; return [V3(0, 1.2, z), V3(0, 1.2 + 0.158 * (z + 8.6), -8.6)]; },
    end: () => { const [p, t] = VIEW.size(); t.y -= 0.6; return [p, t]; },   /* 끝난 뒤: 조작판이 행성 이름을 가리지 않게 조금 아래를 본다 */
    distAll: () => { const t = V3(0, 0.8, 0.6), d = clamp(fitD(10.8, 8.2), 15, 70); return [t.clone().addScaledVector(V3(0, 0.8, 1).normalize(), d), t]; },
    over: () => { const t = V3(-15, DCEN.y, DCEN.z), dh = clamp(16.5 / tanH(), 18, 95); return [V3(t.x, t.y + dh * 0.55, t.z + dh), t]; },
    dist: () => { const d = clamp(2.1 / Math.min(tanH(), tanV()), 3.2, 9); return [V3(0, DCEN.y + d * 0.75, DCEN.z + d), DCEN.clone()]; },
    moon: () => { const c = EARTH_STAGE.clone().lerp(MOON_T, 0.5), d = clamp(0.66 / tanH(), 1.1, 3.2); return [V3(c.x, c.y + 0.38, c.z + d), c]; }
  };
  function bakeCam() { const f = V3(); camera.getWorldDirection(f); const d = Math.max(0.5, cam.pos.distanceTo(cam.tgt) * cam.zoom); cam.pos.copy(camera.position); cam.tgt.copy(camera.position).addScaledVector(f, d); cam.yaw = 0; cam.pitch = 0; cam.zoom = 1; }
  function flyTo(p, t, dur, via) {
    if (xrOn) return Promise.resolve();
    bakeCam(); const id = ++flyId, p0 = cam.pos.clone(), t0 = cam.tgt.clone(), curve = via ? new THREE.CatmullRomCurve3([p0].concat(via, [p])) : null;
    flying++;
    return tween(dur, k => { if (id !== flyId) return; const e = ease(k); if (curve) curve.getPoint(e, cam.pos); else cam.pos.lerpVectors(p0, p, e); cam.tgt.lerpVectors(t0, t, e); }).then(() => { flying--; });
  }
  function setView(fn, dur, via) { if (xrOn) return Promise.resolve(); viewFn = fn; const [p, t] = fn(); if (dur) return flyTo(p, t, dur, via); flyId++; cam.pos.copy(p); cam.tgt.copy(t); cam.yaw = cam.pitch = 0; cam.zoom = 1; return Promise.resolve(); }
  const sph = new THREE.Spherical(), tmp = V3(), tmp2 = V3();
  function applyCam() {
    tmp.subVectors(cam.pos, cam.tgt);
    if (camMode === 'look') {
      camera.position.copy(cam.pos); tmp.negate().applyAxisAngle(UP, cam.yaw); tmp2.crossVectors(tmp, UP).normalize(); tmp.applyAxisAngle(tmp2, -cam.pitch);
      camera.lookAt(tmp.add(cam.pos));
    } else {
      sph.setFromVector3(tmp); sph.theta += cam.yaw; sph.phi = clamp(sph.phi - cam.pitch, 0.1, 2.1); sph.radius *= cam.zoom;
      tmp.setFromSpherical(sph); camera.position.copy(cam.tgt).add(tmp); if (camera.position.y < 0.25) camera.position.y = 0.25; camera.lookAt(cam.tgt);
    }
  }
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h;
    camera.fov = VRSIM ? 72 : camera.aspect >= 1 ? 50 : Math.min(68, 50 + (1 - camera.aspect) * 34); camera.updateProjectionMatrix();
    document.body.classList.toggle('tall', camera.aspect < 1);
    pmat.uniforms.uScale.value = renderer.domElement.height / (2 * tanV());
    if (viewFn && !flying) { const [p, t] = viewFn(); cam.pos.copy(p); cam.tgt.copy(t); }
  }
  addEventListener('resize', resize);

  // 누르기 · 끌기
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ptrs = new Map();
  let downX = 0, downY = 0, dragging = false, pinch0 = 0, zoom0 = 1;
  canvas.addEventListener('pointerdown', e => {
    ac(); try { canvas.setPointerCapture(e.pointerId); } catch (er) { }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) { downX = e.clientX; downY = e.clientY; dragging = false; }
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = cam.zoom; dragging = true; }
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (camMode === 'orbit') cam.zoom = clamp(zoom0 * pinch0 / Math.max(20, d), 0.45, 1.8); return; }
    if (!dragging && Math.hypot(e.clientX - downX, e.clientY - downY) > 8) dragging = true;
    if (dragging && state !== 'warp') {
      cam.yaw = clamp(cam.yaw - dx * 0.0055, camMode === 'look' ? -0.7 : -1.3, camMode === 'look' ? 0.7 : 1.3);
      cam.pitch = clamp(cam.pitch + dy * 0.0045, camMode === 'look' ? -0.35 : -0.45, camMode === 'look' ? 0.35 : 0.75);
    }
  });
  const endPtr = e => { const had = ptrs.delete(e.pointerId); if (had && !dragging && ptrs.size === 0 && e.type === 'pointerup') onTap(e.clientX, e.clientY); if (!ptrs.size) dragging = false; };
  canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (camMode === 'orbit') cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.001), 0.45, 1.8); }, { passive: false });

  let state = 'load';
  function onTap(x, y) {
    if (sayRes) { if (!sayHasChoices && now - sayT > 0.25) { sfx.tap(); closeSay(0); } return; }
    ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (xrOn) { vrRayTap(ray.ray.clone(), -1); return; }
    if (state === 'class') {
      const h = ray.intersectObject(boardText, false)[0]; if (!h || !h.uv) return;
      const px = h.uv.x * BW, py = (1 - h.uv.y) * BH, i = OPT.findIndex(r => px >= r.x - 20 && px <= r.x + r.w + 20 && py >= r.y - 40 && py <= r.y + r.h + 40);
      if (i === 0) run(enterSpace); else if (i > 0) { sfx.tap(); toast(L.soon, 1.6); }
      return;
    }
    if (state !== 'space' && state !== 'lesson' && state !== 'free') return;
    const cands = [];
    if (lessonOn) { for (const o of planets) if (o.g.visible && o.pop > 0.5 && !o.fly) cands.push(o.hit); if (sunO.g.visible && sunO.pop > 0.5 && !sunO.fly) cands.push(sunO.body); if (moonO.g.visible) cands.push(moonO.hit); }
    for (const e of exhibits) if (e.root.visible) cands.push(e.hit);
    const h = ray.intersectObjects(cands, false)[0]; if (!h) return;
    const ow = h.object.userData.owner;
    if (ow.kind === 'exhibit') {
      if (ow.e.locked) { sfx.tap(); toast(ow.e.label && L.objs[ow.e.i] + ' · ' + L.soon, 1.8); }
      else if (state === 'space') { sfx.select(); hookTapped = true; }
      return;
    }
    if (ow.kind === 'body') {
      if (ow.o === moonO) { touch(moonO); if (!moonPlaced && curMission === 4) placeMoon(); return; }
      touch(ow.o);
    }
  }
  function burst(pos, color, n, spd, life, size) {
    n = n || 24; const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p.set([pos.x, pos.y, pos.z], i * 3); v.push(V3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).normalize().multiplyScalar((spd || 0.6) * (0.4 + Math.random() * 0.8))); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW_T, color, size: size || 0.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(pts); bursts.push({ pts, v, t: 0, life: life || 0.7 });
  }
  const bursts = [];
  function updateBursts(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.t += dt; const a = b.pts.geometry.attributes.position;
      for (let j = 0; j < b.v.length; j++) { a.array[j * 3] += b.v[j].x * dt; a.array[j * 3 + 1] += b.v[j].y * dt; a.array[j * 3 + 2] += b.v[j].z * dt; b.v[j].multiplyScalar(1 - dt * 1.5); }
      a.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - b.t / b.life);
      if (b.t >= b.life) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); bursts.splice(i, 1); }
    }
  }
  function touch(o) {
    sel = o; sfx.select(); if (boardMode === 'lesson' || boardMode === 'end') paintBoard('lesson'); infoShow(o.b);
    burst(o.g.getWorldPosition(V3()), GLOW[o.b.id] || '#ffd27a', 18, 0.5, 0.6, o === sunO ? 0.2 : 0.04);
    if (curMission === 0 && o.b.id === 'earth') gotEarth = true;
    if (curMission === 1) {
      if (o.b.id === 'jupiter') gotJupiter = true;
      else if (now - lastWrong > 1.2) { lastWrong = now; toast(o.b.id === 'saturn' ? L.m2.saturn : o.b.id === 'sun' ? L.m2.sun : L.m2.wrong.replace('{is}', o.b.is || o.b.name), 2.4); }
    }
  }
  async function placeMoon() {
    if (moonPlaced) return; moonPlaced = true; sfx.pop();
    const from = moonPos.clone(); await tween(0.8, k => moonPos.lerpVectors(from, MOON_T, ease(k)));
    burst(MOON_T, '#ffffff', 40, 0.5, 0.9, 0.02);
    setSpriteText(moonTag, [{ t: MOON.far, size: 34, bold: true }, { t: L.m5.far.replace('{cm}', 90).replace('{k}', 30), size: 26, color: '#bfe6ff' }]);
  }

  // ───────────── 변신(0 = 교실, 1 = 우주에 뜬 교실) ─────────────
  let warpK = 0;
  function setWarp(k) {
    warpK = k; const t = k * WD;
    dis.uProg.value = clamp(t / DIS_T, 0, 1) * 0.95;
    walls.forEach(([, o]) => { o.visible = k < 0.999; });
    if (dust) { dust.visible = k > 0.001 && k < 0.999; pmat.uniforms.uT.value = t; }
    const s = smooth(0.04, 0.5, k);
    scene.background.copy(CLASS_BG).lerp(SPACE_BG, s);
    sky.visible = stars.visible = stars2.visible = s > 0.001; skyMat.opacity = s; starMat.opacity = s * 0.95; starBig.opacity = s * 0.8;
    slab.userData.glow.visible = s > 0.001; slab.userData.glow.material.opacity = 0.3 * s;
    boardGlow.material.opacity = Math.sin(Math.PI * clamp(k * 1.5, 0, 1)) * 0.85;
    hemi.intensity = 0.62 - 0.07 * s;
    exhibits.forEach((e, i) => { e.rise = smooth(0.42 + i * 0.07, 0.86 + i * 0.03, k); });
    if (k > 0.45 && k < 0.6 && window.__stage !== 'warp-mid' && state === 'warp' && !backing) stage('warp-mid');
  }
  let backing = false;

  // ───────────── 흐름 ─────────────
  async function classIntro(c) {
    state = 'class'; camMode = 'look'; setView(VIEW.class, 0); paintBoard('select'); task(''); stage('class');
    await c.w(wait(0.7));
    if (hs) hs.once('wave');
    await c.w(say(HS, L.hello));
    task(L.pick);
    if (AUTO) { await c.w(wait(1.0)); run(enterSpace); }
  }
  async function enterSpace(c) {
    state = 'warp'; backing = false; stage('warp'); $('#back').hidden = true; task(''); infoShow(null);
    ac(); sfx.select(); if (hs) hs.once('wave');
    paintBoard('write', L.rooms[0]);
    await c.w(tween(1.0, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; }));
    clipPlane.constant = 9;
    sfx.sparkle(); camMode = 'orbit';
    const [hp, ht] = VIEW.space();
    viewFn = VIEW.space; flyTo(hp, ht, WD + 0.9, [V3(0.4, 4.4, 4.6)]);
    await c.w(tween(WD, k => setWarp(k)));
    setWarp(1); state = 'space'; stage('space'); $('#back').hidden = false;
    await c.w(wait(0.8));
    await c.w(say(HS, L.noWalls));
    setView(VIEW.hook, 2.6);   /* 밖에서 본 뒤 교실 안 아이 자리로 — 머리 위 태양계 아래 칠판에 질문 */
    paintBoard('space');
    await c.w(tween(0.9, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; })); clipPlane.constant = 9;
    await c.w(say(HS, L.question));
    orreryHot = true;
    await c.w(say(RN, L.hook, ['눌러 볼게']));
    task(L.hookTask); stage('hook');
    if (AUTO) setTimeout(() => { hookTapped = true; }, 1400);
    await c.w(until(() => hookTapped));
    orreryHot = false; task('');
    await lessonFlow(c);
  }
  async function lessonFlow(c) {
    state = 'lesson'; lessonOn = true; stage('lesson');
    await c.w(say(HS, L.bring));
    rowHalf = shelfLayout(camera.aspect < 0.8); planets.forEach(o => { o.sizePos.copy(o.shelf); });
    setView(VIEW.size, 2.6);
    exhibits.forEach(e => { if (e.locked) e.dim = 0.3; });
    const from = orrery.root.position.clone();
    for (const o of planets) {
      o.g.visible = true; const a = from.clone(), b = o.sizePos.clone(), m = a.clone().lerp(b, 0.5).add(V3(0, 1.8, 0)); o.fly = a.clone();
      tween(1.2, k => { const e = ease(k), u = 1 - e; o.fly.set(u * u * a.x + 2 * u * e * m.x + e * e * b.x, u * u * a.y + 2 * u * e * m.y + e * e * b.y, u * u * a.z + 2 * u * e * m.z + e * e * b.z); o.pop = Math.min(1, k * 1.8); })
        .then(() => { if (o.fly) { o.fly = null; burst(o.sizePos, GLOW[o.b.id], 16, 0.3, 0.6, 0.02); sfx.pop(); } });
      await c.w(wait(AUTO ? 0.1 : 0.22));
    }
    await c.w(wait(1.2));
    tween(0.7, k => { orrery.scale = 1 - ease(k); });
    sunO.g.visible = true; sunO.fly = from.clone(); sfx.sparkle();
    await c.w(tween(2.0, k => { const e = ease(k); sunO.fly.lerpVectors(from, SUN_BIG, e); sunO.pop = e; }));
    sunO.fly = null; orrery.gone = true; burst(SUN_BIG, '#ffd27a', 80, 2.2, 1.2, 0.12);
    stage('size');
    paintBoard('lesson');
    await c.w(say(RN, L.sunBig));
    await m1(c); await m2(c); await m3(c); await m4(c); await m5(c); await ending(c);
  }
  function finish(i) { done[i] = true; sfx.done(); paintBoard('lesson'); }
  async function m1(c) {
    curMission = 0; paintBoard('lesson');
    await c.w(say(HS, L.m1.ask, ['해 볼게'])); task(L.m1.task);
    if (AUTO) setTimeout(() => touch(byId('earth')), 900);
    await c.w(until(() => gotEarth)); stage('earth'); await c.w(wait(1.0));
    task(''); finish(0);
    await c.w(say(RN, L.m1.done));
  }
  async function m2(c) {
    curMission = 1; paintBoard('lesson');
    await c.w(say(HS, L.m2.ask, ['찾아볼게'])); task(L.m2.task);
    if (AUTO) { setTimeout(() => touch(byId('saturn')), 700); setTimeout(() => touch(byId('jupiter')), 2200); }
    await c.w(until(() => gotJupiter)); await c.w(wait(0.8));
    task(''); finish(1);
    await c.w(say(RN, L.m2.done));
  }
  async function m3(c) {
    curMission = 2; paintBoard('lesson');
    await c.w(say(HS, L.m3.ask, ['눌러 볼게'])); task(L.m3.task); ctlShow(true, false);
    if (AUTO) setTimeout(toggleMode, 1000);
    await c.w(until(() => mode === 'dist' && !morphing)); task('');
    stage('dist-all');
    await c.w(tween(0.8, k => setGhost(k)));
    await c.w(say(RN, L.m3.inOut));
    setView(VIEW.over, 2.8); toast(L.m3.far, 4.5);
    await c.w(wait(3.0)); stage('over'); await c.w(wait(AUTO ? 1.4 : 2.4));
    finish(2);
    await c.w(say(RN, L.m3.note));
    tween(0.8, k => setGhost(1 - k));
    await c.w(setView(VIEW.dist, 2.4)); stage('dist');
  }
  async function m4(c) {
    curMission = 3; paintBoard('lesson');
    if (mode !== 'dist') await c.w(setMode('dist'));
    ctlShow(true, true); stopYear(); playFrom = null; drawPlay();
    m4goal = 1; m4Reached = false;
    await c.w(say(HS, L.m4.ask, ['볼게'])); task(L.m4.task); $('#play').classList.add('glow');
    if (AUTO) setTimeout(() => startYear(), 900);
    await c.w(until(() => m4Reached)); stage('year'); await c.w(wait(1.2));
    task(''); finish(3);
    await c.w(say(RN, L.m4.done)); await c.w(say(RN, L.m4.note));
  }
  async function m5(c) {
    curMission = 4; paintBoard('lesson'); ctlShow(false, false); m4goal = 0;
    const e = byId('earth'); e.lock = true;
    await c.w(setMode('size'));
    const from = e.sizePos.clone();
    setView(VIEW.moon, 1.6);
    const lift = camera.aspect < 0.8 ? 0.35 : 0, rest = planets.filter(o => o !== e), ys = rest.map(o => o.sizePos.y);   /* 세로 화면: 나머지 줄을 조금 올려 지구–달 선과 겹치지 않게 */
    await c.w(tween(1.3, k => { e.sizePos.lerpVectors(from, EARTH_STAGE, ease(k)); rest.forEach((o, i) => { o.sizePos.y = ys[i] + lift * ease(k); }); }));
    moonPos.copy(MOON_START); moonShown = true; moonPlaced = false; burst(MOON_START, '#ffffff', 30, 0.3, 0.8, 0.015); sfx.pop();
    sel = moonO; paintBoard('lesson'); infoShow(MOON);
    await c.w(say(HS, L.m5.ask, ['놓아 볼게'])); task(L.m5.task);
    if (AUTO) setTimeout(() => placeMoon(), 900);
    await c.w(until(() => moonPlaced)); await c.w(wait(1.4)); stage('moon');
    task(''); finish(4);
    await c.w(say(RN, L.m5.done));
  }
  async function ending(c) {
    await c.w(say(HS, L.end, ['신기했어!']));
    paintBoard('end'); infoList(L.learned, L.endRows);
    await c.w(tween(1.0, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; })); clipPlane.constant = 9;
    const e = byId('earth'), from = e.sizePos.clone(), ys = planets.map(o => o.sizePos.y);   /* 지구는 줄로 돌아가고 달은 빛으로 사라진다 */
    if (moonShown) { burst(moonPos.clone(), '#ffffff', 18, 0.25, 0.6, 0.012); moonShown = false; }
    setView(VIEW.end, 2.0);
    await c.w(tween(1.2, k => { e.sizePos.lerpVectors(from, e.shelf, ease(k)); planets.forEach((o, i) => { if (o !== e) o.sizePos.y = ys[i] + (o.shelf.y - ys[i]) * ease(k); }); }));
    stage('end'); state = 'free'; sfx.done();
    e.lock = false; ctlShow(true, true); $('#back').classList.add('glow');
  }
  function resetLesson() {
    mode = 'size'; morph = 0; morphing = false; simDays = 0; playFrom = null; stopYear(); $('#play').classList.remove('glow'); m4goal = 0; m4Reached = false; m4Day0 = null;
    sel = null; curMission = -1; gotEarth = gotJupiter = false; hookTapped = false; done.fill(false); lessonOn = false;
    moonShown = false; moonPlaced = false; moonPos.copy(MOON_START);
    planets.forEach(o => { o.g.visible = false; o.pop = 0; o.lock = false; o.fly = null; o.label.visible = false; });
    sunO.g.visible = false; sunO.pop = 0; sunO.fly = null;
    if (labelMode !== 'size') { labelMode = 'size'; planets.forEach(o => drawLabel(o, false)); }
    orrery.scale = 1; orrery.gone = false; exhibits.forEach(e => { e.dim = 1; });
    setGhost(0); infoShow(null); ctlShow(false, false);
  }
  async function toClass(c) {
    state = 'warp'; backing = true; stage('warp-back');
    $('#back').hidden = true; $('#back').classList.remove('glow'); task(''); ctlShow(false, false); infoShow(null); $('#toast').hidden = true; orreryHot = false;
    const pops = planets.map(o => o.pop), sp = sunO.pop;
    tween(0.6, k => { planets.forEach((o, i) => { o.pop = pops[i] * (1 - k); }); sunO.pop = sp * (1 - k); moonShown = moonShown && k < 0.5; });
    setGhost(0);
    sfx.sparkle(); paintBoard('select');
    const [cp, ct2] = VIEW.class(); viewFn = VIEW.class;
    flyTo(cp, ct2, WD, [V3(0.4, 4.2, 4.6)]);
    await c.w(tween(WD, k => setWarp(1 - k)));
    setWarp(0); resetLesson(); camMode = 'look'; setView(VIEW.class, 0);
    state = 'class'; backing = false; stage('class-back');
    await c.w(say(HS, L.back));
    task(L.pick);
  }


  // ───────────── VR(WebXR) — 12-08 휴먼쌤 "VR판도 짜 봐" ─────────────
  /* VR 원칙(휴먼쌤 12-03): 제자리에 서서 조작 · 둘레가 움직이지 않음(시점을 날리지 않음) · 글을 읽고 '다음' 누르기 없음 · 간단하고 다양한 손동작.
     아이는 교실 가운데 통로(0, 0, 1.6)에 서서 칠판 쪽을 본다. 말풍선 · 단추 대신, 다음에 만질 물체가 빛난다.
     손동작: 두드리기(손끝 · 컨트롤러 끝이 닿으면) · 집기(검지와 엄지 모으기 · 방아쇠) · 놓기. 멀리 있는 것은 손에서 나가는 빛줄기로 가리키고 집는다.
     흐름: 칠판 '우주 교실' → 변신 → 눈앞 태양계 두드리기 → 행성 줄(손 닿는 곳, 집어서 비교해 보기)과 칠판 너머 3.3m 태양
           → 작은 해 두드리기(거리로 펼치기: 1AU = 1m, 화성 궤도가 발 앞, 목성 궤도는 등 뒤, 토성부터 벽 밖) → 빛나는 지구 두드리기(1년, 바퀴 수가 이름 아래)
           → 달을 집어 빛 고리에 놓기(지구 지름 30개) → 칠판 '오늘 알아낸 것' → 왼쪽 문 두드리면 교실로.
     ?vrsim=1 은 데스크톱에서 같은 흐름을 아이 눈높이로 미리 보는 판(누르면 손 대신). */
  const USER = V3(0, 0, 1.6);
  const rig = new THREE.Group(); rig.position.copy(USER); scene.add(rig);
  const WEB_L = { rowY: ROW_Y, rowZ: ROW_Z, dcen: DCEN.clone(), es: EARTH_STAGE.clone(), mt: MOON_T.clone(), ms: MOON_START.clone(), orr: orrery.base.clone(), size: 1, tilt: 1.1 };
  const VR_L = { rowY: 1.0, rowZ: 0.88, dcen: V3(0, 0.95, -0.3), es: V3(-0.45, 1.3, 1.1), mt: V3(0.45, 1.3, 1.1), ms: V3(-0.3, 1.25, 1.2), orr: V3(0, 1.25, 0.7), size: 0.13, tilt: 0.6 };
  const ROW_R = 0.8, ROW_X0 = -0.3;
  function vrRow() {   /* 한 줄로 놓은 자리를 아이 둘레의 호로 굽힌다 — 바로 앞은 작은 행성들과 목성, 토성은 오른쪽 앞, 천왕성 · 해왕성은 오른쪽 옆 */
    rowHalf = shelfLayout(false, 0.035);
    planets.forEach(o => { const a = (o.shelf.x - ROW_X0) / ROW_R; o.shelf.set(USER.x + ROW_R * Math.sin(a), ROW_Y, USER.z - ROW_R * Math.cos(a)); });
  }
  function applyLayout(v) {
    ROW_Y = v.rowY; ROW_Z = v.rowZ; DCEN.copy(v.dcen); EARTH_STAGE.copy(v.es); MOON_T.copy(v.mt); MOON_START.copy(v.ms);
    orbitG.position.copy(DCEN); moonGhost.position.copy(MOON_T); moonLine.geometry.setFromPoints([EARTH_STAGE, MOON_T]); moonLine.computeLineDistances();
    orrery.base.copy(v.orr); orrery.size = v.size; orrery.inner.children[0].rotation.x = v.tilt; moonPos.copy(MOON_START);
    if (v === VR_L) vrRow(); else rowHalf = shelfLayout(camera.aspect < 0.8);
    planets.forEach(o => { if (!o.lock) o.sizePos.copy(o.shelf); });
  }
  // 다음에 만질 것: 칠판 칸 빛 · 작은 해(펼치기) · 문(교실로)
  const vrBoardGlow = glowSprite('#ffd98a', 0); vrBoardGlow.scale.set(1.7, 1.15, 1); vrBoardGlow.position.set(-1.795, 1.55, -6.3); scene.add(vrBoardGlow);
  const vrSeed = new THREE.Group(); vrSeed.visible = false; vrSeed.position.set(0, 1.3, 1.15); scene.add(vrSeed);
  (() => {
    vrSeed.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 20), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, TEX.sun), toneMapped: false })));
    const g = glowSprite('#ffb347', 0.7); g.scale.setScalar(0.3); vrSeed.add(g); vrSeed.userData.g = g;
  })();
  const vrDoor = new THREE.Group(); vrDoor.visible = false; vrDoor.position.set(-0.5, 1.38, 0.88); vrDoor.scale.setScalar(0.75);   /* 왼쪽 앞 35도, 0.9m — 행성 호보다 위. 수업을 다 마치면 나온다 */ scene.add(vrDoor);
  (() => {
    const m = new THREE.MeshBasicMaterial({ color: '#ffe3a6', toneMapped: false });
    const bar = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), m); b.position.set(x, y, 0); vrDoor.add(b); };
    bar(0.22, 0.018, 0, 0.165); bar(0.018, 0.33, -0.1, 0); bar(0.018, 0.33, 0.1, 0); bar(0.26, 0.018, 0, -0.165);
    vrDoor.add(new THREE.Mesh(new THREE.PlaneGeometry(0.182, 0.312), new THREE.MeshBasicMaterial({ color: '#f4d9a8', transparent: true, opacity: 0.45, toneMapped: false, side: THREE.DoubleSide })));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), m); knob.position.set(0.055, -0.01, 0.016); vrDoor.add(knob);
    const g = glowSprite('#ffd98a', 0.2); g.scale.setScalar(0.62); vrDoor.add(g); vrDoor.userData.g = g;
    vrDoor.lookAt(V3(USER.x, 1.35, USER.z));
    const lab = labelSprite(); vrDoor.userData.lab = lab;
    setSpriteText(lab, [{ t: '교실로', size: 40, color: '#ffffff', bold: true }], 'rgba(18,20,40,0.85)');
  })();
  let doorHot = false, earthHot = false, seedTapped = false;
  const vrTouched = new Set();

  // 손 · 컨트롤러
  const xrCtl = [], xrHand = [], xrSrc = [null, null], xrLine = [], xrTip = [], grabs = [null, null], contact = new Map();
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i); rig.add(c); xrCtl.push(c);
    c.addEventListener('connected', e => { xrSrc[i] = e.data; });
    c.addEventListener('disconnected', () => { endGrab(i); xrSrc[i] = null; });
    c.addEventListener('selectstart', () => { if (!xrOn) return; const r = ctlRay(i); if (r) vrRayTap(r, i); });
    c.addEventListener('selectend', () => endGrab(i));
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.65 }));
    ln.visible = false; c.add(ln); xrLine.push(ln);
    rig.add(renderer.xr.getControllerGrip(i));
    const h = renderer.xr.getHand(i); rig.add(h); xrHand.push(h);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })); tip.visible = false; scene.add(tip); xrTip.push(tip);
  }
  const ctlRay = i => { const c = xrCtl[i]; if (!c || !xrSrc[i]) return null; c.updateMatrixWorld(true); const r = new THREE.Ray(); r.origin.setFromMatrixPosition(c.matrixWorld); r.direction.set(0, 0, -1).transformDirection(c.matrixWorld); return r; };
  function handPoint(i, out) {
    const s = xrSrc[i]; if (!s) return null;
    if (s.hand) { const j = xrHand[i] && xrHand[i].joints && xrHand[i].joints['index-finger-tip']; return j && j.visible ? j.getWorldPosition(out) : null; }
    return xrCtl[i].getWorldPosition(out);
  }
  function haptic(i) { try { const gp = i >= 0 && xrSrc[i] && xrSrc[i].gamepad, a = gp && gp.hapticActuators && gp.hapticActuators[0]; if (a) a.pulse(0.35, 40); } catch (e) { } }

  // 만질 수 있는 것(r = 손끝이 닿는 거리, rr = 빛줄기가 맞는 거리)
  function vrTargets() {
    const out = [];
    if (state === 'space' && orrery.root.visible) out.push({ key: 'orrery', kind: 'orrery', pos: orrery.root.position, r: 0.3, rr: 0.55 });
    if (lessonOn && !morphing) {
      for (const o of planets) if (o.g.visible && o.pop > 0.5 && !o.fly) {
        const D = o.body.scale.x, w = o.b.id === 'saturn' && morph < 0.5 ? D * 1.135 : D / 2;
        out.push({ key: o.b.id, kind: 'body', o, pos: o.g.position, r: Math.max(w, 0.015) + 0.025, rr: Math.max(w * 1.4, 0.05), grab: mode === 'size' && morph < 0.01 && !o.lock });
      }
      if (sunO.g.visible && sunO.pop > 0.5 && !sunO.fly) { const w = sunO.body.scale.x / 2; out.push({ key: 'sun', kind: 'sun', pos: sunO.g.position, r: w + 0.02, rr: w * 1.1 }); }
      if (moonO.g.visible) out.push({ key: 'moon', kind: 'moon', pos: moonO.g.position, r: 0.045, rr: 0.07, grab: !moonPlaced });
    }
    if (vrSeed.visible) out.push({ key: 'seed', kind: 'seed', pos: vrSeed.position, r: 0.09, rr: 0.12 });
    if (vrDoor.visible && state !== 'warp') out.push({ key: 'door', kind: 'door', pos: vrDoor.position, r: 0.13, rr: 0.2 });
    return out;
  }
  const tA = V3();
  function raySphere(r, c, rad) { const oc = tA.subVectors(c, r.origin), t = oc.dot(r.direction); if (t < 0) return -1; return oc.lengthSq() - t * t <= rad * rad ? t : -1; }
  function rayTarget(r) { let best = null, bt = 1e9; for (const t of vrTargets()) { const d = raySphere(r, t.pos, t.rr); if (d >= 0 && d < bt) { bt = d; best = t; } } return best ? { t: best, d: bt } : null; }
  function boardHit(r) {
    ray.ray.copy(r); const h = ray.intersectObject(boardText, false)[0]; if (!h || !h.uv) return null;
    const px = h.uv.x * BW, py = (1 - h.uv.y) * BH; return { i: OPT.findIndex(q => px >= q.x - 20 && px <= q.x + q.w + 20 && py >= q.y - 40 && py <= q.y + q.h + 40), d: h.distance };
  }
  const hp = V3();
  function touchingTarget(i) { const p = handPoint(i, hp); if (!p) return null; let best = null, bd = 1e9; for (const t of vrTargets()) { const d = p.distanceTo(t.pos); if (d < t.r && d < bd) { bd = d; best = t; } } return best; }
  function vrRayTap(r, i) {
    ac();
    if (state === 'class') { const b = boardHit(r); if (b && b.i === 0) { haptic(i); run(vrEnter); } else if (b && b.i > 0) { haptic(i); sfx.tap(); } return; }
    if (state === 'warp') return;
    const near = i >= 0 ? touchingTarget(i) : null;
    const hit = near ? { t: near, d: r.origin.distanceTo(near.pos) } : rayTarget(r);
    if (!hit) return;
    if (i >= 0 && hit.t.grab) startGrab(i, hit.t, hit.d);
    vrTap(hit.t, i);
  }
  function vrTap(t, i) {
    haptic(i);
    if (t.kind === 'orrery') { if (state === 'space') { sfx.select(); hookTapped = true; } return; }
    if (t.kind === 'seed') { sfx.select(); seedTapped = true; return; }
    if (t.kind === 'door') { sfx.tap(); run(vrBack); return; }
    if (t.kind === 'sun') { touch(sunO); if (state === 'free') toggleMode(); return; }
    if (t.kind === 'moon') { touch(moonO); if (!renderer.xr.isPresenting && curMission === 4) placeMoon(); return; }
    const o = t.o; touch(o); vrTouched.add(o.b.id);
    if (curMission < 2 && (o.b.id === 'earth' || o.b.id === 'jupiter')) { done[o.b.id === 'earth' ? 0 : 1] = true; paintBoard('lesson'); }
    if (o.b.id === 'earth' && mode === 'dist' && morph > 0.99 && (curMission === 3 || state === 'free')) startYear();
  }
  function startGrab(i, t, d) { grabs[i] = { t, d: Math.max(0.05, d) }; if (t.kind === 'body') t.o.fly = t.pos.clone(); sfx.pop(); }
  function endGrab(i) {
    const g = grabs[i]; grabs[i] = null; if (!g) return;
    if (g.t.kind === 'body') { const o = g.t.o; if (!o.fly) return; const a = o.fly.clone(); tween(0.5, k => { if (o.fly) o.fly.lerpVectors(a, o.sizePos, ease(k)); }).then(() => { o.fly = null; }); }
    else if (g.t.kind === 'moon' && !moonPlaced && moonPos.distanceTo(MOON_T) < 0.1) placeMoon();
  }
  function grabTick() {
    for (let i = 0; i < 2; i++) {
      const g = grabs[i]; if (!g) continue; const r = ctlRay(i); if (!r) continue;
      const p = r.origin.addScaledVector(r.direction, g.d);
      if (g.t.kind === 'body' && g.t.o.fly) g.t.o.fly.copy(p); else if (g.t.kind === 'moon' && !moonPlaced) moonPos.copy(p);
    }
  }
  function touchTick() {   /* 손끝이 물체에 새로 닿을 때 한 번 두드린다 */
    const ts = vrTargets();
    for (let i = 0; i < 2; i++) {
      const p = handPoint(i, hp);
      for (const t of ts) { const key = i + ':' + t.key, inC = !!p && p.distanceTo(t.pos) < t.r, was = contact.get(key); if (inC && !was && !grabs[i] && !grabs[1 - i]) vrTap(t, i); contact.set(key, inC); }
    }
  }
  function drawRays() {
    for (let i = 0; i < 2; i++) {
      const ln = xrLine[i], tip = xrTip[i], r = xrSrc[i] ? ctlRay(i) : null;
      if (!r) { ln.visible = tip.visible = false; continue; }
      let len = 2.5; const h = state === 'class' ? boardHit(r) : null, t = state !== 'class' ? rayTarget(r) : null;
      if (h && h.i >= 0) len = h.d; else if (t) len = t.d;
      ln.visible = !grabs[i]; ln.scale.z = len; ln.material.color.set((h && h.i === 0) || t ? '#ffd98a' : '#bfe6ff');
      const p = handPoint(i, hp); tip.visible = !!p; if (p) tip.position.copy(p);
    }
  }
  function vrTick(dt) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 4);
    vrBoardGlow.material.opacity = state === 'class' ? 0.22 + 0.4 * pulse : 0;
    if (vrSeed.visible) { vrSeed.userData.g.material.opacity = 0.35 + 0.55 * pulse; vrSeed.rotation.y += dt; vrSeed.position.y = 1.3 + Math.sin(now * 2) * 0.015; }
    const lab = vrDoor.userData.lab; lab.visible = vrDoor.visible;
    if (vrDoor.visible) { vrDoor.userData.g.material.opacity = doorHot ? 0.3 + 0.5 * pulse : 0.16; placeLabel(lab, vrDoor.position, false, 0.16); }
    if (earthHot) { const e = byId('earth'); e.halo.material.opacity = 0.45 + 0.55 * pulse; e.halo.scale.setScalar(0.22 + 0.12 * pulse); }
    if (playFrom != null && mode === 'dist' && morph > 0.99 && !morphing) for (const id of ['mercury', 'venus', 'earth', 'mars']) {   /* 1년 동안 돈 바퀴 수를 이름 아래에 */
      const o = byId(id), t = ((simDays - playFrom) / o.b.days).toFixed(1) + '바퀴';
      if (o.lapTxt !== t) { o.lapTxt = t; setSpriteText(o.label, [{ t: o.b.name, size: 38, bold: true }, { t, size: 30, color: '#ffd27a', bold: true }]); }
    }
    if (renderer.xr.isPresenting) { grabTick(); touchTick(); drawRays(); }
  }
  function vrReset() {
    seedTapped = false; vrTouched.clear(); doorHot = false; earthHot = false; grabs.fill(null); contact.clear();
    vrSeed.visible = false; vrDoor.visible = false; planets.forEach(o => { o.lapTxt = null; });
  }

  // VR 흐름
  async function vrIntro(c) {
    state = 'class'; stage('vr-class'); paintBoard('select');
    if (AUTO) { await c.w(wait(1.0)); run(vrEnter); }
  }
  async function vrEnter(c) {
    state = 'warp'; backing = false; stage('vr-warp'); sfx.select(); if (hs) hs.once('wave');
    paintBoard('write', L.rooms[0]);
    await c.w(tween(1.0, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; })); clipPlane.constant = 9;
    sfx.sparkle();
    await c.w(tween(WD, k => setWarp(k))); setWarp(1);
    state = 'space'; stage('vr-space'); orreryHot = true;
    paintBoard('space'); await c.w(tween(0.9, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; })); clipPlane.constant = 9;
    if (AUTO) setTimeout(() => { hookTapped = true; }, 1400);
    await c.w(until(() => hookTapped)); orreryHot = false;
    state = 'lesson'; lessonOn = true; stage('vr-lesson');
    vrRow(); planets.forEach(o => { o.sizePos.copy(o.shelf); });
    const from = orrery.root.position.clone();
    for (const o of planets) {   /* 태양계에서 행성이 아이 둘레의 호로 날아 나온다 */
      o.g.visible = true; const a = from.clone(), b = o.sizePos.clone(), m = a.clone().lerp(b, 0.5).add(V3(0, 0.3, 0)); o.fly = a.clone();
      tween(1.1, k => { const e = ease(k), u = 1 - e; o.fly.set(u * u * a.x + 2 * u * e * m.x + e * e * b.x, u * u * a.y + 2 * u * e * m.y + e * e * b.y, u * u * a.z + 2 * u * e * m.z + e * e * b.z); o.pop = Math.min(1, k * 1.8); })
        .then(() => { if (o.fly) { o.fly = null; burst(o.sizePos, GLOW[o.b.id], 14, 0.2, 0.5, 0.012); sfx.pop(); } });
      await c.w(wait(AUTO ? 0.1 : 0.22));
    }
    await c.w(wait(1.2));
    tween(0.7, k => { orrery.scale = 1 - ease(k); });
    sunO.g.visible = true; sunO.fly = from.clone(); sfx.sparkle();   /* 태양은 칠판 너머로 날아가 3.3m로 커진다 */
    await c.w(tween(2.2, k => { const e = ease(k); sunO.fly.lerpVectors(from, SUN_BIG, e); sunO.pop = e; }));
    sunO.fly = null; orrery.gone = true; burst(SUN_BIG, '#ffd27a', 80, 2.2, 1.2, 0.12);
    paintBoard('lesson'); stage('vr-size');
    const t0 = now;   /* 크기: 만지고 집어서 비교해 본다. 둘 넘게 만지거나 25초가 지나면 작은 해가 나온다 */
    if (AUTO) setTimeout(() => { vrTouched.add('earth'); vrTouched.add('jupiter'); }, 1200);
    await c.w(until(() => vrTouched.size >= 2 || now - t0 > 25));
    await c.w(wait(AUTO ? 0.3 : 2.0));
    vrSeed.visible = true; seedTapped = false; burst(vrSeed.position, '#ffd27a', 24, 0.25, 0.6, 0.02); stage('vr-seed');
    if (AUTO) setTimeout(() => { seedTapped = true; }, 1200);
    await c.w(until(() => seedTapped)); vrSeed.visible = false; done[0] = done[1] = true;
    curMission = 2; paintBoard('lesson');
    await c.w(setMode('dist'));   /* 거리: 1AU = 1m. 사라진 벽 윤곽이 잠깐 비쳐 토성부터 벽 밖임을 보인다 */
    await c.w(tween(1.0, k => setGhost(k))); stage('vr-dist');
    await c.w(wait(AUTO ? 1.5 : 6)); tween(1.2, k => setGhost(1 - k));
    done[2] = true; curMission = 3; paintBoard('lesson'); earthHot = true; m4goal = 1; m4Reached = false; stage('vr-earth');
    if (AUTO) setTimeout(() => startYear(), 900);
    await c.w(until(() => m4Reached)); earthHot = false; stage('vr-year'); sfx.done(); done[3] = true; paintBoard('lesson');
    await c.w(wait(AUTO ? 1.0 : 3.0));
    curMission = 4; paintBoard('lesson');   /* 달: 집어서 빛 고리에 놓는다 */
    const e = byId('earth'); e.lock = true;
    await c.w(setMode('size'));
    const ef = e.sizePos.clone();
    await c.w(tween(1.3, k => e.sizePos.lerpVectors(ef, EARTH_STAGE, ease(k))));
    moonPos.copy(MOON_START); moonShown = true; moonPlaced = false; burst(MOON_START, '#ffffff', 24, 0.2, 0.7, 0.012); sfx.pop();
    sel = moonO; paintBoard('lesson'); stage('vr-moon');
    if (AUTO) setTimeout(() => placeMoon(), 900);
    await c.w(until(() => moonPlaced)); await c.w(wait(1.4)); done[4] = true; sfx.done();
    paintBoard('end');
    await c.w(tween(1.0, k => { clipPlane.constant = -2.55 + ease(k) * 5.2; })); clipPlane.constant = 9;
    await c.w(wait(AUTO ? 0.5 : 4.0));
    if (moonShown) { burst(moonPos.clone(), '#ffffff', 18, 0.2, 0.6, 0.01); moonShown = false; }
    const ef2 = e.sizePos.clone(); await c.w(tween(1.2, k => e.sizePos.lerpVectors(ef2, e.shelf, ease(k))));
    e.lock = false; state = 'free'; vrDoor.visible = true; doorHot = true; burst(vrDoor.position, '#ffd98a', 30, 0.3, 0.8, 0.02); stage('vr-end'); sfx.done(); if (hs) hs.once('wave'); if (rini) rini.once('wave');
  }
  async function vrBack(c) {
    state = 'warp'; backing = true; stage('vr-warp-back'); orreryHot = false; earthHot = false; doorHot = false; vrSeed.visible = false; vrDoor.visible = false; grabs.fill(null);
    const pops = planets.map(o => o.pop), sp = sunO.pop;
    tween(0.6, k => { planets.forEach((o, i) => { o.pop = pops[i] * (1 - k); }); sunO.pop = sp * (1 - k); moonShown = moonShown && k < 0.5; });
    setGhost(0); sfx.sparkle(); paintBoard('select');
    await c.w(tween(WD, k => setWarp(1 - k)));
    setWarp(0); resetLesson(); vrReset(); applyLayout(VR_L); state = 'class'; backing = false; stage('vr-class-back');
  }
  function startVRFlow() {
    xrOn = true; closeSay(-1); task(''); ctlShow(false, false); infoShow(null); $('#back').hidden = true; $('#toast').hidden = true; $('#vr').hidden = true;
    setWarp(0); resetLesson(); vrReset(); applyLayout(VR_L);
    if (renderer.xr.isPresenting) { rig.add(camera); camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); pmat.uniforms.uScale.value = 720; }
    else { camMode = 'look'; viewFn = null; flyId++; cam.pos.set(USER.x, 1.35, USER.z); cam.tgt.set(0, 1.0, -6.4); cam.yaw = cam.pitch = 0; cam.zoom = 1; }
    run(vrIntro);
  }
  function stopVRFlow() {
    xrOn = false; scene.add(camera); vrReset(); vrBoardGlow.material.opacity = 0; vrDoor.userData.lab.visible = false; xrTip.forEach(t => { t.visible = false; });
    setWarp(0); resetLesson(); applyLayout(WEB_L); camMode = 'look'; setView(VIEW.class, 0); resize(); vrBtnShow();
    run(classIntro);
  }
  function vrBtnShow() {
    const b = $('#vr'); b.hidden = true;
    if (!VR_OK || !navigator.xr || !navigator.xr.isSessionSupported) return;
    navigator.xr.isSessionSupported('immersive-vr').then(ok => { b.hidden = !ok || xrOn; }).catch(() => { });
  }
  async function enterVR() {
    ac();
    try {
      const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
      renderer.xr.setReferenceSpaceType('local-floor');
      await renderer.xr.setSession(s);
      s.addEventListener('end', stopVRFlow);
      startVRFlow();
    } catch (e) { console.error(e); toast('VR을 열지 못했어요', 2.4); }
  }
  $('#vr').addEventListener('click', enterVR);

  // ───────────── 매 화면 ─────────────
  let last = performance.now() / 1000;
  function frame() {
    const t = performance.now() / 1000, dt = Math.min(Q.has('shot') ? 0.25 : 0.05, t - last); last = t; now += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i]; if (!tw) continue;
      if (tw.ep !== epoch) { tweens.splice(i, 1); tw.res(); continue; }
      tw.t += dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.res(); }
    }
    for (let i = waiters.length - 1; i >= 0; i--) { const w = waiters[i]; if (w.ep !== epoch || w.fn()) { waiters.splice(i, 1); w.res(); } }
    mixers.forEach(m => m.update(dt));
    if (!renderer.xr.isPresenting) applyCam();
    camera.getWorldPosition(camW);
    updateExhibits(dt); updateLesson(dt); updateBursts(dt); drawClock();
    if (xrOn) vrTick(dt);
    renderer.render(scene, camera);
  }

  // ───────────── 시작 ─────────────
  window.SPACE = { state: () => ({ state, mode, morph, simDays, playing, curMission, done: done.slice(), sel: sel && sel.b.id, warpK }), setWarp, run, VIEW, setView, toClass: () => run(toClass), vrBack: () => run(vrBack), vrOn: () => xrOn, peek: (x, y, z) => { cam.tgt.set(x, y, z); } };
  (async () => {
    resize();
    const fontText = [L, PLANETS, SUN, MOON].map(x => JSON.stringify(x)).join('') + '0123456789,.~()·=AUkmcm';
    const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('700 100px Gaegu', fontText), document.fonts.load('400 100px Gaegu', fontText), document.fonts.load('700 40px "Noto Sans KR"', fontText), document.fonts.load('400 40px "Noto Sans KR"', fontText)]), new Promise(r => setTimeout(r, 6000))]).catch(() => { }) : Promise.resolve();
    const files = [(PHONE ? 'stage-classroom-m.glb' : 'stage-classroom.glb'), 'humanssam_toon-clean.glb', 'rini-clean.glb'];
    const bufs = await Promise.all(files.map((f, i) => fetchBuf(assetUrl(f), i)));
    const [room, hsG, rnG] = await Promise.all(bufs.map(parseGLB));
    scene.add(room.scene); setupRoom(room.scene); buildDust();
    hs = makeChar(hsG, 1.65, 4.2, -5.3, -0.84);
    rini = makeChar(rnG, 1.2, -2.6, -4.0, 0.71);
    window.SPACE.room = room.scene;
    await fonts;
    planets.forEach(o => drawLabel(o, false)); exhibits.forEach(e => setSpriteText(e.label, e.locked ? [{ t: L.objs[e.i], size: 38, color: '#ffffff', bold: true }, { t: L.soon, size: 28, color: '#c9c4d6' }] : [{ t: L.objs[e.i], size: 44, color: '#ffffff', bold: true }], e.locked ? 'rgba(18,20,40,0.66)' : 'rgba(18,20,40,0.85)'));
    setWarp(0); paintBoard('select'); setView(VIEW.class, 0);
    renderer.setAnimationLoop(frame);
    setTimeout(() => $('#load').classList.add('off'), 250);
    if (VRSIM) startVRFlow(); else { run(classIntro); vrBtnShow(); }
  })().catch(e => { console.error(e); window.__err = String(e && e.stack || e); $('#lmsg').textContent = '불러오지 못했어요 — 새로고침해 주세요'; });
})();
