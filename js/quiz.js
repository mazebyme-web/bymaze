/* MAZE · quiz: three taps → a starting point, a related project, and a pre-filled form.
   Draft copy and logic — to be finalised by MAZE. Services 1-6 match the list next to the form. */
(function () {
  'use strict';
  var root = document.getElementById('quiz'), form = document.getElementById('cform');
  if (!root || !form) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var Q = [
    { q: 'איפה העסק עומד היום?', a: ['רק מתחילים', 'פועלים, אבל בלי מיתוג מסודר', 'יש מיתוג, וצריך לחדד או להמשיך אותו'] },
    { q: 'מה הכי חסר לכם עכשיו?', a: ['שיבינו מי אנחנו ומה מייחד אותנו', 'שימצאו אותנו ויפנו אלינו', 'משהו להחזיק ביד או לתלות'] },
    { q: 'איפה הלקוחות פוגשים אתכם?', a: ['ברשתות החברתיות', 'בגוגל ובאתר', 'פנים אל פנים'] }
  ];
  var SVC = {
    1: { name: 'מיתוג וזהות חזותית', why: 'כל השאר נבנה על הזהות: לוגו, צבעים ושפה גרפית שמחזיקים את כל העסק, בכל מקום שבו פוגשים אתכם.' },
    2: { name: 'תוכן לרשתות חברתיות', why: 'הלקוחות שלכם ברשתות, ושם צריך תוכן עקבי שנראה כמו אותו מותג בכל פוסט.' },
    3: { name: 'עמודי נחיתה ואתרים', why: 'מי שמחפש אתכם צריך להגיע לעמוד שמסביר מהר מה אתם עושים ואיך פונים.' },
    4: { name: 'כרטיס ביקור דיגיטלי', why: 'בפגישה פנים אל פנים שולחים אותו בשנייה, וכל פרטי הקשר נמצאים בלחיצה.' },
    5: { name: 'עיצוב לדפוס', why: 'מה שמחזיקים ביד צריך להיראות מקצועי בדיוק כמו מה שעל המסך.' }
  };
  var REFRESH = 'יש בסיס, ושווה לחדד אותו לפני שמוסיפים עוד ערוצים.';
  var BY_PLACE = [2, 3, 4];

  var ans = [];

  function result() {
    var stage = ans[0], need = ans[1], place = ans[2], main, then = null, why;
    if (stage < 2) {                       // no identity yet: start with branding
      main = 1; why = SVC[1].why;
      then = need === 2 ? 5 : BY_PLACE[place];
    } else if (need === 0) { main = 1; why = REFRESH; then = BY_PLACE[place]; }
    else if (need === 2) { main = 5; why = SVC[5].why; }
    else { main = BY_PLACE[place]; why = SVC[main].why; }
    if (then === main) then = null;
    return { main: main, then: then, why: why };
  }

  function related(n) {
    var list = window.MAZE_PROJECTS || [];
    for (var i = 0; i < list.length; i++) if (!list[i].hidden && !list[i].soon && (list[i].services || []).indexOf(n) > -1) return list[i];
    return null;
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function head(i) {
    var top = el('div', 'qz-top'), bar = el('span', 'qz-bar'), fill = el('i');
    fill.style.width = (i / Q.length * 100) + '%';
    bar.appendChild(fill); bar.setAttribute('aria-hidden', 'true');
    top.appendChild(el('span', 'qz-step', i < Q.length ? (i + 1) + ' / ' + Q.length : 'התוצאה'));
    top.appendChild(bar);
    return top;
  }

  function focusFirst() { var b = root.querySelector('button, a'); if (b && root.dataset.touched) b.focus({ preventScroll: true }); }

  function ask(i) {
    root.textContent = '';
    root.appendChild(head(i));
    var q = el('p', 'qz-q', Q[i].q); q.id = 'qz-q'; root.appendChild(q);
    var ol = el('ol', 'qz-opts'); ol.setAttribute('aria-labelledby', 'qz-q');
    Q[i].a.forEach(function (t, k) {
      var li = el('li'), b = el('button'); b.type = 'button';
      b.appendChild(el('i', null, String.fromCharCode(1488 + k)));   // א ב ג
      b.appendChild(document.createTextNode(t));
      b.addEventListener('click', function () { ans[i] = k; root.dataset.touched = '1'; i + 1 < Q.length ? ask(i + 1) : show(); });
      li.appendChild(b); ol.appendChild(li);
    });
    root.appendChild(ol);
    if (i > 0) {
      var nav = el('div', 'qz-nav'), back = el('button', 'qz-link', 'חזרה לשאלה הקודמת'); back.type = 'button';
      back.addEventListener('click', function () { ask(i - 1); });
      nav.appendChild(back); root.appendChild(nav);
    }
    focusFirst();
  }

  function show() {
    var r = result(), s = SVC[r.main];
    root.textContent = '';
    root.appendChild(head(Q.length));
    var box = el('div', 'qz-res');
    box.appendChild(el('span', 'qz-kick', 'נקודת ההתחלה שלכם'));
    box.appendChild(el('h4', null, s.name));
    box.appendChild(el('p', null, r.why));
    if (r.then) box.appendChild(el('p', 'qz-then', 'ואחר כך: ' + SVC[r.then].name));
    var go = el('button', 'btn solid', 'בואו נדבר על זה'); go.type = 'button';
    go.addEventListener('click', function () { toForm(r); });
    box.appendChild(go);
    var p = related(r.main);
    if (p) {
      var a = el('a', 'qz-proj'); a.href = '#project-' + encodeURIComponent(p.id);
      if (p.cover) { var im = el('img'); im.src = p.cover.src; im.alt = ''; im.width = 72; im.height = 52; im.loading = 'lazy'; a.appendChild(im); }
      var sp = el('span'); sp.appendChild(el('b', null, 'פרויקט לדוגמה ←')); sp.appendChild(document.createTextNode(p.title));
      a.appendChild(sp); box.appendChild(a);
    }
    var nav = el('div', 'qz-nav'), again = el('button', 'qz-link', 'להתחיל מחדש'); again.type = 'button';
    again.addEventListener('click', function () { ans = []; ask(0); });
    nav.appendChild(again); box.appendChild(nav);
    root.appendChild(box);
    focusFirst();
  }

  function toForm(r) {
    if (window.MAZE_SERVICE) window.MAZE_SERVICE(r.main);
    var lines = Q.map(function (q, i) { return '· ' + q.q + ' ' + q.a[ans[i]]; }).join('\n');
    var msg = form.msg, auto = 'שלום, אני מתעניין/ת ב: ' + SVC[r.main].name + '\n';
    if (!msg.value.trim() || msg.value.indexOf('שלום, אני מתעניין/ת ב:') === 0) msg.value = auto + '\nמהשאלון באתר:\n' + lines + '\n\n';
    form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    msg.focus({ preventScroll: true });
    msg.setSelectionRange(msg.value.length, msg.value.length);
  }

  ask(0);
})();
