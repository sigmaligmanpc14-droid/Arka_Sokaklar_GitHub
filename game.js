/* ARKA SOKAKLAR — LAN Multiplayer & Survival Horror FPS (Three.js r128 + PeerJS WebRTC) */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

/* ================= SABİTLER & AYARLAR ================= */
const CELL = 4, H = 3.4, N = 51;
let ELEVATOR_CELL = 38;
const EYE_STAND = 1.65, EYE_CROUCH = 0.95;

const NIGHTS = [
  { max: 3, speed: 2.7, notice: 10, spawn: 14, dmg: 100, drain: 1.0, types: ['stalker', 'watcher', 'hollow'] },
  { max: 3, speed: 3.1, notice: 12, spawn: 14, dmg: 100, drain: 1.2, types: ['lurker', 'watcher', 'drowned'] },
  { max: 3, speed: 3.5, notice: 14, spawn: 14, dmg: 100, drain: 1.4, types: ['stalker', 'lurker', 'surgeon'] },
  { max: 3, speed: 3.9, notice: 16, spawn: 14, dmg: 100, drain: 1.6, types: ['watcher', 'brute', 'archivist'] },
  { max: 3, speed: 4.3, notice: 18, spawn: 14, dmg: 100, drain: 1.9, types: ['brute', 'watcher', 'furnace'] },
];

const FLOORS = [
  { name: 'SARI KORİDORLAR', sub: 'Bitmeyen ofis katı', wall: 0xc9b66b, floor: 0x786b3f, fog: 0x211d10, sky: 0x17150d, water: false },
  { name: 'POOLROOMS', sub: 'Sığ suyla dolu sessiz salonlar', wall: 0x9bcbd0, floor: 0x38a9b8, fog: 0x0b2630, sky: 0x08232b, water: true },
  { name: 'TERK EDİLMİŞ HASTANE', sub: 'Acil servisin ışıkları hâlâ yanıyor', wall: 0xb7c5b0, floor: 0x526957, fog: 0x18251e, sky: 0x111a15, water: false },
  { name: 'KIRMIZI ARŞİV', sub: 'Rafların arasında bir şey hareket ediyor', wall: 0x7a3535, floor: 0x362424, fog: 0x260b0b, sky: 0x190808, water: false },
  { name: 'JENERATÖR TESİSİ', sub: 'Çıkış için son asansöre ulaş', wall: 0x59616a, floor: 0x292e34, fog: 0x10151b, sky: 0x0b1016, water: false }
];

/* Silah Tanımları */
const WEAPONS = [
  { id: 0, name: 'EL FENERİ', type: 'light', dmg: 0, stun: 3.5, range: 18, cone: 0.82, mag: 1, maxMag: 1, reserve: 1, reloadTime: 0, fireRate: 1.0, auto: false },
  { id: 1, name: 'KOMANDO BIÇAĞI', type: 'melee', dmg: 55, stun: 0.4, range: 2.8, cone: 0.60, mag: 1, maxMag: 1, reserve: 1, reloadTime: 0, fireRate: 0.35, auto: false },
  { id: 2, name: 'TACTICAL TABANCA', type: 'pistol', dmg: 38, stun: 0.6, range: 35, cone: 0.96, mag: 12, maxMag: 12, reserve: 48, reloadTime: 1.4, fireRate: 0.25, auto: false },
  { id: 3, name: 'POMPALI TÜFEK', type: 'shotgun', dmg: 22, pellets: 8, stun: 1.8, range: 20, cone: 0.86, mag: 7, maxMag: 7, reserve: 28, reloadTime: 2.4, fireRate: 0.95, auto: false },
  { id: 4, name: 'M4A1 SALDIRI TÜFEĞİ', type: 'rifle', dmg: 34, stun: 0.5, range: 50, cone: 0.97, mag: 30, maxMag: 30, reserve: 90, reloadTime: 2.1, fireRate: 0.11, auto: true },
  { id: 5, name: 'TARAMALI TÜFEK (SMG)', type: 'smg', dmg: 24, stun: 0.3, range: 36, cone: 0.94, mag: 45, maxMag: 45, reserve: 135, reloadTime: 2.3, fireRate: 0.08, auto: true },
];

/* Market & Skin Kataloğu */
const SKINS_DATA = {
  weapons: [
    { id: 'm4_default', name: 'M4A1 Standart', wid: 4, price: 0, col: 0x242428, acc: 0x3a3a3e, desc: 'Klasik askeri kaplama' },
    { id: 'm4_asimov', name: 'M4A1 | Asimov', wid: 4, price: 200, col: 0xdddddd, acc: 0xff6600, desc: 'Fütüristik turuncu-beyaz çizgiler' },
    { id: 'm4_dragon', name: 'M4A1 | Ejder Ateşi', wid: 4, price: 350, col: 0x880e0e, acc: 0xffaa00, desc: 'Alev kırmızısı ve altın kakma' },
    { id: 'm4_gold', name: 'M4A1 | Altın Lüks', wid: 4, price: 500, col: 0xd4af37, acc: 0xffe680, desc: 'Saf 24 Ayar altın kaplama' },
    { id: 'shot_default', name: 'Pompalı Standart', wid: 3, price: 0, col: 0x2e2e32, acc: 0x5a3a1e, desc: 'Klasik ahşap kundak' },
    { id: 'shot_inferno', name: 'Pompalı | Cehennem', wid: 3, price: 180, col: 0x991111, acc: 0x220000, desc: 'Közlenmiş lav kaplaması' },
    { id: 'shot_chrome', name: 'Pompalı | Krom Çelik', wid: 3, price: 250, col: 0xd0d0d0, acc: 0x111111, desc: 'Ayna parlaklığında sert çelik' },
    { id: 'pistol_default', name: 'Tabanca Standart', wid: 2, price: 0, col: 0x202024, acc: 0x111114, desc: 'Mat siyah taktik gövde' },
    { id: 'pistol_gold', name: 'Tabanca | Altın Deagle', wid: 2, price: 150, col: 0xd4af37, acc: 0xffdf60, desc: 'Göz alıcı altın sürgü' },
    { id: 'pistol_cyber', name: 'Tabanca | Siberpunk', wid: 2, price: 220, col: 0x120f24, acc: 0x00ffff, desc: 'Neon turkuaz siber hatlar' },
    { id: 'smg_default', name: 'Taramalı Standart', wid: 5, price: 0, col: 0x252528, acc: 0x18181a, desc: 'Hızlı seri atış gövdesi' },
    { id: 'smg_toxic', name: 'Taramalı | Zehir Yeşili', wid: 5, price: 200, col: 0x162b16, acc: 0x39ff14, desc: 'Radyoaktif asit deseni' },
    { id: 'smg_camo', name: 'Taramalı | Kar Kamuflaj', wid: 5, price: 160, col: 0xccd4db, acc: 0x64748b, desc: 'Kutup harekatı kamuflajı' },
  ],
  knives: [
    { id: 'knife_default', name: 'Taktik Bıçak', wid: 1, price: 0, col: 0xb8bcc2, acc: 0x1a1410, desc: 'Paslanmaz çelik çakı' },
    { id: 'knife_karambit', name: 'Karambit | Kaplan Dişi', wid: 1, price: 300, col: 0xf5b041, acc: 0x1e272e, desc: 'Kıvrık ölümcül altın pençe' },
    { id: 'knife_butterfly', name: 'Kelebek | Fade', wid: 1, price: 450, col: 0xc0392b, acc: 0x8e44ad, desc: 'Gökkuşağı dalgalı kelebek bıçak' },
    { id: 'knife_crimson', name: 'Avcı | Kızıl Ağ', wid: 1, price: 280, col: 0x960018, acc: 0x111111, desc: 'Örümcek ağı işlemeli kırmızı' },
    { id: 'knife_emerald', name: 'Zümrüt Bıçak', wid: 1, price: 400, col: 0x00e676, acc: 0x003311, desc: 'Parlayan yeşil kristal bıçak' },
  ],
  players: [
    { id: 'player_default', name: 'Sivil Hayatta Kalan', price: 0, suit: 0x5a553e, vest: 0x302d20, helmet: 0x3d3929, desc: 'Standart hayatta kalma kıyafeti' },
    { id: 'player_swat', name: 'Özel Harekât SWAT', price: 250, suit: 0x16181d, vest: 0x0a0c10, helmet: 0x22262e, visor: 0x3b82f6, desc: 'Kurşun geçirmez siyah zırh' },
    { id: 'player_hazmat', name: 'Radyasyon Tulumu (Hazmat)', price: 300, suit: 0xf1c40f, vest: 0xd4ac0d, helmet: 0xf7dc6f, visor: 0x111111, desc: 'Biyolojik tehlike koruma tulumu' },
    { id: 'player_cyber', name: 'Siber Suikastçı', price: 450, suit: 0x0d0d18, vest: 0x1a1a2e, helmet: 0x16213e, visor: 0x00ffcc, desc: 'Işıklı fütüristik kamuflaj zırhı' },
    { id: 'player_gold', name: 'Altın Muhafız', price: 600, suit: 0xd4af37, vest: 0xb7950b, helmet: 0xf1c40f, visor: 0xffffff, desc: 'Parlayan altın kaplama savaş zırhı' },
  ],
  sprays: [
    { id: 'spray_arrow', kind: 'spray', icon: '➜', name: 'Turkuaz Ok', price: 0, col: 0x48e6d2, desc: 'Dönüşleri işaretle ve yolu hatırla' },
    { id: 'spray_cross', kind: 'spray', icon: '✚', name: 'Acil İşaret', price: 90, col: 0xff5268, desc: 'Kırmızı uyarı işareti' },
    { id: 'spray_skull', kind: 'spray', icon: '☠', name: 'Kafatası', price: 160, col: 0xe9d66b, desc: 'Tehlikeli noktaları işaretle' },
    { id: 'spray_eyes', kind: 'spray', icon: '◉', name: 'Gözcü', price: 130, col: 0xb788ff, desc: 'Göz motifiyle geçtiğin yeri belirt' }
  ],
  supplies: [
    { id: 'sup_m4ammo', name: 'Tüfek Mermisi (+60)', price: 50, action: 'ammo_rifle', desc: 'M4A1 ve Taramalı için mühimmat' },
    { id: 'sup_shotammo', name: 'Pompalı Fişeği (+14)', price: 40, action: 'ammo_shot', desc: '12 Kalibre saçma fişeği' },
    { id: 'sup_pistolammo', name: 'Tabanca Mermisi (+24)', price: 30, action: 'ammo_pistol', desc: '9mm Parabellum mermisi' },
    { id: 'sup_medkit', name: 'Büyük Sağlık Çantası (+50)', price: 60, action: 'health_50', desc: 'Can değerini 50 yeniler' },
    { id: 'sup_almond', name: 'Badem Suyu Şişesi (+50)', price: 50, action: 'psy_50', desc: 'Psikolojiyi 50 yeniler' },
  ]
};

/* Yerel Depolama (Kayıtlar) */
const settings = Object.assign({ volume: 0.7, sens: 1, fov: 75, bright: 1, shadows: true, bob: true }, (() => {
  try { return JSON.parse(localStorage.getItem('arka_settings') || '{}'); } catch (e) { return {}; }
})());
function saveSettings() { try { localStorage.setItem('arka_settings', JSON.stringify(settings)); } catch (e) {} }

let playerGold = parseInt(localStorage.getItem('arka_gold') || '50', 10);
let ownedSkins = JSON.parse(localStorage.getItem('arka_owned_skins') || '["m4_default","shot_default","pistol_default","smg_default","knife_default","player_default"]');
let equippedSkins = JSON.parse(localStorage.getItem('arka_equipped_skins') || '{"4":"m4_default","3":"shot_default","2":"pistol_default","5":"smg_default","1":"knife_default","player":"player_default"}');
let ownedSprays = JSON.parse(localStorage.getItem('arka_owned_sprays') || '["spray_arrow"]');
let equippedSpray = localStorage.getItem('arka_equipped_spray') || 'spray_arrow';

function saveProfile() {
  try {
    localStorage.setItem('arka_gold', playerGold);
    localStorage.setItem('arka_owned_skins', JSON.stringify(ownedSkins));
    localStorage.setItem('arka_equipped_skins', JSON.stringify(equippedSkins));
    localStorage.setItem('arka_owned_sprays', JSON.stringify(ownedSprays));
    localStorage.setItem('arka_equipped_spray', equippedSpray);
  } catch (e) {}
}

/* ================= RENDERER & SAHNE ================= */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = settings.bright;
renderer.shadowMap.enabled = settings.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const MAXANI = renderer.capabilities.getMaxAnisotropy();

const FOGCOL = 0x15110a;
const scene = new THREE.Scene();
scene.background = new THREE.Color(FOGCOL);
scene.fog = new THREE.FogExp2(FOGCOL, 0.045);
const camera = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.05, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

