/* MAZE · THE ARCHIVE as a work table (approved prototype, Jan 2027)
   The prints fall onto a pile, the scroll spreads them into the archive, then the
   visitor can drag and throw them. A click opens the project (#project-<id>).
   Runs only when the archive holds 3 full projects and 2 singles (the layout is drawn
   for that). Otherwise the rows + SINGLES list from archive.js stay as they are. */
(function () {
  'use strict';
  var P = (window.MAZE_PROJECTS || []).filter(function (p) { return !p.hidden && !p.soon; });
  var FULL = P.filter(function (p) { return !p.single; }), SING = P.filter(function (p) { return p.single; });
  var arch = document.getElementById('archive');
  if (!arch || FULL.length !== 3 || SING.length !== 2) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function he(tag, cls, txt) { var e = el(tag, cls, txt); e.lang = 'he'; e.dir = 'rtl'; return e; }

  // layout in a 1312 x 560 design box: x, y, w, h, final tilt, depth (drift with the mouse)
  var SLOTS = {
    f0: [0, 6, 396, 548, -1.4, 1.0], f1: [432, 0, 506, 272, 1.3, .6], f2: [486, 300, 414, 250, -1.2, .8],
    s0: [976, 34, 336, 226, 2.1, .45], s1: [982, 300, 158, 236, -2.6, 1.2], cta: [1156, 326, 156, 206, 1.9, .7]
  };
  // phones: percent of the stage width (no pinning, no dragging)
  var PHONE = { f0: [0, 0, 100, 78], f1: [0, 82, 100, 50], f2: [0, 136, 100, 50], s0: [0, 190, 58, 44], s1: [62, 190, 38, 44], cta: [0, 238, 100, 26] };
  // the pile: centre and rotation of each print before the scroll spreads them
  var PILE = { f0: [470, 250, -7], f1: [560, 300, 9], f2: [420, 330, -14], s0: [610, 230, 16], s1: [520, 360, -3], cta: [650, 380, 21] };
  var Z = { f0: 6, f1: 5, f2: 4, s0: 3, s1: 2, cta: 1 };
  var POS = { 'law-firm': '47% 30%', rafi: '50% 45%' }; // crops that suit the print's shape

  // ---- build
  var track = el('div', 'tbl-track'), pin = el('div', 'tbl-pin'), stage = el('div', 'tbl-stage');
  var head = $('.arch-head', arch);
  var bar = el('div', 'tbl-bar');
  var tidy = he('button', 'tbl-tidy', '↺ לסדר את השולחן'); tidy.type = 'button';
  var count = el('p', 'tech tbl-count');
  var baseCount = '<b>0' + P.length + '</b> WORKS · 0' + FULL.length + ' FULL · 0' + SING.length + ' SINGLES';
  count.innerHTML = baseCount;
  var g1 = el('div', 'tbl-group'); g1.appendChild(el('p', 'tech', 'FULL PROJECTS'));
  var g2 = el('div', 'tbl-group'); g2.appendChild(el('p', 'tech', 'SINGLES')); g2.appendChild(he('p', 'tbl-gsub', 'תוצר אחד וממוקד.'));
  stage.appendChild(g1); stage.appendChild(g2);

  function card(p, slot) {
    var big = !p.single;
    var c = el('button', 'tbl-card ' + (big ? 'big' : 'small')); c.type = 'button';
    c.dataset.slot = slot; c.dataset.id = p.id;
    c.setAttribute('aria-label', (big ? 'פתיחת פרויקט ' : 'פתיחת עבודה ') + p.n + ': ' + p.title);
    var f = el('span', 'tbl-face'), pic = el('span', 'tbl-pic'), im = el('img');
    var v = p.cover;
    if (!big && p.lightbox && p.lightbox.length) { // the view closest to the print's shape
      var d = SLOTS[slot], want = d[2] / (d[3] - 40), best = null;
      p.lightbox.concat(p.cover ? [p.cover] : []).forEach(function (x) {
        var r = x.w && x.h ? x.w / x.h : (x === p.cover ? 1 : 1.6);
        if (!best || Math.abs(Math.log(r / want)) < Math.abs(Math.log(best.r / want))) best = { v: x, r: r };
      });
      v = best.v;
    }
    im.src = v.src; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    if (v.fit === 'contain' || (v.w && v.w <= 640 && v.w / v.h > 1.3)) im.className = 'fit';
    if (POS[p.id]) im.style.objectPosition = POS[p.id]; else if (v.pos) im.style.objectPosition = v.pos;
    pic.appendChild(im);
    if (big) f.appendChild(el('span', 'tbl-n', p.n));
    f.appendChild(pic);
    var strip = el('span', 'tbl-strip');
    var t = p.title; if (!big) { var k = t.lastIndexOf(' · '); if (k > -1) t = t.slice(k + 3); }
    strip.appendChild(el('b', null, t)); if (!big) strip.appendChild(el('i', null, p.n));
    f.appendChild(strip);
    f.appendChild(el('span', 'tbl-sub', (big ? p.label : p.label).toUpperCase()));
    c.appendChild(f);
    return c;
  }
  var cards = [];
  FULL.forEach(function (p, i) { cards.push(card(p, 'f' + i)); });
  SING.forEach(function (p, i) { cards.push(card(p, 's' + i)); });
  var cta = el('a', 'tbl-card cta'); cta.href = '#cform'; cta.dataset.slot = 'cta'; cta.dataset.id = 'cta';
  var cf = el('span', 'tbl-face');
  cf.appendChild(el('span', 'tech', 'YOUR PROJECT')); cf.appendChild(el('strong', null, 'Let’s make yours.')); cf.appendChild(he('span', 'tbl-ask', 'בואו נדבר ←'));
  cta.appendChild(cf); cards.push(cta);
  cards.forEach(function (c) { stage.appendChild(c); });

  bar.appendChild(head); // the archive title travels with the pinned table
  var side = el('div', 'tbl-side'); side.appendChild(count); side.appendChild(tidy); bar.appendChild(side);
  pin.appendChild(bar); pin.appendChild(stage); track.appendChild(pin);
  var grid = $('#grid'), sgl = $('#sgl');
  arch.insertBefore(track, grid);
  grid.hidden = true; grid.style.display = 'none'; if (sgl) { sgl.hidden = true; sgl.style.display = 'none'; }
  arch.classList.add('is-table');

  // ---- place
  var free = {}, progress = 0, mx = 0, my = 0, raf = 0, top = 10;
  var narrow = function () { return stage.clientWidth < 760; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function box() { var W = stage.clientWidth, H = stage.clientHeight, s = Math.min(W / 1312, H / 560); return { W: W, H: H, s: s, ox: (W - 1312 * s) / 2 }; }
  function target(slot, b) {
    if (narrow()) { var q = PHONE[slot], u = b.W / 100; return { x: q[0] * u, y: q[1] * u, w: q[2] * u, h: q[3] * u, r: 0, z: 0 }; }
    var d = SLOTS[slot]; return { x: b.ox + d[0] * b.s, y: d[1] * b.s, w: d[2] * b.s, h: d[3] * b.s, r: d[4], z: d[5] };
  }
  function pile(slot, b, t) {
    var q = PILE[slot];
    if (narrow()) return { x: b.W / 2 - t.w / 2 + (q[0] - 540) * .2, y: b.W * .25 + (q[1] - 300) * .3, r: q[2] };
    return { x: b.ox + q[0] * b.s - t.w / 2, y: q[1] * b.s - t.h / 2, r: q[2] };
  }
  function render() {
    var b = box();
    stage.style.height = narrow() ? (b.W * 2.6) + 'px' : '';
    if (narrow()) b = box();
    cards.forEach(function (c, i) {
      var slot = c.dataset.slot, t = target(slot, b), p = pile(slot, b, t);
      var fall = reduce ? 0 : 1 - ease(Math.max(0, Math.min(1, progress * 3.2 - i * .18)));
      var k = Math.max(0, Math.min(1, ((progress - .3) / .7 - i * .05) / (1 - 5 * .05)));
      var e = reduce ? 1 : ease(k);
      var x = p.x + (t.x - p.x) * e, y = p.y + (t.y - p.y) * e, r = p.r * (1 - e) + t.r * e, extra = '';
      if (!free[slot] && fall > 0) { y -= fall * b.H * .9; r += fall * 30 * (i % 2 ? 1 : -1); extra = ' scale(' + (1 + fall * .25) + ')'; c.style.opacity = String(1 - fall * .9); } else c.style.opacity = '1';
      if (!free[slot] && e >= 1 && !narrow() && !reduce) { x += mx * t.z * 18; y += my * t.z * 12; }
      if (free[slot]) { x = free[slot].x; y = free[slot].y; r = free[slot].r; }
      c.style.width = t.w + 'px'; c.style.height = t.h + 'px';
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)' + extra;
      if (!c.classList.contains('drag')) c.style.zIndex = free[slot] ? free[slot].z : Z[slot];
    });
    var on = progress > .92 && !Object.keys(free).length && !narrow();
    g1.style.display = g2.style.display = narrow() ? 'none' : '';
    g1.style.transform = 'translate(' + b.ox + 'px,' + (-34 * b.s) + 'px)';
    g2.style.transform = 'translate(' + (b.ox + 976 * b.s) + 'px,' + (-34 * b.s) + 'px)';
    g1.classList.toggle('on', on); g2.classList.toggle('on', on);
    tidy.classList.toggle('on', Object.keys(free).length > 0);
  }
  function onScroll() {
    if (narrow()) { var rs = stage.getBoundingClientRect(); progress = Math.max(0, Math.min(1, (innerHeight * .85 - rs.top) / (innerHeight * .7))); render(); return; }
    var r = track.getBoundingClientRect(), total = track.offsetHeight - innerHeight;
    progress = Math.max(0, Math.min(1, -r.top / (total * .9)));
    render();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; render(); });
  }, { passive: true });

  // ---- hover: tilt + glare on the print, the others dim, a cursor label, the counter names the work
  var cur = el('div', 'tbl-cursor'); cur.setAttribute('aria-hidden', 'true'); document.body.appendChild(cur);
  addEventListener('pointermove', function (e) { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, { passive: true });
  cards.forEach(function (c) {
    var f = $('.tbl-face', c);
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || reduce || c.classList.contains('drag')) return;
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      f.style.setProperty('--ry', ((px - .5) * 16) + 'deg'); f.style.setProperty('--rx', ((.5 - py) * 12) + 'deg');
      f.style.setProperty('--gx', (px * 100) + '%'); f.style.setProperty('--gy', (py * 100) + '%');
    });
    c.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      stage.classList.add('focus'); cur.classList.add('on');
      cur.textContent = c.dataset.slot === 'cta' ? 'LET’S TALK' : 'DRAG · CLICK';
      var p = P.filter(function (x) { return x.id === c.dataset.id; })[0];
      count.innerHTML = p ? '<b>' + p.n + ' / 0' + P.length + '</b> · ' + p.title.split(' · ')[0].toUpperCase() : baseCount;
    });
    c.addEventListener('pointerleave', function () {
      f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg');
      stage.classList.remove('focus'); cur.classList.remove('on'); count.innerHTML = baseCount;
    });
  });

  // ---- drag and throw (desktop); a click without a drag opens the work
  cards.forEach(function (c) {
    var sx, sy, ox, oy, moved, lastX, lastY, lastT, vx, vy, rot;
    c.addEventListener('pointerdown', function (e) {
      if (narrow() || e.button !== 0) return;
      var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\) rotate\(([-\d.]+)deg\)/.exec(c.style.transform); if (!m) return;
      ox = +m[1]; oy = +m[2]; rot = +m[3]; sx = e.clientX; sy = e.clientY; moved = false; lastX = sx; lastY = sy; lastT = performance.now(); vx = vy = 0;
      c.setPointerCapture(e.pointerId);
      c.onpointermove = function (ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        moved = true; c.classList.add('drag');
        var now = performance.now(), dt = Math.max(1, now - lastT);
        vx = (ev.clientX - lastX) / dt; vy = (ev.clientY - lastY) / dt; lastX = ev.clientX; lastY = ev.clientY; lastT = now;
        free[c.dataset.slot] = { x: ox + dx, y: oy + dy, r: rot + Math.max(-14, Math.min(14, vx * 6)), z: ++top };
        render();
      };
      c.onpointerup = function () {
        c.onpointermove = c.onpointerup = null;
        if (!moved) return;
        c.classList.remove('drag'); c.dataset.dragged = '1';
        var f = free[c.dataset.slot], b = box();
        var tx = Math.max(-40, Math.min(b.W - parseFloat(c.style.width) + 40, f.x + vx * 160));
        var ty = Math.max(-40, Math.min(b.H - parseFloat(c.style.height) + 40, f.y + vy * 160));
        c.style.transition = 'transform .6s cubic-bezier(.15,.8,.2,1)';
        free[c.dataset.slot] = { x: tx, y: ty, r: f.r * .6 + (Math.random() * 8 - 4), z: f.z };
        render(); setTimeout(function () { c.style.transition = ''; }, 620);
      };
    });
    c.addEventListener('click', function (e) {
      if (c.dataset.dragged) { e.preventDefault(); delete c.dataset.dragged; return; }
      if (c.dataset.slot !== 'cta') location.hash = '#project-' + encodeURIComponent(c.dataset.id);
    });
  });
  tidy.addEventListener('click', function () {
    cards.forEach(function (c) { c.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1)'; setTimeout(function () { c.style.transition = ''; }, 820); });
    free = {}; render();
  });

  onScroll();
})();
