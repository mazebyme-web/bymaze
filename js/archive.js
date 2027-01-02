/* MAZE · archive: tiles, filters, case file (address: #project-<id>) */
(function () {
  'use strict';
  var P = (window.MAZE_PROJECTS || []).filter(function (p) { return !p.hidden; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var grid = $('#grid'), overlay = $('#case'), body = $('#case-body'), opener = null;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function he(tag, cls, txt) { var e = el(tag, cls, txt); e.lang = 'he'; e.dir = 'rtl'; return e; }

  // ---- tile visual: cover image, or tile frames (type C), or the first image; otherwise a typographic tile
  function img(src, alt, cls) { var i = el('img', cls); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; i.decoding = 'async'; return i; }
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
    if (p.type === 'D') v.appendChild(el('b', 'giant', p.title.toUpperCase()));
    else v.appendChild(el('b', 'giant', p.n));
    return v;
  }

  function meta(p) {
    var m = el('span', 'meta');
    m.appendChild(el('small', 'tech', p.n + ' / ' + p.cats.join(' · ').toUpperCase()));
    m.appendChild(el('strong', 'ttl', p.title));
    m.appendChild(el('small', 'lbl', p.label));
    if (p.desc) m.appendChild(he('span', 'more', p.desc));
    return m;
  }

  function tile(p) {
    var size = p.size || ({ A: 'M', C: 'M' })[p.type] || 'S';
    var li = el('li', 'tile t' + p.type + ' s' + size + (p.soon ? ' soon' : '')); li.dataset.cats = p.cats.join(' ');
    var box;
    if (p.soon) { box = el('div', 'soon-box'); }
    else { box = el('button'); box.type = 'button'; box.dataset.id = p.id; box.setAttribute('aria-label', 'פתיחת פרויקט ' + p.n); }
    box.appendChild(visual(p));
    box.appendChild(meta(p));
    li.appendChild(box);
    return li;
  }
  // main projects: editorial rows (image + text, alternating sides); fallback to tiles without #singles
  function row(p, i) {
    var li = el('li', 'tile row' + (i % 2 ? ' flip' : '')); li.dataset.cats = p.cats.join(' ');
    var b = el('button'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', 'פתיחת פרויקט ' + p.n + ': ' + p.title);
    var v = el('span', 'r-vis');
    var c = p.cover || (p.tile || [])[0] || (p.images || [])[0];
    if (c) { var im = img(c.src, c.alt); if (c.pos) im.style.objectPosition = c.pos; v.appendChild(im); }
    var t = el('span', 'r-txt');
    t.appendChild(el('span', 'r-n', p.n));
    t.appendChild(el('small', 'tech', p.cats.join(' · ').toUpperCase()));
    t.appendChild(el('strong', 'r-ttl', p.title));
    if (p.desc) t.appendChild(he('span', 'r-desc', p.desc));
    t.appendChild(he('span', 'r-go', 'לפרויקט ←'));
    b.appendChild(v); b.appendChild(t); li.appendChild(b);
    return li;
  }
  // SINGLES list row: number, short title, label, small thumb (phones); hovering it fills the stage
  function shortTitle(t) { var k = t.lastIndexOf(' · '); return k > -1 ? t.slice(k + 3) : t; }
  function preview(p) { return p.preview || (p.lightbox || [])[0] || p.cover; }
  function single(p) {
    var li = el('li', 'tile sgl-row'); li.dataset.cats = p.cats.join(' ');
    var b = el('button'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', 'פתיחת עבודה ' + p.n + ': ' + p.title);
    b.appendChild(el('span', 'sgl-n', p.n));
    var t = el('span', 'sgl-t'); t.appendChild(el('strong', 'sgl-ttl', shortTitle(p.title))); t.appendChild(el('small', 'tech', p.label.toUpperCase()));
    b.appendChild(t);
    if (p.cover) { var th = img(p.cover.src, ''); th.className = 'sgl-thumb'; b.appendChild(th); }
    b.appendChild(el('span', 'sgl-go', '→'));
    li.appendChild(b); return li;
  }
  // small one-deliverable jobs (single: true) go in the SINGLES list
  var singles = $('#singles') || grid;
  if (singles !== grid) grid.classList.add('rows');
  var ri = 0;
  P.forEach(function (p) {
    if (p.single) singles.appendChild(singles.classList.contains('sgl-list') ? single(p) : tile(p));
    else grid.appendChild(singles !== grid && !p.soon ? row(p, ri++) : tile(p));
  });

  // closing tile: an invitation to start a project (ends the SINGLES list, leads to the form)
  if (singles.classList.contains('sgl-list')) {
    var cr = el('li', 'sgl-row sgl-cta'), cl = el('a'); cl.href = '#cform';
    cl.appendChild(el('span', 'sgl-n', '+')); cl.appendChild(el('strong', 'sgl-ttl', 'Your job?')); cl.appendChild(he('span', 'sgl-ask', 'בואו נדבר ←'));
    cr.appendChild(cl); singles.appendChild(cr);
    // the stage: shows the single under the pointer or keyboard focus; a click opens it
    var stage = $('#sgl-stage'), sImg = $('img', stage), cur = null;
    var S1 = P.filter(function (x) { return x.single && !x.soon; });
    function show(p) {
      if (!p || p === cur) return; cur = p;
      var v = preview(p); if (!v) return;
      sImg.src = v.src; stage.classList.toggle('tall', !!(v.w && v.h && v.w < v.h));
      $$('#singles .sgl-row').forEach(function (r) { var bb = $('button', r); r.classList.toggle('on', !!bb && bb.dataset.id === p.id); });
    }
    $$('#singles button[data-id]').forEach(function (bb) {
      var p = S1.filter(function (x) { return x.id === bb.dataset.id; })[0];
      bb.addEventListener('mouseenter', function () { show(p); });
      bb.addEventListener('focus', function () { show(p); });
    });
    stage.addEventListener('click', function () { if (cur) location.hash = '#project-' + encodeURIComponent(cur.id); });
    show(S1[0]);
  } else {
  var cta = el('li', 'tile tD cta'); cta.dataset.cats = 'branding digital print';
  var ca = el('a', 'cta-box'); ca.href = '#cform';
  ca.appendChild(el('span', 'tech', 'YOUR PROJECT'));
  ca.appendChild(el('strong', 'cta-ttl', 'Let’s make yours.'));
  ca.appendChild(he('span', 'cta-he', 'הפרויקט הבא יכול להיות שלכם ←'));
  cta.appendChild(ca); singles.appendChild(cta);
  }
  // SINGLES row on desktop: the heading cell, the singles and the invitation share one row of 12 columns
  // heading 3 columns, invitation 3, the singles share the 6 between them (one single: 6, more: 3 each)
  var nS = $$('#singles > .tile:not(.cta)').length;
  if (singles !== grid) singles.style.setProperty('--sg-tile', nS <= 1 ? 6 : 3);

  // ---- filters
  var count = $('#arch-count'), empty = $('#arch-empty');
  function filter(f) {
    var n = 0;
    $$('#grid .tile, #singles .tile').forEach(function (t) {
      var show = f === 'all' || t.dataset.cats.split(' ').indexOf(f) > -1;
      t.hidden = !show;
      if (show) { if (!t.classList.contains('soon') && !t.classList.contains('cta')) n++; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); }
    });
    $$('.filters [data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
    empty.hidden = $$('#grid .tile:not([hidden]), #singles .tile:not([hidden])').length > 0;
    var HE = { branding: 'מיתוג', digital: 'דיגיטל', print: 'דפוס' };
    count.textContent = (n === 1 ? 'פרויקט אחד' : n + ' פרויקטים') + (f === 'all' ? '' : ' · ' + HE[f]);
  }
  $$('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.f); }); });
  filter('all');

  // ---- case file
  // A section is either the old pair ['Title', 'text'] or
  // { h, text, layout: 'full' | 'row' | 'panel' | 'screens', bg, caption, images: [{ src, alt, bg, narrow, width }] }
  var isHe = function (t) { return /[\u0590-\u05FF]/.test(t || ''); };
  function sectionImages(s) {
    var list = s.images || [], layout = s.layout || 'full';
    if (!list.length) return null;
    if (layout === 'row' && list.length === 1) layout = 'screens';
    if (layout === 'screens') {
      // phone screenshots on a surface
      var sc = el('div', 'cs-screens'); sc.style.background = s.bg || '#F4F4EF';
      list.forEach(function (im) { var f = el('figure', 'cs-scr'); f.appendChild(img(im.src, im.alt)); sc.appendChild(f); });
      return sc;
    }
    if (layout === 'row') {
      var row = el('div', 'cs-row');
      list.forEach(function (im) {
        var f = el('figure', 'cs-fig'), i = img(im.src, im.alt);
        // equal heights: each picture takes width in proportion to its shape
        i.addEventListener('load', function () { if (i.naturalHeight) f.style.setProperty('--ar', (i.naturalWidth / i.naturalHeight).toFixed(3)); });
        f.appendChild(i); row.appendChild(f);
      });
      return row;
    }
    if (layout === 'panel') {
      // one surface; every image on it is centred. width: 's' small, 'l' full width of the surface
      var pn = el('div', 'cs-panel'); pn.style.background = s.bg || list[0].bg || 'var(--navy)';
      list.forEach(function (im) {
        if (im.wordmark) {
          // temporary text logo until the logo file arrives
          var wm = el('span', 'cs-wordmark', im.wordmark); wm.setAttribute('role', 'img'); wm.setAttribute('aria-label', im.alt || im.wordmark);
          if (im.color) wm.style.color = im.color;
          pn.appendChild(wm);
        } else pn.appendChild(img(im.src, im.alt, im.width ? 'w-' + im.width : null));
      });
      return pn;
    }
    var wrap = el('div', 'cs-stack');
    list.forEach(function (im) {
      var f = el('figure', 'cs-fig' + (im.narrow ? ' narrow' : ''));
      f.appendChild(img(im.src, im.alt)); wrap.appendChild(f);
    });
    return wrap;
  }
  // SINGLES: a lightbox with the work itself, one caption line, format switch, arrows between singles
  function lightbox(p) {
    var S = P.filter(function (x) { return x.single && !x.soon; }), i = S.indexOf(p);
    var views = p.lightbox && p.lightbox.length ? p.lightbox : [p.cover || p.hero || (p.images || [])[0]].filter(Boolean);
    var top = el('p', 'tech lb-count', 'SINGLES · ' + (i + 1) + ' / ' + S.length);
    var stage = el('div', 'lb-stage');
    function arrow(cls, lbl, to, d) {
      var a = el('a', 'lb-arrow ' + cls); a.setAttribute('aria-label', lbl);
      a.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>';
      if (to) a.href = '#project-' + encodeURIComponent(to.id); else { a.setAttribute('aria-disabled', 'true'); a.classList.add('off'); }
      return a;
    }
    var prev = arrow('lb-prev', 'העבודה הקודמת', S.length > 1 ? S[(i - 1 + S.length) % S.length] : null, 'M15 4 L7 12 L15 20');
    var next = arrow('lb-next', 'העבודה הבאה', S.length > 1 ? S[(i + 1) % S.length] : null, 'M9 4 L17 12 L9 20');
    var fig = el('figure', 'lb-fig'), im = img(views[0].src, views[0].alt); im.loading = 'eager'; fig.appendChild(im);
    stage.appendChild(prev); stage.appendChild(fig); stage.appendChild(next);
    var foot = el('div', 'lb-foot');
    var cap = el('div', 'lb-cap');
    cap.appendChild(el('strong', 'lb-ttl', p.title));
    if (p.caption || p.desc) cap.appendChild(he('p', 'lb-txt', p.caption || p.desc));
    foot.appendChild(cap);
    // each view keeps its proportions and fits the screen: wide banners by width, tall photos by height
    function fit(v) {
      var r = v.w && v.h ? v.w / v.h : 1.6;
      fig.style.setProperty('--ar', v.w && v.h ? v.w + '/' + v.h : 'auto');
      fig.style.setProperty('--r', r.toFixed(3));
      fig.style.setProperty('--maxw', (v.w ? Math.min(v.w, 1100) : 1100) + 'px'); // never wider than the file itself, so it stays sharp
    }
    fit(views[0]);
    if (views.length > 1) {
      var sw = el('div', 'lb-sw'); sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'תצוגה');
      views.forEach(function (v, k) {
        var b = el('button', 'lb-fmt', v.label); b.type = 'button'; b.setAttribute('aria-pressed', k === 0 ? 'true' : 'false');
        b.addEventListener('click', function () {
          im.src = v.src; im.alt = v.alt || ''; fit(v);
          $$('.lb-fmt', sw).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
        sw.appendChild(b);
      });
      foot.appendChild(sw);
    }
    body.appendChild(top); body.appendChild(stage); body.appendChild(foot);
  }

  // full projects open like the SINGLES window: their own case page, scrolling inside the window
  function framePage(p) {
    $('#h-case').textContent = p.title;
    var top = el('div', 'pg-top');
    top.appendChild(el('span', 'tech pg-n', p.n + ' / ' + (p.label || '').toUpperCase()));
    var full = he('a', 'tech pg-full', 'לעמוד המלא ↗'); full.href = p.page; top.appendChild(full);
    var f = document.createElement('iframe');
    f.className = 'pg-frame'; f.title = p.title; f.src = p.page + (p.page.indexOf('?') < 0 ? '?' : '&') + 'embed=1';
    f.addEventListener('load', function () { try { f.contentWindow.focus(); } catch (e) {} });
    body.appendChild(top); body.appendChild(f);
  }
  function render(p) {
    body.textContent = '';
    overlay.classList.toggle('lb', !!(p.single || p.page));
    overlay.classList.toggle('pg', !!p.page);
    if (p.page) { framePage(p); return; }
    if (p.single) { lightbox(p); return; }
    $('#h-case').textContent = p.title;
    body.appendChild(el('p', 'tech case-label', p.n + ' / ' + p.label.toUpperCase()));
    // opening image
    var h = p.hero || p.cover;
    if (h) {
      var hf = el('figure', 'case-hero'), hi = img(h.src, h.alt); hi.loading = 'eager';
      if (h.pos) hi.style.objectPosition = h.pos;
      if (h.fit === 'contain') hf.classList.add('fit');
      hf.appendChild(hi); body.appendChild(hf);
    }
    // quick facts
    if (p.facts && p.facts.length) {
      var fx = el('dl', 'facts');
      p.facts.slice(0, 4).forEach(function (f) {
        var d = el('div', 'fact');
        d.appendChild(el('dt', 'tech', f.k));
        d.appendChild(isHe(f.v) ? he('dd', null, f.v) : el('dd', null, f.v));
        fx.appendChild(d);
      });
      body.appendChild(fx);
    }
    if (p.link && p.link.href) {
      var lk = (isHe(p.link.label) ? he : el)('a', 'cs-link', (p.link.label || p.link.href) + ' ↗'); lk.href = p.link.href; lk.target = '_blank'; lk.rel = 'noopener';
      body.appendChild(lk);
    }
    var lead = p.lead || p.desc;
    if (lead) body.appendChild(he('p', 'he case-lead', lead));
    var used = {}, num = 0;
    (p.sections || []).forEach(function (s) {
      if (Array.isArray(s)) s = { h: s[0], text: s[1] };
      var hasPics = !!(s.images && s.images.length);
      var sec = el('section', 'cs ' + (s.h ? 'cs--head' : 'cs--cont') + (hasPics ? '' : ' cs--textonly') + ' cs--' + (s.layout || 'text'));
      // section titles are numbered in order (01 · THE CHALLENGE); a title that already starts with a number keeps it
      var title = s.h;
      if (title) { num++; if (!/^\d/.test(title)) title = (num < 10 ? '0' : '') + num + ' · ' + title; }
      if (s.h || s.text) {
        // title and text side by side; the title stays in view only while its own text scrolls
        var hd = el('div', 'cs-head');
        if (title) hd.appendChild(el('h3', 'cs-h', title));
        if (s.text) hd.appendChild(he('p', 'he cs-txt', s.text));
        sec.appendChild(hd);
      }
      (s.images || []).forEach(function (im) { if (im.src) used[im.src] = true; });
      var pics = sectionImages(s); if (pics) { pics.classList.add('cs-media'); sec.appendChild(pics); }
      if (s.caption) sec.appendChild(he('p', 'cs-cap', s.caption));
      body.appendChild(sec);
    });
    var rest = (p.images || []).filter(function (im) { return !used[im.src]; });
    if (rest.length) { var r = sectionImages({ images: rest, layout: 'full' }); body.appendChild(r); }
    // closing block: deliverables + the question and the button
    var end = el('section', 'cs-end');
    if (p.deliverables && p.deliverables.length) {
      end.appendChild(el('h3', 'tech cs-end-h', 'DELIVERABLES'));
      var d = el('ul', 'dl'); p.deliverables.forEach(function (x) { d.appendChild(el('li', null, x)); }); end.appendChild(d);
    }
    var bar = el('div', 'cs-cta');
    var ask = { branding: 'רוצים מיתוג כזה לעסק שלכם?', digital: 'רוצים משהו כזה לעסק שלכם?', print: 'רוצים משהו כזה לעסק שלכם?' }[(p.cats || [])[0]];
    if (ask) bar.appendChild(he('p', 'cs-ask', ask));
    var cta = he('a', 'btn solid', 'בואו נדבר'); cta.href = '#cform'; bar.appendChild(cta);
    cta.addEventListener('click', function () { if (p.services && p.services.length && window.MAZE_SERVICE) window.MAZE_SERVICE(p.services[0]); });
    end.appendChild(bar); body.appendChild(end);
    // next project (order of MAZE_PROJECTS, without hidden / soon; after the last comes the first)
    var N = P.filter(function (x) { return !x.soon; }), i = N.indexOf(p), nx = N.length > 1 ? N[(i + 1) % N.length] : null;
    if (nx) {
      var a = el('a', 'cs-next'); a.href = '#project-' + encodeURIComponent(nx.id);
      var t = el('span', 'cs-next-t');
      t.appendChild(he('span', 'cs-next-l', 'הפרויקט הבא ←'));
      t.appendChild(el('strong', 'cs-h', nx.n + ' · ' + nx.title));
      a.appendChild(t);
      var c = nx.cover || (nx.tile || [])[0] || (nx.images || [])[0];
      if (c) { var ci = img(c.src, ''); ci.className = 'cs-next-img'; a.appendChild(ci); }
      body.appendChild(a);
    }
  }
  var kbd = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { kbd = true; $('.close', overlay).classList.remove('no-ring'); } }, true);
  document.addEventListener('pointerdown', function () { kbd = false; }, true);
  var M = function () { return window.MAZE_MOTION || { caseOpen: function (o) { o.hidden = false; }, caseClose: function (o, r, d) { o.hidden = true; if (d) d(); } }; };
  var closing = false;
  function open(p) {
    render(p);
    opener = $('.tbl-card[data-id="' + p.id + '"], #grid button[data-id="' + p.id + '"], #singles button[data-id="' + p.id + '"]');
    closing = false;
    if (overlay.hidden) M().caseOpen(overlay, opener ? opener.getBoundingClientRect() : null);
    document.body.style.overflow = 'hidden'; overlay.scrollTop = 0;
    document.title = p.title + ' | MAZE';
    // keep focus on the close button (accessibility), but show the ring only for keyboard users
    var cl = $('.close', overlay); cl.classList.toggle('no-ring', !kbd); cl.focus();
  }
  function close(restore, then) {
    if (overlay.hidden || closing) { if (then) then(); return; }
    closing = true;
    M().caseClose(overlay, opener ? opener.getBoundingClientRect() : null, function () {
      closing = false;
      document.body.style.overflow = '';
      if (restore && opener) opener.focus({ preventScroll: true });
      if (then) then();
    });
  }

  function openTile(e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    location.hash = '#project-' + encodeURIComponent(b.dataset.id);
  }
  grid.addEventListener('click', openTile);
  if (singles !== grid) singles.addEventListener('click', openTile);
  document.addEventListener('keydown', function (e) {
    if (overlay.hidden || closing) return;
    if (e.key === 'Escape') { leave(); }
    if (e.key === 'Tab') {
      var f = $$('a,button', overlay), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // SINGLES window: a click on the dimmed page around it closes it
  overlay.addEventListener('click', function (e) { if (e.target === overlay && overlay.classList.contains('lb') && !closing) leave(); });

  // close the case file and return to the archive without jumping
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
      var p = P.filter(function (x) { return x.id === id && !x.soon; })[0];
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
