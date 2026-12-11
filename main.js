/* ============================================================
   岩田真幸 — portfolio
   1. 現れる：本文・画面写真・一覧が、画面に入ったとき一度だけ現れる
   2. 言語：日本語と英語の切り替え。表題の名前は一字ずつに分けて動かす
   3. ハムスター：床の定位置で、スクロール中だけその場で走る
   4. 行数のカウントアップ
   見出し・作品名・技術の帯の動きは CSS の animation-timeline だけで組んでいる
   ============================================================ */

document.documentElement.dataset.motionInit = '1';   // head 側の保険を解除

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. 現れる ---------- */

const revealables = document.querySelectorAll('[data-reveal], .stagger');
const show = (el) => el.classList.add('is-in');

if (!('IntersectionObserver' in window)) {
  revealables.forEach(show);
} else {
  let ioAlive = false;
  const io = new IntersectionObserver((entries) => {
    ioAlive = true;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      show(entry.target);
      io.unobserve(entry.target);   // 一度現れたら二度と隠さない
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  revealables.forEach(el => io.observe(el));

  // 保険：観察が一度も応答しない環境では、待たずに全部見せる。
  // 「何も現れていない」ではなく「観察が生きているか」で判断する。
  // 前者だと、表題だけを見て止まっている読み手の画面で毎回誤作動する。
  setTimeout(() => {
    if (!ioAlive) { io.disconnect(); revealables.forEach(show); }
  }, 2500);
}

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- 1a. 日本語と英語の切り替え ---------- */
/* 日本語を正本とし、英語は各要素の data-en に HTML で持たせている。
   ファイルを分けないのは、構造を直したときに片方だけ古くなるのを避けるため。 */

const I18N = document.querySelectorAll('[data-en]');
const JA = new Map();
I18N.forEach(el => JA.set(el, el.innerHTML));

const TITLE = { ja: document.title, en: 'Masayuki Iwata' };
// aria-label の英語は data-en-label に持たせる（ナビとハムスター）
const LABELLED = document.querySelectorAll('[data-en-label]');
const JA_LABEL = new Map();
LABELLED.forEach(el => JA_LABEL.set(el, el.getAttribute('aria-label')));

/* 表題の名前を一字ずつに分ける。間隔は後ろほど詰める（等間隔は機械的に見える）。
   fast は言語を切り替えたとき。新しい言語の名前が、短く組み直される */
function splitHero(fast) {
  const lines = document.querySelectorAll('.hero__name .line');
  const chars = [];
  lines.forEach(line => {
    const text = line.textContent;
    line.textContent = '';
    for (const c of text) {               // for…of は文字単位なので、サロゲートペアも割れない
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      line.appendChild(s);
      chars.push(s);
    }
  });
  const n = chars.length;
  const total = Math.min((fast ? 0.05 : 0.09) * (n - 1), fast ? 0.2 : 0.32);
  chars.forEach((s, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    s.style.setProperty('--d', (total * (1 - (1 - t) ** 2)).toFixed(3) + 's');
  });
  const h1 = document.querySelector('.hero__name');
  if (h1) h1.style.setProperty('--dur', fast ? '.5s' : '.72s');
}

function setLang(lang, remember, fast) {
  const en = lang === 'en';
  I18N.forEach(el => { el.innerHTML = en ? el.dataset.en : JA.get(el); });
  LABELLED.forEach(el => el.setAttribute('aria-label', en ? el.dataset.enLabel : JA_LABEL.get(el)));
  document.documentElement.lang = en ? 'en' : 'ja';
  document.title = en ? TITLE.en : TITLE.ja;
  document.querySelectorAll('.langtoggle__btn').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  splitHero(fast);
  if (remember) { try { localStorage.setItem('lang', lang); } catch (e) {} }
}

// URL の ?lang=en を最優先。英語話者にその場で英語版を渡せるようにするため
const urlLang = new URLSearchParams(location.search).get('lang');
let saved = null;
try { saved = localStorage.getItem('lang'); } catch (e) {}
setLang(urlLang === 'en' || urlLang === 'ja' ? urlLang : (saved === 'en' ? 'en' : 'ja'), false);

document.querySelectorAll('.langtoggle__btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;   // 同じ言語を押しても組み直さない
    setLang(btn.dataset.lang, true, true);
  });
});

/* ---------- 3. ハムスター ---------- */

const SCALE = 2;                 // 20x14 のドット絵を 40x28 に拡大
const PALETTE = {
  D: '#8b5e37',   // 輪郭・影
  B: '#dcb37e',   // body
  L: '#f0dcbc',   // 腹・頬
  E: '#241a12',   // 目
  P: '#d98a8a',   // 鼻・耳
};

// 共通の胴体。最終行だけ足の形で差し替える
const TORSO = [
  '....................',
  '............DD......',
  '....DDDDDDDDDDDDD...',
  '..DDBBBBBBBBBBBBBBD.',
  '.DBBBBBBBBBBBBBBBBBD',
  '.DBBBBBBBBBBBBEBBBBD',
  '.DBBBBBBBBBBBBBBBBPD',
  '.DBBLLLLLLLLLLLLLLBD',
  '.DLLLLLLLLLLLLLLLLLD',
  '..DLLLLLLLLLLLLLLLD.',
  '...DDLLLLLLLLLLLLDD.',
];
const FEET = {
  stand: '.....DDDD...DDDD....',
  stepA: '....DDDD.....DDDD...',
  stepB: '......DDD...DDD.....',
};

const EYE_ROW = 5, EYE_X = 14;

