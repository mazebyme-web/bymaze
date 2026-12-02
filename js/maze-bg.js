/* MAZE · live maze background
   A new maze every visit (random seed, recursive backtracker). The solution path,
   from the top-right corner to the bottom-left, grows with the scroll and reaches
   the exit when the visitor reaches THE EXIT. Reduced motion: walls only. */
(function () {
  'use strict';
  var WALL = 'rgba(84,75,66,.35)';     // --umber at 0.35 (sand text on top keeps 5.3:1)
  var PATH = 'rgba(181,93,47,.8)';     // --accent at 0.8
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(pointer: coarse)').matches;

  var canvas = document.createElement('canvas');
  canvas.className = 'maze-bg'; canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext('2d');
  var walls = document.createElement('canvas'), wctx = walls.getContext('2d');

  var seed = (Math.random() * 4294967296) >>> 0;
  var state = null, lastW = 0;

  function rng(a) { // mulberry32
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // N=1 E=2 S=4 W=8
  function build(cols, rows) {
    var rand = rng(seed), cells = new Uint8Array(cols * rows).fill(15), seen = new Uint8Array(cols * rows);
    var stack = [cols - 1], DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    seen[cols - 1] = 1;
    while (stack.length) {
      var c = stack[stack.length - 1], x = c % cols, y = (c / cols) | 0, opts = [];
      for (var d = 0; d < 4; d++) {
        var nx = x + DIRS[d][0], ny = y + DIRS[d][1];
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx]) opts.push(d);
      }
      if (!opts.length) { stack.pop(); continue; }
      var k = opts[(rand() * opts.length) | 0], n = (y + DIRS[k][1]) * cols + x + DIRS[k][0];
      cells[c] &= ~DIRS[k][2]; cells[n] &= ~DIRS[k][3]; seen[n] = 1; stack.push(n);
    }
    var start = cols - 1, end = (rows - 1) * cols;
    cells[start] &= ~1; cells[end] &= ~4;             // entrance at the top, exit at the bottom
    // solution: breadth-first search from start to end
    var prev = new Int32Array(cols * rows).fill(-1), q = [start]; prev[start] = start;
    while (q.length) {
      var cur = q.shift(); if (cur === end) break;
      var cx = cur % cols, cy = (cur / cols) | 0;
      if (!(cells[cur] & 1) && cy > 0 && prev[cur - cols] < 0) { prev[cur - cols] = cur; q.push(cur - cols); }
      if (!(cells[cur] & 2) && cx < cols - 1 && prev[cur + 1] < 0) { prev[cur + 1] = cur; q.push(cur + 1); }
      if (!(cells[cur] & 4) && cy < rows - 1 && prev[cur + cols] < 0) { prev[cur + cols] = cur; q.push(cur + cols); }
      if (!(cells[cur] & 8) && cx > 0 && prev[cur - 1] < 0) { prev[cur - 1] = cur; q.push(cur - 1); }
    }
    var route = [], p = end;
    while (p !== start) { route.push(p); p = prev[p]; }
    route.push(start); route.reverse();
    return { cols: cols, rows: rows, cells: cells, route: route };
  }

  function layout() {
    var w = innerWidth, h = touch ? Math.max(innerHeight, screen.height || 0) : innerHeight;
    var dpr = Math.min(2, window.devicePixelRatio || 1), cell = w < 760 ? 44 : 56;
    var cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    var m = build(cols, rows);
    // centre the grid so the cut-off edges are even
    var ox = Math.round((w - cols * cell) / 2), oy = Math.round((h - rows * cell) / 2);
    [canvas, walls].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';

    wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wctx.clearRect(0, 0, w, h);
    wctx.strokeStyle = WALL; wctx.lineWidth = 1; wctx.lineCap = 'square';
    wctx.beginPath();
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var v = m.cells[y * cols + x], px = ox + x * cell + .5, py = oy + y * cell + .5;
      if (v & 1) { wctx.moveTo(px, py); wctx.lineTo(px + cell, py); }
      if (v & 8) { wctx.moveTo(px, py); wctx.lineTo(px, py + cell); }
      if (x === cols - 1 && v & 2) { wctx.moveTo(px + cell, py); wctx.lineTo(px + cell, py + cell); }
      if (y === rows - 1 && v & 4) { wctx.moveTo(px, py + cell); wctx.lineTo(px + cell, py + cell); }
    }
    wctx.stroke();

    // path points through cell centres, from just outside the entrance to just outside the exit
    var pts = [[ox + (cols - .5) * cell, oy - cell / 2]];
    m.route.forEach(function (c) { pts.push([ox + (c % cols + .5) * cell, oy + (((c / cols) | 0) + .5) * cell]); });
    pts.push([ox + cell / 2, oy + rows * cell + cell / 2]);
    var len = [0];
    for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    state = { w: w, h: h, dpr: dpr, cell: cell, maze: m, pts: pts, len: len, ox: ox, oy: oy };
    lastW = w;
    draw();
  }

  function progress() {
    var exit = document.getElementById('contact');
    var target = exit ? exit.offsetTop - innerHeight * 0.25 : document.documentElement.scrollHeight - innerHeight;
    return Math.max(0, Math.min(1, scrollY / Math.max(1, target)));
  }

  function draw() {
    if (!state || document.hidden) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(walls, 0, 0);
    if (reduce) return;
    var s = state, L = progress() * s.len[s.len.length - 1];
    if (L <= 0) return;
    ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    ctx.strokeStyle = PATH; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]);
    for (var i = 1; i < s.pts.length; i++) {
      if (s.len[i] <= L) { ctx.lineTo(s.pts[i][0], s.pts[i][1]); continue; }
      var t = (L - s.len[i - 1]) / (s.len[i] - s.len[i - 1]);
      ctx.lineTo(s.pts[i - 1][0] + (s.pts[i][0] - s.pts[i - 1][0]) * t, s.pts[i - 1][1] + (s.pts[i][1] - s.pts[i - 1][1]) * t);
      break;
    }
    ctx.stroke();
  }

  var queued = false;
  function request() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; draw(); }); } }
  if (!reduce) addEventListener('scroll', request, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) request(); });
  var rt;
  addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (!touch || innerWidth !== lastW) layout(); else request(); }, 150);
  });
  layout();
})();
