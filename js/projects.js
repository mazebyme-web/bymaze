/* MAZE archive data.
   To add a project: copy one object, change the fields, put images in assets/projects/<id>/.

   cats:   any of 'branding', 'digital', 'print' (the archive filters)
   services: [numbers] -> the services (01-06 in the contact list) this project shows.
             Choosing one of them in the contact list offers a link to this project.
   type:   layout of the archive card
             A  featured case (large)   B  single deliverable (tall)
             C  digital set (wide)      D  typographic / experimental
   n:      number shown on the card and in the case file
   hidden: true  -> not shown anywhere (the entry is kept for later)
   cover:  { src, alt, pos } -> image of the archive card (1600x800). pos is optional, e.g. '50% 30%'.
   tile:   [{ src, alt }]    -> images used ONLY on the archive card (type C shows up to 4 side by side).
                                They never appear inside the case file.
                                Card image order: cover, then tile, then images[0].
   lead:   opening line of the case file (falls back to desc)
   link:   { href, label } -> optional link to a live product, shown at the end of the case file
           (before the deliverables) as a secondary link. Opens in a new tab. No link -> nothing shown.
   sections: each section is
             { h: 'TITLE', text: 'Hebrew text', layout: 'full' | 'row' | 'panel', images: [{ src, alt, bg, narrow }] }
             full  = each image at column width       row   = 2-3 images side by side, same height
             panel = image centred on a colour (bg)    narrow: true = max ~24rem wide, centred
             Temporary text logo instead of a file (in a panel):
               { wordmark: 'RAFI', bg: '#F4F4EF', color: '#0E0E0E', alt: '...' }
               When the logo file arrives, replace it with { src, alt, bg }. No code change needed.
             text and h are optional. The old format ['Title', 'text'] still works.
   images: extra images shown at the end of the case file (if not already used in a section)
   client: fill in only after the client approved showing the name.
   notes:  internal reminders for you. Never shown on the site. */
