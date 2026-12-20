/* ============================================================
   3D 打印成型示意 v3
   Canvas 2D 等角投影 · 逐層打印齒輪 · 龍門架 + 噴嘴 · 完成後旋轉展示
   循環：進場 → 逐層打印（輪廓 → 填充）→ 龍門升起 → 旋轉 → 淡出
   ============================================================ */
(function () {
  'use strict';
  var canvas = document.getElementById('printBackground');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) { canvas.hidden = true; return; }
  var stage = canvas.parentElement, button = document.getElementById('printMotion');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 常數 ---------- */
  var K1 = 0.866, K2 = 0.5;               // 等角投影係數
  var BED = 165;                           // 打印床半邊長
  var NL = 14, LH = 3.6;                   // 層數、層高
  var T_LAYER = 1.3, SH_TRAVEL = 0.08, SH_CONTOUR = 0.32;
  var T_INTRO = 0.7, T_PRINT = NL * T_LAYER, T_LIFT = 1.1, T_SPIN = 5.5, T_HOLD = 0.5, T_FADE = 0.9;
  var E_PRINT = T_INTRO + T_PRINT, E_LIFT = E_PRINT + T_LIFT, E_SPIN = E_LIFT + T_SPIN,
      E_HOLD = E_SPIN + T_HOLD, CYCLE = E_HOLD + T_FADE;
  var C0 = [110, 231, 255], C1 = [167, 139, 250];   // 線材漸變色（青 → 紫）
  var LX = -0.25, LY = 0.97;                         // 光源方向（世界座標，朝左上）
  var HOME = [-BED + 50, -BED + 50];

  var paused = reduced.matches, visible = true, frame = 0, last = 0;
  var time = reduced.matches ? E_LIFT + 0.2 : 8.2;
  var w = 0, h = 0, s = 1, cx = 0, cy = 0, compact = false;
  var ct = 1, sn = 0, px = 0, py = 0;

  /* ---------- 工具 ---------- */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp01(v); return v * v * (3 - 2 * v); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function rgbs(c, b) {
    return 'rgb(' + Math.min(255, c[0] * b | 0) + ',' + Math.min(255, c[1] * b | 0) + ',' + Math.min(255, c[2] * b | 0) + ')';
  }
  function layerColor(L) {
    var t = L / (NL - 1);
    return [lerp(C0[0], C1[0], t), lerp(C0[1], C1[1], t), lerp(C0[2], C1[2], t)];
  }
  function setTheta(a) { ct = Math.cos(a); sn = Math.sin(a); }
  function proj(x, y, z) {
    var rx = x * ct - y * sn, ry = x * sn + y * ct;
    px = cx + (rx - ry) * K1 * s;
    py = cy + (rx + ry) * K2 * s - z * s;
  }

  /* ---------- 幾何：輪廓 + 邊（含法線）---------- */
  function build(pts) {
    var edges = [], n = pts.length, len = 0, i, a, b, dx, dy, l;
    for (i = 0; i < n; i++) {
      a = pts[i]; b = pts[(i + 1) % n]; dx = b[0] - a[0]; dy = b[1] - a[1]; l = Math.hypot(dx, dy);
      edges.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], nx: dy / l, ny: -dx / l,
        mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, len: l });
      len += l;
    }
    return { pts: pts, edges: edges, len: len };
  }
  function circle(x0, y0, r, n, cw) {
    var p = [], i, a;
    for (i = 0; i < n; i++) { a = (cw ? -1 : 1) * i / n * Math.PI * 2; p.push([x0 + r * Math.cos(a), y0 + r * Math.sin(a)]); }
    return p;
  }
  function rect(x0, y0, hx, hy) {
    return build([[x0 - hx, y0 - hy], [x0 + hx, y0 - hy], [x0 + hx, y0 + hy], [x0 - hx, y0 + hy]]);
  }

  var GEAR_RO = 100;
  var gear = (function () {
    var N = 16, p = Math.PI * 2 / N, Rr = 82, pts = [], i, c, k, def, a;
    for (i = 0; i < N; i++) {
      c = i * p;
      def = [[Rr, c - 0.27 * p], [GEAR_RO, c - 0.12 * p], [GEAR_RO, c + 0.12 * p], [Rr, c + 0.27 * p], [Rr, c + 0.5 * p]];
      for (k = 0; k < def.length; k++) pts.push([def[k][0] * Math.cos(def[k][1]), def[k][0] * Math.sin(def[k][1])]);
    }
    var contours = [build(pts), build(circle(0, 0, 22, 24, true))];
    for (i = 0; i < 5; i++) {
      a = i / 5 * Math.PI * 2 + Math.PI / 10;
      contours.push(build(circle(Math.cos(a) * 54, Math.sin(a) * 54, 13, 14, true)));
    }
    var edges = [], total = 0;
    contours.forEach(function (c2) { edges = edges.concat(c2.edges); total += c2.len; });
    return { contours: contours, edges: edges, total: total, start: pts[0] };
  })();

  /* 填充掃描線（沿本地 x 方向） */
  var SPACING = 12;
  var scan = (function () {
    var out = [], y, i, e, xs, ed = gear.contours[0].edges;
    for (y = -GEAR_RO + SPACING * 0.5; y < GEAR_RO; y += SPACING) {
      xs = [];
      for (i = 0; i < ed.length; i++) {
        e = ed[i];
        if ((e.ay <= y && e.by > y) || (e.by <= y && e.ay > y)) xs.push(e.ax + (y - e.ay) / (e.by - e.ay) * (e.bx - e.ax));
      }
      if (xs.length >= 2) out.push({ y: y, x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs) });
    }
    return out;
  })();
  var NS = scan.length;
  var SCAN_END = (function () { var l = scan[NS - 1]; return (NS - 1) % 2 === 0 ? [l.x1, l.y] : [l.x0, l.y]; })();
  function scanTip(hp) {
    var p = hp * NS, j = Math.min(NS - 1, Math.floor(p)), f = hp >= 1 ? 1 : p - j, l = scan[j];
    var x = j % 2 === 0 ? lerp(l.x0, l.x1, f) : lerp(l.x1, l.x0, f);
    return [x, l.y, j, f];
  }

  /* ---------- 時間線 → 狀態 ---------- */
  function compute(t) {
    var st = { alpha: 1, done: 0, cur: -1, phase: 'idle', cp: 0, hp: 0, theta: 0, gA: 1, lift: 0,
      tip: [HOME[0], HOME[1]], z: 0, status: 'PRINTING', prog: 0 };
    var u, n, f, e, a, b, r;
    if (t < T_INTRO) {
      st.alpha = smooth(t / T_INTRO);
    } else if (t < E_PRINT) {
      u = (t - T_INTRO) / T_LAYER; n = Math.min(NL - 1, Math.floor(u)); f = u - n;
      st.done = n; st.cur = n; st.prog = (t - T_INTRO) / T_PRINT;
      if (f < SH_TRAVEL) {
        e = smooth(f / SH_TRAVEL); st.phase = 'travel';
        a = n === 0 ? HOME : SCAN_END; b = gear.start;
        st.tip = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; st.z = lerp(n * LH, (n + 1) * LH, e);
      } else if (f < SH_TRAVEL + SH_CONTOUR) {
        st.phase = 'contour'; st.cp = (f - SH_TRAVEL) / SH_CONTOUR; st.z = (n + 1) * LH;
        st.tip = trace(st.cp * gear.total, false, 0);
      } else {
        st.phase = 'hatch'; st.cp = 1; st.hp = (f - SH_TRAVEL - SH_CONTOUR) / (1 - SH_TRAVEL - SH_CONTOUR);
        st.z = (n + 1) * LH; r = scanTip(st.hp); st.tip = [r[0], r[1]];
      }
    } else {
      st.done = NL; st.prog = 1; st.tip = SCAN_END; st.z = NL * LH; st.status = 'COMPLETE';
      if (t < E_LIFT) {
        e = smooth((t - E_PRINT) / T_LIFT); st.lift = e * 90; st.gA = 1 - e;
      } else {
        st.gA = 0; st.lift = 90;
        if (t < E_SPIN) st.theta = Math.PI * 2 * smooth((t - E_LIFT) / T_SPIN);
        else if (t >= E_HOLD) st.alpha = 1 - smooth((t - E_HOLD) / T_FADE);
      }
    }
    return st;
  }

  /* 沿輪廓描線；draw=true 時加入 ctx 路徑，返回噴嘴位置 */
  function trace(dist, draw, z) {
    var rem = dist, tip = [gear.start[0], gear.start[1]], ci, c, i, e, k;
    for (ci = 0; ci < gear.contours.length && rem > 0; ci++) {
      c = gear.contours[ci];
      if (draw) { proj(c.edges[0].ax, c.edges[0].ay, z); ctx.moveTo(px, py); }
      for (i = 0; i < c.edges.length; i++) {
        e = c.edges[i];
        if (rem >= e.len) {
          if (draw) { proj(e.bx, e.by, z); ctx.lineTo(px, py); }
          rem -= e.len; tip = [e.bx, e.by];
        } else {
          k = rem / e.len; tip = [lerp(e.ax, e.bx, k), lerp(e.ay, e.by, k)];
          if (draw) { proj(tip[0], tip[1], z); ctx.lineTo(px, py); }
          rem = 0; break;
        }
      }
    }
    return tip;
  }
  function contourPath(z) {
    var ci, c, i;
    for (ci = 0; ci < gear.contours.length; ci++) {
      c = gear.contours[ci];
      for (i = 0; i < c.pts.length; i++) {
        proj(c.pts[i][0], c.pts[i][1], z);
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
    }
  }

  /* ---------- 立體繪製 ---------- */
  function shade(nx, ny) { return 0.40 + 0.60 * Math.max(0, nx * LX + ny * LY); }
  function ordered(edges) {
    var out = [], i, e, nx, ny;
    for (i = 0; i < edges.length; i++) {
      e = edges[i];
      nx = e.nx * ct - e.ny * sn; ny = e.nx * sn + e.ny * ct;
      if (nx + ny > 0.02) out.push({ e: e, b: shade(nx, ny), d: e.mx * (ct + sn) + e.my * (ct - sn) });
    }
    out.sort(function (a, b) { return a.d - b.d; });
    for (i = 0; i < out.length; i++) {
      e = out[i].e;
      proj(e.ax, e.ay, 0); out[i].x0 = px; out[i].y0 = py;
      proj(e.bx, e.by, 0); out[i].x1 = px; out[i].y1 = py;
    }
    return out;
  }
  function quads(list, z0, z1, rgb, tone) {
    var i, o, a = z0 * s, b = z1 * s;
    ctx.lineWidth = 0.8; ctx.lineJoin = 'round';
    for (i = 0; i < list.length; i++) {
      o = list[i];
      ctx.fillStyle = ctx.strokeStyle = rgbs(rgb, o.b * tone);
      ctx.beginPath();
      ctx.moveTo(o.x0, o.y0 - a); ctx.lineTo(o.x1, o.y1 - a);
      ctx.lineTo(o.x1, o.y1 - b); ctx.lineTo(o.x0, o.y0 - b);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  function topFace(contour, z, color) {
    var i;
    ctx.beginPath();
    for (i = 0; i < contour.pts.length; i++) {
      proj(contour.pts[i][0], contour.pts[i][1], z);
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function prism(contour, z0, z1, rgb, topRgb) {
    quads(ordered(contour.edges), z0, z1, rgb, 1);
    if (topRgb) topFace(contour, z1, rgbs(topRgb, 1));
  }

  /* ---------- 場景 ---------- */
  function drawBed() {
    var bed = rect(0, 0, BED, BED), i, g;
    g = ctx.createRadialGradient(cx, cy + 10 * s, 10, cx, cy + 10 * s, 300 * s);
    g.addColorStop(0, 'rgba(110,231,255,.10)'); g.addColorStop(1, 'rgba(110,231,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    prism(bed, -9, 0, [40, 48, 70], [22, 28, 42]);
    ctx.lineWidth = 1;
    for (i = -BED; i <= BED; i += 22) {
      ctx.strokeStyle = (i % 110 === 0) ? 'rgba(140,165,220,.22)' : 'rgba(127,150,190,.11)';
      ctx.beginPath(); proj(i, -BED, 0); ctx.moveTo(px, py); proj(i, BED, 0); ctx.lineTo(px, py);
      proj(-BED, i, 0); ctx.moveTo(px, py); proj(BED, i, 0); ctx.lineTo(px, py); ctx.stroke();
    }
    ctx.beginPath();
    proj(-BED, -BED, 0); ctx.moveTo(px, py); proj(BED, -BED, 0); ctx.lineTo(px, py);
    proj(BED, BED, 0); ctx.lineTo(px, py); proj(-BED, BED, 0); ctx.lineTo(px, py); ctx.closePath();
    ctx.strokeStyle = 'rgba(167,139,250,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  }

  function drawGear(st) {
    var list, L, n = st.done, i, ed, cur, rgb, zt, j, l, p, lw, pass, xa, xb, top;
    setTheta(st.theta);
    if (n > 0 || st.phase === 'contour' || st.phase === 'hatch') {   // 地面陰影
      ed = gear.contours[0].pts;
      ctx.beginPath();
      for (i = 0; i < ed.length; i++) { proj(ed[i][0] + 18, ed[i][1] + 4, 0); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,' + (0.38 * Math.min(1, (n + 1) / 3)) + ')'; ctx.fill();
    }
    list = ordered(gear.edges);
    for (L = 0; L < n; L++) quads(list, L * LH, (L + 1) * LH, layerColor(L), L % 2 ? 0.93 : 1);
    if (n > 0) {
      top = layerColor(n - 1);
      ctx.beginPath(); contourPath(n * LH);
      ctx.fillStyle = rgbs(top, 1.12); ctx.fill('evenodd');
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.stroke();
    }
    if (st.cur >= 0 && (st.phase === 'contour' || st.phase === 'hatch')) {
      cur = st.cur; rgb = layerColor(cur); zt = (cur + 1) * LH;
      if (st.phase === 'hatch') {
        quads(list, cur * LH, zt, rgb, cur % 2 ? 0.93 : 1);
        ctx.save(); ctx.beginPath(); contourPath(zt); ctx.clip('evenodd');
        lw = 2 * SPACING * K1 * K2 * s * 1.1;
        p = scanTip(st.hp);
        for (pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          for (j = pass; j <= p[2]; j += 2) {
            l = scan[j];
            xa = j % 2 === 0 ? l.x0 : l.x1; xb = j % 2 === 0 ? l.x1 : l.x0;
            if (j === p[2]) xb = p[0];
            proj(xa, l.y, zt); ctx.moveTo(px, py); proj(xb, l.y, zt); ctx.lineTo(px, py);
          }
          ctx.lineWidth = lw; ctx.lineCap = 'butt';
          ctx.strokeStyle = rgbs(rgb, pass ? 1.18 : 1.36); ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath(); contourPath(zt);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(235,245,255,.55)'; ctx.stroke();
      } else {
        ctx.beginPath(); trace(st.cp * gear.total, true, zt);
        ctx.lineWidth = Math.max(1.8, 2.6 * s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#e4f4ff'; ctx.stroke();
      }
    }
    setTheta(0);
  }

  var METAL = [62, 72, 100], METAL_TOP = [96, 110, 150];
  function gantryBack(st) {
    var B = BED + 14;
    prism(rect(-B, 0, 7, BED + 16), 0, 7, METAL, METAL_TOP);
    prism(rect(-B, st.tip[1], 7, 9), 7, st.z + st.lift + 36, METAL, METAL_TOP);
  }
  function gantryFront(st) {
    var tx = st.tip[0], ty = st.tip[1], zt = st.z + st.lift, B = BED + 14, X, Y, Xb, Yb, gr;
    prism(rect(B, 0, 7, BED + 16), 0, 7, METAL, METAL_TOP);
    prism(rect(0, ty, B, 5), zt + 26, zt + 36, [80, 92, 128], [120, 136, 182]);
    prism(rect(B, ty, 7, 9), 7, zt + 36, METAL, METAL_TOP);
    prism(rect(tx, ty, 14, 12), zt + 14, zt + 44, [92, 106, 148], [138, 156, 208]);
    prism(rect(tx, ty, 6, 6), zt + 8, zt + 14, [214, 126, 74], [255, 170, 110]);
    proj(tx, ty, zt); X = px; Y = py;
    proj(tx, ty, zt + 8); Xb = px; Yb = py;
    ctx.beginPath();
    ctx.moveTo(X - 1.3 * s, Y); ctx.lineTo(X + 1.3 * s, Y); ctx.lineTo(Xb + 5.5 * s, Yb); ctx.lineTo(Xb - 5.5 * s, Yb);
    ctx.closePath(); ctx.fillStyle = '#d9b164'; ctx.fill();
    if (st.lift < 1 && st.phase !== 'idle') {                     // 熱端光暈
      gr = ctx.createRadialGradient(X, Y, 0, X, Y, 24 * s);
      gr.addColorStop(0, 'rgba(180,240,255,.75)'); gr.addColorStop(0.35, 'rgba(110,231,255,.28)'); gr.addColorStop(1, 'rgba(110,231,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(X, Y, 24 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(X, Y, Math.max(1.6, 2.2 * s), 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawHud(st) {
    var layer = Math.min(NL, st.done + (st.cur >= 0 ? 1 : 0)), x = w - 26, y = 34, bw = 120;
    ctx.save();
    ctx.font = '600 11px ui-monospace, "SF Mono", Consolas, monospace';
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = st.status === 'COMPLETE' ? '#6ee7ff' : 'rgba(154,163,188,.95)';
    ctx.fillText(st.status === 'COMPLETE' ? 'COMPLETE · ' + NL + ' LAYERS' : 'LAYER ' + pad2(layer) + ' / ' + NL, x, y);
    ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(x - bw, y + 9, bw, 2);
    ctx.fillStyle = '#6ee7ff'; ctx.fillRect(x - bw, y + 9, bw * clamp01(st.prog), 2);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    var st = compute(time % CYCLE), ga = st.gA;
    ctx.save(); ctx.globalAlpha = st.alpha;
    setTheta(0);
    drawBed();
    if (ga > 0.01) { ctx.save(); ctx.globalAlpha *= ga; gantryBack(st); ctx.restore(); }
    drawGear(st);
    if (ga > 0.01) { ctx.save(); ctx.globalAlpha *= ga; gantryFront(st); ctx.restore(); }
    drawHud(st);
    ctx.restore();
    canvas.dataset.layer = String(Math.min(NL, st.done + (st.cur >= 0 ? 1 : 0)));
    canvas.dataset.progress = st.prog.toFixed(3);
  }

  /* ---------- 版面 ---------- */
  function resize() {
    w = stage.clientWidth; h = stage.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    compact = w < 860;
    if (compact) {
      s = Math.max(0.3, Math.min((w - 24) / 650, (h * 0.58) / 413, 1.05));
      cx = w / 2; cy = h - 18 - 188 * s;
    } else {
      s = Math.max(0.3, Math.min(1.05, (h - 36) / 413, (w - 500) / 650));
      cx = w - 22 - 322 * s; cy = h - 20 - 188 * s;
    }
    draw();
  }

  /* ---------- 迴圈 / 控制 ---------- */
  function schedule() { if (!frame && !paused && visible && !document.hidden) frame = requestAnimationFrame(tick); }
  function tick(now) {
    frame = 0;
    if (paused || !visible || document.hidden) { last = 0; return; }
    if (!last || now - last >= 15) {
      time = (time + (last ? Math.min((now - last) / 1000, 0.1) : 0)) % CYCLE;
      last = now; draw();
    }
    schedule();
  }
  function state() {
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? '播放背景動畫' : '暫停背景動畫');
    var svgOpen = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    button.innerHTML = paused
      ? svgOpen + '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>'
      : svgOpen + '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg>';
    canvas.dataset.paused = String(paused);
    if (paused && frame) { cancelAnimationFrame(frame); frame = 0; }
    last = 0; schedule();
  }
  button.addEventListener('click', function () { paused = !paused; state(); });
  reduced.addEventListener('change', function (e) { paused = e.matches; if (e.matches) time = E_LIFT + 0.2; state(); draw(); });
  document.addEventListener('visibilitychange', function () { last = 0; schedule(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; last = 0; schedule(); }).observe(stage);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
  window.__printSeek = function (t) { time = t % CYCLE; draw(); };   // 除錯用：跳到指定秒數
  var m = /[#&]printT=([\d.]+)/.exec(location.hash);
  if (m) { paused = true; time = parseFloat(m[1]) % CYCLE; }   // 除錯：#printT=秒數 會停在指定時間
  resize(); state();
})();