/* ================= PROSEDÜREL DOKULAR ================= */
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function noiseFill(g, w, h, amt) {
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
}
function toTex(c, repX, repY) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX || 1, repY || 1);
  t.anisotropy = Math.min(8, MAXANI);
  t.encoding = THREE.sRGBEncoding;
  return t;
}
function levelTexture(kind, base, accent, repX, repY) {
  const S = 256, c = mkCanvas(S, S), g = c.getContext('2d');
  const hex = v => '#' + v.toString(16).padStart(6, '0');
  g.fillStyle = hex(base); g.fillRect(0, 0, S, S);
  if (kind === 0) {
    for (let x = 0; x < S; x += 48) { g.fillStyle = hex(accent); g.globalAlpha = .16; g.fillRect(x, 0, 7, S); }
  } else if (kind === 1 || kind === 2) {
    g.strokeStyle = hex(accent); g.globalAlpha = .55; g.lineWidth = kind === 1 ? 5 : 3;
    for (let x = 0; x <= S; x += kind === 1 ? 32 : 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
    for (let y = 0; y <= S; y += kind === 1 ? 32 : 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
  } else if (kind === 3) {
    g.fillStyle = hex(accent); g.globalAlpha = .8;
    for (let y = 8; y < S; y += 48) { g.fillRect(0, y, S, 4); for (let x = 20; x < S; x += 64) g.fillRect(x, y - 40, 3, 40); }
  } else {
    g.fillStyle = hex(accent); g.globalAlpha = .48;
    for (let x = 0; x < S; x += 32) g.fillRect(x, 0, 4, S);
    for (let y = 28; y < S; y += 64) g.fillRect(0, y, S, 3);
  }
  g.globalAlpha = 1; noiseFill(g, S, S, 12);
  return toTex(c, repX, repY);
}
function wallCanvas() {
  const S = 1024, c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#b6a24a'; g.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 128) {
    g.fillStyle = 'rgba(120,100,30,0.20)'; g.fillRect(x, 0, 44, S);
    g.fillStyle = 'rgba(235,215,120,0.10)'; g.fillRect(x + 64, 0, 26, S);
    g.fillStyle = 'rgba(80,62,16,0.38)'; g.fillRect(x, 0, 3, S);
  }
  for (let y = 40, r = 0; y < S; y += 96, r++) for (let x = 64; x < S; x += 128) {
    const cx = x + (r % 2 ? 64 : 0), cy = y;
    g.fillStyle = 'rgba(95,75,18,0.24)';
    g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx + 11, cy); g.lineTo(cx, cy + 20); g.lineTo(cx - 11, cy); g.closePath(); g.fill();
    g.fillRect(cx - 2, cy + 24, 4, 14);
  }
  for (let i = 0; i < 16; i++) {
    const x = rnd(0, S), y = rnd(0, S), r = rnd(50, 190);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(70,48,8,${rnd(.12, .3)})`); gr.addColorStop(1, 'rgba(70,48,8,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 14; i++) {
    const x = rnd(0, S), w = rnd(4, 18), l = rnd(120, 520);
    const gr = g.createLinearGradient(0, 0, 0, l);
    gr.addColorStop(0, 'rgba(60,40,5,0.35)'); gr.addColorStop(1, 'rgba(60,40,5,0)');
    g.fillStyle = gr; g.fillRect(x, 0, w, l);
  }
  noiseFill(g, S, S, 26);
  return c;
}
function carpetCanvas() {
  const S = 512, c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#7b6b2d'; g.fillRect(0, 0, S, S);
  const cols = ['rgba(93,79,29,.35)', 'rgba(154,135,64,.25)', 'rgba(110,95,38,.35)', 'rgba(60,48,16,.3)'];
  for (let i = 0; i < 14000; i++) {
    const x = rnd(0, S), y = rnd(0, S), l = rnd(2, 8), a = rnd(0, 6.28);
    g.strokeStyle = pick(cols); g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  noiseFill(g, S, S, 34);
  return c;
}
function ceilCanvas() {
  const S = 512, c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#bcb18a'; g.fillRect(0, 0, S, S);
  g.strokeStyle = '#847a58'; g.lineWidth = 6;
  g.strokeRect(0, 0, S, S);
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, S); g.moveTo(0, 256); g.lineTo(S, 256); g.stroke();
  noiseFill(g, S, S, 22);
  return c;
}
const wallTex = toTex(wallCanvas());
const floorTex = toTex(carpetCanvas(), N * CELL / 2, N * CELL / 2);
const ceilTex = toTex(ceilCanvas(), N * CELL / 2, N * CELL / 2);
const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.8, roughness: 0.95, metalness: 0 });
const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 1.2, roughness: 1, metalness: 0 });
const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex, bumpMap: ceilTex, bumpScale: 0.5, roughness: 0.95 });
const levelWallMaps = [
  levelTexture(0, 0xc9b66b, 0x786b3f, 1, 1),
  levelTexture(1, 0x77cbd2, 0xc8f7f5, 1, 1),
  levelTexture(2, 0xb9d1dc, 0xeaf5f8, 1, 1),
  levelTexture(3, 0x77342f, 0xd16b50, 1, 1),
  levelTexture(4, 0x536875, 0xa6bac3, 1, 1)
];
const levelFloorMaps = [
  levelTexture(0, 0x786b3f, 0x483e27, N, N),
  levelTexture(1, 0x168b9b, 0x62d9df, N, N),
  levelTexture(2, 0x384b59, 0x9eb5c1, N, N),
  levelTexture(3, 0x38231f, 0x70402f, N, N),
  levelTexture(4, 0x252c33, 0x657783, N, N)
];

/* ================= TOHUM İLE DETERMINİSTİK HARİTA ÜRETİMİ ================= */
let currentMapSeed = 42;
let rngState = 12345;
function setSeed(s) {
  currentMapSeed = (typeof s === 'number') ? (s >>> 0) : 42;
  rngState = currentMapSeed || 1;
}
function setRng(s) {
  rngState = ((typeof s === 'number' ? s : 12345) >>> 0) || 1;
}
function sRnd(a, b) {
  let t = rngState += 0x6D2B79F5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return a !== undefined ? a + r * (b - a) : r;
}
function sPick(arr) { return arr[(sRnd() * arr.length) | 0]; }

const grid = Array.from({ length: N }, () => new Uint8Array(N).fill(1));
const freeCells = [];
const exploredCells = new Uint8Array(N * N);
let miniMapT = 0;

function exportGrid() {
  let s = '';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      s += grid[y][x];
    }
  }
  return s;
}

function importGrid(str, elevatorCell) {
  if (!str || str.length < N * N) return false;
  if (Number.isFinite(elevatorCell)) ELEVATOR_CELL = elevatorCell;
  freeCells.length = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const v = str.charCodeAt(y * N + x) - 48;
      grid[y][x] = v;
      if (v === 0) freeCells.push([x, y]);
    }
  }
  return true;
}

function genLevel(seed) {
  if (seed !== undefined) setSeed(seed);
  else setSeed(currentMapSeed);

  for (let y = 0; y < N; y++) grid[y].fill(1);
  freeCells.length = 0;

  const D2 = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  const st = [[1, 1]]; grid[1][1] = 0;
  while (st.length) {
    const [x, y] = st[st.length - 1], opts = [];
    for (const [dx, dy] of D2) {
      const nx = x + dx, ny = y + dy;
      if (nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && grid[ny][nx] === 1) opts.push([dx, dy]);
    }
    if (!opts.length) { st.pop(); continue; }
    const [dx, dy] = sPick(opts);
    grid[y + dy / 2][x + dx / 2] = 0; grid[y + dy][x + dx] = 0; st.push([x + dx, y + dy]);
  }
  const sizes = [3, 5, 5, 7, 7, 9, 11];
  for (let i = 0; i < 16; i++) {
    const w = sPick(sizes), h = sPick(sizes);
    const x = 1 + 2 * ((sRnd() * ((N - 1 - w) / 2)) | 0), y = 1 + 2 * ((sRnd() * ((N - 1 - h) / 2)) | 0);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) grid[y + j][x + k] = 0;
  }
  ELEVATOR_CELL = 5 + ((sRnd() * (N - 11)) | 0);
  for (let y = 19; y <= 23; y++) for (let x = 19; x <= 23; x++) grid[y][x] = 0; // Başlangıç odası
  for (let y = ELEVATOR_CELL - 1; y <= ELEVATOR_CELL + 1; y++) for (let x = ELEVATOR_CELL - 1; x <= ELEVATOR_CELL + 1; x++) grid[y][x] = 0;
  for (let x = 21; x <= ELEVATOR_CELL; x++) grid[21][x] = 0;
  for (let x = ELEVATOR_CELL; x <= 21; x++) grid[21][x] = 0;
  for (let y = Math.min(21, ELEVATOR_CELL); y <= Math.max(21, ELEVATOR_CELL); y++) grid[y][ELEVATOR_CELL] = 0;
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    if (grid[y][x] === 1 && (x + y) % 2 === 1 && sRnd() < 0.22) {
      if ((grid[y][x - 1] === 0 && grid[y][x + 1] === 0) || (grid[y - 1][x] === 0 && grid[y + 1][x] === 0)) grid[y][x] = 0;
    }
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x]) freeCells.push([x, y]);
}

const isWall = (x, z) => {
  const cx = Math.floor(x / CELL), cy = Math.floor(z / CELL);
  if (cx < 0 || cy < 0 || cx >= N || cy >= N) return true;
  return grid[cy][cx] === 1;
};
const cellC = c => (c + 0.5) * CELL;
function los(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz), n = Math.ceil(d / 0.7);
  for (let i = 1; i < n; i++) { const t = i / n; if (isWall(x0 + dx * t, z0 + dz * t)) return false; }
  return true;
}

let wallMesh = null, floorMesh = null, ceilMesh = null;
function buildWalls() {
  if (wallMesh) { scene.remove(wallMesh); wallMesh.geometry.dispose(); wallMesh = null; }
  if (floorMesh) { scene.remove(floorMesh); floorMesh.geometry.dispose(); floorMesh = null; }
  if (ceilMesh) { scene.remove(ceilMesh); ceilMesh.geometry.dispose(); ceilMesh = null; }

  const list = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!grid[y][x]) continue;
    const e = (xx, yy) => (xx < 0 || yy < 0 || xx >= N || yy >= N) ? 1 : grid[yy][xx];
    if (e(x - 1, y) && e(x + 1, y) && e(x, y - 1) && e(x, y + 1)) continue;
    list.push([x, y]);
  }
  wallMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL, H, CELL), wallMat, list.length);
  const o = new THREE.Object3D();
  list.forEach(([x, y], i) => { o.position.set(cellC(x), H / 2, cellC(y)); o.updateMatrix(); wallMesh.setMatrixAt(i, o.matrix); });
  wallMesh.castShadow = wallMesh.receiveShadow = true; wallMesh.frustumCulled = false;
  scene.add(wallMesh);

  floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(N * CELL, N * CELL), floorMat);
  floorMesh.rotation.x = -Math.PI / 2; floorMesh.position.set(N * CELL / 2, 0, N * CELL / 2); floorMesh.receiveShadow = true; scene.add(floorMesh);
  ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(N * CELL, N * CELL), ceilMat);
  ceilMesh.rotation.x = Math.PI / 2; ceilMesh.position.set(N * CELL / 2, H, N * CELL / 2); ceilMesh.receiveShadow = true; scene.add(ceilMesh);
}

const lamps = [];
let lampMesh = null;
const LIGHTN = 6;
const poolLights = [], poolLamp = new Array(LIGHTN).fill(-1);
for (let i = 0; i < LIGHTN; i++) { const l = new THREE.PointLight(0xffe7a0, 0, 18, 2); l.position.set(0, -50, 0); scene.add(l); poolLights.push(l); }
const hemi = new THREE.HemisphereLight(0xd8c98a, 0x3a2f12, 0.34); scene.add(hemi);
let blackout = 0;
const _c = new THREE.Color();

function buildLamps() {
  if (lampMesh) { scene.remove(lampMesh); lampMesh.geometry.dispose(); lampMesh = null; }
  lamps.length = 0;
  for (const [x, y] of freeCells) {
    if ((x + y * 3) % 4 !== 0) continue;
    const r = sRnd();
    lamps.push({ x: cellC(x), z: cellC(y), st: r < 0.65 ? 0 : r < 0.88 ? 1 : 2, ph: sRnd(0, 100), iv: r < 0.88 ? 1 : 0 });
  }
  lampMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.08, 0.7), new THREE.MeshBasicMaterial({ color: 0xffffff }), lamps.length);
  const o = new THREE.Object3D();
  lamps.forEach((l, i) => {
    o.position.set(l.x, H - 0.04, l.z); o.rotation.y = (i % 2) ? Math.PI / 2 : 0; o.updateMatrix();
    lampMesh.setMatrixAt(i, o.matrix); lampMesh.setColorAt(i, new THREE.Color(1, 0.93, 0.66));
  });
  lampMesh.frustumCulled = false; scene.add(lampMesh);
  poolLamp.fill(-1);
}

function lampVal(l, tt) {
  if (l.st === 2) return 0.06;
  if (l.st === 0) return 1;
  const s = Math.sin(tt * 7.3 + l.ph) + Math.sin(tt * 13.1 + l.ph * 3) + Math.sin(tt * 2.1 + l.ph * 5);
  return s > -0.85 ? 1 : 0.08;
}
let lightPoolT = 0;
function updateLamps(dt, tt) {
  if (!lampMesh) return;
  const gm = blackout > 0 ? 0.04 : 1;
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    if (l.st === 1 || blackout > 0 || l.iv !== 1) {
      l.iv = lampVal(l, tt) * gm;
      _c.setRGB(1 * l.iv + 0.1, 0.93 * l.iv + 0.09, 0.66 * l.iv + 0.06); lampMesh.setColorAt(i, _c);
    }
  }
  lampMesh.instanceColor.needsUpdate = true;
  lightPoolT -= dt;
  if (lightPoolT <= 0) {
    lightPoolT = 0.25;
    const cand = [];
    for (let i = 0; i < lamps.length; i++) {
      if (lamps[i].st === 2) continue;
      const d = (lamps[i].x - player.x) ** 2 + (lamps[i].z - player.z) ** 2;
      if (d < 22 * 22) cand.push([d, i]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    const want = cand.slice(0, LIGHTN).map(c => c[1]);
    for (let k = 0; k < LIGHTN; k++) if (poolLamp[k] >= 0 && !want.includes(poolLamp[k])) poolLamp[k] = -1;
    for (const w of want) if (!poolLamp.includes(w)) { const k = poolLamp.indexOf(-1); if (k >= 0) poolLamp[k] = w; }
    for (let k = 0; k < LIGHTN; k++) {
      const li = poolLamp[k];
      if (li >= 0) poolLights[k].position.set(lamps[li].x, H - 0.5, lamps[li].z); else poolLights[k].position.y = -50;
    }
  }
  for (let k = 0; k < LIGHTN; k++) { const li = poolLamp[k]; poolLights[k].intensity = li >= 0 ? 1.15 * lamps[li].iv : 0; }
}

let elevator = null, elevatorRing = null, poolWaterMesh = null, floorDecor = null;
const poolCreatures = [], poolNoiseEvents = [];
let subLevel = 0, stairPoints = [], fallZones = [], archiveBooks = [], gasZones = [], gasT = 0, fallCooldown = 0, gasExposure = 0, gasDamageT = 0;
const floorSeed = () => (currentMapSeed + night * 7919 + subLevel * 104729) >>> 0;
function signalPoolNoise(x, z, strength, life) {
  poolNoiseEvents.push({ x, z, strength, life: life || 2.4 });
}
function buildFloorDetails() {
  if (poolWaterMesh) { scene.remove(poolWaterMesh); poolWaterMesh.geometry.dispose(); poolWaterMesh.material.dispose(); poolWaterMesh = null; }
  if (floorDecor) { scene.remove(floorDecor); floorDecor = null; }
  if (!FLOORS[night - 1].water) return;
  const cells = freeCells.filter(([x,z]) => !(x >= ELEVATOR_CELL - 1 && x <= ELEVATOR_CELL + 1 && z >= ELEVATOR_CELL - 1 && z <= ELEVATOR_CELL + 1));
  const geo = new THREE.PlaneGeometry(CELL, CELL);
  const mat = new THREE.MeshStandardMaterial({ color: 0x39c9d8, transparent: true, opacity: .27, roughness: .18, metalness: .25, emissive: 0x07313a, depthWrite: false });
  poolWaterMesh = new THREE.InstancedMesh(geo, mat, cells.length);
  const obj = new THREE.Object3D();
  cells.forEach(([x,z], i) => { obj.position.set(cellC(x), .035, cellC(z)); obj.rotation.x = -Math.PI / 2; obj.updateMatrix(); poolWaterMesh.setMatrixAt(i, obj.matrix); });
  poolWaterMesh.frustumCulled = false; scene.add(poolWaterMesh);
}
function buildFloorDecor() {
  if (floorDecor) scene.remove(floorDecor);
  poolCreatures.length = 0;
  poolNoiseEvents.length = 0;
  stairPoints = []; fallZones = []; archiveBooks = []; gasZones = [];
  graffitiTextures.forEach(t => t.dispose()); graffitiTextures.length = 0;
  floorDecor = new THREE.Group();
  const floor = FLOORS[night - 1];
  if (night === 1) {
    const panel = new THREE.MeshStandardMaterial({ color: 0x857545, roughness: .92 });
    const desk = new THREE.MeshStandardMaterial({ color: 0x403a2b, roughness: .78 });
    for (let i = 31; i < freeCells.length; i += 109) {
      const [x,z] = freeCells[i];
      if ((Math.abs(x - 21) < 5 && Math.abs(z - 21) < 5) || (Math.abs(x - ELEVATOR_CELL) < 2 && Math.abs(z - ELEVATOR_CELL) < 2)) continue;
      const divider = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.55, .12), panel); divider.position.set(cellC(x), .78, cellC(z)); divider.rotation.y = ((x + z) % 2) * Math.PI / 2; floorDecor.add(divider);
      const table = new THREE.Mesh(new THREE.BoxGeometry(.9, .12, .55), desk); table.position.set(cellC(x) + .4, .78, cellC(z)); floorDecor.add(table);
    }
  } else if (floor.water) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xc3e5e8, roughness: .25, metalness: .12 });
    const basinMat = new THREE.MeshStandardMaterial({ color: 0x167e91, roughness: .2, metalness: .28, emissive: 0x062b36 });
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xb8e2e4, roughness: .22, metalness: .18 });
    for (let i = 13; i < freeCells.length; i += 83) {
      const [x,z] = freeCells[i];
      if ((Math.abs(x - 21) < 5 && Math.abs(z - 21) < 5) || (Math.abs(x - ELEVATOR_CELL) < 2 && Math.abs(z - ELEVATOR_CELL) < 2)) continue;
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,H,8), mat); prop.position.set(cellC(x),H/2,cellC(z)); floorDecor.add(prop);
    }
    const poolCells = freeCells.filter(([x,z]) => Math.abs(x - 21) + Math.abs(z - 21) > 8 && Math.hypot(x - ELEVATOR_CELL, z - ELEVATOR_CELL) > 5 && !isWall(cellC(x) - 1.45, cellC(z)) && !isWall(cellC(x) + 1.45, cellC(z)) && !isWall(cellC(x), cellC(z) - 1.45) && !isWall(cellC(x), cellC(z) + 1.45));
    const chosen = [];
    for (let i = 0; i < poolCells.length && chosen.length < 5; i += Math.max(1, Math.floor(poolCells.length / 5))) {
      const [x,z] = poolCells[i];
      if (chosen.some(p => Math.hypot(p.x - x, p.z - z) < 6)) continue;
      chosen.push({ x, z });
    }
    for (const p of chosen) {
      const px = cellC(p.x), pz = cellC(p.z);
      fallZones.push({ x: px, z: pz, r: 1.5, kind: 'pool' });
      const abyss = new THREE.Mesh(new THREE.CircleGeometry(1.42,12),new THREE.MeshBasicMaterial({color:0x020b10})); abyss.rotation.x=-Math.PI/2; abyss.position.set(px,.09,pz); floorDecor.add(abyss);
      const basin = new THREE.Mesh(new THREE.BoxGeometry(3.45, .045, 3.45), basinMat); basin.position.set(px, .055, pz); floorDecor.add(basin);
      for (const [sx,sz,w,d] of [[0,-1,3.6,.14],[0,1,3.6,.14],[-1,0,.14,3.6],[1,0,.14,3.6]]) {
        const lip = new THREE.Mesh(new THREE.BoxGeometry(w,.14,d), lipMat); lip.position.set(px + sx * 1.77,.105,pz + sz * 1.77); floorDecor.add(lip);
      }
      const swimmer = new THREE.Group();
      const swimmerMat = new THREE.MeshStandardMaterial({ color: 0x12343c, roughness: .28, metalness: .35, emissive: 0x06252b });
      const body = new THREE.Mesh(new THREE.SphereGeometry(.43,12,10), swimmerMat);
      body.scale.set(1.9,.48,.62); swimmer.add(body);
      const finMat = new THREE.MeshStandardMaterial({ color: 0x2f9ca4, roughness: .3, metalness: .2 });
      for (const side of [-1,1]) { const fin = new THREE.Mesh(new THREE.ConeGeometry(.2,.65,5), finMat); fin.rotation.z = side * Math.PI / 2; fin.position.set(side * .32,-.06,.08); swimmer.add(fin); }
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.38), new THREE.MeshBasicMaterial({ color: 0x8effff })); eyes.position.set(.7,.08,.02); swimmer.add(eyes);
      swimmer.position.set(px,.3,pz); floorDecor.add(swimmer);
      poolCreatures.push({ group: swimmer, material: swimmerMat, x: px, z: pz, homeX: px, homeZ: pz, phase: rnd(0, 6.28), alert: 0, heading: rnd(0, 6.28), targetX: px, targetZ: pz });
    }
  } else if (night === 3) {
    const bed = new THREE.MeshStandardMaterial({ color: 0xb9c3b9, metalness: .55, roughness: .45 });
    const pad = new THREE.MeshStandardMaterial({ color: 0xd9e3d8, roughness: .9 });
    for (let i = 17; i < freeCells.length; i += 97) {
      const [x,z] = freeCells[i];
      if ((Math.abs(x - 21) < 5 && Math.abs(z - 21) < 5) || (Math.abs(x - ELEVATOR_CELL) < 2 && Math.abs(z - ELEVATOR_CELL) < 2)) continue;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.7,.18,.82), bed); base.position.set(cellC(x),.48,cellC(z)); floorDecor.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.55,.12,.72), pad); top.position.set(cellC(x),.62,cellC(z)); floorDecor.add(top);
    }
  } else if (night === 4) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x3c2020, roughness: .85 });
    for (let i = 9; i < freeCells.length; i += 71) {
      const [x,z] = freeCells[i];
      if ((Math.abs(x - 21) < 5 && Math.abs(z - 21) < 5) || (Math.abs(x - ELEVATOR_CELL) < 2 && Math.abs(z - ELEVATOR_CELL) < 2)) continue;
      const prop = new THREE.Mesh(new THREE.BoxGeometry(.55,2.4,2.1), mat); prop.position.set(cellC(x),1.2,cellC(z)); floorDecor.add(prop);
    }
  } else if (night === 5) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x9b5c31, metalness: .72, roughness: .32 });
    for (let i = 23; i < freeCells.length; i += 79) {
      const [x,z] = freeCells[i];
      if ((Math.abs(x - 21) < 5 && Math.abs(z - 21) < 5) || (Math.abs(x - ELEVATOR_CELL) < 2 && Math.abs(z - ELEVATOR_CELL) < 2)) continue;
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2.8,8), mat); prop.position.set(cellC(x),1.4,cellC(z)); floorDecor.add(prop);
    }
    for (let i = 29; i < freeCells.length; i += 173) {
      const [x,z] = freeCells[i], px = cellC(x), pz = cellC(z);
      const pipeMat=mat.clone();
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,3.2,7), pipeMat); pipe.position.set(px,1.65,pz); floorDecor.add(pipe);
      const cloud=new THREE.Group();
      for(let n=0;n<4;n++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.45+n*.13,7,5),new THREE.MeshBasicMaterial({color:0xc6e2b0,transparent:true,opacity:.13,depthWrite:false})); puff.position.set((n-1.5)*.38,.15+(n%2)*.55,0); cloud.add(puff);}
      cloud.position.set(px,0,pz); cloud.visible=false; floorDecor.add(cloud);
      gasZones.push({ x:px, z:pz, phase:(x*13+z*7)%10, active:false, cloud, pipe });
    }
  }
  // Her alt katta iki merdiven bulunur; üst ve alt kotlar ayrı, tohumlanmış haritalardır.
  const stairCells = freeCells.filter(([x,z]) => Math.abs(x-21)+Math.abs(z-21)>12 && Math.hypot(x-ELEVATOR_CELL,z-ELEVATOR_CELL)>5);
  for (let i=0; i<stairCells.length && stairPoints.length<2; i+=Math.max(1,Math.floor(stairCells.length/2))) {
    const [x,z] = stairCells[i], px=cellC(x), pz=cellC(z), dir=stairPoints.length ? -1 : 1;
    for(let n=0;n<6;n++) { const step=new THREE.Mesh(new THREE.BoxGeometry(1.25,.18,.42),new THREE.MeshStandardMaterial({color:0x55504a,roughness:.9})); step.position.set(px, .09+n*.13, pz+(n-2.5)*.34); floorDecor.add(step); }
    const marker=new THREE.Mesh(new THREE.BoxGeometry(.7,.12,.12),new THREE.MeshBasicMaterial({color:dir>0?0x7effb0:0x71cfff})); marker.position.set(px,.9,pz-1.25); floorDecor.add(marker);
    stairPoints.push({x:px,z:pz,dir});
  }
  if (night === 3) {
    const cells=freeCells.filter(([x,z])=>Math.abs(x-21)+Math.abs(z-21)>14 && Math.hypot(x-ELEVATOR_CELL,z-ELEVATOR_CELL)>6);
    for(let i=18;i<cells.length;i+=211) { const [x,z]=cells[i]; fallZones.push({x:cellC(x),z:cellC(z),r:1.05,kind:'hospital'}); }
    for(const hole of fallZones.filter(h=>h.kind==='hospital')) { const pit=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),new THREE.MeshBasicMaterial({color:0x030609})); pit.rotation.x=-Math.PI/2; pit.position.set(hole.x,.012,hole.z); floorDecor.add(pit); }
  }
  if (night === 4) {
    const cells=freeCells.filter(([x,z])=>Math.abs(x-21)+Math.abs(z-21)>14 && Math.hypot(x-ELEVATOR_CELL,z-ELEVATOR_CELL)>7);
    if(cells.length) { const [x,z]=cells[(cells.length*.62)|0]; archiveBooks.push({x:cellC(x),z:cellC(z),open:false}); const book=new THREE.Mesh(new THREE.BoxGeometry(.22,.42,.12),new THREE.MeshBasicMaterial({color:0xffb64d})); book.position.set(cellC(x),1.35,cellC(z)); floorDecor.add(book); }
  }
  addGraffitiHints();
  scene.add(floorDecor);
}
function updatePoolCreatures(dt) {
  for (let i = poolNoiseEvents.length - 1; i >= 0; i--) {
    poolNoiseEvents[i].life -= dt;
    if (poolNoiseEvents[i].life <= 0) poolNoiseEvents.splice(i, 1);
  }
  for (const creature of poolCreatures) {
    let source = null, nearest = Infinity;
    for (const noise of poolNoiseEvents) {
      const d = Math.hypot(noise.x - creature.x, noise.z - creature.z);
      if (d < noise.strength && d < nearest) { source = noise; nearest = d; }
    }
    if (player.noise > .6) {
      const radius = player.crouching ? 5 : player.running ? 22 : 10;
      const d = Math.hypot(player.x - creature.x, player.z - creature.z);
      if (d < radius && d < nearest) { source = { x: player.x, z: player.z }; nearest = d; }
    }
    for (const id in NET.remotePlayers) {
      const rp = NET.remotePlayers[id];
      if (!rp || (!rp.running && Math.hypot(rp.targetX - rp.curX, rp.targetZ - rp.curZ) < .22)) continue;
      const d = Math.hypot(rp.curX - creature.x, rp.curZ - creature.z);
      const radius = rp.targetCrouch > .5 ? 5 : rp.running ? 22 : 11;
      if (d < radius && d < nearest) { source = { x: rp.curX, z: rp.curZ }; nearest = d; }
    }
    if (source) {
      creature.alert = 3.5;
      creature.targetX = source.x; creature.targetZ = source.z;
    }
    creature.phase += dt * (creature.alert > 0 ? 5 : 1.8);
    if (creature.alert > 0) {
      creature.alert = Math.max(0, creature.alert - dt);
      const dx = creature.targetX - creature.x, dz = creature.targetZ - creature.z;
      const d = Math.hypot(dx, dz);
      if (d > .5) {
        const nx = creature.x + dx / d * Math.min(dt * 1.25, d);
        const nz = creature.z + dz / d * Math.min(dt * 1.25, d);
        if (Math.hypot(nx - creature.homeX, nz - creature.homeZ) < 1.15) { creature.x = nx; creature.z = nz; }
      }
      creature.group.rotation.y = Math.atan2(dx, dz);
    } else {
      creature.group.rotation.y += Math.sin(creature.phase * .3) * dt * .12;
      const nx = creature.x + Math.cos(creature.phase) * dt * .12;
      const nz = creature.z + Math.sin(creature.phase * .8) * dt * .12;
      if (Math.hypot(nx - creature.homeX, nz - creature.homeZ) < .85) { creature.x = nx; creature.z = nz; }
    }
    creature.group.position.set(creature.x, .26 + Math.sin(creature.phase) * .045, creature.z);
    creature.group.rotation.z = Math.sin(creature.phase * .7) * .08;
    creature.material.emissiveIntensity = creature.alert > 0 ? 2.2 : .45;
  }
}
const graffitiTextures = [];
function addGraffitiHints() {
  const messages = [
    ['OK / ASANSÖR', 'LAMBALARI TAKİP ET'],
    ['SESSİZ OL', 'SU SESİ DUYAR'],
    ['ACİL ÇIKIŞ', 'İLAÇ ODASINI GEÇ'],
    ['RAF 09', 'ARKA KORİDOR →'],
    ['JENERATÖR', 'BORU HATTINI İZLE']
  ][night - 1] || ['ÇIKIŞ', 'OKLARI İZLE'];
  const candidates = freeCells.filter(([x,z]) => Math.abs(x - 21) + Math.abs(z - 21) > 7 && Math.hypot(x - ELEVATOR_CELL, z - ELEVATOR_CELL) > 3);
  const walls = [[0,-1,0],[0,1,Math.PI],[-1,0,-Math.PI/2],[1,0,Math.PI/2]];
  let placed = 0;
  for (let i = Math.floor(candidates.length / 7); i < candidates.length && placed < 4; i += Math.max(1, Math.floor(candidates.length / 4))) {
    const [cx,cz] = candidates[i];
    const side = walls.find(([dx,dz]) => isWall(cellC(cx + dx), cellC(cz + dz)));
    if (!side) continue;
    const [dx,dz,rot] = side, c = mkCanvas(512,256), g = c.getContext('2d');
    const accent = night === 2 ? '#69f5ff' : night === 3 ? '#d7f3ff' : night === 4 ? '#ff705b' : night === 5 ? '#ffad62' : '#e8d66b';
    g.font = 'bold 48px sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(8,10,12,.9)'; g.lineWidth = 15; g.strokeText(messages[0],256,103);
    g.fillStyle = accent; g.shadowColor = accent; g.shadowBlur = 12; g.fillText(messages[0],256,103); g.shadowBlur = 0;
    const pointsEast = (cellC(ELEVATOR_CELL)-cellC(cx))*Math.cos(rot) - (cellC(ELEVATOR_CELL)-cellC(cz))*Math.sin(rot) > 0;
    g.font = 'bold 38px sans-serif'; g.strokeStyle = 'rgba(8,10,12,.9)'; g.lineWidth = 13; g.strokeText(`${pointsEast ? '→' : '←'}  ${messages[1]}`,256,177);
    g.fillStyle = '#f3eee0'; g.fillText(`${pointsEast ? '→' : '←'}  ${messages[1]}`,256,177);
    for (let n = 0; n < 20; n++) { const x = 26 + Math.random()*460, y = 26 + Math.random()*204; g.fillStyle = accent; g.globalAlpha = .25; g.fillRect(x,y,2+Math.random()*5,2+Math.random()*5); }
    g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; graffitiTextures.push(tex);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.65,.82), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    sign.position.set(cellC(cx) + dx * 1.96, 1.9, cellC(cz) + dz * 1.96); sign.rotation.y = rot; floorDecor.add(sign); placed++;
  }
}
function buildElevator() {
  if (elevator) scene.remove(elevator);
  elevator = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x555b60, metalness: .8, roughness: .3, emissive: 0x152229 });
  const glow = new THREE.MeshBasicMaterial({ color: 0x42e8ff });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, .12, 2.8), metal); floor.position.y = .12; elevator.add(floor);
  for (const [x,z] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.8, .12), metal); post.position.set(x,1.45,z); elevator.add(post);
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,.08), glow); sign.position.set(0,2.7,-1.36); elevator.add(sign);
  elevator.position.set(cellC(ELEVATOR_CELL), 0, cellC(ELEVATOR_CELL)); scene.add(elevator);
  elevatorRing = new THREE.Mesh(new THREE.TorusGeometry(2.35,.045,8,48), new THREE.MeshBasicMaterial({ color: 0x48dfff }));
  elevatorRing.rotation.x = Math.PI/2; elevatorRing.position.set(cellC(ELEVATOR_CELL),.06,cellC(ELEVATOR_CELL)); scene.add(elevatorRing);
}

function applyFloorTheme() {
  const f = FLOORS[night - 1] || FLOORS[0];
  wallMat.map = levelWallMaps[night - 1] || levelWallMaps[0];
  wallMat.bumpMap = null;
  floorMat.map = levelFloorMaps[night - 1] || levelFloorMaps[0];
  floorMat.bumpMap = null;
  ceilMat.map = levelFloorMaps[night - 1] || levelFloorMaps[0];
  wallMat.needsUpdate = floorMat.needsUpdate = ceilMat.needsUpdate = true;
  wallMat.color.setHex(0xffffff); floorMat.color.setHex(0xffffff); ceilMat.color.setHex(0xffffff);
  scene.background.setHex(f.sky); scene.fog.color.setHex(f.fog);
  scene.fog.density = f.water ? .065 : night === 3 ? .055 : .045;
  hemi.color.setHex(f.water ? 0x72dce8 : f.wall);
  hemi.groundColor.setHex(f.floor);
  const lampColor = new THREE.Color(night === 2 ? 0x75edff : night === 3 ? 0xc7e9ff : night === 4 ? 0xff8060 : night === 5 ? 0xffad62 : 0xffe7a0);
  for (const light of poolLights) light.color.copy(lampColor);
  if (lampMesh && lampMesh.instanceColor) {
    for (let i = 0; i < lamps.length; i++) lampMesh.setColorAt(i, lampColor);
    lampMesh.instanceColor.needsUpdate = true;
  }
}

function rebuildWorld(seed, gridStr, elevatorCell) {
  exploredCells.fill(0);
  clearSprayMarks();
  if (gridStr) {
    if (seed !== undefined) setSeed(seed);
    importGrid(gridStr, elevatorCell);
  } else {
    genLevel(seed);
  }
  buildWalls();
  buildLamps();
  applyFloorTheme();
  buildFloorDetails();
  buildFloorDecor();
  buildElevator();
  computeField();
}

function changeSublevel(next, reason, sync=true) {
  if (next < -2 || next > 2 || state !== 'playing') { toast('Bu yönde başka kat yok.'); return false; }
  if (NET.active && !NET.isHost) { toast('Alt kat geçişini oda sahibi başlatabilir.'); return false; }
  subLevel = next;
  const seed = floorSeed();
  rebuildWorld(seed);
  clearPickups();
  for (const m of monsters.slice()) removeMonster(m);
  respawnQ.length=0;
  player.x=cellC(21); player.z=cellC(21); player.y=0; player.vy=0; player.vx=player.vz=0; player.onGround=true;
  computeField(); spawnPickups(seed + night*1000);
  if(!NET.active || NET.isHost) for(let i=0;i<Math.min(3,cfgN().max);i++) trySpawn(pick(cfgN().types));
  if(sync && NET.active) NET.broadcast({type:'sublevel_change',sublevel:next,seed,grid:exportGrid(),elevatorCell:ELEVATOR_CELL,reason});
  toast(reason === 'fall' ? 'Düşüş! Başka bir alt kata yuvarlandın.' : `Merdivenlerden ${next>0?'yukarı':'aşağı'} indin. Kat ${night} · ${next>0?'+':''}${next}` ,3000);
  return true;
}
function startSublevelTransition(next, reason) {
  if(NET.active&&!NET.isHost) { toast('Alt kat geçişini oda sahibi başlatabilir.'); return false; }
  if(next < -2 || next > 2) { toast('Bu yönde başka kat yok.'); return false; }
  const title=reason==='fall'?'DÜŞÜYORSUN':`KAT ${night} · ALT KAT ${next>0?'+':''}${next}`;
  showTransition([title,reason==='fall'?'Aşağıdan bir ses yankılanıyor…':'Merdiven boşluğuna giriyorsun…'],650,()=>{
    state='playing'; changeSublevel(next,reason);
    if(document.pointerLockElement!==canvas) pauseGame();
  });
  return true;
}

/* El feneri */
const flash = new THREE.SpotLight(0xfff1cc, 2.8, 36, Math.PI / 7, 0.55, 1.4);
flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); flash.shadow.camera.near = 0.25; flash.shadow.camera.far = 36; flash.shadow.bias = -0.0008;
camera.add(flash); camera.add(flash.target); flash.target.position.set(0, 0, -1);
const camFill = new THREE.PointLight(0xffe9b0, 0.12, 3); camera.add(camFill);

/* ================= SES MOTORU ================= */
const AU = {
  ctx: null, master: null, dry: null, wet: null, noise: null, ready: false, drone: null, dis: null, hum: null,
  init() {
    if (this.ready) { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = this.ctx = new C();
    this.master = ctx.createGain(); this.master.gain.value = settings.volume;
    const comp = ctx.createDynamicsCompressor(); this.master.connect(comp); comp.connect(ctx.destination);
    this.dry = ctx.createGain(); this.dry.connect(this.master);
    const conv = ctx.createConvolver();
    const len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2); }
    conv.buffer = ir; this.wet = ctx.createGain(); this.wet.connect(conv);
    const wo = ctx.createGain(); wo.gain.value = 0.5; conv.connect(wo); wo.connect(this.master);
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.ready = true; this.ambience();
  },
  setVol(v) { if (this.master) this.master.gain.value = v; },
  out(node, wet, pos) {
    let src = node;
    if (pos && this.ctx) {
      const p = this.ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 3; p.rolloffFactor = 1.3; p.maxDistance = 90;
      if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = 1.4; p.positionZ.value = pos.z; } else p.setPosition(pos.x, 1.4, pos.z);
      node.connect(p); src = p;
    }
    src.connect(this.dry);
    if (wet > 0 && this.wet) { const s = this.ctx.createGain(); s.gain.value = wet; src.connect(s); s.connect(this.wet); }
  },
  burst(o) {
    if (!this.ready) return; const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.freq || 800, t0); f.Q.value = o.q || 0.7;
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t0 + o.dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(o.gain || 0.3, t0 + (o.atk || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    s.connect(f); f.connect(g); this.out(g, o.wet === undefined ? 0.25 : o.wet, o.pos);
    s.start(t0, Math.random() * 1.5, o.dur + 0.05);
  },
  tone(o) {
    if (!this.ready) return; const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
    const os = c.createOscillator(); os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, t0); if (o.fEnd) os.frequency.exponentialRampToValueAtTime(o.fEnd, t0 + o.dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(o.gain || 0.3, t0 + (o.atk || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    let n = os;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; os.connect(f); n = f; }
    n.connect(g); this.out(g, o.wet === undefined ? 0.25 : o.wet, o.pos);
    os.start(t0); os.stop(t0 + o.dur + 0.1);
  },
  step(run) { this.burst({ dur: .09, freq: run ? 650 : 420, gain: run ? .22 : .13, wet: .3 }); this.tone({ f: 70, fEnd: 40, dur: .1, gain: run ? .18 : .10, wet: .1 }); },
  knifeSwish() { this.burst({ dur: .18, type: 'bandpass', freq: 900, freqEnd: 2600, q: 3, gain: .35, atk: .02, wet: .1 }); },
  pistol() {
    this.burst({ dur: .32, freq: 2800, freqEnd: 150, gain: .95, wet: .3 });
    this.tone({ f: 160, fEnd: 45, dur: .25, gain: .8, wet: .2 });
  },
  shotgun() {
    this.burst({ dur: .65, freq: 2400, freqEnd: 140, gain: 1.0, wet: .5 });
    this.tone({ f: 90, fEnd: 24, dur: .55, gain: .9, wet: .4 });
    this.burst({ dur: .07, type: 'bandpass', freq: 1800, gain: .35, delay: .52 });
    this.burst({ dur: .07, type: 'bandpass', freq: 1400, gain: .35, delay: .68 });
  },
  m4a1() {
    this.burst({ dur: .24, freq: 3200, freqEnd: 180, gain: .9, wet: .3 });
    this.tone({ f: 140, fEnd: 48, dur: .18, gain: .7, wet: .2 });
    this.burst({ dur: .04, type: 'highpass', freq: 4000, gain: .3, delay: .08 });
  },
  smg() {
    this.burst({ dur: .16, freq: 3600, freqEnd: 220, gain: .75, wet: .25 });
    this.tone({ f: 180, fEnd: 60, dur: .12, gain: .6, wet: .15 });
  },
  reloadMagOut() { this.burst({ dur: .08, type: 'bandpass', freq: 1200, gain: .35, wet: .1 }); },
  reloadMagIn() { this.burst({ dur: .1, type: 'lowpass', freq: 900, gain: .5, wet: .15 }); this.tone({ f: 120, fEnd: 50, dur: .12, gain: .4 }); },
  reloadSlide() { this.burst({ dur: .06, type: 'highpass', freq: 2800, gain: .4, wet: .1 }); this.burst({ dur: .07, type: 'bandpass', freq: 1600, gain: .45, delay: .08 }); },
  coin() { [587, 784, 988].forEach((f, i) => this.tone({ f, dur: .2, gain: .18, delay: i * .06, wet: .2 })); },
  hitMarker() { this.burst({ dur: .04, type: 'highpass', freq: 3500, gain: .3, wet: .05 }); },
  monsterPain(pos) {
    this.tone({ f: 220, fEnd: 80, dur: .35, type: 'sawtooth', gain: .6, lp: 800, pos, wet: .3 });
    this.burst({ dur: .3, type: 'bandpass', freq: 1500, gain: .4, pos, wet: .3 });
  },
  hit() { this.burst({ dur: .18, freq: 700, gain: .55, wet: .15 }); this.tone({ f: 110, fEnd: 40, dur: .25, gain: .5, wet: .1 }); },
  hurt() { this.tone({ f: 140, fEnd: 55, dur: .4, type: 'sawtooth', gain: .35, lp: 600, wet: .2 }); this.burst({ dur: .3, freq: 500, gain: .4 }); },
  pickup() { this.tone({ f: 520, fEnd: 880, dur: .22, gain: .22, wet: .1 }); },
  click() { this.burst({ dur: .04, type: 'highpass', freq: 2500, gain: .25, wet: .05 }); },
  empty() { this.burst({ dur: .05, type: 'bandpass', freq: 1200, gain: .25, wet: .05 }); },
  growl(pos, p) { this.tone({ f: 85 * (p || 1), fEnd: 52 * (p || 1), dur: 1.4, type: 'sawtooth', gain: .55, lp: 380, trem: 16, pos, wet: .5 }); },
  screech(pos) {
    this.tone({ f: 600, fEnd: 1500, dur: .9, type: 'sawtooth', gain: .45, lp: 3000, trem: 30, pos, wet: .6 });
    this.burst({ dur: .9, type: 'bandpass', freq: 2500, q: 3, gain: .35, pos, wet: .5 });
  },
  mstep(pos) { this.burst({ dur: .12, freq: 220, gain: .6, pos, wet: .35 }); this.tone({ f: 55, fEnd: 35, dur: .15, gain: .5, pos, wet: .2 }); },
  whisper() {
    if (!this.ready) return; const c = this.ctx, t0 = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9;
    f.frequency.setValueAtTime(rnd(1200, 2600), t0); f.frequency.linearRampToValueAtTime(rnd(900, 3200), t0 + 1.6);
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.16, t0 + .5); g.gain.linearRampToValueAtTime(.0001, t0 + 1.7);
    s.connect(f); f.connect(g); this.out(g, .5); s.start(t0, Math.random(), 1.8);
  },
  heart() { this.tone({ f: 58, fEnd: 38, dur: .14, gain: .7, wet: .05 }); this.tone({ f: 54, fEnd: 36, dur: .14, gain: .5, delay: .19, wet: .05 }); },
  boom() { this.tone({ f: 55, fEnd: 22, dur: 2.6, gain: .8, wet: .7 }); this.burst({ dur: 2, freq: 300, freqEnd: 60, gain: .5, wet: .7 }); },
  lose() { this.tone({ f: 200, fEnd: 30, dur: 2.8, type: 'sawtooth', gain: .5, lp: 500, wet: .8 }); this.burst({ dur: 1.2, freq: 3000, freqEnd: 100, gain: .6, wet: .6 }); },
  win() { [392, 494, 587, 784].forEach((f, i) => this.tone({ f, dur: 1.8, gain: .2, delay: i * .06, wet: .8 })); },
  ambience() {
    const c = this.ctx;
    const hum = c.createGain(); hum.gain.value = .05; this.hum = hum;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 100;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = 2.5; o1.connect(bp); bp.connect(hum);
    const dr = c.createGain(); dr.gain.value = .07; this.drone = dr;
    [55, 56.4, 82.5].forEach(f => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = .5; o.connect(g); g.connect(dr); o.start(); });
    dr.connect(this.dry);
    const di = c.createGain(); di.gain.value = 0; this.dis = di;
    [311.1, 329.6, 466.2].forEach(f => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = .3; o.connect(g); g.connect(di); o.start(); });
    di.connect(this.dry);
    o1.start();
  },
  listener(x, z, fx, fz) {
    if (!this.ready || !this.ctx) return; const L = this.ctx.listener;
    if (L.positionX) { L.positionX.value = x; L.positionY.value = EYE_STAND; L.positionZ.value = z; L.forwardX.value = fx; L.forwardY.value = 0; L.forwardZ.value = fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else { L.setPosition(x, EYE_STAND, z); L.setOrientation(fx, 0, fz, 0, 1, 0); }
  },
};

/* ================= OYUNCU DURUMU ================= */
let state = 'menu', prevScreen = 'menu', night = 1, nightT = 0, T = 0, trToken = 0;
const player = {
  x: cellC(21), z: cellC(21), y: 0, vy: 0, vx: 0, vz: 0, yaw: 0, pitch: 0,
  hp: 100, psy: 100, stamina: 100, staminaWait: 0, staminaExhausted: false, onGround: true, running: false, crouching: false, eyeY: EYE_STAND
};
let flashOn = true, eq = 0, atk = null, cd = 0, flashCd = 0, shake = 0, bobT = 0, stepAcc = 0, calm = 0, spawnT = 8, fieldT = 0;
const hasWeapon = [true, false, false, false, false, false]; // Yeni oyunda el feneri ve tabanca verilir.
let lastHeart = 0, whisperT = rnd(12, 25), distantT = rnd(8, 16), growlT = rnd(12, 22), hitmarkerT = 0;
const keys = {};
let mouseHeld = false;
let rosterOpen = false;
const cfgN = () => NIGHTS[night - 1];

const weaponState = [
  { mag: 1, reserve: 1 },
  { mag: 1, reserve: 1 },
  { mag: 12, reserve: 48 },
  { mag: 7, reserve: 28 },
  { mag: 30, reserve: 90 },
  { mag: 45, reserve: 135 },
];
let reloading = null;
let inspecting = null;

const field = new Int16Array(N * N).fill(-1);
const D1 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const fieldAt = (cx, cy) => (cx < 0 || cy < 0 || cx >= N || cy >= N) ? -1 : field[cy * N + cx];
function computeField() {
  if (typeof field === 'undefined' || typeof player === 'undefined' || !field || !player) return;
  field.fill(-1);
  const sx = clamp(Math.floor(player.x / CELL), 0, N - 1), sy = clamp(Math.floor(player.z / CELL), 0, N - 1);
  const q = [sx + sy * N]; field[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const cx = q[h] % N, cy = (q[h] / N) | 0, v = field[q[h]];
    for (const [dx, dy] of D1) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || grid[ny][nx] || field[ny * N + nx] >= 0) continue;
      field[ny * N + nx] = v + 1; q.push(ny * N + nx);
    }
  }
}
function fwdVec() { return [-Math.sin(player.yaw), -Math.cos(player.yaw)]; }

/* ================= 3D KAN PARÇACIKLARI ================= */
const bloodParticles = [];
const bloodGeo = new THREE.BoxGeometry(0.04, 0.04, 0.04);
const bloodMat = new THREE.MeshBasicMaterial({ color: 0x8a0303 });
function spawnBlood(x, y, z, count) {
  for (let i = 0; i < (count || 8); i++) {
    const m = new THREE.Mesh(bloodGeo, bloodMat);
    m.position.set(x + rnd(-.1, .1), y + rnd(-.1, .1), z + rnd(-.1, .1));
    const vel = new THREE.Vector3(rnd(-2, 2), rnd(1, 3.5), rnd(-2, 2));
    scene.add(m);
    bloodParticles.push({ m, vel, life: rnd(0.4, 0.8) });
  }
}
function updateBlood(dt) {
  for (let i = bloodParticles.length - 1; i >= 0; i--) {
    const p = bloodParticles[i];
    p.life -= dt;
    p.vel.y -= 9.8 * dt;
    p.m.position.addScaledVector(p.vel, dt);
    if (p.life <= 0 || p.m.position.y <= 0.02) {
      scene.remove(p.m);
      bloodParticles.splice(i, 1);
    }
  }
}

/* ================= CANAVARLAR ================= */
const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(0.5, 12, 10), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const monsters = [], respawnQ = [];

function limb(len, w, x, y, mat) {
  const p = new THREE.Group(); p.position.set(x, y, 0);
  const m = new THREE.Mesh(BOX, mat); m.scale.set(w, len, w); m.position.y = -len / 2; p.add(m); return p;
}

function buildMonster(type) {
  const P = {
    stalker: { leg: 1.15, tor: .95, tw: .42, arm: 1.45, aw: .09, head: .32, lean: .14, eye: 0xffe135, hp: 80, scale: 1.0 },
    lurker:  { leg: .70,  tor: .75, tw: .65, arm: 1.35, aw: .15, head: .34, lean: .85, eye: 0xff1100, hp: 160, scale: 1.1 },
    watcher: { leg: 1.5,  tor: 1.3, tw: .28, arm: 1.9,  aw: .06, head: .26, lean: 0,   eye: 0xffffff, hp: 50, scale: 1.15 },
    brute:   { leg: 1.3,  tor: 1.6, tw: .95, arm: 1.7,  aw: .28, head: .48, lean: .25, eye: 0xd946ef, hp: 350, scale: 1.55 },
    hollow:  { leg: 1.5, tor: 1.0, tw: .22, arm: 1.8, aw: .055, head: .18, lean: .5, eye: 0xffd36a, hp: 95, scale: 1.1 },
    drowned: { leg: .75, tor: .85, tw: .72, arm: 1.5, aw: .13, head: .42, lean: .75, eye: 0x42efff, hp: 190, scale: 1.18 },
    surgeon: { leg: 1.25, tor: 1.15, tw: .48, arm: 1.55, aw: .12, head: .38, lean: .12, eye: 0xff2338, hp: 145, scale: 1.05 },
    archivist:{ leg: 1.05, tor: 1.45, tw: .8, arm: 1.45, aw: .18, head: .3, lean: .3, eye: 0xff692e, hp: 230, scale: 1.22 },
    furnace: { leg: 1.25, tor: 1.5, tw: .9, arm: 1.65, aw: .25, head: .4, lean: .2, eye: 0xff5a12, hp: 310, scale: 1.4 }
  }[type];

  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x010101, transparent: true, opacity: 0 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: P.eye, transparent: true, opacity: 0, fog: false });
  const bloodMatMonster = new THREE.MeshBasicMaterial({ color: 0x660000, transparent: true, opacity: 0 });
  const g = new THREE.Group();
  g.scale.set(P.scale, P.scale, P.scale);

  const legL = limb(P.leg, P.aw * 1.3, -P.tw * .28, P.leg, bodyMat);
  const legR = limb(P.leg, P.aw * 1.3, P.tw * .28, P.leg, bodyMat);
  const tor = new THREE.Group(); tor.position.y = P.leg; tor.rotation.x = P.lean;
  const tm = new THREE.Mesh(BOX, bodyMat); tm.scale.set(P.tw, P.tor, .32); tm.position.y = P.tor / 2; tor.add(tm);

  if (['brute', 'lurker', 'drowned', 'furnace'].includes(type)) {
    const spine = new THREE.Mesh(BOX, bloodMatMonster);
    spine.scale.set(P.tw * 0.4, P.tor * 0.9, 0.45); spine.position.set(0, P.tor / 2, -0.15); tor.add(spine);
  }

  const armL = limb(P.arm, P.aw, -P.tw / 2 - P.aw, P.tor - .05, bodyMat);
  const armR = limb(P.arm, P.aw, P.tw / 2 + P.aw, P.tor - .05, bodyMat);
  tor.add(armL, armR);

  const headGroup = new THREE.Group(); headGroup.position.y = P.tor + P.head * .65;
  const hd = new THREE.Mesh(new THREE.SphereGeometry(1, 5, 4), bodyMat); hd.scale.set(P.head, P.head * 1.4, P.head); headGroup.add(hd);

  const jaw = new THREE.Mesh(BOX, bloodMatMonster);
  jaw.scale.set(P.head * 0.7, P.head * 0.25, P.head * 0.5); jaw.position.set(0, -P.head * 0.4, P.head * 0.3); headGroup.add(jaw);

  if (type === 'brute') {
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(CYL, bloodMatMonster);
      horn.scale.set(.06, .45, .06); horn.position.set(sx * .22, P.head * 0.9, 0); horn.rotation.z = -sx * 0.5;
      headGroup.add(horn);
    }
  }

  // Her kata özgü, uzaktan da tanınabilen siluet ayrıntıları.
  if (type === 'drowned') {
    for (const sx of [-1, 1]) {
      const fin = new THREE.Mesh(BOX, bloodMatMonster); fin.scale.set(.3, .62, .08); fin.position.set(sx * .42, P.tor * .55, -.18); tor.add(fin);
    }
    const mask = new THREE.Mesh(BOX, eyeMat); mask.scale.set(.44, .12, .08); mask.position.set(0, P.tor + P.head * .65, .24); tor.add(mask);
  } else if (type === 'surgeon') {
    const cap = new THREE.Mesh(BOX, bloodMatMonster); cap.scale.set(.48, .1, .42); cap.position.set(0, P.tor + P.head * 1.45, 0); tor.add(cap);
    const tool = new THREE.Mesh(BOX, eyeMat); tool.scale.set(.045, .75, .045); tool.position.set(P.tw / 2 + .2, P.tor - .25, .04); tor.add(tool);
  } else if (type === 'archivist') {
    for (let i = 0; i < 3; i++) { const book = new THREE.Mesh(BOX, bloodMatMonster); book.scale.set(P.tw * 1.1, .12, .4); book.position.set(0, .25 + i * .22, .08); tor.add(book); }
  } else if (type === 'furnace') {
    const core = new THREE.Mesh(SPH, eyeMat); core.scale.set(.24, .38, .08); core.position.set(0, P.tor * .55, .2); tor.add(core);
  } else if (type === 'hollow') {
    const hood = new THREE.Mesh(CYL, bloodMatMonster); hood.scale.set(.32, .24, .32); hood.position.set(0, P.tor + P.head * .9, 0); tor.add(hood);
  }

  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(SPH, eyeMat); e.scale.set(.06, .04, .05);
    e.position.set(sx * P.head * .22, P.head * .15, P.head * .42); headGroup.add(e);
  }
  tor.add(headGroup);
  g.add(legL, legR, tor);

  return { group: g, parts: { legL, legR, armL, armR, tor, headGroup, lean: P.lean }, mats: [bodyMat, eyeMat, bloodMatMonster], baseHp: P.hp };
}

function spawnMonster(type, cx, cy) {
  const b = buildMonster(type); scene.add(b.group);
  const m = {
    id: Math.random().toString(36).substr(2, 9),
    type, g: b.group, parts: b.parts, mats: b.mats, x: cellC(cx), z: cellC(cy), yaw: rnd(0, 6.28), state: type === 'watcher' ? 'watch' : 'idle',
    hp: b.baseHp * 12, maxHp: b.baseHp * 12, vis: 0, hitCd: 0, loseT: 0, anim: 0, patrol: type === 'stalker' && Math.random() < .5,
    tx: null, tz: null, stepT: 0, creepT: 0, fall: 0, stunT: 0, lungeT: 0, inView: false, downT: 0, moved: 0, growlT: rnd(6, 16),
    flashT: 0, twitchT: rnd(0, 10)
  };
  b.group.position.set(m.x, 0, m.z); monsters.push(m); return m;
}

function removeMonster(m) {
  scene.remove(m.g); m.mats.forEach(x => x.dispose());
  const i = monsters.indexOf(m); if (i >= 0) monsters.splice(i, 1);
}

function playerSees(x, z) {
  const dx = x - player.x, dz = z - player.z, d = Math.hypot(dx, dz) || 1, f = fwdVec();
  return (dx * f[0] + dz * f[1]) / d > 0.5 && los(player.x, player.z, x, z);
}

function pickSpawnCell(type) {
  const [lo, hi] = type === 'lurker' ? [5, 13] : type === 'watcher' ? [9, 16] : [7, 18];
  for (let tries = 0; tries < 120; tries++) {
    const [x, y] = pick(freeCells), fv = fieldAt(x, y);
    if (fv < lo || fv > hi) continue;
    if (playerSees(cellC(x), cellC(y))) continue;
    if (monsters.some(m => Math.hypot(m.x - cellC(x), m.z - cellC(y)) < 6)) continue;
    return [x, y];
  }
  return null;
}

function trySpawn(type) {
  if (type === 'watcher' && monsters.filter(m => m.type === 'watcher').length >= 2) type = 'stalker';
  const c = pickSpawnCell(type); if (!c) return false; spawnMonster(type, c[0], c[1]); return true;
}

function vanish(m, respawnIn) {
  respawnQ.push({ type: m.type, t: respawnIn || rnd(25, 45) / (1 + night * 0.12) }); removeMonster(m);
}

function noticePlayer(m) {
  m.state = 'chase'; m.loseT = 0; if (m.type === 'lurker') m.lungeT = 1.4;
  AU.screech({ x: m.x, z: m.z }); player.psy -= 4; shake = Math.max(shake, 0.25);
}

function faceTo(m, dx, dz, dt) {
  const target = Math.atan2(dx, dz); let d = target - m.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283;
  m.yaw += d * Math.min(1, dt * 8);
}

function stepToward(m, tx, tz, sp, dt) {
  const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz); if (d < 0.01) return 0;
  const s = Math.min(sp * dt, d), px = m.x, pz = m.z;
  m.x += dx / d * s; m.z += dz / d * s;
  if (isWall(m.x, m.z)) { m.x = px; m.z = pz; return 0; }
  faceTo(m, dx, dz, dt); return s / dt;
}

function nextCellToward(m) {
  const cx = Math.floor(m.x / CELL), cy = Math.floor(m.z / CELL); let bv = fieldAt(cx, cy), best = null; if (bv < 0) return null;
  for (const [dx, dy] of D1) { const v = fieldAt(cx + dx, cy + dy); if (v >= 0 && v < bv) { bv = v; best = [cx + dx, cy + dy]; } }
  return best;
}

function damagePlayer(a, monsterType) {
  player.hp -= a; shake = 0.7; AU.hurt();
  const scareColors={stalker:'#d5b52f',watcher:'#eafcff',lurker:'#a20b12',drowned:'#25ddeb',surgeon:'#e5273b',archivist:'#e66d2d',brute:'#cf35ea',furnace:'#ff5a12',hollow:'#c9ad69'};
  const h=$('hurt'), color=scareColors[monsterType]||'#a20b12';
  h.style.setProperty('--scare-color',color); h.classList.remove('scare-hit'); canvas.classList.remove('scare-hit'); void h.offsetWidth;
  h.classList.add('scare-hit'); canvas.classList.add('scare-hit');
  const face=$('jumpscare');
  if(face) { face.style.setProperty('--scare-color',color); face.classList.remove('active'); void face.offsetWidth; face.classList.add('active'); }
  setTimeout(()=>{h.classList.remove('scare-hit');canvas.classList.remove('scare-hit');},320);
  setTimeout(()=>{if(face) face.classList.remove('active');},950);
  player.psy -= 6;
  if (player.hp <= 0) { player.hp = 0; gameOver('Canavarlar seni yakaladı.'); }
}

/* ================= YERDEKİ EŞYALAR VE ALTINLAR ================= */
const pickups = [];
const COINGEO = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16);
const COINMAT = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.2, emissive: 0x554400 });

function spawnGoldCoin(x, z, amount) {
  const g = new THREE.Mesh(COINGEO, COINMAT);
  g.rotation.x = Math.PI / 2;
  g.position.set(x + rnd(-.4, .4), 0.2, z + rnd(-.4, .4));
  scene.add(g);
  pickups.push({ type: 'gold', amount: amount || 30, g, x: g.position.x, z: g.position.z });
}

function makePickup(type) {
  const g = new THREE.Group();
  if (type === 'ammo') {
    const m = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0x9a4a1c, emissive: 0x3a1608, roughness: .7 })); m.scale.set(.34, .2, .24); g.add(m);
    const s = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0xd9b44a, emissive: 0x4a3a10 })); s.scale.set(.36, .05, .1); s.position.y = .06; g.add(s);
  } else if (type === 'med') {
    const m = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0xdedede, emissive: 0x444444 })); m.scale.set(.36, .22, .26); g.add(m);
    const r1 = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0xc02a2a, emissive: 0x501010 })); r1.scale.set(.2, .225, .06); g.add(r1);
    const r2 = r1.clone(); r2.scale.set(.06, .225, .2); g.add(r2);
  } else if (type === 'water') {
    const m = new THREE.Mesh(CYL, new THREE.MeshStandardMaterial({ color: 0x8fe0ea, emissive: 0x2a7a88, transparent: true, opacity: .85 })); m.scale.set(.14, .34, .14); g.add(m);
    const c = new THREE.Mesh(CYL, new THREE.MeshStandardMaterial({ color: 0xeeeeee, emissive: 0x555555 })); c.scale.set(.07, .07, .07); c.position.y = .2; g.add(c);
  } else if (type === 'w_knife') {
    // 3D Bıçak Modeli
    const blade = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 }));
    blade.scale.set(0.04, 0.08, 0.38); blade.position.set(0, 0, -0.1); g.add(blade);
    const hilt = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 }));
    hilt.scale.set(0.05, 0.07, 0.18); hilt.position.set(0, 0, 0.15); g.add(hilt);
    const aura = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.3 }));
    aura.scale.set(0.35, 0.35, 0.35); g.add(aura);
  } else if (type === 'w_pistol') {
    // 3D Tabanca Modeli
    const slide = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.8, roughness: 0.3 }));
    slide.scale.set(0.06, 0.09, 0.3); slide.position.set(0, 0.04, -0.05); g.add(slide);
    const grip = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
    grip.scale.set(0.05, 0.16, 0.08); grip.position.set(0, -0.06, 0.05); grip.rotation.x = 0.25; g.add(grip);
    const aura = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true, transparent: true, opacity: 0.3 }));
    aura.scale.set(0.38, 0.38, 0.38); g.add(aura);
  } else if (type.startsWith('w_')) {
    // Tüfekler (Pompalı, M4A1, SMG)
    const bodyCol = type === 'w_shot' ? 0x5a3a1e : 0x1f2937;
    const m = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: bodyCol, metalness: 0.6, roughness: 0.4 }));
    m.scale.set(0.08, 0.12, 0.65); g.add(m);
    const barrel = new THREE.Mesh(CYL, new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.2 }));
    barrel.scale.set(0.03, 0.45, 0.03); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.42); g.add(barrel);
    const aura = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.35 }));
    aura.scale.set(0.48, 0.48, 0.48); g.add(aura);
  }
  return g;
}

function clearPickups() { for (const p of pickups) scene.remove(p.g); pickups.length = 0; }

function spawnPickups(seed) {
  clearPickups();
  if (seed !== undefined) setRng(seed);
  else setRng(currentMapSeed + night * 1000);
  // Survival Horror dengesi: Eşyalar ve silahlar nadir, silah bulmak heyecan verici
  const plan = [
    ['w_knife', 1],      // Labirentte sadece 1 komando bıçağı
    ['w_pistol', 1],     // Labirentte sadece 1 tabanca
    ['ammo', 2],         // Sadece 2 kutu mermi
    ['med', 1],          // Sadece 1 sağlık çantası
    ['water', 1]         // Sadece 1 badem suyu
  ];

  if (night === 1) {
    plan.push(['w_shot', 1]); // Gece 1'de 1 adet pompalı
  } else if (night === 2) {
    plan.push(['w_shot', 1]);
    plan.push(['w_smg', 1]);
    plan.push(['ammo', 1]);
  } else {
    plan.push(['w_shot', 1]);
    plan.push(['w_m4', 1]);
    plan.push(['ammo', 1]);
    plan.push(['med', 1]);
  }

  for (const [type, n] of plan) for (let i = 0; i < n; i++) {
    for (let tries = 0; tries < 80; tries++) {
      const [x, y] = sPick(freeCells), fv = fieldAt(x, y); if (fv < 4) continue;
      const g = makePickup(type); g.position.set(cellC(x) + sRnd(-.8, .8), .25, cellC(y) + sRnd(-.8, .8)); scene.add(g);
      pickups.push({ type, g, x: g.position.x, z: g.position.z }); break;
    }
  }
}

function updateMonster(m, dt) {
  const cfg = cfgN(), dx = player.x - m.x, dz = player.z - m.z, dist = Math.hypot(dx, dz);
  m.hitCd -= dt; m.moved = 0;
  if (m.flashT > 0) m.flashT -= dt;

  const f = fwdVec(); m.inView = dist < 42 && (dx * f[0] + dz * f[1]) / (dist || 1) > 0.45 && los(player.x, player.z, m.x, m.z);
  const crouchFactor = player.crouching ? 0.45 : 1.0;
  const noticeR = cfg.notice * (player.running ? 1.7 : 1) * (flashOn ? 1.25 : 1) * crouchFactor;

  if (m.state === 'down') {
    m.fall = Math.min(1, m.fall + dt * 2.2); m.downT -= dt;
    if (m.downT <= 0) { vanish(m, rnd(25, 45) / (1 + night * 0.12)); return true; }
  } else if (m.state === 'stunned') {
    m.stunT -= dt; if (m.stunT <= 0) m.state = 'chase';
  } else if (m.state === 'watch') {
    faceTo(m, dx, dz, dt);
    if (m.inView && dist < 7) { vanish(m, rnd(20, 32)); AU.growl({ x: m.x, z: m.z }, 1.6); return true; }
    if (!m.inView) {
      m.creepT += dt;
      if (m.creepT > 3.8 && fieldAt(Math.floor(m.x / CELL), Math.floor(m.z / CELL)) > 5) {
        const nc = nextCellToward(m); if (nc) { m.x = cellC(nc[0]); m.z = cellC(nc[1]); AU.mstep({ x: m.x, z: m.z }); } m.creepT = 0;
      }
    } else m.creepT = Math.max(0, m.creepT - dt);
  } else if (m.state === 'idle') {
    if (m.patrol) {
      if (m.tx === null || Math.hypot(m.tx - m.x, m.tz - m.z) < 0.2) {
        const cx = Math.floor(m.x / CELL), cy = Math.floor(m.z / CELL), opts = D1.filter(([a, b]) => grid[cy + b] && !grid[cy + b][cx + a]);
        if (opts.length) { const [a, b] = pick(opts); m.tx = cellC(cx + a); m.tz = cellC(cy + b); }
      }
      if (m.tx !== null) m.moved = stepToward(m, m.tx, m.tz, 0.9, dt);
    } else { m.yaw += Math.sin(T * 0.4 + m.growlT) * dt * 0.3; }
    const see = m.type === 'lurker' ? (dist < 7.5 * crouchFactor && los(m.x, m.z, player.x, player.z)) : (dist < noticeR && (dist < 5 * crouchFactor || los(m.x, m.z, player.x, player.z)));
    if (see) noticePlayer(m);
  } else if (m.state === 'chase') {
    const hasLos = los(m.x, m.z, player.x, player.z);
    m.loseT = hasLos ? 0 : m.loseT + dt;
    let sp = cfg.speed * (m.type === 'lurker' ? 1.08 : m.type === 'brute' ? 0.88 : 1);
    if (m.lungeT > 0) { sp = 7.2; m.lungeT -= dt; }
    if (m.hitCd > 0.4) sp = 0.35;
    if (hasLos && dist < 6) m.moved = stepToward(m, player.x, player.z, sp, dt);
    else { const nc = nextCellToward(m); m.moved = nc ? stepToward(m, cellC(nc[0]), cellC(nc[1]), sp, dt) : stepToward(m, player.x, player.z, sp, dt); }
    if (dist < (m.type === 'brute' ? 1.8 : 1.3) && m.hitCd <= 0) { m.hitCd = 1.0; damagePlayer(m.type === 'brute' ? cfg.dmg * 1.5 : cfg.dmg,m.type); }
    if (m.moved > 0.5) { m.stepT -= dt; if (m.stepT <= 0 && dist < 28) { m.stepT = m.type === 'brute' ? 0.6 : 0.42; AU.mstep({ x: m.x, z: m.z }); } }
    if (m.loseT > 14 || dist > 55) { m.state = 'idle'; m.loseT = 0; m.patrol = false; }
  }

  if (m.state !== 'down' && m.state !== 'stunned') {
    m.growlT -= dt * (flashOn ? 2.2 : 1);
    if (m.growlT <= 0) { m.growlT = rnd(10, 22); if (dist < 40) AU.growl({ x: m.x, z: m.z }, m.type === 'lurker' ? 1.3 : m.type === 'brute' ? 0.65 : 1); }
  }
  return false;
}

function animateMonster(m, dt) {
  const p = m.parts, sp = m.moved;
  m.anim += dt * (sp > 0.1 ? Math.min(sp, 7) * 2.6 : 0);
  const sw = Math.sin(m.anim);
  p.legL.rotation.x = sw * 0.7 * Math.min(1, sp); p.legR.rotation.x = -sw * 0.7 * Math.min(1, sp);
  const chasing = m.state === 'chase' || m.state === 'stunned';
  const ar = chasing ? -1.35 : (m.state === 'watch' ? 0.05 : 0.1);
  p.armL.rotation.x = ar + (chasing ? 0 : -sw * 0.35 * Math.min(1, sp)) + Math.sin(T * 7 + m.growlT) * (chasing ? 0.15 : 0.03);
  p.armR.rotation.x = ar + (chasing ? 0 : sw * 0.35 * Math.min(1, sp)) + Math.cos(T * 8 + m.growlT) * (chasing ? 0.15 : 0.03);
  p.tor.rotation.x = p.lean + (chasing ? 0.2 : 0);
  p.tor.rotation.z = Math.sin(T * 1.3 + m.growlT) * 0.04;

  if (chasing && Math.random() < 0.2) {
    p.headGroup.rotation.y = (Math.random() - 0.5) * 0.6;
    p.headGroup.rotation.z = (Math.random() - 0.5) * 0.4;
  } else {
    p.headGroup.rotation.set(0, 0, 0);
  }

  m.g.position.set(m.x, 0, m.z); m.g.rotation.y = m.yaw;
  if (m.state === 'down') { m.g.rotation.x = -m.fall * 1.45; m.g.position.y = m.fall * 0.25; } else m.g.rotation.x = 0;

  const target = flashOn ? 0 : 1; m.vis += (target - m.vis) * Math.min(1, dt * (flashOn ? 14 : 5));
  const isFlashing = m.flashT > 0;
  m.mats[0].color.setHex(isFlashing ? 0xff2222 : 0x010101);
  m.mats[0].opacity = isFlashing ? 1 : m.vis;
  m.mats[1].opacity = isFlashing ? 1 : m.vis;
  m.mats[2].opacity = isFlashing ? 1 : m.vis;
  m.g.visible = m.vis > 0.02 || isFlashing;
}

/* ================= 3D SİLAH VIEWMODEL ================= */
const vm = new THREE.Group(); camera.add(vm);
const vmW = [];
let shotPumpMesh;
const muzzleLight = new THREE.PointLight(0xffaa22, 0, 8);
camera.add(muzzleLight); muzzleLight.position.set(0.2, -0.2, -0.7);

function buildVM() {
  const add = (g, geo, mat, sx, sy, sz, x, y, z, rx, ry, rz) => {
    const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    g.add(m); return m;
  };
  const mM = (c, e, r, mt) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0x050505, roughness: r || .5, metalness: mt || 0 });

  // 0: EL FENERİ
  let g0 = new THREE.Group();
  add(g0, CYL, mM(0x2a2a2e, 0x111114, .4, .6), .09, .3, .09, 0, 0, 0, Math.PI / 2);
  add(g0, CYL, mM(0x1a1a1c, 0x101010, .4, .7), .14, .1, .14, 0, 0, -.18, Math.PI / 2);
  add(g0, CYL, new THREE.MeshBasicMaterial({ color: 0xfff1c0 }), .12, .01, .12, 0, 0, -.235, Math.PI / 2);
  vmW.push(g0);

  // 1: KOMANDO BIÇAĞI
  let g1 = new THREE.Group();
  const bladeMat = mM(0xb8bcc2, 0x111111, .2, .9);
  const handleMat = mM(0x1a1410, 0x080604, .7, .2);
  add(g1, BOX, bladeMat, .02, .06, .34, 0, 0, -.22);
  add(g1, BOX, handleMat, .035, .05, .16, 0, 0, .02);
  add(g1, BOX, bladeMat, .05, .08, .02, 0, 0, -.06);
  g1.rotation.x = .15; g1.userData = { bladeMat, handleMat };
  vmW.push(g1);

  // 2: TABANCA (Pistol)
  let g2 = new THREE.Group();
  const pistolBodyMat = mM(0x222226, 0x0a0a0c, .4, .7);
  const pistolSlideMat = mM(0x35353c, 0x0f0f12, .3, .8);
  add(g2, BOX, pistolSlideMat, .05, .08, .36, 0, .05, -.15);
  add(g2, CYL, mM(0x111111, 0, .2, .9), .025, .34, .025, 0, .06, -.16, Math.PI / 2);
  add(g2, BOX, pistolBodyMat, .048, .18, .08, 0, -.07, .02, .25);
  add(g2, BOX, mM(0x444444, 0, .5), .015, .04, .04, 0, -.02, -.04);
  g2.userData = { bodyMat: pistolBodyMat, slideMat: pistolSlideMat };
  vmW.push(g2);

  // 3: POMPALI TÜFEK
  let g3 = new THREE.Group();
  const shotBarrelMat = mM(0x303034, 0x131315, .35, .8);
  const shotStockMat = mM(0x5a3a1e, 0x1a1008, .8, .1);
  add(g3, CYL, shotBarrelMat, .05, .95, .05, 0, .02, -.35, Math.PI / 2);
  add(g3, CYL, shotBarrelMat, .04, .7, .04, 0, -.03, -.25, Math.PI / 2);
  add(g3, BOX, shotStockMat, .06, .09, .34, 0, -.05, .22);
  add(g3, BOX, shotBarrelMat, .07, .1, .22, 0, -.02, -.02);
  shotPumpMesh = add(g3, BOX, shotStockMat, .07, .06, .2, 0, -.07, -.32);
  shotPumpMesh.userData.z0 = -.32;
  g3.rotation.y = .06; g3.userData = { barrelMat: shotBarrelMat, stockMat: shotStockMat };
  vmW.push(g3);

  // 4: M4A1 SALDIRI TÜFEĞİ
  let g4 = new THREE.Group();
  const m4BaseMat = mM(0x25252a, 0x08080a, .4, .7);
  const m4AccMat = mM(0x3a3a40, 0x101014, .3, .6);
  add(g4, BOX, m4BaseMat, .06, .1, .42, 0, .02, -.12);
  add(g4, CYL, m4BaseMat, .03, .65, .03, 0, .03, -.54, Math.PI / 2);
  add(g4, CYL, m4AccMat, .065, .32, .065, 0, .03, -.42, Math.PI / 2);
  add(g4, BOX, m4AccMat, .05, .18, .1, 0, -.12, -.12, -.25);
  add(g4, BOX, m4BaseMat, .045, .15, .06, 0, -.1, .06, .35);
  add(g4, BOX, m4AccMat, .055, .1, .3, 0, -.02, .24);
  add(g4, BOX, m4BaseMat, .03, .05, .18, 0, .1, -.08);
  g4.userData = { baseMat: m4BaseMat, accMat: m4AccMat };
  vmW.push(g4);

  // 5: TARAMALI TÜFEK (SMG)
  let g5 = new THREE.Group();
  const smgBaseMat = mM(0x222226, 0x08080a, .4, .6);
  const smgAccMat = mM(0x18181a, 0x050508, .5, .5);
  add(g5, BOX, smgBaseMat, .06, .11, .38, 0, .02, -.14);
  add(g5, CYL, smgBaseMat, .035, .35, .035, 0, .02, -.42, Math.PI / 2);
  add(g5, BOX, smgAccMat, .04, .25, .08, 0, -.14, -.16, -.35);
  add(g5, BOX, smgAccMat, .045, .14, .06, 0, -.08, .04, .3);
  add(g5, BOX, smgBaseMat, .04, .07, .24, 0, -.03, .2);
  g5.userData = { baseMat: smgBaseMat, accMat: smgAccMat };
  vmW.push(g5);

  vmW.forEach(w => { vm.add(w); w.visible = false; w.traverse(o => { o.castShadow = false; }); });
}
buildVM();

function applySkinsToVM() {
  const knifeSkin = SKINS_DATA.knives.find(s => s.id === (equippedSkins['1'] || 'knife_default'));
  if (knifeSkin && vmW[1].userData) {
    vmW[1].userData.bladeMat.color.setHex(knifeSkin.col);
    vmW[1].userData.handleMat.color.setHex(knifeSkin.acc);
  }
  const pistolSkin = SKINS_DATA.weapons.find(s => s.id === (equippedSkins['2'] || 'pistol_default'));
  if (pistolSkin && vmW[2].userData) {
    vmW[2].userData.bodyMat.color.setHex(pistolSkin.col);
    vmW[2].userData.slideMat.color.setHex(pistolSkin.acc);
  }
  const shotSkin = SKINS_DATA.weapons.find(s => s.id === (equippedSkins['3'] || 'shot_default'));
  if (shotSkin && vmW[3].userData) {
    vmW[3].userData.barrelMat.color.setHex(shotSkin.col);
    vmW[3].userData.stockMat.color.setHex(shotSkin.acc);
  }
  const m4Skin = SKINS_DATA.weapons.find(s => s.id === (equippedSkins['4'] || 'm4_default'));
  if (m4Skin && vmW[4].userData) {
    vmW[4].userData.baseMat.color.setHex(m4Skin.col);
    vmW[4].userData.accMat.color.setHex(m4Skin.acc);
  }
  const smgSkin = SKINS_DATA.weapons.find(s => s.id === (equippedSkins['5'] || 'smg_default'));
  if (smgSkin && vmW[5].userData) {
    vmW[5].userData.baseMat.color.setHex(smgSkin.col);
    vmW[5].userData.accMat.color.setHex(smgSkin.acc);
  }
}
applySkinsToVM();

let vmDrop = 0;
function setEq(i) {
  if (i < 0 || i >= WEAPONS.length) return;
  if (!hasWeapon[i]) {
    toast(WEAPONS[i].name + ' henüz bulunamadı!');
    return;
  }
  eq = i; vmW.forEach((w, k) => { w.visible = k === i; });
  vmDrop = 0.35; atk = null; cd = 0.15; AU.click();
  document.querySelectorAll('.slot').forEach(s => {
    const k = +s.dataset.i;
    s.classList.toggle('on', k === i);
    s.classList.toggle('locked', !hasWeapon[k]);
  });
  $('eqname').textContent = WEAPONS[i].name;
  updateHUD();
}

function cycleWeapon(dir) {
  const unlocked = [];
  for (let i = 0; i < WEAPONS.length; i++) if (hasWeapon[i]) unlocked.push(i);
  if (unlocked.length <= 1) return;
  let idx = unlocked.indexOf(eq);
  if (idx < 0) idx = 0;
  idx = (idx + dir + unlocked.length) % unlocked.length;
  setEq(unlocked[idx]);
}

function updateVM(dt) {
  vmDrop = Math.max(0, vmDrop - dt * 1.6);
  const mv = clamp(Math.hypot(player.vx, player.vz) / 3.3, 0, 1.5);
  const bx = Math.sin(bobT * 0.5) * 0.012 * mv, by = Math.abs(Math.cos(bobT * 0.5)) * 0.014 * mv;
  const base = eq === 0 ? [0.24, -0.2, -0.42] : eq === 1 ? [0.24, -0.26, -0.40] : [0.22, -0.22, -0.44];
  vm.position.set(base[0] + bx, base[1] - by - vmDrop, base[2]); vm.rotation.set(0, 0, 0);

  if (shotPumpMesh) shotPumpMesh.position.z = shotPumpMesh.userData.z0;

  if (reloading) {
    const p = clamp(reloading.t / reloading.dur, 0, 1);
    const drop = Math.sin(p * Math.PI) * 0.22;
    vm.position.y -= drop;
    vm.position.x += Math.sin(p * Math.PI) * 0.05;
    vm.rotation.x = -Math.sin(p * Math.PI) * 0.45;
    vm.rotation.z = Math.sin(p * Math.PI * 2) * 0.15;
  }
  else if (inspecting) {
    const p = clamp(inspecting.t / inspecting.dur, 0, 1);
    if (eq === 1) {
      vm.position.set(0.1, -0.15, -0.32);
      vm.rotation.x = Math.sin(p * Math.PI) * 0.4;
      vm.rotation.y = Math.sin(p * Math.PI * 2) * 0.6;
      vm.rotation.z = p * Math.PI * 4;
    } else {
      vm.position.set(0.12, -0.16, -0.38);
      vm.rotation.y = Math.sin(p * Math.PI) * 0.85;
      vm.rotation.z = -Math.sin(p * Math.PI) * 0.5;
      vm.rotation.x = Math.sin(p * Math.PI * 2) * 0.2;
    }
  }
  else if (atk) {
    const p = clamp(atk.t / atk.dur, 0, 1), s = Math.sin(p * Math.PI);
    if (atk.w === 1) {
      vm.position.z -= s * 0.38; vm.position.x -= s * 0.15; vm.rotation.x = -s * 0.35; vm.rotation.y = s * 0.45;
    } else if (atk.w === 3) {
      const k = Math.exp(-p * 6); vm.position.z += k * 0.22; vm.rotation.x = k * 0.45;
      if (p > 0.4 && p < 0.75) shotPumpMesh.position.z = shotPumpMesh.userData.z0 + Math.sin((p - .4) / .35 * Math.PI) * 0.15;
    } else if (atk.w === 4 || atk.w === 5) {
      const k = Math.exp(-p * 8); vm.position.z += k * 0.08; vm.rotation.x = k * 0.18;
    } else if (atk.w === 2) {
      const k = Math.exp(-p * 7); vm.position.z += k * 0.12; vm.rotation.x = k * 0.32;
    } else if (atk.w === 0) {
      vm.position.z -= s * 0.08; vm.rotation.x = s * 0.15;
    }
  }

  if (muzzleLight.intensity > 0) muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 25);
  vm.position.y += Math.sin(T * 1.6) * 0.002;
}

/* ================= SALDIRI VE ATEŞ SİSTEMİ ================= */
function attack() {
  if (state !== 'playing' || reloading) return;
  const w = WEAPONS[eq];
  if (cd > 0) return;

  if (eq === 0) {
    if (!flashOn) { toast('Işık patlaması için feneri aç (F)'); return; }
    if (flashCd > 0) { toast('Fener şarj oluyor… ' + Math.ceil(flashCd) + 'sn'); return; }
    atk = { w: 0, t: 0, dur: .35, hitAt: .05, done: false };
    cd = w.fireRate;
  } else if (eq === 1) {
    atk = { w: 1, t: 0, dur: .35, hitAt: .1, done: false };
    cd = w.fireRate;
  } else {
    const ws = weaponState[eq];
    if (ws.mag <= 0) {
      AU.empty();
      toast('Şarjör boş! [R] ile doldur');
      cd = 0.4;
      return;
    }
    ws.mag--;
    atk = { w: eq, t: 0, dur: eq === 3 ? 0.95 : eq === 4 ? 0.14 : eq === 5 ? 0.1 : 0.28, hitAt: 0, done: false };
    cd = w.fireRate;
    doFire(eq);
    signalPoolNoise(player.x, player.z, 38, 2.8);
    if (NET.active) NET.sendAction({ type: 'shoot', weapon: eq, pos: { x: player.x, y: player.y, z: player.z }, yaw: player.yaw, pitch: player.pitch });
  }
}

function doFire(wid) {
  const f = fwdVec();
  muzzleLight.intensity = 2.4;
  shake = Math.max(shake, wid === 3 ? 0.8 : wid === 4 ? 0.35 : wid === 2 ? 0.4 : 0.2);

  if (wid === 2) AU.pistol();
  else if (wid === 3) AU.shotgun();
  else if (wid === 4) AU.m4a1();
  else if (wid === 5) AU.smg();

  const w = WEAPONS[wid];
  const pellets = w.pellets || 1;
  let hitAny = false;

  for (let p = 0; p < pellets; p++) {
    for (const m of monsters.slice()) {
      if (m.state === 'down') continue;
      const dx = m.x - player.x, dz = m.z - player.z, d = Math.hypot(dx, dz);
      if (d > w.range || (dx * f[0] + dz * f[1]) / (d || 1) < w.cone) continue;
      if (d > 1.6 && !los(player.x, player.z, m.x, m.z)) continue;

      hitAny = true;
      hitMonster(m, w.dmg, w.stun, f);
      break;
    }
  }

  if (hitAny) triggerHitmarker();
  updateHUD();
}

function hitMonster(m, dmg, stun, dir) {
  m.hp -= dmg;
  m.flashT = 0.2;
  AU.hit();
  AU.monsterPain({ x: m.x, z: m.z });
  spawnBlood(m.x, 1.2, m.z, 10);

  m.x += dir[0] * (dmg > 50 ? 0.9 : 0.4);
  m.z += dir[1] * (dmg > 50 ? 0.9 : 0.4);
  if (isWall(m.x, m.z)) { m.x -= dir[0] * 0.4; m.z -= dir[1] * 0.4; }

  if (NET.active && !NET.isHost) {
    NET.sendAction({ type: 'hit_monster', id: m.id, dmg, stun, dir });
  }

  if (m.hp <= 0) {
    m.state = 'down'; m.downT = 5; m.fall = 0; m.moved = 0;
    AU.growl({ x: m.x, z: m.z }, .5);
    // Altın düşme ihtimali ve miktarı dengelendi (nadirlik artırıldı)
    const dropsGold = m.type === 'brute' || Math.random() < 0.55;
    let goldDrop = 0;
    if (dropsGold) {
      goldDrop = m.type === 'brute' ? rnd(40, 75) : m.type === 'lurker' ? rnd(15, 25) : m.type === 'watcher' ? rnd(10, 18) : rnd(5, 12);
      spawnGoldCoin(m.x, m.z, Math.round(goldDrop));
    }
    if (NET.active) NET.sendAction({ type: 'monster_down', id: m.id, gold: Math.round(goldDrop), pos: { x: m.x, z: m.z } });
  } else {
    m.state = 'stunned';
    m.stunT = Math.max(m.stunT, stun);
  }
}

function triggerHitmarker() {
  AU.hitMarker();
  const hm = $('hitmarker');
  hm.classList.add('active');
  hitmarkerT = 0.12;
}

function doMeleeHit() {
  const f = fwdVec();
  AU.knifeSwish();
  let hitAny = false;
  for (const m of monsters.slice()) {
    if (m.state === 'down') continue;
    const dx = m.x - player.x, dz = m.z - player.z, d = Math.hypot(dx, dz);
    if (d > WEAPONS[1].range || (dx * f[0] + dz * f[1]) / (d || 1) < WEAPONS[1].cone) continue;
    hitAny = true;
    hitMonster(m, WEAPONS[1].dmg, WEAPONS[1].stun, f);
  }
  if (hitAny) triggerHitmarker();
}

function doFlashBlast() {
  AU.boom();
  const fx = $('flashfx'); fx.style.transition = 'none'; fx.style.opacity = .85; void fx.offsetWidth; fx.style.transition = 'opacity .6s'; fx.style.opacity = 0;
  flashCd = 8;
  const f = fwdVec();
  for (const m of monsters.slice()) {
    if (m.state === 'down') continue;
    const dx = m.x - player.x, dz = m.z - player.z, d = Math.hypot(dx, dz);
    if (d > 18 || (dx * f[0] + dz * f[1]) / (d || 1) < 0.8) continue;
    m.state = 'stunned'; m.stunT = 3.5;
  }
}

/* ================= ŞARJÖR DEĞİŞTİRME ================= */
function startReload() {
  if (state !== 'playing' || reloading || atk) return;
  const w = WEAPONS[eq];
  if (w.maxMag <= 1) return;
  const ws = weaponState[eq];
  if (ws.mag >= w.maxMag) { toast('Şarjör zaten dolu'); return; }
  if (ws.reserve <= 0) { toast('Yedek mermi yok!'); return; }

  reloading = { w: eq, t: 0, dur: w.reloadTime };
  AU.reloadMagOut();
  $('reloadProgress').classList.remove('hidden');
  $('reloadBar').style.width = '0%';
  if (NET.active) NET.sendAction({ type: 'reload', weapon: eq });
}

function updateReload(dt) {
  if (!reloading) return;
  reloading.t += dt;
  const p = clamp(reloading.t / reloading.dur, 0, 1);
  $('reloadBar').style.width = (p * 100) + '%';

  if (p > 0.55 && !reloading.magInPlayed) { reloading.magInPlayed = true; AU.reloadMagIn(); }
  if (p > 0.85 && !reloading.slidePlayed) { reloading.slidePlayed = true; AU.reloadSlide(); }

  if (reloading.t >= reloading.dur) {
    const w = WEAPONS[reloading.w];
    const ws = weaponState[reloading.w];
    const needed = w.maxMag - ws.mag;
    const take = Math.min(needed, ws.reserve);
    ws.mag += take;
    ws.reserve -= take;
    reloading = null;
    $('reloadProgress').classList.add('hidden');
    updateHUD();
  }
}

/* ================= SİLAH İNCELEME ================= */
function startInspect() {
  if (state !== 'playing' || reloading || atk) return;
  inspecting = { w: eq, t: 0, dur: eq === 1 ? 2.4 : 2.0 };
  AU.click();
  toast('Silah inceleniyor...', 1500);
}

function updateInspect(dt) {
  if (!inspecting) return;
  inspecting.t += dt;
  if (inspecting.t >= inspecting.dur) inspecting = null;
}

/* ================= HUD VE EKRANLAR ================= */
const el = {
  clock: $('clock'), night: $('night'), hpf: $('hpfill'), hpn: $('hpnum'),
  psf: $('psyfill'), psn: $('psynum'), prompt: $('prompt'), toast: $('toast'),
  goldVal: $('goldVal'), stanceHud: $('stanceHud'), ammoMag: $('ammoMag'), ammoRes: $('ammoRes')
};
let toastT = 0;
function toast(s, ms) { el.toast.textContent = s; el.toast.classList.add('on'); toastT = (ms || 2200) / 1000; }

function updateHUD() {
  el.clock.textContent = `KAT ${night}${subLevel ? ` · ${subLevel>0?'+':''}${subLevel}` : ''}`;
  el.night.textContent = FLOORS[night - 1].name;
  const hp = Math.round(player.hp), ps = Math.round(player.psy);
  el.hpf.style.width = hp + '%'; el.hpn.textContent = hp;
  el.psf.style.width = ps + '%'; el.psn.textContent = ps;
  el.goldVal.textContent = playerGold;

  el.stanceHud.textContent = player.crouching ? 'EĞİLME (SESSİZ)' : `DAYANIKLILIK ${Math.round(player.stamina)}%`;
  el.stanceHud.classList.toggle('crouch', player.crouching);

  const w = WEAPONS[eq];
  if (w.maxMag > 1) {
    const ws = weaponState[eq];
    el.ammoMag.textContent = ws.mag;
    el.ammoRes.textContent = ws.reserve;
    $('reloadKeyHint').style.display = ws.mag <= Math.floor(w.maxMag * 0.3) ? 'block' : 'none';
  } else {
    el.ammoMag.textContent = '—';
    el.ammoRes.textContent = '∞';
    $('reloadKeyHint').style.display = 'none';
  }
}

const SCREENS = ['menu', 'settings', 'controls', 'pause', 'over', 'win', 'multiplayer', 'shopModal'];
function showScreen(id) { SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== id)); }
function hideScreens() { SCREENS.forEach(s => $(s).classList.add('hidden')); }

function showTransition(lines, ms, cb) {
  const tok = ++trToken, trEl = $('transition'); state = 'transition';
  trEl.innerHTML = lines.map((l, i) => `<div class="${i ? 'trsub' : 'trmain'}">${l}</div>`).join(''); trEl.classList.add('show');
  setTimeout(() => { if (tok !== trToken) return; trEl.classList.remove('show'); setTimeout(() => { if (tok === trToken && cb) cb(); }, 650); }, ms);
}

/* ================= ETKİLEŞİM VE YERDEN ALMA ================= */
function nearestPickup() {
  const f = fwdVec(); let best = null, bd = 2.8;
  for (const p of pickups) {
    const dx = p.x - player.x, dz = p.z - player.z, d = Math.hypot(dx, dz);
    if (d < bd && (d < 1.2 || (dx * f[0] + dz * f[1]) / d > 0.4)) { bd = d; best = p; }
  }
  return best;
}

function openArchiveBook(book, sync=true) {
  if(book.open) return;
  book.open=true;
  const cx=Math.floor(book.x/CELL), cy=Math.floor(book.z/CELL), dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  const dir=dirs.find(([dx,dz])=>grid[cy+dz]&&grid[cy+dz][cx+dx]);
  if(dir) {
    const [dx,dz]=dir, sx=cx+dx*2, sz=cy+dz*2;
    for(let y=-2;y<=2;y++) for(let x=-2;x<=2;x++) if(sz+y>0&&sz+y<N-1&&sx+x>0&&sx+x<N-1) grid[sz+y][sx+x]=0;
    for(let n=1;n<=2;n++) if(sz+dz*n>0&&sz+dz*n<N-1&&sx+dx*n>0&&sx+dx*n<N-1) grid[sz+dz*n][sx+dx*n]=0;
    buildWalls(); computeField(); toast('Arşiv kitabı mekanizmayı tetikledi. Gizli oda açıldı!',3200);
  } else toast('Kitabın arkasında gizli bir geçit açıldı.');
  if(sync&&NET.active&&NET.isHost) NET.broadcast({type:'archive_open',seed:floorSeed(),grid:exportGrid(),elevatorCell:ELEVATOR_CELL,x:book.x,z:book.z});
}

function interact() {
  if (tryElevator()) return;
  const stair = stairPoints.find(s => Math.hypot(player.x-s.x,player.z-s.z)<1.8);
  if(stair) { startSublevelTransition(subLevel+stair.dir,'stairs'); return; }
  const book = archiveBooks.find(b => Math.hypot(player.x-b.x,player.z-b.z)<2.0);
  if(book && !book.open) {
    openArchiveBook(book);
    return;
  }
  const p = nearestPickup(); if (!p) return;
  if (p.type === 'gold') {
    playerGold += p.amount;
    saveProfile();
    AU.coin();
    toast(`+${p.amount} ALTIN TOPLANDI!`);
  } else if (p.type === 'ammo') {
    weaponState[3].reserve = Math.min(56, weaponState[3].reserve + 8);
    weaponState[4].reserve = Math.min(180, weaponState[4].reserve + 30);
    weaponState[2].reserve = Math.min(96, weaponState[2].reserve + 12);
    weaponState[5].reserve = Math.min(200, weaponState[5].reserve + 45);
    toast('+Mühimmat Kutusu Alındı');
    AU.pickup();
  } else if (p.type === 'med') {
    if (player.hp >= 100) { toast('Canın zaten dolu'); return; }
    player.hp = Math.min(100, player.hp + 40); toast('+40 Can — İlk Yardım');
    AU.pickup();
  } else if (p.type === 'water') {
    player.psy = Math.min(100, player.psy + 35); toast('+35 Psikoloji — Badem Suyu');
    AU.pickup();
  } else if (p.type === 'w_knife') {
    hasWeapon[1] = true; setEq(1); toast('Komando Bıçağı Bulundu ve Kuşanıldı! [2]'); AU.knifeSwish();
  } else if (p.type === 'w_pistol') {
    hasWeapon[2] = true; weaponState[2].reserve += 18; setEq(2); toast('Tactical Tabanca Bulundu! (+18 Mermi) [3]'); AU.pickup();
  } else if (p.type === 'w_shot') {
    hasWeapon[3] = true; weaponState[3].reserve += 10; setEq(3); toast('Pompalı Tüfek Bulundu! (+10 Fişek) [4]'); AU.pickup();
  } else if (p.type === 'w_m4') {
    hasWeapon[4] = true; weaponState[4].reserve += 45; setEq(4); toast('M4A1 Saldırı Tüfeği Bulundu! (+45 Mermi) [5]'); AU.pickup();
  } else if (p.type === 'w_smg') {
    hasWeapon[5] = true; weaponState[5].reserve += 60; setEq(5); toast('Taramalı Tüfek Bulundu! (+60 Mermi) [6]'); AU.pickup();
  }
  if (NET.active) NET.sendAction({ type: 'pickup_taken', x: p.x, z: p.z });
  scene.remove(p.g); pickups.splice(pickups.indexOf(p), 1);
  updateHUD();
}

function tryElevator() {
  if (!elevator || Math.hypot(player.x - cellC(ELEVATOR_CELL), player.z - cellC(ELEVATOR_CELL)) > 2.6) return false;
  if (!NET.active || NET.isHost) {
    const connected = NET.active ? NET.clients.filter(c => c.open).length : 0;
    const ids = Object.keys(NET.remotePlayers);
    if (ids.length < connected || ids.some(id => {
      const p = NET.remotePlayers[id];
      return !p || Math.hypot(p.curX - cellC(ELEVATOR_CELL), p.curZ - cellC(ELEVATOR_CELL)) > 2.6;
    })) {
      toast('Asansör için tüm oyuncular içeri girmeli!', 2400); return true;
    }
    if (night >= 5) { winGame(); return true; }
    const next = night + 1, seed = (currentMapSeed + next * 7919) % 1000000;
    const grid = (() => { rebuildWorld(seed); return exportGrid(); })();
    NET.broadcast({ type: 'floor_change', floor: next, seed, grid, elevatorCell:ELEVATOR_CELL });
    enterFloor(next, seed, grid, true, ELEVATOR_CELL);
  } else toast('Asansörü oda sahibi çalıştırabilir.', 2000);
  return true;
}

function enterFloor(next, seed, gridStr, host, elevatorCell) {
  showTransition([FLOORS[next - 1].name, FLOORS[next - 1].sub], 2200, () => {
    night = next; subLevel=0; currentMapSeed = seed; rebuildWorld(seed, gridStr, elevatorCell);
    player.hp = Math.min(100, player.hp + 20); player.psy = Math.min(100, player.psy + 25);
    player.x = cellC(21); player.z = cellC(21);
    startNight(next, true); hideScreens(); $('hud').classList.remove('hidden');
    state = 'playing'; if (document.pointerLockElement !== canvas) pauseGame();
  });
}

/* ================= MARKET / SHOP SİSTEMİ (B TUŞU) ================= */
function renderShop() {
  $('shopGoldVal').textContent = playerGold;
  const renderList = (items, targetId, isEquipCategory) => {
    const container = $(targetId); container.innerHTML = '';
    items.forEach(item => {
      const isOwned = item.kind === 'spray' ? (ownedSprays.includes(item.id) || item.price === 0) : (ownedSkins.includes(item.id) || item.price === 0);
      const isEquipped = isEquipCategory && (item.kind === 'spray' ? equippedSpray === item.id : equippedSkins[item.wid || 'player'] === item.id);
      const card = document.createElement('div');
      card.className = `skin-card ${isOwned ? 'owned' : ''} ${isEquipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="skin-preview" style="background: radial-gradient(circle, #${(item.col || item.suit || 0x333333).toString(16).padStart(6,'0')} 0%, #111 80%)">
          <span class="skin-preview-title">${item.kind === 'spray' ? item.icon + '  ' : ''}${item.name}</span>
        </div>
        <div class="skin-info">
          <div class="skin-name">${item.name}</div>
          <div class="skin-sub">${item.desc}</div>
          <div class="skin-price">${isOwned ? 'SAHİPSİN' : '🪙 ' + item.price + ' ALTIN'}</div>
        </div>
        <button class="skin-btn ${isEquipped ? 'btn-active' : isOwned ? 'btn-equip' : 'btn-buy'}" data-id="${item.id}">
          ${isEquipped ? 'KUŞANILDI' : isOwned ? 'KUŞAN' : 'SATIN AL'}
        </button>
      `;
      card.querySelector('button').onclick = () => onShopAction(item, isOwned, isEquipped);
      container.appendChild(card);
    });
  };

  renderList(SKINS_DATA.weapons, 'gridWeapons', true);
  renderList(SKINS_DATA.knives, 'gridKnives', true);
  renderList(SKINS_DATA.players, 'gridPlayers', true);
  renderList(SKINS_DATA.sprays, 'gridSprays', true);

  const supContainer = $('gridSupplies'); supContainer.innerHTML = '';
  SKINS_DATA.supplies.forEach(item => {
    const card = document.createElement('div');
    card.className = 'skin-card';
    card.innerHTML = `
      <div class="skin-preview" style="background:#262626">
        <span class="skin-preview-title">${item.name}</span>
      </div>
      <div class="skin-info">
        <div class="skin-name">${item.name}</div>
        <div class="skin-sub">${item.desc}</div>
        <div class="skin-price">🪙 ${item.price} ALTIN</div>
      </div>
      <button class="skin-btn btn-buy">SATIN AL</button>
    `;
    card.querySelector('button').onclick = () => onBuySupply(item);
    supContainer.appendChild(card);
  });
}

function onShopAction(item, isOwned, isEquipped) {
  if (isEquipped) return;
  if (item.kind === 'spray') {
    if (isOwned) {
      if (!ownedSprays.includes(item.id)) ownedSprays.push(item.id);
      equippedSpray = item.id;
      saveProfile(); AU.click(); toast(`${item.name} spreyi kuşanıldı.`); renderShop();
      return;
    }
    if (playerGold < item.price) { toast('Yeterli altının yok!'); AU.empty(); return; }
    playerGold -= item.price;
    if (!ownedSprays.includes(item.id)) ownedSprays.push(item.id);
    equippedSpray = item.id;
    saveProfile(); AU.coin(); toast(`${item.name} spreyi satın alındı ve kuşanıldı!`); renderShop(); updateHUD();
    return;
  }
  if (isOwned) {
    if (item.wid !== undefined) {
      equippedSkins[item.wid] = item.id;
      hasWeapon[item.wid] = true;
    }
    else equippedSkins['player'] = item.id;
    saveProfile();
    applySkinsToVM();
    AU.click();
    toast(`${item.name} kuşanıldı!`);
    renderShop();
    if (NET.active) NET.sendAction({ type: 'skin_change', playerSkin: equippedSkins['player'] });
    return;
  }
  if (playerGold < item.price) { toast('Yeterli altının yok!'); AU.empty(); return; }
  playerGold -= item.price;
  ownedSkins.push(item.id);
  if (item.wid !== undefined) {
    equippedSkins[item.wid] = item.id;
    hasWeapon[item.wid] = true;
  }
  else equippedSkins['player'] = item.id;
  saveProfile();
  applySkinsToVM();
  AU.coin();
  toast(`${item.name} satın alındı ve kuşanıldı!`);
  renderShop();
  updateHUD();
}

function onBuySupply(item) {
  if (playerGold < item.price) { toast('Yeterli altının yok!'); AU.empty(); return; }
  playerGold -= item.price;
  saveProfile();
  AU.coin();
  if (item.action === 'ammo_rifle') { weaponState[4].reserve += 60; weaponState[5].reserve += 60; }
  else if (item.action === 'ammo_shot') weaponState[3].reserve += 14;
  else if (item.action === 'ammo_pistol') weaponState[2].reserve += 24;
  else if (item.action === 'health_50') player.hp = Math.min(100, player.hp + 50);
  else if (item.action === 'psy_50') player.psy = Math.min(100, player.psy + 50);
  toast(`${item.name} satın alındı!`);
  renderShop();
  updateHUD();
}

/* Düzeltilen Market Açma ve Kapatma Fonksiyonları */
function openShop(fromScreen) {
  prevScreen = fromScreen || prevScreen || (state === 'playing' ? 'playing' : 'menu');
  renderShop();
  showScreen('shopModal');
  document.exitPointerLock && document.exitPointerLock();
}

function closeShop() {
  $('shopModal').classList.add('hidden');
  if (prevScreen === 'menu') {
    showScreen('menu');
  } else if (prevScreen === 'pause') {
    showScreen('pause');
  } else if (state === 'playing') {
    hideScreens();
    lockPointer();
  } else {
    showScreen(prevScreen || 'menu');
  }
}

function toggleShop() {
  const shopEl = $('shopModal');
  if (shopEl.classList.contains('hidden')) {
    openShop(state === 'playing' ? 'playing' : prevScreen || 'menu');
  } else {
    closeShop();
  }
}

document.querySelectorAll('.shop-tab-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.shop-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.shop-tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $(btn.dataset.tab).classList.add('active');
  };
});
$('btnShopClose').onclick = closeShop;
$('btnMenuShop').onclick = () => openShop('menu');
$('btnPauseShop').onclick = () => openShop('pause');

/* ================= ÇOK OYUNCULU (LAN / MULTIPLAYER) MOTORU ================= */
let detectedHostIp = '';
if (window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1' && /^\d+\.\d+\.\d+\.\d+$/.test(window.location.hostname)) {
  detectedHostIp = window.location.hostname;
} else {
  fetch('/api/ip').then(r => r.json()).then(d => {
    if (d && d.ip && d.ip !== '127.0.0.1') detectedHostIp = d.ip;
  }).catch(() => {});
}

const NET = {
  active: false,
  isHost: false,
  peer: null,
  conn: null,
  clients: [],
  remotePlayers: {},
  clientNames: {},
  roster: [],
  roomCode: '',

  initHost(playerName) {
    this.isHost = true;
    this.active = true;
    let preferredId = '';
    if (detectedHostIp) {
      preferredId = 'lan-' + detectedHostIp.replace(/\./g, '-');
    } else {
      preferredId = 'lan-' + Math.floor(1000 + Math.random() * 9000);
    }
    this.roomCode = preferredId;

    const setupPeer = (idToTry) => {
      try {
        this.peer = new Peer(idToTry.toLowerCase());
        this.peer.on('open', id => {
          this.roomCode = id.toUpperCase();
          this.roster = [{ id, name: $('mpName').value || 'Ev Sahibi', host: true }]; renderRoster();
          if (detectedHostIp && id.toLowerCase() === ('lan-' + detectedHostIp.replace(/\./g, '-')).toLowerCase()) {
            $('hostCodeDisplay').textContent = `${detectedHostIp} (Kod: ${this.roomCode})`;
          } else {
            $('hostCodeDisplay').textContent = this.roomCode;
          }
          $('hostStatusBox').classList.remove('hidden');
          this.logSystem(`Oda kuruldu! Bağlantı IP/Kodu: ${$('hostCodeDisplay').textContent}`);
        });
        this.peer.on('connection', conn => {
          if (this.clients.length >= 9) {
            const rejectFullRoom = () => { if (conn.open) conn.send({ type: 'room_full' }); setTimeout(() => conn.close(), 150); };
            if (conn.open) rejectFullRoom(); else conn.on('open', rejectFullRoom);
            this.logSystem('Oda dolu: en fazla 10 oyuncu katÄ±labilir.');
            return;
          }
          this.clients.push(conn);
          $('mpClientCount').textContent = `${this.clients.filter(c => c.open).length + 1}/10`;
          this.setupConn(conn);
        });
        this.peer.on('error', err => {
          if (err.type === 'unavailable-id') {
            const altId = 'arka-' + Math.floor(1000 + Math.random() * 9000);
            setupPeer(altId);
          } else {
            $('hostCodeDisplay').textContent = 'Bağlantı hatası: Tekrar deneyin.';
          }
        });
      } catch (e) {
        this.logSystem('WebRTC başlatılamadı. Doğrudan yerel bağlantı deneniyor.');
      }
    };
    setupPeer(preferredId);
  },

  initJoin(codeOrIp, playerName) {
    this.isHost = false;
    this.active = true;
    $('joinStatusDisplay').textContent = 'Bağlanılıyor...';

    let clean = (codeOrIp || '').trim();
    clean = clean.replace(/^https?:\/\//i, '').replace(/:\d+.*$/, '').replace(/\/.*$/, '').trim();

    let targetId = clean.toLowerCase();
    if (targetId.includes('.')) {
      targetId = 'lan-' + targetId.replace(/\./g, '-');
    } else if (/^\d{4}$/.test(targetId)) {
      targetId = 'lan-' + targetId;
    } else if (!targetId.startsWith('lan-') && !targetId.startsWith('arka-')) {
      targetId = 'lan-' + targetId;
    }

    try {
      this.peer = new Peer();
      this.peer.on('open', () => {
        const conn = this.peer.connect(targetId);
        this.conn = conn;
        this.setupConn(conn);
      });
      this.peer.on('error', err => {
        $('joinStatusDisplay').textContent = 'Bağlantı hatası: Oda / Sunucu bulunamadı.';
      });
    } catch (e) {
      $('joinStatusDisplay').textContent = 'Bağlantı kurulamadı.';
    }
  },

  setupConn(conn) {
    const onOpen = () => {
      if (this.isHost) $('mpClientCount').textContent = `${this.clients.filter(c => c.open).length + 1}/10`;
      $('joinStatusDisplay').textContent = 'Bağlantı başarılı!';
      this.logSystem('Sunucuya bağlandınız!');
      if (this.isHost) {
        conn.send({
          type: 'init_sync',
          seed: currentMapSeed,
          gridStr: exportGrid(),
          elevatorCell: ELEVATOR_CELL,
          sublevel: subLevel,
          night: night,
          hostName: $('mpName').value || 'Ev Sahibi',
          started: (state === 'playing')
        });
      } else {
        conn.send({ type: 'handshake', name: $('mpName').value || 'Oyuncu' });
      }
    };

    if (conn.open) onOpen();
    else conn.on('open', onOpen);

    conn.on('data', data => {
      this.handlePacket(data, conn);
    });

    conn.on('close', () => {
      this.logSystem('Bir oyuncunun bağlantısı koptu.');
      const pid = conn.peer;
      this.clients = this.clients.filter(c => c !== conn);
      if (pid) delete this.clientNames[pid];
      if (this.isHost) $('mpClientCount').textContent = `${this.clients.filter(c => c.open).length + 1}/10`;
      if (pid) this.removeRemotePlayer(pid);
      if (this.isHost && pid) { this.broadcast({ type: 'player_leave', id: pid }); this.publishRoster(); }
    });
  },

  removeRemotePlayer(id) {
    const rp = this.remotePlayers[id];
    if (!rp) return;
    scene.remove(rp.group); scene.remove(rp.tagMesh);
    rp.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
    if (rp.tagMesh.material) rp.tagMesh.material.dispose();
    if (rp.tagTex) rp.tagTex.dispose();
    delete this.remotePlayers[id];
  },

  publishRoster() {
    if (!this.isHost) return;
    const players = [{ id: this.peer && this.peer.id || 'host', name: $('mpName').value || 'Ev Sahibi', host: true }];
    for (const conn of this.clients) if (conn.open) players.push({ id: conn.peer, name: this.clientNames[conn.peer] || 'Oyuncu', host: false });
    this.roster = players;
    this.broadcast({ type: 'roster_sync', players });
    renderRoster();
  },

  kickPlayer(id) {
    if (!this.isHost || !id || id === (this.peer && this.peer.id)) return;
    const conn = this.clients.find(c => c.peer === id && c.open);
    if (!conn) return;
    conn.send({ type: 'player_kicked', id });
    this.clients = this.clients.filter(c => c !== conn);
    delete this.clientNames[id];
    this.removeRemotePlayer(id);
    this.broadcast({ type: 'player_leave', id });
    this.publishRoster();
    $('mpClientCount').textContent = `${this.clients.filter(c => c.open).length + 1}/10`;
    setTimeout(() => { try { conn.close(); } catch (_) {} }, 180);
  },

  requestRoster() {
    if (this.isHost) this.publishRoster();
    else if (this.conn && this.conn.open) this.conn.send({ type: 'roster_request' });
  },

  leave() {
    const id = this.peer && this.peer.id;
    if (id) this.broadcast({ type: 'player_leave', id });
    if (this.isHost) {
      this.broadcast({ type: 'room_closed' });
      this.clients.slice().forEach(c => { try { c.close(); } catch (_) {} });
    } else if (this.conn) { try { this.conn.close(); } catch (_) {} }
    if (this.peer) { try { this.peer.destroy(); } catch (_) {} }
    Object.keys(this.remotePlayers).forEach(pid => this.removeRemotePlayer(pid));
    this.clients = []; this.remotePlayers = {}; this.clientNames = {}; this.roster = []; this.conn = null; this.peer = null;
    this.active = false; this.isHost = false;
  },

  broadcast(pkt) {
    if (this.isHost) {
      this.clients.forEach(c => { if (c.open) c.send(pkt); });
    } else if (this.conn && this.conn.open) {
      this.conn.send(pkt);
    }
  },

  sendState() {
    if (!this.active) return;
    const myId = (this.peer && this.peer.id) ? this.peer.id : (this.isHost ? 'host' : 'player');
    const pkt = {
      type: 'state',
      id: myId,
      name: $('mpName').value || (this.isHost ? 'Ev Sahibi' : 'Oyuncu'),
      x: player.x, y: player.y, z: player.z,
      yaw: player.yaw, pitch: player.pitch,
      crouch: player.crouching, eq, running: player.running,
      flash: flashOn, hp: player.hp,
      skin: equippedSkins['player'] || 'player_default',
      wskin: equippedSkins[String(eq)] || ''
    };
    this.broadcast(pkt);
  },

  sendAction(action) {
    if (!this.active) return;
    this.broadcast({ type: 'action', action });
  },

  handlePacket(data, sender) {
    if (data.type === 'handshake' && this.isHost) {
      this.clientNames[sender.peer] = (data.name || 'Oyuncu').slice(0, 15);
      setTimeout(() => {
        if (sender.open) sender.send({ type: 'sprays_sync', marks: sprayMarks.map(({ id, pos, normalX, normalZ }) => ({ id, pos, normalX, normalZ })) });
        this.publishRoster();
      }, 120);
    }
    if (data.type === 'roster_request') { if (this.isHost) this.publishRoster(); return; }
    if (data.type === 'roster_sync') { if (!this.isHost) { this.roster = data.players || []; renderRoster(); } return; }
    if (data.type === 'sprays_sync') {
      clearSprayMarks(); (data.marks || []).forEach(mark => createSprayMark(mark.id, mark.pos, mark.normalX, mark.normalZ, false)); return;
    }
    if (data.type === 'player_kicked') {
      this.active = false;
      Object.keys(this.remotePlayers).forEach(id => this.removeRemotePlayer(id));
      this.remotePlayers = {}; this.roster = []; clearSprayMarks();
      if (this.conn) { try { this.conn.close(); } catch (_) {} }
      if (this.peer) { try { this.peer.destroy(); } catch (_) {} }
      this.conn = null; this.peer = null; this.isHost = false;
      state = 'menu'; $('hud').classList.add('hidden');
      document.exitPointerLock && document.exitPointerLock();
      $('joinStatusDisplay').textContent = 'Ev sahibi seni odadan çıkardı.';
      showScreen('multiplayer'); return;
    }
    if (data.type === 'handshake') {
      this.logSystem(`${data.name} odaya katıldı!`);
      if (this.isHost) {
        sender.send({
          type: 'init_sync',
          seed: currentMapSeed,
          gridStr: exportGrid(),
          elevatorCell: ELEVATOR_CELL,
          sublevel: subLevel,
          night: night,
          hostName: $('mpName').value || 'Ev Sahibi',
          started: (state === 'playing')
        });
      }
    } else if (data.type === 'init_sync') {
      // İstemci: Haritayı sunucu ile aynı tohum ve grid ile birebir inşa et!
      currentMapSeed = data.seed;
      night = data.night || 1;
      subLevel = data.sublevel || 0;
      rebuildWorld(currentMapSeed, data.gridStr, data.elevatorCell);
      spawnPickups(currentMapSeed + night * 1000);
      this.logSystem(`Harita sunucuyla birebir eşitlendi!`);
      toast('Harita sunucuyla birebir eşitlendi!', 2500);
      if (data.started) {
        if (!this.isHost) {
          hideScreens();
          lockPointer();
          newGame(true);
        }
      } else {
        $('joinStatusDisplay').textContent = 'Odaya bağlandınız! Harita eşitlendi. Ev sahibinin oyunu başlatması bekleniyor...';
      }
    } else if (data.type === 'game_start') {
      currentMapSeed = data.seed;
      night = data.night || 1;
      subLevel = data.sublevel || 0;
      rebuildWorld(currentMapSeed, data.gridStr, data.elevatorCell);
      spawnPickups(currentMapSeed + night * 1000);
      hideScreens();
      lockPointer();
      newGame(true);
    } else if (data.type === 'floor_change') {
      enterFloor(data.floor, data.seed, data.grid, false, data.elevatorCell);
    } else if (data.type === 'sublevel_change') {
      subLevel=data.sublevel||0;
      rebuildWorld(data.seed,data.grid,data.elevatorCell);
      clearPickups(); spawnPickups(data.seed+night*1000);
      player.x=cellC(21); player.z=cellC(21); player.y=0; player.vy=0;
      computeField();
      for(const m of monsters.slice()) removeMonster(m);
    } else if (data.type === 'archive_open') {
      rebuildWorld(data.seed,data.grid,data.elevatorCell);
      const book=archiveBooks.find(b=>Math.hypot(b.x-data.x,b.z-data.z)<.5);
      if(book) book.open=true;
    } else if (data.type === 'game_win') {
      winGame();
    } else if (data.type === 'monsters_sync') {
      if (!this.isHost) {
        const activeIds = data.list.map(d => d.id);
        for (let i = monsters.length - 1; i >= 0; i--) {
          if (!activeIds.includes(monsters[i].id)) removeMonster(monsters[i]);
        }
        for (const d of data.list) {
          let m = monsters.find(x => x.id === d.id);
          if (!m) {
            m = spawnMonster(d.type, Math.floor(d.x / CELL), Math.floor(d.z / CELL));
            m.id = d.id;
            m.x = d.x; m.z = d.z; m.yaw = d.yaw;
          }
          m.targetX = d.x; m.targetZ = d.z; m.targetYaw = d.yaw; m.hp = d.hp;
          m.state = d.state; m.fall = d.fall; m.flashT = d.flashT; m.moved = d.moved;
        }
      }
    } else if (data.type === 'state') {
      const pid = data.id || sender.peer || 'remote';
      const myId = (this.peer && this.peer.id) ? this.peer.id : null;
      if (myId && pid === myId) return; // Kendi paketini yok say
      this.updateRemotePlayer(pid, data);
      if (this.isHost) {
        this.clients.forEach(c => { if (c !== sender && c.open) c.send(data); });
      }
    } else if (data.type === 'player_leave') {
      this.removeRemotePlayer(data.id);
      if (this.isHost) {
        this.clients = this.clients.filter(c => c !== sender);
        delete this.clientNames[data.id];
        this.clients.forEach(c => { if (c.open) c.send(data); });
        this.publishRoster();
      }
    } else if (data.type === 'room_closed') {
      Object.keys(this.remotePlayers).forEach(pid => this.removeRemotePlayer(pid));
      this.active = false;
      if (state !== 'menu') toMenu();
    } else if (data.type === 'room_full') {
      $('joinStatusDisplay').textContent = 'Oda dolu (10/10).';
      if (this.conn) this.conn.close();
    } else if (data.type === 'action') {
      this.handleRemoteAction(data.action);
      if (this.isHost) {
        this.clients.forEach(c => { if (c !== sender && c.open) c.send(data); });
      }
    }
  },

  updateRemotePlayer(id, data) {
    let rp = this.remotePlayers[id];
    if (!rp) {
      rp = this.createRemoteMesh(id, data.skin, data.name);
      this.remotePlayers[id] = rp;
      scene.add(rp.group);
      scene.add(rp.tagMesh);
      rp.curX = data.x;
      rp.curY = data.y;
      rp.curZ = data.z;
      rp.curYaw = data.yaw;
      rp.curPitch = data.pitch;
      rp.group.position.set(data.x, data.y, data.z);
      rp.group.rotation.y = data.yaw;
    }
    // Titremeyi önleyen akıcı LERP hedef koordinatları
    rp.targetX = data.x;
    rp.targetY = data.y;
    rp.targetZ = data.z;
    rp.targetYaw = data.yaw;
    rp.targetPitch = data.pitch;
    rp.targetCrouch = data.crouch ? 1 : 0;
    rp.running = !!data.running;
    rp.flash = data.flash;
    rp.eq = data.eq;
    if (data.name && rp.name !== data.name) {
      rp.name = data.name;
      this.updateNameTag(rp, data.name);
    }
  },

  updateNameTag(rp, nameText) {
    if (!rp.nameCanvas) return;
    const ctx = rp.nameCanvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(nameText || 'OYUNCU', 128, 42);
    if (rp.tagTex) rp.tagTex.needsUpdate = true;
  },

  createRemoteMesh(id, skinId, initialName) {
    const skin = SKINS_DATA.players.find(s => s.id === skinId) || SKINS_DATA.players[0];
    const group = new THREE.Group();
    const matSuit = new THREE.MeshStandardMaterial({ color: skin.suit, roughness: 0.7 });
    const matVest = new THREE.MeshStandardMaterial({ color: skin.vest, roughness: 0.5, metalness: 0.4 });
    const matHead = new THREE.MeshStandardMaterial({ color: skin.helmet, roughness: 0.5 });

    const legL = limb(0.9, 0.16, -0.18, 0.9, matSuit);
    const legR = limb(0.9, 0.16, 0.18, 0.9, matSuit);
    const torso = new THREE.Group(); torso.position.y = 0.9;
    const tm = new THREE.Mesh(BOX, matVest); tm.scale.set(0.5, 0.65, 0.28); tm.position.y = 0.32; torso.add(tm);
    const head = new THREE.Mesh(SPH, matHead); head.scale.set(0.2, 0.22, 0.2); head.position.y = 0.8; torso.add(head);

    const visor = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: skin.visor || 0x222222 }));
    visor.scale.set(0.24, 0.08, 0.1); visor.position.set(0, 0.82, -0.16); torso.add(visor);

    const spot = new THREE.SpotLight(0xfff1cc, 2.5, 30, Math.PI / 7, 0.5);
    spot.position.set(0.2, 0.5, -0.2); spot.target.position.set(0.2, 0.5, -5);
    torso.add(spot); torso.add(spot.target);

    const nameCanvas = document.createElement('canvas'); nameCanvas.width = 256; nameCanvas.height = 64;
    const ng = nameCanvas.getContext('2d');
    ng.fillStyle = 'rgba(0,0,0,0.65)'; ng.fillRect(0, 0, 256, 64);
    ng.fillStyle = '#facc15'; ng.font = 'bold 26px sans-serif'; ng.textAlign = 'center';
    ng.fillText(initialName || 'OYUNCU', 128, 42);
    const tagTex = new THREE.CanvasTexture(nameCanvas);
    const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, depthWrite: false }));

    group.add(legL, legR, torso);
    return {
      group, torso, head, legL, legR, spot, tagMesh, tagTex, nameCanvas,
      name: initialName || 'OYUNCU',
      curX: 0, curY: 0, curZ: 0, curYaw: 0, curPitch: 0,
      targetX: 0, targetY: 0, targetZ: 0, targetYaw: 0, targetPitch: 0,
      targetCrouch: 0, crouchVal: 0, walkCycle: 0, flash: false, eq: 0
    };
  },

  update(dt) {
    if (!this.active) return;
    const smooth = Math.min(1.0, dt * 20); // 60-144 FPS akıcı yumuşatma (LERP)
    for (const id in this.remotePlayers) {
      const rp = this.remotePlayers[id];
      if (!rp || !rp.group) continue;

      const dx = rp.targetX - rp.curX;
      const dz = rp.targetZ - rp.curZ;
      const distSq = dx * dx + dz * dz;

      // Işınlanma durumunda (10 metreden uzaksa) hemen koordinata atla
      if (distSq > 100) {
        rp.curX = rp.targetX;
        rp.curY = rp.targetY;
        rp.curZ = rp.targetZ;
        rp.curYaw = rp.targetYaw;
        rp.curPitch = rp.targetPitch;
      } else {
        rp.curX = lerp(rp.curX, rp.targetX, smooth);
        rp.curY = lerp(rp.curY, rp.targetY, smooth);
        rp.curZ = lerp(rp.curZ, rp.targetZ, smooth);

        // En kısa rotasyon yolu ile akıcı açı interpolasyonu (titremeyi yok eder)
        let diffYaw = rp.targetYaw - rp.curYaw;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        rp.curYaw += diffYaw * smooth;

        rp.curPitch = lerp(rp.curPitch, rp.targetPitch, smooth);
      }

      rp.group.position.set(rp.curX, rp.curY, rp.curZ);
      rp.group.rotation.y = rp.curYaw;
      if (rp.head) rp.head.rotation.x = rp.curPitch;

      // Akıcı eğilme / kalkma
      rp.crouchVal = lerp(rp.crouchVal, rp.targetCrouch, Math.min(1.0, dt * 10));
      if (rp.torso) rp.torso.position.y = lerp(0.9, 0.55, rp.crouchVal);
      if (rp.legL) rp.legL.scale.y = lerp(1.0, 0.6, rp.crouchVal);
      if (rp.legR) rp.legR.scale.y = lerp(1.0, 0.6, rp.crouchVal);

      // Yürüme animasyonu (bacak sallanması)
      const movedDist = Math.sqrt(distSq);
      if (movedDist > 0.04) {
        rp.walkCycle += dt * 10;
        const swing = Math.sin(rp.walkCycle) * 0.45;
        if (rp.legL) rp.legL.rotation.x = swing;
        if (rp.legR) rp.legR.rotation.x = -swing;
      } else {
        if (rp.legL) rp.legL.rotation.x = lerp(rp.legL.rotation.x, 0, dt * 8);
        if (rp.legR) rp.legR.rotation.x = lerp(rp.legR.rotation.x, 0, dt * 8);
      }

      // El feneri
      if (rp.spot) rp.spot.intensity = rp.flash ? 2.5 : 0;

      // İsim etiketini oyuncunun üzerinde kameraya bakacak şekilde güncelle
      if (rp.tagMesh) {
        rp.tagMesh.position.set(rp.curX, rp.curY + lerp(2.1, 1.7, rp.crouchVal), rp.curZ);
        rp.tagMesh.quaternion.copy(camera.quaternion);
      }
    }
  },

  handleRemoteAction(act) {
    if (act.type === 'shoot') {
      if (act.pos) signalPoolNoise(act.pos.x, act.pos.z, 38, 2.8);
      if (act.weapon === 2) AU.pistol();
      else if (act.weapon === 3) AU.shotgun();
      else if (act.weapon === 4) AU.m4a1();
      else if (act.weapon === 5) AU.smg();
    } else if (act.type === 'reload') {
      AU.reloadMagIn();
    } else if (act.type === 'monster_down') {
      spawnGoldCoin(act.pos.x, act.pos.z, act.gold);
    } else if (act.type === 'pickup_taken') {
      const idx = pickups.findIndex(p => Math.hypot(p.x - act.x, p.z - act.z) < 1.0);
      if (idx >= 0) { scene.remove(pickups[idx].g); pickups.splice(idx, 1); }
    } else if (act.type === 'spray') {
      createSprayMark(act.sprayId, act.pos, act.normalX, act.normalZ, false);
    } else if (act.type === 'hit_monster' && this.isHost) {
      const m = monsters.find(x => x.id === act.id);
      if (m && m.state !== 'down') hitMonster(m, act.dmg, act.stun, act.dir);
    }
  },

  logSystem(msg) {
    const box = $('chatMessages');
    const row = document.createElement('div');
    row.className = 'chat-msg system';
    row.textContent = msg;
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;
  }
};

const sprayMarks = [];
let sprayCooldown = 0;
function clearSprayMarks() {
  for (const mark of sprayMarks) {
    scene.remove(mark.mesh);
    mark.mesh.geometry.dispose(); mark.mesh.material.map.dispose(); mark.mesh.material.dispose();
  }
  sprayMarks.length = 0;
}
function sprayTexture(sprayId) {
  const item = SKINS_DATA.sprays.find(s => s.id === sprayId) || SKINS_DATA.sprays[0];
  const c = mkCanvas(256,256), g = c.getContext('2d'), color = '#' + item.col.toString(16).padStart(6,'0');
  g.translate(128,128); g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, r = 55 + Math.random() * 52;
    g.globalAlpha = .25 + Math.random() * .55; g.beginPath(); g.arc(Math.cos(a)*r,Math.sin(a)*r,2+Math.random()*6,0,Math.PI*2); g.fill();
  }
  g.globalAlpha = 1; g.lineWidth = 15;
  if (sprayId === 'spray_cross') {
    g.beginPath(); g.moveTo(-48,-48); g.lineTo(48,48); g.moveTo(48,-48); g.lineTo(-48,48); g.stroke();
    g.lineWidth = 22; g.beginPath(); g.moveTo(0,-62); g.lineTo(0,62); g.moveTo(-62,0); g.lineTo(62,0); g.stroke();
  } else if (sprayId === 'spray_skull') {
    g.beginPath(); g.ellipse(0,-12,55,62,0,0,Math.PI*2); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(-21,-15,12,0,Math.PI*2); g.arc(21,-15,12,0,Math.PI*2); g.fill();
    g.fillRect(-20,35,40,24); g.fillStyle = '#111'; for (let x=-14;x<=14;x+=9) g.fillRect(x,38,4,17);
  } else if (sprayId === 'spray_eyes') {
    for (const x of [-38,38]) { g.beginPath(); g.ellipse(x,0,32,20,0,0,Math.PI*2); g.stroke(); g.beginPath(); g.arc(x,0,9,0,Math.PI*2); g.fill(); }
    g.lineWidth=10; g.beginPath(); g.moveTo(-75,-34);g.lineTo(-15,-28);g.moveTo(15,-28);g.lineTo(75,-34);g.stroke();
  } else {
    g.lineWidth=18; g.beginPath(); g.moveTo(-72,0); g.lineTo(57,0); g.lineTo(18,-39); g.moveTo(57,0); g.lineTo(18,39); g.stroke();
  }
  g.globalAlpha=1; const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
}
function createSprayMark(sprayId, pos, normalX, normalZ, broadcast) {
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) return;
  const tex = sprayTexture(sprayId), geometry = new THREE.PlaneGeometry(.9,.9);
  const material = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const mesh = new THREE.Mesh(geometry, material); mesh.position.set(pos.x,pos.y,pos.z); mesh.rotation.y = Math.atan2(normalX,normalZ); scene.add(mesh);
  const mark = { id: sprayId, pos: { x:pos.x,y:pos.y,z:pos.z }, normalX, normalZ, mesh };
  sprayMarks.push(mark);
  if (sprayMarks.length > 80) {
    const old = sprayMarks.shift(); scene.remove(old.mesh); old.mesh.geometry.dispose(); old.mesh.material.map.dispose(); old.mesh.material.dispose();
  }
  if (broadcast && NET.active) NET.sendAction({ type: 'spray', sprayId, pos: mark.pos, normalX, normalZ });
}
function doSpray() {
  if (sprayCooldown > 0) { toast('Sprey boyanın dolmasını bekle.'); return; }
  const item = SKINS_DATA.sprays.find(s => s.id === equippedSpray && ownedSprays.includes(s.id));
  if (!item) { toast('Önce marketten bir sprey deseni seç.'); return; }
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  let hit = null;
  for (let d = .35; d <= 4.2; d += .08) {
    const x = camera.position.x + dir.x*d, z = camera.position.z + dir.z*d;
    if (isWall(x,z)) { hit = { x, y: camera.position.y + dir.y*d, z }; break; }
  }
  if (!hit || hit.y < .15 || hit.y > H - .15) { toast('Sprey için yakındaki bir duvara bak.'); return; }
  const cx = Math.floor(hit.x / CELL), cz = Math.floor(hit.z / CELL);
  let nx=0, nz=0;
  if (Math.abs(dir.x) > Math.abs(dir.z)) {
    nx = dir.x > 0 ? -1 : 1; hit.x = (dir.x > 0 ? cx*CELL : (cx+1)*CELL) + nx*.018;
  } else {
    nz = dir.z > 0 ? -1 : 1; hit.z = (dir.z > 0 ? cz*CELL : (cz+1)*CELL) + nz*.018;
  }
  createSprayMark(item.id, hit, nx, nz, true); sprayCooldown=1.1; AU.click(); toast(`${item.name} sıkıldı.`);
}

function renderRoster() {
  const list = $('rosterList');
  if (!list) return;
  list.innerHTML = '';
  const players = NET.active ? NET.roster : [{ id: 'solo', name: 'Tek oyunculu', host: true }];
  $('rosterCount').textContent = NET.active ? `${players.length}/10 · TAB: KAPAT` : '1/1 · TAB: KAPAT';
  if (!players.length) {
    const empty = document.createElement('div'); empty.className = 'roster-row'; empty.textContent = 'Henüz oyuncu yok'; list.appendChild(empty); return;
  }
  players.forEach((person, index) => {
    const row = document.createElement('div'); row.className = 'roster-row';
    const label = document.createElement('span'); label.textContent = person.name || 'Oyuncu';
    const role = document.createElement('small'); role.textContent = person.host ? 'EV SAHİBİ' : `OYUNCU ${index}`;
    label.appendChild(role); row.appendChild(label);
    if (NET.isHost && !person.host) {
      const kick = document.createElement('button'); kick.className = 'roster-kick'; kick.textContent = 'ODADAN AT';
      kick.onclick = () => NET.kickPlayer(person.id); row.appendChild(kick);
    }
    list.appendChild(row);
  });
}

function updateMiniMap(dt) {
  miniMapT -= dt;
  if (miniMapT > 0) return;
  miniMapT = .12;
  const canvas = $('minimap'); if (!canvas) return;
  const g = canvas.getContext('2d'), size=canvas.width, cell=size/N;
  g.fillStyle='#071014'; g.fillRect(0,0,size,size);
  const pcx=Math.floor(player.x/CELL), pcz=Math.floor(player.z/CELL), radius=7;
  for (let y=Math.max(0,pcz-radius);y<=Math.min(N-1,pcz+radius);y++) for(let x=Math.max(0,pcx-radius);x<=Math.min(N-1,pcx+radius);x++) {
    if (Math.hypot(x-pcx,y-pcz)>radius || !los(player.x,player.z,cellC(x),cellC(y))) continue;
    exploredCells[y*N+x]=1;
  }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
    if(!exploredCells[y*N+x]) continue;
    g.fillStyle=grid[y][x] ? '#607378' : '#19343a';
    g.fillRect(x*cell,y*cell,Math.ceil(cell),Math.ceil(cell));
  }
  for(const p of NET.roster) {
    if(!p.host) {
      const rp=NET.remotePlayers[p.id]; if(!rp) continue;
      g.fillStyle='#67d5ff'; g.beginPath(); g.arc(rp.curX/CELL*cell,rp.curZ/CELL*cell,cell*.72,0,Math.PI*2); g.fill();
    }
  }
  const px=player.x/CELL*cell, pz=player.z/CELL*cell;
  g.save(); g.translate(px,pz); g.rotate(player.yaw); g.fillStyle='#ffe16b';
  g.beginPath(); g.moveTo(0,-cell*1.25); g.lineTo(cell*.8,cell*.8); g.lineTo(0,cell*.4); g.lineTo(-cell*.8,cell*.8); g.closePath(); g.fill(); g.restore();
}

$('btnMultiplayer').onclick = () => {
  AU.init();
  prevScreen = 'menu';
  if (detectedHostIp && $('joinCodeInput') && !$('joinCodeInput').value) {
    $('joinCodeInput').placeholder = `Örn: ${detectedHostIp} veya ARKA-XXXX`;
  }
  showScreen('multiplayer');
};
$('btnMpBack').onclick = () => showScreen('menu');
$('btnHostCreate').onclick = () => {
  AU.init();
  night = 1;
  currentMapSeed = Math.floor(Math.random() * 900000) + 100000;
  rebuildWorld(currentMapSeed);
  spawnPickups(currentMapSeed + night * 1000);
  NET.initHost($('mpName').value);
};
$('btnHostStart').onclick = () => {
  NET.broadcast({ type: 'game_start', seed: currentMapSeed, gridStr: exportGrid(), elevatorCell:ELEVATOR_CELL, sublevel:subLevel, night: night });
  hideScreens();
  lockPointer();
  newGame(true);
};
$('btnJoinConnect').onclick = () => { AU.init(); NET.initJoin($('joinCodeInput').value, $('mpName').value); };

/* ================= OYUN AKIŞI ================= */
function startNight(n, resetPos) {
  night = n; subLevel=0; nightT = 0; spawnT = cfgN().spawn * 0.6; calm = 0; blackout = 0;
  for (const m of monsters.slice()) removeMonster(m); respawnQ.length = 0;
  if (resetPos) { player.x = cellC(21); player.z = cellC(21); }
  player.vx = player.vz = 0; computeField();
  spawnPickups(currentMapSeed + night * 1000);
  applyFloorTheme();
  if (!NET.active || NET.isHost) {
    const c0 = Math.min(cfgN().max, 1 + Math.floor(n / 2));
    for (let i = 0; i < c0; i++) trySpawn(pick(cfgN().types));
  }
}

function beginNightIntro(first) {
  showTransition([FLOORS[night - 1].name, first ? 'Asansörü bul. Birlikte binmeden çalışmaz.' : FLOORS[night - 1].sub], 2400, () => {
    state = 'playing'; if (document.pointerLockElement !== canvas) pauseGame(); else toast('F: Fener — [B]: Market — [Ctrl]: Eğil', 4500);
  });
}

function newGame(keepSeed) {
  rosterOpen = false; $('rosterOverlay').classList.add('hidden');
  player.hp = 100; player.psy = 100; player.stamina = 100; player.staminaWait = 0; player.staminaExhausted = false; player.yaw = 0; player.pitch = 0; flashOn = true; flashCd = 0; atk = null; reloading = null; inspecting = null;
  hasWeapon.fill(false);
  hasWeapon[0] = true;
  hasWeapon[2] = true;
  weaponState[2].mag = WEAPONS[2].maxMag;
  weaponState[2].reserve = WEAPONS[2].reserve;
  setEq(2);
  if (!keepSeed && (!NET.active || NET.isHost)) {
    currentMapSeed = Math.floor(Math.random() * 900000) + 100000;
    rebuildWorld(currentMapSeed);
    if (NET.active && NET.isHost) {
      NET.broadcast({ type: 'game_start', seed: currentMapSeed, gridStr: exportGrid(), elevatorCell:ELEVATOR_CELL, sublevel:subLevel, night: 1 });
    }
  }
  startNight(1, true); player.yaw = Math.PI; hideScreens(); $('hud').classList.remove('hidden'); beginNightIntro(true);
}

function retryNight() {
  player.hp = 100; player.psy = 100; player.stamina = 100; player.staminaWait = 0; player.staminaExhausted = false; atk = null; reloading = null; inspecting = null;
  startNight(night, true); hideScreens(); beginNightIntro(false);
}

function gameOver(why) {
  if (state === 'over') return; state = 'over'; trToken++; $('transition').classList.remove('show');
  document.exitPointerLock && document.exitPointerLock(); AU.lose(); $('overWhy').textContent = why;
  setTimeout(() => { if (state === 'over') showScreen('over'); }, 900);
}

function winGame() {
  if (NET.active && NET.isHost) NET.broadcast({ type: 'game_win' });
  state = 'win'; document.exitPointerLock && document.exitPointerLock(); AU.win(); setTimeout(() => { if (state === 'win') showScreen('win'); }, 600);
}

function pauseGame() { if (state !== 'playing') return; state = 'paused'; showScreen('pause'); }
function toMenu() { if (NET.active) NET.leave(); state = 'menu'; trToken++; $('transition').classList.remove('show'); $('hud').classList.add('hidden'); showScreen('menu'); document.exitPointerLock && document.exitPointerLock(); }
function lockPointer() { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }

/* ================= HAREKET VE FİZİK ================= */
function movePlayer(dt) {
  const fw = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  player.crouching = !!(keys.ControlLeft || keys.ControlRight);
  const wantsRun = !player.crouching && (keys.ShiftLeft || keys.ShiftRight) && fw > 0 && (fw || st);
  if (!wantsRun) player.staminaExhausted = false;
  if (wantsRun && !player.staminaExhausted && player.stamina > 0) {
    player.running = true;
    player.stamina = Math.max(0, player.stamina - 32 * dt);
    if (player.stamina <= 0) player.staminaExhausted = true;
    player.staminaWait = .9;
  } else {
    player.running = false;
    player.staminaWait = Math.max(0, player.staminaWait - dt);
    if (!wantsRun && player.staminaWait <= 0) player.stamina = Math.min(100, player.stamina + 23 * dt);
  }

  const targetEye = player.crouching ? EYE_CROUCH : EYE_STAND;
  player.eyeY = lerp(player.eyeY, targetEye, Math.min(1, dt * 14));

  const sp = player.crouching ? 2.0 : player.running ? 5.8 : 3.3;
  const f = fwdVec(), r = [Math.cos(player.yaw), -Math.sin(player.yaw)];
  let tx = f[0] * fw + r[0] * st, tz = f[1] * fw + r[1] * st; const l = Math.hypot(tx, tz) || 1;
  tx = tx / l * sp * (fw || st ? 1 : 0); tz = tz / l * sp * (fw || st ? 1 : 0);

  const a = Math.min(1, dt * (player.onGround ? 12 : 3)); player.vx = lerp(player.vx, tx, a); player.vz = lerp(player.vz, tz, a);
  const R = 0.35, px = player.x, pz = player.z; let nx = px + player.vx * dt, nz = pz;
  const blk = (x, z) => isWall(x - R, z - R) || isWall(x + R, z - R) || isWall(x - R, z + R) || isWall(x + R, z + R);
  if (blk(nx, pz)) nx = px; nz = pz + player.vz * dt; if (blk(nx, nz)) nz = pz;
  player.x = nx; player.z = nz;

  if (keys.Space && player.onGround && !player.crouching) {
    player.vy = 4.8;
    player.onGround = false;
  }
  player.vy -= 14 * dt; player.y += player.vy * dt;
  if (player.y <= 0) { player.y = 0; player.vy = 0; player.onGround = true; }

  const spd = Math.hypot(player.x - px, player.z - pz) / dt;
  if (player.onGround && spd > 0.5 && !player.crouching) {
    bobT += dt * spd * 2.2; stepAcc += spd * dt;
    if (stepAcc > (player.running ? 2.2 : 1.7)) {
      stepAcc = 0; AU.step(player.running);
      signalPoolNoise(player.x, player.z, player.crouching ? 5 : player.running ? 22 : 10, .65);
    }
  }
  player.noise = spd;
  return spd;
}

/* ================= GİRDİ YÖNETİMİ ================= */
document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'Tab'].includes(e.code)) e.preventDefault();

  if (e.code === 'Escape' && rosterOpen) {
    rosterOpen = false; $('rosterOverlay').classList.add('hidden');
    if (state === 'playing') lockPointer();
    return;
  }

  if (e.code === 'Escape') {
    if (!$('shopModal').classList.contains('hidden')) {
      closeShop();
      return;
    }
  }

  if (state !== 'playing') return;

  if (e.code === 'Tab' && !e.repeat) {
    rosterOpen = !rosterOpen;
    $('rosterOverlay').classList.toggle('hidden', !rosterOpen);
    if (rosterOpen) { renderRoster(); NET.requestRoster(); if (document.pointerLockElement === canvas) document.exitPointerLock(); }
    else lockPointer();
    return;
  }
  if (rosterOpen) return;

  if (e.code === 'Digit1') setEq(0);
  else if (e.code === 'Digit2') setEq(1);
  else if (e.code === 'Digit3') setEq(2);
  else if (e.code === 'Digit4') setEq(3);
  else if (e.code === 'Digit5') setEq(4);
  else if (e.code === 'Digit6') setEq(5);
  else if (e.code === 'KeyQ' && !e.repeat) {
    cycleWeapon(-1);
  }
  else if (e.code === 'KeyE' && !e.repeat) {
    const np = nearestPickup();
    if (Math.hypot(player.x - cellC(ELEVATOR_CELL), player.z - cellC(ELEVATOR_CELL)) <= 2.6 || stairPoints.some(s=>Math.hypot(player.x-s.x,player.z-s.z)<1.8) || archiveBooks.some(b=>!b.open&&Math.hypot(player.x-b.x,player.z-b.z)<2)) interact();
    else if (np) interact();
    else cycleWeapon(1);
  }
  else if (e.code === 'KeyR' && !e.repeat) startReload();
  else if (e.code === 'KeyV' && !e.repeat) startInspect();
  else if (e.code === 'KeyB' && !e.repeat) toggleShop();
  else if (e.code === 'KeyF' && !e.repeat) { flashOn = !flashOn; AU.click(); }
  else if (e.code === 'KeyT' && !e.repeat) doSpray();
});

document.addEventListener('keyup', e => { keys[e.code] = false; });
document.addEventListener('mousemove', e => {
  if (state !== 'playing' || document.pointerLockElement !== canvas) return;
  player.yaw -= e.movementX * 0.0022 * settings.sens;
  player.pitch = clamp(player.pitch - e.movementY * 0.0022 * settings.sens, -1.45, 1.45);
});

document.addEventListener('wheel', e => {
  if (state !== 'playing') return;
  cycleWeapon(e.deltaY > 0 ? 1 : -1);
});

document.addEventListener('mousedown', e => {
  if (e.button === 0 && state === 'playing' && document.pointerLockElement === canvas) {
    mouseHeld = true;
    if (inspecting) inspecting = null;
    attack();
  }
});
document.addEventListener('mouseup', e => { if (e.button === 0) mouseHeld = false; });

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  if (!locked) mouseHeld = false;
  if (!locked && state === 'playing') {
    if ($('shopModal').classList.contains('hidden') && !rosterOpen) pauseGame();
  } else if (locked && state === 'paused') {
    state = 'playing'; hideScreens();
  }
});

window.addEventListener('blur', () => { mouseHeld = false; for (const k in keys) keys[k] = false; rosterOpen = false; $('rosterOverlay').classList.add('hidden'); });
window.addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  menuCam.aspect = camera.aspect; menuCam.updateProjectionMatrix();
});

/* ================= ANA GÜNCELLEME ================= */
let netSyncT = 0;
function updateGame(dt) {
  const cfg = cfgN();
  nightT += dt;

  movePlayer(dt);
  fallCooldown=Math.max(0,fallCooldown-dt);
  const pit=fallZones.find(h=>Math.hypot(player.x-h.x,player.z-h.z)<h.r);
  if(pit&&fallCooldown<=0) { fallCooldown=2.8; if(!startSublevelTransition(subLevel-1,'fall')) { player.x=cellC(21); player.z=cellC(21); player.y=0; player.vy=0; } }
  gasT+=dt; gasExposure=0;
  if(night===5) for(const zone of gasZones) {
    zone.phase+=dt; zone.active=(Math.sin(zone.phase*.7)>.48);
    zone.cloud.visible=zone.active;
    zone.pipe.material.emissive.setHex(zone.active?0xff4b12:0x000000);
    zone.pipe.material.emissiveIntensity=zone.active?1.3:.1;
    if(zone.active) { const d=Math.hypot(player.x-zone.x,player.z-zone.z); if(d<5.5) gasExposure=Math.max(gasExposure,1-d/6); }
  }
  if(gasExposure>0) { gasDamageT-=dt; if(gasDamageT<=0) { gasDamageT=.55; player.hp=Math.max(0,player.hp-3*gasExposure); if(player.hp<=0) { gameOver('Fabrika borularındaki sıcak gaz seni yere serdi.'); return; } } }
  sprayCooldown = Math.max(0, sprayCooldown - dt);
  updateMiniMap(dt);
  updatePoolCreatures(dt);
  fieldT -= dt; if (fieldT <= 0) { fieldT = 0.3; computeField(); }

  cd -= dt; flashCd = Math.max(0, flashCd - dt);
  if (mouseHeld && WEAPONS[eq].auto && cd <= 0) attack();
  updateReload(dt);
  updateInspect(dt);

  if (atk) {
    atk.t += dt;
    if (!atk.done && atk.t >= atk.hitAt) {
      atk.done = true;
      if (atk.w === 0) doFlashBlast();
      else if (atk.w === 1) doMeleeHit();
    }
    if (atk.t >= atk.dur) atk = null;
  }

  // Canavarlar
  if (!NET.active || NET.isHost) {
    for (const m of monsters.slice()) {
      if (updateMonster(m, dt)) continue;
      animateMonster(m, dt);
    }
    spawnT -= dt;
    for (const rq of respawnQ) rq.t -= dt;
    if (spawnT <= 0) {
      spawnT = cfg.spawn * rnd(0.8, 1.3);
      if (monsters.length < cfg.max) {
        const i = respawnQ.findIndex(r => r.t <= 0);
        if (i >= 0) { if (trySpawn(respawnQ[i].type)) respawnQ.splice(i, 1); }
        else trySpawn(pick(cfg.types));
      }
    }

    // Host, canavar durumlarını client'lara senkronize eder
    if (NET.active && NET.isHost) {
      const mList = monsters.map(m => ({
        id: m.id, type: m.type, x: m.x, z: m.z, yaw: m.yaw, hp: m.hp, maxHp: m.maxHp,
        state: m.state, fall: m.fall, flashT: m.flashT, moved: m.moved
      }));
      NET.broadcast({ type: 'monsters_sync', list: mList });
    }
  } else {
    // İstemci: canavarları pürüzsüz LERP ile oynatır (titremeyi engeller)
    for (const m of monsters) {
      if (m.targetX !== undefined) {
        m.x = lerp(m.x, m.targetX, Math.min(1.0, dt * 16));
        m.z = lerp(m.z, m.targetZ, Math.min(1.0, dt * 16));
        if (m.targetYaw !== undefined) {
          let dy = m.targetYaw - m.yaw;
          while (dy < -Math.PI) dy += Math.PI * 2;
          while (dy > Math.PI) dy -= Math.PI * 2;
          m.yaw += dy * Math.min(1.0, dt * 16);
        }
      }
      animateMonster(m, dt);
    }
  }

  let drain = 0;
  for (const m of monsters) {
    if (m.state === 'down') continue; const d = Math.hypot(m.x - player.x, m.z - player.z);
    if (!flashOn && m.inView && d < 32) drain += (m.type === 'watcher' ? 4.5 : 2.6) * (1 - d / 36);
    if (m.state === 'chase' && d < 14) drain += 1.3;
  }
  if (drain > 0) { player.psy -= drain * cfg.drain * dt; calm = 0; }
  else { calm += dt; if (calm > 6) player.psy = Math.min(100, player.psy + 0.5 * dt); }
  if (player.psy <= 0) { player.psy = 0; gameOver('Aklını kaybettin. Koridorlar seni yuttu.'); return; }

  for (const p of pickups) {
    p.g.rotation.y += dt * 1.5;
    p.g.position.y = 0.25 + Math.sin(T * 2.5 + p.x) * 0.05;
  }
  const np = nearestPickup();
  const elevatorNear = Math.hypot(player.x - cellC(ELEVATOR_CELL), player.z - cellC(ELEVATOR_CELL)) <= 2.6;
  const stairNear=stairPoints.find(s=>Math.hypot(player.x-s.x,player.z-s.z)<1.8);
  const bookNear=archiveBooks.some(b=>!b.open&&Math.hypot(player.x-b.x,player.z-b.z)<2);
  if (elevatorNear) {
    el.prompt.classList.remove('hidden');
    el.prompt.textContent = night === 5 ? 'E — Asansöre bin ve çıkışı tamamla' : 'E — Asansöre bin (tüm oyuncular gerekli)';
  } else if(stairNear) { el.prompt.classList.remove('hidden'); el.prompt.textContent=`E — Merdivenle ${stairNear.dir>0?'üst':'alt'} kata geç`;
  } else if(bookNear) { el.prompt.classList.remove('hidden'); el.prompt.textContent='E — Arşiv kitabına dokun';
  } else if(pit) { el.prompt.classList.remove('hidden'); el.prompt.textContent='Zemin çöktü!';
  } else if (np) {
    el.prompt.classList.remove('hidden');
    el.prompt.textContent = 'E — ' + (
      np.type === 'gold' ? `${np.amount} Altın Al` :
      np.type === 'ammo' ? 'Mühimmat Al' :
      np.type === 'med' ? 'İlk Yardım Çantası Al' :
      np.type === 'water' ? 'Badem Suyu İç' : 'Yerdeki Silahı Al'
    );
  } else el.prompt.classList.add('hidden');

  if (toastT > 0) { toastT -= dt; if (toastT <= 0) el.toast.classList.remove('on'); }
  if (hitmarkerT > 0) { hitmarkerT -= dt; if (hitmarkerT <= 0) $('hitmarker').classList.remove('active'); }

  updateBlood(dt);
  updateHUD();

  netSyncT += dt;
  if (netSyncT >= 0.03) {
    netSyncT = 0;
    if (NET.active) NET.sendState();
  }
}

/* ================= EFEKTLER ================= */
const grainC = $('grain'), grainG = grainC.getContext('2d'); grainC.width = 200; grainC.height = 112;
let fxT = 0, grainT = 0, lastFilter = '';
function updateEffects(dt, playing) {
  const k = clamp(1 - player.psy / 100, 0, 1), lowHp = player.hp < 35;
  shake = Math.max(0, shake - dt * 2.2);
  const sh = shake * 0.05, bob = settings.bob ? Math.sin(bobT) * 0.04 * clamp(Math.hypot(player.vx, player.vz) / 3.3, 0, 1.5) : 0;

  camera.position.set(player.x + (Math.random() - .5) * sh, player.eyeY + player.y + bob + (Math.random() - .5) * sh, player.z + (Math.random() - .5) * sh);
  camera.rotation.set(player.pitch + (Math.random() - .5) * sh * .6, player.yaw, Math.sin(T * 0.8) * 0.02 * k + (Math.random() - .5) * sh * .5);
  camera.fov = settings.fov + Math.sin(T * 0.6) * k * 4 + (player.running ? 4 : 0); camera.updateProjectionMatrix();
  scene.fog.density = 0.045 + k * 0.022 + gasExposure * .12;

  const fl = flashOn ? 1 : 0; let fm = fl;
  if (k > 0.35 && Math.random() < k * 0.08) fm = 0.15; if (nightT > 0 && Math.sin(T * 40) > 0.98 && k > 0.2) fm *= 0.5;
  flash.intensity = 2.8 * fm;
  camFill.intensity = flashOn ? 0.12 : 0.04;

  fxT -= dt; if (fxT <= 0) {
    fxT = 0.12;
    $('vignette').style.opacity = (0.4 + k * 0.6 + (lowHp ? 0.15 + Math.sin(T * 6) * 0.1 : 0)).toFixed(2);
    $('grain').style.opacity = (0.1 + k * 0.35).toFixed(2);
    const blur = k > 0.45 ? (k - 0.45) * 5 : 0;
    const f = `blur(${(blur + gasExposure * 3).toFixed(1)}px) saturate(${(1 - k * 0.55).toFixed(2)}) contrast(${(1 + k * 0.3).toFixed(2)})`;
    if (f !== lastFilter) { lastFilter = f; canvas.style.filter = f; }
  }
  grainT -= dt; if (grainT <= 0) {
    grainT = 0.07; const id = grainG.createImageData(200, 112), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    grainG.putImageData(id, 0, 0);
  }
  if (!playing) return;
  if (Math.random() < k * 0.9 * dt) { canvas.classList.add('glitch'); setTimeout(() => canvas.classList.remove('glitch'), 150); }
  if (k > 0.45 && Math.random() < k * 0.15 * dt) blackout = rnd(0.15, 0.45);
  if (blackout > 0) blackout -= dt;

  if (AU.ready) {
    AU.dis.gain.value = lerp(AU.dis.gain.value, k > 0.3 ? (k - 0.3) * 0.12 : 0, 0.02);
    AU.hum.gain.value = 0.05 + (Math.random() - .5) * 0.02 * (1 + k * 3);
    AU.drone.gain.value = 0.07 + k * 0.08;
    AU.listener(player.x, player.z, -Math.sin(player.yaw), -Math.cos(player.yaw));
    lastHeart -= dt; const hot = k > 0.5 || lowHp || monsters.some(m => m.state === 'chase' && Math.hypot(m.x - player.x, m.z - player.z) < 12);
    if (hot && lastHeart <= 0) { AU.heart(); lastHeart = lerp(1.1, 0.55, Math.max(k, lowHp ? 0.8 : 0)); }
    whisperT -= dt; if (whisperT <= 0) { whisperT = rnd(14, 30) * (1.2 - k); if (k > 0.25) AU.whisper(); }
    distantT -= dt; if (distantT <= 0) {
      distantT = rnd(9, 20); const a = rnd(0, 6.28), r = rnd(25, 45), n = 4 + ((Math.random() * 5) | 0), pos = { x: player.x + Math.cos(a) * r, z: player.z + Math.sin(a) * r };
      for (let i = 0; i < n; i++) AU.burst({ dur: .1, freq: 260, gain: .25, delay: i * .58, pos, wet: .9 });
    }
    growlT -= dt; if (growlT <= 0) { growlT = rnd(16, 32); const a = rnd(0, 6.28), r = rnd(30, 50); AU.growl({ x: player.x + Math.cos(a) * r, z: player.z + Math.sin(a) * r }, rnd(.8, 1.2)); }
  }
}

/* ================= MENÜ SAHNESİ ================= */
const menuScene = new THREE.Scene(); menuScene.background = new THREE.Color(0x0b0803); menuScene.fog = new THREE.FogExp2(0x0b0803, 0.06);
const menuCam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 120);
const mlights = [], mpanels = [];
let menuMon;
(function buildMenu() {
  const ct = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 240), new THREE.MeshStandardMaterial({ map: ct(floorTex, 2, 120), roughness: 1 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -80); menuScene.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(4, 240), new THREE.MeshStandardMaterial({ map: ct(ceilTex, 2, 120), roughness: 1 }));
  ce.rotation.x = Math.PI / 2; ce.position.set(0, H, -80); menuScene.add(ce);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(240, H), new THREE.MeshStandardMaterial({ map: ct(wallTex, 60, 1), roughness: 1 }));
    w.rotation.y = -s * Math.PI / 2; w.position.set(s * 2, H / 2, -80); menuScene.add(w);
  }
  for (let z = 8; z > -160; z -= 16) for (const s of [-1, 1]) { const p = new THREE.Mesh(BOX, wallMat); p.scale.set(.9, H, .9); p.position.set(s * 1.55, H / 2, z); menuScene.add(p); }
  for (let z = 8; z > -160; z -= 8) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, 2.4), new THREE.MeshBasicMaterial({ color: 0xffeeaa })); m.position.set(0, H - .03, z); menuScene.add(m); mpanels.push({ m, z, ph: rnd(0, 50) });
  }
  for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(0xffe19a, 2, 20, 2); menuScene.add(l); mlights.push(l); }
  menuScene.add(new THREE.HemisphereLight(0xd8c98a, 0x2a2010, 0.22));
  const b = buildMonster('stalker'); menuScene.add(b.group); menuMon = b;
})();
let menuZ = 0;
function renderMenu(dt) {
  menuZ -= dt * 0.55; if (menuZ < -16) menuZ += 16;
  menuCam.position.set(Math.sin(T * 0.3) * 0.12, 1.65 + Math.sin(T * 1.1) * 0.03, menuZ);
  menuCam.rotation.set(Math.sin(T * 0.4) * 0.02, Math.sin(T * 0.25) * 0.06, Math.sin(T * 0.3) * 0.01);
  const base = Math.floor(menuZ / 8) * 8;
  mlights.forEach((l, i) => {
    const z = base + 8 - i * 8, ph = (z / 8) * 3.7;
    const fk = Math.sin(T * 11 + ph) + Math.sin(T * 5.3 + ph * 2); const on = fk > -1.35 ? 1 : 0.1;
    l.position.set(0, H - .5, z); l.intensity = 2.2 * on * (i === 2 ? 1 : 0.9);
  });
  for (const p of mpanels) { const fk = Math.sin(T * 11 + (p.z / 8) * 3.7) + Math.sin(T * 5.3 + (p.z / 8) * 7.4); const v = fk > -1.35 ? 1 : 0.12; p.m.material.color.setRGB(1 * v, .93 * v, .67 * v); }
  const ph = (T % 9) / 9, vis = ph > 0.55 && ph < 0.75 ? Math.min(1, (0.75 - ph) * 12, (ph - 0.55) * 12) : 0, g = menuMon.group;
  g.position.set(0, 0, menuZ - 30); g.rotation.y = 0; menuMon.mats[0].opacity = vis * 0.95; menuMon.mats[1].opacity = vis; g.visible = vis > 0.02;
  renderer.render(menuScene, menuCam);
}

/* ================= ANA DÖNGÜ ================= */
const clk = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clk.getDelta(), 0.05); T += dt;
  if (state === 'menu') { canvas.style.filter = ''; lastFilter = ''; renderMenu(dt); return; }
  if (state === 'playing') updateGame(dt);
  if (state === 'playing' || state === 'transition') {
    if (state === 'transition') for (const m of monsters) animateMonster(m, dt);
    updateLamps(dt, T); updateEffects(dt, state === 'playing'); updateVM(dt);
  } else updateLamps(dt * 0, T);
  if (NET.active) NET.update(dt);
  renderer.render(scene, camera);
}

/* ================= AYARLAR VE ETKİNLİKLER ================= */
function applyGraphics() {
  renderer.shadowMap.enabled = settings.shadows; flash.castShadow = settings.shadows; renderer.toneMappingExposure = settings.bright;
  scene.traverse(o => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); } });
  AU.setVol(settings.volume); camera.fov = settings.fov; camera.updateProjectionMatrix();
}
function syncSettingsUI() {
  $('sVol').value = settings.volume; $('sSens').value = settings.sens; $('sFov').value = settings.fov; $('sBright').value = settings.bright;
  $('sShadow').checked = settings.shadows; $('sBob').checked = settings.bob;
  $('vVol').textContent = Math.round(settings.volume * 100) + '%'; $('vSens').textContent = settings.sens.toFixed(2); $('vFov').textContent = settings.fov + '°'; $('vBright').textContent = settings.bright.toFixed(2);
}
const bindRange = (id, key) => $(id).addEventListener('input', e => { settings[key] = parseFloat(e.target.value); syncSettingsUI(); AU.setVol(settings.volume); renderer.toneMappingExposure = settings.bright; saveSettings(); });
bindRange('sVol', 'volume'); bindRange('sSens', 'sens'); bindRange('sFov', 'fov'); bindRange('sBright', 'bright');
$('sShadow').addEventListener('change', e => { settings.shadows = e.target.checked; applyGraphics(); saveSettings(); });
$('sBob').addEventListener('change', e => { settings.bob = e.target.checked; saveSettings(); });

$('btnPlay').onclick = () => { AU.init(); AU.click(); lockPointer(); newGame(); };
$('btnSettings').onclick = () => { AU.init(); prevScreen = 'menu'; syncSettingsUI(); showScreen('settings'); };
$('btnControls').onclick = () => { prevScreen = 'menu'; showScreen('controls'); };
$('btnSetBack').onclick = () => { applyGraphics(); showScreen(prevScreen); };
$('btnCtlBack').onclick = () => showScreen(prevScreen);
$('btnResume').onclick = () => { AU.init(); lockPointer(); };
$('btnPauseSet').onclick = () => { prevScreen = 'pause'; syncSettingsUI(); showScreen('settings'); };
$('btnPauseMenu').onclick = toMenu;
$('btnRetry').onclick = () => { AU.init(); lockPointer(); retryNight(); };
$('btnOverMenu').onclick = toMenu;
$('btnReplay').onclick = () => { AU.init(); lockPointer(); newGame(); };
document.querySelectorAll('.slot').forEach(s => s.addEventListener('click', () => { if (state === 'playing') setEq(+s.dataset.i); }));
document.addEventListener('contextmenu', e => e.preventDefault());

rebuildWorld(42);
syncSettingsUI(); setEq(0); showScreen('menu'); applyGraphics();
frame();
})();
