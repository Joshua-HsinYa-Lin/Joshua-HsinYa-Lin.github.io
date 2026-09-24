/* Opening animation for the home page, a little over two seconds. A bare
   board: copper routes in from the edges to an empty footprint, the part is
   placed, power comes up along every trace, the status LED lights, and the
   board fades to leave the page. The part sits exactly where the name is, so
   the marking on the chip becomes the heading underneath.

   It runs only when the head script in index.html armed it, which already
   rules out reduced motion, a link to a section, and a second view in the
   same session. Any key, click, tap, scroll or resize skips to the fade. Any
   error removes it at once; the page underneath is always complete. */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  if (window.introExpired) return;
  clearTimeout(window.introCover);

  const BOARD = '#0c0f15';
  const GRID = '#171e2a';
  const COPPER = 'rgba(196, 120, 52, 0.55)';
  const COPPER_LIVE = 'rgba(236, 152, 82, 0.95)';
  const GOLD = 'rgba(214, 168, 78, 0.9)';
  const GOLD_DIM = 'rgba(214, 168, 78, 0.5)';
  const GOLD_LIVE = '#ffd57a';
  const PULSE = '#ffd08a';
  const SILK = 'rgba(199, 208, 221, 0.45)';
  const BODY = '#1b1f27';
  const BODY_EDGE = '#2c323e';
  const LEAD = '#9aa3b2';
  const ETCH = [111, 119, 133];
  const MARK = [232, 230, 225];
  const MARK_MUTED = [139, 149, 167];
  const LED_OFF = '#1f3325';
  const LED_ON = '#8ce99a';

  const ROUTE_DELAY = 260;
  const ROUTE_LEN = 560;
  const PLACE_AT = 760;
  const PLACE_LEN = 300;
  const POWER_AT = 1120;
  const POWER_SPREAD = 180;
  const PULSE_LEN = 420;
  const LED_AT = POWER_AT + POWER_SPREAD + PULSE_LEN;
  const FADE_AT = 1800;
  const FADE_LEN = 420;
  const SKIP_LEN = 220;
  const HARD_STOP = 5000;
  const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

  let board = null;
  let cv = null;
  let ctx = null;
  let statics = null;
  let scene = null;
  let W = 0;
  let H = 0;
  let t0 = -1;
  let fadeFrom = -1;
  let fadeLen = FADE_LEN;
  let fadeStartOpacity = 1;
  let raf = 0;
  let stopTimer = 0;
  let done = false;

  function clamp01(x) {
    return Math.min(1, Math.max(0, x));
  }
  function smooth(x) {
    const u = clamp01(x);
    return u * u * (3 - 2 * u);
  }
  function mix(a, b, k) {
    const r = Math.round(a[0] + (b[0] - a[0]) * k);
    const g = Math.round(a[1] + (b[1] - a[1]) * k);
    const bl = Math.round(a[2] + (b[2] - a[2]) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function cssVar(name, fallback) {
    const v = getComputedStyle(root).getPropertyValue(name);
    return v && v.trim() ? v.trim() : fallback;
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(stopTimer);
    SKIP_EVENTS.forEach(function (ev) {
      window.removeEventListener(ev, skip, true);
    });
    window.removeEventListener('resize', skip);
    document.removeEventListener('visibilitychange', onVisible);
    if (board && board.parentNode) board.parentNode.removeChild(board);
    root.classList.remove('intro');
  }

  function startFade(t, len) {
    fadeStartOpacity = parseFloat(board.style.opacity || '1');
    fadeFrom = t;
    fadeLen = len;
    board.style.pointerEvents = 'none';
  }

  function skip() {
    if (done) return;
    if (t0 < 0) {
      finish();
      return;
    }
    const t = performance.now() - t0;
    if (fadeFrom >= 0 && fadeFrom + fadeLen - t <= SKIP_LEN) return;
    startFade(t, SKIP_LEN);
  }

  /* The heading's text, one entry per piece that sits on a single line, with
     the font it is actually rendered in. A piece that wraps is left out and
     the chip still covers the whole heading. */
  function textParts(h1) {
    const parts = [];
    h1.childNodes.forEach(function (n) {
      const text = (n.textContent || '').trim();
      if (!text) return;
      let rects = null;
      let el = null;
      if (n.nodeType === 3) {
        const range = document.createRange();
        range.selectNodeContents(n);
        rects = range.getClientRects();
        el = h1;
      } else if (n.nodeType === 1) {
        rects = n.getClientRects();
        el = n;
      }
      if (!rects || rects.length !== 1) return;
      const cs = getComputedStyle(el);
      parts.push({
        text: text,
        rect: rects[0],
        font: cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily,
        muted: n.nodeType === 1
      });
    });
    return parts;
  }

  /* A trace from a pad: a short straight stub off the pad, one 45 degree
     run toward its fan-out column, then straight to the edge of the screen.
     Every trace uses the same stub, so neighbors stay parallel and never
     cross. If the edge comes first, the diagonal simply leaves the screen. */
  function route(px, py, tx, dir, stub, limit) {
    const y1 = py + dir * stub;
    const dx = tx - px;
    const room = Math.abs(limit - y1);
    const pts = [[px, py], [px, y1]];
    if (Math.abs(dx) >= room) {
      pts.push([px + Math.sign(dx) * room, limit]);
    } else {
      pts.push([tx, y1 + dir * Math.abs(dx)]);
      pts.push([tx, limit]);
    }
    return pts;
  }

  /* Stored edge first, because copper grows in from the edge and power
     arrives from it. Distances along the path are precomputed. */
  function makePath(pts, i, r, padRect) {
    const rev = pts.slice().reverse();
    const cum = [0];
    for (let k = 1; k < rev.length; k++) {
      cum.push(cum[k - 1] + Math.hypot(rev[k][0] - rev[k - 1][0], rev[k][1] - rev[k - 1][1]));
    }
    return {
      pts: rev,
      cum: cum,
      len: cum[cum.length - 1],
      padRect: padRect,
      via: pts.length === 4 && i % 3 === 1 ? rev[1] : null,
      viaAt: cum[1],
      routeDelay: r() * ROUTE_DELAY,
      powerDelay: POWER_AT + r() * POWER_SPREAD
    };
  }

  function pointAt(p, s) {
    for (let k = 0; k < p.pts.length - 1; k++) {
      if (s <= p.cum[k + 1] || k === p.pts.length - 2) {
        const seg = p.cum[k + 1] - p.cum[k];
        const u = seg > 0 ? clamp01((s - p.cum[k]) / seg) : 0;
        const a = p.pts[k];
        const b = p.pts[k + 1];
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      }
    }
    return p.pts[p.pts.length - 1];
  }

  function strokeSpan(p, from, to) {
    const a = Math.max(0, from);
    const b = Math.min(p.len, to);
    if (b <= a) return;
    ctx.beginPath();
    const start = pointAt(p, a);
    ctx.moveTo(start[0], start[1]);
    for (let k = 1; k < p.pts.length - 1; k++) {
      if (p.cum[k] > a && p.cum[k] < b) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
    }
    const end = pointAt(p, b);
    ctx.lineTo(end[0], end[1]);
    ctx.stroke();
  }

  function segDist(x, y, a, b) {
    const vx = b[0] - a[0];
    const vy = b[1] - a[1];
    const L = vx * vx + vy * vy;
    const u = L ? clamp01(((x - a[0]) * vx + (y - a[1]) * vy) / L) : 0;
    return Math.hypot(x - (a[0] + u * vx), y - (a[1] + u * vy));
  }

  function via(c, x, y, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, 3.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = BOARD;
    c.beginPath();
    c.arc(x, y, 1.5, 0, Math.PI * 2);
    c.fill();
  }

  /* A populated 0402 part: two pads, a body between them, a silkscreen
     outline and a reference designator. */
  function passive(c, x, y, horiz, label, isCap, mono) {
    c.save();
    c.translate(x, y);
    if (!horiz) c.rotate(Math.PI / 2);
    c.fillStyle = GOLD_DIM;
    c.fillRect(-7, -3, 4, 6);
    c.fillRect(3, -3, 4, 6);
    c.fillStyle = isCap ? '#7d6446' : '#24272d';
    c.fillRect(-4, -2.6, 8, 5.2);
    c.strokeStyle = SILK;
    c.lineWidth = 0.8;
    c.strokeRect(-9, -4.5, 18, 9);
    c.restore();
    c.fillStyle = SILK;
    c.font = '7px ' + mono;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(label, x + (horiz ? 11 : 7), y - (horiz ? 4 : 8));
  }

  function build() {
    W = board.clientWidth;
    H = board.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sans = cssVar('--font', 'sans-serif');
    const mono = cssVar('--mono', 'monospace');

    const h1 = document.querySelector('.hero h1');
    let parts = h1 ? textParts(h1) : [];
    let box = null;
    parts.forEach(function (p) {
      const r = p.rect;
      if (!box) box = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      else {
        box.left = Math.min(box.left, r.left);
        box.top = Math.min(box.top, r.top);
        box.right = Math.max(box.right, r.right);
        box.bottom = Math.max(box.bottom, r.bottom);
      }
    });
    if (!box || box.top < 40 || box.bottom > H - 60) {
      const size = Math.max(22, Math.min(34, W / 14));
      const font = '700 ' + size + 'px ' + sans;
      ctx.font = font;
      const tw = ctx.measureText('Hsin Ya Lin').width;
      const top = H * 0.4;
      box = { left: (W - tw) / 2, top: top, right: (W + tw) / 2, bottom: top + size * 1.2 };
      parts = [{ text: 'Hsin Ya Lin', rect: { left: box.left, top: top, height: size * 1.2 }, font: font, muted: false }];
    }

    const cx0 = Math.max(12, box.left - 18);
    const cx1 = Math.min(W - 12, box.right + 18);
    const chip = { x: cx0, y: box.top - 12, w: cx1 - cx0, h: box.bottom - box.top + 24 };

    const small = W < 600;
    const pitch = small ? 13 : 16;
    const n = Math.max(4, Math.floor((chip.w - 20) / pitch) + 1);
    const x0 = chip.x + (chip.w - (n - 1) * pitch) / 2;
    const padW = Math.max(5, pitch * 0.5);
    const margin = 16;
    const ledGap = 72;
    const r = rng(8020);
    const traces = [];
    for (let side = 0; side < 2; side++) {
      const dir = side === 0 ? -1 : 1;
      const lo = margin + (side === 1 ? ledGap : 0);
      const hi = W - margin;
      const limit = side === 0 ? -20 : H + 20;
      for (let i = 0; i < n; i++) {
        const px = x0 + i * pitch;
        const padY = side === 0 ? chip.y - 16 : chip.y + chip.h + 6;
        const py = side === 0 ? padY : padY + 10;
        const tx = lo + (hi - lo) * (i + 0.5) / n;
        const pts = route(px, py, tx, dir, 10, limit);
        traces.push(makePath(pts, i, r, [px - padW / 2, padY, padW, 10]));
      }
    }

    statics = document.createElement('canvas');
    statics.width = cv.width;
    statics.height = cv.height;
    const s = statics.getContext('2d');
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.fillStyle = GRID;
    for (let gx = 12; gx < W; gx += 24) {
      for (let gy = 12; gy < H; gy += 24) s.fillRect(gx, gy, 1.2, 1.2);
    }
    function clear(x, y, gap) {
      if (x > chip.x - 40 && x < chip.x + chip.w + 40 && y > chip.y - 50 && y < chip.y + chip.h + 50) return false;
      if (x < 90 && y > H - 60) return false;
      if (x > W - 230 && y > H - 40) return false;
      for (let k = 0; k < traces.length; k++) {
        const pts = traces[k].pts;
        for (let j = 0; j < pts.length - 1; j++) {
          if (segDist(x, y, pts[j], pts[j + 1]) < gap) return false;
        }
      }
      return true;
    }
    const want = Math.min(28, Math.round(W * H / 50000));
    let placed = 0;
    let rCount = 1;
    let cCount = 1;
    for (let tries = 0; tries < 160 && placed < want; tries++) {
      const x = 20 + r() * (W - 40);
      const y = 20 + r() * (H - 40);
      if (!clear(x, y, 16)) continue;
      const isCap = r() < 0.45;
      const label = isCap ? 'C' + (cCount++) : 'R' + (rCount++);
      passive(s, x, y, r() < 0.6, label, isCap, mono);
      placed++;
    }
    for (let tries = 0; tries < 60; tries++) {
      const x = 20 + r() * (W - 40);
      const y = 20 + r() * (H - 40);
      if (clear(x, y, 10)) via(s, x, y, GOLD_DIM);
    }
    s.fillStyle = SILK;
    s.font = '9px ' + mono;
    s.textBaseline = 'middle';
    if (chip.x > 34) {
      s.textAlign = 'right';
      s.fillText('U1', chip.x - 8, chip.y + chip.h / 2);
    }
    s.beginPath();
    s.arc(chip.x - 4, chip.y - 22, 1.8, 0, Math.PI * 2);
    s.fill();
    s.textAlign = 'left';
    s.fillText('PWR', 40, H - 28);

    scene = {
      chip: chip,
      traces: traces,
      pitch: pitch,
      n: n,
      x0: x0,
      parts: parts,
      trace: small ? 1.4 : 1.7,
      led: [26, H - 28]
    };
  }

  function drawChip(pl, t) {
    const c = scene.chip;
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    const k = 1.06 - 0.06 * pl;
    ctx.save();
    ctx.globalAlpha = pl;
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = LEAD;
    const lw = Math.max(2, scene.pitch * 0.3);
    for (let i = 0; i < scene.n; i++) {
      const px = scene.x0 + i * scene.pitch;
      ctx.fillRect(px - lw / 2, c.y - 12, lw, 12);
      ctx.fillRect(px - lw / 2, c.y + c.h, lw, 12);
    }
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 6 + 16 * (1 - pl);
    ctx.shadowOffsetY = 2 + 8 * (1 - pl);
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 4);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = BODY_EDGE;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#2d3440';
    ctx.beginPath();
    ctx.arc(c.x + 9, c.y + 9, 2.5, 0, Math.PI * 2);
    ctx.fill();

    const lit = smooth((t - POWER_AT - 260) / 380);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    scene.parts.forEach(function (p) {
      ctx.font = p.font;
      const m = ctx.measureText(p.text);
      const ascent = m.fontBoundingBoxAscent || p.rect.height * 0.8;
      ctx.fillStyle = mix(ETCH, p.muted ? MARK_MUTED : MARK, lit);
      ctx.fillText(p.text, p.rect.left, p.rect.top + ascent);
    });
    ctx.restore();
  }

  function draw(t) {
    const sc = scene;
    ctx.fillStyle = BOARD;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(statics, 0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = COPPER;
    ctx.lineWidth = sc.trace;
    sc.traces.forEach(function (p) {
      const g = smooth((t - p.routeDelay) / ROUTE_LEN);
      if (g > 0) strokeSpan(p, 0, p.len * g);
    });
    sc.traces.forEach(function (p) {
      if (!p.via) return;
      const g = smooth((t - p.routeDelay) / ROUTE_LEN);
      if (p.len * g >= p.viaAt) via(ctx, p.via[0], p.via[1], GOLD);
    });

    sc.traces.forEach(function (p) {
      const q = clamp01((t - p.powerDelay) / PULSE_LEN);
      p.arrived = q >= 1;
      if (q <= 0) return;
      const head = p.len * smooth(q);
      ctx.strokeStyle = COPPER_LIVE;
      ctx.lineWidth = sc.trace;
      strokeSpan(p, 0, head);
      if (q >= 1) return;
      ctx.save();
      ctx.shadowColor = PULSE;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = PULSE;
      ctx.lineWidth = sc.trace + 1.2;
      strokeSpan(p, head - 26, head);
      const h = pointAt(p, head);
      ctx.fillStyle = '#fff4dc';
      ctx.beginPath();
      ctx.arc(h[0], h[1], 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    sc.traces.forEach(function (p) {
      const pr = p.padRect;
      ctx.fillStyle = p.arrived ? GOLD_LIVE : GOLD;
      ctx.fillRect(pr[0], pr[1], pr[2], pr[3]);
    });

    const pl = smooth((t - PLACE_AT) / PLACE_LEN);
    if (pl > 0) drawChip(pl, t);

    const on = t >= LED_AT;
    ctx.save();
    if (on) {
      ctx.shadowColor = LED_ON;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = on ? LED_ON : LED_OFF;
    ctx.beginPath();
    ctx.roundRect(sc.led[0] - 5, sc.led[1] - 3.5, 10, 7, 1.5);
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    if (done) return;
    if (t0 < 0) t0 = now;
    const t = now - t0;
    try {
      draw(t);
    } catch (e) {
      finish();
      return;
    }
    if (fadeFrom < 0 && t >= FADE_AT) startFade(t, FADE_LEN);
    if (fadeFrom >= 0) {
      const k = clamp01((t - fadeFrom) / fadeLen);
      board.style.opacity = String(fadeStartOpacity * (1 - smooth(k)));
      if (k >= 1) {
        finish();
        return;
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function begin() {
    if (done) return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', onVisible);
      return;
    }
    try {
      sessionStorage.setItem('jl-intro', '1');
    } catch (e) {}
    try {
      build();
    } catch (e) {
      finish();
      return;
    }
    stopTimer = setTimeout(finish, HARD_STOP);
    raf = requestAnimationFrame(frame);
  }

  function onVisible() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', onVisible);
    begin();
  }

  try {
    board = document.createElement('div');
    board.className = 'intro-board';
    board.setAttribute('aria-hidden', 'true');
    cv = document.createElement('canvas');
    ctx = cv.getContext('2d');
    const hint = document.createElement('span');
    hint.className = 'skip';
    const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    hint.textContent = touch ? 'tap to skip' : 'click or press any key to skip';
    board.appendChild(cv);
    board.appendChild(hint);
    document.body.appendChild(board);
  } catch (e) {
    finish();
    return;
  }
  root.classList.remove('intro');
  SKIP_EVENTS.forEach(function (ev) {
    window.addEventListener(ev, skip, { capture: true, passive: true });
  });
  window.addEventListener('resize', skip);

  /* Wait until site.js has built the header, which moves the heading down,
     so the chip lands where the name will actually be. */
  let started = false;
  function go() {
    if (started) return;
    started = true;
    requestAnimationFrame(begin);
  }
  if (document.querySelector('.site-header .bar')) go();
  else {
    document.addEventListener('DOMContentLoaded', go);
    window.addEventListener('load', go);
  }
})();
