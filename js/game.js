/* =========================================================
   Mạnh vượt ngàn chông gai sàn — a tiny endless runner.
   Canvas draws the world; the chibi runner is the real SVG chibi.
   ========================================================= */
(function () {
  'use strict';
  var stage = document.getElementById('gameStage');
  if (!stage || !window.Chibi) return;

  var $ = function (id) { return document.getElementById(id); };
  var cv = $('gameCanvas'), ctx = cv.getContext('2d');
  var runnerSlot = $('gameRunner'), fxLayer = $('gameFx');
  var elScore = $('gameScore'), elBest = $('gameBest'), elHearts = $('gameHearts'), elPower = $('gamePower');
  var scrStart = $('gameStart'), scrOver = $('gameOver');
  var btnPlay = $('gamePlay'), btnAgain = $('gameAgain'), btnSound = $('gameSound');
  var elRank = $('gameRank'), elFinal = $('gameFinal'), elQuip = $('gameQuip'), elRecord = $('gameRecord');

  runnerSlot.innerHTML = window.Chibi.make({ outfit: 'shirt', mood: 'smile', style: '--ra:-150deg;--la:16deg;' });
  var svg = runnerSlot.querySelector('.chibi');

  function L() { return (window.NDM && window.NDM.lang && window.NDM.lang()) || document.documentElement.lang || 'vi'; }
  function t(o) { return o[L()] || o.vi; }
  function money(n) {
    n = Math.round(n / 1000) * 1000;
    return L() === 'en' ? '₫' + n.toLocaleString('en-US') : n.toLocaleString('vi-VN') + 'đ';
  }

  var TXT = {
    cancel: { vi: 'Đơn hủy', en: 'Cancelled' },
    star: { vi: '1 sao', en: '1-star' },
    error: { vi: 'Lỗi sàn', en: 'Bug' },
    stock: { vi: 'Hết hàng', en: 'Sold out' },
    fee: { vi: 'Phí sàn', en: 'Fees' },
    bubble: { vi: 'Khiếu nại', en: 'Complaint' },
    flash: { vi: 'Flash sale ×2', en: 'Flash sale ×2' },
    live: { vi: 'Livestream: hút đơn', en: 'Livestream: magnet' },
    sop: { vi: 'SOP: lá chắn', en: 'SOP: shield' },
    blocked: { vi: 'SOP đỡ rồi!', en: 'SOP saved you!' },
    record: { vi: 'Kỷ lục mới!', en: 'New record!' },
    over: { vi: 'Hết máu rồi!', en: 'Out of hearts!' },
    soundOn: { vi: 'Tắt âm thanh', en: 'Mute sound' },
    soundOff: { vi: 'Bật âm thanh', en: 'Turn sound on' }
  };
  var RANKS = [
    { min: 0, vi: 'Seller mới vào nghề', en: 'Rookie seller',
      q: { vi: 'Ai cũng bắt đầu từ đơn đầu tiên. Thử lại nào.', en: 'Everyone starts with order number one. Again!' } },
    { min: 3e6, vi: 'Chủ shop chăm chỉ', en: 'Hard-working shop owner',
      q: { vi: 'Đều tay rồi đó. Ráng thêm chút là lên leader.', en: 'Getting steady. A bit more and you lead the team.' } },
    { min: 10e6, vi: 'Leader Ecom', en: 'E-commerce Team Leader',
      q: { vi: 'Có tố chất dẫn team đấy. Mạnh bắt đầu thấy áp lực.', en: 'Real team-lead material. Manh is getting nervous.' } },
    { min: 25e6, vi: 'Trưởng phòng Ecom', en: 'E-commerce Manager',
      q: { vi: 'Ngang ngửa Mạnh rồi. Ghế trưởng phòng hơi lung lay.', en: 'Neck and neck with Manh. His chair is wobbling.' } },
    { min: 60e6, vi: 'Huyền thoại sàn', en: 'Marketplace legend',
      q: { vi: 'Thôi xong. Chắc Mạnh phải xin làm trợ lý cho bạn.', en: 'That is it. Manh might need to apply as your assistant.' } }
  ];

  /* ---------------- world constants (logical units, height 320) ---------------- */
  var LH = 320, GROUND = 272, PX = 70, PW = 80, PH = 112;
  var GRAV = 2300, JUMP = -800, JUMP2 = -700;
  var ORDER_VALUES = [89000, 129000, 159000, 199000, 249000, 349000, 499000];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 800, H = 320, s = 1, LW = 800, dpr = 1;
  var state = 'ready', last = 0, raf = 0, visible = true;
  var g; // game state

  function reset() {
    g = {
      time: 0, dist: 0, speed: 330, gmv: 0, hearts: 3,
      y: 0, vy: 0, jumps: 0, onGround: true,
      inv: 0, hitT: 0, flash: 0, live: 0, shield: false,
      obs: [], picks: [], nextObs: 520, nextPick: 300, nextPower: 1500,
      tick: 0, bgA: 0, bgB: 0
    };
  }
  reset();

  var best = 0;
  try { best = +localStorage.getItem('ndm-game-best') || 0; } catch (e) {}

  /* ---------------- sizing ---------------- */
  function size() {
    var r = stage.getBoundingClientRect();
    W = Math.max(280, r.width); H = Math.max(200, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    s = H / LH; LW = W / s;
    runnerSlot.style.width = (PW * s) + 'px';
    runnerSlot.style.left = ((PX - 8) * s) + 'px';
    runnerSlot.style.top = ((GROUND - PW * 267 / 200 + 1) * s) + 'px';
    draw();
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
  else window.addEventListener('resize', size);

  /* ---------------- sound (8-bit, off by default) ---------------- */
  var audio = null, soundOn = false;
  function beep(f1, f2, dur, type, vol) {
    if (!soundOn || !audio) return;
    var o = audio.createOscillator(), gn = audio.createGain(), now = audio.currentTime;
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, now);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + dur);
    gn.gain.setValueAtTime(vol || .06, now);
    gn.gain.exponentialRampToValueAtTime(.0001, now + dur);
    o.connect(gn); gn.connect(audio.destination);
    o.start(now); o.stop(now + dur + .02);
  }
  var SFX = {
    jump: function () { beep(380, 720, .12); },
    jump2: function () { beep(560, 1040, .12); },
    coin: function () { beep(988, 0, .06); setTimeout(function () { beep(1318, 0, .09); }, 60); },
    power: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 0, .08); }, i * 55); }); },
    hit: function () { beep(220, 70, .3, 'sawtooth', .08); },
    block: function () { beep(300, 900, .15, 'triangle', .08); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { setTimeout(function () { beep(f, 0, .16, 'triangle', .08); }, i * 140); }); },
    record: function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { setTimeout(function () { beep(f, 0, .12); }, i * 80); }); }
  };
  function setSoundLabel() {
    btnSound.textContent = soundOn ? '🔊' : '🔇';
    btnSound.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    btnSound.setAttribute('aria-label', t(soundOn ? TXT.soundOn : TXT.soundOff));
  }
  btnSound.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  btnSound.addEventListener('click', function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    if (soundOn && !audio) {
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { soundOn = false; }
    }
    if (audio && audio.state === 'suspended') audio.resume();
    setSoundLabel();
    if (soundOn) SFX.coin();
  });
  setSoundLabel();

  /* ---------------- floating text ---------------- */
  function pop(text, x, y, cls) {
    var el = document.createElement('span');
    el.className = 'game__pop ' + (cls || '');
    el.textContent = text;
    el.style.left = (x * s) + 'px'; el.style.top = (y * s) + 'px';
    fxLayer.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }

  /* ---------------- spawning ---------------- */
  var GROUND_TYPES = ['cancel', 'star', 'error', 'stock', 'fee'];
  function spawnObstacle() {
    var x = LW + 40, type, o;
    var canFly = g.time > 10 && Math.random() < .22;
    if (canFly) {
      o = { type: 'bubble', x: x, w: 58, h: 40, y: GROUND - PH - 58 };
    } else {
      type = GROUND_TYPES[(Math.random() * (g.time > 14 ? 5 : 4)) | 0];
      var dims = { cancel: [44, 44], star: [50, 40], error: [48, 44], stock: [54, 40], fee: [36, 78] }[type];
      o = { type: type, x: x, w: dims[0], h: dims[1], y: GROUND - dims[1] };
      // later on, sometimes send a pair that needs a double jump
      if (g.time > 22 && Math.random() < .25 && type !== 'fee') {
        g.obs.push(o);
        o = { type: GROUND_TYPES[(Math.random() * 4) | 0], x: x + o.w + 6, w: 44, h: 44, y: GROUND - 44 };
      }
    }
    g.obs.push(o);
    var gapT = Math.max(.62, 1.15 - g.time * .012) + Math.random() * .55;
    if (o.type === 'bubble') gapT += .25;
    g.nextObs = g.speed * gapT;
  }
  function spawnPick() {
    var hy = [GROUND - 34, GROUND - 92, GROUND - 150, GROUND - 190][(Math.random() * 4) | 0];
    var n = Math.random() < .35 ? 3 : 1;
    for (var i = 0; i < n; i++) g.picks.push({ kind: 'order', x: LW + 40 + i * 46, y: hy, r: 15, bob: Math.random() * 6 });
    g.nextPick = 260 + Math.random() * 420;
  }
  function spawnPower() {
    var kinds = ['flash', 'live', 'sop'];
    var k = kinds[(Math.random() * 3) | 0];
    if (k === 'sop' && g.shield) k = 'flash';
    g.picks.push({ kind: k, x: LW + 60, y: GROUND - 120 - Math.random() * 50, r: 19, bob: 0 });
    g.nextPower = 2200 + Math.random() * 1800;
  }

  /* ---------------- control ---------------- */
  function jump() {
    if (state === 'ready' || state === 'over') { start(); return; }
    if (state !== 'running') return;
    if (g.onGround) { g.vy = JUMP; g.onGround = false; g.jumps = 1; SFX.jump(); }
    else if (g.jumps < 2) { g.vy = JUMP2; g.jumps = 2; SFX.jump2(); }
  }
  function start() {
    reset();
    state = 'running';
    scrStart.hidden = true; scrOver.hidden = true;
    stage.classList.add('is-playing');
    svg.setAttribute('data-mood', 'grin');
    fxLayer.innerHTML = '';
    updateHud(true);
    try { stage.focus({ preventScroll: true }); } catch (e) {}
    last = performance.now();
    loop(last);
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    if (state === 'running') { e.preventDefault(); jump(); }
  });
  btnPlay.addEventListener('click', function (e) { e.stopPropagation(); start(); });
  btnAgain.addEventListener('click', function (e) { e.stopPropagation(); start(); });

  function inView() {
    var r = stage.getBoundingClientRect(), vh = window.innerHeight;
    return r.bottom > 60 && r.top < vh - 60;
  }
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k !== ' ' && k !== 'ArrowUp' && k !== 'Spacebar') return;
    if (state === 'running' && inView()) { e.preventDefault(); jump(); }
    else if (document.activeElement === stage && state !== 'running') { e.preventDefault(); start(); }
  });

  /* pause when the game scrolls away or the tab is hidden */
  function pauseCheck() {
    var v = !document.hidden && inView();
    if (v === visible) return;
    visible = v;
    if (state === 'running' && v) { last = performance.now(); loop(last); }
  }
  document.addEventListener('visibilitychange', pauseCheck);
  window.addEventListener('scroll', pauseCheck, { passive: true });

  /* ---------------- update ---------------- */
  function hitBox() {
    return { x: PX + 22, y: GROUND - PH + 16 + g.y, w: PW - 44, h: PH - 22 };
  }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  function hurt(o) {
    if (g.inv > 0) return;
    if (g.shield) {
      g.shield = false; g.inv = .9; o.dead = true;
      pop(t(TXT.blocked), PX + 20, GROUND - PH - 30 + g.y, 'is-good'); SFX.block();
      return;
    }
    g.hearts--; g.inv = 1.3; g.hitT = .6;
    pop('−1 ♥ ' + t(TXT[o.type]), PX + 10, GROUND - PH - 30 + g.y, 'is-bad');
    SFX.hit();
    stage.classList.remove('is-shake'); void stage.offsetWidth; stage.classList.add('is-shake');
    if (g.hearts <= 0) gameOver();
  }

  function update(dt) {
    g.time += dt;
    g.speed = Math.min(Math.min(760, 420 + LW * .45), 330 + g.time * 9.5);
    var dx = g.speed * dt;
    g.dist += dx; g.bgA = (g.bgA + dx * .22) % 2000; g.bgB = (g.bgB + dx * .5) % 2000;

    // physics
    if (!g.onGround) {
      g.vy += GRAV * dt; g.y += g.vy * dt;
      if (g.y >= 0) { g.y = 0; g.vy = 0; g.onGround = true; g.jumps = 0; }
    }
    if (g.inv > 0) g.inv -= dt;
    if (g.hitT > 0) g.hitT -= dt;
    if (g.flash > 0) g.flash -= dt;
    if (g.live > 0) g.live -= dt;

    // passive "organic sales"
    g.tick += dt;
    if (g.tick >= 1) { g.tick -= 1; g.gmv += 50000 * (g.flash > 0 ? 2 : 1); }

    // spawn
    g.nextObs -= dx; g.nextPick -= dx; g.nextPower -= dx;
    if (g.nextObs <= 0) spawnObstacle();
    if (g.nextPick <= 0) spawnPick();
    if (g.nextPower <= 0 && g.time > 5) spawnPower();

    var box = hitBox(), i, o;
    for (i = g.obs.length - 1; i >= 0; i--) {
      o = g.obs[i]; o.x -= dx;
      if (o.x + o.w < -60 || o.dead) { g.obs.splice(i, 1); continue; }
      if (overlap(box, { x: o.x + 4, y: o.y + 4, w: o.w - 8, h: o.h - 6 })) hurt(o);
      if (state !== 'running') return;
    }
    var cx = PX + PW / 2, cy = GROUND - PH / 2 + g.y;
    for (i = g.picks.length - 1; i >= 0; i--) {
      o = g.picks[i]; o.x -= dx; o.bob += dt * 5;
      if (g.live > 0 && o.kind === 'order') {
        var ddx = cx - o.x, ddy = cy - o.y, d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < 320) { o.x += ddx / d * 520 * dt; o.y += ddy / d * 520 * dt; }
      }
      if (o.x < -60) { g.picks.splice(i, 1); continue; }
      var px = o.x - cx, py = o.y - cy;
      if (Math.abs(px) < PW / 2 + o.r - 8 && Math.abs(py) < PH / 2 + o.r - 6) {
        g.picks.splice(i, 1);
        if (o.kind === 'order') {
          var v = ORDER_VALUES[(Math.random() * ORDER_VALUES.length) | 0] * (g.flash > 0 ? 2 : 1);
          g.gmv += v; pop('+' + money(v), o.x - 20, o.y - 30, g.flash > 0 ? 'is-x2' : ''); SFX.coin();
        } else {
          if (o.kind === 'flash') g.flash = 7;
          if (o.kind === 'live') g.live = 7;
          if (o.kind === 'sop') g.shield = true;
          pop(t(TXT[o.kind]), o.x - 40, o.y - 34, 'is-power'); SFX.power();
        }
      }
    }
  }

  /* ---------------- drawing ---------------- */
  var C = { ink: '#15151A', cream: '#FFF3DD', red: '#FF4A1C', blue: '#2B59FF', yellow: '#FFC83D', pink: '#FFB0C8', green: '#3CCB7F', white: '#fff', kraft: '#E8A95B' };
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function shape(fill) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = C.ink; ctx.stroke(); }
  function label(text, x, y) {
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    var w = ctx.measureText(text).width + 12;
    rr(x - w / 2, y, w, 18, 9); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 9.5);
  }
  function glyph(text, x, y, size, color) {
    ctx.font = '900 ' + size + 'px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }

  var SHOPS = [C.pink, C.yellow, C.green, C.red, C.blue, C.cream];
  function background() {
    // sky
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, LW, LH);
    // sun
    ctx.beginPath(); ctx.arc(LW - 110, 70, 34, 0, 6.283); shape(C.yellow);
    // far shop fronts (parallax)
    var span = 150, off = g.bgA % span;
    for (var i = -1; i < LW / span + 2; i++) {
      var k = Math.abs(Math.floor((g.bgA - off) / span) + i);
      var x = i * span - off, hgt = 46 + (k * 29) % 40, col = SHOPS[k % SHOPS.length];
      ctx.globalAlpha = .38;
      rr(x + 10, GROUND - hgt, 120, hgt + 8, 8); shape(col);
      // awning stripes
      for (var j = 0; j < 6; j++) {
        ctx.fillStyle = j % 2 ? C.white : C.ink;
        ctx.fillRect(x + 14 + j * 19, GROUND - hgt - 12, 19, 14);
      }
      ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.strokeRect(x + 14, GROUND - hgt - 12, 114, 14);
      ctx.globalAlpha = 1;
    }
    // clouds
    var cspan = 360, coff = g.bgB % cspan;
    for (i = -1; i < LW / cspan + 2; i++) {
      var cx = i * cspan - coff + 80, cy = 46 + ((i + Math.floor(g.bgB / cspan)) % 3 + 3) % 3 * 22;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, Math.PI * .5, Math.PI * 1.5);
      ctx.arc(cx + 24, cy - 12, 20, Math.PI, 0);
      ctx.arc(cx + 50, cy, 18, Math.PI * 1.5, Math.PI * .5);
      ctx.closePath(); shape(C.white);
    }
    // ground
    ctx.fillStyle = C.ink; ctx.fillRect(0, GROUND, LW, LH - GROUND);
    ctx.fillStyle = C.yellow;
    var doff = g.dist % 60;
    for (i = 0; i < LW / 60 + 2; i++) ctx.fillRect(i * 60 - doff, GROUND + 20, 30, 5);
  }

  function obstacle(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    switch (o.type) {
      case 'cancel':
        rr(x, y, w, h, 9); shape(C.red); glyph('✕', x + w / 2, y + h / 2 + 1, 26, C.white); break;
      case 'star':
        rr(x, y, w, h, 20); shape(C.yellow); glyph('1★', x + w / 2, y + h / 2 + 1, 18, C.ink); break;
      case 'error':
        ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
        shape(C.yellow); glyph('!', x + w / 2, y + h * .64, 24, C.ink); break;
      case 'stock':
        ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x + w, y + 10); ctx.lineTo(x + w - 4, y + h); ctx.lineTo(x + 4, y + h); ctx.closePath();
        shape(C.kraft);
        ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x - 8, y - 2); ctx.moveTo(x + w, y + 10); ctx.lineTo(x + w + 8, y - 2);
        ctx.lineWidth = 3.5; ctx.stroke(); glyph('0', x + w / 2, y + 27, 16, C.ink); break;
      case 'fee':
        ctx.fillStyle = C.ink; ctx.fillRect(x + w / 2 - 3, y + 20, 6, h - 20);
        rr(x - 10, y, w + 20, 32, 8); shape(C.pink); glyph('%↑', x + w / 2, y + 17, 15, C.ink); break;
      case 'bubble':
        rr(x, y, w, h - 8, 14); shape(C.white);
        ctx.beginPath(); ctx.moveTo(x + 14, y + h - 10); ctx.lineTo(x + 8, y + h + 2); ctx.lineTo(x + 26, y + h - 10);
        ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
        glyph('!!', x + w / 2, y + (h - 8) / 2 + 1, 20, C.red); break;
    }
    label(t(TXT[o.type]), x + w / 2, o.type === 'bubble' ? y - 22 : y - 22);
  }

  function pick(p) {
    var y = p.y + Math.sin(p.bob) * 4, x = p.x;
    if (p.kind === 'order') {
      rr(x - 14, y - 12, 28, 24, 4); shape(C.kraft);
      ctx.fillStyle = C.ink; ctx.fillRect(x - 3, y - 12, 6, 24);
      return;
    }
    ctx.save();
    ctx.translate(x, y); ctx.rotate(Math.sin(p.bob * .6) * .15);
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.283);
    shape(p.kind === 'flash' ? C.red : p.kind === 'live' ? C.pink : C.green);
    glyph(p.kind === 'flash' ? '⚡' : p.kind === 'live' ? 'LIVE' : 'SOP', 0, 1, p.kind === 'flash' ? 20 : 10, p.kind === 'flash' ? C.yellow : C.ink);
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
    background();
    for (var i = 0; i < g.picks.length; i++) pick(g.picks[i]);
    for (i = 0; i < g.obs.length; i++) obstacle(g.obs[i]);
    // runner shadow
    var sh = Math.max(.35, 1 + g.y / 260);
    ctx.globalAlpha = .25; ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(PX + PW / 2, GROUND + 2, 30 * sh, 6 * sh, 0, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1;
    // power aura
    if (g.shield || g.live > 0) {
      ctx.beginPath(); ctx.arc(PX + PW / 2, GROUND - PH / 2 + g.y + 6, PH * .62, 0, 6.283);
      ctx.lineWidth = 4; ctx.setLineDash([8, 7]); ctx.lineDashOffset = -g.time * 40;
      ctx.strokeStyle = g.shield ? C.green : C.pink; ctx.stroke(); ctx.setLineDash([]);
    }
  }

  /* ---------------- runner pose ---------------- */
  function pose() {
    var st = svg.style;
    runnerSlot.style.transform = 'translateY(' + (g.y * s).toFixed(1) + 'px)';
    runnerSlot.classList.toggle('is-blink', g.inv > 0 && state === 'running');
    if (g.hitT > 0) { svg.setAttribute('data-mood', 'dizzy'); }
    else if (!g.onGround) { svg.setAttribute('data-mood', 'wow'); }
    else { svg.setAttribute('data-mood', 'grin'); }
    if (g.onGround) {
      var a = Math.sin(g.dist / 15) * 32;
      st.setProperty('--ll', a.toFixed(1) + 'deg'); st.setProperty('--rl', (-a).toFixed(1) + 'deg');
      st.setProperty('--la', (-a * .8 + 10).toFixed(1) + 'deg'); st.setProperty('--ra', (a * .8 - 10).toFixed(1) + 'deg');
      st.setProperty('--hr', (Math.sin(g.dist / 7.5) * 2).toFixed(1) + 'deg');
    } else {
      st.setProperty('--ll', '28deg'); st.setProperty('--rl', '-34deg');
      st.setProperty('--la', '60deg'); st.setProperty('--ra', '-150deg');
      st.setProperty('--hr', '-6deg');
    }
  }

  var shownGmv = -1;
  function updateHud(force) {
    if (force || shownGmv !== g.gmv) { elScore.textContent = money(g.gmv); shownGmv = g.gmv; }
    var h = '';
    for (var i = 0; i < 3; i++) h += i < g.hearts ? '♥' : '♡';
    if (elHearts.textContent !== h) elHearts.textContent = h;
    var p = [];
    if (g.flash > 0) p.push('⚡×2 ' + Math.ceil(g.flash) + 's');
    if (g.live > 0) p.push('● LIVE ' + Math.ceil(g.live) + 's');
    if (g.shield) p.push('✓ SOP');
    var txt = p.join(' · ');
    elPower.hidden = !txt;
    if (elPower.textContent !== txt) elPower.textContent = txt;
    elBest.textContent = money(best);
  }

  function loop(now) {
    cancelAnimationFrame(raf);
    if (state !== 'running' || !visible) return;
    var dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = Math.max(last, now);
    update(dt);
    draw(); pose(); updateHud();
    if (state === 'running') raf = requestAnimationFrame(loop);
  }

  /* ---------------- game over ---------------- */
  function rankFor(v) {
    var r = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) if (v >= RANKS[i].min) r = RANKS[i];
    return r;
  }
  var lastResult = null;
  function renderOver() {
    if (!lastResult) return;
    var r = rankFor(lastResult.gmv);
    elRank.textContent = r[L()];
    elFinal.textContent = money(lastResult.gmv);
    elQuip.textContent = t(r.q);
    elRecord.textContent = t(lastResult.record ? TXT.record : TXT.over);
    elRecord.classList.toggle('is-record', lastResult.record);
  }
  function gameOver() {
    state = 'over';
    cancelAnimationFrame(raf);
    stage.classList.remove('is-playing');
    svg.setAttribute('data-mood', 'dizzy');
    runnerSlot.classList.remove('is-blink');
    var record = g.gmv > best;
    if (record) {
      best = g.gmv;
      try { localStorage.setItem('ndm-game-best', String(best)); } catch (e) {}
    }
    lastResult = { gmv: g.gmv, record: record };
    updateHud(true); draw();
    setTimeout(function () {
      if (state !== 'over') return;
      renderOver();
      scrOver.hidden = false;
      if (record) {
        SFX.record();
        var r = stage.getBoundingClientRect();
        if (window.NDM && window.NDM.confetti) window.NDM.confetti.burst(r.left + r.width / 2, r.top + r.height * .4, 140);
      } else SFX.over();
      try { btnAgain.focus({ preventScroll: true }); } catch (e) {}
    }, 650);
  }

  document.addEventListener('ndm:lang', function () { updateHud(true); setSoundLabel(); renderOver(); draw(); });

  /* idle frame */
  size();
  updateHud(true);
  pose();
  svg.setAttribute('data-mood', 'smile');
})();