function frame(feet, { asleep = false, paw = 0, blink = false } = {}) {
  const rows = TORSO.slice();
  if (asleep || blink) {
    // 目を閉じる：黒目を輪郭色の横線にする
    const r = rows[EYE_ROW].split('');
    r[EYE_X - 1] = 'D'; r[EYE_X] = 'D'; r[EYE_X + 1] = 'D';
    rows[EYE_ROW] = r.join('');
  }
  if (paw) {
    // 毛づくろい：顔の横に前足を出す
    const y = paw === 1 ? 6 : 5;
    const r = rows[y].split('');
    r[17] = 'L'; r[18] = 'L';
    rows[y] = r.join('');
  }
  rows.push(feet, '....................', '....................');
  return rows;
}

const canvas = document.getElementById('hamster-canvas');
const ctx = canvas.getContext('2d');

function draw(rows, bob) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const c = PALETTE[row[x]];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x * SCALE, (y + bob) * SCALE, SCALE, SCALE);
    }
  }
}

const el = document.getElementById('hamster');

/* ハムスターはマスコットとして定位置に立つ。左右には動かない。
   スクロールしている間だけその場で走り、止まれば毛づくろい、やがて眠る。 */

let state = 'idle';       // idle | running | grooming | sleeping | hop
let step = 0;             // 歩数。足の左右を切り替える
let acc = 0, last = 0;    // 歩調を実時間で刻む
let raf = null;
let idleTick = null;      // 待機中のまばたきと寝息（rAF は使わない）
let groomTimer = null, sleepTimer = null;

const STRIDE_MS = 95;     // 走っているときの一歩

function lift(px) { el.style.transform = px ? `translateY(${-px}px)` : ''; }

function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = null; } last = 0; acc = 0; }
function stopTick() { if (idleTick) { clearInterval(idleTick); idleTick = null; } }
function clearTimers() { clearTimeout(groomTimer); clearTimeout(sleepTimer); }

/* --- 待機。たまにまばたきするだけ --- */
function idle() {
  state = 'idle';
  stopLoop(); stopTick(); clearTimers();
  draw(frame(FEET.stand), 0);
  lift(0);
  idleTick = setInterval(() => {
    if (state !== 'idle') return;
    if (Math.random() < 0.28) {                    // ときどき瞬きする
      draw(frame(FEET.stand, { blink: true }), 0);
      setTimeout(() => { if (state === 'idle') draw(frame(FEET.stand), 0); }, 130);
    }
  }, 1600);
  groomTimer = setTimeout(groom, 4200);
  sleepTimer = setTimeout(sleep, 14000);
}

/* --- 毛づくろい --- */
function groom() {
  if (state !== 'idle') return;
  state = 'grooming';
  stopTick();
  let n = 0;
  const id = setInterval(() => {
    if (state !== 'grooming') { clearInterval(id); return; }
    draw(frame(FEET.stand, { paw: (n % 2) + 1 }), n % 2);
    if (++n > 9) { clearInterval(id); idle(); }
  }, 150);
}

/* --- 就寝。rAF は止めたまま、寝息だけ --- */
function sleep() {
  state = 'sleeping';
  stopLoop(); stopTick(); clearTimers();
  let n = 0;
  const render = () => draw(frame(FEET.stand, { asleep: true }), n++ % 2);
  render();
  idleTick = setInterval(render, 1500);
}

/* --- スクロール中はその場で走る --- */
function run() {
  state = 'running';
  stopTick(); clearTimers();
  if (!raf) raf = requestAnimationFrame(loop);
}

function loop(now) {
  raf = requestAnimationFrame(loop);
  if (!last) last = now;
  acc += Math.max(0, Math.min(now - last, 100));
  last = now;
  if (acc < STRIDE_MS) return;
  acc = 0;
  step++;
  draw(frame(step % 2 ? FEET.stepA : FEET.stepB), step % 2);
  lift(step % 2 ? 1 : 0);
}

/* --- 入力 --- */

let settle = null;
addEventListener('scroll', () => {
  if (REDUCED) return;
  run();
  clearTimeout(settle);
  settle = setTimeout(() => { if (state === 'running') idle(); }, 260);
}, { passive: true });

el.addEventListener('click', () => {
  // 動きを減らす設定でも、押したことには応える。跳ねずに瞬きだけする
  if (REDUCED) {
    draw(frame(FEET.stand, { blink: true }), 0);
    setTimeout(() => draw(frame(FEET.stand), 0), 200);
    return;
  }
  clearTimers(); stopLoop(); stopTick();
  state = 'hop';
  let n = 0;
  const id = setInterval(() => {
    const up = n < 3;
    draw(frame(FEET.stepA, { blink: up }), up ? 2 : 0);
    lift(up ? 5 : 0);
    if (++n > 5) { clearInterval(id); idle(); }
  }, 70);
});

/* --- 起動 --- */

if (REDUCED) {
  draw(frame(FEET.stand), 0);
} else {
  idle();
}

/* ---------- 4. 数値のカウントアップ ---------- */
/* 実際に数えた行数なので、増えていく表示に意味がある */

const counters = document.querySelectorAll('.metrics dd[data-count]');
if (counters.length && !REDUCED && 'IntersectionObserver' in window) {
  const fmt = new Intl.NumberFormat('ja-JP');
  const io2 = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io2.unobserve(e.target);
      const node = [...e.target.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
      if (!node) continue;
      const target = Number(e.target.dataset.count);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 900);
        const eased = 1 - Math.pow(1 - p, 3);      // 減速して着地する
        node.nodeValue = fmt.format(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  counters.forEach(c => io2.observe(c));
}
