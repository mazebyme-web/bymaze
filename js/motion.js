/* MAZE · motion: gate opening, section entrances, decode, scroll progress,
   case-file open/close, magnetic buttons.
   With prefers-reduced-motion: nothing moves, all text is shown at once. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = 'cubic-bezier(.2,.8,.2,1)';

  // case file: opens from the card, closes back into it
  function inset(rect) {
    return 'inset(' + [rect.top, innerWidth - rect.right, innerHeight - rect.bottom, rect.left]
      .map(function (v) { return Math.max(0, Math.round(v)) + 'px'; }).join(' ') + ')';
  }
  function clip(ov, rect, opening, done) {
    var full = 'inset(0px 0px 0px 0px)';
    if (reduce || !rect || !rect.width) { ov.hidden = !opening; if (done) done(); return; }
    ov.style.transition = 'none';
    ov.style.clipPath = opening ? inset(rect) : full;
    ov.hidden = false;
    ov.getBoundingClientRect();
    ov.style.transition = 'clip-path .45s ' + EASE;
    ov.style.clipPath = opening ? full : inset(rect);
    setTimeout(function () { ov.hidden = !opening; ov.style.transition = ''; ov.style.clipPath = ''; if (done) done(); }, opening ? 480 : 460);
  }
  window.MAZE_MOTION = {
    caseOpen: function (ov, rect) { clip(ov, rect, true); },
    caseClose: function (ov, rect, done) { clip(ov, rect, false, done); }
  };

  // scroll progress line
  var bar = $('.bar');
  if (bar) {
    var line = document.createElement('span');
    line.className = 'scroll-progress'; line.setAttribute('aria-hidden', 'true');
    bar.appendChild(line);
    var ticking = false;
    var upd = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      line.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4) + ')';
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  if (reduce) return;

  // words rise from a mask
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span'), wi = document.createElement('span');
        w.className = 'w'; wi.className = 'wi'; wi.textContent = part;
        w.appendChild(wi); frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
    return $$('.wi', el);
  }
  function words(el, start) {
    var list = el._wi || (el._wi = splitWords(el));
    list.forEach(function (wi, i) { wi.style.transitionDelay = (start + i * 70) + 'ms'; });
    requestAnimationFrame(function () { el.classList.add('is-in'); });
    setTimeout(function () { el.classList.add('m-done'); }, start + list.length * 70 + 650);
  }
  function up(el, delay) {
    el.style.transitionDelay = delay + 'ms';
    el.classList.add('is-in');
  }

  // decode: real text stays for screen readers, an aria-hidden copy scrambles on top
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·#+';
  var running = [];
  function decode(el, dur, delay) {
    var kids = $$(':scope > *', el);
    if (kids.length) { kids.forEach(function (k) { decode(k, dur, delay); }); return; }
    var text = el.textContent;
    if (!text.trim() || el.classList.contains('dc')) return;
    el.classList.add('dc');
    el.textContent = '';
    var real = document.createElement('span'), fx = document.createElement('span');
    real.className = 'dc-real'; real.textContent = text;
    fx.className = 'dc-fx'; fx.setAttribute('aria-hidden', 'true');
    el.appendChild(real); el.appendChild(fx);
    var chars = Array.from(text), settle = chars.map(function (c, i) { return dur * (0.25 + 0.6 * i / chars.length + 0.15 * Math.random()); });
    var t0 = null, done = false;
    function finish() { if (done) return; done = true; el.textContent = text; el.classList.remove('dc'); }
    running.push(finish);
    function frame(ts) {
      if (done) return;
      if (t0 === null) t0 = ts;
      var t = ts - t0 - delay;
      if (t >= dur) { finish(); return; }
      fx.textContent = chars.map(function (c, i) {
        if (c === ' ' || t >= settle[i]) return c;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // gate opening; any click, scroll or key skips to the end
  var h1 = $('#h-gate'), EVS = ['pointerdown', 'wheel', 'keydown', 'touchstart'];
  var gateUps = $$('#gate > .he, #gate > .index-row, #gate > .ix-out, #gate > .row');
  gateUps.forEach(function (el) { el.classList.add('m-up'); });
  h1._wi = splitWords(h1);
  root.classList.add('m-ready');
  decode($('#gate .tech-row'), 400, 0);
  words(h1, 120);
  gateUps.forEach(function (el, i) { up(el, 950 + i * 120); });
  var skipped = false;
  function skip() {
    if (skipped) return; skipped = true;
    root.classList.add('m-skip');
    running.slice().forEach(function (f) { f(); });
    h1.classList.add('is-in', 'm-done');
    gateUps.forEach(function (el) { el.classList.add('is-in'); });
    off();
    setTimeout(function () { root.classList.remove('m-skip'); }, 60);
  }
  function off() { EVS.forEach(function (ev) { removeEventListener(ev, skip); }); }
  EVS.forEach(function (ev) { addEventListener(ev, skip, { passive: true }); });
  setTimeout(off, 2000);
  if (scrollY > 40) skip();

  // section entrances, once per element
  var outside = function (el) { return !el.closest('#gate, #case, .tile'); };
  var heads = $$('.mid, .big').filter(outside);
  var techs = $$('.tech').filter(outside);
  var groups = $$('.steps, .svc, .lab-grid');
  var ups = $$('.he, .he-h').filter(outside).filter(function (el) { return !el.closest('.exp, .steps, .svc'); });

  heads.forEach(function (el) { el._wi = splitWords(el); });
  ups.forEach(function (el) { el.classList.add('m-up'); });
  groups.forEach(function (g) { $$(':scope > li, :scope > .exp', g).forEach(function (el) { el.classList.add('m-up'); }); });
  $$('.tile', $('#grid')).forEach(function (t) { t.classList.add('m-tile'); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      if (el._wi) words(el, 0);
      else if (el.classList.contains('tech')) decode(el, 450, 0);
      else if (el.id === 'grid') {
        $$('.tile:not([hidden])', el).forEach(function (t, i) {
          t.style.animationDelay = (i * 60) + 'ms';
          t.classList.remove('in'); void t.offsetWidth; t.classList.add('in', 'in-view');
        });
      } else if (groups.indexOf(el) > -1) {
        $$(':scope > li, :scope > .exp', el).forEach(function (c, i) { up(c, i * 60); });
      } else up(el, 0);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  heads.concat(techs, groups, ups, [$('#grid')]).forEach(function (el) { if (el) io.observe(el); });

  // magnetic buttons, mouse only
  if (fine) {
    var cur = null;
    var reset = function (b) { if (b) { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); } };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = e.target.closest && e.target.closest('.btn');
      if (b !== cur) { reset(cur); cur = b; }
      if (!b) return;
      var r = b.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      b.style.setProperty('--mx', (Math.max(-1, Math.min(1, dx)) * 6).toFixed(1) + 'px');
      b.style.setProperty('--my', (Math.max(-1, Math.min(1, dy)) * 6).toFixed(1) + 'px');
    }, { passive: true });
    document.addEventListener('pointerout', function (e) { if (cur && !cur.contains(e.relatedTarget)) { reset(cur); cur = null; } });
  }
})();
