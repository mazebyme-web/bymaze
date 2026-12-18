/* MAZE · archive: work cards on the home board, the project page as one board (address: #project-<id>), lightbox */
(function () {
  'use strict';
  var P = (window.MAZE_PROJECTS || []).filter(function (p) { return !p.hidden; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var grid = $('#grid'), overlay = $('#case'), body = $('#case-body'), opener = null;
  var desk = matchMedia('(min-width: 1000px)');

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function he(tag, cls, txt) { var e = el(tag, cls, txt); e.lang = 'he'; e.dir = 'rtl'; return e; }
  function img(src, alt, cls) { var i = el('img', cls); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; i.decoding = 'async'; return i; }
  var isHe = function (t) { return /[\u0590-\u05FF]/.test(t || ''); };
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  // a cell's place on the 12-column board (used from 900px; smaller screens follow the order)
  function place(e, c, r) { if (c) e.style.setProperty('--c', c); if (r) e.style.setProperty('--r', r); }

  // ---- home: work cards (same card component), placed on the board by project.home
  function visual(p) {
    var v = el('span', 'vis v' + p.type);
    var pics = p.cover ? [p.cover] : (p.tile && p.tile.length ? p.tile : p.images);
    if (pics && pics.length) {
      pics.slice(0, p.type === 'C' ? 4 : 1).forEach(function (im) {
        var i = img(im.src, im.alt);
        if (im.pos) i.style.objectPosition = im.pos;
        if (im.fit === 'contain') { i.style.objectFit = 'contain'; v.classList.add('fit'); }
        v.appendChild(i);
      });
      return v;
    }
    v.setAttribute('aria-hidden', 'true');
    v.appendChild(el('b', 'giant', p.type === 'D' ? p.title.toUpperCase() : p.n));
    return v;
  }
  function meta(p) {
    var m = el('span', 'meta');
    m.appendChild(el('small', 'tech', p.n + ' · ' + p.cats.join(' · ').toUpperCase()));
    m.appendChild(el('strong', 'ttl', p.title));
    m.appendChild(el('small', 'lbl', p.label));
    return m;
  }
  function tile(p) {
    var li = el('li', 'tile t' + p.type + ' w-' + p.id); li.dataset.cats = p.cats.join(' ');
    if (p.home) place(li, p.home.c, p.home.r);
    var box = el('button'); box.type = 'button'; box.dataset.id = p.id; box.setAttribute('aria-label', 'פתיחת פרויקט ' + p.n);
    box.appendChild(visual(p)); box.appendChild(meta(p));
    li.appendChild(box);
    return li;
  }
  P.forEach(function (p) { grid.appendChild(tile(p)); });

  // closing card: an invitation to start a project
  var cta = el('li', 'tile tD cta'); cta.dataset.cats = 'branding digital print';
  var ca = el('a', 'cta-box'); ca.href = '#cform';
  ca.appendChild(el('span', 'tech', 'YOUR PROJECT'));
  ca.appendChild(el('strong', 'cta-ttl', 'Let’s make yours.'));
  ca.appendChild(he('span', 'cta-he', 'הפרויקט הבא יכול להיות שלכם ←'));
  cta.appendChild(ca); grid.appendChild(cta);
  if (window.MAZE_MOTION && window.MAZE_MOTION.cells) window.MAZE_MOTION.cells(grid);

  // ---- filters (hidden for now; the Gate index uses them)
  var count = $('#arch-count'), empty = $('#arch-empty');
  function filter(f) {
    var n = 0;
    $$('.tile', grid).forEach(function (t) {
      var show = f === 'all' || t.dataset.cats.split(' ').indexOf(f) > -1;
      t.hidden = !show;
      if (show && !t.classList.contains('cta')) n++;
    });
    $$('.filters [data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
    empty.hidden = $$('.tile:not([hidden])', grid).length > 0;
    var HE = { branding: 'מיתוג', digital: 'דיגיטל', print: 'דפוס' };
    count.textContent = (n === 1 ? 'פרויקט אחד' : n + ' פרויקטים') + (f === 'all' ? '' : ' · ' + HE[f]);
  }
  $$('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.f); }); });
  filter('all');

  // ---- project page
  // Sections with h are numbered 01, 02 ... A section without h joins the one before it:
  // its images continue that section's image count (i), its caption stays with its images.
  function groups(p) {
    var G = [];
    (p.sections || []).forEach(function (s) {
      if (Array.isArray(s)) s = { h: s[0], text: s[1] };
      var imgs = (s.images || []).map(function (im) { var o = {}; for (var k in im) o[k] = im[k]; if (s.caption) o.cap = s.caption; if (s.bg && !o.bg) o.secBg = s.bg; return o; });
      if (s.h || !G.length) G.push({ h: s.h || '', text: s.text || '', images: imgs });
      else { var g = G[G.length - 1]; g.images = g.images.concat(imgs); if (s.text) g.text += (g.text ? ' ' : '') + s.text; }
    });
    return G;
  }
  function strip(en, heTxt) {
    var s = el('div', 'strip');
    s.appendChild(el('p', 'tech', en));
    if (heTxt) s.appendChild(he('p', 'strip-he', heTxt));
    return s;
  }
  function dark(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return false;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128;
  }

  // lightbox list for the open project (board order)
  var LB = [];
  function imageCell(list, opts) {
    // list: images for one cell; opts: { n, bg, fit, screens, plain, c, r }
    var bg = opts.bg || list[0].bg || list[0].secBg || '#F4F4EF';
    var cell = el('div', 'cell cell--img' + (opts.fit === 'cover' ? ' is-cover' : '') + (opts.screens ? ' is-screens' : '') + (opts.plain ? ' is-plain' : '') + (dark(bg) ? ' cell--dark' : ''));
    cell.style.setProperty('--ib', bg);
    place(cell, opts.c, opts.r);
    var box = el('div', 'ib');
    list.forEach(function (im) { var i = img(im.src, im.alt); if (im.pos) i.style.objectPosition = im.pos; box.appendChild(i); });
    cell.appendChild(box);
    if (opts.n) cell.appendChild(el('span', 'cell-n', opts.n));
    var cap = list.filter(function (im) { return im.cap; })[0];
    if (cap) cell.appendChild(he('p', 'cell-cap', cap.cap));
    var start = LB.length;
    list.forEach(function (im) { LB.push({ src: im.src, alt: im.alt, n: opts.n }); });
    var b = el('button', 'cell-btn'); b.type = 'button';
    b.setAttribute('aria-label', 'הגדלת תמונה: ' + (list[0].alt || ''));
    b.addEventListener('click', function () { lbOpen(start, b); });
    cell.appendChild(b);
    if (opts.screens) fitScreens(cell);
    return cell;
  }
  // screenshots side by side: as tall as the cell allows, smaller when they must share the width, never cropped
  function fitScreens(cell) {
    var box = $('.ib', cell), ims = $$('img', box);
    function size() {
      if (!desk.matches) { ims.forEach(function (i) { i.style.width = ''; i.style.height = ''; }); return; }
      var W = box.clientWidth, H = box.clientHeight, gap = 16, sum = 0, ok = true;
      ims.forEach(function (i) { if (!i.naturalWidth) ok = false; else sum += i.naturalWidth / i.naturalHeight; });
      if (!ok || !W || !H) return;
      var h = Math.min(H, (W - gap * (ims.length - 1)) / sum);
      ims.forEach(function (i) { i.style.height = Math.floor(h) + 'px'; i.style.width = Math.floor(h * i.naturalWidth / i.naturalHeight) + 'px'; });
    }
    ims.forEach(function (i) { i.loading = 'eager'; i.addEventListener('load', size); });
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(box);
    desk.addEventListener('change', size);
    requestAnimationFrame(size);
  }
  function textCell(n, title, text, c, r) {
    var cell = el('div', 'cell cell--text'); place(cell, c, r);
    cell.appendChild(el('h3', 'tech', n + ' · ' + title));
    var b = el('div', 'cell-b');
    if (text) b.appendChild(he('p', 'body-he', text));
    cell.appendChild(b);
    return cell;
  }
  function dlCell(p, c, r, label) {
    var cell = el('div', 'cell cell--dl'); place(cell, c, r);
    if (label) cell.appendChild(el('h3', 'tech', 'DELIVERABLES'));
    var b = el('div', 'cell-b'), d = el('ul', 'dl');
    (p.deliverables || []).forEach(function (x) { d.appendChild(el('li', null, x)); });
    b.appendChild(d); cell.appendChild(b);
    return cell;
  }

  function render(p) {
    LB = [];
    body.textContent = '';
    $('#case-label').textContent = p.n + ' / ' + p.label.toUpperCase();
    var G = groups(p);

    // top: title + lead + link | hero ; facts
    var top = el('div', 'board board--top');
    var tc = el('div', 'cell cp-title');
    var h2 = el('h2', null, p.title); h2.id = 'h-case'; tc.appendChild(h2);
    var tb = el('div', 'cell-b');
    var lead = p.lead || p.desc;
    if (lead) tb.appendChild(he('p', 'lead-he', lead));
    if (p.link && p.link.href) {
      var lk = (isHe(p.link.label) ? he : el)('a', 'cs-link', (p.link.label || p.link.href) + ' ↗');
      lk.href = p.link.href; lk.target = '_blank'; lk.rel = 'noopener';
      tb.appendChild(lk);
    }
    tc.appendChild(tb); top.appendChild(tc);
    var hero = p.hero || p.cover;
    if (hero) {
      var hc = imageCell([hero], { fit: hero.fit === 'contain' ? null : 'cover', bg: hero.fit === 'contain' ? '#1C1F21' : (hero.bg || '#313536') });
      hc.classList.add('cp-hero'); top.appendChild(hc);
    }
    var F = (p.facts || []).slice(0, 4), span = F.length ? 12 / F.length : 0;
    F.forEach(function (f, i) {
      var fc = el('div', 'cell fact'); place(fc, (1 + i * span) + '/' + (1 + (i + 1) * span));
      fc.appendChild(el('p', 'tech', f.k));
      var fb = el('div', 'cell-b'); fb.appendChild((isHe(f.v) ? he : el)('p', 'v', f.v)); fc.appendChild(fb);
      top.appendChild(fc);
    });
    body.appendChild(top);

    // the work: the project's board (text and image cells)
    body.appendChild(strip('THE WORK', 'הסיפור והעבודה, לפי הסדר.'));
    var work = el('div', 'board board--case');
    var B = p.board || G.map(function (g, k) { return { t: 'text', s: k + 1 }; });
    var hasDl = false;
    B.forEach(function (it) {
      var g = G[(it.s || 1) - 1], n = two(it.s || 1);
      if (it.t === 'text' && g) work.appendChild(textCell(n, g.h, g.text, it.c, it.r));
      else if (it.t === 'img' && g) {
        var idx = Array.isArray(it.i) ? it.i : [it.i || 0];
        var list = idx.map(function (k) { return g.images[k]; }).filter(Boolean);
        if (list.length) work.appendChild(imageCell(list, { n: n, bg: it.bg, fit: it.fit, screens: it.screens, plain: it.plain, c: it.c, r: it.r }));
      } else if (it.t === 'deliverables') { hasDl = true; work.appendChild(dlCell(p, it.c, it.r, true)); }
    });
    body.appendChild(work);

    // end: deliverables, the question, next project
    body.appendChild(strip(hasDl ? 'NEXT' : 'DELIVERABLES'));
    var end = el('div', 'board board--end');
    if (!hasDl && p.deliverables && p.deliverables.length) end.appendChild(dlCell(p, '1/9', '1/4'));
    var ask = el('div', 'cell cell--ask'); place(ask, hasDl ? '1/13' : '9/13', '1/4');
    var askB = el('div', 'cell-b');
    var q = { branding: 'רוצים מיתוג כזה לעסק שלכם?', digital: 'רוצים משהו כזה לעסק שלכם?', print: 'רוצים משהו כזה לעסק שלכם?' }[(p.cats || [])[0]];
    if (q) askB.appendChild(he('p', 'he-h', q));
    var row = el('div', 'row'), go = he('a', 'btn solid', 'בואו נדבר'); go.href = '#cform';
    go.addEventListener('click', function () { if (p.services && p.services.length && window.MAZE_SERVICE) window.MAZE_SERVICE(p.services[0]); });
    row.appendChild(go); askB.appendChild(row); ask.appendChild(askB); end.appendChild(ask);
    var N = P, i = N.indexOf(p), nx = N.length > 1 ? N[(i + 1) % N.length] : null;
    if (nx) {
      var a = el('a', 'cell cs-next'); a.href = '#project-' + encodeURIComponent(nx.id); place(a, '1/13', '4/6');
      var c = nx.cover || (nx.tile || [])[0] || (nx.images || [])[0];
      if (c) { var ci = img(c.src, ''); ci.className = 'cs-next-img'; a.appendChild(ci); }
      var t = el('span', 'cs-next-t');
      t.appendChild(he('span', 'cs-next-l', 'הפרויקט הבא ←'));
      t.appendChild(el('strong', 'cs-next-n', nx.n + ' · ' + nx.title));
      a.appendChild(t); end.appendChild(a);
    }
    body.appendChild(end);
    if (window.MAZE_MOTION && window.MAZE_MOTION.cells) window.MAZE_MOTION.cells(body);
  }

  // ---- lightbox: every image cell opens here; arrows go through the project's images in board order
  var lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbAt = 0, lbFrom = null;
  function lbShow(k) {
    lbAt = (k + LB.length) % LB.length;
    var e = LB[lbAt];
    lbImg.src = e.src; lbImg.alt = e.alt || '';
    lbCap.textContent = '';
    if (e.n) { var b = el('b', null, e.n); b.dir = 'ltr'; lbCap.appendChild(b); }
    lbCap.appendChild(document.createTextNode(e.alt || ''));
    $('#lb-prev').hidden = $('#lb-next').hidden = LB.length < 2;
  }
  function lbOpen(k, from) { lbFrom = from || null; lbShow(k); lb.hidden = false; $('#lb-close').focus(); }
  function lbClose() { lb.hidden = true; lbImg.removeAttribute('src'); if (lbFrom) lbFrom.focus({ preventScroll: true }); }
  $('#lb-close').addEventListener('click', lbClose);
  $('#lb-prev').addEventListener('click', function () { lbShow(lbAt - 1); });
  $('#lb-next').addEventListener('click', function () { lbShow(lbAt + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  // Esc closes the lightbox first (the project page stays open)
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); lbClose(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbAt + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbAt - 1); }
    else if (e.key === 'Tab') {
      var f = $$('button:not([hidden])', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
  // touch: swipe sideways to move between images
  var sx = null;
  lb.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
  lb.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) lbShow(lbAt + (dx < 0 ? 1 : -1));
  });

  // ---- open / close the project page
  var kbd = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { kbd = true; $('.close', overlay).classList.remove('no-ring'); } }, true);
  document.addEventListener('pointerdown', function () { kbd = false; }, true);
  var M = function () { return window.MAZE_MOTION || { caseOpen: function (o) { o.hidden = false; }, caseClose: function (o, r, d) { o.hidden = true; if (d) d(); } }; };
  var closing = false;
  function open(p) {
    if (!lb.hidden) { lb.hidden = true; lbImg.removeAttribute('src'); }
    render(p);
    opener = $('button[data-id="' + p.id + '"]', grid);
    closing = false;
    if (overlay.hidden) M().caseOpen(overlay, opener ? opener.getBoundingClientRect() : null);
    document.body.style.overflow = 'hidden'; overlay.scrollTop = 0;
    document.title = p.title + ' | MAZE';
    // focus on the back link (accessibility); the ring shows only for keyboard users
    var cl = $('.close', overlay); cl.classList.toggle('no-ring', !kbd); cl.focus({ preventScroll: true });
  }
  function close(restore, then) {
    if (overlay.hidden || closing) { if (then) then(); return; }
    closing = true;
    if (!lb.hidden) { lb.hidden = true; lbImg.removeAttribute('src'); }
    M().caseClose(overlay, opener ? opener.getBoundingClientRect() : null, function () {
      closing = false;
      document.body.style.overflow = '';
      if (restore && opener) opener.focus({ preventScroll: true });
      if (then) then();
    });
  }

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    location.hash = '#project-' + encodeURIComponent(b.dataset.id);
  });
  document.addEventListener('keydown', function (e) {
    if (overlay.hidden || closing || !lb.hidden) return;
    if (e.key === 'Escape') { leave(); }
    if (e.key === 'Tab') {
      var f = $$('a,button', overlay), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // close the project page and return to the work without jumping
  function leave() {
    history.pushState(null, '', '#archive');
    close(true);
  }
  $('.close', overlay).addEventListener('click', function (e) { e.preventDefault(); leave(); });

  // open / close from the address (#project-<id>), also on back / forward
  function sync() {
    var m = location.hash.match(/^#project-(.+)$/);
    if (m) {
      var id = decodeURIComponent(m[1]);
      var p = P.filter(function (x) { return x.id === id; })[0];
      if (p) { open(p); return; }
      history.replaceState(null, '', '#archive');
    }
    if (!overlay.hidden) {
      var target = location.hash && document.getElementById(location.hash.slice(1));
      close(false, function () { if (target) target.scrollIntoView(); });
    }
    document.title = 'MAZE - Graphic Design & Branding Studio | סטודיו לעיצוב ומיתוג';
  }
  addEventListener('hashchange', sync);
  addEventListener('popstate', sync);
  sync();
})();
