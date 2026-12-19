/* Helmet — seasonal theme (snow + string lights + ornaments)
 * Self-contained: one <script src="xmas.js" defer></script> per page.
 * Active automatically Dec 1 – Jan 6. Query overrides:
 *   ?xmas=on   force on (preview any time of year; remembered for the session)
 *   ?xmas=off  force off (remembered for the session)
 * Respects prefers-reduced-motion (static lights, no snowfall).
 * To remove the theme completely: delete this file and the <script> tags.
 */
(function () {
  'use strict';

  // ---------- on / off logic ----------
  var store = window.sessionStorage;
  var q = /[?&]xmas=(on|off)/.exec(location.search);
  if (q) { try { store.setItem('helmet-xmas', q[1]); } catch (e) {} }
  var forced; try { forced = store.getItem('helmet-xmas'); } catch (e) {}
  var d = new Date(), inSeason = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  if (forced === 'off' || (forced !== 'on' && !inSeason)) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isLocal = /local-series/i.test(location.pathname) || /local series/i.test(document.title);

  // Studio pages: warm champagne glow + a little pine/crimson.  Local Series: its red/yellow.
  var PALETTE = isLocal
    ? ['#FF3B30', '#FFD600', '#F5F5F7', '#FF3B30', '#FFD600']
    : ['#F4DFAE', '#BFA77A', '#F4DFAE', '#B5423A', '#E9C77F', '#587A62'];
  var WIRE = isLocal ? 'rgba(245,245,247,.22)' : 'rgba(234,229,220,.2)';

  // ---------- styles ----------
  var css = '' +
    '#xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}' +
    '#xmas-lights{position:fixed;top:0;left:0;width:100%;height:44px;pointer-events:none;z-index:85;overflow:visible}' +
    '#xmas-lights .b{filter:drop-shadow(0 0 4px currentColor)}' +
    '#xmas-lights .tw{animation:xmasTw 3.4s ease-in-out infinite}' +
    '@keyframes xmasTw{0%,100%{opacity:.38}50%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#xmas-lights .tw{animation:none;opacity:.85}}' +
    '@media print{#xmas-snow,#xmas-lights{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- string lights + ornaments ----------
  var NS = 'http://www.w3.org/2000/svg';
  var lights = document.createElement('div');
  lights.id = 'xmas-lights'; lights.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lights);

  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  function buildLights() {
    var W = window.innerWidth, seg = W < 640 ? 96 : 150, sag = W < 640 ? 9 : 12;
    var count = Math.ceil(W / seg), segW = W / count;
    var svg = el('svg', { width: W, height: 44, viewBox: '0 0 ' + W + ' 44' });
    var i, j, n = 0;
    for (i = 0; i < count; i++) {
      var x0 = i * segW, x1 = x0 + segW, cx = (x0 + x1) / 2, cy = sag * 2;
      svg.appendChild(el('path', { d: 'M' + x0 + ' 0 Q' + cx + ' ' + cy + ' ' + x1 + ' 0', fill: 'none', stroke: WIRE, 'stroke-width': 1 }));
      var per = W < 640 ? 3 : 4;
      for (j = 1; j <= per; j++) {
        var t = j / (per + 1), u = 1 - t;
        var x = u * u * x0 + 2 * u * t * cx + t * t * x1;
        var y = 2 * u * t * cy;
        var c = PALETTE[n % PALETTE.length];
        var g = el('g', { style: 'color:' + c });
        var ornament = (n % 5 === 2) && x > 150 && x < W - 210;   // every 5th: a hanging bauble (kept clear of logo + nav button)
        if (ornament) {
          g.appendChild(el('line', { x1: x, y1: y, x2: x, y2: y + 9, stroke: WIRE, 'stroke-width': 1 }));
          g.appendChild(el('circle', { cx: x, cy: y + 14, r: 5.8, fill: c, opacity: .92 }));
          g.appendChild(el('circle', { cx: x - 1.9, cy: y + 12.2, r: 1.5, fill: '#fff', opacity: .55 }));
          g.appendChild(el('rect', { x: x - 1.6, y: y + 8.2, width: 3.2, height: 2, fill: '#BFA77A' }));
        } else {
          g.setAttribute('class', 'b tw');
          g.style.animationDelay = ((n * 0.43) % 3.4).toFixed(2) + 's';
          g.appendChild(el('rect', { x: x - 1.3, y: y, width: 2.6, height: 3.4, fill: WIRE }));
          g.appendChild(el('ellipse', { cx: x, cy: y + 6.5, rx: 3.1, ry: 4.2, fill: c }));
        }
        svg.appendChild(g); n++;
      }
    }
    lights.innerHTML = ''; lights.appendChild(svg);
  }
  buildLights();

  // ---------- snow ----------
  var canvas, ctx, flakes = [], W = 0, H = 0, dpr = 1, running = false, last = 0, wind = 0, lastY = window.scrollY;

  function spawn(initial) {
    var r = Math.pow(Math.random(), 2.2) * 2.3 + 0.6;      // many small, few large
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -10 - Math.random() * 40,
      r: r,
      vy: 14 + r * 12 + Math.random() * 10,                  // px / second
      ph: Math.random() * 6.28, sw: 8 + Math.random() * 18, sp: 0.4 + Math.random() * 0.7,
      a: 0.28 + Math.min(r / 3, 0.62)
    };
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.round(Math.max(38, Math.min(W / 16, 110)) * (W < 640 ? 0.6 : 1));
    while (flakes.length < target) flakes.push(spawn(true));
    flakes.length = target;
  }
  function frame(ts) {
    if (!running) return;
    var dt = Math.min((ts - last) / 1000, 0.05); last = ts;
    ctx.clearRect(0, 0, W, H);
    wind *= 0.94;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      f.ph += f.sp * dt;
      f.x += (Math.sin(f.ph) * f.sw * dt) + wind * f.r * dt * 20;
      if (f.y > H + 10 || f.x < -20 || f.x > W + 20) {
        var s = spawn(false);
        if (f.x < -20 || f.x > W + 20) { s.x = Math.random() * W; }
        flakes[i] = f = s;
      }
      if (f.r > 1.7) {                                       // soft halo on the big ones
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2.2, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,' + (f.a * 0.09).toFixed(3) + ')'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = 'rgba(255,255,255,' + f.a.toFixed(3) + ')'; ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  if (!reduce) {
    canvas = document.createElement('canvas');
    canvas.id = 'xmas-snow'; canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    window.addEventListener('scroll', function () {            // flakes drift with scroll speed
      var dy = window.scrollY - lastY; lastY = window.scrollY;
      wind = Math.max(-3, Math.min(3, wind - dy * 0.012));
    }, { passive: true });
  }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { buildLights(); if (canvas) resize(); }, 150);
  });
})();