window.MAZE_PROJECTS = [
  {
    id: 'law-firm', n: '01', type: 'A', cats: ['branding', 'digital'], services: [1, 2, 3, 4],
    title: 'Law firm · Full identity',
    label: 'Branding · Photography · Social · Website',
    desc: 'מיתוג מלא לעורכת דין: לוגו, שפה גרפית, יום צילום, סושיאל, כרטיס ביקור דיגיטלי ודף נחיתה.',
    lead: 'מיתוג מלא לעורכת דין, מהגדרת הערכים ועד דף הנחיתה, בשלושה שבועות.',
    cover: { src: 'assets/projects/law-firm/00-cover.webp', alt: 'עורכת הדין בצילום סטודיו על רקע לבן, מחזיקה ז׳קט על הכתף' },
    sections: [
      { h: 'THE CHALLENGE', text: 'בעולם המשפט אין מקום להבטחות או למסרים מכירתיים. היה צריך לבנות נוכחות שנראית סמכותית ואמינה, ועדיין מזמינה לפנות.' },
      { h: 'THE IDEA', text: 'ידע במקום הבטחות. התוכן מסביר ומנגיש מידע משפטי, והעיצוב מפנה לו את הבמה.' },
      { h: 'THE MARK', layout: 'panel', images: [
        { src: 'assets/projects/law-firm/02-logo.webp', alt: 'הלוגו: סמל ושם עורכת הדין בעברית', bg: '#1F3248' } ] },
      { h: '01 · LESS NOISE, MORE MESSAGE', text: 'רקעים נקיים וצמצום ויזואלי, כדי שהכותרת והמידע יהיו הדבר הראשון שרואים. אלמנטים מתוך הלוגו חוזרים כפאטרן עדין ברקע ושומרים על זיהוי.', layout: 'row', images: [
        { src: 'assets/projects/law-firm/03-post-beige.webp', alt: 'תבנית פוסט בבז׳ עם פאטרן מתוך הלוגו' },
        { src: 'assets/projects/law-firm/04-post-brown.webp', alt: 'תבנית פוסט בחום עם פאטרן מתוך הלוגו' },
        { src: 'assets/projects/law-firm/05-post-navy.webp', alt: 'תבנית פוסט בכחול כהה עם פאטרן מתוך הלוגו' } ] },
      { h: '02 · EYE CONTACT', text: 'יום צילום שתוכנן מראש, עם תלבושות בצבעי המותג. ברוב התמונות היא מביטה ישר למצלמה, כדי שהלקוח ירגיש שמדברים אליו. התמונות מחולקות לשני סטים: צילומי סטודיו על רקע אחיד, וצילומי אווירה בשחור־לבן במשרד.', layout: 'full', images: [
        { src: 'assets/projects/law-firm/01-studio.webp', alt: 'צילום סטודיו של עורכת הדין על רקע לבן' } ] },
      { h: '', layout: 'row', images: [
        { src: 'assets/projects/law-firm/06-bw-armchair.webp', alt: 'צילום שחור־לבן: עורכת הדין יושבת בכורסה ומחייכת למצלמה' },
        { src: 'assets/projects/law-firm/07-bw-sofa.webp', alt: 'צילום שחור־לבן: עורכת הדין יושבת על ספה במשרד ומביטה למצלמה' },
        { src: 'assets/projects/law-firm/08-bw-smile.webp', alt: 'צילום שחור־לבן: עורכת הדין יושבת על ספה ומחייכת, מבט מטה' } ] },
      { h: '03 · ONE SYSTEM, MANY POSTS', text: 'תבניות מודולריות לפוסטים ולסטוריז, שמאפשרות סוגי תוכן שונים ועדיין נראות כמו אותו מותג, גם כשהתוכן משתנה.', layout: 'row', images: [
        { src: 'assets/projects/law-firm/09-story-beige.webp', alt: 'תבנית סטורי בבז׳ עם סמל המותג' },
        { src: 'assets/projects/law-firm/10-story-brown.webp', alt: 'תבנית סטורי בחום עם סמל המותג' },
        { src: 'assets/projects/law-firm/11-story-navy.webp', alt: 'תבנית סטורי בכחול כהה עם סמל המותג' } ] },
      { h: 'TOUCHPOINTS', text: 'אותה שפה בכל מקום שבו פוגשים את המותג: דף נחיתה, וואטסאפ, פייסבוק וכרטיס ביקור דיגיטלי.', layout: 'full', images: [
        { src: 'assets/projects/law-firm/12-landing.webp', alt: 'דף הנחיתה בלפטופ ובטלפון' },
        { src: 'assets/projects/law-firm/13-whatsapp-cover.webp', alt: 'קאבר לוואטסאפ עסקי עם שם עורכת הדין ותמונה שלה' },
        { src: 'assets/projects/law-firm/14-facebook-cover.webp', alt: 'קאבר לפייסבוק עם כותרת, פרטי קשר ותמונה של עורכת הדין' },
        { src: 'assets/projects/law-firm/15-digital-card.webp', alt: 'כרטיס הביקור הדיגיטלי בטלפון', narrow: true } ] }
    ],
    images: [],
    deliverables: ['Logo', 'Color & graphic language', 'Photo day & editing', 'Social templates', 'WhatsApp Business & Facebook covers', 'Email signature', 'Digital business card', 'Landing page'],
    client: null,
    notes: ['Client name only after written approval. Then title: "Israela Hailu · Full identity"', 'Add: logo grid, color/type board, content posts, email signature, client folder']
  },
  {
    id: 'door-sticker', n: '02', type: 'B', cats: ['print'], hidden: true,
    title: 'Glass door sticker',
    label: 'Print · Door graphic',
    desc: 'מדבקה לדלת שקופה במשרד עורך דין.',
    deliverables: ['Door sticker'],
    sections: [], images: [], client: null,
    notes: ['Hidden until there are photos. A real photo of the sticker on the door works better than a mockup']
  },
  {
    id: 'law-banner', n: '02', type: 'C', cats: ['digital'], services: [],
    title: 'G’an Law · Banner set',
    label: 'Digital · Banner · Desktop & mobile',
    desc: 'באנר מתחלף למשרד עורכי הדין אברהם ג׳אן, שרץ באתר המשפטי פוסטה.',
    lead: 'באנר מתחלף למשרד עורכי הדין אברהם ג׳אן, שרץ באתר המשפטי פוסטה, בשני פורמטים: דסקטופ ומובייל.',
    sections: [
      { h: 'THE IDEA', text: 'שני פריימים, שני תפקידים. הראשון בונה אמון: ניסיון ותחומי התמחות בדיני תעבורה. השני מביא חדשות: סניף חדש באשדוד, ומספר טלפון לפנייה.' },
      { h: 'DESIGN DECISION', text: 'מובייל הוא לא גרסה מוקטנת. לכל פורמט נבנתה קומפוזיציה משלו, כדי שהכותרת תישאר הדבר הראשון שקוראים גם במסך קטן.', layout: 'full', images: [
        { src: 'assets/projects/law-banner/desktop.gif', alt: 'הבאנר בגרסת דסקטופ, שני פריימים מתחלפים' },
        { src: 'assets/projects/law-banner/mobile.gif', alt: 'הבאנר בגרסת מובייל, שני פריימים מתחלפים', narrow: true } ] }
    ],
    tile: [
      { src: 'assets/projects/law-banner/tile-desktop-1.webp', alt: 'פריים ראשון, דסקטופ' },
      { src: 'assets/projects/law-banner/tile-desktop-2.webp', alt: 'פריים שני, דסקטופ' },
      { src: 'assets/projects/law-banner/tile-mobile-1.webp', alt: 'פריים ראשון, מובייל' },
      { src: 'assets/projects/law-banner/tile-mobile-2.webp', alt: 'פריים שני, מובייל' }
    ],
    images: [],
    deliverables: ['Desktop banner 1000×300', 'Mobile banner 320×200', '2 frames each', 'Photo adjustments'],
    client: 'אברהם ג׳אן',
    notes: ['Client approved showing the banner', 'Confirm the English spelling of the office name']
  }
];

/* Instagram strip (currently not shown on the page; it comes back with 9+ posts).
   profile: your Instagram profile picture.  posts: [{ img: 'assets/instagram/01.webp', alt: '...' }] */
window.MAZE_INSTAGRAM = {
  profile: 'assets/instagram/profile.webp',
  posts: []
};
