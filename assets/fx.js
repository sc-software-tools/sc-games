/* games.scsoftwarehq.com: motion. The anti-gravity field from scsoftwarehq.com, in the games' own colours, plus the
   pop effects (cards tilt towards the pointer, sections pop in as they scroll into view).
   Field: small game bits (dashes, pixels and sparks) drift slowly, scatter away from the mouse or finger and ease back.
   Pizza & Fries warm colours gather on the left, Glitch Splicer neon on the right. One canvas, one requestAnimationFrame
   loop, paused while the tab is hidden, and a single still frame for visitors who ask for reduced motion.
   Pages with <body class="calm"> (privacy, 404) get a quieter field so long text stays easy to read. */
(function () {
  var cv = document.querySelector('.field');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var calm = document.body.classList.contains('calm');
  document.documentElement.classList.add('fx');

  if (cv && cv.getContext) {
    var cx = cv.getContext('2d');
    var warm = ['#fb923c', '#f97316', '#facc15', '#ef4444', '#fdba74'];
    var neon = ['#22d3ee', '#ec4899', '#a855f7', '#d946ef', '#38bdf8'];
    var dpr = Math.min(devicePixelRatio || 1, 2), W, H, pts = [], mx = -9999, my = -9999, t = 0, last = -1e9, running = false;
    var build = function () {
      W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(calm ? 110 : 260, Math.round(W * H / (calm ? 14000 : 7000))); pts = [];
      for (var i = 0; i < n; i++) {
        var hx = Math.random() * W, hy = Math.random() * H;
        /* Left of the screen leans warm (Pizza & Fries), right leans neon (Glitch Splicer). */
        var pal = Math.random() < (1 - hx / W) * 0.8 + 0.1 ? warm : neon;
        var k = Math.random();
        pts.push({ hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, c: pal[i % pal.length], ph: Math.random() * 6.28,
          len: 3 + Math.random() * 4, a: Math.random() * 6.28, spin: (Math.random() - .5) * .04,
          kind: k < .55 ? 0 : (k < .85 ? 1 : 2) /* 0 dash, 1 pixel, 2 spark */ });
      }
    };
    var frame = function () {
      t += 0.004; cx.clearRect(0, 0, W, H);
      var dark = matchMedia('(prefers-color-scheme: dark)').matches;
      cx.globalAlpha = calm ? (dark ? .38 : .28) : (dark ? .8 : .6); cx.lineCap = 'round'; cx.lineWidth = 2;
      var R = calm ? 120 : 160, push = calm ? 1.4 : 2.6;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var hx = p.hx + Math.sin(t + p.ph) * 16, hy = p.hy + Math.cos(t * .8 + p.ph) * 16;      /* slow drift of the resting place */
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < R * R) { var d = Math.sqrt(d2) || 1, f = (1 - d / R) * push; p.vx += dx / d * f; p.vy += dy / d * f; }   /* pushed away */
        p.vx += (hx - p.x) * .012; p.vy += (hy - p.y) * .012;                                  /* eased back home */
        p.vx *= .88; p.vy *= .88; p.x += p.vx; p.y += p.vy;
        var sp = Math.hypot(p.vx, p.vy);
        cx.strokeStyle = cx.fillStyle = p.c;
        if (p.kind === 0) {
          if (sp > .05) p.a += (Math.atan2(p.vy, p.vx) - p.a) * .15;
          var L = p.len + Math.min(sp * 2, 8), ca = Math.cos(p.a), sa = Math.sin(p.a);
          cx.beginPath(); cx.moveTo(p.x - ca * L / 2, p.y - sa * L / 2); cx.lineTo(p.x + ca * L / 2, p.y + sa * L / 2); cx.stroke();
        } else if (p.kind === 1) {
          var s = 2.5 + p.len * .35 + Math.min(sp * .6, 3);
          cx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        } else {
          p.a += p.spin + sp * .02;
          var r = 2.5 + p.len * .4, c2 = Math.cos(p.a) * r, s2 = Math.sin(p.a) * r;
          cx.beginPath(); cx.moveTo(p.x - c2, p.y - s2); cx.lineTo(p.x + c2, p.y + s2); cx.moveTo(p.x + s2, p.y - c2); cx.lineTo(p.x - s2, p.y + c2); cx.stroke();
        }
      }
    };
    var loop = function () {
      if (!running) return;
      /* No mouse or finger for a few seconds: an invisible point wanders through the field so phones and idle screens still ripple. */
      if (performance.now() - last > 3000) {
        var k = performance.now() / 9000;
        mx = W * (.5 + .42 * Math.sin(k * 1.3)); my = H * (.5 + .4 * Math.sin(k * .9 + 1.1));
      }
      frame(); requestAnimationFrame(loop);
    };
    var start = function () { if (!running && !still && !document.hidden) { running = true; requestAnimationFrame(loop); } };
    build();
    addEventListener('resize', function () { build(); if (still) frame(); });
    if (still) frame();
    else {
      var at = function (x, y) { mx = x; my = y; last = performance.now(); };
      addEventListener('pointermove', function (e) { at(e.clientX, e.clientY); }, { passive: true });
      addEventListener('pointerdown', function (e) { at(e.clientX, e.clientY); }, { passive: true });
      addEventListener('touchmove', function (e) { var q = e.touches[0]; if (q) at(q.clientX, q.clientY); }, { passive: true });
      document.addEventListener('pointerleave', function () { last = -1e9; });
      document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else start(); });
      start();
    }
  }

  if (still) { document.querySelectorAll('.pop').forEach(function (e) { e.classList.add('is-in'); }); return; }

  /* Cards tilt towards the pointer (mouse only; phones get the pop-in and the field). */
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (c) {
      var max = parseFloat(c.getAttribute('data-tilt')) || 6;
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (x * max) + 'deg'); c.style.setProperty('--rx', (-y * max) + 'deg');
        c.style.setProperty('--mx', ((x + .5) * 100) + '%'); c.style.setProperty('--my', ((y + .5) * 100) + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
    /* The two game icons in the hero lean away from the pointer, like they are floating. */
    var stage = document.querySelector('.gm-stage');
    if (stage) addEventListener('pointermove', function (e) {
      stage.style.setProperty('--px', ((e.clientX / innerWidth) - .5).toFixed(3));
      stage.style.setProperty('--py', ((e.clientY / innerHeight) - .5).toFixed(3));
    }, { passive: true });
  }

  /* Sections pop in as they scroll into view. */
  var pops = document.querySelectorAll('.pop');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
    pops.forEach(function (e) { io.observe(e); });
  } else pops.forEach(function (e) { e.classList.add('is-in'); });
})();
