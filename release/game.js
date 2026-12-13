/* Deep Reel: drop the hook past the fish, then catch as many as you can on the way back up. Spend coins on a longer line and a bigger hook. */
(function () {
  'use strict';
  const C = Core; let ctx; const F = 'Lilita One';
  const DICT = { en: {
    title: 'Deep Reel', dive: 'Dive', diveAgain: 'Dive again', shop: 'Upgrades', back: 'Back', depth: '{m} m', best: 'Deepest: {m} m', coins: '{n}',
    tutDown: 'Steer the hook and dodge the fish on the way down', tutDownD: 'Move the mouse or use the arrow keys to steer', tutDownM: 'Slide your finger left and right to steer', tutUp: 'Now catch fish on the way up!', tutJelly: 'Keep away from jellyfish: they sting a fish off your hook',
    caught: 'Catch of the dive', total: 'Total', double: 'Watch ad: double coins', doubled: 'Coins doubled!', newSpecies: 'New fish: {f}', full: 'Hook full!', reeling: 'Reeling in', bumped: 'Bumped! Reeling in', shield: 'Bubble shield used',
    up_line: 'Longer line', up_line_d: 'Dive {a} m deeper', up_hook: 'Bigger hook', up_hook_d: 'Hold {a} more fish', up_shield: 'Bubble shield', up_shield_d: 'Ignore {a} bump on the way down', max: 'Max', log: 'Fish found: {a} of {b}', paused: 'Paused', resume: 'Resume', home: 'Home',
    zone0: 'Sunlit Shallows', zone1: 'Kelp Forest', zone2: 'Twilight Waters', zone3: 'Midnight Deep', zone4: 'The Abyss',
    f0: 'Silver Sprat', f1: 'Sunny Perch', f2: 'Reef Tang', f3: 'Ribbon Eel', f4: 'Puffer', f5: 'Lanternfish', f6: 'Hatchetfish', f7: 'Glow Angler', f8: 'Crown Squid', f9: 'Ghost Ray',
  } };
  // species: depth range (m), value, size, colors, shape
  const SP = [
    { d: [0, 60], v: 2, s: 0.8, c: ['#cfd8e3', '#8fa3b8'], sh: 'slim' }, { d: [10, 90], v: 3, s: 1, c: ['#ffd23f', '#f08a24'], sh: 'perch' }, { d: [30, 130], v: 5, s: 1, c: ['#3fa9f5', '#ffd23f'], sh: 'tang' },
    { d: [60, 180], v: 8, s: 1.4, c: ['#6fcf97', '#2d8a5f'], sh: 'eel' }, { d: [80, 200], v: 10, s: 1.1, c: ['#f2c94c', '#8a6a2a'], sh: 'puffer' }, { d: [140, 280], v: 15, s: 0.9, c: ['#3c4b8f', '#7ef9ff'], sh: 'lantern' },
    { d: [190, 340], v: 20, s: 0.9, c: ['#b8c4d6', '#5d6b85'], sh: 'hatchet' }, { d: [260, 420], v: 40, s: 1.3, c: ['#3a2f4f', '#ffe066'], sh: 'angler' }, { d: [330, 520], v: 60, s: 1.4, c: ['#e05a5a', '#ffd0a8'], sh: 'squid' }, { d: [400, 700], v: 90, s: 1.8, c: ['#c9d6ee', '#7f8fb5'], sh: 'ray' },
  ];
  const ZONES = [[0, '#3ec1e8', '#1f8fc6'], [60, '#1f8fc6', '#17699c'], [150, '#17699c', '#173f74'], [260, '#173f74', '#121f45'], [400, '#121f45', '#070a1d']];
  const UPS = { line: { base: 60, per: 30, max: 22, cost: (l) => Math.round(40 * Math.pow(1.45, l)) }, hook: { base: 4, per: 2, max: 12, cost: (l) => Math.round(50 * Math.pow(1.5, l)) }, shield: { base: 0, per: 1, max: 4, cost: (l) => Math.round(150 * Math.pow(2.2, l)) } };
  let S = {}, L = {}; const btn = {};
  const lv = (k) => (C.save.up && C.save.up[k]) || 0; const val = (k) => UPS[k].base + UPS[k].per * lv(k);

  // ---------- dive ----------
  function startDive() {
    S.screen = 'dive'; S.phase = 'down'; S.maxDepth = val('line'); S.cap = val('hook'); S.shields = val('shield') + (C.save.dives ? 0 : 1); S.depth = 0; S.hx = L.ww / 2; S.tx = S.hx; S.catch = []; S.fish = []; S.jellies = []; S.msgs = []; S.result = null; S.doubled = false; S.stingT = 0; S.time = 0;
    const u = L.u; for (let m = 16; m < S.maxDepth + 40; m += 7.5 - Math.min(4.2, m / 70)) { const pool = SP.map((s, i) => [s, i]).filter(([s]) => m >= s.d[0] && m <= s.d[1]); if (!pool.length) continue; const [sp, i] = pool[Math.floor(Math.random() * pool.length)]; S.fish.push({ k: i, x: Math.random() * L.ww, y: m * u, vx: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 30 + m * 0.06) * u * 0.12, ph: Math.random() * 6, caught: false }); }
    for (let m = 70; m < S.maxDepth + 20; m += 22 + Math.random() * 20) S.jellies.push({ x: Math.random() * L.ww, y: m * u, ph: Math.random() * 6, vx: (Math.random() - 0.5) * u });
    S.tut = C.save.dives ? 0 : 1; C.audio.play('splash', 0.8); C.msg('level_started', { level: String(Math.floor(S.maxDepth)) });
  }
  function say(t, col = '#fff') { S.msgs.push({ t, col, k: 1.8 }); }
  function surface() {
    S.phase = 'done'; const counts = {}; let total = 0; for (const f of S.catch) { counts[f.k] = (counts[f.k] || 0) + 1; total += SP[f.k].v; }
    const seen = new Set(C.save.seen || []); const fresh = [...new Set(S.catch.map((f) => f.k))].filter((k) => !seen.has(k)); fresh.forEach((k) => seen.add(k)); C.save.seen = [...seen];
    const depthM = Math.round(S.reached); C.save.best = Math.max(C.save.best || 0, depthM); C.save.dives = (C.save.dives || 0) + 1; C.save.coins = (C.save.coins || 0) + total; C.persist();
    S.result = { counts, total, fresh, depthM, k: 0 }; C.tween(S.result, { k: 1 }, 1.0, C.ease.outCubic, 0.2); C.audio.play(total > 0 ? 'coins' : 'drip', 0.8); if (fresh.length) C.after(0.6, () => C.audio.play('win', 0.7)); C.msg('level_completed', { level: String(depthM) });
  }
  function update(dt) {
    if (S.screen !== 'dive' || S.pausedMenu) return; S.time += dt; const u = L.u;
    for (const f of S.fish) if (!f.caught) { f.x += f.vx * dt; f.ph += dt * 6; if (f.x < 0 || f.x > L.ww) { f.vx *= -1; f.x = C.clamp(f.x, 0, L.ww); } }
    for (const j of S.jellies) { j.ph += dt * 2; j.x += j.vx * dt * 10; if (j.x < 0 || j.x > L.ww) j.vx *= -1; j.dy = Math.sin(j.ph) * u * 0.8; }
    if (S.keys) { const dir = (S.keys.right ? 1 : 0) - (S.keys.left ? 1 : 0); if (dir) S.tx = C.clamp(S.tx + dir * L.ww * 0.9 * dt, 0, L.ww); }
    S.hx += (S.tx - S.hx) * Math.min(1, dt * 12);
    const hy = S.depth * u; const hr = u * 0.9;
    if (S.phase === 'down') {
      S.depth += dt * (14 + Math.min(16, S.depth * 0.04)) * (S.time < 0.6 ? S.time / 0.6 : 1); S.reached = S.depth;
      if (S.depth >= S.maxDepth) { S.depth = S.maxDepth; S.phase = 'up'; say(C.t('reeling')); C.audio.play('ratchet', 0.6); if (S.tut === 1) S.tut = 2; }
      for (const f of S.fish) { if (f.caught) continue; const sz = SP[f.k].s * u * 1.1; if (Math.abs(f.x - S.hx) < sz + hr * 0.6 && Math.abs(f.y - hy) < sz * 0.55 + hr * 0.6) { if (S.shields > 0) { S.shields--; f.vx *= -2; f.x += Math.sign(f.vx) * sz * 2; say(C.t('shield'), '#a8f0ff'); C.audio.play('bubble', 0.8); } else { S.phase = 'up'; say(C.t('bumped'), '#ffd0a8'); C.audio.play('thud', 0.7); C.audio.play('ratchet', 0.5); S.bumpShake = 0.3; if (S.tut === 1) S.tut = 2; } break; } }
    } else if (S.phase === 'up') {
      S.depth -= dt * (34 + S.depth * 0.06); if (S.stingT > 0) S.stingT -= dt;
      if (S.catch.length < S.cap) for (const f of S.fish) { if (f.caught) continue; const sz = SP[f.k].s * u * 1.1; if (Math.abs(f.x - S.hx) < sz + hr && Math.abs(f.y - hy) < sz * 0.6 + hr) { f.caught = true; S.catch.push(f); C.audio.play('pop', 0.6, 0.9 + Math.min(S.catch.length, 10) * 0.04); C.burst(f.x, f.y - S.cam, 6, ['#ffffff', '#bdf2ff'], { speed: 120 }); if (S.catch.length >= S.cap) { say(C.t('full'), '#ffe08a'); C.audio.play('dingding', 0.6); } if (S.tut === 2) S.tut = 3; } }
      for (const j of S.jellies) { if (S.stingT > 0) break; if (Math.hypot(j.x - S.hx, j.y + j.dy - hy) < u * 1.6 && S.catch.length) { const lost = S.catch.pop(); lost.caught = false; lost.y = hy + u * 2; S.stingT = 1; C.audio.play('error', 0.6); S.bumpShake = 0.25; if (!C.save.stung) { C.save.stung = 1; say(C.t('tutJelly'), '#ffb3d9'); } } }
      if (S.depth <= 0) { S.depth = 0; surface(); }
    }
    if (S.bumpShake > 0) S.bumpShake -= dt;
    for (const m of S.msgs) m.k -= dt; S.msgs = S.msgs.filter((m) => m.k > 0);
    // camera keeps the hook in the upper third on the way down and the middle on the way up
    const target = S.depth * u - C.H * (S.phase === 'down' ? 0.36 : 0.5); S.cam = Math.max(-C.H * 0.2, C.lerp(S.cam ?? target, target, Math.min(1, dt * 6)));
  }

  // ---------- layout ----------
  function layout(W, H) {
    if (!btn.sound) return; const m = Math.min(W, H); L.u = C.clamp(m / 34, 9, 26); L.ww = W; L.hh = C.clamp(m * 0.12, 50, 80); const bh = L.hh * 0.66, top = (L.hh - bh) / 2;
    Object.assign(btn.sound, { x: W - bh - top, y: top, w: bh, h: bh }); Object.assign(btn.pause, { x: top, y: top, w: bh, h: bh });
    const bw = C.clamp(m * 0.5, 180, 300), bhh = C.clamp(m * 0.11, 48, 68); Object.assign(btn.dive, { x: W / 2 - bw / 2, y: H * 0.64, w: bw, h: bhh }); Object.assign(btn.shop, { x: W / 2 - bw / 2, y: H * 0.64 + bhh * 1.25, w: bw, h: bhh * 0.85 });
    const pw = C.clamp(m * 0.86, 280, 440), ph = C.clamp(H * 0.86, 360, 560); L.panel = { x: W / 2 - pw / 2, y: (H - ph) / 2 + L.hh * 0.3, w: pw, h: ph * 0.94 };
    const pb = C.clamp(L.panel.h * 0.1, 42, 58), pbw = pw * 0.8; ['p1', 'p2', 'p3'].forEach((k, i) => Object.assign(btn[k], { x: W / 2 - pbw / 2, y: L.panel.y + L.panel.h - (3 - i) * pb * 1.2 - L.panel.h * 0.03, w: pbw, h: pb }));
    ['line', 'hook', 'shield'].forEach((k, i) => { const rh = L.panel.h * 0.19; Object.assign(btn['u_' + k], { x: L.panel.x + pw - pw * 0.34, y: L.panel.y + L.panel.h * 0.17 + i * rh + rh * 0.22, w: pw * 0.29, h: rh * 0.56 }); });
  }
  function setButtons() {
    const menu = S.screen === 'menu'; btn.dive.visible = menu; btn.shop.visible = menu; btn.pause.visible = S.screen === 'dive' && S.phase !== 'done' && !S.pausedMenu;
    btn.dive.label = C.t('dive'); ['line', 'hook', 'shield'].forEach((k) => { const b = btn['u_' + k]; b.visible = S.screen === 'shop'; const l = lv(k); const max = l >= UPS[k].max; b.label = max ? C.t('max') : String(UPS[k].cost(l)); b.icon = max ? 'check' : 'coin'; b.enabled = !max && (C.save.coins || 0) >= UPS[k].cost(l); });
    ['p1', 'p2', 'p3'].forEach((k) => (btn[k].visible = false));
    if (S.pausedMenu) { set('p2', C.t('resume'), 'play', '#2fa36b', () => (S.pausedMenu = false)); set('p3', C.t('home'), 'home', '#3b7dd8', () => { S.pausedMenu = false; S.screen = 'menu'; }); }
    else if (S.screen === 'dive' && S.phase === 'done' && S.result && S.result.k > 0.6) { if (!S.doubled && S.result.total > 0 && C.ads.rewardedSupported) set('p1', C.t('double'), 'video', '#8e5bd6', doubleCoins); set('p2', C.t('diveAgain'), 'play', '#2fa36b', () => C.ads.interstitial('after_dive').then(startDive)); set('p3', C.t('shop'), 'grid', '#e08a2b', () => C.ads.interstitial('after_dive').then(() => (S.screen = 'shop'))); }
    else if (S.screen === 'shop') set('p3', C.t('back'), 'home', '#3b7dd8', () => (S.screen = 'menu'));
    btn.sound.icon = C.audio.userMuted ? 'mute' : 'sound';
  }
  function set(k, label, icon, color, fn) { Object.assign(btn[k], { label, icon, color, visible: true, onClick: fn }); }
  async function doubleCoins() { const ok = await C.ads.rewarded('double_coins'); if (ok && !S.doubled) { S.doubled = true; C.save.coins += S.result.total; S.result.total *= 2; C.persist(); C.audio.play('coins'); } }
  function buy(k) { const l = lv(k); if (l >= UPS[k].max) return; const c = UPS[k].cost(l); if ((C.save.coins || 0) < c) { C.audio.play('error', 0.5); return; } C.save.coins -= c; C.save.up = C.save.up || {}; C.save.up[k] = l + 1; C.persist(); C.audio.play('coin'); const b = btn['u_' + k]; C.burst(b.x + b.w / 2, b.y + b.h / 2, 14, ['#ffd23f', '#fff'], { shape: 'star', speed: 200 }); }

  const G = {
    init() {
      ctx = C.ctx; C.font = F; ['sound', 'pause', 'dive', 'shop', 'u_line', 'u_hook', 'u_shield', 'p1', 'p2', 'p3'].forEach((k) => { btn[k] = C.button({ label: '', _k: k, round: k === 'sound' || k === 'pause' }); C.buttons.push(btn[k]); });
      Object.assign(btn.sound, { color: 'rgba(255,255,255,0.9)', textColor: '#16507a', onClick: () => C.audio.toggle() }); Object.assign(btn.pause, { icon: 'pause', color: 'rgba(255,255,255,0.9)', textColor: '#16507a', onClick: () => (S.pausedMenu = true) });
      Object.assign(btn.dive, { icon: 'play', color: '#2fa36b', onClick: startDive }); Object.assign(btn.shop, { icon: 'grid', color: '#e08a2b', label: '', onClick: () => (S.screen = 'shop') });
      ['line', 'hook', 'shield'].forEach((k) => Object.assign(btn['u_' + k], { color: '#2fa36b', onClick: () => buy(k) }));
      if (C.save.coins == null) C.save.coins = 0; S = { screen: 'menu', cam: 0, keys: { left: false, right: false } }; window.__G = { S, L, btn, startDive, surface };
      window.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') S.keys.left = true; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') S.keys.right = true; });
      window.addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') S.keys.left = false; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') S.keys.right = false; });
      window.addEventListener('blur', () => { S.keys.left = S.keys.right = false; });
    },
    layout,
    onDown(x, y) { if (S.screen === 'dive' && S.phase !== 'done') { S.dragX = x; S.dragTx = S.tx; } },
    onMove(x, y, e) { if (S.screen !== 'dive' || S.phase === 'done' || S.pausedMenu) return; if (e && e.pointerType === 'mouse') S.tx = C.clamp(x, 0, L.ww); else if (S.dragX != null) S.tx = C.clamp(S.dragTx + (x - S.dragX) * 1.3, 0, L.ww); },
    onUp() { S.dragX = null; },
    update, draw,
  };

  // ---------- art ----------
  function fishArt(k, x, y, s, dir, ph, alpha = 1) {
    const sp = SP[k]; const [a, b] = sp.c; ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? -1 : 1, 1); ctx.globalAlpha = alpha; const w = s * sp.s, sw = Math.sin(ph) * 0.25;
    const tail = () => { ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(-w * 0.8, 0); ctx.lineTo(-w * 1.35, -w * 0.45 + sw * w * 0.3); ctx.lineTo(-w * 1.25, 0); ctx.lineTo(-w * 1.35, w * 0.45 + sw * w * 0.3); ctx.closePath(); ctx.fill(); };
    const eye = (ex, ey, r) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill(); ctx.fillStyle = '#14213d'; ctx.beginPath(); ctx.arc(ex + r * 0.2, ey, r * 0.55, 0, 7); ctx.fill(); };
    switch (sp.sh) {
      case 'eel': ctx.strokeStyle = a; ctx.lineWidth = w * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const t = i / 10; const xx = w * 1.2 - t * w * 2.6, yy = Math.sin(ph + t * 5) * w * 0.22; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.strokeStyle = b; ctx.lineWidth = w * 0.1; ctx.stroke(); eye(w * 1.05, -w * 0.06, w * 0.12); break;
      case 'puffer': tail(); ctx.fillStyle = a; ctx.beginPath(); ctx.arc(0, 0, w * 0.75, 0, 7); ctx.fill(); ctx.fillStyle = b; for (let i = 0; i < 9; i++) { const an = i * 0.7; ctx.beginPath(); ctx.arc(Math.cos(an) * w * 0.45, Math.sin(an) * w * 0.45, w * 0.07, 0, 7); ctx.fill(); } ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(0, w * 0.35, w * 0.5, w * 0.28, 0, 0, 7); ctx.fill(); eye(w * 0.4, -w * 0.2, w * 0.17); break;
      case 'squid': ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(w * 1.1, 0); ctx.quadraticCurveTo(w * 0.4, -w * 0.6, -w * 0.3, -w * 0.32); ctx.lineTo(-w * 0.3, w * 0.32); ctx.quadraticCurveTo(w * 0.4, w * 0.6, w * 1.1, 0); ctx.fill(); ctx.strokeStyle = a; ctx.lineWidth = w * 0.1; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.25, i * w * 0.1); ctx.quadraticCurveTo(-w * 0.8, i * w * 0.2 + Math.sin(ph + i) * w * 0.15, -w * 1.3, i * w * 0.28 + Math.sin(ph * 1.3 + i) * w * 0.2); ctx.stroke(); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(w * 1.1, 0); ctx.lineTo(w * 0.85, -w * 0.25); ctx.lineTo(w * 0.8, 0); ctx.lineTo(w * 0.85, w * 0.25); ctx.fill(); eye(-w * 0.05, -w * 0.12, w * 0.14); break;
      case 'ray': ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(w * 0.8, 0); ctx.quadraticCurveTo(0, -w * (0.9 + sw), -w * 0.5, -w * 0.1); ctx.lineTo(-w * 0.5, w * 0.1); ctx.quadraticCurveTo(0, w * (0.9 - sw), w * 0.8, 0); ctx.fill(); ctx.strokeStyle = b; ctx.lineWidth = w * 0.06; ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 1.5, Math.sin(ph) * w * 0.1); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(w * 0.15, 0, w * 0.3, w * 0.15, 0, 0, 7); ctx.fill(); eye(w * 0.45, -w * 0.12, w * 0.08); break;
      default: {
        tail(); const hb = sp.sh === 'hatchet' ? 0.65 : sp.sh === 'tang' ? 0.6 : sp.sh === 'slim' ? 0.32 : 0.45; ctx.fillStyle = a; ctx.beginPath(); ctx.ellipse(0, 0, w, w * hb, 0, 0, 7); ctx.fill();
        if (sp.sh === 'perch') { ctx.fillStyle = b; for (let i = -1; i <= 1; i++) { ctx.fillRect(i * w * 0.35 - w * 0.06, -w * 0.4, w * 0.12, w * 0.8); } }
        if (sp.sh === 'tang') { ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(-w * 0.6, -w * 0.2); ctx.quadraticCurveTo(0, -w * 0.5, w * 0.4, -w * 0.1); ctx.quadraticCurveTo(0, -w * 0.2, -w * 0.6, -w * 0.2); ctx.fill(); }
        if (sp.sh === 'hatchet') { ctx.fillStyle = b; ctx.beginPath(); ctx.ellipse(0, w * 0.25, w * 0.8, w * 0.3, 0, 0, Math.PI); ctx.fill(); }
        if (sp.sh === 'lantern' || sp.sh === 'angler') { const gx = sp.sh === 'angler' ? w * 1.3 : w * 0.2, gy = sp.sh === 'angler' ? -w * 0.85 : w * 0.15; if (sp.sh === 'angler') { ctx.strokeStyle = a; ctx.lineWidth = w * 0.06; ctx.beginPath(); ctx.moveTo(w * 0.4, -w * 0.4); ctx.quadraticCurveTo(w * 1.1, -w * 1.2, gx, gy); ctx.stroke(); ctx.fillStyle = '#e9e1ff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(w * (0.55 + i * 0.1), w * 0.12); ctx.lineTo(w * (0.6 + i * 0.1), w * 0.28); ctx.lineTo(w * (0.65 + i * 0.1), w * 0.12); ctx.fill(); } } const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.6); gg.addColorStop(0, b); gg.addColorStop(1, 'rgba(255,255,200,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, w * 0.6, 0, 7); ctx.fill(); ctx.fillStyle = b; ctx.beginPath(); ctx.arc(gx, gy, w * 0.12, 0, 7); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(w * 0.1, -w * hb * 0.4, w * 0.5, w * hb * 0.25, 0, 0, 7); ctx.fill(); eye(w * 0.55, -w * hb * 0.2, w * Math.max(0.1, hb * 0.28));
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function jelly(x, y, s, ph) { ctx.save(); ctx.translate(x, y); const p = 1 + Math.sin(ph * 2) * 0.08; ctx.fillStyle = 'rgba(255,140,210,0.75)'; ctx.beginPath(); ctx.ellipse(0, 0, s * p, s * 0.75 / p, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,170,225,0.8)'; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.3, 0); ctx.quadraticCurveTo(i * s * 0.3 + Math.sin(ph + i) * s * 0.3, s * 0.8, i * s * 0.25, s * 1.6); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.35, s * 0.2, s * 0.12, -0.4, 0, 7); ctx.fill(); ctx.restore(); }
  function zoneAt(m) { let z = 0; for (let i = 0; i < ZONES.length; i++) if (m >= ZONES[i][0]) z = i; return z; }
  function water(W, H, cam) {
    const u = L.u; const top = -cam; // y of surface on screen
    if (top > 0) { const g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, '#8fd8ff'); g.addColorStop(1, '#d9f3ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, top); ctx.fillStyle = 'rgba(255,255,255,0.9)'; [[0.2, 0.3], [0.7, 0.5]].forEach(([fx, fy], i) => { const cx = ((fx * W + C.time * 8 * (i + 1)) % (W + 120)) - 60, cy = top * fy; ctx.beginPath(); ctx.arc(cx, cy, u * 1.6, 0, 7); ctx.arc(cx + u * 1.8, cy + u * 0.3, u * 1.2, 0, 7); ctx.arc(cx - u * 1.6, cy + u * 0.4, u * 1.1, 0, 7); ctx.fill(); }); }
    const y0 = Math.max(0, top); const m0 = (y0 + cam) / u, m1 = (H + cam) / u; const g = ctx.createLinearGradient(0, y0, 0, H); for (const [mm, t] of [[m0, 0], [m1, 1]]) { const z = zoneAt(mm); const zz = ZONES[z]; const next = ZONES[z + 1]; const f = next ? C.clamp((mm - zz[0]) / (next[0] - zz[0]), 0, 1) : 1; g.addColorStop(t, mix(zz[1], zz[2], f)); } ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
    // light rays near the surface
    if (m0 < 120) { ctx.save(); ctx.globalAlpha = 0.12 * C.clamp(1 - m0 / 120, 0, 1); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const x = W * (i / 4) + Math.sin(C.time * 0.3 + i) * W * 0.05; ctx.beginPath(); ctx.moveTo(x - u, y0); ctx.lineTo(x + u * 1.5, y0); ctx.lineTo(x + u * 8, H); ctx.lineTo(x + u * 3, H); ctx.fill(); } ctx.restore(); }
    // drifting particles
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 30; i++) { const x = (i * 97.3) % W, yy = ((i * 211 - cam * 0.6 - C.time * 10) % H + H) % H; if (yy > y0) { ctx.beginPath(); ctx.arc(x, yy, 1.2 + (i % 3) * 0.6, 0, 7); ctx.fill(); } }
    if (top > -u * 2 && top < H) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, top + Math.sin(x * 0.04 + C.time * 2) * u * 0.25); ctx.lineTo(W, top + u * 0.4); ctx.lineTo(0, top + u * 0.4); ctx.fill(); }
  }
  function mix(a, b, f) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',') + ')'; }
  function boat(x, y, s) { ctx.save(); ctx.translate(x, y + Math.sin(C.time * 1.6) * s * 0.06); ctx.rotate(Math.sin(C.time * 1.2) * 0.03); ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.moveTo(-s * 2.2, -s * 0.5); ctx.lineTo(s * 2.4, -s * 0.5); ctx.lineTo(s * 1.7, s * 0.45); ctx.lineTo(-s * 1.6, s * 0.45); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff4e0'; ctx.fillRect(-s * 2.2, -s * 0.62, s * 4.6, s * 0.18); ctx.fillStyle = '#f2c14e'; ctx.fillRect(-s * 1.2, -s * 1.5, s * 1.4, s * 0.9); ctx.fillStyle = '#8fd8ff'; ctx.fillRect(-s * 0.95, -s * 1.3, s * 0.45, s * 0.4); ctx.fillStyle = '#3b2a1a'; ctx.beginPath(); ctx.arc(s * 0.9, -s * 1.1, s * 0.32, 0, 7); ctx.fill(); ctx.fillStyle = '#2f6db5'; ctx.fillRect(s * 0.62, -s * 0.8, s * 0.56, s * 0.35); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(s * 0.9, -s * 1.38, s * 0.42, s * 0.12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.moveTo(s * 1.1, -s * 0.9); ctx.lineTo(s * 2.4, -s * 2.4); ctx.stroke(); ctx.restore(); }

  // ---------- drawing ----------
  function drawDive(W, H) {
    const u = L.u, cam = S.cam + (S.bumpShake > 0 ? (Math.random() - 0.5) * S.bumpShake * 30 : 0); water(W, H, cam); const top = -cam;
    const rodX = W / 2 + u * 2.4, rodY = top - u * 2.4; if (top > -u * 4) boat(W / 2, top, u);
    for (const j of S.jellies) { const y = j.y + j.dy - cam; if (y > -u * 3 && y < H + u * 3) jelly(j.x, y, u * 1.3, j.ph); }
    for (const f of S.fish) { if (f.caught) continue; const y = f.y - cam; if (y > -u * 3 && y < H + u * 3) fishArt(f.k, f.x, y, u * 1.1, f.vx, f.ph); }
    const hy = S.depth * u - cam; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rodX, rodY); ctx.quadraticCurveTo((rodX + S.hx) / 2, (rodY + hy) / 2, S.hx, hy); ctx.stroke();
    S.catch.forEach((f, i) => { const a = (i * 2.4) + C.time * 2; fishArt(f.k, S.hx + Math.cos(a) * u * 0.6, hy + u * 1.2 + (i % 4) * u * 0.5, u * 0.85, Math.cos(a) > 0 ? 1 : -1, C.time * 8 + i, 1); });
    ctx.strokeStyle = '#d0d6de'; ctx.lineWidth = u * 0.22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(S.hx, hy - u * 0.5); ctx.lineTo(S.hx, hy + u * 0.5); ctx.arc(S.hx - u * 0.45, hy + u * 0.5, u * 0.45, 0, Math.PI * 0.85); ctx.stroke(); ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.arc(S.hx, hy - u * 0.9, u * 0.42, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S.hx, hy - u * 0.9, u * 0.42, Math.PI, 0); ctx.fill();
    if (S.shields > 0 && S.phase === 'down') { ctx.strokeStyle = 'rgba(170,240,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S.hx, hy, u * 1.5 + Math.sin(C.time * 4) * 2, 0, 7); ctx.stroke(); }
    // HUD
    if (S.phase !== 'done') { const hh = L.hh; C.text(C.t('depth', { m: Math.max(0, Math.round(S.depth)) }), W / 2, hh * 0.42, hh * 0.42, '#fff', 'center', F, true, 'rgba(0,30,60,0.5)'); const bw = Math.min(W * 0.4, 220); ctx.fillStyle = 'rgba(0,20,50,0.35)'; C.rr(W / 2 - bw / 2, hh * 0.78, bw, hh * 0.12, hh * 0.06); ctx.fill(); ctx.fillStyle = '#ffe08a'; C.rr(W / 2 - bw / 2, hh * 0.78, Math.max(hh * 0.12, bw * Math.min(1, S.depth / S.maxDepth)), hh * 0.12, hh * 0.06); ctx.fill();
      fishArt(1, W * 0.06 + hh * 0.85, hh * 1.25, hh * 0.18, 1, C.time * 5); C.text(S.catch.length + ' / ' + S.cap, W * 0.06 + hh * 1.15, hh * 1.25, hh * 0.3, '#fff', 'left', F, true, 'rgba(0,30,60,0.5)');
      const z = zoneAt(S.depth); if (z !== S.lastZone) { S.lastZone = z; S.zoneT = 2; } if (S.zoneT > 0) { S.zoneT -= 1 / 60; ctx.globalAlpha = Math.min(1, S.zoneT); C.text(C.t('zone' + z), W / 2, H * 0.2, Math.min(W, H) * 0.055, '#e8f8ff', 'center', F, true, 'rgba(0,30,60,0.5)'); ctx.globalAlpha = 1; }
      S.msgs.forEach((m, i) => { ctx.globalAlpha = Math.min(1, m.k * 2); C.text(m.t, W / 2, H * 0.3 + i * Math.min(W, H) * 0.06, C.fitText(m.t, W * 0.9, Math.min(W, H) * 0.05, F), m.col, 'center', F, true, 'rgba(0,30,60,0.6)'); ctx.globalAlpha = 1; });
      if (S.tut) { const t = S.tut === 1 ? [C.t('tutDown'), C.isTouch() ? C.t('tutDownM') : C.t('tutDownD')] : S.tut === 2 ? [C.t('tutUp')] : []; t.forEach((s, i) => { const fs = C.fitText(s, W * 0.86, Math.min(W, H) * 0.042, F); ctx.fillStyle = 'rgba(0,25,50,0.6)'; C.rr(W * 0.05, H * 0.78 + i * fs * 2.2 - fs, W * 0.9, fs * 2, fs * 0.9); ctx.fill(); C.text(s, W / 2, H * 0.78 + i * fs * 2.2, fs, '#fff', 'center', F); }); if (S.tut === 3) S.tut = 0; } }
  }
  function drawResult(W, H) {
    const p = L.panel, r = S.result; ctx.fillStyle = 'rgba(0,15,35,0.55)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,0.3)'; C.rr(p.x, p.y + 8, p.w, p.h, 24); ctx.fill(); ctx.fillStyle = '#f4fbff'; C.rr(p.x, p.y, p.w, p.h, 24); ctx.fill(); ctx.fillStyle = '#1f8fc6'; C.rr(p.x, p.y, p.w, p.h * 0.13, 24); ctx.fill(); ctx.fillRect(p.x, p.y + p.h * 0.07, p.w, p.h * 0.06);
    C.text(C.t('caught') + ' · ' + C.t('depth', { m: r.depthM }), p.x + p.w / 2, p.y + p.h * 0.065, C.fitText(C.t('caught') + ' · ' + C.t('depth', { m: r.depthM }), p.w * 0.9, p.h * 0.05, F), '#fff', 'center', F);
    const ks = Object.keys(r.counts).map(Number).sort((a, b) => SP[b].v - SP[a].v); const rows = Math.max(1, ks.length); const rh = Math.min(p.h * 0.075, (p.h * 0.3) / rows);
    ctx.fillStyle = 'rgba(31,143,198,0.08)'; C.rr(p.x + p.w * 0.05, p.y + p.h * 0.16, p.w * 0.9, p.h * 0.34, 16); ctx.fill(); const y0 = p.y + p.h * 0.18 + Math.max(0, (p.h * 0.3 - rows * rh) / 2);
    ks.forEach((k, i) => { const y = y0 + i * rh + rh / 2; if (i * rh > p.h * 0.29) return; fishArt(k, p.x + p.w * 0.14, y, rh * 0.32, 1, C.time * 4); const name = C.t('f' + k) + ' ×' + r.counts[k]; C.text(name, p.x + p.w * 0.26, y, C.fitText(name, p.w * 0.5, rh * 0.45, F), '#16507a', 'left', F); C.text(String(SP[k].v * r.counts[k]), p.x + p.w * 0.88, y, rh * 0.45, '#e08a2b', 'right', F); });
    if (!ks.length) C.text('—', p.x + p.w / 2, p.y + p.h * 0.33, p.h * 0.06, '#7a94ad', 'center', F);
    const ty = p.y + p.h * 0.62 - (btn.p1.visible ? p.h * 0.03 : 0); const shownTotal = Math.round(r.total * Math.min(1, r.k)); const tt = C.t('total') + ' ' + shownTotal; ctx.font = `${Math.round(p.h * 0.055)}px "${F}"`; const tw = ctx.measureText(tt).width; C.icon('coin', p.x + p.w / 2 - tw / 2 - p.h * 0.03, ty - p.h * 0.065, p.h * 0.06, '#ffd23f'); C.text(tt, p.x + p.w / 2 + p.h * 0.025, ty - p.h * 0.065, p.h * 0.055, '#16507a', 'center', F);
    if (r.fresh.length) C.text(C.t('newSpecies', { f: r.fresh.map((k) => C.t('f' + k)).join(', ') }), p.x + p.w / 2, ty - p.h * 0.012, C.fitText(C.t('newSpecies', { f: r.fresh.map((k) => C.t('f' + k)).join(', ') }), p.w * 0.9, p.h * 0.035, F), '#2fa36b', 'center', F);
  }
  function drawShop(W, H) {
    water(W, H, H * 0.4 / L.u * L.u); const p = L.panel; ctx.fillStyle = 'rgba(0,0,0,0.3)'; C.rr(p.x, p.y + 8, p.w, p.h, 24); ctx.fill(); ctx.fillStyle = '#f4fbff'; C.rr(p.x, p.y, p.w, p.h, 24); ctx.fill(); ctx.fillStyle = '#e08a2b'; C.rr(p.x, p.y, p.w, p.h * 0.13, 24); ctx.fill(); ctx.fillRect(p.x, p.y + p.h * 0.07, p.w, p.h * 0.06); C.text(C.t('shop'), p.x + p.w / 2, p.y + p.h * 0.065, p.h * 0.055, '#fff', 'center', F);
    ['line', 'hook', 'shield'].forEach((k, i) => { const rh = p.h * 0.19, y = p.y + p.h * 0.17 + i * rh; ctx.fillStyle = 'rgba(31,143,198,0.08)'; C.rr(p.x + p.w * 0.04, y, p.w * 0.92, rh * 0.9, 14); ctx.fill(); const l = lv(k); C.text(C.t('up_' + k), p.x + p.w * 0.08, y + rh * 0.3, C.fitText(C.t('up_' + k), p.w * 0.55, rh * 0.22, F), '#16507a', 'left', F); C.text(C.t('up_' + k + '_d', { a: UPS[k].per }), p.x + p.w * 0.08, y + rh * 0.58, C.fitText(C.t('up_' + k + '_d', { a: UPS[k].per }), p.w * 0.55, rh * 0.15, F), '#5d7d99', 'left', F);
      for (let s = 0; s < Math.min(UPS[k].max, 12); s++) { const filled = s < l * Math.min(UPS[k].max, 12) / UPS[k].max; ctx.fillStyle = filled ? '#2fa36b' : '#cfe0ec'; C.rr(p.x + p.w * 0.08 + s * p.w * 0.042, y + rh * 0.72, p.w * 0.034, rh * 0.1, 3); ctx.fill(); } });
    C.icon('coin', p.x + p.w / 2 - p.h * 0.08, p.y + p.h * 0.79, p.h * 0.05, '#ffd23f'); C.text(String(C.save.coins || 0), p.x + p.w / 2 - p.h * 0.04, p.y + p.h * 0.79, p.h * 0.05, '#16507a', 'left', F);
  }
  function drawMenu(W, H) {
    const u = L.u; water(W, H, -H * 0.5); boat(W / 2, H * 0.5, u * 1.4);
    [[0, 0.6, 1], [2, 0.7, -1], [4, 0.84, 1], [5, 0.94, -1]].forEach(([k, fy, d], i) => fishArt(k, ((C.time * 40 * d + i * 300) % (W + 200) + W + 200) % (W + 200) - 100, H * fy, u * 1.3, d, C.time * 6 + i));
    const title = C.t('title'); C.text(title, W / 2, H * 0.17, C.fitText(title, W * 0.86, Math.min(W, H) * 0.15, F), '#ffffff', 'center', F, true, 'rgba(10,60,110,0.55)');
    const info = C.t('best', { m: C.save.best || 0 }) + '   ·   ' + C.t('log', { a: (C.save.seen || []).length, b: SP.length }); C.text(info, W / 2, H * 0.27, C.fitText(info, W * 0.9, Math.min(W, H) * 0.04, F), '#0d4a78', 'center', F);
    C.icon('coin', W / 2 - Math.min(W, H) * 0.06, H * 0.32, Math.min(W, H) * 0.05, '#ffd23f'); C.text(String(C.save.coins || 0), W / 2 - Math.min(W, H) * 0.025, H * 0.32, Math.min(W, H) * 0.045, '#0d4a78', 'left', F);
  }
  function draw() {
    const W = C.W, H = C.H; setButtons(); btn.shop.label = C.t('shop');
    if (S.screen === 'menu') drawMenu(W, H); else if (S.screen === 'shop') drawShop(W, H); else { drawDive(W, H); if (S.phase === 'done' && S.result) drawResult(W, H); }
    C.drawParticles(); C.drawFloats(F);
    for (const b of C.buttons) if (!['p1', 'p2', 'p3'].includes(b._k)) C.drawButton(b, { font: F });
    if (S.pausedMenu) { ctx.fillStyle = 'rgba(0,15,35,0.55)'; ctx.fillRect(0, 0, W, H); C.text(C.t('paused'), W / 2, H * 0.32, Math.min(W, H) * 0.09, '#fff', 'center', F, true); }
    ['p1', 'p2', 'p3'].forEach((k) => C.drawButton(btn[k], { font: F }));
  }
  C.start(G, { dict: DICT, saveKey: 'deepreel', font: F, fonts: { [F]: 'font.woff2' }, music: 'music.mp3', musicLoop: 66.207, musicVolume: 0.38,
    sounds: Object.fromEntries(['click', 'splash', 'pop', 'bubble', 'thud', 'ratchet', 'coins', 'coin', 'win', 'drip', 'error', 'dingding'].map((s) => [s, 'sfx/' + s + '.mp3'])) });
})();
