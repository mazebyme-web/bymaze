/* MAZE · lab: type playground */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 01 · Type playground ----------
  var stage = $('#type-stage'), word = $('#type-word'), w = $('#type-w'), s = $('#type-s'), t = $('#type-t');
  var WEIGHTS = [300, 400, 600, 900];
  var DEF = { word: 'MAZE', w: 3, s: 120, t: -4 };

  function draw() {
    var txt = word.value.trim() || 'MAZE';
    stage.dir = /[\u0590-\u05FF]/.test(txt) ? 'rtl' : 'ltr'; // Hebrew words read right to left
    stage.textContent = '';
    Array.from(txt).forEach(function (ch) {
      var sp = document.createElement('span');
      sp.textContent = ch === ' ' ? ' ' : ch;
      stage.appendChild(sp);
    });
    style();
  }
  function style() {
    stage.style.fontWeight = WEIGHTS[+w.value];
    stage.style.fontSize = 'min(' + s.value + 'px, 18vw)';
    stage.style.letterSpacing = (t.value / 100) + 'em';
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle() {
    var colors = ['var(--ink)', 'var(--sand)', 'var(--accent)'];
    Array.prototype.forEach.call(stage.children, function (sp) {
      sp.style.transform = reduce ? '' : 'translate(' + rnd(-.12, .12).toFixed(2) + 'em,' + rnd(-.22, .22).toFixed(2) + 'em) rotate(' + rnd(-14, 14).toFixed(1) + 'deg)';
      sp.style.color = colors[Math.floor(Math.random() * colors.length)];
    });
  }
  function reset() { word.value = DEF.word; w.value = DEF.w; s.value = DEF.s; t.value = DEF.t; draw(); }

  word.addEventListener('input', draw);
  [w, s, t].forEach(function (x) { x.addEventListener('input', style); });
  $('#type-shuffle').addEventListener('click', shuffle);
  $('#type-reset').addEventListener('click', reset);
  draw();

})();

/* ---------- 02 · THE MAZE RUN (mockup) ----------
   Open as many doors as you can before the clock runs out. Each door adds time, each maze is bigger.
   Start top-right, exit bottom-left, like the maze behind the site. */
