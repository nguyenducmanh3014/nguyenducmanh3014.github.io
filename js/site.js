/* ============================================================
   Mạnh — the playful edition: interaction layer
   No dependencies. Motion is skipped under prefers-reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = 'vi';

  /* ---------- copy that lives in script ---------- */
  var T = {
    cap: {
      shirt: { vi: 'Hình ảnh của Mạnh · Đi làm', en: 'Photo of Manh · Work' },
      tee:   { vi: 'Hình ảnh của Mạnh · Đi chơi', en: 'Photo of Manh · Day off' },
      denim: { vi: 'Hình ảnh của Mạnh · Hội An', en: 'Photo of Manh · Hoi An' },
      grad:  { vi: 'Hình ảnh của Mạnh · Tốt nghiệp 2024', en: 'Photo of Manh · Class of 2024' }
    },
    guide: {
      hero:    { vi: 'Chào! Bấm vào mình thử xem.', en: 'Hi! Try clicking me.' },
      stats:   { vi: 'Số thật, không phải số cho đẹp.', en: 'Real numbers, not vanity ones.' },
      use:     { vi: 'Chọn một chế độ. Tham thì lấy hết.', en: 'Pick a mode. Or be greedy and take all five.' },
      game:    { vi: 'Thử phá kỷ lục của mình xem!', en: 'Go on, beat my record!' },
      lab:     { vi: 'Chỗ này mình code bằng AI đó.', en: 'I built these with AI.' },
      skills:  { vi: 'Cái gì cũng biết một chút. Hơi nhiều chút.', en: 'A bit of everything. Quite a few bits.' },
      work:    { vi: 'Cuộn đi, mình chạy theo.', en: 'Scroll and I will run along.' },
      proof:   { vi: 'Toàn hàng tự tay làm.', en: 'All handmade.' },
      ask:     { vi: 'Hỏi đi, mình không ngại đâu.', en: 'Go on, ask. I don\'t bite.' },
      creds:   { vi: 'Có bằng hẳn hoi nhé.', en: 'Fully certified, promise.' },
      contact: { vi: 'Nhắn mình đi, mình trả lời trong 24 giờ.', en: 'Message me. I reply within 24 hours.' },
      dizzy:   { vi: 'Chóng mặt quá, bấm ít thôi!', en: 'So dizzy! Easy on the clicks!' },
      sale:    { vi: 'Flash sale! Giảm 50% nỗi lo vận hành.', en: 'Flash sale! 50% off your ops worries.' },
      hair:    { vi: 'Tiệm tóc mở cửa!', en: 'The hair salon is open!' },
      outfit:  { vi: 'Bộ này hợp không?', en: 'How do I look?' }
    }
  };
  /* Quick Q&A. XX = waiting for Manh's own answer. */
  var QA = {
    why: { mood: 'think', prop: 'laptop', pose: { '--ra': '-56deg', '--la': '20deg', '--hr': '-6deg', '--ey': '-3px' },
      vi: 'Học đúng ngành Thương mại điện tử, đi làm sàn từ hồi còn ngồi giảng đường. Còn vì sao mê thì: XX.',
      en: 'I studied e-commerce and started running marketplace shops while still at uni. As for why I love it: XX.' },
    free: { mood: 'grin', prop: '', pose: { '--ra': '-150deg', '--la': '16deg', '--hr': '5deg' },
      vi: 'Chạy con Yamaha PG-1 đi lòng vòng, với vibe code mấy công cụ nhỏ cho team. Nghiện thật sự.',
      en: 'Ride my Yamaha PG-1 around town and vibe-code little tools for the team. Properly hooked.' },
    weak: { mood: 'wow', prop: '', pose: { '--ra': '-20deg', '--la': '20deg', '--hr': '-8deg' },
      vi: 'Hỏi khó ghê. XX.',
      en: 'Tough one. XX.' },
    food: { mood: 'grin', prop: '', pose: { '--ra': '-150deg', '--la': '16deg', '--hr': '6deg' },
      vi: 'XX. Ăn hoài không chán.',
      en: 'XX. Never gets old.' },
    freelance: { mood: 'grin', prop: 'clipboard', pose: { '--ra': '-52deg', '--la': '18deg', '--hr': '4deg' },
      vi: 'Có. Dựng shop mới, cứu kênh đang đuối, hoặc viết lại quy trình vận hành. Kể mình nghe tình trạng, mình gửi hướng làm trước rồi mới nói chuyện giá.',
      en: 'Yes. New shop setups, rescuing a stalling channel, or rewriting how operations run. Tell me where things stand and I\'ll send a plan before we talk price.' },
    reply: { mood: 'smile', prop: 'phone', pose: { '--ra': '-60deg', '--la': '16deg', '--hr': '-4deg' },
      vi: 'Trong vòng 24 giờ. Email hay Facebook đều được, bấm nút Liên hệ ở cuối trang nhé.',
      en: 'Within 24 hours. Email or Facebook both work; the Contact buttons are at the bottom.' },
    remote: { mood: 'smile', prop: 'laptop', pose: { '--ra': '-56deg', '--la': '20deg', '--hr': '3deg' },
      vi: 'Được. Mình đang chạy song song hai công ty, phần lớn việc diễn ra trên sàn, bảng tính và nhóm chat. Mình ở Đà Nẵng, cần gặp thì hẹn.',
      en: 'Yes. I already run two companies in parallel, mostly through marketplaces, spreadsheets and group chats. I\'m based in Da Nang if we need to meet.' }
  };
  var PHOTO = { shirt: 'img/hero.webp', tee: 'img/grass-smile.webp', denim: 'img/hoian.webp', grad: 'img/grad-cert.webp' };
  var LOOK = {
    shirt: { prop: '',        mood: 'smile', wave: true,  pose: { '--ra': '-150deg', '--la': '16deg' } },
    tee:   { prop: 'camera',  mood: 'grin',  wave: false, pose: { '--ra': '-62deg',  '--la': '20deg' } },
    denim: { prop: '',        mood: 'smile', wave: false, pose: { '--ra': '-16deg',  '--la': '16deg' } },
    grad:  { prop: 'diploma', mood: 'grin',  wave: true,  pose: { '--ra': '-150deg', '--la': '62deg' } }
  };

  /* ---------------------------------------------------------
     1. Draw every chibi and every cartoon scene
     --------------------------------------------------------- */
  $$('[data-chibi]').forEach(function (slot) {
    slot.innerHTML = window.Chibi.make({
      outfit: slot.dataset.outfit, mood: slot.dataset.mood, prop: slot.dataset.prop,
      cls: slot.dataset.cls, style: slot.dataset.pose
    });
    var svg = slot.firstElementChild;
    if (svg.classList.contains('bust')) svg.setAttribute('viewBox', '26 10 148 148');
  });
  $$('[data-scene]').forEach(function (slot) { slot.innerHTML = window.Chibi.scene(slot.dataset.scene); });

  var heroBtn = $('#heroChibi');
  var heroSvg = heroBtn && $('.chibi', heroBtn);
  var guideBtn = $('#guideBtn');
  var guideSvg = guideBtn && $('.chibi', guideBtn);
  if (heroSvg && !reduced) heroSvg.classList.add('wave');

  /* ---------------------------------------------------------
     2. Confetti
     --------------------------------------------------------- */
  var confetti = (function () {
    var cv = $('#confetti'), ctx = cv && cv.getContext('2d'), parts = [], running = false, dpr = 1;
    var COLORS = ['#FF4A1C', '#2B59FF', '#FFC83D', '#FFB0C8', '#3CCB7F', '#FFF3DD'];
    function size() {
      if (!cv) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr;
    }
    size(); window.addEventListener('resize', size);
    function add(x, y, vx, vy) {
      parts.push({ x: x, y: y, vx: vx, vy: vy, r: Math.random() * 6.28, vr: (Math.random() - .5) * .5,
        w: 7 + Math.random() * 8, h: 5 + Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0], life: 0 });
    }
    function frame() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var H = window.innerHeight;
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += .32; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
        if (p.y > H + 30 || p.life > 400) { parts.splice(i, 1); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(frame);
      else { running = false; ctx.clearRect(0, 0, window.innerWidth, H); }
    }
    function go() { if (!running && parts.length) { running = true; requestAnimationFrame(frame); } }
    return {
      burst: function (x, y, n) {
        if (!ctx || reduced) return;
        for (var i = 0; i < (n || 60); i++) {
          var a = Math.random() * 6.28, s = 4 + Math.random() * 9;
          add(x, y, Math.cos(a) * s, Math.sin(a) * s - 6);
        }
        go();
      },
      rain: function (n) {
        if (!ctx || reduced) return;
        for (var i = 0; i < (n || 140); i++) add(Math.random() * window.innerWidth, -20 - Math.random() * 300, (Math.random() - .5) * 3, 2 + Math.random() * 4);
        go();
      }
    };
  })();
  window.NDM = { confetti: confetti, lang: function () { return lang; } };

  function centerOf(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ---------------------------------------------------------
     3. Mini guide + speech bubble
     --------------------------------------------------------- */
  var bubble = $('#guideBubble'), bubbleKey = null, bubbleTimer = null;
  function say(key, ms) {
    if (!bubble || !T.guide[key]) return;
    bubbleKey = key;
    bubble.textContent = T.guide[key][lang];
    bubble.classList.add('is-on');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 4800);
  }

  /* ---------------------------------------------------------
     4. Language
     --------------------------------------------------------- */
  var currentOutfit = 'shirt';
  (function language() {
    var buttons = $$('.langswitch button'), nodes = $$('[data-vi][data-en]');
    function apply(l) {
      lang = l;
      document.documentElement.lang = l;
      nodes.forEach(function (n) { n.textContent = n.getAttribute('data-' + l); });
      buttons.forEach(function (b) {
        var on = b.dataset.lang === l;
        b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var cap = $('#polaroidCap'); if (cap) cap.textContent = T.cap[currentOutfit][l];
      if (bubble && bubbleKey && bubble.classList.contains('is-on')) bubble.textContent = T.guide[bubbleKey][l];
      try { localStorage.setItem('ndm-lang', l); } catch (e) {}
      document.dispatchEvent(new CustomEvent('ndm:lang', { detail: l }));
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.lang); }); });
    var saved = null;
    try { saved = localStorage.getItem('ndm-lang'); } catch (e) {}
    if (saved === 'en' || saved === 'vi') apply(saved);
    else if ((navigator.language || 'vi').toLowerCase().indexOf('vi') !== 0) apply('en');
  })();

  /* ---------------------------------------------------------
     5. Reveal on scroll (never leaves on-screen content hidden)
     --------------------------------------------------------- */
  (function reveal() {
    var items = $$('.rv');
    items.forEach(function (el) { var d = el.getAttribute('data-d'); if (d) el.style.setProperty('--d', d); });
    function show(el) { el.classList.add('in'); }
    function sweep() {
      var vh = window.innerHeight || 800;
      items.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * .94 && r.bottom > 0) show(el);
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: .1, rootMargin: '0px 0px -6% 0px' });
      items.forEach(function (el) { io.observe(el); });
    }
    sweep(); requestAnimationFrame(sweep); setTimeout(sweep, 400); setTimeout(sweep, 1500);
    var pending = false;
    window.addEventListener('scroll', function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { sweep(); pending = false; });
    }, { passive: true });
  })();

  /* ---------------------------------------------------------
     6. Counters + a confetti pop the first time stats appear
     --------------------------------------------------------- */
  (function counters() {
    var nums = $$('.count'), fired = false;
    function run(el) {
      if (el.dataset.ran) return; el.dataset.ran = '1';
      var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
      if (reduced) return;
      var t0 = null;
      el.textContent = (0).toFixed(dec);
      (function frame(t) {
        if (t0 === null) t0 = t;
        var p = clamp((t - t0) / 1400, 0, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(frame);
      })(performance.now());
    }
    function check() {
      var vh = window.innerHeight || 800;
      nums.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * .9 && r.bottom > 0) {
          run(el);
          if (!fired) { fired = true; var c = centerOf($('.stats')); setTimeout(function () { confetti.burst(c.x, Math.min(c.y, vh * .7), 90); }, 350); }
        }
      });
    }
    window.addEventListener('scroll', check, { passive: true });
    check(); setTimeout(check, 600);
  })();

  /* ---------------------------------------------------------
     7. Eyes and head follow the pointer; everyone blinks
     --------------------------------------------------------- */
  (function eyes() {
    var trackers = $$('.chibi.track');
    if (!reduced && trackers.length) {
      var px = 0, py = 0, queued = false;
      function update() {
        queued = false;
        trackers.forEach(function (svg) {
          var r = svg.getBoundingClientRect();
          if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
          var cx = r.left + r.width / 2, cy = r.top + r.height * .33;
          var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 220);
          svg.style.setProperty('--ex', (dx / d * 5 * k).toFixed(2) + 'px');
          svg.style.setProperty('--ey', (dy / d * 4 * k).toFixed(2) + 'px');
          svg.style.setProperty('--hr', clamp(dx / 60, -7, 7).toFixed(2) + 'deg');
        });
      }
      window.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (!queued) { queued = true; requestAnimationFrame(update); }
      }, { passive: true });
    }
    if (!reduced) {
      var all = $$('.chibi');
      (function blink() {
        var svg = all[(Math.random() * all.length) | 0];
        if (svg) { svg.classList.add('is-blink'); setTimeout(function () { svg.classList.remove('is-blink'); }, 130); }
        setTimeout(blink, 500 + Math.random() * 1400);
      })();
    }
  })();

  /* ---------------------------------------------------------
     8. Dress-up: outfit, hair, prop, and the matching real photo
     --------------------------------------------------------- */
  function setMood(svg, mood, ms) {
    if (!svg) return;
    var base = svg.dataset.base || svg.dataset.mood;
    svg.dataset.base = base;
    svg.dataset.mood = mood;
    clearTimeout(svg._moodT);
    if (ms) svg._moodT = setTimeout(function () { svg.dataset.mood = svg.dataset.base; }, ms);
    else svg.dataset.base = mood;
  }
  function jump(btn) {
    if (!btn || reduced) return;
    btn.classList.remove('is-jump'); void btn.offsetWidth; btn.classList.add('is-jump');
  }
  (function outfits() {
    var chips = $$('.outfits .chip'), img = $('#polaroidImg'), cap = $('#polaroidCap'), pol = $('#polaroid');
    function wear(name) {
      if (!heroSvg || !LOOK[name]) return;
      currentOutfit = name;
      var look = LOOK[name];
      [heroSvg, guideSvg].forEach(function (svg) { if (svg) svg.dataset.outfit = name; });
      heroSvg.dataset.prop = look.prop;
      heroSvg.style.removeProperty('--hair');
      Object.keys(look.pose).forEach(function (k) { heroSvg.style.setProperty(k, look.pose[k]); });
      heroSvg.classList.toggle('wave', look.wave && !reduced);
      setMood(heroSvg, look.mood);
      chips.forEach(function (c) {
        var on = c.dataset.outfit === name;
        if (c.dataset.q === 'random') return;
        c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (pol && img) {
        pol.classList.add('is-swap');
        setTimeout(function () {
          img.src = PHOTO[name]; cap.textContent = T.cap[name][lang];
          pol.classList.remove('is-swap');
        }, 220);
      }
      jump(heroBtn);
      var c = centerOf(heroBtn); confetti.burst(c.x, c.y, 34);
      say('outfit', 2600);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { wear(c.dataset.outfit); }); });
  })();

  /* ---------------------------------------------------------
     9. Poke the chibi: jump, change face, get dizzy
     --------------------------------------------------------- */
  (function poke() {
    var MOODS = ['grin', 'wow', 'smile'], i = 0, clicks = [], busy = false;
    function hit(btn, svg) {
      if (busy) return;
      var now = Date.now();
      clicks.push(now); clicks = clicks.filter(function (t) { return now - t < 2200; });
      if (clicks.length >= 5) {
        clicks = []; busy = true;
        [heroSvg, guideSvg].forEach(function (s) { setMood(s, 'dizzy', 2400); });
        if (!reduced) { btn.classList.remove('is-jump'); btn.classList.add('is-dizzy'); }
        var c = centerOf(btn); confetti.burst(c.x, c.y, 120);
        say('dizzy', 3200);
        setTimeout(function () { btn.classList.remove('is-dizzy'); busy = false; }, 1150);
        return;
      }
      jump(btn);
      setMood(svg, MOODS[i++ % MOODS.length], 1400);
    }
    if (heroBtn) heroBtn.addEventListener('click', function () { hit(heroBtn, heroSvg); });
    if (guideBtn) guideBtn.addEventListener('click', function () { hit(guideBtn, guideSvg); });

    $$('[data-wow]').forEach(function (b) {
      b.addEventListener('pointerenter', function () { setMood(heroSvg, 'wow', 900); });
      b.addEventListener('focus', function () { setMood(heroSvg, 'wow', 900); });
    });
  })();

  /* ---------------------------------------------------------
     10. Draggable polaroid: 1:1 tracking, then a spring home
         that inherits the release velocity
     --------------------------------------------------------- */
  (function drag() {
    $$('.drag').forEach(function (el) {
      var x = 0, y = 0, vx = 0, vy = 0, sx = 0, sy = 0, hist = [], dragging = false, raf = null;
      function paint() {
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + clamp(vx / 90, -14, 14).toFixed(2) + 'deg)';
      }
      function spring(t0) {
        var last = t0;
        (function step(t) {
          if (dragging) return;
          var dt = Math.min((t - last) / 1000, .032); last = t;
          var k = 130, c = 11;
          vx += (-k * x - c * vx) * dt; vy += (-k * y - c * vy) * dt;
          x += vx * dt; y += vy * dt;
          if (Math.abs(x) < .3 && Math.abs(y) < .3 && Math.abs(vx) < 4 && Math.abs(vy) < 4) {
            x = y = vx = vy = 0; el.style.transform = ''; return;
          }
          paint(); raf = requestAnimationFrame(step);
        })(t0);
      }
      el.addEventListener('pointerdown', function (e) {
        dragging = true; cancelAnimationFrame(raf);
        el.setPointerCapture(e.pointerId); el.classList.add('is-drag');
        sx = e.clientX - x; sy = e.clientY - y; hist = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
        vx = vy = 0;
      });
      el.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        x = e.clientX - sx; y = e.clientY - sy;
        hist.push({ x: e.clientX, y: e.clientY, t: e.timeStamp }); if (hist.length > 5) hist.shift();
        var a = hist[0], b = hist[hist.length - 1], dt = (b.t - a.t) / 1000;
        if (dt > 0) { vx = (b.x - a.x) / dt; vy = (b.y - a.y) / dt; }
        paint();
      });
      function end() {
        if (!dragging) return;
        dragging = false; el.classList.remove('is-drag');
        if (reduced) { x = y = vx = vy = 0; el.style.transform = ''; return; }
        raf = requestAnimationFrame(spring);
      }
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    });
  })();

  /* ---------------------------------------------------------
     11. Ask Manh: pick a question, the chibi "types" an answer
     --------------------------------------------------------- */
  (function ask() {
    var root = $('#ask'); if (!root) return;
    var slot = $('#askChibi'), svg = slot && $('.chibi', slot);
    var qEl = $('#askQ'), aEl = $('#askA'), dots = $('#askDots');
    var chips = $$('.chip[data-q]', root), current = null, timer = null, run = 0;
    var keys = Object.keys(QA), POSE = ['--ra', '--la', '--hr', '--ey'];
    if (svg && !reduced) svg.classList.add('wave');

    function label(key) {
      var c = $('.chip[data-q="' + key + '"]', root);
      return c ? c.getAttribute('data-' + lang) : '';
    }
    function setLook(item) {
      if (!svg) return;
      svg.classList.remove('wave');
      svg.setAttribute('data-mood', item.mood);
      svg.setAttribute('data-prop', item.prop);
      POSE.forEach(function (k) { svg.style.removeProperty(k); });
      Object.keys(item.pose).forEach(function (k) { svg.style.setProperty(k, item.pose[k]); });
      if (!reduced) { slot.classList.remove('is-pop'); void slot.offsetWidth; slot.classList.add('is-pop'); }
    }
    function show(key, instant) {
      var item = QA[key]; if (!item) return;
      var id = ++run, text = item[lang];
      clearTimeout(timer);
      current = key;
      chips.forEach(function (c) {
        var on = c.dataset.q === key;
        if (c.dataset.q === 'random') return;
        c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) c.classList.add('is-seen');
      });
      qEl.hidden = false; qEl.textContent = label(key);
      aEl.removeAttribute('data-vi'); aEl.removeAttribute('data-en');
      if (instant || reduced) { dots.hidden = true; aEl.classList.remove('is-typing'); aEl.textContent = text; setLook(item); return; }
      aEl.textContent = ''; aEl.classList.remove('is-typing'); dots.hidden = false;
      if (svg) { svg.setAttribute('data-mood', 'think'); svg.style.setProperty('--ey', '-3px'); }
      timer = setTimeout(function () {
        if (id !== run) return;
        dots.hidden = true; setLook(item); aEl.classList.add('is-typing');
        var i = 0;
        (function type() {
          if (id !== run) return;
          i = Math.min(text.length, i + (text.charAt(i) === ' ' ? 2 : 1));
          aEl.textContent = text.slice(0, i);
          if (i < text.length) timer = setTimeout(type, /[.,:?]/.test(text.charAt(i - 1)) ? 170 : 24);
          else aEl.classList.remove('is-typing');
        })();
      }, 650);
    }
    chips.forEach(function (c) {
      if (c.dataset.q !== 'random') c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', function () {
        var key = c.dataset.q;
        if (key === 'random') {
          var pool = keys.filter(function (k) { return k !== current; });
          key = pool[(Math.random() * pool.length) | 0];
        }
        show(key);
        var r = $('#askBubble').getBoundingClientRect();
        if (r.top < 70 || r.bottom > window.innerHeight) $('#askBubble').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      });
    });
    document.addEventListener('ndm:lang', function () { if (current) show(current, true); });
  })();

  /* ---------------------------------------------------------
     12. The runner: walks the road as the journey scrolls
     --------------------------------------------------------- */
  (function runner() {
    var slot = $('#runner'), tl = $('.tl');
    if (!slot || !tl) return;
    var svg = $('.chibi', slot), target = 0, cur = 0, running = false, stopT = null;
    function measure() {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight || 800;
      target = clamp((vh * .5 - r.top) / r.height, 0, 1);
    }
    function frame() {
      cur = reduced ? target : lerp(cur, target, .12);
      slot.style.left = (4 + cur * 92).toFixed(2) + '%';
      if (Math.abs(cur - target) > .0008) requestAnimationFrame(frame);
      else running = false;
    }
    function onScroll() {
      measure();
      if (!reduced) {
        svg.classList.add('is-walking');
        clearTimeout(stopT); stopT = setTimeout(function () { svg.classList.remove('is-walking'); }, 160);
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    measure(); cur = target; slot.style.left = (4 + cur * 92).toFixed(2) + '%';
  })();

  /* ---------------------------------------------------------
     13. Guide comments on each section
     --------------------------------------------------------- */
  (function sections() {
    var secs = $$('[data-guide]');
    if (!secs.length) return;
    var current = null, t = null;
    function pick() {
      var mid = (window.innerHeight || 800) * .5, found = null;
      secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) found = s.dataset.guide; });
      if (found && found !== current) { current = found; say(found); }
    }
    window.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(pick, 140); }, { passive: true });
    setTimeout(pick, 1400);
  })();

  /* ---------------------------------------------------------
     14. Keyboard easter eggs: type "sale" or "manh"
     --------------------------------------------------------- */
  (function eggs() {
    var buf = '', HAIR = ['#D2692A', '#2B59FF', '#FF4A1C', '#3CCB7F', '#FFB0C8', '#17171C'];
    window.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      buf = (buf + e.key.toLowerCase()).slice(-8);
      if (buf.slice(-4) === 'sale') {
        buf = ''; confetti.rain(160); say('sale', 4200);
        [heroSvg, guideSvg].forEach(function (s) { setMood(s, 'wow', 2200); });
      } else if (buf.slice(-4) === 'manh') {
        buf = ''; say('hair', 3200);
        var n = 0, id = setInterval(function () {
          var c = HAIR[n % HAIR.length];
          [heroSvg, guideSvg].forEach(function (s) { if (s) s.style.setProperty('--hair', c); });
          if (++n > 11) { clearInterval(id); [heroSvg, guideSvg].forEach(function (s) { if (s) s.style.removeProperty('--hair'); }); }
        }, 260);
      }
    });
  })();

  /* ---------------------------------------------------------
     15. Nav hides on the way down, returns on the way up
     --------------------------------------------------------- */
  (function nav() {
    var el = $('#nav'); if (!el) return;
    var last = window.scrollY, ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        el.classList.toggle('is-up', y > last && y > 400);
        last = y; ticking = false;
      });
    }, { passive: true });
  })();

  /* ---------------------------------------------------------
     16. CV download. A plain <a download> is enough on a real
         host; inside a sandboxed preview we use its save channel.
     --------------------------------------------------------- */
  (function cv() {
    var api = window.claude;
    if (!api || typeof api.use !== 'function') return;
    api.use('downloads').then(function (downloads) {
      if (!downloads) return;
      $$('a[download]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var href = a.getAttribute('href');
          e.preventDefault();
          fetch(href).then(function (r) { return r.arrayBuffer(); })
            .then(function (buf) { return downloads.save({ filename: href.split('/').pop(), data: new Uint8Array(buf) }); })
            .catch(function () {});
        });
      });
    }).catch(function () {});
  })();

})();
