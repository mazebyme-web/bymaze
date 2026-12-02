/* MAZE · the site responds where the visitor is already looking:
   the services row in the Gate, the service list next to the form, the end of a case file. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // old keys, no longer used
  try { localStorage.removeItem('maze-route-v1'); localStorage.removeItem('maze-progress-v1'); } catch (e) {}

  var LINES = {
    branding: 'לוגו, צבעים, טיפוגרפיה ושפה גרפית שמחזיקה את כל העסק.',
    digital: 'דפי נחיתה, כרטיסי ביקור דיגיטליים, באנרים ותוכן לרשתות.',
    print: 'כרטיסי ביקור, פליירים, שילוט וכל מה שמודפס.'
  };
  var PRINT_SERVICE = 5;

  // service list next to the form
  var NOTES = [
    'מעולה. ספרו בקצרה מה העסק עושה ולמי הוא פונה, ומשם נתחיל.',
    'ספרו באילו רשתות אתם פעילים, ואם כבר יש לכם מיתוג.',
    'ספרו מה המטרה של הדף: פניות, מכירה או הצגת העסק.',
    'ספרו אילו פרטים וקישורים צריכים להופיע בכרטיס.',
    'ספרו מה צריך להדפיס ולאיזה שימוש.',
    'לא צריך לדעת מראש. ספרו מה העסק עושה, ונמצא את הכיוון יחד.'
  ];
  var form = $('#cform'), note = $('#form-note'), rel = $('#svc-rel'), svcs = $$('[data-svc]');
  var lastAuto = null, timer = 0;

  // screen readers get the full line once; the typed copy is visual only
  function typeNote(text) {
    clearInterval(timer);
    note.classList.remove('ok');
    note.textContent = '';
    var ghost = document.createElement('span'), typed = document.createElement('span'), sr = document.createElement('span');
    ghost.className = 'fn-ghost'; typed.className = 'fn-typed'; sr.className = 'sr-only';
    ghost.setAttribute('aria-hidden', 'true'); typed.setAttribute('aria-hidden', 'true');
    ghost.textContent = text; sr.textContent = text;
    note.appendChild(ghost); note.appendChild(typed); note.appendChild(sr);
    if (reduce) { typed.textContent = text; return; }
    var i = 0;
    timer = setInterval(function () { i++; typed.textContent = text.slice(0, i); if (i >= text.length) clearInterval(timer); }, 12);
  }

  function related(n) {
    var list = window.MAZE_PROJECTS || [];
    for (var i = 0; i < list.length; i++) if (!list[i].hidden && (list[i].services || []).indexOf(n) > -1) return list[i];
    return null;
  }

  // n = service 1-6; never overwrites the visitor's own text
  function pick(n) {
    var b = svcs[n - 1]; if (!b || !form) return;
    svcs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    typeNote(NOTES[n - 1]);
    var msg = form.msg, auto = 'שלום, אני מתעניין/ת ב: ' + b.dataset.svc + '\n';
    if (!msg.value.trim() || msg.value === lastAuto) { msg.value = auto; lastAuto = auto; }
    rel.textContent = '';
    var p = related(n);
    if (p) {
      var a = document.createElement('a');
      a.className = 'ix-go'; a.lang = 'en'; a.href = '#project-' + encodeURIComponent(p.id); a.textContent = 'SEE A RELATED PROJECT →';
      rel.appendChild(a);
    }
  }
  window.MAZE_SERVICE = pick;

  svcs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      pick(i + 1);
      if (matchMedia('(max-width: 899px)').matches) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      form.msg.focus({ preventScroll: true });
    });
  });

  // services row in the Gate
  var row = $('#ix'), out = $('#ix-out');
  if (!row || !out) return;
  var btns = $$('button[data-cat]', row), shown = null, lastPointer = '', tapShown = false;

  // first visible project in a category
  function first(cat) {
    var list = window.MAZE_PROJECTS || [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p.hidden && (p.cats || []).indexOf(cat) > -1) return p;
    }
    return null;
  }

  function scrollTo(el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }

  function go(cat) {
    if (first(cat)) {
      var bar = $('.filters'), f = $('.filters [data-f="' + cat + '"]');
      if (bar) bar.hidden = false;
      if (f) f.click();
      var arch = $('#archive'), h = $('#h-archive');
      scrollTo(arch);
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    } else {
      pick(PRINT_SERVICE);
      scrollTo($('#cform'));
    }
  }

  function show(cat) {
    if (shown === cat) return;
    shown = cat;
    btns.forEach(function (b) { b.setAttribute('aria-expanded', b.dataset.cat === cat ? 'true' : 'false'); });
    var p = first(cat);
    out.classList.remove('on');
    out.textContent = '';
    out.classList.toggle('noimg', !(p && p.cover));
    if (p && p.cover) {
      var img = document.createElement('img');
      img.src = p.cover.src; img.alt = ''; img.width = 56; img.height = 40; img.decoding = 'async';
      out.appendChild(img);
    }
    var t = document.createElement('p');
    t.lang = 'he'; t.dir = 'rtl'; t.textContent = LINES[cat];
    out.appendChild(t);
    var a = document.createElement('a');
    a.className = 'ix-go';
    a.href = p ? '#archive' : '#cform';
    a.textContent = p ? 'SEE THE WORK →' : 'LET’S TALK →';
    a.addEventListener('click', function (e) { e.preventDefault(); go(cat); });
    out.appendChild(a);
    void out.offsetWidth;
    out.classList.add('on');
  }

  btns.forEach(function (b) {
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; tapShown = shown === b.dataset.cat; });
    b.addEventListener('mouseenter', function () { show(b.dataset.cat); });
    b.addEventListener('focus', function () { show(b.dataset.cat); });
    b.addEventListener('click', function () {
      var cat = b.dataset.cat;
      // touch: first tap shows, the link or a second tap leads on
      if (lastPointer === 'touch' && !tapShown) { show(cat); lastPointer = ''; return; }
      lastPointer = '';
      show(cat);
      go(cat);
    });
  });
})();
