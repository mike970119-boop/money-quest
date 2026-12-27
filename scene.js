// Pixel-art stage: a piggy bank runs through a platform world. Everything is drawn on a
// low-resolution canvas that CSS scales up. Used by the home, quiz and result screens.
const Scene = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PAL = { k: '#2a1a2e', p: '#ff9fb8', d: '#e76f93', l: '#ffd0dc', w: '#ffffff', b: '#2563d6', c: '#17429a',
    y: '#ffcb2e', o: '#d98a12', s: '#fff0a8', g: '#a9a0a8', h: '#7b727c' };

  const BODY = [
    '...........k.....',
    '....kkkkk.kpk.kk.',
    '..kkpkkkpkkppkpk.',
    '.kpppppppppppppk.',
    'kpllpppppbppwkpkk',
    'kplppppppbppwkpddk',
    'kppppppppbbpppkdkk',
    'kpppppppppbpppddk.',
    'kdpppppppbbbpppk..',
    '.kddppppppbbkkk...',
  ];
  const LEGS = [
    ['..kddkkkkkddk....', '..kddk...kddk....', '..kkkk...kkkk....'],
    ['.kddkkkkkkkddk...', 'kddk......kddk...', 'kkk........kkk...'],
    ['..kkddkkkddkk....', '....kddkddk......', '....kkkkkkk......'],
  ];
  const COIN = [
    ['..kkkk..', '.kyyyok.', 'kyssyyok', 'kysyyyok', 'kysyyyok', 'kysyyyok', 'kyyyyyok', '.kyyook.', '..kkkk..'],
    ['..kkk...', '..kyok..', '.kysyok.', '.kysyok.', '.kysyok.', '.kysyok.', '.kyyyok.', '..kyok..', '..kkk...'],
    ['...kk...', '...kk...', '..kyok..', '..kyok..', '..kyok..', '..kyok..', '..kyok..', '...kk...', '...kk...'],
  ];
  const SIGN = ['..w..', '.wwww', 'w.w..', '.www.', '..w.w', 'wwww.', '..w..'];

  function sprite(g, rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) {
      const c = PAL[r[i]]; if (!c) continue;
      g.fillStyle = c; g.fillRect(x + i, flip ? y + rows.length - 1 - j : y + j, 1, 1);
    } });
  }
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function disc(g, c, cx, cy, r) {
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
  }
  function cloud(g, x, y) {
    for (const [c, o] of [['#cfe6fb', 2], ['#ffffff', 0]]) { disc(g, c, x + 8, y + 8 + o, 6); disc(g, c, x + 17, y + 5 + o, 8); disc(g, c, x + 27, y + 8 + o, 6); }
    R(g, '#cfe6fb', x + 6, y + 14, 24, 2);
  }
  function hill(g, x, base, r, c, dark) {
    g.fillStyle = c;
    for (let y = 0; y < r; y++) { const w = Math.round(r * 1.15 * Math.sqrt(1 - ((r - y) / r) ** 2)); g.fillRect(Math.round(x - w), base - r + y, w * 2, 1); }
    for (const [dx, dy] of [[-r * .35, r * .5], [r * .12, r * .3], [r * .4, r * .65]]) R(g, dark, x + dx, base - r + dy, 2, 5);
  }
  function bush(g, x, base) {
    for (const [c, o] of [['#1c6e35', 0], ['#4cc05a', 1]]) { disc(g, c, x + 6, base - 2, 6 - o); disc(g, c, x + 15, base - 4, 8 - o); disc(g, c, x + 24, base - 2, 6 - o); }
  }
  function pipe(g, x, base, h) {
    R(g, '#2a1a2e', x + 1, base - h, 18, h); R(g, '#2fae4e', x + 2, base - h, 16, h);
    R(g, '#8be08a', x + 4, base - h, 3, h); R(g, '#1c7d37', x + 14, base - h, 4, h);
    R(g, '#2a1a2e', x - 1, base - h - 7, 22, 8); R(g, '#2fae4e', x, base - h - 6, 20, 6);
    R(g, '#8be08a', x + 2, base - h - 6, 3, 6); R(g, '#1c7d37', x + 15, base - h - 6, 5, 6);
  }
  function block(g, x, y, state) {
    x = Math.round(x); y = Math.round(y);
    const [m, l, d] = state === 'hit' ? ['#b98a5a', '#d9b083', '#8b5f35'] : state === 'dud' ? ['#a9a0a8', '#cbc4ca', '#7b727c'] : ['#f7a823', '#ffdf7a', '#c26a10'];
    R(g, '#2a1a2e', x, y, 15, 15); R(g, m, x + 1, y + 1, 13, 13); R(g, l, x + 1, y + 1, 13, 1); R(g, l, x + 1, y + 1, 1, 13); R(g, d, x + 1, y + 13, 13, 1); R(g, d, x + 13, y + 1, 1, 13);
    for (const [a, b] of [[2, 2], [12, 2], [2, 12], [12, 12]]) R(g, d, x + a, y + b, 1, 1);
    if (!state) { SIGN.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'w') { R(g, d, x + 6 + i, y + 5 + j, 1, 1); R(g, '#fff', x + 5 + i, y + 4 + j, 1, 1); } })); }
  }
  function brick(g, x, y) {
    R(g, '#2a1a2e', x, y, 15, 15); R(g, '#c9562c', x + 1, y + 1, 13, 13); R(g, '#f0936a', x + 1, y + 1, 13, 1);
    R(g, '#8f3519', x + 1, y + 5, 13, 1); R(g, '#8f3519', x + 1, y + 10, 13, 1); R(g, '#8f3519', x + 7, y + 1, 1, 4); R(g, '#8f3519', x + 4, y + 6, 1, 4); R(g, '#8f3519', x + 10, y + 6, 1, 4); R(g, '#8f3519', x + 7, y + 11, 1, 3);
  }
  // the goal: a little bank with columns
  function bank(g, x, base) {
    const K = '#2a1a2e';
    R(g, K, x - 1, base - 40, 58, 40); R(g, '#f3e4c4', x, base - 39, 56, 39);
    for (let i = 0; i < 15; i++) { R(g, K, x + 28 - i * 2 - 2, base - 56 + i, i * 4 + 4, 1); R(g, '#e2533c', x + 28 - i * 2, base - 56 + i, i * 4, 1); }
    R(g, K, x - 4, base - 42, 64, 5); R(g, '#fff6df', x - 3, base - 41, 62, 3);
    disc(g, K, x + 28, base - 47, 4); disc(g, '#ffcb2e', x + 28, base - 47, 3);
    for (const c of [3, 14, 37, 48]) { R(g, '#fffdf5', x + c, base - 36, 6, 32); R(g, '#d8c39a', x + c + 4, base - 36, 2, 32); }
    R(g, K, x + 22, base - 26, 13, 26); R(g, '#7a3b1c', x + 23, base - 25, 11, 25); R(g, '#ffcb2e', x + 31, base - 13, 2, 2);
    R(g, K, x - 4, base - 4, 64, 4); R(g, '#d8c39a', x - 3, base - 3, 62, 3);
  }
  function flag(g, x, base, h, up) {
    R(g, '#2a1a2e', x - 1, base - h, 4, h); R(g, '#e8f3e4', x, base - h, 2, h); disc(g, '#2a1a2e', x + 1, base - h - 2, 4); disc(g, '#ffcb2e', x + 1, base - h - 2, 3);
    const y = base - 16 - up * (h - 18);
    for (let i = 0; i < 13; i++) R(g, '#2a1a2e', x - 19 + i, y + 5 - Math.ceil(i / 2.4), 1, 1 + 2 * Math.ceil(i / 2.4));
    R(g, '#2a1a2e', x - 7, y - 1, 6, 13); for (let i = 1; i < 17; i++) { const s = Math.min(5, Math.ceil(i / 2.8)); R(g, '#e2533c', x - 18 + i, y + 5 - s, 1, s * 2 + 1); }
    R(g, '#fff', x - 6, y + 4, 3, 3);
  }

  // title lettering: draw heavy type small, then harden the edges into pixels
  let titleArt;
  function title(g, W, y, size) {
    if (!titleArt || titleArt.size !== size) {
      const t = document.createElement('canvas'), chars = [...'貨銀大冒險'], cols = ['#ffcb2e', '#ff8fb0', '#ffffff', '#8be08a', '#ffcb2e'];
      const step = size + 3; t.width = step * 5 + 6; t.height = size + 12;
      const c = t.getContext('2d', { willReadFrequently: true }), out = document.createElement('canvas'); out.width = t.width; out.height = t.height;
      const o = out.getContext('2d');
      c.font = `900 ${size}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'center';
      chars.forEach((ch, i) => {
        c.clearRect(0, 0, t.width, t.height); c.fillStyle = '#000'; c.fillText(ch, 3 + step * i + step / 2, t.height / 2);
        const d = c.getImageData(0, 0, t.width, t.height).data, on = [];
        for (let p = 0; p < t.width * t.height; p++) if (d[p * 4 + 3] > 118) on.push([p % t.width, Math.floor(p / t.width)]);
        on.forEach(([a, b]) => { o.fillStyle = '#2a1a2e'; o.globalCompositeOperation = 'destination-over'; o.fillRect(a - 2, b - 2, 5, 7); });
        o.globalCompositeOperation = 'source-over'; o.fillStyle = cols[i]; on.forEach(([a, b]) => o.fillRect(a, b, 1, 1));
      });
      titleArt = { size, out };
    }
    g.drawImage(titleArt.out, Math.round((W - titleArt.out.width) / 2), y);
  }

  const SEG = 150;
  function make(cv, kind) {
    const g = cv.getContext('2d');
    let W = 0, H = 0, S = 2, run = false, last = 0, t = 0;
    const tour = kind === 'home' || kind === 'load', floor = kind === 'load' ? 58 : 10; // tour: the pig runs by itself
    const s = { cam: 0, camTo: 0, blocks: {}, jump: -1, hurt: -1, coins: [], bits: [], score: 0, up: 0, n: 10, hold: null };
    function size() {
      const w = cv.clientWidth || innerWidth;
      S = kind === 'load' && w > 560 && innerHeight > 700 ? 3 : 2;
      const h = kind === 'load' ? innerHeight : kind === 'home' ? Math.min(Math.max(290, innerHeight * .36), 380) : kind === 'quiz' ? 164 : 230;
      W = Math.ceil(w / S); H = Math.round(h / S); cv.width = W; cv.height = H; cv.style.height = H * S + 'px'; draw();
    }
    const heroX = () => kind === 'quiz' ? Math.round(Math.min(W * .28, 110)) : tour ? Math.round(W * .3) : Math.round(W / 2 - 62);
    const blockY = () => H - floor - 46;
    function draw() {
      if (!W) return;
      const base = H - floor, cam = s.cam;
      R(g, '#6db3f8', 0, 0, W, H); R(g, '#a5d2fb', 0, base - 26, W, 26); R(g, '#8ac3fa', 0, base - 40, W, 14);
      const loop = (gap, k, f) => { const o = cam * k; for (let i = Math.floor(o / gap) - 1; i * gap - o < W + 60; i++) f(i * gap - o, i); };
      loop(96, .12, (x, i) => cloud(g, x, kind === 'load' ? H * .1 + (i & 1) * H * .42 : kind === 'home' ? 48 + (i & 1) * 16 + (H > 130 ? 10 : 0) : 22 + (i & 1) * 9));
      loop(118, .3, (x, i) => hill(g, x + 40, base, 24 + (i & 1) * 12, i & 1 ? '#5fc26a' : '#7fd07f', '#37964a'));
      loop(170, .6, (x) => bush(g, x + 60, base + 2));
      const hx = heroX();
      if (kind !== 'end') loop(SEG, 1, (x, i) => {
        const bx = x + hx + 2, goal = kind === 'quiz' && i >= s.n;
        if (i < 0 || goal) return;
        pipe(g, bx + 78, base, 10 + (i % 3) * 5);
        const b = s.blocks[i] || {}, lift = b.t >= 0 && b.t < .18 ? Math.sin(b.t / .18 * Math.PI) * 5 : 0;
        block(g, bx, blockY() - lift, b.state);
        if (tour) { brick(g, bx - 15, blockY()); brick(g, bx + 15, blockY()); }
      });
      if (kind === 'quiz') { const gx = s.n * SEG - cam + hx; flag(g, gx + 18, base, 44, 0); bank(g, gx + 32, base); }
      if (kind === 'end') { const x = W / 2; pipe(g, x - 110, base, 18); flag(g, x - 14, base, Math.min(76, H - 26), s.up); bank(g, x + 10, base); }
      // ground
      R(g, '#2a1a2e', 0, base, W, 1); R(g, '#7bd86a', 0, base + 1, W, 3); R(g, '#c9562c', 0, base + 4, W, H - base - 4);
      if (kind === 'load') for (let y = 0; base + 10 + y * 12 < H; y++) { R(g, '#8f3519', 0, base + 10 + y * 12, W, 1); for (let x = -(Math.round(cam) % 24) + (y & 1) * 12; x < W; x += 24) R(g, '#8f3519', x, base + 11 + y * 12, 1, 11); }
      for (let x = -(Math.round(cam) % 12); x < W; x += 12) { R(g, '#3f9d43', x, base + 3, 6, 1); R(g, '#8f3519', x + 4, base + 6, 2, 1); }
      // hero
      const moving = tour && !calm.matches || Math.abs(s.camTo - s.cam) > 1;
      let y = base - 13, legs = moving ? [1, 0, 2, 0][Math.floor(t * 12) % 4] : 0, dx = 0, flip = false;
      if (s.jump >= 0) { y -= Math.sin(Math.min(1, s.jump / .5) * Math.PI) * 19; legs = 1; }
      if (s.hurt >= 0) { flip = s.hurt < .7; dx = Math.sin(s.hurt * 40) * 2; y -= Math.max(0, Math.sin(Math.min(1, s.hurt / .4) * Math.PI)) * 8; }
      sprite(g, BODY.concat(LEGS[legs]), hx + dx, y, flip);
      if (s.hurt >= 0 && s.hurt < .8) for (let i = 0; i < 3; i++) { const a = s.hurt * 9 + i * 2.1; R(g, '#ffcb2e', hx + 8 + Math.cos(a) * 11, y - 4 + Math.sin(a) * 3, 2, 2); }
      for (const c of s.coins) sprite(g, COIN[[0, 1, 2, 1][Math.floor(t * 12 + c.p) % 4]], c.x, c.y);
      for (const b of s.bits) R(g, b.c, b.x, b.y, 2, 2);
      if (tour) { const sz = Math.min(44, Math.floor((W - 24) / 5) - 3); title(g, W, kind === 'load' ? Math.round(H * .16) : H > 130 ? 14 : 12, sz); }
    }
    function step(now) {
      if (!run) return;
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)); last = now; t += dt;
      if (tour) {
        s.cam = s.camTo = s.cam + dt * 46;
        const i = Math.round(s.cam / SEG), near = s.cam - i * SEG;
        if (s.jump < 0 && near > -13 && near < 0 && !s.blocks[i]) { s.blocks[i] = { state: undefined, t: -1, armed: true }; s.jump = 0; }
        const b = s.blocks[i]; if (b?.armed && s.jump > .2) { b.armed = false; b.state = 'hit'; b.t = 0; s.coins.push({ x: heroX() + 6, y: blockY() - 8, v: -90, p: 0, drift: -46 }); }
      } else if (s.cam !== s.camTo) { const d = s.camTo - s.cam; s.cam = Math.abs(d) < 1.5 ? s.camTo : s.cam + Math.sign(d) * Math.min(Math.abs(d), Math.max(60, Math.abs(d) * 5) * dt); }
      if (s.jump >= 0) { s.jump += dt; if (s.hold && s.jump > .22) { s.hold(); s.hold = null; } if (s.jump > .5) s.jump = kind === 'end' && s.score >= .6 ? 0 : -1; }
      if (s.hurt >= 0) { s.hurt += dt; if (s.hurt > 1) s.hurt = -1; }
      for (const k in s.blocks) if (s.blocks[k].t >= 0) s.blocks[k].t += dt;
      for (const c of s.coins) { c.v += (c.g ?? 260) * dt; c.y += c.v * dt; c.x += (c.drift || 0) * dt; }
      s.coins = s.coins.filter(c => c.rain ? c.y < H - 18 : c.v < 70);
      for (const b of s.bits) { b.v += 260 * dt; b.y += b.v * dt; b.x += b.u * dt; } s.bits = s.bits.filter(b => b.y < H);
      if (kind === 'end') { s.up = Math.min(s.score, s.up + dt * .7); if (s.score >= .6 && Math.random() < dt * 7) s.coins.push({ x: Math.random() * W, y: -10, v: 20, g: 60, p: Math.random() * 4, rain: true }); }
      draw(); requestAnimationFrame(step);
    }
    const ro = new ResizeObserver(() => { if (cv.clientWidth && Math.ceil(cv.clientWidth / S) !== W) size(); }); ro.observe(cv);
    return {
      start(n) { if (n) s.n = n; size(); if (calm.matches) { s.up = s.score; draw(); return; } if (!run) { run = true; last = performance.now(); requestAnimationFrame(step); } },
      stop() { run = false; },
      reset(n, done) { Object.assign(s, { n, cam: 0, camTo: 0, blocks: {}, jump: -1, hurt: -1, coins: [], bits: [], hold: null }); (done || []).forEach((ok, i) => { s.blocks[i] = { state: ok ? 'hit' : 'dud', t: -1 }; }); s.cam = s.camTo = (done || []).length * SEG; draw(); },
      go(i) { s.camTo = i * SEG; if (calm.matches) { s.cam = s.camTo; draw(); } },
      hit(i) {
        const pop = () => { s.blocks[i] = { state: 'hit', t: 0 }; s.coins.push({ x: heroX() + 6, y: blockY() - 8, v: -72, p: 0 }); };
        s.cam = s.camTo; if (calm.matches) { s.blocks[i] = { state: 'hit', t: -1 }; draw(); return; } s.jump = 0; s.hold = pop;
      },
      miss(i) { s.cam = s.camTo; s.blocks[i] = { state: 'dud', t: -1 }; if (calm.matches) { draw(); return; } s.hurt = 0; for (let k = 0; k < 8; k++) s.bits.push({ x: heroX() + 9, y: blockY() + 12, u: (Math.random() - .5) * 90, v: -50 * Math.random(), c: k & 1 ? '#7b727c' : '#cbc4ca' }); },
      end(score) { s.score = score; s.up = 0; s.jump = score >= .6 ? 0 : -1; s.coins = []; },
    };
  }
  return { make };
})();
