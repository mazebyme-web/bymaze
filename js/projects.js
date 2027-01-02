/* MAZE archive data.
   To add a project: copy one object, change the fields, put images in assets/projects/<id>/.

   cats:   any of 'branding', 'digital', 'print' (the archive filters)
   services: [numbers] -> the services (01-06 in the contact list) this project shows.
             Choosing one of them in the contact list offers a link to this project.
   type:   layout of the archive card
             A  featured case (large)   B  single deliverable (tall)
             C  digital set (wide)      D  typographic / experimental
   size:   card size on tablet and desktop (free grid, 12 columns). Phones keep the type layout.
             L  7 columns x 4 rows     M  5 columns x 2 rows     S  3 columns x 2 rows
             Mix sizes so the archive stays uneven. Without size: A,C -> M, B,D -> S.
   n:      number shown on the card and in the case file
   single: true -> shown in the SINGLES row under the main projects (a small, one-deliverable job).
             It opens as a lightbox, not a case file: lightbox [{ label, src, alt, w, h }] (one view per format)
             and caption (one Hebrew line). Without lightbox the cover is shown.
   hidden: true  -> not shown anywhere (the entry is kept for later)
   cover:  { src, alt, pos } -> image of the archive card (1600x800). pos is optional, e.g. '50% 30%'.
           fit: 'contain' -> show the whole image on a dark background instead of cropping it (small banners, screens).
   tile:   [{ src, alt }]    -> images used ONLY on the archive card (type C shows up to 4 side by side).
                                They never appear inside the case file.
                                Card image order: cover, then tile, then images[0].
   lead:   opening line of the case file (falls back to desc)
   hero:   { src, alt, pos, fit } -> optional opening image of the case file (2:1, full column).
           Without hero the cover is used. fit: 'contain' -> whole image on a dark surface, not cropped.
   facts:  [{ k: 'ROLE', v: '...' }, ...] -> up to 4 quick facts under the opening image.
           A Hebrew value is shown right-to-left on its own line. No facts -> no facts bar.
   link:   { href, label } -> optional link to a live product, shown as a secondary button
           under the facts. Opens in a new tab. No link -> nothing shown.
   sections: each section is
             { h: 'TITLE', text: 'Hebrew text', layout: 'full' | 'row' | 'panel' | 'screens', bg: '#hex', images: [{ src, alt, bg, narrow, width }] }
             full    = each image at column width (portrait images stop at 85% of the screen height)
             row     = 2-3 images with the same shape side by side, same height. One image -> screens
             panel   = images centred on one colour surface (section bg, or the first image's bg)
                       width: 's' -> small image (22rem)   width: 'l' -> full width of the surface
             screens = phone screenshots on a surface (bg, default #F4F4EF), rounded, with a shadow.
                       One screenshot per file. Crop long screenshots to 780x1688 from the top when preparing the file.
             narrow: true = max ~24rem wide, centred (full)
             A section without h continues the section before it (no line, small gap).
             caption: 'Hebrew line' -> small line under the images of the section, right-aligned.
             Temporary text logo instead of a file (in a panel):
               { wordmark: 'RAFI', bg: '#F4F4EF', color: '#0E0E0E', alt: '...' }
               When the logo file arrives, replace it with { src, alt, bg }. No code change needed.
             text and h are optional. The old format ['Title', 'text'] still works.
   images: extra images shown at the end of the case file (if not already used in a section)
   client: fill in only after the client approved showing the name.
   notes:  internal reminders for you. Never shown on the site. */
