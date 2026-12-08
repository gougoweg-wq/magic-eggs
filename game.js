/* Волшебные яйца: на острове яйца с бирками-числами. Реши пример на карточке и найди яйцо с ответом.
   Верно — яйцо трескается (два раза — вылупляется зверёк). Ошибка — карточка показывает решение, а нужное яйцо подсвечивается. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const lerp = (a, b, k) => a + (b - a) * k;
const GAME = 'magic-eggs';
const store = {
  get(k, d) { try { const v = localStorage.getItem(GAME + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(GAME + ':' + k, JSON.stringify(v)); } catch (e) {} },
};

// ---------- тексты ----------
const STR = {
  ru: {
    tag: 'Книжка-задачник', title: 'Волшебные<em>яйца</em>',
    story: 'На острове спрятались шесть яиц. Одно яйцо светится — оно ждёт ответа. Реши пример и найди бирку с ответом: она может висеть на яйце или на камне. Верный ответ — и светящееся яйцо треснет. Два ответа — и кто-то вылупится. Золотое яйцо откроется последним.',
    chapters: 'Выбери главу', diff: 'Какие яйца?', d: ['Маленькие', 'Средние', 'Большие'], play: 'Открыть книгу', loading: 'Загрузка…',
    soundOn: 'Звук: вкл', soundOff: 'Звук: выкл',
    topics: { col: 'Столбиком', add: 'Сложение', sub: 'Вычитание', mul: 'Умножение', div: 'Деление', mix: 'Всё вместе', frac: 'Дроби', pct: 'Проценты', eq: 'Уравнения' },
    nogl: 'На этом компьютере нет 3D-графики, поэтому остров будет нарисован попроще. Играть можно!',
    findEgg: 'Нажми на бирку с ответом', findX: 'Нажми на бирку, где написан x', golden: 'Золотое яйцо! Нажми на ответ',
    colOn: 'Столбиком', colOff: 'В строчку', say: 'Прочитать',
    why: 'Посмотри, как решить:', nowTap: 'Теперь нажми на подсвеченную бирку',
    streak: n => `серия ×${n}`, crack: 'Тук-тук! Ещё один ответ — и кто-то вылупится', super: 'Суперудар! Яйцо открывается сразу',
    hatched: n => `Вылупился ${n}!`, goldLocked: 'Золотое яйцо откроется последним', goldReady: 'Осталось золотое яйцо!',
    pause: 'Пауза', pauseSub: 'Зверята подождут. Время не идёт.', resume: 'Продолжить', menu: 'В меню',
    win: 'Все малыши вылупились!', winText: 'Цыплёнок, котёнок, щенок, поросёнок, жеребёнок и единорог теперь живут на твоём острове. Нажимай на них — они прыгают.',
    solved: 'Примеров', first: 'С первой попытки', bestStreak: 'Лучшая серия', time: 'Время',
    newBest: 'Новый рекорд главы!', bestWas: s => `Рекорд главы: ${s}`, next: 'Яйца побольше', again: 'Ещё раз', nextCh: 'Следующая глава',
    names: { chick: 'цыплёнок', cat: 'котёнок', puppy: 'щенок', pig: 'поросёнок', pony: 'жеребёнок', unicorn: 'единорог' },
    sayOps: { '+': 'плюс', '−': 'минус', '×': 'умножить на', '÷': 'разделить на' }, sayLang: 'ru-RU',
  },
  en: {
    tag: 'A puzzle picture book', title: 'Magic<em>Eggs</em>',
    story: 'Six eggs are hiding on the island. One egg is glowing: it is waiting for an answer. Solve the problem and find the tag with the answer. It could be on an egg or on a stone. Get it right and the glowing egg cracks. Two right answers and something hatches! The golden egg opens last.',
    chapters: 'Pick a chapter', diff: 'Which eggs?', d: ['Small', 'Medium', 'Big'], play: 'Open the book', loading: 'Loading…',
    soundOn: 'Sound: on', soundOff: 'Sound: off',
    topics: { col: 'Columns', add: 'Addition', sub: 'Subtraction', mul: 'Multiplying', div: 'Dividing', mix: 'All mixed', frac: 'Fractions', pct: 'Percents', eq: 'Equations' },
    nogl: 'This computer has no 3D graphics, so the island will be drawn more simply. You can still play!',
    findEgg: 'Tap the tag with the answer', findX: 'Tap the tag that shows x', golden: 'The golden egg! Tap the answer',
    colOn: 'In columns', colOff: 'In a row', say: 'Read aloud',
    why: 'Here is how to solve it:', nowTap: 'Now tap the glowing tag',
    streak: n => `streak ×${n}`, crack: 'Knock knock! One more answer and something hatches', super: 'Super hit! The egg opens at once',
    hatched: n => `A ${n} hatched!`, goldLocked: 'The golden egg opens last', goldReady: 'Only the golden egg is left!',
    pause: 'Paused', pauseSub: 'The animals will wait. No clock is running.', resume: 'Resume', menu: 'Menu',
    win: 'Everybody hatched!', winText: 'A chick, a kitten, a puppy, a piglet, a foal and a unicorn now live on your island. Tap them and they jump.',
    solved: 'Problems', first: 'First try', bestStreak: 'Best streak', time: 'Time',
    newBest: 'New chapter record!', bestWas: s => `Chapter record: ${s}`, next: 'Bigger eggs', again: 'Play again', nextCh: 'Next chapter',
    names: { chick: 'chick', cat: 'kitten', puppy: 'puppy', pig: 'piglet', pony: 'foal', unicorn: 'unicorn' },
    sayOps: { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' }, sayLang: 'en-US',
  },
};
const TOPICS = ['col', 'add', 'sub', 'mul', 'div', 'mix', 'frac', 'pct', 'eq'];
const qs = new URLSearchParams(location.search);
let lang = ['ru', 'en'].includes(qs.get('lang')) ? qs.get('lang') : store.get('lang', 'ru');
let topic = store.get('topic', 'col'); if (!TOPICS.includes(topic)) topic = 'col';
let diff = store.get('diff', 0); if (![0, 1, 2].includes(diff)) diff = 0;
const S = () => STR[lang];

// ---------- WebGL ----------
const cv = $('scene');
let renderer = null;
try {
  const test = document.createElement('canvas');
  if (window.WebGLRenderingContext && (test.getContext('webgl') || test.getContext('experimental-webgl'))) {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  }
} catch (e) { renderer = null; }
const GL = !!renderer;

// ---------- звук (по умолчанию выключен) ----------
let AC = null, muted = !store.get('sound', false);
const ac = () => { try { return AC || (AC = new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { return null; } };
function tone(f, dur, type = 'sine', vol = .12, slide = 0, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
function crackSnd() { if (muted) return; const a = ac(); if (!a) return; const len = a.sampleRate * .12 | 0; const b = a.createBuffer(1, len, a.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const s = a.createBufferSource(); s.buffer = b; const g = a.createGain(); g.gain.value = .5; s.connect(g).connect(a.destination); s.start(); }
function neigh() { for (let i = 0; i < 6; i++) tone(620 - i * 40 + (i % 2 ? 60 : 0), .09, 'sawtooth', .04, 0, i * .07); }
const sfx = {
  pop: () => tone(520, .15, 'triangle', .12, 500), ok: () => { tone(660, .12, 'triangle'); tone(880, .18, 'triangle', .12, 0, .1); }, no: () => tone(300, .25, 'sine', .1, -80),
  hatch: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .12, 0, i * .11)), win: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .28, 'triangle', .12, 0, i * .15)),
  squeak: k => { if (k === 'mare' || k === 'pony' || k === 'unicorn') return neigh(); tone(k === 'pig' ? 260 : k === 'puppy' ? 420 : 900, .18, 'square', .05, k === 'cat' ? -300 : 200); },
};
function setMute(v) {
  muted = v; store.set('sound', !v); if (AC) { try { muted ? AC.suspend() : AC.resume(); } catch (e) {} }
  if (muted && window.speechSynthesis) speechSynthesis.cancel(); drawSoundUI();
}
function drawSoundUI() {
  $('bSound').querySelector('.w').style.display = muted ? 'none' : ''; $('bSound').querySelector('.x').style.display = muted ? '' : 'none';
  $('bSound').setAttribute('aria-pressed', String(!muted));
  $('mSound').textContent = muted ? S().soundOff : S().soundOn; $('mSound').setAttribute('aria-pressed', String(!muted));
}

// ---------- 3D-мир ----------
const W = {}; // всё 3D здесь; в 2D-режиме пусто
const EGGS = [
  { pos: [1, 4], base: '#fff4c9', spot: '#ffb3d1', animal: 'chick' },
  { pos: [5, -6], base: '#d9f2ff', spot: '#7cc8ff', animal: 'cat' },
  { pos: [-5, 1], base: '#e6ffd9', spot: '#8fdc6c', animal: 'puppy' },
  { pos: [3, 6], base: '#ffe1ec', spot: '#ff8fb6', animal: 'pig' },
  { pos: [4, -1], base: '#f5e6d6', spot: '#c98b55', animal: 'pony' },
  { pos: [0, 0], base: '#ffd84d', spot: '#fff3a8', animal: 'unicorn', gold: true },
];
const STONES = [[-2, 3], [6, 1], [2, 2], [-4, -1], [2, -2], [-1, 6]];
let quality = 1; // 1 — полное, 0 — упрощённое (после медленных кадров)

if (GL) buildWorld();
function buildWorld() {
  const H = {}, hk = (x, z) => x + ',' + z;
  function tex(draw, s = 16) { const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); draw(g, s); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; }
  const noise = (g, pal) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = pal[(Math.random() * pal.length) | 0]; g.fillRect(x, y, 1, 1); } };
  const T = {
    grass: tex(g => noise(g, ['#6fcf4a', '#7ddb55', '#62bf40', '#86e05e'])),
    dirt: tex(g => noise(g, ['#9a6b45', '#8c5f3c', '#a6774f'])),
    side: tex(g => { noise(g, ['#9a6b45', '#8c5f3c', '#a6774f']); for (let x = 0; x < 16; x++) { const h = 3 + (Math.random() * 2 | 0); for (let y = 0; y < h; y++) { g.fillStyle = pick(['#6fcf4a', '#7ddb55', '#62bf40']); g.fillRect(x, y, 1, 1); } } }),
    sand: tex(g => noise(g, ['#f4e3a1', '#efd98c', '#f8eab5'])),
    log: tex(g => { for (let x = 0; x < 16; x++) { const c = pick(['#7a5534', '#6b4a2c', '#86603b']); for (let y = 0; y < 16; y++) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } }),
    leaves: tex(g => noise(g, ['#3fae4a', '#4cc157', '#359a3f', '#5bd065'])),
    pink: tex(g => noise(g, ['#ffb3d1', '#ffa3c6', '#ffc4dc', '#ff9bc0'])),
    planks: tex(g => { noise(g, ['#f1c27d', '#e8b46c', '#f6cf8f']); g.fillStyle = '#c48d4a'; for (const y of [3, 7, 11, 15]) g.fillRect(0, y, 16, 1); }),
    roof: tex(g => { noise(g, ['#ff6b6b', '#f25858', '#ff8080']); g.fillStyle = '#c94040'; for (const y of [4, 9, 14]) g.fillRect(0, y, 16, 1); }),
    hay: tex(g => { noise(g, ['#f2d15c', '#e6c24a', '#f8de78']); g.fillStyle = '#c9a032'; for (const y of [5, 10]) g.fillRect(0, y, 16, 1); }),
    stone: tex(g => noise(g, ['#9c9a92', '#8a877f', '#aaa79d', '#7d7a73'])),
  };
  const L = t => new THREE.MeshLambertMaterial({ map: t });
  const MAT = { grass: [L(T.side), L(T.side), L(T.grass), L(T.dirt), L(T.side), L(T.side)], dirt: L(T.dirt), sand: L(T.sand), log: L(T.log), leaves: L(T.leaves), pink: L(T.pink), planks: L(T.planks), roof: L(T.roof), hay: L(T.hay) };

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcdeeff, 50, 110);
  const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, .1, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa77, .75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, .7); sun.position.set(12, 22, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0005;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); scene.add(sun);
  const moon = new THREE.DirectionalLight(0x8fa0ff, 0); moon.position.set(-10, 18, -6); scene.add(moon);
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); });

  const DAY = { top: new THREE.Color(0x58b4e8), bot: new THREE.Color(0xe4f4f2) }, NIGHT = { top: new THREE.Color(0x0a0f33), bot: new THREE.Color(0x3d3a6e) };
  const skyU = { top: { value: DAY.top.clone() }, bot: { value: DAY.bot.clone() } };
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float h=normalize(vP).y;gl_FragColor=vec4(mix(bot,top,pow(clamp(h,0.,1.),.55)),1.);}' })));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: 0xfff6c2, fog: false, transparent: true })); sunDisc.position.set(70, 80, -110); sunDisc.lookAt(0, 0, 0); scene.add(sunDisc);
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: 0xf3f0ff, fog: false, transparent: true, opacity: 0 })); moonDisc.position.set(-60, 70, -110); moonDisc.lookAt(0, 0, 0); scene.add(moonDisc);
  const starGeo = new THREE.BufferGeometry(); { const p = []; for (let i = 0; i < 500; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .45; p.push(170 * Math.sin(ph) * Math.cos(th), 170 * Math.cos(ph), 170 * Math.sin(ph) * Math.sin(th)); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);

  const waterGeo = new THREE.PlaneGeometry(160, 160, 40, 40); waterGeo.rotateX(-Math.PI / 2);
  const wBase = waterGeo.attributes.position.array.slice();
  const water = new THREE.Mesh(waterGeo, new THREE.MeshPhongMaterial({ color: 0x3aa6c9, specular: 0xffffff, shininess: 90, flatShading: true, transparent: true, opacity: .88 })); water.position.y = .55; water.receiveShadow = true; scene.add(water);
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: 0xe8d690 })); seabed.rotation.x = -Math.PI / 2; seabed.position.y = -1; scene.add(seabed);
  const foam = new THREE.Mesh(new THREE.RingGeometry(9.3, 10.4, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); foam.rotation.x = -Math.PI / 2; foam.position.y = .62; scene.add(foam);

  const R = 9.5, HILL = [-5, 2];
  const blocks = { grass: [], dirt: [], sand: [], log: [], leaves: [], pink: [], planks: [], roof: [], hay: [] };
  for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) {
    const d = Math.hypot(x, z); if (d > R) continue;
    let top = 1; const dh = Math.hypot(x - HILL[0], z - HILL[1]); if (dh < 2.6) top = 2; if (dh < 1.2) top = 3;
    const beach = d > 8.2; H[hk(x, z)] = top;
    for (let y = -1; y < top; y++) blocks[beach ? 'sand' : (y === top - 1 ? 'grass' : 'dirt')].push([x, y, z]);
  }
  const occupied = new Set(), paddock = new Set(), blocked = new Set();
  const PAD = { x0: 3, x1: 7, z0: -4, z1: 0 };
  for (let x = PAD.x0; x <= PAD.x1; x++) for (let z = PAD.z0; z <= PAD.z1; z++) { if (x === PAD.x0 || x === PAD.x1 || z === PAD.z0 || z === PAD.z1) occupied.add(hk(x, z)); else paddock.add(hk(x, z)); }
  function tree(x, z, blossom) {
    const t = H[hk(x, z)]; for (let y = t; y < t + 3; y++) blocks.log.push([x, y, z]);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = t + 2; y < t + 4; y++) if (dx || dz || y > t + 2) blocks[blossom ? 'pink' : 'leaves'].push([x + dx, y, z + dz]);
    blocks[blossom ? 'pink' : 'leaves'].push([x, t + 4, z]); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) occupied.add(hk(x + dx, z + dz));
  }
  tree(-6, -3, true); tree(6, 4, false); tree(-3, 6, true); tree(3, -7, false); tree(-7, 4, false);
  (function () { const x0 = -2, z0 = -6, t = 1; for (let x = x0 - 1; x <= x0 + 3; x++) for (let z = z0 - 1; z <= z0 + 3; z++) occupied.add(hk(x, z));
    for (let x = x0; x < x0 + 3; x++) for (let z = z0; z < z0 + 3; z++) for (let y = t; y < t + 2; y++) if (x === x0 || x === x0 + 2 || z === z0 || z === z0 + 2) { if (!(x === x0 + 1 && z === z0 + 2 && y === t)) blocks.planks.push([x, y, z]); }
    for (let x = x0 - 1; x <= x0 + 3; x++) for (let z = z0 - 1; z <= z0 + 3; z++) blocks.roof.push([x, t + 2, z]); for (let x = x0; x <= x0 + 2; x++) for (let z = z0; z <= z0 + 2; z++) blocks.roof.push([x, t + 3, z]); blocks.roof.push([x0 + 1, t + 4, z0 + 1]); })();
  blocks.hay.push([6, 1, -3]);
  const box = new THREE.BoxGeometry(1, 1, 1); const m4 = new THREE.Matrix4();
  const shadowCasters = [];
  for (const k in blocks) { const B = blocks[k]; if (!B.length) continue; const im = new THREE.InstancedMesh(box, MAT[k], B.length); B.forEach((p, i) => { m4.makeTranslation(p[0] + .5, p[1] + .5, p[2] + .5); im.setMatrixAt(i, m4); }); im.receiveShadow = true; im.castShadow = !['grass', 'sand', 'dirt'].includes(k); scene.add(im); }
  (function () { const wood = new THREE.MeshLambertMaterial({ color: 0xf3e6cf }); const add = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); };
    for (let x = PAD.x0; x <= PAD.x1; x++) for (let z = PAD.z0; z <= PAD.z1; z++) if (occupied.has(hk(x, z)) && (x === PAD.x0 || x === PAD.x1 || z === PAD.z0 || z === PAD.z1)) add(.18, .95, .18, x + .5, 1.47, z + .5);
    const len = PAD.x1 - PAD.x0; for (const y of [1.45, 1.8]) { add(len, .1, .08, (PAD.x0 + PAD.x1) / 2 + .5, y, PAD.z0 + .5); add(len, .1, .08, (PAD.x0 + PAD.x1) / 2 + .5, y, PAD.z1 + .5);
      add(.08, .1, PAD.z1 - PAD.z0, PAD.x0 + .5, y, (PAD.z0 + PAD.z1) / 2 + .5); add(.08, .1, PAD.z1 - PAD.z0, PAD.x1 + .5, y, (PAD.z0 + PAD.z1) / 2 + .5); } })();
  occupied.add(hk(6, -3));
  // камни-обманки: на них тоже бывают бирки
  const stoneMat = L(T.stone); const stones = STONES.map((p, i) => { const g = new THREE.Group(); const y = H[hk(p[0], p[1])] || 1;
    [[0, 0, 0, .9, .55, .8], [.25, .35, .1, .5, .35, .5], [-.3, .05, .25, .45, .35, .45]].forEach(([x, yy, z, w, h, d]) => { const m = new THREE.Mesh(box, stoneMat); m.scale.set(w, h, d); m.position.set(x, yy + h / 2, z); m.castShadow = true; m.userData.stone = i; g.add(m); });
    g.position.set(p[0] + .5, y, p[1] + .5); g.rotation.y = i * 1.3; scene.add(g); occupied.add(hk(p[0], p[1])); return g; });
  // цветы
  const flowerCols = [0xff5e8a, 0xffd23f, 0xffffff, 0xff8c42, 0xe85d5d]; const flowers = [];
  const stemGeo = new THREE.BoxGeometry(.06, .3, .06), headGeo = new THREE.BoxGeometry(.18, .18, .18), stemMat = new THREE.MeshLambertMaterial({ color: 0x2f9a3a });
  const flowerMats = flowerCols.map(c => new THREE.MeshLambertMaterial({ color: c }));
  for (let i = 0; i < 70; i++) { const x = rnd(-8, 8), z = rnd(-8, 8); if (Math.hypot(x, z) > 7.8 || occupied.has(hk(x, z)) || paddock.has(hk(x, z))) continue; const t = H[hk(x, z)]; if (t == null) continue;
    const f = new THREE.Group(); const stem = new THREE.Mesh(stemGeo, stemMat); stem.position.y = .15; f.add(stem); const head = new THREE.Mesh(headGeo, pick(flowerMats)); head.position.y = .33; f.add(head);
    f.position.set(x + .2 + Math.random() * .6, t, z + .2 + Math.random() * .6); f.userData.ph = Math.random() * 6; scene.add(f); flowers.push(f); }
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .95 });
  const clouds = new THREE.Group(); for (let i = 0; i < 10; i++) { const c = new THREE.Group(); for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(rnd(3, 6), 1.2, rnd(2, 4)), cloudMat); b.position.set(j * 2 - 2, Math.random() * .5, Math.random() * 1.5); c.add(b); } c.position.set(rnd(-40, 40), rnd(14, 20), rnd(-40, 40)); clouds.add(c); } scene.add(clouds);
  const groundY = (x, z) => { const t = H[hk(Math.floor(x), Math.floor(z))]; return t == null ? 1 : t; };
  const cellFree = (x, z, zone) => { const k = hk(Math.floor(x), Math.floor(z)); if (occupied.has(k) || blocked.has(k)) return false; if (zone === 'paddock') return paddock.has(k); return !paddock.has(k) && H[k] === 1 && Math.hypot(x, z) < 7.6; };
  const butterflies = [];
  (function () { const geo = new THREE.PlaneGeometry(.3, .24); geo.translate(.15, 0, 0); geo.rotateX(-Math.PI / 2);
    [0xff8fd0, 0xffd23f, 0x8fd0ff, 0xff6b6b, 0xffffff, 0xff9b4d].forEach(c => { const m = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }); const g = new THREE.Group();
      const r = new THREE.Mesh(geo, m), l = new THREE.Mesh(geo, m); l.scale.x = -1; g.add(r, l); g.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .22), new THREE.MeshLambertMaterial({ color: 0x3b2a1e })));
      scene.add(g); butterflies.push({ g, r, l, cx: rnd(-5, 5), cz: rnd(-5, 5), rad: 2 + Math.random() * 3, sp: .25 + Math.random() * .25, ph: Math.random() * 6, y: 2 + Math.random() * 1.5 }); }); })();
  const ffGeo = new THREE.BufferGeometry(); const ffBase = new Float32Array(180); { for (let i = 0; i < 60; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 8; ffBase[i * 3] = Math.cos(a) * r; ffBase[i * 3 + 1] = 1.4 + Math.random() * 3; ffBase[i * 3 + 2] = Math.sin(a) * r; } ffGeo.setAttribute('position', new THREE.Float32BufferAttribute(ffBase.slice(), 3)); }
  const fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xfff27a, size: .22, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(fireflies);

  // яйца
  function eggTex(base, spot, cracks) { return tex((g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); g.fillStyle = spot; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(rnd(0, s), rnd(0, s), rnd(3, 7), 0, 7); g.fill(); }
    if (cracks) { g.strokeStyle = '#3b2a1e'; g.lineWidth = 3; for (let c = 0; c < cracks; c++) { g.beginPath(); let x = rnd(10, s - 10), y = 4 + c * 14; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-10, 10); y += rnd(5, 10); g.lineTo(x, y); } g.stroke(); } } }, 64); }
  const eggGeo = new THREE.SphereGeometry(.55, 28, 20), ringGeo = new THREE.RingGeometry(.7, 1.05, 32);
  W.eggMeshes = EGGS.map((d, i) => {
    const mats = [0, 1].map(c => new THREE.MeshLambertMaterial({ map: eggTex(d.base, d.spot, c * 2), emissive: d.gold ? 0x664400 : 0x000000 }));
    const m = new THREE.Mesh(eggGeo, mats[0]); m.castShadow = true; m.userData.egg = i;
    const k = d.gold ? 1.35 : 1, y = groundY(d.pos[0], d.pos[1]);
    m.scale.set(k, 1.3 * k, k); m.position.set(d.pos[0] + .5, y + .72 * k, d.pos[1] + .5); scene.add(m);
    const glow = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: d.gold ? 0xffd700 : 0xffffff, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(m.position.x, y + .03, m.position.z); scene.add(glow);
    return { m, glow, mats, baseY: m.position.y, k };
  });
  // зверята
  function vox(g, w, h, d, color, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
  function eyes(g, y, z, sep, col = 0x222222) { vox(g, .08, .08, .04, col, -sep, y, z); vox(g, .08, .08, .04, col, sep, y, z); }
  function horse(g, c) {
    vox(g, .55, .55, 1.1, c.body, 0, .95, 0); for (const [x, z] of [[-.17, -.38], [.17, -.38], [-.17, .38], [.17, .38]]) { vox(g, .16, .66, .16, c.body, x, .33, z); vox(g, .17, .1, .17, c.hoof, x, .04, z); }
    const h = new THREE.Group(); h.position.set(0, 1.2, .45); g.add(h);
    vox(h, .3, .55, .3, c.body, 0, .15, .05).rotation.x = .45; vox(h, .34, .34, .55, c.body, 0, .45, .27); vox(h, .36, .14, .1, c.muzzle, 0, .33, .53);
    vox(h, .08, .08, .04, 0x222222, -.18, .52, .35); vox(h, .08, .08, .04, 0x222222, .18, .52, .35); vox(h, .08, .14, .08, c.body, -.11, .68, .12); vox(h, .08, .14, .08, c.body, .11, .68, .12);
    c.mane.forEach((col, i) => vox(h, .1, .16, .12, col, 0, .65 - i * .09, .15 - i * .1)); c.mane.forEach((col, i) => vox(g, .12, .12, .12, col, 0, 1.0 - i * .1, -.6 - i * .04));
    if (c.horn) { const horn = new THREE.Mesh(new THREE.ConeGeometry(.08, .42, 10), new THREE.MeshLambertMaterial({ color: 0xffd700, emissive: 0x664400 })); horn.position.set(0, .83, .37); horn.rotation.x = .35; h.add(horn); }
    return h;
  }
  const RAINBOW = [0xff5e5e, 0xffa63f, 0xffe14d, 0x59cf7c, 0x5ab8ff, 0x8c7bff];
  const BUILD = {
    chick(g) { vox(g, .5, .45, .55, 0xffe14d, 0, .38, 0); vox(g, .38, .36, .36, 0xffe14d, 0, .78, .18); vox(g, .14, .08, .14, 0xff8c1a, 0, .74, .42); eyes(g, .84, .37, .1); vox(g, .06, .18, .06, 0xff8c1a, -.12, .08, 0); vox(g, .06, .18, .06, 0xff8c1a, .12, .08, 0); vox(g, .08, .22, .35, 0xf5cf2a, -.29, .42, 0); vox(g, .08, .22, .35, 0xf5cf2a, .29, .42, 0); },
    cat(g) { vox(g, .45, .4, .8, 0xffa64d, 0, .42, 0); vox(g, .46, .42, .42, 0xffa64d, 0, .78, .45); vox(g, .12, .16, .08, 0xffa64d, -.14, 1.04, .42); vox(g, .12, .16, .08, 0xffa64d, .14, 1.04, .42); vox(g, .06, .06, .06, 0xff7aa8, -.14, 1.02, .47); vox(g, .06, .06, .06, 0xff7aa8, .14, 1.02, .47); eyes(g, .82, .67, .11, 0x2fa64f); vox(g, .07, .05, .04, 0xff7aa8, 0, .72, .67);
      for (const [x, z] of [[-.14, -.28], [.14, -.28], [-.14, .28], [.14, .28]]) vox(g, .12, .24, .12, 0xffa64d, x, .12, z); vox(g, .09, .09, .45, 0xe8892f, 0, .62, -.55).rotation.x = -.7; vox(g, .46, .06, .2, 0xe8892f, 0, .63, -.1); vox(g, .46, .06, .2, 0xe8892f, 0, .63, .2); },
    puppy(g) { vox(g, .48, .42, .8, 0xc98b55, 0, .42, 0); vox(g, .46, .44, .44, 0xc98b55, 0, .8, .44); vox(g, .24, .2, .2, 0xe9c39b, 0, .72, .7); vox(g, .1, .08, .06, 0x222222, 0, .79, .81); vox(g, .1, .3, .16, 0x8a5a32, -.27, .78, .42); vox(g, .1, .3, .16, 0x8a5a32, .27, .78, .42); eyes(g, .88, .67, .11);
      for (const [x, z] of [[-.14, -.28], [.14, -.28], [-.14, .28], [.14, .28]]) vox(g, .13, .24, .13, 0xc98b55, x, .12, z); vox(g, .08, .08, .3, 0xc98b55, 0, .66, -.5).rotation.x = -.9; },
    pig(g) { vox(g, .62, .5, .85, 0xffa3c6, 0, .45, 0); vox(g, .48, .44, .36, 0xffa3c6, 0, .68, .52); vox(g, .24, .16, .08, 0xff7aa8, 0, .62, .73); vox(g, .05, .06, .02, 0x9b3f62, -.05, .62, .78); vox(g, .05, .06, .02, 0x9b3f62, .05, .62, .78); vox(g, .12, .12, .06, 0xff8fb6, -.16, .94, .5); vox(g, .12, .12, .06, 0xff8fb6, .16, .94, .5); eyes(g, .78, .71, .12);
      for (const [x, z] of [[-.18, -.28], [.18, -.28], [-.18, .28], [.18, .28]]) vox(g, .15, .2, .15, 0xff8fb6, x, .1, z); vox(g, .06, .06, .12, 0xff7aa8, 0, .6, -.47); },
    pony(g) { return horse(g, { body: 0xf5e6d6, hoof: 0x8a5a32, muzzle: 0xffd9c4, mane: [0xc98b55, 0xb27645, 0xc98b55, 0xb27645, 0xc98b55, 0xb27645] }); },
    mare(g) { return horse(g, { body: 0xb27645, hoof: 0x3b2a20, muzzle: 0xe9c39b, mane: [0x3b2a20, 0x4a3428, 0x3b2a20, 0x4a3428, 0x3b2a20, 0x4a3428] }); },
    unicorn(g) { return horse(g, { body: 0xffffff, hoof: 0xd8b4ff, muzzle: 0xffc4dc, mane: RAINBOW, horn: true }); },
  };
  const SIZE = { chick: 1, cat: 1, puppy: 1, pig: 1, pony: .62, mare: 1, unicorn: 1.25 };
  let animals = [];
  function addAnimal(kind, x, z, zone) { const g = new THREE.Group(); const head = BUILD[kind](g) || null; g.position.set(x, groundY(x, z), z); g.rotation.y = Math.random() * 6; scene.add(g);
    const a = { g, head, kind, zone, born: 1, target: new THREE.Vector3(), hasTarget: false, wait: 1 + Math.random() * 2, speed: kind === 'unicorn' ? 1.4 : kind === 'mare' ? 1.0 : 1.1, hop: 0, jump: 0, gallop: 0, graze: 0, size: SIZE[kind] };
    g.scale.setScalar(a.size); g.traverse(o => o.userData.animal = a); animals.push(a); return a; }
  function newTarget(a) { const near = a.follow && a.follow.g.position;
    for (let k = 0; k < 60; k++) { let x, z; if (near) { x = near.x + (Math.random() - .5) * 2.2; z = near.z + (Math.random() - .5) * 2.2; }
      else if (a.zone === 'paddock') { x = PAD.x0 + 1.15 + Math.random() * (PAD.x1 - PAD.x0 - 2.3); z = PAD.z0 + 1.15 + Math.random() * (PAD.z1 - PAD.z0 - 2.3); }
      else { x = Math.random() * 15 - 7.5; z = Math.random() * 15 - 7.5; }
      if (!cellFree(x, z, a.zone)) continue;
      const p = a.g.position; let ok = true; for (let s = 1; s <= 12; s++) { const k2 = s / 12; if (!cellFree(lerp(p.x, x, k2), lerp(p.z, z, k2), a.zone)) { ok = false; break; } }
      if (ok) { a.target.set(x, 1, z); return true; } }
    return false; }
  // частицы: общий пул мешей, без создания объектов в каждом кадре
  const pGeo = new THREE.BoxGeometry(1, 1, 1); const pool = []; const live = [];
  for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); pool.push({ m, v: new THREE.Vector3(), life: 0, max: 1 }); }
  function burst(p, colors, n = 30, spd = 5, size = .14, life = 1.3, up = 1) { for (let i = 0; i < n; i++) { const q = pool.pop(); if (!q) return; q.m.material.color.setHex(pick(colors)); q.m.scale.setScalar(size); q.m.position.copy(p); q.m.visible = true;
    q.v.set((Math.random() - .5) * spd, (Math.random() * spd * .9 + 1.5) * up, (Math.random() - .5) * spd); q.life = q.max = life; live.push(q); } }
  function updParts(dt) { for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.life -= dt; if (q.life <= 0) { q.m.visible = false; live.splice(i, 1); pool.push(q); continue; }
    q.v.y -= 7 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += dt * 5; q.m.rotation.y += dt * 4; q.m.material.opacity = Math.min(1, q.life / q.max * 2); } }
  const CONF = [0xff5e8a, 0xffd23f, 0x5ab8ff, 0x59cf7c, 0xff8c42, 0xffffff];
  let rainbow = null;
  function makeRainbow() { const g = new THREE.Group(); RAINBOW.forEach((c, i) => g.add(new THREE.Mesh(new THREE.TorusGeometry(11 - i * .55, .28, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false })))); g.position.set(0, .5, 0); scene.add(g); return g; }

  // камера: орбита + тряска
  const cam = { ang: 1.75, elev: .62, dist: 21 }, tgt = { ang: 1.75, elev: .62, dist: 21 };
  let shake = 0, hitStop = 0, night = 0, nightTarget = 0, fireworks = 0, fwT = 0, simT = 0, last = performance.now();
  const tmp = new THREE.Vector3(), proj = new THREE.Vector3();
  // FPS-сторож: если дольше 3 с ниже 40 кадров — упрощаем картинку
  let slowT = 0;
  function lowQuality() { if (quality === 0) return; quality = 0; renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight, false); renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.needsUpdate = true); } }); }

  function frame(now) {
    requestAnimationFrame(frame);
    const rdt = Math.min(.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    if (rdt > 1 / 40 && state.mode === 'play') { slowT += rdt; if (slowT > 3) lowQuality(); } else slowT = Math.max(0, slowT - rdt * .5);
    if (state.paused) { positionTags(); renderer.render(scene, camera); return; }
    if (hitStop > 0) { hitStop -= rdt; positionTags(); renderer.render(scene, camera); return; }
    const dt = rdt; simT += dt; const t = simT;
    if (state.mode === 'menu') tgt.ang += dt * .12;
    const k = Math.min(1, dt * 7); cam.ang = lerp(cam.ang, tgt.ang, k); cam.elev = lerp(cam.elev, tgt.elev, k); cam.dist = lerp(cam.dist, tgt.dist, k);
    // в меню остров смещён вправо, чтобы не прятаться под страницей
    const off = state.mode === 'menu' && innerWidth > 760 ? -5 : 0;
    camera.position.set(Math.sin(cam.ang) * Math.cos(cam.elev) * cam.dist, Math.sin(cam.elev) * cam.dist, Math.cos(cam.ang) * Math.cos(cam.elev) * cam.dist);
    if (shake > 0) { shake = Math.max(0, shake - dt * 3); camera.position.x += (Math.random() - .5) * shake * .6; camera.position.y += (Math.random() - .5) * shake * .4; }
    camera.lookAt(0, 1.4, 0); if (off) { camera.translateX(off); }
    night = lerp(night, nightTarget, Math.min(1, dt * .7));
    skyU.top.value.copy(DAY.top).lerp(NIGHT.top, night); skyU.bot.value.copy(DAY.bot).lerp(NIGHT.bot, night); scene.fog.color.copy(skyU.bot.value);
    hemi.intensity = lerp(.75, .28, night); sun.intensity = lerp(.7, .05, night); moon.intensity = lerp(0, .45, night);
    sunDisc.material.opacity = 1 - night; moonDisc.material.opacity = night; stars.material.opacity = night; fireflies.material.opacity = night; cloudMat.opacity = lerp(.95, .25, night);
    if (quality) { const wp = waterGeo.attributes.position.array; for (let i = 0; i < wp.length; i += 3) wp[i + 1] = Math.sin(wBase[i] * .35 + t * 1.3) * .07 + Math.cos(wBase[i + 2] * .4 + t * 1.1) * .07; waterGeo.attributes.position.needsUpdate = true; }
    foam.material.opacity = .4 + .2 * Math.sin(t * 1.5); foam.scale.setScalar(1 + .015 * Math.sin(t * 1.5));
    for (let i = 0; i < flowers.length; i++) flowers[i].rotation.z = Math.sin(t * 1.6 + flowers[i].userData.ph) * .12;
    for (let i = 0; i < butterflies.length; i++) { const b = butterflies[i]; const a = t * b.sp + b.ph; const x = b.cx + Math.cos(a) * b.rad, z = b.cz + Math.sin(a * 1.3) * b.rad; b.g.rotation.y = Math.atan2(x - b.g.position.x, z - b.g.position.z);
      b.g.position.set(x, b.y + Math.sin(t * 2.3 + b.ph) * .35, z); const fl = Math.sin(t * 22 + b.ph) * .9; b.r.rotation.z = fl; b.l.rotation.z = -fl; b.g.visible = night < .6; }
    if (night > .01) { const fp = ffGeo.attributes.position.array; for (let i = 0; i < 60; i++) { fp[i * 3] = ffBase[i * 3] + Math.sin(t * .7 + i) * .6; fp[i * 3 + 1] = ffBase[i * 3 + 1] + Math.sin(t * 1.1 + i * 2) * .3; fp[i * 3 + 2] = ffBase[i * 3 + 2] + Math.cos(t * .6 + i) * .6; } ffGeo.attributes.position.needsUpdate = true; }
    // яйца: покачивание, тряска при ошибке, сплющивание при трещине
    for (let i = 0; i < EGGS.length; i++) { const e = eggs[i], v = W.eggMeshes[i]; if (e.hatched) continue;
      v.m.position.y = v.baseY + Math.sin(t * 2 + i) * .06; v.m.rotation.y += dt * .4;
      if (e.wobble > 0) { e.wobble = Math.max(0, e.wobble - dt * 1.6); v.m.rotation.z = Math.sin(t * 30) * .25 * e.wobble; } else v.m.rotation.z = Math.sin(t * 1.5 + i) * .04;
      if (e.squash > 0) { e.squash = Math.max(0, e.squash - dt * 2.5); const s = Math.sin(e.squash * Math.PI * 2) * e.squash * .35; v.m.scale.set(v.k * (1 + s), 1.3 * v.k * (1 - s), v.k * (1 + s)); }
      const hl = e.target ? 1 : 0; v.glow.material.opacity = (.3 + .25 * Math.sin(t * 3 + i)) * (hl ? 1.6 : 1); v.glow.scale.setScalar(1 + .08 * Math.sin(t * 3 + i) + hl * .15); }
    for (let i = 0; i < stones.length; i++) { const st = stoneState[i]; if (st.wobble > 0) { st.wobble = Math.max(0, st.wobble - dt * 2); stones[i].rotation.z = Math.sin(t * 34) * .2 * st.wobble; } else stones[i].rotation.z = 0; }
    for (const a of animals) {
      if (a.born < 1) { a.born = Math.min(1, a.born + dt * 1.6); const b = a.born; a.g.scale.setScalar(Math.max(.01, b * (1 + Math.sin(b * Math.PI) * .35)) * a.size); continue; }
      const p = a.g.position; const base = groundY(p.x, p.z);
      if (a.jump > 0) { a.jump = Math.max(0, a.jump - dt * 2.2); p.y = base + Math.sin((1 - a.jump) * Math.PI) * .9; a.g.rotation.y += dt * 10; continue; }
      if (a.gallop > 0) a.gallop = Math.max(0, a.gallop - dt);
      if (a.follow && !a.hasTarget && a.follow.g.position.distanceTo(p) > 1.8) a.wait = 0;
      if (!a.hasTarget) { a.wait -= dt; p.y = lerp(p.y, base, Math.min(1, dt * 10)); if (a.head) { a.graze = lerp(a.graze, 1.15, dt * 2); a.head.rotation.x = a.graze * (.85 + .15 * Math.sin(t * 3)); }
        if (a.wait <= 0) { a.hasTarget = newTarget(a); if (!a.hasTarget) a.wait = 1; } continue; }
      if (a.head) { a.graze = lerp(a.graze, 0, Math.min(1, dt * 6)); a.head.rotation.x = a.graze + (a.gallop > 0 ? Math.sin(t * 14) * .15 : 0); }
      const d = tmp.set(a.target.x - p.x, 0, a.target.z - p.z); const len = d.length();
      if (len < .1) { a.hasTarget = false; a.wait = a.gallop > 0 ? 0 : 1.5 + Math.random() * 3; continue; }
      d.normalize(); const sp = a.speed * (a.gallop > 0 ? 2.6 : 1); const nx = p.x + d.x * sp * dt, nz = p.z + d.z * sp * dt;
      if (!cellFree(nx, nz, a.zone)) { a.hasTarget = false; a.wait = .5; continue; }
      p.x = nx; p.z = nz; a.hop += dt * (a.gallop > 0 ? 16 : 9); p.y = groundY(p.x, p.z) + Math.abs(Math.sin(a.hop)) * (a.head ? .12 : .18) * (a.gallop > 0 ? 2 : 1);
      const want = Math.atan2(d.x, d.z); let df = want - a.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); a.g.rotation.y += df * Math.min(1, dt * 8);
    }
    if (rainbow) { rainbow.rotation.y = cam.ang; for (let i = 0; i < rainbow.children.length; i++) { const m = rainbow.children[i].material; m.opacity = Math.min(.9, m.opacity + dt * .45); } }
    if (fireworks > 0) { fwT -= dt; if (fwT <= 0) { tmp.set(rnd(-7, 7), rnd(9, 14), rnd(-7, 7)); const c = pick(CONF); burst(tmp, [c, c, 0xffffff], 50, 9, .2, 1.8, .55); tone(180, .4, 'sine', .15, -120); fireworks--; fwT = .5; } }
    updParts(dt); for (let i = 0; i < clouds.children.length; i++) { const c = clouds.children[i]; c.position.x += dt * .5; if (c.position.x > 50) c.position.x = -50; }
    positionTags();
    renderer.render(scene, camera);
  }
  const stoneState = STONES.map(() => ({ wobble: 0 }));
  function positionTags() { // проекция бирок поверх 3D
    const w = innerWidth, h = innerHeight;
    for (const hd of holders) { if (!hd.tagEl || hd.tagEl.hidden) continue;
      if (hd.kind === 'egg') { const v = W.eggMeshes[hd.i]; proj.copy(v.m.position); proj.y += .95 * v.k; } else { proj.copy(stones[hd.i].position); proj.y += 1.05; }
      proj.project(camera); const x = (proj.x * .5 + .5) * w, y = (-proj.y * .5 + .5) * h;
      hd.tagEl.style.transform = `translate(${x - hd.tagEl.offsetWidth / 2}px,${y - hd.tagEl.offsetHeight - 10}px)`;
      hd.tagEl.style.visibility = proj.z > 1 ? 'hidden' : 'visible'; }
  }
  // ввод: вращение, щипок, клик
  const ptrs = new Map(); let moved = 0, pinch0 = 0;
  cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (ptrs.size === 1) moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; } });
  cv.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) tgt.dist = Math.max(13, Math.min(30, tgt.dist * pinch0 / d)); pinch0 = d; return; }
    moved += Math.abs(dx) + Math.abs(dy); tgt.ang -= dx * .006; tgt.elev = Math.max(.3, Math.min(1.12, tgt.elev + dy * .004)); });
  const up = e => { const was = ptrs.size; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (was === 1 && moved < 8) clickAt(e.clientX, e.clientY); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => ptrs.delete(e.pointerId));
  cv.addEventListener('wheel', e => { tgt.dist = Math.max(13, Math.min(30, tgt.dist + e.deltaY * .02)); }, { passive: true });
  addEventListener('keydown', e => { if (state.mode !== 'play' || state.paused) return;
    if (e.key === 'ArrowLeft') tgt.ang += .25; else if (e.key === 'ArrowRight') tgt.ang -= .25; else if (e.key === 'ArrowUp') tgt.elev = Math.min(1.12, tgt.elev + .1); else if (e.key === 'ArrowDown') tgt.elev = Math.max(.3, tgt.elev - .1); });
  const rc = new THREE.Raycaster(), mv = new THREE.Vector2();
  function clickAt(x, y) {
    if (state.mode !== 'play' && state.mode !== 'won' || state.paused) return;
    mv.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); rc.setFromCamera(mv, camera);
    const targets = []; eggs.forEach((e, i) => { if (!e.hatched) targets.push(W.eggMeshes[i].m); }); stones.forEach(s => targets.push(s)); animals.forEach(a => targets.push(a.g));
    const hit = rc.intersectObjects(targets, true)[0]; if (!hit) return; const o = hit.object;
    if (o.userData.egg != null) return tapHolder('egg', o.userData.egg);
    if (o.userData.stone != null) return tapHolder('stone', o.userData.stone);
    const a = o.userData.animal; if (!a || a.born < 1) return; sfx.squeak(a.kind); tmp.copy(a.g.position); tmp.y += a.size * 1.6; burst(tmp, [0xff5e8a, 0xff9bc0, 0xffffff], 12, 1.6, .12, 1.2, .7);
    if (a.head) { a.gallop = 3; a.hasTarget = newTarget(a); } else if (a.jump <= 0) a.jump = 1;
  }
  Object.assign(W, {
    frame, positionTags,
    // видна ли бирка на экране и не закрыта ли карточкой задачи / кнопками
    onScreen(kind, i) {
      if (kind === 'egg') { const v = W.eggMeshes[i]; proj.copy(v.m.position); proj.y += .95 * v.k; } else { proj.copy(stones[i].position); proj.y += 1.05; }
      proj.project(camera); if (proj.z > 1) return false;
      const x = (proj.x * .5 + .5) * innerWidth, y = (-proj.y * .5 + .5) * innerHeight;
      if (x < 40 || x > innerWidth - 40 || y < 70 || y > innerHeight - 20) return false;
      const c = $('card').getBoundingClientRect(); return !(x > c.left - 40 && x < c.right + 40 && y > c.top - 10);
    },
    reset() { animals.forEach(a => scene.remove(a.g)); animals = []; if (rainbow) { scene.remove(rainbow); rainbow = null; } blocked.clear();
      W.eggMeshes.forEach((v, i) => { v.m.visible = v.glow.visible = true; v.m.material = v.mats[0]; v.m.scale.set(v.k, 1.3 * v.k, v.k); blocked.add(hk(EGGS[i].pos[0], EGGS[i].pos[1])); });
      const mare = addAnimal('mare', 5.5, -2.5, 'paddock'); W.mare = mare; night = nightTarget = 0; fireworks = 0; },
    crack(i, n) { const v = W.eggMeshes[i]; v.m.material = v.mats[Math.min(1, n)]; tmp.copy(v.m.position); burst(tmp, [parseInt(EGGS[i].base.slice(1), 16), 0x3b2a1e], 14, 2.8, .1, .8); shake = .5; hitStop = .09; },
    hatch(i) { const v = W.eggMeshes[i], d = EGGS[i]; v.m.visible = v.glow.visible = false; blocked.delete(hk(d.pos[0], d.pos[1]));
      tmp.copy(v.m.position); burst(tmp, [parseInt(d.base.slice(1), 16), parseInt(d.spot.slice(1), 16)], 26, 4, .18, 1.2); burst(tmp, CONF, 40, 6, .12, 1.6); shake = .8; hitStop = .12;
      const a = addAnimal(d.animal, v.m.position.x, v.m.position.z, d.animal === 'pony' ? 'paddock' : 'island'); a.born = 0; a.g.scale.setScalar(.01); if (d.animal === 'pony') { a.follow = W.mare; W.mare.jump = 1; setTimeout(neigh, 300); } },
    wrong(kind, i) { if (kind === 'egg') eggs[i].wobble = 1; else stoneState[i].wobble = 1; shake = .25; },
    win() { rainbow = makeRainbow(); setTimeout(() => { if (state.mode === 'won') nightTarget = 1; }, 2400); setTimeout(() => { if (state.mode === 'won') { fireworks = 10; fwT = 0; } }, 3800); },
    menuView(on) { tgt.dist = on ? 24 : 21; tgt.elev = on ? .55 : .62; },
  });
  requestAnimationFrame(frame);
}

// ---------- 2D-режим (без WebGL): те же яйца и камни, нарисованные плоско ----------
function eggSVG(i, cracks) {
  const d = EGGS[i]; const sz = d.gold ? 78 : 62;
  return `<svg width="${sz}" height="${sz * 1.25}" viewBox="0 0 40 50" aria-hidden="true"><path d="M20 2C9 2 3 22 3 32a17 17 0 0 0 34 0C37 22 31 2 20 2z" fill="${d.base}" stroke="#3b2a1e" stroke-width="2.4"/><circle cx="13" cy="24" r="3.5" fill="${d.spot}"/><circle cx="26" cy="33" r="4.5" fill="${d.spot}"/><circle cx="21" cy="14" r="2.5" fill="${d.spot}"/>${cracks ? '<path d="M8 27l6 3 4-5 5 6 5-4 5 3" fill="none" stroke="#3b2a1e" stroke-width="2"/>' : ''}</svg>`;
}
function buildFlat() {
  const f = $('flat'); f.hidden = false; f.innerHTML = '';
  holders.forEach(hd => { const s = document.createElement('div'); s.className = 'slot'; s.dataset.k = hd.kind + hd.i; f.appendChild(s); hd.slot = s; });
  drawFlat();
}
function drawFlat() { if (GL) return; holders.forEach(hd => { const s = hd.slot; if (!s) return; let art = '';
  if (hd.kind === 'egg') { const e = eggs[hd.i]; art = e.hatched ? `<div style="font:400 24px var(--hand);background:var(--paper);border:2px solid var(--ink);border-radius:12px;padding:6px 10px">${S().names[EGGS[hd.i].animal]}</div>` : eggSVG(hd.i, e.cracks); }
  else art = `<svg width="58" height="40" viewBox="0 0 58 40" aria-hidden="true"><path d="M4 34c0-14 10-28 26-28s24 14 24 28z" fill="#9c9a92" stroke="#3b2a1e" stroke-width="2.4"/></svg>`;
  s.innerHTML = ''; if (hd.tagEl) s.appendChild(hd.tagEl); const a = document.createElement('div'); a.innerHTML = art; a.style.cursor = 'pointer'; a.onclick = () => tapHolder(hd.kind, hd.i); s.appendChild(a);
  s.style.display = hd.kind === 'stone' && hd.tagEl.hidden ? 'none' : ''; }); }

// ---------- состояние игры ----------
const state = { mode: 'menu', paused: false };
let eggs = [], holders = [], prob = null, firstTry = true, streak = 0, bestStreak = 0, solved = 0, firstOK = 0, mistakes = 0, t0 = 0, pausedAt = 0, colView = false, busy = false;
// holders: бирки на яйцах и камнях
EGGS.forEach((d, i) => holders.push({ kind: 'egg', i }));
STONES.forEach((d, i) => holders.push({ kind: 'stone', i }));
holders.forEach(hd => { const b = document.createElement('button'); b.className = 'tag'; b.hidden = true; b.onclick = () => tapHolder(hd.kind, hd.i); b.dataset.h = hd.kind + hd.i; hd.tagEl = b; $('tags').appendChild(b); });
function resetEggs() { eggs = EGGS.map(() => ({ cracks: 0, hatched: false, wobble: 0, squash: 0, target: false })); }
resetEggs();
if (!GL) buildFlat();

function shelf() {
  $('shelf').innerHTML = EGGS.map((d, i) => { const e = eggs[i]; const sz = d.gold ? 34 : 28;
    return e.hatched ? `<svg width="${sz}" height="${sz * 1.25}" viewBox="0 0 40 50" aria-label="${S().names[d.animal]}"><path d="M3 30l6-6 5 6 6-7 6 7 5-6 6 6v2a17 17 0 0 1-34 0z" fill="${d.base}" stroke="#3b2a1e" stroke-width="2.6"/><circle cx="20" cy="18" r="7" fill="${d.spot}" stroke="#3b2a1e" stroke-width="2.2"/></svg>`
      : `<svg width="${sz}" height="${sz * 1.25}" viewBox="0 0 40 50" aria-hidden="true" style="opacity:${e.cracks ? 1 : .55}"><path d="M20 2C9 2 3 22 3 32a17 17 0 0 0 34 0C37 22 31 2 20 2z" fill="${d.gold ? '#ffd84d' : '#fbf3e1'}" stroke="#3b2a1e" stroke-width="2.6"/>${e.cracks ? '<path d="M8 27l6 3 4-5 5 6 5-4 5 3" fill="none" stroke="#3b2a1e" stroke-width="2.2"/>' : ''}</svg>`;
  }).join('');
}
function toast(s, ms = 2200) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms); }
function drawStreak(pop) { const el = $('streak'); el.textContent = S().streak(streak); el.classList.toggle('on', streak >= 2); if (pop && streak >= 2) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }

function newProblem() {
  const open = eggs.map((e, i) => i).filter(i => !eggs[i].hatched && !EGGS[i].gold);
  const goldIdx = EGGS.findIndex(d => d.gold);
  const targetIdx = open.length ? pick(open) : goldIdx;
  eggs.forEach((e, i) => e.target = false);
  const stage = Math.min(1, eggs.reduce((s, e) => s + e.cracks, 0) / 11); // сложность растёт к концу раунда
  prob = MathGen.make(topic, diff, lang, undefined, stage); firstTry = true; busy = false;
  const n = diff === 0 ? 3 : 4; const opts = MathGen.choices(prob, n);
  // бирки (и ответ тоже) висят на случайных местах: яйца и камни, так что по месту ответ не угадать
  let pool = open.map(i => ['egg', i]).concat(targetIdx === goldIdx ? [['egg', goldIdx]] : [], STONES.map((s, i) => ['stone', i])).sort(() => Math.random() - .5);
  if (GL) { const seen = pool.filter(h => W.onScreen(h[0], h[1])); if (seen.length >= n) pool = seen.concat(pool.filter(h => !seen.includes(h))); }
  eggs[targetIdx].target = true;
  holders.forEach(hd => { hd.value = null; hd.tagEl.hidden = true; hd.tagEl.className = 'tag'; });
  const setTag = (kind, i, v) => { const hd = holders.find(h => h.kind === kind && h.i === i); hd.value = v; hd.tagEl.textContent = v; hd.tagEl.hidden = false; };
  opts.forEach((v, k) => setTag(pool[k][0], pool[k][1], v));
  prob.target = targetIdx;
  colView = !!prob.col; drawCard(); drawFlat();
  $('why').hidden = true;
}
function drawCard() {
  const s = S(), p = prob;
  $('ask').textContent = EGGS[p.target].gold ? s.golden : p.form === 'eq' ? s.findX : s.findEgg;
  const canCol = p.kind === 'add' || p.kind === 'sub' || p.kind === 'col';
  $('bCol').hidden = !canCol; $('bCol').textContent = colView ? s.colOff : s.colOn; $('bCol').setAttribute('aria-pressed', String(colView));
  $('bSay').textContent = s.say; $('bSay').hidden = !window.speechSynthesis;
  if (colView && canCol) {
    const m = p.q.match(/^(\d+) ([+−]) (\d+)$/); const a = m[1], op = m[2], b = m[3]; const wdt = Math.max(a.length, b.length) + 1;
    $('qview').innerHTML = `<div class="col">${a.padStart(wdt, ' ')}\n${op}${b.padStart(wdt - 1, ' ')}<div class="ln">${'?'.padStart(wdt, ' ')}</div></div>`;
  } else if (p.form === 'eq') $('qview').innerHTML = `<div class="ex">${p.q}</div><div class="ask">x = <span style="color:var(--tomato)">?</span></div>`;
  else $('qview').innerHTML = `<div class="ex">${p.q} = <span class="q">?</span></div>`;
}
function say() {
  if (!window.speechSynthesis || !prob) return; const s = S();
  const txt = prob.q.replace(/[+−×÷]/g, m => ' ' + s.sayOps[m] + ' ').replace(/=/g, lang === 'en' ? ' equals ' : ' равно ');
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = s.sayLang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {}
}

function tapHolder(kind, i) {
  if (state.mode !== 'play' || state.paused || busy || !prob) return;
  const hd = holders.find(h => h.kind === kind && h.i === i);
  if (kind === 'egg' && EGGS[i].gold && eggs.some((e, j) => !EGGS[j].gold && !e.hatched) && hd.value == null) { if (GL) W.wrong('egg', i); sfx.no(); toast(S().goldLocked); return; }
  if (hd.value == null) { if (GL) W.wrong(kind, i); return; }
  if (hd.tagEl.classList.contains('no')) return;
  if (hd.value === prob.a) return right(prob.target, hd);
  wrong(hd);
}
function right(i, tapped) {
  busy = true; solved++; if (firstTry) { firstOK++; streak++; bestStreak = Math.max(bestStreak, streak); } drawStreak(true);
  sfx.ok(); tapped.tagEl.className = 'tag ok';
  const e = eggs[i]; e.target = false;
  const superHit = firstTry && streak >= 3 && streak % 3 === 0 && e.cracks === 0 && !EGGS[i].gold;
  e.cracks += superHit ? 2 : 1; e.squash = 1; e.wobble = .6; crackSnd();
  if (GL) W.crack(i, e.cracks);
  shelf(); drawFlat();
  if (superHit) toast(S().super);
  if (e.cracks >= 2) setTimeout(() => hatch(i), superHit ? 450 : 350);
  else { toast(S().crack); setTimeout(next, 750); }
}
function hatch(i) {
  eggs[i].hatched = true; sfx.hatch(); if (GL) W.hatch(i); toast(S().hatched(S().names[EGGS[i].animal]), 2600); shelf(); drawFlat();
  if (EGGS[i].gold) return win();
  if (eggs.filter((e, j) => !EGGS[j].gold).every(e => e.hatched)) setTimeout(() => toast(S().goldReady, 2600), 1200);
  setTimeout(next, 1100);
}
function next() { if (state.mode !== 'play') return; newProblem(); }
function wrong(hd) {
  mistakes++; firstTry = false; streak = 0; drawStreak(false); sfx.no();
  hd.tagEl.classList.add('no'); if (GL) W.wrong(hd.kind, hd.i);
  // показываем решение и подсвечиваем нужное яйцо; остальные бирки гаснут
  const s = S(), w = $('why'); w.hidden = false;
  w.innerHTML = `<b>${s.why}</b><ol>${prob.steps.map(x => `<li>${x}</li>`).join('')}</ol><div>${s.nowTap}</div>`;
  holders.forEach(h => { if (h.value == null) return; if (h.value === prob.a) h.tagEl.classList.add('hint'); else h.tagEl.classList.add('dim'); });
  eggs[prob.target].target = true;
}

// ---------- старт / пауза / победа ----------
function startGame() {
  store.set('topic', topic); store.set('diff', diff);
  resetEggs(); if (GL) W.reset(); streak = bestStreak = solved = firstOK = mistakes = 0; drawStreak(false);
  state.mode = 'play'; state.paused = false; t0 = performance.now();
  $('menu').hidden = true; $('card').hidden = false; $('winSheet').hidden = true; $('pauseSheet').hidden = true; $('hud').hidden = false; if (GL) W.menuView(false);
  shelf(); newProblem(); drawFlat();
}
function setPause(on) {
  if (state.mode !== 'play' || on === state.paused) return;
  state.paused = on; $('pauseSheet').hidden = !on;
  if (on) { pausedAt = performance.now(); $('pTitle').textContent = S().pause; $('pSub').textContent = S().pauseSub; $('bResume').textContent = S().resume; $('bMenu').textContent = S().menu; $('bResume').focus(); }
  else t0 += performance.now() - pausedAt;
}
function toMenu() {
  state.mode = 'menu'; state.paused = false; $('pauseSheet').hidden = true; $('winSheet').hidden = true; $('hud').hidden = true;
  holders.forEach(h => h.tagEl.hidden = true); if (GL) { W.reset(); W.menuView(true); } resetEggs(); drawFlat(); drawMenu(); $('menu').hidden = false;
}
function starsFor(m) { return m === 0 ? 3 : m <= 3 ? 2 : 1; }
function starSVG(on) { return `<svg width="46" height="44" viewBox="0 0 46 44" aria-hidden="true"><path d="M23 3l6 13 14 2-10 10 3 14-13-7-13 7 3-14L3 18l14-2z" fill="${on ? '#e2a72e' : 'none'}" stroke="#3b2a1e" stroke-width="2.6" stroke-linejoin="round"/></svg>`; }
function win() {
  state.mode = 'won'; holders.forEach(h => h.tagEl.hidden = true); $('card').hidden = true; $('streak').classList.remove('on'); sfx.win(); if (GL) W.win();
  const st = starsFor(mistakes), sec = Math.round((performance.now() - t0) / 1000);
  const key = topic + ':' + diff; const bests = store.get('best', {}); const prev = bests[key];
  const score = st * 1000 + bestStreak * 10 - Math.min(sec, 999) / 1000; const isNew = !prev || score > prev.score;
  if (isNew) { bests[key] = { stars: st, streak: bestStreak, score }; store.set('best', bests); }
  try { window.parent.postMessage({ type: 'rts-game-result', game: GAME, topic, level: ['easy', 'medium', 'hard'][diff], correct: firstOK, total: solved, stars: st }, '*'); } catch (e) {}
  try { window.__rtsComplete && window.__rtsComplete({ score: st }); } catch (e) {}
  setTimeout(() => {
    if (state.mode !== 'won') return; const s = S();
    $('wTitle').textContent = s.win; $('wStars').innerHTML = [0, 1, 2].map(k => starSVG(k < st)).join(''); $('wText').textContent = s.winText;
    $('wStat').innerHTML = `<span>${s.solved}</span><b>${solved}</b><span>${s.first}</span><b>${firstOK}</b><span>${s.bestStreak}</span><b>${bestStreak}</b><span>${s.time}</span><b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b>`;
    $('wBest').textContent = isNew ? s.newBest : s.bestWas('★'.repeat(prev.stars));
    $('bNext').textContent = diff < 2 ? s.next : s.nextCh; $('bAgain').textContent = s.again; $('bWMenu').textContent = s.menu;
    $('winSheet').hidden = false; $('bNext').focus();
  }, GL ? 6500 : 1200);
}
$('bNext').onclick = () => { if (diff < 2) diff++; else { topic = TOPICS[(TOPICS.indexOf(topic) + 1) % TOPICS.length]; diff = 0; } $('card').hidden = false; startGame(); };
$('bAgain').onclick = () => { $('card').hidden = false; startGame(); };
$('bWMenu').onclick = () => { $('card').hidden = false; toMenu(); };
$('bResume').onclick = () => setPause(false); $('bMenu').onclick = toMenu;
$('bPause').onclick = () => setPause(!state.paused);
$('bSound').onclick = () => setMute(!muted); $('mSound').onclick = () => setMute(!muted);
$('bCol').onclick = () => { colView = !colView; drawCard(); };
$('bSay').onclick = say;
addEventListener('keydown', e => {
  if (e.code === 'KeyM') setMute(!muted);
  if ((e.code === 'KeyP' || e.key === 'Escape') && state.mode === 'play') { e.preventDefault(); setPause(!state.paused); }
});
addEventListener('pointerdown', () => { if (!muted) ac(); }, { once: true });

// ---------- меню ----------
function drawMenu() {
  const s = S(); document.documentElement.lang = lang; document.title = lang === 'en' ? 'Magic Eggs' : 'Волшебные яйца'; $('shelf').setAttribute('aria-label', lang === 'en' ? 'Eggs' : 'Яйца'); $('bPause').setAttribute('aria-label', s.pause); $('bSound').setAttribute('aria-label', lang === 'en' ? 'Sound' : 'Звук');
  $('mTag').textContent = s.tag; $('mTitle').innerHTML = s.title; $('mStory').textContent = s.story; $('mCh').textContent = s.chapters; $('mDf').textContent = s.diff;
  const bests = store.get('best', {});
  $('chapters').innerHTML = TOPICS.map((t, i) => { let st = 0; for (let d = 0; d < 3; d++) { const b = bests[t + ':' + d]; if (b) st = Math.max(st, b.stars); }
    return `<button class="ch" data-t="${t}" aria-pressed="${t === topic}"><span class="n">${i + 1}.</span>${s.topics[t]}<span class="st">${'★'.repeat(st)}</span></button>`; }).join('');
  $('diffs').innerHTML = s.d.map((d, i) => `<button class="df" data-d="${i}" aria-pressed="${i === diff}"><svg width="${26 + i * 9}" height="${(26 + i * 9) * 1.25}" viewBox="0 0 40 50"><path d="M20 2C9 2 3 22 3 32a17 17 0 0 0 34 0C37 22 31 2 20 2z" fill="${['#fff4c9', '#d9f2ff', '#ffe1ec'][i]}" stroke="#3b2a1e" stroke-width="2.6"/></svg>${d}</button>`).join('');
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('chapters').querySelectorAll('.ch').forEach(b => b.onclick = () => { topic = b.dataset.t; drawMenu(); });
  $('diffs').querySelectorAll('.df').forEach(b => b.onclick = () => { diff = +b.dataset.d; drawMenu(); });
  $('bGo').textContent = ready ? s.play : s.loading; $('bGo').disabled = !ready;
  $('nogl').hidden = GL; $('nogl').textContent = s.nogl; drawSoundUI();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set('lang', lang); drawMenu(); });
$('bGo').onclick = () => { if (!muted) ac(); startGame(); };

// загрузка: ждём шрифты (бирки меряют ширину текста)
let ready = false;
drawMenu(); if (GL) W.menuView(true);
const bar = $('loadbar').firstElementChild; bar.style.width = '60%';
const fontsReady = (document.fonts && document.fonts.load) ? Promise.all(['700 26px Andika', '400 30px Pangolin'].map(f => document.fonts.load(f).catch(() => {}))) : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2500))]).then(() => {
  ready = true; bar.style.width = '100%'; setTimeout(() => { $('loadbar').hidden = true; }, 300); drawMenu();
  // ?topic=&level=&lang= — сразу в игру
  const t = qs.get('topic'), lv = ['easy', 'medium', 'hard'].indexOf(qs.get('level'));
  if (TOPICS.includes(t) || lv >= 0) { if (TOPICS.includes(t)) topic = t; if (lv >= 0) diff = lv; startGame(); }
});
window.__eggs = { get state() { return state; }, get prob() { return prob; }, get eggs() { return eggs; }, holders, tapHolder, startGame, get quality() { return quality; } };
})();