(function () {
  'use strict';
  var cv = document.getElementById('run-cv'); if (!cv) return;
  var ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var elDoor = $('run-door'), elTime = $('run-time'), elBest = $('run-best'), ov = $('run-ov'), ovH = $('run-ov-h'), ovP = $('run-ov-p'), btn = $('run-go'), pop = $('run-pop');
  var C = { bg: '#22262A', wall: '#BAAD99', path: 'rgba(181,93,47,.35)', me: '#B55D2F', door: '#F2EDE3' };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var best = 0; try { best = +localStorage.getItem('maze-run-best') || 0; } catch (e) {}
  elBest.textContent = best;

  var st = null, raf = 0, last = 0;

  function gen(n) { // recursive backtracker; N=1 E=2 S=4 W=8
    var g = new Uint8Array(n * n), seen = new Uint8Array(n * n), stack = [n - 1]; seen[n - 1] = 1;
    var D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (stack.length) {
      var c = stack[stack.length - 1], x = c % n, y = (c / n) | 0, opts = [];
      for (var i = 0; i < 4; i++) { var nx = x + D[i][0], ny = y + D[i][1]; if (nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]) opts.push(i); }
      if (!opts.length) { stack.pop(); continue; }
      var d = D[opts[(Math.random() * opts.length) | 0]], nc = (y + d[1]) * n + x + d[0];
      g[c] |= d[2]; g[nc] |= d[3]; seen[nc] = 1; stack.push(nc);
    }
    return g;
  }
  function level(k) {
    var n = Math.min(6 + k * 2, 30);
    st.n = n; st.g = gen(n); st.x = n - 1; st.y = 0; st.px = st.x; st.py = st.y; st.trail = [[st.x, st.y]]; st.q = []; st.t0 = st.clock;
  }
  function start() {
    st = { door: 0, clock: 0, time: 15, flash: 0, shake: 0 };
    level(0); ov.hidden = true; cv.focus(); last = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function over() {
    st.dead = true; cancelAnimationFrame(raf); draw();
    var nb = st.door > best; if (nb) { best = st.door; try { localStorage.setItem('maze-run-best', best); } catch (e) {} elBest.textContent = best; }
    ovH.textContent = st.door === 0 ? 'הזמן נגמר.' : st.door === 1 ? 'פתחת דלת אחת.' : 'פתחת ' + st.door + ' דלתות.';
    ovP.textContent = st.door === 0 ? 'הדלת בפינה השמאלית התחתונה. עוד ניסיון?' : nb ? 'שיא חדש. עוד סיבוב?' : 'השיא שלך: ' + best + '. עוד אחת?';
    btn.textContent = 'עוד סיבוב'; ov.hidden = false; btn.focus();
  }
  function say(txt) { pop.textContent = txt; pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on'); }
  var SPEED = 16; // cells per second for the drawn square
  function open(c, bit) { return st.g[c] & bit; }
  // one cell per press or drag; holding keeps moving (HOLD). run=true would follow the corridor to the next junction (not used).
  var DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, exit bit, the bit on the other side
  function move(dx, dy, run, quiet) {
    if (!st || st.dead) return false;
    var n = st.n, bit = dx === 1 ? 2 : dx === -1 ? 8 : dy === 1 ? 4 : 1;
    if (!open(st.y * n + st.x, bit)) { if (!quiet) st.shake = 4; return false; }
    for (var guard = 0; guard < n * n; guard++) {
      st.x += dx; st.y += dy; st.trail.push([st.x, st.y]); st.q.push([st.x, st.y]);
      if (!run || (st.x === 0 && st.y === n - 1)) break;
      var back = dx === 1 ? 8 : dx === -1 ? 2 : dy === 1 ? 1 : 4, c = st.y * n + st.x, exits = [];
      for (var i = 0; i < 4; i++) if (DIRS[i][2] !== back && open(c, DIRS[i][2])) exits.push(DIRS[i]);
      if (exits.length !== 1) break;
      dx = exits[0][0]; dy = exits[0][1];
    }
    if (st.x === 0 && st.y === n - 1) { // the door
      var took = st.clock - st.t0, bonus = Math.round(n * 1.1) + (st.door >= 1 ? 5 : 0); // time grows with the maze; +5 from the third maze on
      if (took < n * 0.55) { bonus += 3; say('+' + bonus + ' · מהיר!'); } else say('+' + bonus + ' שניות');
      st.time += bonus; st.door++; st.flash = 1; elDoor.textContent = String(st.door).padStart(2, '0');
      level(st.door);
    }
    return true;
  }
  function loop(ts) {
    var dt = Math.min(.05, (ts - last) / 1000); last = ts;
    st.clock += dt; st.time -= dt;
    // the drawn square follows the cells it passed, quickly
    var stepLeft = reduce ? 1e9 : SPEED * dt;
    while (st.q.length && stepLeft > 0) {
      var t = st.q[0], ddx = t[0] - st.px, ddy = t[1] - st.py, d = Math.abs(ddx) + Math.abs(ddy);
      if (d <= stepLeft) { st.px = t[0]; st.py = t[1]; stepLeft -= d; st.q.shift(); }
      else { st.px += Math.sign(ddx) * Math.min(stepLeft, Math.abs(ddx)); st.py += Math.sign(ddy) * Math.min(stepLeft, Math.abs(ddy)); stepLeft = 0; }
    }
    st.flash = Math.max(0, st.flash - dt * 2.5); st.shake = Math.max(0, st.shake - dt * 30);
    elTime.textContent = Math.max(0, st.time).toFixed(1);
    elTime.classList.toggle('low', st.time < 5);
    if (st.time <= 0) { st.time = 0; elTime.textContent = '0.0'; over(); return; }
    draw(); raf = requestAnimationFrame(loop);
  }
  function size() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    st ? draw() : idle();
  }
  function draw() {
    var W = cv.getBoundingClientRect().width, n = st.n, pad = 14, cs = (W - pad * 2) / n;
    ctx.save(); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, W);
    if (st.shake && !reduce) ctx.translate((Math.random() - .5) * st.shake, (Math.random() - .5) * st.shake);
    ctx.translate(pad, pad);
    // trail
    ctx.strokeStyle = C.path; ctx.lineWidth = Math.max(2, cs * .32); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    st.trail.forEach(function (p, i) { var X = (p[0] + .5) * cs, Y = (p[1] + .5) * cs; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    // door
    ctx.fillStyle = C.door; var dw = cs * .5; ctx.fillRect(cs * .25, (n - 1) * cs + cs * .18, dw, cs * .64);
    ctx.fillStyle = C.bg; ctx.fillRect(cs * .25 + dw * .62, (n - 1) * cs + cs * .5, Math.max(1.5, cs * .07), Math.max(1.5, cs * .07));
    // walls
    ctx.strokeStyle = C.wall; ctx.lineWidth = Math.max(1.5, Math.min(3, cs * .09)); ctx.lineCap = 'square'; ctx.beginPath();
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var v = st.g[y * n + x], X = x * cs, Y = y * cs;
      if (!(v & 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + cs, Y); }
      if (!(v & 8)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cs); }
      if (x === n - 1 && !(v & 2)) { ctx.moveTo(X + cs, Y); ctx.lineTo(X + cs, Y + cs); }
      if (y === n - 1 && !(v & 4)) { ctx.moveTo(X, Y + cs); ctx.lineTo(X + cs, Y + cs); }
    }
    ctx.stroke();
    // me
    var m = cs * .26; ctx.fillStyle = C.me; ctx.fillRect((st.px + .5) * cs - m, (st.py + .5) * cs - m, m * 2, m * 2);
    ctx.restore();
    if (st.flash) { ctx.fillStyle = 'rgba(242,237,227,' + (st.flash * .35) + ')'; ctx.fillRect(0, 0, W, W); }
  }
  function idle() { st = { n: 8, g: gen(8), x: 7, y: 0, px: 7, py: 0, trail: [[7, 0]], q: [], dead: true }; draw(); st = null; }

  var KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  var HOLD = 85, held = null, holdT = 0; // ms between cells while a key is held
  function stopHold() { clearInterval(holdT); held = null; }
  cv.addEventListener('keydown', function (e) {
    var k = KEYS[e.key] || KEYS[e.key.toLowerCase()];
    if (!k || !st || st.dead) return;
    e.preventDefault();
    if (e.repeat) return;            // the browser's own repeat is slower and uneven; ours runs below
    stopHold(); held = e.key.toLowerCase();
    move(k[0], k[1], false);
    holdT = setInterval(function () { if (!st || st.dead) return stopHold(); move(k[0], k[1], false, true); }, HOLD);
  });
  cv.addEventListener('keyup', function (e) { if (held === e.key.toLowerCase()) stopHold(); });
  cv.addEventListener('blur', stopHold);
  // touch and mouse: drag to steer. Crossing 18px moves one cell; keeping the finger down keeps moving
  // that way, one cell every HOLD ms; dragging another way turns; lifting stops.
  var sx = 0, sy = 0, down = false, pdir = null, pT = 0;
  function steer(d) {
    if (pdir && pdir[0] === d[0] && pdir[1] === d[1]) return;
    clearInterval(pT); pdir = d;
    move(d[0], d[1], false);
    pT = setInterval(function () { if (!st || st.dead || !down) { clearInterval(pT); return; } move(d[0], d[1], false, true); }, HOLD);
  }
  function release() { down = false; pdir = null; clearInterval(pT); }
  cv.addEventListener('pointerdown', function (e) { down = true; pdir = null; sx = e.clientX; sy = e.clientY; cv.focus(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) {
    if (!down || !st || st.dead) return;
    var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    steer(Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]);
    sx = e.clientX; sy = e.clientY; // the next turn is measured from here
  });
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  btn.addEventListener('click', start);
  addEventListener('resize', size);
  size();
})();