window.MAZE_PROJECTS = [
  {
    id: 'law-firm', n: '01', type: 'A', size: 'L', cats: ['branding', 'digital'], services: [1, 2, 3, 4],
    title: 'Law firm · Full identity',
    page: 'work/law-firm/', // full case page; the archive opens it instead of the case file
    label: 'Branding · Photography · Social · Website',
    desc: 'מיתוג מלא לעורכת דין: לוגו, שפה גרפית, יום צילום, סושיאל, כרטיס ביקור דיגיטלי ודף נחיתה.',
    lead: 'מיתוג מלא לעורכת דין, מהגדרת הערכים ועד דף הנחיתה, בשלושה שבועות.',
    facts: [
      { k: 'SCOPE', v: 'Full identity' },
      { k: 'TIMELINE', v: '3 weeks' },
      { k: 'CLIENT', v: 'עורכת דין' },
      { k: 'SERVICES', v: 'Branding · Photo day · Social · Web' }
    ],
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
        { src: 'assets/projects/law-firm/12-landing.webp', alt: 'דף הנחיתה בלפטופ ובטלפון' } ] },
      { h: '', layout: 'full', images: [
        { src: 'assets/projects/law-firm/13-whatsapp-cover.webp', alt: 'קאבר לוואטסאפ עסקי עם שם עורכת הדין ותמונה שלה' },
        { src: 'assets/projects/law-firm/14-facebook-cover.webp', alt: 'קאבר לפייסבוק עם כותרת, פרטי קשר ותמונה של עורכת הדין' } ] },
      { h: '', layout: 'panel', bg: '#1F3248', images: [
        { src: 'assets/projects/law-firm/15-digital-card.webp', alt: 'כרטיס הביקור הדיגיטלי בטלפון', width: 's' } ] }
    ],
    images: [],
    deliverables: ['Logo', 'Color & graphic language', 'Photo day & editing', 'Social templates', 'WhatsApp Business & Facebook covers', 'Email signature', 'Digital business card', 'Landing page'],
    client: null,
    notes: ['Client name only after written approval. Then title: "Israela Hailu · Full identity"', 'Add: logo grid, color/type board, content posts, email signature, client folder']
  },
  {
    id: 'pub', n: '02', type: 'A', size: 'M', cats: ['branding', 'print'], services: [1, 5],
    title: 'Pub HaTachana · Brand identity',
    page: 'work/pub/', // full case page; the archive opens it instead of the case file
    label: 'Branding · Logo · Menu',
    desc: 'לוגו ותפריט לפאב התחנה, פאב קהילתי בלוד: שלוש סקיצות, לוגו אחד, ותפריט שבנוי כמו מפת קווים.',
    lead: 'לוגו ותפריט לפאב התחנה, פאב קהילתי בלוד שעבר לקונספט חדש.',
    cover: { src: 'assets/projects/pub/00-cover.webp', alt: 'הלוגו של פאב התחנה ליד צילום מהפאב, שבו הלוגו תלוי על הקיר' },
    facts: [],
    sections: [],
    images: [],
    deliverables: ['3 logo sketches', 'Logo & color versions', 'Staff version', 'Color palette', 'Menu'],
    client: 'פאב התחנה',
    notes: ['The owner approved showing the project under its name', 'The menu was designed together with an AI tool']
  },
  {
    id: 'rafi', n: '03', type: 'A', size: 'M', cats: ['branding', 'digital'], services: [1, 3],
    title: 'Rafi · Brand & app',
    page: 'work/rafi/', // full case page; the archive opens it instead of the case file
    label: 'Own product · Naming · Character · Web app',
    desc: 'מוצר עצמאי של הסטודיו: שם, דמות, שפה עיצובית ואפליקציה חיה לקהילה שמצביעה על מצבים מדייטים ומזוגיות.',
    lead: 'ראפי היא אפליקציה קהילתית ואנונימית שבה מספרים מצב מדייט, מזוגיות או מהחיים, והקהילה מצביעה: דגל אדום, תלוי בהקשר או דגל ירוק. מוצר עצמאי שיזמתי והובלתי, מהשם ועד אפליקציה חיה.',
    cover: { src: 'assets/projects/rafi/00-cover.webp', alt: 'שלושה טלפונים עם מסכי האפליקציה: פתיחה, פיד ותוצאת הצבעה' },
    facts: [
      { k: 'ROLE', v: 'Concept · Branding · Character · UX/UI · Product lead' },
      { k: 'TYPE', v: 'Own product · Mobile web app' },
      { k: 'YEAR', v: '2026' },
      { k: 'STATUS', v: 'Live' }
    ],
    link: { href: 'https://askrafi.app', label: 'לאפליקציה החיה' },
    sections: [
      { h: 'THE CHALLENGE', text: 'הודעה מוזרה ממישהו שיצאת איתו, צילום מסך, ושליחה לקבוצה. אבל בקבוצה שלושה חברים שעונים מה שרוצים לשמוע, ולשתף ברשת חברתית עם שם ותמונה מרגיש חשוף מדי. חסר מקום לשאול הרבה אנשים, לקבל תשובה ברורה ולהישאר אנונימי. ושזה יהיה כיף, לא עוד פורום כבד.' },
      { h: 'THE IDEA', text: 'כולנו היינו פעם הדגל האדום של מישהו. לכן בראפי כל משתמש הוא דגל: אין שמות ואין תמונות, רק שם דגל, והקהילה נקראת "הדגלים". שלושה דגלים ולא שניים, כי החיים לא שחור־לבן. דעת קהל ולא פסק דין. וצוחקים על המצב, אף פעם לא על מי ששאל.', layout: 'panel', bg: '#F4F4EF', images: [
        { src: 'assets/projects/rafi/01-flags.webp', alt: 'שלושת הדגלים, אדום, תלוי בהקשר וירוק, כמדבקות, לצד מדבקת שם דגל' } ] },
      { h: 'THE NAME', text: 'השם הראשון, פז, נדחה בגלל ההתנגשות עם מותג מוכר. אחריו רפי, ובסוף ראפי: ארבע אותיות, בדיוק כמו בשם הלועזי, כדי ששתי השפות ייראו ויישמעו אותו דבר. בלוגו האותיות משולשות כמו דגלים, עם מסגרת מדבקה.', layout: 'panel', images: [
        { src: 'assets/projects/rafi/logo.webp', alt: 'הלוגו של ראפי', bg: '#F4F4EF', width: 's' } ] },
      { h: 'THE CHARACTER', text: 'ראפי הוא דגל אדום קטן עם אופי גדול: חבר כן עם גבה מורמת, שלא שופט אלא מגיב. במקום לוגו שרק יושב בפינה, הוא נמצא בכל מסך. הגרסה הראשונה שלו הגבילה את עיצוב הממשק, ובעיצוב מחדש הוא קיבל שפת מדבקה שמתיישבת על כל רקע. מהדמות הראשית נבנתה סדרת מדבקות של הבעות ותנוחות, וכל הבעה משמשת רגע אחר באפליקציה.', layout: 'full', images: [
        { src: 'assets/projects/rafi/02-stickers.webp', alt: 'גיליון מדבקות של ראפי בהבעות שונות' } ] },
      { h: '', layout: 'panel', bg: '#F4F4EF', images: [
        { src: 'assets/projects/rafi/03-before-after.webp', alt: 'ראפי לפני ואחרי העיצוב מחדש' } ] },
      { h: 'DROPPED DIRECTIONS', text: 'הגרסה הראשונה של המותג הייתה ורודה, והרגישה נשית מדי למוצר שמיועד לכולם. אחריה נבדקו עשרות פלטות: שקטות, שמנת עם צבע עמוק, רקעים ניטרליים ושחור. הירוק בקבוק עם הליים נתן את מה שחיפשנו: רענן, ניטרלי מגדרית, ומשאיר לראפי האדום לבלוט.', layout: 'full', images: [
        { src: 'assets/projects/rafi/04-palettes.webp', alt: 'קולאז׳ של פלטות הצבע שנבדקו בדרך לפלטה הסופית' } ] },
      { h: 'THE SYSTEM', text: 'ירוק בקבוק כצבע ראשי, ליים כאקסנט ורקע ניטרלי בהיר. האדום שמור רק לראפי ולדגלים, כדי שיבלוט. השפה הגרפית היא מדבקות: כרטיסים לבנים עם מסגרת עבה וצל רך, וכפתורים עם עומק. הדמות והממשק מדברים באותה שפה.', layout: 'full', images: [
        { src: 'assets/projects/rafi/05-brand.webp', alt: 'הלוגו בווריאציות, אייקון האפליקציה והפלטה הסופית' } ] },
      { h: 'THE PRODUCT', text: 'אונבורדינג שהוא משחק: במקום מסכי הסבר, שלושה מסכים שמלמדים תוך כדי עשייה. בוחרים דגל, ראפי מגיב, ומיד רואים כמה בחרו כמוכם. הפיד מרגיש חברתי בלי להציג אנשים: מובילים, "הדגלים דיברו" ופוסטים שמחכים להצבעה. המספרים מוצגים, המצביעים לא. הצבעה בנגיעה אחת, ולצד "דגל או לא?" יש גם שאלה פתוחה, שבה עונים בתגובות.', layout: 'screens', bg: '#11221C', images: [
        { src: 'assets/projects/rafi/06-onboarding-1.webp', alt: 'מסך אונבורדינג ראשון: בחירת דגל' },
        { src: 'assets/projects/rafi/07-onboarding-2.webp', alt: 'מסך אונבורדינג שני: ראפי מגיב ומוצג אחוז הבוחרים' },
        { src: 'assets/projects/rafi/08-onboarding-3.webp', alt: 'מסך אונבורדינג שלישי: ברוכים הבאים ושם הדגל' } ] },
      { h: '', layout: 'screens', bg: '#F4F4EF', caption: 'הדמיה. המספרים והתגובות במסכים הם נתוני דוגמה.', images: [
        { src: 'assets/projects/rafi/09-feed.webp', alt: 'הפיד: קרוסלת המובילים, "הדגלים דיברו" ופוסטים חדשים' },
        { src: 'assets/projects/rafi/10-vote.webp', alt: 'שלושה כפתורי דגל ופס תוצאה' } ] },
      { h: 'TRUST BY DESIGN', text: 'אנונימיות בלי חיכוך: אפשר להירשם בלי מייל ובלי טלפון, עם שם כניסה פרטי וקוד של שש ספרות, ושם הדגל הציבורי נפרד משם הכניסה. ולצד האנונימיות, אחריות: כל פוסט נבדק לפני פרסום, יש דיווח וכללי קהילה קצרים.', layout: 'screens', bg: '#F4F4EF', images: [
        { src: 'assets/projects/rafi/11-signup.webp', alt: 'מסך הרשמה בלי מייל' } ] },
      { h: 'HOW IT WAS BUILT', text: 'האסטרטגיה, השם, הדמות הראשית, השפה העיצובית, הטון וכל ההחלטות: הסטודיו. הקוד והרחבת מערכת הדמויות נעשו בעבודה משותפת עם בינה מלאכותית, תחת ההכוונה של הסטודיו. ראפי עלה לאוויר בדצמבר 2026.' }
    ],
    images: [],
    deliverables: ['Naming', 'Brand concept & tone of voice', 'Logo & app icon', 'Character design & sticker set', 'Color & sticker design system', 'UX/UI', 'Live web app (PWA)', 'Moderation & admin tools', 'Built with Claude · Next.js · Supabase'],
    client: null,
    notes: [
      'Own product, live since Dec 2026. No verified data yet. Do not add numbers or results.',
      'Use only screens and art from the green version. Nothing from the pink version except the palette collage.',
      'Logo file is in (logo.webp). The RAFI wordmark option stays available in the code.',
      'Feed (09) and vote (10) are shown as a mock-up with sample data (caption under them). Real data goes in a separate section later, only with enough active users.',
      'After the first month: update with verified numbers only (sign-ups, votes, posts, retention, user feedback)'
    ]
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
    id: 'law-banner', n: '04', type: 'B', size: 'S', single: true, cats: ['digital'], services: [],
    title: 'Traffic law office · Banner set',
    label: 'Digital · Banner · Desktop & mobile',
    desc: 'באנר מתחלף למשרד עורכי הדין אברהם ג׳אן, שרץ באתר המשפטי פוסטה.',
    lead: 'באנר מתחלף למשרד עורכי הדין אברהם ג׳אן, שרץ באתר המשפטי פוסטה, בשני פורמטים: דסקטופ ומובייל.',
    sections: [
      { h: 'THE IDEA', text: 'שני פריימים, שני תפקידים. הראשון בונה אמון: ניסיון ותחומי התמחות בדיני תעבורה. השני מביא חדשות: סניף חדש באשדוד, ומספר טלפון לפנייה.' },
      { h: 'DESIGN DECISION', text: 'מובייל הוא לא גרסה מוקטנת. לכל פורמט נבנתה קומפוזיציה משלו, כדי שהכותרת תישאר הדבר הראשון שקוראים גם במסך קטן.', layout: 'panel', bg: '#1C1F21', images: [
        { src: 'assets/projects/law-banner/desktop.gif', alt: 'הבאנר בגרסת דסקטופ, שני פריימים מתחלפים', width: 'l' },
        { src: 'assets/projects/law-banner/mobile.gif', alt: 'הבאנר בגרסת מובייל, שני פריימים מתחלפים', width: 's' } ] }
    ],
    cover: { src: 'assets/projects/law-banner/tile-mobile-1.webp', alt: 'פריים ראשון של הבאנר, מובייל', fit: 'contain' },
    hero: { src: 'assets/projects/law-banner/tile-desktop-1.webp', alt: 'פריים ראשון של הבאנר, דסקטופ', fit: 'contain' },
    // SINGLES lightbox: the work itself, one view per format (the first one opens)
    lightbox: [
      { label: 'DESKTOP 1000×300', src: 'assets/projects/law-banner/desktop.gif', alt: 'הבאנר בגרסת דסקטופ, שני פריימים מתחלפים', w: 1000, h: 300 },
      { label: 'MOBILE 320×200', src: 'assets/projects/law-banner/mobile.gif', alt: 'הבאנר בגרסת מובייל, שני פריימים מתחלפים', w: 320, h: 200 }
    ],
    caption: 'באנר מתחלף למשרד עורכי הדין אברהם ג׳אן, באתר המשפטי פוסטה.',
    facts: [
      { k: 'CLIENT', v: 'אברהם ג׳אן' },
      { k: 'PLACEMENT', v: 'פוסטה' },
      { k: 'FORMATS', v: 'Desktop 1000×300 · Mobile 320×200' }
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
    notes: ['Client approved showing the banner']
  },

  {
    id: 'door-sticker', n: '05', type: 'B', size: 'S', single: true, cats: ['print'], services: [5],
    title: 'Traffic law office · Door sticker',
    label: 'Print · Glass sticker · On site',
    desc: 'מדבקת זכוכית לדלת הסניף החדש של משרד עורכי הדין אברהם ג׳אן באשדוד.',
    caption: 'מדבקת זכוכית לדלת הסניף החדש של משרד עורכי הדין אברהם ג׳אן באשדוד: הדמיה, קובץ לדפוס לפי מידות הדלת, והדבקה במקום.',
    cover: { src: 'assets/projects/door-sticker/cover.webp', alt: 'דלת הזכוכית של הסניף באשדוד עם המדבקה: סניף אשדוד, אברהם ג׳אן, משרד עורכי דין' },
    // SINGLES lightbox: the result on site first, then the door before, then the mock-up with print sizes
    lightbox: [
      { label: 'ON SITE', src: 'assets/projects/door-sticker/final.webp', alt: 'הדלת עם המדבקה אחרי ההדבקה: שמות עורכי הדין, טלפון ותחומי העיסוק', w: 1200, h: 1600 },
      { label: 'BEFORE', src: 'assets/projects/door-sticker/before.webp', alt: 'דלת הזכוכית לפני המדבקה', w: 1200, h: 1600 },
      { label: 'MOCK-UP · PRINT SIZES', src: 'assets/projects/door-sticker/mockup.webp', alt: 'קובץ המדבקה עם המידות לדפוס: 83.5 על 112.3 ס״מ, ולצידו הדמיה על הדלת', w: 2200, h: 1367 }
    ],
    deliverables: ['Glass door sticker 83.5×112.3 cm', 'Mock-up on the door', 'Print file', 'Installation on site'],
    client: 'אברהם ג׳אן',
    notes: ['Same client as the banner set. MAZE designed options, the client chose one, MAZE sent it to print and installed it herself.']
  }
];

/* Instagram strip (currently not shown on the page; it comes back with 9+ posts).
   profile: your Instagram profile picture.  posts: [{ img: 'assets/instagram/01.webp', alt: '...' }] */
window.MAZE_INSTAGRAM = {
  profile: 'assets/instagram/profile.webp',
  posts: []
};
