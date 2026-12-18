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
    else { box = el('button'); box.type = 'button'; box.dataset.id = p.id; box.setAttribute('aria-label', 'Open project ' + p.n + ': ' + p.title); }
    box.appendChild(visual(p));
    box.appendChild(meta(p));
    li.appendChild(box);
    return li;
  }
  P.forEach(function (p) { grid.appendChild(tile(p)); });

  // closing tile: an invitation to start a project (fills the grid, leads to the form)
  var cta = el('li', 'tile tD cta'); cta.dataset.cats = 'branding digital print';
  var ca = el('a', 'cta-box'); ca.href = '#cform';
  ca.appendChild(el('span', 'tech', 'YOUR PROJECT'));
  ca.appendChild(el('strong', 'cta-ttl', 'Let’s make yours.'));
  ca.appendChild(he('span', 'cta-he', 'הפרויקט הבא יכול להיות שלכם ←'));
  cta.appendChild(ca); grid.appendChild(cta);

  // ---- filters
  var count = $('#arch-count'), empty = $('#arch-empty');
  function filter(f) {
    var n = 0;
    $$('.tile', grid).forEach(function (t) {
      var show = f === 'all' || t.dataset.cats.split(' ').indexOf(f) > -1;
      t.hidden = !show;
      if (show) { if (!t.classList.contains('soon') && !t.classList.contains('cta')) n++; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); }
    });
    $$('.filters [data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
    empty.hidden = $$('.tile:not([hidden])', grid).length > 0;
    count.textContent = n + (n === 1 ? ' PROJECT' : ' PROJECTS') + ' · ' + (f === 'all' ? 'ALL' : f.toUpperCase());
  }
  $$('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.f); }); });
  filter('all');

  // ---- case file
  // A section is either the old pair ['Title', 'text'] or
  // { h, text, layout: 'full' | 'row' | 'panel', images: [{ src, alt, bg, narrow }] }
  function sectionImages(s) {
    var list = s.images || [], layout = s.layout || 'full';
    if (!list.length) return null;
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
    var wrap = el('div', 'cs-stack');
    list.forEach(function (im) {
      if (layout === 'panel') {
        var pn = el('div', 'cs-panel'); pn.style.background = im.bg || 'var(--navy)';
        if (im.wordmark) {
          // temporary text logo until the logo file arrives
          var wm = el('span', 'cs-wordmark', im.wordmark); wm.setAttribute('role', 'img'); wm.setAttribute('aria-label', im.alt || im.wordmark);
          if (im.color) wm.style.color = im.color;
          pn.appendChild(wm);
        } else pn.appendChild(img(im.src, im.alt));
        wrap.appendChild(pn);
      } else {
        var f = el('figure', 'cs-fig' + (im.narrow ? ' narrow' : ''));
        f.appendChild(img(im.src, im.alt)); wrap.appendChild(f);
      }
    });
    return wrap;
  }
  function render(p) {
    body.textContent = '';
    $('#h-case').textContent = p.n + ' · ' + p.title;
    body.appendChild(el('p', 'tech', p.label.toUpperCase()));
    var lead = p.lead || p.desc;
    if (lead) body.appendChild(he('p', 'he case-lead', lead));
    var used = {};
    (p.sections || []).forEach(function (s) {
      if (Array.isArray(s)) s = { h: s[0], text: s[1] };
      var sec = el('section', 'cs cs--' + (s.layout || 'text'));
      if (s.h) sec.appendChild(el('h3', 'cs-h', s.h));
      if (s.text) sec.appendChild(he('p', 'he', s.text));
      (s.images || []).forEach(function (im) { used[im.src] = true; });
      var pics = sectionImages(s); if (pics) sec.appendChild(pics);
      body.appendChild(sec);
    });
    var rest = (p.images || []).filter(function (im) { return !used[im.src]; });
    if (rest.length) { var r = sectionImages({ images: rest, layout: 'full' }); body.appendChild(r); }
    if (p.link && p.link.href) {
      var lk = el('a', 'cs-link', (p.link.label || p.link.href) + ' ↗'); lk.href = p.link.href; lk.target = '_blank'; lk.rel = 'noopener';
      var lp = el('p', 'cs-link-p'); lp.appendChild(lk); body.appendChild(lp);
    }
    if (p.deliverables && p.deliverables.length) {
      body.appendChild(el('p', 'tech', 'DELIVERABLES'));
      var d = el('ul', 'dl'); p.deliverables.forEach(function (x) { d.appendChild(el('li', null, x)); }); body.appendChild(d);
    }
    var ask = { branding: 'רוצים מיתוג כזה לעסק שלכם?', digital: 'רוצים משהו כזה לעסק שלכם?', print: 'רוצים משהו כזה לעסק שלכם?' }[(p.cats || [])[0]];
    if (ask) body.appendChild(he('p', 'he cs-ask', ask));
    var cta = el('a', 'btn solid', 'YOUR TURN - LET’S TALK'); cta.href = '#cform'; body.appendChild(cta);
    cta.addEventListener('click', function () { if (p.services && p.services.length && window.MAZE_SERVICE) window.MAZE_SERVICE(p.services[0]); });
  }
  var M = function () { return window.MAZE_MOTION || { caseOpen: function (o) { o.hidden = false; }, caseClose: function (o, r, d) { o.hidden = true; if (d) d(); } }; };
  var closing = false;
  function open(p) {
    render(p);
    opener = $('button[data-id="' + p.id + '"]', grid);
    closing = false;
    if (overlay.hidden) M().caseOpen(overlay, opener ? opener.getBoundingClientRect() : null);
    document.body.style.overflow = 'hidden'; overlay.scrollTop = 0;
    document.title = p.title + ' | MAZE';
    $('.close', overlay).focus();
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

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    location.hash = '#project-' + encodeURIComponent(b.dataset.id);
  });
  document.addEventListener('keydown', function (e) {
    if (overlay.hidden || closing) return;
    if (e.key === 'Escape') { leave(); }
    if (e.key === 'Tab') {
      var f = $$('a,button', overlay), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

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
