(function () {
  "use strict";

  const STORAGE_KEY = "orlum_lang";

  const LANGUAGES = [
    { code: "en", badge: "EN", native: "English", region: "Global", group: "intl" },
    { code: "lv", badge: "LV", native: "Latviešu", region: "Latvija", group: "baltic" },
    { code: "lt", badge: "LT", native: "Lietuvių", region: "Lietuva", group: "baltic" },
    { code: "et", badge: "EE", native: "Eesti", region: "Eesti", group: "baltic" },
    { code: "sv", badge: "SE", native: "Svenska", region: "Sverige", group: "nordic" },
    { code: "nb", badge: "NO", native: "Norsk", region: "Norge", group: "nordic" },
    { code: "da", badge: "DK", native: "Dansk", region: "Danmark", group: "nordic" },
    { code: "fi", badge: "FI", native: "Suomi", region: "Suomi", group: "nordic" },
    { code: "is", badge: "IS", native: "Íslenska", region: "Ísland", group: "nordic" }
  ];

  const VALID_CODES = new Set(LANGUAGES.map((l) => l.code));

  const GROUP_LABELS = {
    en: { intl: "International", baltic: "Baltic", nordic: "Nordic", label: "Language" },
    lv: { intl: "Starptautiskā", baltic: "Baltija", nordic: "Ziemeļvalstis", label: "Valoda" },
    lt: { intl: "Tarptautinė", baltic: "Baltijos šalys", nordic: "Šiaurės šalys", label: "Kalba" },
    et: { intl: "Rahvusvaheline", baltic: "Baltimaad", nordic: "Põhjamaad", label: "Keel" },
    sv: { intl: "Internationell", baltic: "Baltikum", nordic: "Norden", label: "Språk" },
    nb: { intl: "Internasjonal", baltic: "Baltikum", nordic: "Norden", label: "Språk" },
    da: { intl: "International", baltic: "Baltikum", nordic: "Norden", label: "Sprog" },
    fi: { intl: "Kansainvälinen", baltic: "Baltia", nordic: "Pohjoismaat", label: "Kieli" },
    is: { intl: "Alþjóðlegt", baltic: "Eystrasaltslönd", nordic: "Norðurlönd", label: "Tungumál" }
  };

  const DICT = {
    en: {
      // Shared Nav & Footer
      "nav.home": "Home",
      "nav.about": "About",
      "nav.collections": "Collections",
      "nav.passport": "Passport",
      "nav.gifts": "Gifts",
      "nav.cta": "Private Viewing",
      "nav.admin": "Atelier Admin",
      "nav.openMenu": "Open menu",
      "nav.closeMenu": "Close menu",
      "footer.privacy": "Privacy",
      "footer.terms": "Terms",
      "footer.origin": "Riga, Latvia · 9 Pieces Per Annum",
      "footer.originShort": "Riga · Latvia · © 2026",
      "footer.impressum": "Impressum (LV)",
      "footer.privacyGdpr": "Privacy & GDPR",
      "footer.acquisitionTerms": "Acquisition Terms",
      "footer.cookies": "Cookies",
      "footer.warranty": "CE & Provenance",
      "footer.adminLogin": "Atelier Admin Login",
      "mobile.foot": "Riga · Latvia · atelier@orlum.lv",
      "mobile.origin": "Riga · Latvia",

      // Gifts Page
      "gifts.title": "Gifts & Sample Coffer — ORLUM · Riga Atelier",
      "gifts.hero.kicker": "Atelier Gifting · Riga",
      "gifts.hero.title": "Give a Living<br />Work of Art.",
      "gifts.hero.lead": "Whether marking a new home, an architectural milestone, or a private collection, ORLUM gifts arrive in hand-finished smoked oak and wax-sealed cotton paper — never generic packaging.",
      "gifts.hero.cta": "Arrange a Gift →",
      "gifts.tiers.kicker": "Three Gifting Formats",
      "gifts.tiers.title": "Curated for Collectors & New Spaces.",
      "gifts.t1.num": "01 · Tactile Preview",
      "gifts.t1.title": "The Timber Sample Coffer",
      "gifts.t1.desc": "A smoked-oak presentation box lined in raw Belgian linen holding hand-waxed blocks of bog oak, silver birch, and Baltic ash, solid brushed brass hardware, and beeswax care balm. Full €120 value is credited toward any luminaire.",
      "gifts.t1.price": "€120 · EU Courier",
      "gifts.t2.num": "02 · Wood-Bound Folio",
      "gifts.t2.title": "Private Commission Certificate",
      "gifts.t2.desc": "Issued inside our real smoked-oak & archival cotton paper folio sealed with bronze wax. Lets the recipient choose their own 1-of-1 piece from Winter 2026 or reserve first preview of Autumn 2026 with custom cord drop.",
      "gifts.t2.price": "From €1,450",
      "gifts.t3.num": "03 · Bespoke Dedication",
      "gifts.t3.title": "Brass Engraving & Crating",
      "gifts.t3.desc": "Complimentary with any gifted luminaire: private initials or date discreetly engraved on the reverse of the solid brass serial plate, handwritten cotton note, and scheduled insured white-glove delivery.",
      "gifts.t3.price": "Complimentary",
      "gifts.select": "Select →",
      "gifts.form.kicker": "Atelier Gift Desk",
      "gifts.form.title": "Prepare a Private Gift Dispatch",
      "gifts.form.lead": "Our Riga studio responds within 24 hours with dispatch timing, custom wax-sealed wording proof, and direct invoice — delivered across the EU within 4 business days for Coffers and Certificates.",
      "gifts.form.format": "Gift Format",
      "gifts.form.opt1": "Timber Sample Coffer (€120 · Credited)",
      "gifts.form.opt2": "Private Commission Certificate (From €1,450)",
      "gifts.form.opt3": "Gifted Luminaire + Private Brass Engraving",
      "gifts.form.senderName": "Your Name",
      "gifts.form.senderNamePh": "Full name",
      "gifts.form.senderEmail": "Your Email",
      "gifts.form.senderEmailPh": "name@domain.com",
      "gifts.form.recipientName": "Recipient Name",
      "gifts.form.recipientNamePh": "Optional",
      "gifts.form.deliveryCity": "Delivery City & Country",
      "gifts.form.deliveryCityPh": "e.g. Riga, Latvia / Stockholm",
      "gifts.form.note": "Dedication Note or Engraving Date",
      "gifts.form.notePh": "Handwritten cotton card message or date to engrave on the brass plate",
      "gifts.form.submit": "Request Private Gift Dossier",
      "gifts.form.confirmTitle": "Gift request noted for {name}.",
      "gifts.form.confirmBody": "{opt} — our Riga studio will write to {email} within 24 hours.",
      "gifts.form.confirmMail": "Send directly via email →",

      // About Page
      "about.title": "About — ORLUM · Riga Atelier",
      "about.hero.kicker": "Riga Atelier · Founded in Latvia",
      "about.hero.title": "Born From Latvian Storms.<br />Shaped by Hand in Riga.",
      "about.hero.sub": "ORLUM creates architectural 1-of-1 luminaires from wind-felled bog oak, silver birch, and Baltic ash — transforming rare forest silhouettes into quiet 2700K light sculptures.",
      "about.phil.kicker": "Our Philosophy",
      "about.phil.title": "We never cut a living tree.<br />Nature draws the first line.",
      "about.phil.p1": "Every winter across the Gauja ravines, Ķemeri peatlands, and Kurzeme coast, Baltic gales bring down branches shaped by more than a century of wind, frost, and northern light. We walk these sanctuaries on foot and select only nine pieces a year.",
      "about.phil.p2": "In the known universe, gold and diamonds are forged across billions of stars — yet wood exists only on one living planet. Each ORLUM luminaire honors that rarity by preserving the exact curve nature grew, pairing it exclusively with certified European electrical craft.",
      "about.m1": "Annual 1-of-1 Editions",
      "about.m2": "Slow Natural Air-Cure",
      "about.m3": "CRI 97+ Warm Optics",
      "about.m4": "Wood-Bound Passport",
      "about.studio.kicker": "Inside the Studio",
      "about.studio.title": "Eighteen Months From Forest to Light.",
      "about.cap1a": "Riga Curing Vault",
      "about.cap1b": "Natural Moisture Equilibration",
      "about.cap2a": "Gauja Sanctuary",
      "about.s1.num": "01 · Salvage",
      "about.s1.title": "Storm Recovery",
      "about.s1.desc": "Every bough is GPS-logged on the forest floor across five protected Latvian sanctuaries — never felled, never milled to a template.",
      "about.s2.num": "02 · Rest",
      "about.s2.title": "18-Month Cure",
      "about.s2.desc": "Timber rests in our climate-balanced Riga studio until internal tension settles, preserving every natural fissure and satin ring.",
      "about.s3.num": "03 · Precision",
      "about.s3.title": "Hollow & Wire",
      "about.s3.desc": "Each limb is hand-carved to conceal optical-silicone LED channels and finished solely with pure Baltic beeswax and botanical oils.",
      "about.s4.num": "04 · Registry",
      "about.s4.title": "Passport & Crate",
      "about.s4.desc": "Signed with an embossed leather 1-of-1 badge, real wood-bound archival passport, and dispatched in an insured ISPM-15 timber crate.",
      "about.makers.kicker": "Zero Generic Parts",
      "about.makers.title": "Only Certified European Craft, Wire to Bulb.",
      "about.makers.copy": "Every unseen component inside an ORLUM luminaire is selected from Europe’s finest lighting engineers and documented by name inside your physical wood-bound passport.",
      "about.mk1": "Braided Wire",
      "about.mk2": "Light Source",
      "about.mk3": "LED Driver",
      "about.mk4": "Identity",
      "about.close.kicker": "Winter 2026 Vault",
      "about.close.title": "Explore the Current 1-of-1 Editions",
      "about.close.sub": "Request a 48-hour private hold or schedule a studio viewing in Riga.",
      "about.close.btn1": "View Collections",
      "about.close.btn2": "Sample Coffer & Gifts",

      // Collections Page
      "col.title": "Collections — ORLUM · Riga Atelier",
      "col.kicker": "Seasonal Archive & Live Vault",
      "col.heading": "Collections",
      "col.intro": "ORLUM releases strictly numbered seasonal editions as timber completes its 18-month natural cure in Riga. Once an edition is acquired, its silhouette never repeats.",
      "col.pill": "Collection 01 · Live Now",
      "col.edName": "Winter 2026<br />First Solstice Vault",
      "col.edDesc": "Nine 1-of-1 luminaires harvested from wind-felled silver birch, bog oak, and Baltic ash across Gauja, Ķemeri, and Vidzeme. Each piece ships with its real-wood passport and stitched leather badge.",
      "col.meta1": "09 Editions",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48h Private Hold",
      "col.fAll": "All",
      "col.fHang": "Hanging Lights",
      "col.fWall": "Wall Installations",
      "col.fTable": "Table Art",
      "col.countSuffix": "Pieces · Winter 2026",
      "col.viewPiece": "View Edition →",
      "col.upKicker": "In Curing · Riga Studio",
      "col.upTitle": "Upcoming Collections",
      "col.upNote": "Timber currently resting in our Riga studio. Join the private preview ledger to receive grain photographs 72 hours before public release.",
      "col.c2Badge": "Collection 02 · Autumn 2026 · Coming Soon",
      "col.c2Name": "Burl",
      "col.c2Desc": "Rare swirling birch and alder burl formations salvaged from ancient Vidzeme and Latgale woodlands. Sculpted to reveal labyrinthine grain rings with concealed 2700K warm illumination.",
      "col.c3Badge": "Collection 03 · Winter 2027 · Coming Soon",
      "col.c3Name": "Ash & Amber",
      "col.c3Desc": "Six salt-weathered Baltic ash monoliths recovered near Cape Kolka & Slītere. Deep charred fissures paired with flush 2700K amber optical slits.",
      "col.waitPh1": "Your email for 72h early access",
      "col.waitPh2": "Your email for private preview",
      "col.notifyBtn": "Notify Me",
      "col.waitThanks": "Registered {email} for {edition} 72-hour private preview.",

      // Home / Landing Page (kudra-landing.html)
      "home.title": "ORLUM — 1-of-1 Sculptural Timber Lighting | Riga, Latvia",
      "home.hero.eyebrow": "Sculptural Timber Lighting · Riga, Latvia",
      "home.hero.title": "Living Timber,<br /><em>Carved into Light</em>",
      "home.hero.sub": "Nine 1-of-1 luminaires per annum — salvaged Latvian bog oak and silver birch, hand-hollowed for warm 2700K illumination.",
      "home.hero.cta": "Explore the Editions",
      "home.hero.scroll": "Scroll",
      "home.craft.eyebrow": "Atelier Process · Four Quiet Stages",
      "home.craft.title": "From Wind-Felled Bough<br />to <em>Numbered Luminaire</em>",
      "home.craft.lead": "Every piece follows the natural gesture of a single fallen limb. Nothing is bent, replicated, or rushed — one winter harvest yields nine signed editions.",
      "home.c1.title": "Wind-Felled Timber",
      "home.c1.desc": "Gathered after winter storms across Gauja, Vidzeme, and Daugava sanctuaries. No living tree is ever cut.",
      "home.c2.title": "18-Month Seasoning",
      "home.c2.desc": "Slow air-curing in our Riga studio stabilizes the heartwood before hand-brushing and sealing in raw Latvian beeswax.",
      "home.c3.title": "Hollowed 2700K Light",
      "home.c3.desc": "Precision-carved channels recess CRI 98 optical LEDs or hand-blown amber filament glass directly inside the timber cleft.",
      "home.c4.title": "Brass Serial & CE",
      "home.c4.desc": "Tested to EN 60598 low-voltage standards with optional DALI dimming, finished with an engraved 1-of-1 brass plate.",
      "home.cat.eyebrow": "Three Architectural Forms",
      "home.cat.title": "Ceiling, Wall & <em>Table</em>",
      "home.cat.note": "Select a lighting family to jump straight to its available 1-of-1 pieces and tailor cord drop or dimming.",
      "home.cat1.idx": "01 · Suspended",
      "home.cat1.title": "Ceiling Lamps",
      "home.cat1.desc": "Floating timber canopies for dining tables, islands, and double-height halls.",
      "home.cat2.idx": "02 · Architectural",
      "home.cat2.title": "Wall Lamps",
      "home.cat2.desc": "Sculptural wall reliefs casting a soft 2700K halo across lime plaster and stone.",
      "home.cat3.idx": "03 · Intimate",
      "home.cat3.title": "Table Lamps",
      "home.cat3.desc": "Bog-oak root sculptures and bedside monoliths glowing gently at dusk.",
      "home.cat.view": "View →",
      "home.cat.editions": "{count} Editions · From {price}",
      "home.gal.eyebrow": "In the Space · Interior Studies",
      "home.gal.title": "How Living Timber<br /><em>Holds a Room</em>",
      "home.st1.title": "The Quiet Dining Table",
      "home.st1.place": "Jūrmala · Ceiling",
      "home.st1.text": "A 115 cm Gauja bough hovers over raw oak, washing the evening table in glare-free 2700K warmth while leaving the room beyond in calm shadow.",
      "home.st2.title": "Shadow on Lime Plaster",
      "home.st2.place": "Riga Quiet Centre · Wall",
      "home.st2.text": "Mounted flush against hand-troweled clay plaster, a single amber cleft turns a narrow passage into an evening gallery.",
      "home.st3.title": "Dusk in the Study",
      "home.st3.place": "Sigulda · Table",
      "home.st3.text": "Carved from a storm-lifted bog oak root, the table piece rests on linen and stone like a quiet ember at nightfall.",
      "home.st4.title": "Winter Light, Held Indoors",
      "home.st4.place": "Vidzeme Sanctuary · Atelier",
      "home.st4.text": "Natural bark fissures and hand-rubbed beeswax soften the light into the exact golden hue of a Baltic autumn dusk.",
      "home.vault.eyebrow": "Annual Vault · Individual Editions",
      "home.vault.title": "Each Piece, <em>Individually</em>",
      "home.tab.all": "All",
      "home.tab.ceiling": "Ceiling",
      "home.tab.wall": "Wall",
      "home.tab.table": "Table",
      "home.tab.saved": "Saved",
      "home.empty": "No luminaires in this view yet.",
      "home.reserve": "Reserve 1 of 1",
      "home.portfolio": "Portfolio",
      "home.holdBtn": "Request 48h Private Hold",
      "home.close": "Close",
      "home.zoom": "Zoom"
    },

    lv: {
      "nav.home": "Sākums",
      "nav.about": "Par mums",
      "nav.collections": "Kolekcijas",
      "nav.passport": "Pase",
      "nav.gifts": "Dāvanas",
      "nav.cta": "Privāta apskate",
      "nav.admin": "Darbnīcas admin",
      "nav.openMenu": "Atvērt izvēlni",
      "nav.closeMenu": "Aizvērt izvēlni",
      "footer.privacy": "Privātums",
      "footer.terms": "Noteikumi",
      "footer.origin": "Rīga, Latvija · 9 eksemplāri gadā",
      "footer.originShort": "Rīga · Latvija · © 2026",
      "footer.impressum": "Rekvizīti (LV)",
      "footer.privacyGdpr": "Privātums un VDAR",
      "footer.acquisitionTerms": "Iegādes noteikumi",
      "footer.cookies": "Sīkdatnes",
      "footer.warranty": "CE un izcelsme",
      "footer.adminLogin": "Darbnīcas pieslēgšanās",
      "mobile.foot": "Rīga · Latvija · atelier@orlum.lv",
      "mobile.origin": "Rīga · Latvija",

      "gifts.title": "Dāvanas un paraugu lādīte — ORLUM · Rīgas darbnīca",
      "gifts.hero.kicker": "Darbnīcas dāvanas · Rīga",
      "gifts.hero.title": "Uzdāviniet dzīvu<br />mākslas darbu.",
      "gifts.hero.lead": "Jaunas mājas, arhitektūras jubilejas vai privātas kolekcijas godināšanai — ORLUM dāvanas tiek pasniegtas ar rokām apstrādātā kūpinātā ozola kārbā un ar vasku aizzīmogotā kokvilnas papīrā, nekad standarta iepakojumā.",
      "gifts.hero.cta": "Noformēt dāvanu →",
      "gifts.tiers.kicker": "Trīs dāvanu formāti",
      "gifts.tiers.title": "Radīts kolekcionāriem un jaunām telpām.",
      "gifts.t1.num": "01 · Taktils priekšstats",
      "gifts.t1.title": "Koksnes paraugu lādīte",
      "gifts.t1.desc": "Kūpināta ozola prezentācijas lādīte ar nebalināta Beļģijas lina oderējumu, kurā ievietoti ar rokām vaskoti purva ozola, āra bērza un Baltijas oša paraugi, matēta misiņa furnitūra un bišu vaska balzams. Visa €120 vērtība tiek ieskaitīta jebkura gaismekļa iegādē.",
      "gifts.t1.price": "€120 · ES kurjers",
      "gifts.t2.num": "02 · Koka vāku mape",
      "gifts.t2.title": "Privāta pasūtījuma sertifikāts",
      "gifts.t2.desc": "Iesniegts īsta kūpināta ozola un arhīva kokvilnas papīra mapē ar bronzas vaska zīmogu. Saņēmējs var izvēlēties savu 1-no-1 eksemplāru no 2026. gada ziemas kolekcijas vai rezervēt pirmsapskati 2026. gada rudenim ar individuālu vada garumu.",
      "gifts.t2.price": "No €1 450",
      "gifts.t3.num": "03 · Personisks veltījums",
      "gifts.t3.title": "Misiņa gravējums un piegāde",
      "gifts.t3.desc": "Bez maksas pie jebkura dāvināta gaismekļa: diskrēti iegravēti iniciāļi vai datums uz masīva misiņa sērijas plāksnītes, ar roku rakstīta kokvilnas kartīte un apdrošināta balto cimdu piegāde.",
      "gifts.t3.price": "Iekļauts dāvanā",
      "gifts.select": "Izvēlēties →",
      "gifts.form.kicker": "Darbnīcas dāvanu birojs",
      "gifts.form.title": "Sagatavot privātu dāvanas sūtījumu",
      "gifts.form.lead": "Mūsu Rīgas studija atbild 24 stundu laikā ar nosūtīšanas laiku, personalizēta vaska zīmoga teksta uzmetumu un rēķinu — paraugu lādītes un sertifikāti visā ES tiek piegādāti 4 darba dienu laikā.",
      "gifts.form.format": "Dāvanas formāts",
      "gifts.form.opt1": "Koksnes paraugu lādīte (€120 · Ieskaitīta iegādē)",
      "gifts.form.opt2": "Privāta pasūtījuma sertifikāts (No €1 450)",
      "gifts.form.opt3": "Dāvināts gaismeklis + misiņa gravējums",
      "gifts.form.senderName": "Jūsu vārds",
      "gifts.form.senderNamePh": "Vārds, uzvārds",
      "gifts.form.senderEmail": "Jūsu e-pasts",
      "gifts.form.senderEmailPh": "vards@domens.lv",
      "gifts.form.recipientName": "Saņēmēja vārds",
      "gifts.form.recipientNamePh": "Neobligāti",
      "gifts.form.deliveryCity": "Piegādes pilsēta un valsts",
      "gifts.form.deliveryCityPh": "piem., Rīga, Latvija / Stokholma",
      "gifts.form.note": "Veltījuma teksts vai gravēšanas datums",
      "gifts.form.notePh": "Ar roku rakstāms novēlējums kokvilnas kartītē vai datums gravējumam",
      "gifts.form.submit": "Pieprasīt dāvanas dosjē",
      "gifts.form.confirmTitle": "Dāvanas pieprasījums reģistrēts: {name}.",
      "gifts.form.confirmBody": "{opt} — mūsu Rīgas studija sazināsies pa e-pastu {email} 24 stundu laikā.",
      "gifts.form.confirmMail": "Rakstīt tieši e-pastā →",

      "about.title": "Par mums — ORLUM · Rīgas darbnīca",
      "about.hero.kicker": "Rīgas darbnīca · Dibināta Latvijā",
      "about.hero.title": "Dzimuši Latvijas vētrās.<br />Veidoti ar rokām Rīgā.",
      "about.hero.sub": "ORLUM rada arhitektoniskus 1-no-1 gaismekļus no vēja nogāzta purva ozola, āra bērza un Baltijas oša — pārvēršot retas meža siluetu līnijas klusās 2700K gaismas skulptūrās.",
      "about.phil.kicker": "Mūsu filozofija",
      "about.phil.title": "Mēs nekad necērtam dzīvu koku.<br />Pirmo līniju zīmē daba.",
      "about.phil.p1": "Katru ziemu Gaujas senlejā, Ķemeru purvos un Kurzemes piekrastē Baltijas vētras nogāž zarus, kurus vairāk nekā gadsimtu veidojis vējš, sals un ziemeļu gaisma. Mēs apstaigājam šīs dabas teritorijas kājām un atlasām tikai deviņus eksemplārus gadā.",
      "about.phil.p2": "Zināmajā Visumā zelts un dimanti rodas miljardos zvaigžņu, bet koks pastāv tikai uz vienas dzīvas planētas. Katrs ORLUM gaismeklis godina šo retumu, saglabājot tieši to izliekumu, kādu izaudzējusi daba, un savienojot to ar sertificētu Eiropas elektrotehniku.",
      "about.m1": "1-no-1 eksemplāri gadā",
      "about.m2": "Lēna dabiska žāvēšana",
      "about.m3": "CRI 97+ siltā optika",
      "about.m4": "Koka vāku pase",
      "about.studio.kicker": "Darbnīcas iekšienē",
      "about.studio.title": "Astoņpadsmit mēneši no meža līdz gaismai.",
      "about.cap1a": "Rīgas žāvēšanas glabātuve",
      "about.cap1b": "Dabiska mitruma līdzsvarošana",
      "about.cap2a": "Gaujas dabas liegums",
      "about.s1.num": "01 · Atlase",
      "about.s1.title": "Vējgāžu glābšana",
      "about.s1.desc": "Katrs zars tiek fiksēts ar GPS koordinātām piecās aizsargājamās Latvijas teritorijās — nekad netiek cirsts un nekad frēzēts pēc šablona.",
      "about.s2.num": "02 · Miers",
      "about.s2.title": "18 mēnešu žāvēšana",
      "about.s2.desc": "Koksne atpūšas mūsu Rīgas studijā ar kontrolētu mikroklimatu, līdz iekšējais spriegums norimst, saglabājot ikvienu dabisko plaisu.",
      "about.s3.num": "03 · Precizitāte",
      "about.s3.title": "Izdobšana un vadi",
      "about.s3.desc": "Katrs stumbrs tiek ar rokām izdobts optiskā silikona LED kanāliem un apstrādāts vienīgi ar tīru Baltijas bišu vasku un augu eļļām.",
      "about.s4.num": "04 · Reģistrs",
      "about.s4.title": "Pase un transporta kaste",
      "about.s4.desc": "Parakstīts ar iespiestu ādas 1-no-1 zīmi, īsta koka vāku pasi un nosūtīts apdrošinātā ISPM-15 koka kastē.",
      "about.makers.kicker": "Nekādu masu detaļu",
      "about.makers.title": "Tikai sertificēta Eiropas meistarība no vada līdz spuldzei.",
      "about.makers.copy": "Ikviena neredzamā sastāvdaļa ORLUM gaismeklī izvēlēta pie Eiropas labākajiem apgaismojuma inženieriem un dokumentēta jūsu fiziskajā koka pasē.",
      "about.mk1": "Pītais vads",
      "about.mk2": "Gaismas avots",
      "about.mk3": "LED barošanas bloks",
      "about.mk4": "Identitāte",
      "about.close.kicker": "Ziemas 2026 kolekcija",
      "about.close.title": "Iepazīstiet pašreizējos 1-no-1 eksemplārus",
      "about.close.sub": "Pieprasiet 48 stundu privātu rezervāciju vai piesakiet studijas apskati Rīgā.",
      "about.close.btn1": "Skatīt kolekcijas",
      "about.close.btn2": "Paraugu lādīte un dāvanas",

      "col.title": "Kolekcijas — ORLUM · Rīgas darbnīca",
      "col.kicker": "Sezonas arhīvs un kolekcija",
      "col.heading": "Kolekcijas",
      "col.intro": "ORLUM izdod stingri numurētas sezonas kolekcijas, kad koksne pabeidz 18 mēnešu dabisko žāvēšanu Rīgā. Kad eksemplārs ir iegādāts, tā siluets nekad neatkārtojas.",
      "col.pill": "01. kolekcija · Pieejama tagad",
      "col.edName": "Ziema 2026<br />Pirmā saulgriežu kolekcija",
      "col.edDesc": "Deviņi 1-no-1 gaismekļi no vēja nogāzta āra bērza, purva ozola un Baltijas oša Gaujā, Ķemeros un Vidzemē. Katrs darbs tiek piegādāts ar koka pasi un šūtu ādas zīmi.",
      "col.meta1": "09 eksemplāri",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 h privāta rezervācija",
      "col.fAll": "Visi",
      "col.fHang": "Piekaramie gaismekļi",
      "col.fWall": "Sienas instalācijas",
      "col.fTable": "Galda māksla",
      "col.countSuffix": "eksemplāri · Ziema 2026",
      "col.viewPiece": "Skatīt eksemplāru →",
      "col.upKicker": "Žāvēšanā · Rīgas studija",
      "col.upTitle": "Gaidāmās kolekcijas",
      "col.upNote": "Koksne šobrīd atpūšas mūsu Rīgas studijā. Pievienojieties privātajam sarakstam, lai saņemtu tekstūras fotogrāfijas 72 stundas pirms publiskās izlaišanas.",
      "col.c2Badge": "02. kolekcija · Rudens 2026 · Drīzumā",
      "col.c2Name": "Māzurs (Burl)",
      "col.c2Desc": "Reti bērza un alkšņa māzuru veidojumi no senajiem Vidzemes un Latgales mežiem. Izgrebti, lai atklātu viļņoto šķiedras rakstu ar apslēptu 2700K silto gaismu.",
      "col.c3Badge": "03. kolekcija · Ziema 2027 · Drīzumā",
      "col.c3Name": "Osis un dzintars",
      "col.c3Desc": "Seši sāļā jūras vēja rūdīti Baltijas oša monolīti no Kolkasraga un Slīteres. Dziļas apdedzinātas plaisas ar iebūvētām 2700K dzintara gaismas spraugām.",
      "col.waitPh1": "Jūsu e-pasts 72 h agrīnai piekļuvei",
      "col.waitPh2": "Jūsu e-pasts privātai pirmsapskatei",
      "col.notifyBtn": "Paziņot man",
      "col.waitThanks": "E-pasts {email} reģistrēts {edition} 72 h privātajai pirmsapskatei.",

      "home.title": "ORLUM — 1-no-1 skulpturāli koka gaismekļi | Rīga, Latvija",
      "home.hero.eyebrow": "Skulpturāls koka apgaismojums · Rīga, Latvija",
      "home.hero.title": "Dzīva koksne,<br /><em>izgrebta gaismā</em>",
      "home.hero.sub": "Deviņi 1-no-1 gaismekļi gadā — glābts Latvijas purva ozols un āra bērzs, ar rokām izdobts siltai 2700K gaismai.",
      "home.hero.cta": "Iepazīt kolekciju",
      "home.hero.scroll": "Ritināt",
      "home.craft.eyebrow": "Darbnīcas process · Četri klusi posmi",
      "home.craft.title": "No vēja nogāzta zara<br />līdz <em>numurētam gaismeklim</em>",
      "home.craft.lead": "Katrs darbs seko viena krituša zara dabiskajam žestam. Nekas netiek liekts, kopēts vai steidzināts — viena ziemas raža dod deviņus parakstītus eksemplārus.",
      "home.c1.title": "Vēja nogāzta koksne",
      "home.c1.desc": "Savākta pēc ziemas vētrām Gaujas, Vidzemes un Daugavas dabas teritorijās. Nevienu dzīvu koku nekad necērt.",
      "home.c2.title": "18 mēnešu žāvēšana",
      "home.c2.desc": "Lēna gaisa žāvēšana mūsu Rīgas studijā stabilizē koksnes kodolu pirms birstēšanas un apstrādes ar tīru Latvijas bišu vasku.",
      "home.c3.title": "Izdobta 2700K gaisma",
      "home.c3.desc": "Precīzi izgrebti kanāli paslēpj CRI 98 optiskās LED diodes vai pūsta dzintara stikla spuldzes tieši koksnes plaisā.",
      "home.c4.title": "Misiņa sērija un CE",
      "home.c4.desc": "Testēts atbilstoši EN 60598 standartiem ar DALI aptumšošanas iespēju un iegravētu 1-no-1 misiņa plāksnīti.",
      "home.cat.eyebrow": "Trīs arhitektoniskas formas",
      "home.cat.title": "Griestu, sienas un <em>galda</em>",
      "home.cat.note": "Izvēlieties gaismekļu saimi, lai uzreiz apskatītu pieejamos 1-no-1 eksemplārus un pielāgotu vada garumu vai aptumšošanu.",
      "home.cat1.idx": "01 · Piekaramie",
      "home.cat1.title": "Griestu gaismekļi",
      "home.cat1.desc": "Peldoši koka vainagi ēdamgaldiem, virtuves salām un augstām zālēm.",
      "home.cat2.idx": "02 · Arhitektoniskie",
      "home.cat2.title": "Sienas gaismekļi",
      "home.cat2.desc": "Skulpturāli sienas reljefi, kas met maigu 2700K oreolu pār kaļķa apmetumu un akmeni.",
      "home.cat3.idx": "03 · Intīmie",
      "home.cat3.title": "Galda gaismekļi",
      "home.cat3.desc": "Purva ozola sakņu skulptūras un naktsgaldiņa monolīti, kas krēslā klusi kvēlo.",
      "home.cat.view": "Skatīt →",
      "home.cat.editions": "{count} eksemplāri · No {price}",
      "home.gal.eyebrow": "Telpā · Interjera studijas",
      "home.gal.title": "Kā dzīva koksne<br /><em>notur telpu</em>",
      "home.st1.title": "Klusais ēdamgalds",
      "home.st1.place": "Jūrmala · Griestu",
      "home.st1.text": "115 cm garš Gaujas zars planē virs neapstrādāta ozola galda, piepildot vakaru ar 2700K siltumu bez apžilbināšanas.",
      "home.st2.title": "Ēna uz kaļķa apmetuma",
      "home.st2.place": "Rīgas Klusais centrs · Sienas",
      "home.st2.text": "Piestiprināts cieši pie māla apmetuma, viens dzintara iegriezums pārvērš šauru gaiteni vakara galerijā.",
      "home.st3.title": "Krēsla kabinetā",
      "home.st3.place": "Sigulda · Galda",
      "home.st3.text": "Izgrebts no vētras paceltas purva ozola saknes, galda darbs uz lina un akmens kvēlo kā klusa ogle.",
      "home.st4.title": "Ziemas gaisma iekštelpās",
      "home.st4.place": "Vidzemes liegums · Darbnīca",
      "home.st4.text": "Dabiskās mizas rievas un ar roku ieberzēts bišu vasks mīkstina gaismu līdz Baltijas rudens krēslas zeltam.",
      "home.vault.eyebrow": "Gada glabātuve · Individuāli eksemplāri",
      "home.vault.title": "Katrs darbs — <em>individuāli</em>",
      "home.tab.all": "Visi",
      "home.tab.ceiling": "Griestu",
      "home.tab.wall": "Sienas",
      "home.tab.table": "Galda",
      "home.tab.saved": "Saglabātie",
      "home.empty": "Šajā skatā pašlaik nav gaismekļu.",
      "home.reserve": "Rezervēt 1 no 1",
      "home.portfolio": "Portfelis",
      "home.holdBtn": "Pieprasīt 48 h privātu rezervāciju",
      "home.close": "Aizvērt",
      "home.zoom": "Palielināt"
    },

    lt: {
      "nav.home": "Pradžia",
      "nav.about": "Apie mus",
      "nav.collections": "Kolekcijos",
      "nav.passport": "Pasas",
      "nav.gifts": "Dovanos",
      "nav.cta": "Privati peržiūra",
      "nav.admin": "Dirbtuvės admin",
      "nav.openMenu": "Atidaryti meniu",
      "nav.closeMenu": "Uždaryti meniu",
      "footer.privacy": "Privatumas",
      "footer.terms": "Sąlygos",
      "footer.origin": "Ryga, Latvija · 9 kūriniai per metus",
      "footer.originShort": "Ryga · Latvija · © 2026",
      "footer.impressum": "Rekvizitai (LV)",
      "footer.privacyGdpr": "Privatumas ir BDAR",
      "footer.acquisitionTerms": "Įsigijimo sąlygos",
      "footer.cookies": "Slapukai",
      "footer.warranty": "CE ir kilmė",
      "footer.adminLogin": "Dirbtuvės prisijungimas",
      "mobile.foot": "Ryga · Latvija · atelier@orlum.lv",
      "mobile.origin": "Ryga · Latvija",

      "gifts.title": "Dovanos ir pavyzdžių dėžutė — ORLUM · Rygos ateljė",
      "gifts.hero.kicker": "Ateljė dovanos · Ryga",
      "gifts.hero.title": "Padovanokite gyvą<br />meno kūrinį.",
      "gifts.hero.lead": "Naujiems namams, architektūrinei sukakčiai ar privačiai kolekcijai — ORLUM dovanos atkeliauja rankomis apdailintoje dūminio ąžuolo dėžutėje ir vašku antspauduotame medvilniniame popieriuje, niekada masinėje pakuotėje.",
      "gifts.hero.cta": "Užsakyti dovaną →",
      "gifts.tiers.kicker": "Trys dovanų formatai",
      "gifts.tiers.title": "Sukurta kolekcininkams ir naujoms erdvėms.",
      "gifts.t1.num": "01 · Taktilinė pažintis",
      "gifts.t1.title": "Medienos pavyzdžių dėžutė",
      "gifts.t1.desc": "Dūminio ąžuolo prezentacinė dėžutė su nebalinto belgiško lino pamušalu, rankomis vaškuotais pelkinio ąžuolo, karpotojo beržo ir Baltijos uosio pavyzdžiais, šlifuoto žalvario detalėmis ir bičių vaško balzamu. Visa €120 suma įskaitoma įsigyjant bet kurį šviestuvą.",
      "gifts.t1.price": "€120 · ES kurjeris",
      "gifts.t2.num": "02 · Medinių viršelių aplankas",
      "gifts.t2.title": "Privataus užsakymo sertifikatas",
      "gifts.t2.desc": "Įteikiamas tikro dūminio ąžuolo ir archyvinio medvilninio popieriaus aplanke su bronziniu vaško antspaudu. Gavėjas gali pasirinkti savo 1-iš-1 kūrinį iš 2026 m. žiemos kolekcijos arba rezervuoti 2026 m. rudens peržiūrą.",
      "gifts.t2.price": "Nuo €1 450",
      "gifts.t3.num": "03 · Asmeninė dedikacija",
      "gifts.t3.title": "Žalvario graviravimas ir pristatymas",
      "gifts.t3.desc": "Nemokamai prie kiekvieno dovanojamo šviestuvo: diskretiškai išgraviruoti inicialai ar data kitoje žalvarinės serijos lentelės pusėje, ranka rašytas atvirukas ir apdraustas pristatymas.",
      "gifts.t3.price": "Įtraukta nemokamai",
      "gifts.select": "Pasirinkti →",
      "gifts.form.kicker": "Ateljė dovanų skyrius",
      "gifts.form.title": "Paruošti privačią dovanos siuntą",
      "gifts.form.lead": "Mūsų Rygos studija atsakys per 24 valandas, pateiks išsiuntimo laiką, individualaus teksto maketą ir sąskaitą — dėžutės ir sertifikatai visoje ES pristatomi per 4 darbo dienas.",
      "gifts.form.format": "Dovanos formatas",
      "gifts.form.opt1": "Medienos pavyzdžių dėžutė (€120 · Įskaitoma)",
      "gifts.form.opt2": "Privataus užsakymo sertifikatas (Nuo €1 450)",
      "gifts.form.opt3": "Dovanotas šviestuvas + žalvario graviravimas",
      "gifts.form.senderName": "Jūsų vardas",
      "gifts.form.senderNamePh": "Vardas, pavardė",
      "gifts.form.senderEmail": "Jūsų el. paštas",
      "gifts.form.senderEmailPh": "vardas@domenas.lt",
      "gifts.form.recipientName": "Gavėjo vardas",
      "gifts.form.recipientNamePh": "Nebūtina",
      "gifts.form.deliveryCity": "Pristatymo miestas ir šalis",
      "gifts.form.deliveryCityPh": "pvz., Vilnius, Lietuva / Ryga",
      "gifts.form.note": "Dedikacijos tekstas arba graviravimo data",
      "gifts.form.notePh": "Ranka rašytas palinkėjimas arba data graviravimui ant žalvario plokštelės",
      "gifts.form.submit": "Užklausti dovanos pasiūlymą",
      "gifts.form.confirmTitle": "Dovanos užklausa užregistruota: {name}.",
      "gifts.form.confirmBody": "{opt} — mūsų Rygos studija parašys adresu {email} per 24 valandas.",
      "gifts.form.confirmMail": "Siųsti tiesiogiai el. paštu →",

      "about.title": "Apie mus — ORLUM · Rygos ateljė",
      "about.hero.kicker": "Rygos ateljė · Įkurta Latvijoje",
      "about.hero.title": "Gimę Latvijos audrose.<br />Suformuoti rankomis Rygoje.",
      "about.hero.sub": "ORLUM kuria architektūrinius 1-iš-1 šviestuvus iš vėjo išversto pelkinio ąžuolo, beržo ir Baltijos uosio — paversdami retus miško siluetus tyliomis 2700K šviesos skulptūromis.",
      "about.phil.kicker": "Mūsų filosofija",
      "about.phil.title": "Niekada nekertame gyvo medžio.<br />Pirmąją liniją nubrėžia gamta.",
      "about.phil.p1": "Kiekvieną žiemą Gaujos slėniuose, Kemerių pelkėse ir Kuržemės pakrantėje Baltijos vėjai nulaužia šakas, formuotas daugiau nei šimtmetį. Šias saugomas vietas apeiname pėsčiomis ir atrenkame tik devynis kūrinius per metus.",
      "about.phil.p2": "Visatoje auksas ir deimantai formuojasi milijarduose žvaigždžių, o medis egzistuoja tik vienoje gyvoje planetoje. Kiekvienas ORLUM šviestuvas gerbia šį retumą, išsaugodamas gamtos linkį ir derindamas jį su sertifikuota Europos elektrotechnika.",
      "about.m1": "1-iš-1 kūriniai per metus",
      "about.m2": "Lėtas natūralus džiovinimas",
      "about.m3": "CRI 97+ šilta optika",
      "about.m4": "Medinis pasas",
      "about.studio.kicker": "Studijos viduje",
      "about.studio.title": "Aštuoniolika mėnesių nuo miško iki šviesos.",
      "about.cap1a": "Rygos džiovinimo saugykla",
      "about.cap1b": "Natūralus drėgmės subalansavimas",
      "about.cap2a": "Gaujos draustinis",
      "about.s1.num": "01 · Atranka",
      "about.s1.title": "Vėjavartų gelbėjimas",
      "about.s1.desc": "Kiekviena šaka fiksuojama GPS koordinatėmis penkiuose Latvijos draustiniuose — niekada nekertama ir nefrezeruojama pagal šabloną.",
      "about.s2.num": "02 · Poilsis",
      "about.s2.title": "18 mėnesių brandinimas",
      "about.s2.desc": "Mediena ilsisi mūsų Rygos studijoje, kol nusistovi vidinė įtampa, išsaugant kiekvieną natūralų įtrūkimą.",
      "about.s3.num": "03 · Tikslumas",
      "about.s3.title": "Skobimas ir instaliacija",
      "about.s3.desc": "Kiekvienas kamienas rankomis išskobiamas optinio silikono LED kanalams ir padengiamas tik Baltijos bičių vašku bei aliejais.",
      "about.s4.num": "04 · Registras",
      "about.s4.title": "Pasas ir dėžė",
      "about.s4.desc": "Paženklintas įspaustu odiniu 1-iš-1 ženklu, tikro medžio pasu ir išsiunčiamas apdraustoje ISPM-15 medinėje dėžėje.",
      "about.makers.kicker": "Jokių masinių detalių",
      "about.makers.title": "Tik sertifikuota Europos meistrystė nuo laido iki lemputės.",
      "about.makers.copy": "Kiekviena nematoma ORLUM šviestuvo detalė atrinkta iš geriausių Europos apšvietimo inžinierių ir užfiksuota jūsų fiziniame pase.",
      "about.mk1": "Pintas laidas",
      "about.mk2": "Šviesos šaltinis",
      "about.mk3": "LED maitinimo šaltinis",
      "about.mk4": "Identitetas",
      "about.close.kicker": "2026 m. žiemos kolekcija",
      "about.close.title": "Atraskite dabartinius 1-iš-1 kūrinius",
      "about.close.sub": "Užklauskite 48 valandų privačią rezervaciją arba suplanuokite vizitą Rygoje.",
      "about.close.btn1": "Žiūrėti kolekcijas",
      "about.close.btn2": "Pavyzdžių dėžutė ir dovanos",

      "col.title": "Kolekcijos — ORLUM · Rygos ateljė",
      "col.kicker": "Sezoninis archyvas ir kolekcija",
      "col.heading": "Kolekcijos",
      "col.intro": "ORLUM leidžia griežtai numeruotas sezonines kolekcijas, kai mediena užbaigia 18 mėnesių natūralų brandinimą Rygoje. Įsigytas siluetas niekada nesikartoja.",
      "col.pill": "01 kolekcija · Prieinama dabar",
      "col.edName": "Žiema 2026<br />Pirmoji saulėgrįžos kolekcija",
      "col.edDesc": "Devyni 1-iš-1 šviestuvai iš vėjo išversto beržo, pelkinio ąžuolo ir Baltijos uosio. Kiekvienas kūrinys keliauja su mediniu pasu ir siūtu odos ženklu.",
      "col.meta1": "09 kūriniai",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 val. privati rezervacija",
      "col.fAll": "Visi",
      "col.fHang": "Pakabinami šviestuvai",
      "col.fWall": "Sieninės instaliacijos",
      "col.fTable": "Stalinis menas",
      "col.countSuffix": "kūriniai · Žiema 2026",
      "col.viewPiece": "Žiūrėti kūrinį →",
      "col.upKicker": "Brandinama · Rygos studija",
      "col.upTitle": "Būsimos kolekcijos",
      "col.upNote": "Mediena šiuo metu bręsta mūsų Rygos studijoje. Prisijunkite prie privataus sąrašo ir gaukite nuotraukas 72 val. anksčiau.",
      "col.c2Badge": "02 kolekcija · Ruduo 2026 · Netrukus",
      "col.c2Name": "Gumbas (Burl)",
      "col.c2Desc": "Reti beržo ir alksnio gumbų dariniai iš senųjų Vidžemės ir Latgalos miškų, išskaptuoti taip, kad atskleistų sūkuringą rievėtumą su paslėpta 2700K šilta šviesa.",
      "col.c3Badge": "03 kolekcija · Žiema 2027 · Netrukus",
      "col.c3Name": "Uosis ir gintaras",
      "col.c3Desc": "Šeši sūraus jūros vėjo nugairinti Baltijos uosio monolitai iš Kolkos rago ir Slyterės su 2700K gintaro šviesos plyšiais.",
      "col.waitPh1": "Jūsų el. paštas 72 val. išankstinei prieigai",
      "col.waitPh2": "Jūsų el. paštas privačiai peržiūrai",
      "col.notifyBtn": "Pranešti man",
      "col.waitThanks": "Užregistruota {email} — {edition} 72 val. privačiai peržiūrai.",

      "home.title": "ORLUM — 1-iš-1 skulptūrinis medžio apšvietimas | Ryga, Latvija",
      "home.hero.eyebrow": "Skulptūrinis medžio apšvietimas · Ryga, Latvija",
      "home.hero.title": "Gyva mediena,<br /><em>išskobta šviesoje</em>",
      "home.hero.sub": "Devyni 1-iš-1 šviestuvai per metus — išgelbėtas Latvijos pelkinis ąžuolas ir beržas, rankomis išskobti šiltam 2700K švytėjimui.",
      "home.hero.cta": "Atrasti kolekciją",
      "home.hero.scroll": "Slinkti",
      "home.craft.eyebrow": "Ateljė procesas · Keturi tylūs etapai",
      "home.craft.title": "Nuo vėjo nulaužtos šakos<br />iki <em>numeruoto šviestuvo</em>",
      "home.craft.lead": "Kiekvienas kūrinys seka natūralų kritusios šakos judesį. Niekas nėra lenkiama ar kopijuojama — vienas žiemos rinkinys duoda devynis pasirašytus egzempliorius.",
      "home.c1.title": "Vėjo išversta mediena",
      "home.c1.desc": "Surinkta po žiemos audrų Gaujos, Vidžemės ir Dauguvos draustiniuose. Nė vienas gyvas medis nekertamas.",
      "home.c2.title": "18 mėnesių džiovinimas",
      "home.c2.desc": "Lėtas džiovinimas ore Rygos studijoje stabilizuoja šerdį prieš rankinį šepetavimą ir padengimą bičių vašku.",
      "home.c3.title": "Išskobta 2700K šviesa",
      "home.c3.desc": "Tiksliai išdrožti kanalai paslepia CRI 98 optinius LED arba rankomis pūstą gintaro stiklą tiesiai medienos plyšyje.",
      "home.c4.title": "Žalvario serija ir CE",
      "home.c4.desc": "Išbandyta pagal EN 60598 standartus su DALI pritemdymu ir išgraviruota 1-iš-1 žalvario plokštele.",
      "home.cat.eyebrow": "Trys architektūrinės formos",
      "home.cat.title": "Lubų, sienų ir <em>stalo</em>",
      "home.cat.note": "Pasirinkite šviestuvų šeimą, kad iš karto pamatytumėte prieinamus 1-iš-1 kūrinius ir pritaikytumėte laido ilgį.",
      "home.cat1.idx": "01 · Pakabinami",
      "home.cat1.title": "Lubų šviestuvai",
      "home.cat1.desc": "Sklandantys medžio skliautai valgomojo stalams, saloms ir aukštoms erdvėms.",
      "home.cat2.idx": "02 · Architektūriniai",
      "home.cat2.title": "Sieniniai šviestuvai",
      "home.cat2.desc": "Skulptūriniai sienų reljefai, skleidžiantys švelnią 2700K šviesą ant kalkių tinko ir akmens.",
      "home.cat3.idx": "03 · Intymūs",
      "home.cat3.title": "Staliniai šviestuvai",
      "home.cat3.desc": "Pelkinio ąžuolo šaknų skulptūros ir miegamojo monolitai, tyliai švytintys sutemose.",
      "home.cat.view": "Žiūrėti →",
      "home.cat.editions": "{count} kūriniai · Nuo {price}",
      "home.gal.eyebrow": "Erdvėje · Interjero studijos",
      "home.gal.title": "Kaip gyva mediena<br /><em>laiko erdvę</em>",
      "home.st1.title": "Tylus valgomojo stalas",
      "home.st1.place": "Jūrmala · Lubų",
      "home.st1.text": "115 cm Gaujos šaka kybo virs neapdoroto ąžuolo stalo, apgaubdama vakarą 2700K šiluma be akinimo.",
      "home.st2.title": "Šešėlis ant kalkių tinko",
      "home.st2.place": "Rygos Tylusis centras · Sienų",
      "home.st2.text": "Pritvirtintas prie molio tinko, vienas gintarinis pjūvis siaurą koridorių paverčia vakaro galerija.",
      "home.st3.title": "Sutemos darbo kambaryje",
      "home.st3.place": "Sigulda · Stalo",
      "home.st3.text": "Išskobtas iš audros iškelto pelkinio ąžuolo šaknies, stalinis kūrinys ant lino ir akmens švyti kaip žarija.",
      "home.st4.title": "Žiemos šviesa viduje",
      "home.st4.place": "Vidžemės draustinis · Ateljė",
      "home.st4.text": "Natūralūs žievės plyšiai ir rankomis įtrintas bičių vaškas sušvelnina šviesą iki Baltijos rudens aukso.",
      "home.vault.eyebrow": "Metinis archyvas · Individualūs kūriniai",
      "home.vault.title": "Kiekvienas kūrinys — <em>atskirai</em>",
      "home.tab.all": "Visi",
      "home.tab.ceiling": "Lubų",
      "home.tab.wall": "Sienų",
      "home.tab.table": "Stalo",
      "home.tab.saved": "Išsaugoti",
      "home.empty": "Šiame rodinyje šviestuvų dar nėra.",
      "home.reserve": "Rezervuoti 1 iš 1",
      "home.portfolio": "Portfelis",
      "home.holdBtn": "Užklausti 48 val. rezervaciją",
      "home.close": "Uždaryti",
      "home.zoom": "Priartinti"
    },

    et: {
      "nav.home": "Avaleht",
      "nav.about": "Meist",
      "nav.collections": "Kollektsioonid",
      "nav.passport": "Pass",
      "nav.gifts": "Kingitused",
      "nav.cta": "Privaatne tutvustus",
      "nav.admin": "Ateljee haldus",
      "nav.openMenu": "Ava menüü",
      "nav.closeMenu": "Sulge menüü",
      "footer.privacy": "Privaatsus",
      "footer.terms": "Tingimused",
      "footer.origin": "Riia, Läti · 9 teost aastas",
      "footer.originShort": "Riia · Läti · © 2026",
      "footer.impressum": "Rekvisiidid (LV)",
      "footer.privacyGdpr": "Privaatsus ja GDPR",
      "footer.acquisitionTerms": "Ostutingimused",
      "footer.cookies": "Küpsised",
      "footer.warranty": "CE ja päritolu",
      "footer.adminLogin": "Ateljee sisselogimine",
      "mobile.foot": "Riia · Läti · atelier@orlum.lv",
      "mobile.origin": "Riia · Läti",

      "gifts.title": "Kingitused ja puidunäidiste karp — ORLUM · Riia ateljee",
      "gifts.hero.kicker": "Ateljee kingitused · Riia",
      "gifts.hero.title": "Kingi elav<br />kunstiteos.",
      "gifts.hero.lead": "Uue kodu, arhitektuurse verstaposti või erakogu tähistamiseks saabuvad ORLUMi kingitused käsitsi viimistletud suitsutammes ja vahapitseriga puuvillapaberis — mitte kunagi tavapakendis.",
      "gifts.hero.cta": "Telli kingitus →",
      "gifts.tiers.kicker": "Kolm kingiformaati",
      "gifts.tiers.title": "Loodud kollektsionääridele ja uutele ruumidele.",
      "gifts.t1.num": "01 · Taktiilne eelvaade",
      "gifts.t1.title": "Puidunäidiste karp",
      "gifts.t1.desc": "Toore Belgia linaga vooderdatud suitsutammest esitluskarp, mis sisaldab käsitsi vahatatud sootamme, arukase ja Balti saare näidiseid, harjatud messingdetaile ning mesilasvahapalsamit. Kogu €120 väärtus arvestatakse maha mis tahes valgusti hinnast.",
      "gifts.t1.price": "€120 · EL kuller",
      "gifts.t2.num": "02 · Puitkaanega mapp",
      "gifts.t2.title": "Eritellimuse sertifikaat",
      "gifts.t2.desc": "Väljastatakse ehtsast suitsutammest ja arhiivipuuvillapaberist mapis pronksist vahapitseriga. Võimaldab saajal valida oma 1-of-1 teose 2026. aasta talvekollektsioonist või broneerida 2026. aasta sügise eelvaate.",
      "gifts.t2.price": "Alates €1 450",
      "gifts.t3.num": "03 · Personaalne pühendus",
      "gifts.t3.title": "Messinggraveering ja pakendamine",
      "gifts.t3.desc": "Tasuta iga kingitud valgustiga: initsiaalid või kuupäev diskreetselt graveeritud messingist seeriaplaadi tagaküljele, käsitsi kirjutatud puuvillakaart ja kindlustatud erikuller.",
      "gifts.t3.price": "Tasuta kaasas",
      "gifts.select": "Vali →",
      "gifts.form.kicker": "Ateljee kingilaud",
      "gifts.form.title": "Valmista ette privaatne kingisaadetis",
      "gifts.form.lead": "Meie Riia stuudio vastab 24 tunni jooksul saatmisaja, vahapitseriga teksti kavandi ja arvega — näidiskarbid ja sertifikaadid jõuavad üle EL-i kohale 4 tööpäevaga.",
      "gifts.form.format": "Kingituse formaat",
      "gifts.form.opt1": "Puidunäidiste karp (€120 · Krediteeritav)",
      "gifts.form.opt2": "Eritellimuse sertifikaat (Alates €1 450)",
      "gifts.form.opt3": "Kingitud valgusti + messinggraveering",
      "gifts.form.senderName": "Sinu nimi",
      "gifts.form.senderNamePh": "Täisnimi",
      "gifts.form.senderEmail": "Sinu e-post",
      "gifts.form.senderEmailPh": "nimi@domeen.ee",
      "gifts.form.recipientName": "Saaja nimi",
      "gifts.form.recipientNamePh": "Valikuline",
      "gifts.form.deliveryCity": "Tarne linn ja riik",
      "gifts.form.deliveryCityPh": "nt Tallinn, Eesti / Riia",
      "gifts.form.note": "Pühenduse tekst või graveerimiskuupäev",
      "gifts.form.notePh": "Käsitsi kirjutatav sõnum kaardile või kuupäev messingplaadile",
      "gifts.form.submit": "Küsi privaatset kingipakkumist",
      "gifts.form.confirmTitle": "Kingipäring on salvestatud: {name}.",
      "gifts.form.confirmBody": "{opt} — meie Riia stuudio kirjutab aadressile {email} 24 tunni jooksul.",
      "gifts.form.confirmMail": "Saada otse e-postiga →",

      "about.title": "Meist — ORLUM · Riia ateljee",
      "about.hero.kicker": "Riia ateljee · Asutatud Lätis",
      "about.hero.title": "Sündinud Läti tormidest.<br />Vormitud käsitsi Riias.",
      "about.hero.sub": "ORLUM loob arhitektuurseid 1-of-1 valgusteid tuulemurru sootammest, arukasest ja Balti saarest — muutes haruldased metsasihvrid vaikseteks 2700K valgusskulptuurideks.",
      "about.phil.kicker": "Meie filosoofia",
      "about.phil.title": "Me ei langeta kunagi elusat puud.<br />Esimese joone joonistab loodus.",
      "about.phil.p1": "Igal talvel toovad Läänemere tormid Gauja orgudes, Ķemeri rabades ja Kuramaa rannikul alla oksi, mida on üle sajandi vorminud tuul, pakane ja põhjamaa valgus. Käime neis kaitsealades jalgsi ja valime aastas vaid üheksa teost.",
      "about.phil.p2": "Teadaolevas universumis tekivad kuld ja teemandid miljardites tähtedes, kuid puit eksisteerib vaid ühel elaval planeedil. Iga ORLUMi valgusti austab seda haruldust, säilitades looduse enda kaare ning ühendades selle sertifitseeritud Euroopa elektrimeisterlikkusega.",
      "about.m1": "1-of-1 teost aastas",
      "about.m2": "Aeglane looduslik kuivamine",
      "about.m3": "CRI 97+ soe optika",
      "about.m4": "Puitkaanega pass",
      "about.studio.kicker": "Stuudio sees",
      "about.studio.title": "Kaheksateist kuud metsast valguseni.",
      "about.cap1a": "Riia kuivatushoidla",
      "about.cap1b": "Looduslik niiskustasakaal",
      "about.cap2a": "Gauja kaitseala",
      "about.s1.num": "01 · Päästmine",
      "about.s1.title": "Tormipuidu kogumine",
      "about.s1.desc": "Iga oks registreeritakse GPS-iga viiel Läti kaitsealal — kunagi ei langetata ega freesita šablooni järgi.",
      "about.s2.num": "02 · Puhkus",
      "about.s2.title": "18-kuuline kuivamine",
      "about.s2.desc": "Puit puhkab meie kliimakontrolliga Riia stuudios, kuni sisepinged taanduvad ja iga looduslik lõhe jääb püsima.",
      "about.s3.num": "03 · Täpsus",
      "about.s3.title": "Õõnestus ja kaabeldus",
      "about.s3.desc": "Iga tüvi uuristatakse käsitsi optilise silikooni LED-kanalite jaoks ning viimistletakse ainult puhta Balti mesilasvaha ja taimeõlidega.",
      "about.s4.num": "04 · Register",
      "about.s4.title": "Pass ja transpordikast",
      "about.s4.desc": "Signeeritud reljeefse nahast 1-of-1 märgi ja ehtsa puitpassiga ning saadetud kindlustatud ISPM-15 puitkastis.",
      "about.makers.kicker": "Null masstoodangu osa",
      "about.makers.title": "Ainult sertifitseeritud Euroopa meisterlikkus juhtmest pirnini.",
      "about.makers.copy": "Iga ORLUMi valgusti nähtamatu komponent on valitud Euroopa parimatelt valgustusinseneridelt ja kirjas sinu füüsilises puitpassis.",
      "about.mk1": "Punutud juhe",
      "about.mk2": "Valgusallikas",
      "about.mk3": "LED-draiver",
      "about.mk4": "Identiteet",
      "about.close.kicker": "Talv 2026 kollektsioon",
      "about.close.title": "Tutvu praeguste 1-of-1 teostega",
      "about.close.sub": "Telli 48-tunnine privaatne broneering või lepi kokku stuudiokülastus Riias.",
      "about.close.btn1": "Vaata kollektsioone",
      "about.close.btn2": "Näidiste karp ja kingitused",

      "col.title": "Kollektsioonid — ORLUM · Riia ateljee",
      "col.kicker": "Hooajaline arhiiv ja kollektsioon",
      "col.heading": "Kollektsioonid",
      "col.intro": "ORLUM avaldab rangelt nummerdatud hooajakollektsioone siis, kui puit lõpetab Riias 18-kuulise loodusliku kuivamise. Omandatud siluett ei kordu enam kunagi.",
      "col.pill": "Kollektsioon 01 · Saadaval nüüd",
      "col.edName": "Talv 2026<br />Esimese pööripäeva kollektsioon",
      "col.edDesc": "Üheksa 1-of-1 valgustit tuulemurru arukasest, sootammest ja Balti saarest. Iga teos saabub puitpassi ja õmmeldud nahamärgiga.",
      "col.meta1": "09 teost",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 h privaatne broneering",
      "col.fAll": "Kõik",
      "col.fHang": "Rippvalgustid",
      "col.fWall": "Seinainstallatsioonid",
      "col.fTable": "Lauakunst",
      "col.countSuffix": "teost · Talv 2026",
      "col.viewPiece": "Vaata teost →",
      "col.upKicker": "Kuivamas · Riia stuudio",
      "col.upTitle": "Tulevased kollektsioonid",
      "col.upNote": "Puit puhkab praegu meie Riia stuudios. Liitu privaatse nimekirjaga, et saada fotod 72 tundi enne avalikku esitlust.",
      "col.c2Badge": "Kollektsioon 02 · Sügis 2026 · Peagi",
      "col.c2Name": "Pahkpuit (Burl)",
      "col.c2Desc": "Haruldased kase- ja lepapahkade moodustised Vidzeme ja Latgale põlismetsadest. Voolitud esile tooma keerdunud puidusüüd koos varjatud 2700K sooja valgusega.",
      "col.c3Badge": "Kollektsioon 03 · Talv 2027 · Peagi",
      "col.c3Name": "Saar ja merevaik",
      "col.c3Desc": "Kuus meretuule karastatud Balti saare monoliiti Kolka neemelt ja Slīterest, sügavate söestatud pragude ja 2700K merevaiguvalgustusega.",
      "col.waitPh1": "Sinu e-post 72 h varajaseks ligipääsuks",
      "col.waitPh2": "Sinu e-post privaatseks eelvaateks",
      "col.notifyBtn": "Teavita mind",
      "col.waitThanks": "Registreeritud {email} — {edition} 72 h privaatseks eelvaateks.",

      "home.title": "ORLUM — 1-of-1 skulpturaalne puitvalgustus | Riia, Läti",
      "home.hero.eyebrow": "Skulpturaalne puitvalgustus · Riia, Läti",
      "home.hero.title": "Elav puit,<br /><em>valguseks voolitud</em>",
      "home.hero.sub": "Üheksa 1-of-1 valgustit aastas — päästetud Läti sootamm ja arukask, käsitsi õõnestatud sooja 2700K valguse jaoks.",
      "home.hero.cta": "Avasta teosed",
      "home.hero.scroll": "Keri",
      "home.craft.eyebrow": "Ateljee protsess · Neli vaikset etappi",
      "home.craft.title": "Tuulemurru oksast<br /><em>nummerdatud valgustini</em>",
      "home.craft.lead": "Iga teos järgib ühe langenud oksa loomulikku joont. Midagi ei painutata ega korrata — üks talvine saak annab üheksa signeeritud eksemplari.",
      "home.c1.title": "Tuulemurru puit",
      "home.c1.desc": "Kogutud talvetormide järel Gauja, Vidzeme ja Daugava kaitsealadelt. Ühtegi elusat puud ei langetata.",
      "home.c2.title": "18-kuuline kuivamine",
      "home.c2.desc": "Aeglane õhkkuivamine Riia stuudios stabiliseerib südapuidu enne käsitsi harjamist ja Läti mesilasvahaga katmist.",
      "home.c3.title": "Õõnestatud 2700K valgus",
      "home.c3.desc": "Täpselt nikerdatud kanalid peidavad CRI 98 LED-optika või puhutud merevaiguklaasi otse puidu lõhesse.",
      "home.c4.title": "Messingnumber ja CE",
      "home.c4.desc": "Testitud EN 60598 standardi järgi koos DALI-hämardusega ja graveeritud 1-of-1 messingplaadiga.",
      "home.cat.eyebrow": "Kolm arhitektuurset vormi",
      "home.cat.title": "Lae-, seina- ja <em>lauavalgustid</em>",
      "home.cat.note": "Vali valgustiperekond, et liikuda otse saadaval 1-of-1 teosteni ja kohandada juhtme pikkust.",
      "home.cat1.idx": "01 · Riputatav",
      "home.cat1.title": "Laevalgustid",
      "home.cat1.desc": "Hõljuvad puitkroonid söögilaudade, köögisaarte ja kõrgete saalide kohale.",
      "home.cat2.idx": "02 · Arhitektuurne",
      "home.cat2.title": "Seinavalgustid",
      "home.cat2.desc": "Skulpturaalsed seinareljeefid, mis heidavad pehme 2700K kuma lubikrohvile ja kivile.",
      "home.cat3.idx": "03 · Intiimne",
      "home.cat3.title": "Lauavalgustid",
      "home.cat3.desc": "Sootamme juureskulptuurid ja öökapimonoliidid, mis hõõguvad vaikselt videvikus.",
      "home.cat.view": "Vaata →",
      "home.cat.editions": "{count} teost · Alates {price}",
      "home.gal.eyebrow": "Ruumis · Interjööriuuringud",
      "home.gal.title": "Kuidas elav puit<br /><em>ruumi hoiab</em>",
      "home.st1.title": "Vaikne söögilaud",
      "home.st1.place": "Jūrmala · Laevalgusti",
      "home.st1.text": "115 cm Gauja oks hõljub toore tamme kohal, valades õhtulauale pimestusvaba 2700K soojust.",
      "home.st2.title": "Vari lubikrohvil",
      "home.st2.place": "Riia Vaikne Keskus · Sein",
      "home.st2.text": "Käsitsi silutud savikrohvile kinnitatud üksik merevaigulõhe muudab kitsa koridori õhtugaleriiiks.",
      "home.st3.title": "Videvik kabinetis",
      "home.st3.place": "Sigulda · Laud",
      "home.st3.text": "Tormi kergitatud sootamme juurest voolitud lauateos puhkab linal ja kivil nagu vaikne süsi.",
      "home.st4.title": "Talvevalgus toas",
      "home.st4.place": "Vidzeme kaitseala · Ateljee",
      "home.st4.text": "Looduslikud koorelõhed ja käsitsi hõõrutud mesilasvaha pehmendavad valguse Balti sügisõhtu kuldseks tooniks.",
      "home.vault.eyebrow": "Aastakogu · Üksikteosed",
      "home.vault.title": "Iga teos — <em>eraldi</em>",
      "home.tab.all": "Kõik",
      "home.tab.ceiling": "Lagi",
      "home.tab.wall": "Sein",
      "home.tab.table": "Laud",
      "home.tab.saved": "Salvestatud",
      "home.empty": "Selles vaates valgusteid veel pole.",
      "home.reserve": "Broneeri 1 of 1",
      "home.portfolio": "Portfell",
      "home.holdBtn": "Küsi 48 h privaatset broneeringut",
      "home.close": "Sulge",
      "home.zoom": "Suurenda"
    },

    sv: {
      "nav.home": "Hem",
      "nav.about": "Om oss",
      "nav.collections": "Kollektioner",
      "nav.passport": "Pass",
      "nav.gifts": "Gåvor",
      "nav.cta": "Privat visning",
      "nav.admin": "Ateljé-admin",
      "nav.openMenu": "Öppna meny",
      "nav.closeMenu": "Stäng meny",
      "footer.privacy": "Integritet",
      "footer.terms": "Villkor",
      "footer.origin": "Riga, Lettland · 9 verk per år",
      "footer.originShort": "Riga · Lettland · © 2026",
      "footer.impressum": "Impressum (LV)",
      "footer.privacyGdpr": "Integritet & GDPR",
      "footer.acquisitionTerms": "Köpvillkor",
      "footer.cookies": "Kakor",
      "footer.warranty": "CE & proveniens",
      "footer.adminLogin": "Ateljé-inloggning",
      "mobile.foot": "Riga · Lettland · atelier@orlum.lv",
      "mobile.origin": "Riga · Lettland",

      "gifts.title": "Gåvor & Provskrin — ORLUM · Riga Ateljé",
      "gifts.hero.kicker": "Ateljégåvor · Riga",
      "gifts.hero.title": "Ge bort ett levande<br />konstverk.",
      "gifts.hero.lead": "Oavsett om det gäller ett nytt hem, en arkitektonisk milstolpe eller en privat samling levereras ORLUMs gåvor i handbehandlad rökt ek och vaxförseglat bomullspapper — aldrig i standardförpackning.",
      "gifts.hero.cta": "Ordna en gåva →",
      "gifts.tiers.kicker": "Tre gåvoformat",
      "gifts.tiers.title": "Kurerat för samlare och nya rum.",
      "gifts.t1.num": "01 · Taktil förhandsvisning",
      "gifts.t1.title": "Träprovsskrinet",
      "gifts.t1.desc": "En presentationslåda i rökt ek klädd i oblekt belgiskt linne med handvaxade block av mossek, vårtbjörk och baltisk ask, borstad mässing och bivaxbalsam. Hela värdet på €120 dras av vid köp av valfri armatur.",
      "gifts.t1.price": "€120 · EU-kurir",
      "gifts.t2.num": "02 · Träinbunden mapp",
      "gifts.t2.title": "Privat beställningscertifikat",
      "gifts.t2.desc": "Utfärdas i vår äkta mapp i rökt ek och arkivpapper av bomull, förseglad med bronsvax. Låter mottagaren välja ett eget 1-av-1-verk ur Vinter 2026 eller reservera förtur till Höst 2026 med anpassad sladdlängd.",
      "gifts.t2.price": "Från €1 450",
      "gifts.t3.num": "03 · Personlig dedikation",
      "gifts.t3.title": "Mässingsgravyr & trälåda",
      "gifts.t3.desc": "Kostnadsfritt vid varje gåvoarmatur: initialer eller datum diskret graverat på baksidan av den massiva mässingsplattan, handskrivet bomullskort och försäkrad vit-handsk-leverans.",
      "gifts.t3.price": "Ingår kostnadsfritt",
      "gifts.select": "Välj →",
      "gifts.form.kicker": "Ateljéns gåvodisk",
      "gifts.form.title": "Förbered en privat gåvoleverans",
      "gifts.form.lead": "Vår studio i Riga svarar inom 24 timmar med leveranstid, korrektur på vaxförseglad text och faktura — skrin och certifikat levereras inom EU på 4 arbetsdagar.",
      "gifts.form.format": "Gåvoformat",
      "gifts.form.opt1": "Träprovsskrinet (€120 · Avdragsgillt)",
      "gifts.form.opt2": "Privat beställningscertifikat (Från €1 450)",
      "gifts.form.opt3": "Gåvoarmatur + privat mässingsgravyr",
      "gifts.form.senderName": "Ditt namn",
      "gifts.form.senderNamePh": "Fullständigt namn",
      "gifts.form.senderEmail": "Din e-post",
      "gifts.form.senderEmailPh": "namn@doman.se",
      "gifts.form.recipientName": "Mottagarens namn",
      "gifts.form.recipientNamePh": "Valfritt",
      "gifts.form.deliveryCity": "Leveransstad & land",
      "gifts.form.deliveryCityPh": "t.ex. Stockholm, Sverige / Riga",
      "gifts.form.note": "Dedikation eller graveringsdatum",
      "gifts.form.notePh": "Handskrivet meddelande på bomullskort eller datum för gravyr",
      "gifts.form.submit": "Begär privat gåvodossier",
      "gifts.form.confirmTitle": "Gåvoförfrågan noterad för {name}.",
      "gifts.form.confirmBody": "{opt} — vår studio i Riga kontaktar {email} inom 24 timmar.",
      "gifts.form.confirmMail": "Skicka direkt via e-post →",

      "about.title": "Om oss — ORLUM · Riga Ateljé",
      "about.hero.kicker": "Riga Ateljé · Grundat i Lettland",
      "about.hero.title": "Födda ur lettiska stormar.<br />Formade för hand i Riga.",
      "about.hero.sub": "ORLUM skapar arkitektoniska 1-av-1-armaturer av vindfälld mossek, vårtbjörk och baltisk ask — och förvandlar sällsynta skogssilhuetter till stilla 2700K ljusskulpturer.",
      "about.phil.kicker": "Vår filosofi",
      "about.phil.title": "Vi fäller aldrig ett levande träd.<br />Naturen drar den första linjen.",
      "about.phil.p1": "Varje vinter i Gaujas raviner, Ķemeris myrar och längs Kurzemes kust fäller Östersjöns stormar grenar som formats av över ett sekel av vind, frost och nordiskt ljus. Vi vandrar till fots och väljer endast nio verk per år.",
      "about.phil.p2": "I det kända universumet bildas guld och diamanter i miljarder stjärnor — men trä finns bara på en enda levande planet. Varje ORLUM-armatur hedrar denna sällsynthet genom att bevara naturens egen kurva i kombination med certifierad europeisk elteknik.",
      "about.m1": "1-av-1-utgåvor per år",
      "about.m2": "Långsam lufttorkning",
      "about.m3": "CRI 97+ varm optik",
      "about.m4": "Träinbundet pass",
      "about.studio.kicker": "Inne i studion",
      "about.studio.title": "Arton månader från skog till ljus.",
      "about.cap1a": "Rigas torkvalv",
      "about.cap1b": "Naturlig fuktutjämning",
      "about.cap2a": "Gaujas naturreservat",
      "about.s1.num": "01 · Tillvaratagande",
      "about.s1.title": "Stormräddning",
      "about.s1.desc": "Varje gren GPS-registreras på skogsmarken i fem skyddade lettiska reservat — aldrig fälld, aldrig fräst efter mall.",
      "about.s2.num": "02 · Vila",
      "about.s2.title": "18 månaders torkning",
      "about.s2.desc": "Träet vilar i vår klimatbalanserade studio i Riga tills inre spänningar lägger sig och varje naturlig spricka bevaras.",
      "about.s3.num": "03 · Precision",
      "about.s3.title": "Urholkning & kablage",
      "about.s3.desc": "Varje gren karvas för hand för dolda optiska LED-kanaler och behandlas enbart med rent baltiskt bivax och växtoljor.",
      "about.s4.num": "04 · Register",
      "about.s4.title": "Pass & trälåda",
      "about.s4.desc": "Signerad med präglad läderbricka 1-av-1, arkivpass i äkta trä och försäkrad ISPM-15-transportlåda.",
      "about.makers.kicker": "Inga standardkomponenter",
      "about.makers.title": "Endast certifierat europeiskt hantverk, från sladd till ljuskälla.",
      "about.makers.copy": "Varje dold komponent i en ORLUM-armatur kommer från Europas främsta belysningsingenjörer och dokumenteras i ditt fysiska träpass.",
      "about.mk1": "Flätad sladd",
      "about.mk2": "Ljuskälla",
      "about.mk3": "LED-drivdon",
      "about.mk4": "Identitet",
      "about.close.kicker": "Vinter 2026-valvet",
      "about.close.title": "Utforska aktuella 1-av-1-utgåvor",
      "about.close.sub": "Begär en 48-timmars privat reservation eller boka studiovisning i Riga.",
      "about.close.btn1": "Se kollektioner",
      "about.close.btn2": "Provskrin & gåvor",

      "col.title": "Kollektioner — ORLUM · Riga Ateljé",
      "col.kicker": "Säsongsarkiv & aktuellt valv",
      "col.heading": "Kollektioner",
      "col.intro": "ORLUM släpper strikt numrerade säsongsutgåvor när träet avslutat sin 18 månader långa torkning i Riga. När ett verk förvärvats återkommer dess silhuett aldrig igen.",
      "col.pill": "Kollektion 01 · Tillgänglig nu",
      "col.edName": "Vinter 2026<br />Första solståndets valv",
      "col.edDesc": "Nio 1-av-1-armaturer av vindfälld vårtbjörk, mossek och baltisk ask. Varje verk levereras med träpass och handsydd läderbricka.",
      "col.meta1": "09 utgåvor",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 h privat reservation",
      "col.fAll": "Alla",
      "col.fHang": "Pendellampor",
      "col.fWall": "Vägginstallationer",
      "col.fTable": "Bordskonst",
      "col.countSuffix": "verk · Vinter 2026",
      "col.viewPiece": "Visa utgåva →",
      "col.upKicker": "På torkning · Riga Studio",
      "col.upTitle": "Kommande kollektioner",
      "col.upNote": "Trä som just nu vilar i vår studio i Riga. Gå med i förhandsvisningslistan för ådringsfoton 72 timmar före lansering.",
      "col.c2Badge": "Kollektion 02 · Höst 2026 · Kommer snart",
      "col.c2Name": "Vril (Burl)",
      "col.c2Desc": "Sällsynta björk- och alvrilar från urgamla skogar i Vidzeme och Latgale. Skulpterade för att framhäva virvlande årsringar med dolt 2700K varmt ljus.",
      "col.c3Badge": "Kollektion 03 · Vinter 2027 · Kommer snart",
      "col.c3Name": "Ask & Bärnsten",
      "col.c3Desc": "Sex saltvittrade baltiska askmonoliter från Kolka udde och Slītere med djupa förkolnade sprickor och 2700K bärnstensljus.",
      "col.waitPh1": "Din e-post för 72 h förtur",
      "col.waitPh2": "Din e-post för privat förhandsvisning",
      "col.notifyBtn": "Meddela mig",
      "col.waitThanks": "Registrerade {email} för {edition} (72 h privat förhandsvisning).",

      "home.title": "ORLUM — 1-av-1 skulptural träbelysning | Riga, Lettland",
      "home.hero.eyebrow": "Skulptural träbelysning · Riga, Lettland",
      "home.hero.title": "Levande trä,<br /><em>skulpterat i ljus</em>",
      "home.hero.sub": "Nio 1-av-1-armaturer per år — räddad lettisk mossek och vårtbjörk, handurholkad för varmt 2700K-ljus.",
      "home.hero.cta": "Utforska utgåvorna",
      "home.hero.scroll": "Skrolla",
      "home.craft.eyebrow": "Ateljéprocess · Fyra stilla steg",
      "home.craft.title": "Från vindfälld gren<br />till <em>numrerad armatur</em>",
      "home.craft.lead": "Varje verk följer en fallen grens naturliga rörelse. Inget böjs, kopieras eller påskyndas — en vinterskörd ger nio signerade utgåvor.",
      "home.c1.title": "Vindfällt virke",
      "home.c1.desc": "Samlas in efter vinterstormar i Gauja, Vidzeme och Daugava. Inget levande träd fälls någonsin.",
      "home.c2.title": "18 månaders lagring",
      "home.c2.desc": "Långsam lufttorkning i vår studio i Riga stabiliserar kärnvirket före borstning och rått lettiskt bivax.",
      "home.c3.title": "Urholkat 2700K-ljus",
      "home.c3.desc": "Precisionsfrästa kanaler rymmer CRI 98 LED-optik eller munblåst bärnstensglas direkt i träets klyfta.",
      "home.c4.title": "Mässingsserie & CE",
      "home.c4.desc": "Testad enligt EN 60598 med tillval för DALI-dimning och graverad 1-av-1 mässingsplatta.",
      "home.cat.eyebrow": "Tre arkitektoniska former",
      "home.cat.title": "Tak, vägg & <em>bord</em>",
      "home.cat.note": "Välj en familj för att hoppa direkt till tillgängliga 1-av-1-verk och anpassa sladdlängd eller dimning.",
      "home.cat1.idx": "01 · Pendel",
      "home.cat1.title": "Taklampor",
      "home.cat1.desc": "Svävande träkronor över matbord, köksöar och dubbelhöga rum.",
      "home.cat2.idx": "02 · Arkitektonisk",
      "home.cat2.title": "Vägglampor",
      "home.cat2.desc": "Skulpturala väggreliefer som kastar en mjuk 2700K-gloria över kalkputs och sten.",
      "home.cat3.idx": "03 · Intim",
      "home.cat3.title": "Bordslampor",
      "home.cat3.desc": "Rotskulpturer i mossek och monoliter som glöder mjukt i skymningen.",
      "home.cat.view": "Visa →",
      "home.cat.editions": "{count} utgåvor · Från {price}",
      "home.gal.eyebrow": "I rummet · Interiörstudier",
      "home.gal.title": "Hur levande trä<br /><em>bär ett rum</em>",
      "home.st1.title": "Det stilla matbordet",
      "home.st1.place": "Jūrmala · Tak",
      "home.st1.text": "En 115 cm Gauja-gren svävar över rå ek och badar kvällsbordet i bländfri 2700K-värme.",
      "home.st2.title": "Skugga på kalkputs",
      "home.st2.place": "Rigas tysta centrum · Vägg",
      "home.st2.text": "Monterad dikt mot handstruken lerputs förvandlar en bärnstensspringa en smal korridor till kvällsgalleri.",
      "home.st3.title": "Skymning i arbetsrummet",
      "home.st3.place": "Sigulda · Bord",
      "home.st3.text": "Skuren ur en stormlyft mosseksrot vilar bordsverket på linne och sten som en stilla glöd.",
      "home.st4.title": "Vinterljus inomhus",
      "home.st4.place": "Vidzeme-reservatet · Ateljé",
      "home.st4.text": "Naturliga barksprickor och handgnidet bivax mjukar upp ljuset till baltisk höstskymning.",
      "home.vault.eyebrow": "Årsvalv · Enskilda utgåvor",
      "home.vault.title": "Varje verk, <em>individuellt</em>",
      "home.tab.all": "Alla",
      "home.tab.ceiling": "Tak",
      "home.tab.wall": "Vägg",
      "home.tab.table": "Bord",
      "home.tab.saved": "Sparade",
      "home.empty": "Inga armaturer i denna vy ännu.",
      "home.reserve": "Reservera 1 av 1",
      "home.portfolio": "Portfölj",
      "home.holdBtn": "Begär 48 h privat reservation",
      "home.close": "Stäng",
      "home.zoom": "Zooma"
    },

    nb: {
      "nav.home": "Hjem",
      "nav.about": "Om oss",
      "nav.collections": "Kolleksjoner",
      "nav.passport": "Pass",
      "nav.gifts": "Gaver",
      "nav.cta": "Privat visning",
      "nav.admin": "Atelier-admin",
      "nav.openMenu": "Åpne meny",
      "nav.closeMenu": "Lukk meny",
      "footer.privacy": "Personvern",
      "footer.terms": "Vilkår",
      "footer.origin": "Riga, Latvia · 9 verk i året",
      "footer.originShort": "Riga · Latvia · © 2026",
      "footer.impressum": "Impressum (LV)",
      "footer.privacyGdpr": "Personvern & GDPR",
      "footer.acquisitionTerms": "Kjøpsvilkår",
      "footer.cookies": "Informasjonskapsler",
      "footer.warranty": "CE & proveniens",
      "footer.adminLogin": "Atelier-innlogging",
      "mobile.foot": "Riga · Latvia · atelier@orlum.lv",
      "mobile.origin": "Riga · Latvia",

      "gifts.title": "Gaver & Prøveskrin — ORLUM · Riga Atelier",
      "gifts.hero.kicker": "Ateliergaver · Riga",
      "gifts.hero.title": "Gi et levende<br />kunstverk.",
      "gifts.hero.lead": "Enten det markerer et nytt hjem, en arkitektonisk milepæl eller en privat samling, ankommer ORLUM-gaver i håndbehandlet røkt eik og voksforseglet bomullspapir — aldri i standardemballasje.",
      "gifts.hero.cta": "Bestill en gave →",
      "gifts.tiers.kicker": "Tre gaveformater",
      "gifts.tiers.title": "Kuratert for samlere og nye rom.",
      "gifts.t1.num": "01 · Taktil forhåndsvisning",
      "gifts.t1.title": "Treprøveskrinet",
      "gifts.t1.desc": "En presentasjonseske i røkt eik fôret med ubleket belgisk lin, med håndvoksede prøver av myreik, hengebjørk og baltisk ask, børstet messing og bivoksbalsam. Hele verdien på €120 krediteres ved kjøp av enhver lampe.",
      "gifts.t1.price": "€120 · EU-bud",
      "gifts.t2.num": "02 · Treinnbundet mappe",
      "gifts.t2.title": "Privat bestillingssertifikat",
      "gifts.t2.desc": "Utstedes i vår ekte mappe i røkt eik og arkivpapir av bomull forseglet med bronsevoks. Lar mottakeren velge sitt eget 1-av-1-verk fra Vinter 2026 eller reservere forhåndsvisning av Høst 2026 med tilpasset kabellengde.",
      "gifts.t2.price": "Fra €1 450",
      "gifts.t3.num": "03 · Personlig dedikasjon",
      "gifts.t3.title": "Messinggravering & trekasse",
      "gifts.t3.desc": "Kostnadsfritt med enhver gavelampe: initialer eller dato diskret gravert på baksiden av den massive messingplaten, håndskrevet bomullskort og forsikret hvit-hanske-levering.",
      "gifts.t3.price": "Inkludert gratis",
      "gifts.select": "Velg →",
      "gifts.form.kicker": "Atelierets gavedisk",
      "gifts.form.title": "Forbered en privat gaveforsendelse",
      "gifts.form.lead": "Vårt studio i Riga svarer innen 24 timer med leveringstidspunkt, korrektur på voksforseglet tekst og faktura — skrin og sertifikater leveres i hele Europa innen 4 virkedager.",
      "gifts.form.format": "Gaveformat",
      "gifts.form.opt1": "Treprøveskrinet (€120 · Krediteres)",
      "gifts.form.opt2": "Privat bestillingssertifikat (Fra €1 450)",
      "gifts.form.opt3": "Gavelampe + privat messinggravering",
      "gifts.form.senderName": "Ditt navn",
      "gifts.form.senderNamePh": "Fullt navn",
      "gifts.form.senderEmail": "Din e-post",
      "gifts.form.senderEmailPh": "navn@domene.no",
      "gifts.form.recipientName": "Mottakers navn",
      "gifts.form.recipientNamePh": "Valgfritt",
      "gifts.form.deliveryCity": "Leveringsby & land",
      "gifts.form.deliveryCityPh": "f.eks. Oslo, Norge / Riga",
      "gifts.form.note": "Dedikasjon eller graveringsdato",
      "gifts.form.notePh": "Håndskrevet hilsen til bomullskortet eller dato for gravering",
      "gifts.form.submit": "Be om privat gavedossier",
      "gifts.form.confirmTitle": "Gaveforespørsel registrert for {name}.",
      "gifts.form.confirmBody": "{opt} — vårt studio i Riga kontakter {email} innen 24 timer.",
      "gifts.form.confirmMail": "Send direkte på e-post →",

      "about.title": "Om oss — ORLUM · Riga Atelier",
      "about.hero.kicker": "Riga Atelier · Grunnlagt i Latvia",
      "about.hero.title": "Født av latviske stormer.<br />Formet for hånd i Riga.",
      "about.hero.sub": "ORLUM skaper arkitektoniske 1-av-1-lamper av vindfelt myreik, bjørk og baltisk ask — og forvandler sjeldne skogssilhuetter til rolige 2700K lysskulpturer.",
      "about.phil.kicker": "Vår filosofi",
      "about.phil.title": "Vi feller aldri et levende tre.<br />Naturen tegner den første linjen.",
      "about.phil.p1": "Hver vinter i Gauja-dalene, Ķemeri-myrene og langs Kurzeme-kysten feller Østersjø-stormer grener formet av over et århundre med vind, frost og nordisk lys. Vi går til fots og velger kun ni verk i året.",
      "about.phil.p2": "I det kjente universet dannes gull og diamanter i milliarder av stjerner — men treverk finnes bare på én levende planet. Hver ORLUM-lampe hedrer denne sjeldenheten ved å bevare naturens egen bue sammen med sertifisert europeisk elektroteknikk.",
      "about.m1": "1-av-1-utgaver per år",
      "about.m2": "Sakte naturlig lufttørking",
      "about.m3": "CRI 97+ varm optikk",
      "about.m4": "Treinnbundet pass",
      "about.studio.kicker": "Inne i studioet",
      "about.studio.title": "Atten måneder fra skog til lys.",
      "about.cap1a": "Rigas tørkehvelv",
      "about.cap1b": "Naturlig fuktbalanse",
      "about.cap2a": "Gauja-reservatet",
      "about.s1.num": "01 · Berging",
      "about.s1.title": "Storminnsamling",
      "about.s1.desc": "Hver gren GPS-logges på skogbunnen i fem vernede latviske områder — aldri felt, aldri frest etter mal.",
      "about.s2.num": "02 · Hvile",
      "about.s2.title": "18 måneders modning",
      "about.s2.desc": "Treverket hviler i vårt klimabalanserte studio i Riga til indre spenninger faller til ro og hver sprekk bevares.",
      "about.s3.num": "03 · Presisjon",
      "about.s3.title": "Uthuling & kabling",
      "about.s3.desc": "Hver gren skjæres ut for hånd til skjulte LED-kanaler og behandles utelukkende med ren baltisk bivoks og planteoljer.",
      "about.s4.num": "04 · Register",
      "about.s4.title": "Pass & trekasse",
      "about.s4.desc": "Signert med preget skinnmerke 1-av-1, ekte trepass og sendt i forsikret ISPM-15-transportkasse.",
      "about.makers.kicker": "Ingen standarddeler",
      "about.makers.title": "Kun sertifisert europeisk håndverk, fra kabel til lyskilde.",
      "about.makers.copy": "Hver usynlig komponent i en ORLUM-lampe er valgt fra Europas fremste belysningsingeniører og dokumentert i ditt fysiske trepass.",
      "about.mk1": "Flettet kabel",
      "about.mk2": "Lyskilde",
      "about.mk3": "LED-driver",
      "about.mk4": "Identitet",
      "about.close.kicker": "Vinter 2026-hvelvet",
      "about.close.title": "Utforsk gjeldende 1-av-1-utgaver",
      "about.close.sub": "Be om en 48-timers privat reservasjon eller avtal studiobesøk i Riga.",
      "about.close.btn1": "Se kolleksjoner",
      "about.close.btn2": "Prøveskrin & gaver",

      "col.title": "Kolleksjoner — ORLUM · Riga Atelier",
      "col.kicker": "Sesongarkiv & aktivt hvelv",
      "col.heading": "Kolleksjoner",
      "col.intro": "ORLUM lanserer strengt nummererte sesongutgaver når treverket fullfører 18 måneders naturlig tørking i Riga. Når et verk er anskaffet, gjentas silhuetten aldri.",
      "col.pill": "Kolleksjon 01 · Tilgjengelig nå",
      "col.edName": "Vinter 2026<br />Første solverv-hvelv",
      "col.edDesc": "Ni 1-av-1-lamper av vindfelt bjørk, myreik og baltisk ask. Hvert verk sendes med trepass og sydd skinnmerke.",
      "col.meta1": "09 utgaver",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 t privat reservasjon",
      "col.fAll": "Alle",
      "col.fHang": "Pendellamper",
      "col.fWall": "Vegginstallasjoner",
      "col.fTable": "Bordkunst",
      "col.countSuffix": "verk · Vinter 2026",
      "col.viewPiece": "Se utgave →",
      "col.upKicker": "Til tørking · Riga Studio",
      "col.upTitle": "Kommende kolleksjoner",
      "col.upNote": "Treverk som nå hviler i vårt studio i Riga. Bli med på listen for å motta bilder 72 timer før offentlig lansering.",
      "col.c2Badge": "Kolleksjon 02 · Høst 2026 · Kommer snart",
      "col.c2Name": "Rirkule (Burl)",
      "col.c2Desc": "Sjeldne bjørke- og orerirkuler berget fra gamle skoger i Vidzeme og Latgale. Skulptert for å fremheve virvlende årringer med skjult 2700K varm belysning.",
      "col.c3Badge": "Kolleksjon 03 · Vinter 2027 · Kommer snart",
      "col.c3Name": "Ask & Rav",
      "col.c3Desc": "Seks saltværbitte baltiske askemonolitter fra Kolka-neset og Slītere med forkullede sprekker og 2700K ravlys.",
      "col.waitPh1": "Din e-post for 72 t tidlig tilgang",
      "col.waitPh2": "Din e-post for privat forhåndsvisning",
      "col.notifyBtn": "Varsle meg",
      "col.waitThanks": "Registrerte {email} for {edition} (72 t privat forhåndsvisning).",

      "home.title": "ORLUM — 1-av-1 skulpturell trebelysning | Riga, Latvia",
      "home.hero.eyebrow": "Skulpturell trebelysning · Riga, Latvia",
      "home.hero.title": "Levende treverk,<br /><em>skåret til lys</em>",
      "home.hero.sub": "Ni 1-av-1-lamper i året — berget latvisk myreik og bjørk, hånduthult for varm 2700K-belysning.",
      "home.hero.cta": "Utforsk utgavene",
      "home.hero.scroll": "Rull",
      "home.craft.eyebrow": "Atelierprosess · Fire rolige stadier",
      "home.craft.title": "Fra vindfelt gren<br />til <em>nummerert lampe</em>",
      "home.craft.lead": "Hvert verk følger den naturlige bevegelsen i én falt gren. Ingenting bøyes eller kopieres — én vinterhøst gir ni signerte utgaver.",
      "home.c1.title": "Vindfelt treverk",
      "home.c1.desc": "Samlet inn etter vinterstormer i Gauja, Vidzeme og Daugava. Ingen levende trær blir felt.",
      "home.c2.title": "18 måneders modning",
      "home.c2.desc": "Langsom lufttørking i vårt studio i Riga stabiliserer kjerneveden før børsting og rå latvisk bivoks.",
      "home.c3.title": "Uthult 2700K-lys",
      "home.c3.desc": "Presisjonsskårne kanaler feller inn CRI 98 optisk LED eller munnblåst ravglass direkte i trekløften.",
      "home.c4.title": "Messingserie & CE",
      "home.c4.desc": "Testet etter EN 60598 med valgfri DALI-dimming og gravert 1-av-1 messingplate.",
      "home.cat.eyebrow": "Tre arkitektoniske former",
      "home.cat.title": "Tak, vegg & <em>bord</em>",
      "home.cat.note": "Velg en lampefamilie for å gå rett til tilgjengelige 1-av-1-verk og tilpasse kabellengde eller dimming.",
      "home.cat1.idx": "01 · Pendel",
      "home.cat1.title": "Taklamper",
      "home.cat1.desc": "Svevende trekroner over spisebord, kjøkkenøyer og rom med dobbel takhøyde.",
      "home.cat2.idx": "02 · Arkitektonisk",
      "home.cat2.title": "Vegglamper",
      "home.cat2.desc": "Skulpturelle veggrelieffer som kaster en myk 2700K-glorie over kalkpuss og stein.",
      "home.cat3.idx": "03 · Intim",
      "home.cat3.title": "Bordlamper",
      "home.cat3.desc": "Rotskulpturer i myreik og nattbordmonolitter som gløder stille i skumringen.",
      "home.cat.view": "Se →",
      "home.cat.editions": "{count} utgaver · Fra {price}",
      "home.gal.eyebrow": "I rommet · Interiørstudier",
      "home.gal.title": "Hvordan levende tre<br /><em>holder et rom</em>",
      "home.st1.title": "Det stille spisebordet",
      "home.st1.place": "Jūrmala · Tak",
      "home.st1.text": "En 115 cm Gauja-gren svever over rå eik og fyller kveldsbordet med blendingsfri 2700K-varme.",
      "home.st2.title": "Skygge på kalkpuss",
      "home.st2.place": "Rigas stille sentrum · Vegg",
      "home.st2.text": "Montert tett mot håndpusset leire gjør en ravspalte en smal gang til et kveldsgalleri.",
      "home.st3.title": "Skumring på arbeidsrommet",
      "home.st3.place": "Sigulda · Bord",
      "home.st3.text": "Skåret fra en stormløftet myreikrot hviler bordverket på lin og stein som en stille glo.",
      "home.st4.title": "Vinterlys innendørs",
      "home.st4.place": "Vidzeme-reservatet · Atelier",
      "home.st4.text": "Naturlige barksprekker og håndgnidd bivoks mykner lyset til baltisk høstskumring.",
      "home.vault.eyebrow": "Årshvelv · Enkeltutgaver",
      "home.vault.title": "Hvert verk, <em>individuelt</em>",
      "home.tab.all": "Alle",
      "home.tab.ceiling": "Tak",
      "home.tab.wall": "Vegg",
      "home.tab.table": "Bord",
      "home.tab.saved": "Lagrede",
      "home.empty": "Ingen lamper i denne visningen ennå.",
      "home.reserve": "Reserver 1 av 1",
      "home.portfolio": "Portefølje",
      "home.holdBtn": "Be om 48 t privat reservasjon",
      "home.close": "Lukk",
      "home.zoom": "Zoom"
    },

    da: {
      "nav.home": "Forside",
      "nav.about": "Om os",
      "nav.collections": "Kollektioner",
      "nav.passport": "Pas",
      "nav.gifts": "Gaver",
      "nav.cta": "Privat fremvisning",
      "nav.admin": "Atelier-admin",
      "nav.openMenu": "Åbn menu",
      "nav.closeMenu": "Luk menu",
      "footer.privacy": "Privatliv",
      "footer.terms": "Vilkår",
      "footer.origin": "Riga, Letland · 9 værker om året",
      "footer.originShort": "Riga · Letland · © 2026",
      "footer.impressum": "Impressum (LV)",
      "footer.privacyGdpr": "Privatliv & GDPR",
      "footer.acquisitionTerms": "Handelsbetingelser",
      "footer.cookies": "Cookies",
      "footer.warranty": "CE & proveniens",
      "footer.adminLogin": "Atelier-login",
      "mobile.foot": "Riga · Letland · atelier@orlum.lv",
      "mobile.origin": "Riga · Letland",

      "gifts.title": "Gaver & Prøveskrin — ORLUM · Riga Atelier",
      "gifts.hero.kicker": "Ateliergaver · Riga",
      "gifts.hero.title": "Giv et levende<br />kunstværk.",
      "gifts.hero.lead": "Hvad enten det markerer et nyt hjem, en arkitektonisk milepæl eller en privat samling, ankommer ORLUM-gaver i håndforarbejdet røget eg og voksforseglet bomuldspapir — aldrig i standardemballage.",
      "gifts.hero.cta": "Arrangér en gave →",
      "gifts.tiers.kicker": "Tre gaveformater",
      "gifts.tiers.title": "Kurateret til samlere og nye rum.",
      "gifts.t1.num": "01 · Taktil forsmag",
      "gifts.t1.title": "Træprøveskrinet",
      "gifts.t1.desc": "En præsentationsæske i røget eg foret med ubleget belgisk hør med håndvoksede prøver af moseeg, vortebirk og baltisk ask, børstet messing og bivoksbalsam. Hele beløbet på €120 modregnes ved køb af enhver lampe.",
      "gifts.t1.price": "€120 · EU-kurér",
      "gifts.t2.num": "02 · Træindbundet mappe",
      "gifts.t2.title": "Privat bestillingscertifikat",
      "gifts.t2.desc": "Udstedt i vores ægte mappe af røget eg og arkivbomuldspapir forseglet med bronzevoks. Giver modtageren mulighed for at vælge sit eget 1-af-1-værk fra Vinter 2026 eller reservere forhåndsvisning af Efterår 2026.",
      "gifts.t2.price": "Fra €1.450",
      "gifts.t3.num": "03 · Personlig dedikation",
      "gifts.t3.title": "Messinggravering & trækasse",
      "gifts.t3.desc": "Gratis ved enhver gavelampe: initialer eller dato diskret indgraveret på bagsiden af den massive messingplade, håndskrevet bomuldskort og forsikret levering.",
      "gifts.t3.price": "Inkluderet gratis",
      "gifts.select": "Vælg →",
      "gifts.form.kicker": "Atelierets gavekontor",
      "gifts.form.title": "Forbered en privat gaveforsendelse",
      "gifts.form.lead": "Vores studie i Riga svarer inden for 24 timer med leveringstid, korrektur på voksforseglet tekst og faktura — skrin og certifikater leveres i hele EU på 4 hverdage.",
      "gifts.form.format": "Gaveformat",
      "gifts.form.opt1": "Træprøveskrinet (€120 · Modregnes)",
      "gifts.form.opt2": "Privat bestillingscertifikat (Fra €1.450)",
      "gifts.form.opt3": "Gavelampe + privat messinggravering",
      "gifts.form.senderName": "Dit navn",
      "gifts.form.senderNamePh": "Fulde navn",
      "gifts.form.senderEmail": "Din e-mail",
      "gifts.form.senderEmailPh": "navn@domaene.dk",
      "gifts.form.recipientName": "Modtagers navn",
      "gifts.form.recipientNamePh": "Valgfrit",
      "gifts.form.deliveryCity": "Leveringsby & land",
      "gifts.form.deliveryCityPh": "f.eks. København, Danmark / Riga",
      "gifts.form.note": "Dedikation eller graveringsdato",
      "gifts.form.notePh": "Håndskrevet hilsen på bomuldskort eller dato til gravering",
      "gifts.form.submit": "Anmod om privat gavedossier",
      "gifts.form.confirmTitle": "Gaveforespørgsel noteret for {name}.",
      "gifts.form.confirmBody": "{opt} — vores studie i Riga skriver til {email} inden for 24 timer.",
      "gifts.form.confirmMail": "Send direkte via e-mail →",

      "about.title": "Om os — ORLUM · Riga Atelier",
      "about.hero.kicker": "Riga Atelier · Grundlagt i Letland",
      "about.hero.title": "Født af lettiske storme.<br />Formet i hånden i Riga.",
      "about.hero.sub": "ORLUM skaber arkitektoniske 1-af-1-lamper af vindfældet moseeg, birk og baltisk ask — og forvandler sjældne skovsilhuetter til stille 2700K lysskulpturer.",
      "about.phil.kicker": "Vores filosofi",
      "about.phil.title": "Vi fælder aldrig et levende træ.<br />Naturen tegner den første linje.",
      "about.phil.p1": "Hver vinter i Gauja-dalene, Ķemeri-moserne og ved Kurzeme-kysten fælder Østersøens storme grene formet af over et århundrede med vind, frost og nordisk lys. Vi går til fods og udvælger kun ni værker om året.",
      "about.phil.p2": "I det kendte univers skabes guld og diamanter i milliarder af stjerner — men træ findes kun på én levende planet. Hver ORLUM-lampe ærer denne sjældenhed ved at bevare naturens egen bue sammen med certificeret europæisk elhåndværk.",
      "about.m1": "1-af-1-udgaver om året",
      "about.m2": "Langsom naturlig lufttørring",
      "about.m3": "CRI 97+ varm optik",
      "about.m4": "Træindbundet pas",
      "about.studio.kicker": "Inde i studiet",
      "about.studio.title": "Atten måneder fra skov til lys.",
      "about.cap1a": "Rigas tørrekammer",
      "about.cap1b": "Naturlig fugtbalance",
      "about.cap2a": "Gauja-reservatet",
      "about.s1.num": "01 · Bjærgning",
      "about.s1.title": "Stormindsamling",
      "about.s1.desc": "Hver gren GPS-registreres på skovbunden i fem beskyttede lettiske områder — aldrig fældet, aldrig fræset efter skabelon.",
      "about.s2.num": "02 · Hvile",
      "about.s2.title": "18 måneders tørring",
      "about.s2.desc": "Træet hviler i vores klimabalancerede studie i Riga, til indre spændinger falder til ro og hver naturlig revne bevares.",
      "about.s3.num": "03 · Præcision",
      "about.s3.title": "Udhuling & kabler",
      "about.s3.desc": "Hver gren udhules i hånden til skjulte LED-kanaler og behandles udelukkende med ren baltisk bivoks og planteolier.",
      "about.s4.num": "04 · Register",
      "about.s4.title": "Pas & trækasse",
      "about.s4.desc": "Signeret med præget lædermærke 1-af-1, ægte træpas og afsendt i forsikret ISPM-15-trækasse.",
      "about.makers.kicker": "Ingen standarddele",
      "about.makers.title": "Kun certificeret europæisk håndværk, fra ledning til lyskilde.",
      "about.makers.copy": "Hver skjult komponent i en ORLUM-lampe er valgt fra Europas bedste belysningsingeniører og dokumenteret i dit fysiske træpas.",
      "about.mk1": "Flettet ledning",
      "about.mk2": "Lyskilde",
      "about.mk3": "LED-driver",
      "about.mk4": "Identitet",
      "about.close.kicker": "Vinter 2026-kollektion",
      "about.close.title": "Udforsk aktuelle 1-af-1-udgaver",
      "about.close.sub": "Anmod om 48 timers privat reservation eller book studiebesøg i Riga.",
      "about.close.btn1": "Se kollektioner",
      "about.close.btn2": "Prøveskrin & gaver",

      "col.title": "Kollektioner — ORLUM · Riga Atelier",
      "col.kicker": "Sæsonarkiv & aktivt hvelv",
      "col.heading": "Kollektioner",
      "col.intro": "ORLUM udgiver strengt nummererede sæsonkollektioner, når træet fuldfører sin 18 måneders tørring i Riga. Når et værk er erhvervet, gentages dets silhuet aldrig.",
      "col.pill": "Kollektion 01 · Tilgængelig nu",
      "col.edName": "Vinter 2026<br />Første solhvervs-kollektion",
      "col.edDesc": "Ni 1-af-1-lamper af vindfældet birk, moseeg og baltisk ask. Hvert værk sendes med træpas og syet lædermærke.",
      "col.meta1": "09 udgaver",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 t privat reservation",
      "col.fAll": "Alle",
      "col.fHang": "Pendler",
      "col.fWall": "Væginstallationer",
      "col.fTable": "Bordkunst",
      "col.countSuffix": "værker · Vinter 2026",
      "col.viewPiece": "Se udgave →",
      "col.upKicker": "Til tørring · Riga Studio",
      "col.upTitle": "Kommende kollektioner",
      "col.upNote": "Træ som netop nu hviler i vores studie i Riga. Tilmeld dig listen og modtag billeder 72 timer før offentlig lancering.",
      "col.c2Badge": "Kollektion 02 · Efterår 2026 · Kommer snart",
      "col.c2Name": "Knudetræ (Burl)",
      "col.c2Desc": "Sjældne birke- og elleknuder reddet fra gamle skove i Vidzeme og Latgale. Skulpteret for at afsløre hvirvlende åretegninger med skjult 2700K varmt lys.",
      "col.c3Badge": "Kollektion 03 · Vinter 2027 · Kommer snart",
      "col.c3Name": "Ask & Rav",
      "col.c3Desc": "Seks saltvejrbidte baltiske askemonolitter fra Kolka og Slītere med forkullede revner og 2700K ravlys.",
      "col.waitPh1": "Din e-mail til 72 t tidlig adgang",
      "col.waitPh2": "Din e-mail til privat forhåndsvisning",
      "col.notifyBtn": "Giv mig besked",
      "col.waitThanks": "Registrerede {email} til {edition} (72 t privat forhåndsvisning).",

      "home.title": "ORLUM — 1-af-1 skulpturel træbelysning | Riga, Letland",
      "home.hero.eyebrow": "Skulpturel træbelysning · Riga, Letland",
      "home.hero.title": "Levende træ,<br /><em>skåret i lys</em>",
      "home.hero.sub": "Ni 1-af-1-lamper om året — bjærget lettisk moseeg og birk, håndudhulet til varmt 2700K-lys.",
      "home.hero.cta": "Udforsk udgaverne",
      "home.hero.scroll": "Rul",
      "home.craft.eyebrow": "Atelierproces · Fire stille stadier",
      "home.craft.title": "Fra vindfældet gren<br />til <em>nummereret lampe</em>",
      "home.craft.lead": "Hvert værk følger en falden grens naturlige bevægelse. Intet bøjes eller kopieres — én vinterhøst giver ni signerede udgaver.",
      "home.c1.title": "Vindfældet træ",
      "home.c1.desc": "Indsamlet efter vinterstorme i Gauja, Vidzeme og Daugava. Intet levende træ fældes nogensinde.",
      "home.c2.title": "18 måneders lagring",
      "home.c2.desc": "Langsom lufttørring i vores studie i Riga stabiliserer kerneveddet før børstning og rå lettisk bivoks.",
      "home.c3.title": "Udhulet 2700K-lys",
      "home.c3.desc": "Præcisionsskårne kanaler skjuler CRI 98 LED-optik eller mundblæst ravglas direkte i træets kløft.",
      "home.c4.title": "Messingserie & CE",
      "home.c4.desc": "Testet efter EN 60598 med valgfri DALI-dæmpning og graveret 1-af-1 messingplade.",
      "home.cat.eyebrow": "Tre arkitektoniske former",
      "home.cat.title": "Loft, væg & <em>bord</em>",
      "home.cat.note": "Vælg en lampefamilie for at gå direkte til tilgængelige 1-af-1-værker og tilpasse ledningslængde eller dæmpning.",
      "home.cat1.idx": "01 · Pendel",
      "home.cat1.title": "Loftlamper",
      "home.cat1.desc": "Svævende trækroner over spiseborde, køkkenøer og højloftede rum.",
      "home.cat2.idx": "02 · Arkitektonisk",
      "home.cat2.title": "Væglamper",
      "home.cat2.desc": "Skulpturelle vægrelieffer, der kaster en blød 2700K-glorie over kalkpuds og sten.",
      "home.cat3.idx": "03 · Intim",
      "home.cat3.title": "Bordlamper",
      "home.cat3.desc": "Rodskulpturer i moseeg og monolitter, der gløder blidt i skumringen.",
      "home.cat.view": "Se →",
      "home.cat.editions": "{count} udgaver · Fra {price}",
      "home.gal.eyebrow": "I rummet · Interiørstudier",
      "home.gal.title": "Hvordan levende træ<br /><em>bærer et rum</em>",
      "home.st1.title": "Det stille spisebord",
      "home.st1.place": "Jūrmala · Loft",
      "home.st1.text": "En 115 cm Gauja-gren svæver over rå eg og bader aftenbordet i blændfri 2700K-varme.",
      "home.st2.title": "Skygge på kalkpuds",
      "home.st2.place": "Rigas stille centrum · Væg",
      "home.st2.text": "Monteret plant mod håndpudset ler forvandler en ravspalte en smal gang til et aftengalleri.",
      "home.st3.title": "Skumring i arbejdsværelset",
      "home.st3.place": "Sigulda · Bord",
      "home.st3.text": "Skåret af en stormløftet moseegsrod hviler bordværket på hør og sten som en stille glød.",
      "home.st4.title": "Vinterlys indendørs",
      "home.st4.place": "Vidzeme-reservatet · Atelier",
      "home.st4.text": "Naturlige barkrevner og håndgnedet bivoks blødgør lyset til baltisk efterårsskumring.",
      "home.vault.eyebrow": "Årshvelv · Enkeltudgaver",
      "home.vault.title": "Hvert værk, <em>individuelt</em>",
      "home.tab.all": "Alle",
      "home.tab.ceiling": "Loft",
      "home.tab.wall": "Væg",
      "home.tab.table": "Bord",
      "home.tab.saved": "Gemte",
      "home.empty": "Ingen lamper i denne visning endnu.",
      "home.reserve": "Reservér 1 af 1",
      "home.portfolio": "Portefølje",
      "home.holdBtn": "Anmod om 48 t privat reservation",
      "home.close": "Luk",
      "home.zoom": "Zoom"
    },

    fi: {
      "nav.home": "Etusivu",
      "nav.about": "Meistä",
      "nav.collections": "Kokoelmat",
      "nav.passport": "Passi",
      "nav.gifts": "Lahjat",
      "nav.cta": "Yksityisesittely",
      "nav.admin": "Ateljeen hallinta",
      "nav.openMenu": "Avaa valikko",
      "nav.closeMenu": "Sulje valikko",
      "footer.privacy": "Tietosuoja",
      "footer.terms": "Ehdot",
      "footer.origin": "Riika, Latvia · 9 teosta vuodessa",
      "footer.originShort": "Riika · Latvia · © 2026",
      "footer.impressum": "Yritystiedot (LV)",
      "footer.privacyGdpr": "Tietosuoja & GDPR",
      "footer.acquisitionTerms": "Ostoehdot",
      "footer.cookies": "Evästeet",
      "footer.warranty": "CE & alkuperä",
      "footer.adminLogin": "Ateljeen kirjautuminen",
      "mobile.foot": "Riika · Latvia · atelier@orlum.lv",
      "mobile.origin": "Riika · Latvia",

      "gifts.title": "Lahjat & Puunäytelaatikko — ORLUM · Riian ateljee",
      "gifts.hero.kicker": "Ateljeen lahjat · Riika",
      "gifts.hero.title": "Anna lahjaksi elävä<br />taideteos.",
      "gifts.hero.lead": "Uuden kodin, arkkitehtonisen merkkipaalun tai yksityiskokoelman kunniaksi ORLUM-lahjat saapuvat käsin viimeistellyssä savutammessa ja vahasinetöidyssä puuvillapaperissa — eivät koskaan tavallisessa pakkauksessa.",
      "gifts.hero.cta": "Järjestä lahja →",
      "gifts.tiers.kicker": "Kolme lahjamuotoa",
      "gifts.tiers.title": "Kuratoitu keräilijöille ja uusiin tiloihin.",
      "gifts.t1.num": "01 · Kosketeltava esikatselu",
      "gifts.t1.title": "Puunäytelaatikko",
      "gifts.t1.desc": "Valkaisemattomalla belgialaisella pellavalla vuorattu savutamminen esittelyrasia, jossa on käsin vahattuja suotammen, rauduskoivun ja Baltian saarnen näytteitä, harjattua messinkiä ja mehiläisvahabalsamia. Koko €120 arvo hyvitetään minkä tahansa valaisimen hinnasta.",
      "gifts.t1.price": "€120 · EU-kuriiri",
      "gifts.t2.num": "02 · Puukantinen kansio",
      "gifts.t2.title": "Yksityistilauksen lahjakortti",
      "gifts.t2.desc": "Toimitetaan aidossa savutammisessa ja arkistopuuvillaisessa kansiossa pronssivahasinetillä. Lahjan saaja voi valita oman 1-of-1-teoksensa Talvi 2026 -kokoelmasta tai varata etuoston Syksy 2026 -kokoelmaan.",
      "gifts.t2.price": "Alkaen €1 450",
      "gifts.t3.num": "03 · Henkilökohtainen omistus",
      "gifts.t3.title": "Messinkikaiverrus & puulaatikko",
      "gifts.t3.desc": "Veloituksetta jokaisen lahjavalaisimen mukana: nimikirjaimet tai päivämäärä huomaamattomasti kaiverrettuna messinkisen sarjalaatan taakse, käsin kirjoitettu puuvillakortti ja vakuutettu erikoistoimitus.",
      "gifts.t3.price": "Sisältyy maksutta",
      "gifts.select": "Valitse →",
      "gifts.form.kicker": "Ateljeen lahjapalvelu",
      "gifts.form.title": "Valmistele yksityinen lahjalähetys",
      "gifts.form.lead": "Riian studiomme vastaa 24 tunnin kuluessa toimitusajasta, vahasinetöidyn tekstin vedoksesta ja laskusta — näytelaatikot ja lahjakortit toimitetaan EU:ssa 4 arkipäivässä.",
      "gifts.form.format": "Lahjamuoto",
      "gifts.form.opt1": "Puunäytelaatikko (€120 · Hyvitetään)",
      "gifts.form.opt2": "Yksityistilauksen lahjakortti (Alkaen €1 450)",
      "gifts.form.opt3": "Lahjavalaisin + yksityinen messinkikaiverrus",
      "gifts.form.senderName": "Nimesi",
      "gifts.form.senderNamePh": "Koko nimi",
      "gifts.form.senderEmail": "Sähköpostisi",
      "gifts.form.senderEmailPh": "nimi@verkkotunnus.fi",
      "gifts.form.recipientName": "Vastaanottajan nimi",
      "gifts.form.recipientNamePh": "Valinnainen",
      "gifts.form.deliveryCity": "Toimituskaupunki & maa",
      "gifts.form.deliveryCityPh": "esim. Helsinki, Suomi / Riika",
      "gifts.form.note": "Omistuskirjoitus tai kaiverruspäivämäärä",
      "gifts.form.notePh": "Käsin kirjoitettava viesti korttiin tai päivämäärä messinkilaattaan",
      "gifts.form.submit": "Pyydä yksityinen lahjaesitys",
      "gifts.form.confirmTitle": "Lahjapyyntö kirjattu: {name}.",
      "gifts.form.confirmBody": "{opt} — Riian studiomme ottaa yhteyttä osoitteeseen {email} 24 tunnin kuluessa.",
      "gifts.form.confirmMail": "Lähetä suoraan sähköpostitse →",

      "about.title": "Meistä — ORLUM · Riian ateljee",
      "about.hero.kicker": "Riian ateljee · Perustettu Latviassa",
      "about.hero.title": "Syntynyt Latvian myrskyistä.<br />Muotoiltu käsin Riiassa.",
      "about.hero.sub": "ORLUM valmistaa arkkitehtonisia 1-of-1-valaisimia myrskyn kaatamasta suotammesta, rauduskoivusta ja Baltian saarnesta — muuttaen harvinaiset metsäsiluetit hiljaisiksi 2700K valoveistoksiksi.",
      "about.phil.kicker": "Filosofiamme",
      "about.phil.title": "Emme koskaan kaada elävää puuta.<br />Luonto piirtää ensimmäisen viivan.",
      "about.phil.p1": "Joka talvi Gaujan rotkoissa, Ķemerin soilla ja Kuurinmaan rannikolla Itämeren myrskyt pudottavat oksia, joita tuuli, pakkanen ja pohjoinen valo ovat muovanneet yli vuosisadan. Kuljemme suojelualueilla jalan ja valitsemme vain yhdeksän teosta vuodessa.",
      "about.phil.p2": "Tunnetussa universumissa kulta ja timantit syntyvät miljardeissa tähdissä, mutta puuta on vain yhdellä elävällä planeetalla. Jokainen ORLUM-valaisin kunnioittaa tätä harvinaisuutta yhdistämällä luonnon kaaren sertifioituun eurooppalaiseen sähkötekniikkaan.",
      "about.m1": "1-of-1-teosta vuodessa",
      "about.m2": "Hidas luonnollinen kuivaus",
      "about.m3": "CRI 97+ lämmin optiikka",
      "about.m4": "Puukantinen passi",
      "about.studio.kicker": "Studion sisällä",
      "about.studio.title": "Kahdeksantoista kuukautta metsästä valoksi.",
      "about.cap1a": "Riian kuivausholvi",
      "about.cap1b": "Luonnollinen kosteustasapaino",
      "about.cap2a": "Gaujan suojelualue",
      "about.s1.num": "01 · Talteenotto",
      "about.s1.title": "Myrskypuun pelastus",
      "about.s1.desc": "Jokainen oksa kirjataan GPS-koordinaatein viidellä suojellulla alueella Latviassa — koskaan ei kaadeta eikä jyrsitä muottiin.",
      "about.s2.num": "02 · Lepo",
      "about.s2.title": "18 kuukauden kuivaus",
      "about.s2.desc": "Puu lepää ilmasto-ohjatussa Riian studiossamme, kunnes sisäiset jännitykset asettuvat ja jokainen luonnollinen halkeama säilyy.",
      "about.s3.num": "03 · Tarkkuus",
      "about.s3.title": "Koverrus & johdotus",
      "about.s3.desc": "Jokainen runko koverretaan käsin optisille LED-kanaville ja käsitellään vain puhtaalla Baltian mehiläisvahalla ja kasviöljyillä.",
      "about.s4.num": "04 · Rekisteri",
      "about.s4.title": "Passi & puulaatikko",
      "about.s4.desc": "Signeerattu kohokuvioidulla 1-of-1-nahkamerkillä, aidolla puupassilla ja lähetetty vakuutetussa ISPM-15-puulaatikossa.",
      "about.makers.kicker": "Ei massaosia",
      "about.makers.title": "Vain sertifioitua eurooppalaista käsityötä johdosta polttimoon.",
      "about.makers.copy": "Jokainen ORLUM-valaisimen piilotettu osa on valittu Euroopan parhailta valaistusinsinööreiltä ja kirjattu fyysiseen puupassiisi.",
      "about.mk1": "Punottu johto",
      "about.mk2": "Valonlähde",
      "about.mk3": "LED-liitäntälaite",
      "about.mk4": "Identiteetti",
      "about.close.kicker": "Talvi 2026 -kokoelma",
      "about.close.title": "Tutustu nykyisiin 1-of-1-teoksiin",
      "about.close.sub": "Pyydä 48 tunnin yksityisvaraus tai sovi studiovierailu Riiassa.",
      "about.close.btn1": "Katso kokoelmat",
      "about.close.btn2": "Näytelaatikko & lahjat",

      "col.title": "Kokoelmat — ORLUM · Riian ateljee",
      "col.kicker": "Kausiarkisto & avoin kokoelma",
      "col.heading": "Kokoelmat",
      "col.intro": "ORLUM julkaisee tarkasti numeroituja kausikokoelmia, kun puu on käynyt läpi 18 kuukauden luonnollisen kuivauksen Riiassa. Hankittu siluetti ei toistu koskaan.",
      "col.pill": "Kokoelma 01 · Saatavilla nyt",
      "col.edName": "Talvi 2026<br />Ensimmäinen seisauskokoelma",
      "col.edDesc": "Yhdeksän 1-of-1-valaisinta myrskyn kaatamasta rauduskoivusta, suotammesta ja Baltian saarnesta. Jokainen teos toimitetaan puupassin ja ommellun nahkamerkin kanssa.",
      "col.meta1": "09 teosta",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 h yksityisvaraus",
      "col.fAll": "Kaikki",
      "col.fHang": "Riippuvalaisimet",
      "col.fWall": "Seinäinstallaatiot",
      "col.fTable": "Pöytätaide",
      "col.countSuffix": "teosta · Talvi 2026",
      "col.viewPiece": "Katso teos →",
      "col.upKicker": "Kuivumassa · Riian studio",
      "col.upTitle": "Tulevat kokoelmat",
      "col.upNote": "Puu lepää parhaillaan Riian studiossamme. Liity ennakkolistalle saadaksesi syykuvat 72 tuntia ennen julkaisua.",
      "col.c2Badge": "Kokoelma 02 · Syksy 2026 · Tulossa pian",
      "col.c2Name": "Pahka (Burl)",
      "col.c2Desc": "Harvinaisia koivun ja lepän pahkoja Vidzemen ja Latgalen ikimetsistä. Veistetty paljastamaan pyörteiset syykuviot kätketyllä 2700K lämpimällä valolla.",
      "col.c3Badge": "Kokoelma 03 · Talvi 2027 · Tulossa pian",
      "col.c3Name": "Saarni & Meripihka",
      "col.c3Desc": "Kuusi suolatuulen kuluttamaa Baltian saarnimonoliittia Kolkanniemeltä ja Slīterestä, hiiltynein halkeamin ja 2700K meripihkavalolla.",
      "col.waitPh1": "Sähköpostisi 72 h etuoikeuteen",
      "col.waitPh2": "Sähköpostisi yksityisesikatseluun",
      "col.notifyBtn": "Ilmoita minulle",
      "col.waitThanks": "Rekisteröity {email} — {edition} 72 h yksityisesikatseluun.",

      "home.title": "ORLUM — 1-of-1 veistoksellinen puuvalaistus | Riika, Latvia",
      "home.hero.eyebrow": "Veistoksellinen puuvalaistus · Riika, Latvia",
      "home.hero.title": "Elävä puu,<br /><em>valoksi veistetty</em>",
      "home.hero.sub": "Yhdeksän 1-of-1-valaisinta vuodessa — pelastettua latvialaista suotammea ja rauduskoivua, käsin koverrettuna lämpimälle 2700K-valolle.",
      "home.hero.cta": "Tutustu teoksiin",
      "home.hero.scroll": "Vieritä",
      "home.craft.eyebrow": "Ateljeen prosessi · Neljä hiljaista vaihetta",
      "home.craft.title": "Myrskyn kaatamasta oksasta<br /><em>numeroiduksi valaisimeksi</em>",
      "home.craft.lead": "Jokainen teos seuraa yhden pudonneen oksan luonnollista elettä. Mitään ei taivuteta eikä kopioida — yhden talven sato tuottaa yhdeksän signeerattua teosta.",
      "home.c1.title": "Myrskyn kaatama puu",
      "home.c1.desc": "Kerätty talvimyrskyjen jälkeen Gaujan, Vidzemen ja Daugavan suojelualueilta. Yhtään elävää puuta ei kaadeta.",
      "home.c2.title": "18 kuukauden kuivaus",
      "home.c2.desc": "Hidas ilmakuivaus Riian studiossa vakauttaa sydänpuun ennen käsin harjausta ja latvialaista mehiläisvahaa.",
      "home.c3.title": "Koverrettu 2700K-valo",
      "home.c3.desc": "Tarkasti koverretut kanavat kätkevät CRI 98 LED-optiikan tai suupuhalletun meripihkalasin suoraan puun halkeamaan.",
      "home.c4.title": "Messinkisarja & CE",
      "home.c4.desc": "Testattu EN 60598 -standardin mukaisesti DALI-himmennyksellä ja kaiverretulla 1-of-1-messinkilaatalla.",
      "home.cat.eyebrow": "Kolme arkkitehtonista muotoa",
      "home.cat.title": "Katto, seinä & <em>pöytä</em>",
      "home.cat.note": "Valitse valaisinperhe siirtyäksesi suoraan saatavilla oleviin 1-of-1-teoksiin ja räätälöidäksesi johdon pituuden.",
      "home.cat1.idx": "01 · Ripustettava",
      "home.cat1.title": "Kattovalaisimet",
      "home.cat1.desc": "Leijuvat puukatokset ruokapöytien, keittiösaarekkeiden ja korkeiden salien ylle.",
      "home.cat2.idx": "02 · Arkkitehtoninen",
      "home.cat2.title": "Seinävalaisimet",
      "home.cat2.desc": "Veistokselliset seinäreliefit, jotka luovat pehmeän 2700K-kehän kalkkirappaukselle ja kivelle.",
      "home.cat3.idx": "03 · Intiimi",
      "home.cat3.title": "Pöytävalaisimet",
      "home.cat3.desc": "Suotammen juuriveistokset ja yöpöytämonoliitit, jotka hehkuvat pehmeästi hämärässä.",
      "home.cat.view": "Katso →",
      "home.cat.editions": "{count} teosta · Alkaen {price}",
      "home.gal.eyebrow": "Tilassa · Sisustustutkielmat",
      "home.gal.title": "Kuinka elävä puu<br /><em>kannattelee tilaa</em>",
      "home.st1.title": "Hiljainen ruokapöytä",
      "home.st1.place": "Jūrmala · Katto",
      "home.st1.text": "115 cm Gaujan oksa leijuu raakatammen yllä valaisten iltapöydän häikäisemättömällä 2700K-lämmöllä.",
      "home.st2.title": "Varjo kalkkirappauksella",
      "home.st2.place": "Riian hiljainen keskusta · Seinä",
      "home.st2.text": "Käsin tasoitettuun savirappaukseen kiinnitetty meripihkahalkeama muuttaa kapean käytävän iltagalleriaksi.",
      "home.st3.title": "Hämärä työhuoneessa",
      "home.st3.place": "Sigulda · Pöytä",
      "home.st3.text": "Myrskyn nostamasta suotammen juuresta veistetty pöytäteos lepää pellavalla ja kivellä kuin hiljainen hiillos.",
      "home.st4.title": "Talvivalo sisätiloissa",
      "home.st4.place": "Vidzemen suojelualue · Ateljee",
      "home.st4.text": "Luonnolliset kuorenhalkeamat ja käsin hierottu mehiläisvaha pehmentävät valon Baltian syysillan kullaksi.",
      "home.vault.eyebrow": "Vuosikokoelma · Yksittäisteokset",
      "home.vault.title": "Jokainen teos, <em>erikseen</em>",
      "home.tab.all": "Kaikki",
      "home.tab.ceiling": "Katto",
      "home.tab.wall": "Seinä",
      "home.tab.table": "Pöytä",
      "home.tab.saved": "Tallennetut",
      "home.empty": "Tässä näkymässä ei ole vielä valaisimia.",
      "home.reserve": "Varaa 1 of 1",
      "home.portfolio": "Salkku",
      "home.holdBtn": "Pyydä 48 h yksityisvaraus",
      "home.close": "Sulje",
      "home.zoom": "Suurenna"
    },

    is: {
      "nav.home": "Heim",
      "nav.about": "Um okkur",
      "nav.collections": "Söfn",
      "nav.passport": "Vegabréf",
      "nav.gifts": "Gjafir",
      "nav.cta": "Einkasýning",
      "nav.admin": "Vinnustofa",
      "nav.openMenu": "Opna valmynd",
      "nav.closeMenu": "Loka valmynd",
      "footer.privacy": "Persónuvernd",
      "footer.terms": "Skilmálar",
      "footer.origin": "Ríga, Lettland · 9 verk á ári",
      "footer.originShort": "Ríga · Lettland · © 2026",
      "footer.impressum": "Upplýsingar (LV)",
      "footer.privacyGdpr": "Persónuvernd & GDPR",
      "footer.acquisitionTerms": "Kauptilmálar",
      "footer.cookies": "Vafrakökur",
      "footer.warranty": "CE & uppruni",
      "footer.adminLogin": "Innskráning vinnustofu",
      "mobile.foot": "Ríga · Lettland · atelier@orlum.lv",
      "mobile.origin": "Ríga · Lettland",

      "gifts.title": "Gjafir & Viðarsýniskassi — ORLUM · Ríga vinnustofa",
      "gifts.hero.kicker": "Gjafir vinnustofu · Ríga",
      "gifts.hero.title": "Gefðu lifandi<br />listaverk.",
      "gifts.hero.lead": "Hvort sem fagnað er nýju heimili, arkitektúráfangum eða einkasafni berast ORLUM gjafir í handunnum reyktum eikarkassa og vaxinnsigluðum bómullarpappír — aldrei í fjöldaframleiddum umbúðum.",
      "gifts.hero.cta": "Panta gjöf →",
      "gifts.tiers.kicker": "Þrjú gjafaform",
      "gifts.tiers.title": "Valið fyrir safnara og ný rými.",
      "gifts.t1.num": "01 · Áþreifanleg forskoðun",
      "gifts.t1.title": "Viðarsýniskassinn",
      "gifts.t1.desc": "Kassi úr reyktri eik fóðraður óbleiktu belgísku líni með handvöxuðum sýnum úr mýrareik, birki og Eystrasaltsaski, burstuðu messingi og býflugnavaxáburði. Fullt €120 virði dregst frá kaupum á hvaða lampa sem er.",
      "gifts.t1.price": "€120 · Evrópusending",
      "gifts.t2.num": "02 · Viðarbundin mappa",
      "gifts.t2.title": "Einkapöntunarskírteini",
      "gifts.t2.desc": "Afhent í ekta möppu úr reyktri eik og skjalabómullarpappír innsigluðum með bronsvaxi. Viðtakandi velur sitt eigið 1-af-1 verk úr Vetur 2026 eða fær forgang í Haust 2026 með sérsniðinni snúrulengd.",
      "gifts.t2.price": "Frá €1.450",
      "gifts.t3.num": "03 · Persónuleg tileinkun",
      "gifts.t3.title": "Messinggröftur & trékassi",
      "gifts.t3.desc": "Innifalið án endurgjalds með hverjum gjafalampa: upphafsstafir eða dagsetning látlaust grafið á bakhlið messingplötunnar, handskrifað bómullarkort og tryggð sérflutningasending.",
      "gifts.t3.price": "Innifalið án kostnaðar",
      "gifts.select": "Velja →",
      "gifts.form.kicker": "Gjafaþjónusta vinnustofu",
      "gifts.form.title": "Undirbúa einkagjafasendingu",
      "gifts.form.lead": "Vinnustofa okkar í Ríga svarar innan 24 klukkustunda með sendingartíma, próförk að vaxinnsigluðum texta og reikningi — sýniskassar og skírteini berast innan Evrópu á 4 virkum dögum.",
      "gifts.form.format": "Gjafaform",
      "gifts.form.opt1": "Viðarsýniskassinn (€120 · Dregst frá kaupum)",
      "gifts.form.opt2": "Einkapöntunarskírteini (Frá €1.450)",
      "gifts.form.opt3": "Gjafalampi + persónulegur messinggröftur",
      "gifts.form.senderName": "Nafn þitt",
      "gifts.form.senderNamePh": "Fullt nafn",
      "gifts.form.senderEmail": "Netfang þitt",
      "gifts.form.senderEmailPh": "nafn@len.is",
      "gifts.form.recipientName": "Nafn viðtakanda",
      "gifts.form.recipientNamePh": "Valfrjálst",
      "gifts.form.deliveryCity": "Borg og land afhendingar",
      "gifts.form.deliveryCityPh": "t.d. Reykjavík, Ísland / Ríga",
      "gifts.form.note": "Tileinkun eða dagsetning fyrir gröft",
      "gifts.form.notePh": "Handskrifuð kveðja á bómullarkort eða dagsetning á messingplötu",
      "gifts.form.submit": "Óska eftir einkagjafamöppu",
      "gifts.form.confirmTitle": "Gjafabeiðni skráð fyrir {name}.",
      "gifts.form.confirmBody": "{opt} — vinnustofa okkar í Ríga skrifar til {email} innan 24 klukkustunda.",
      "gifts.form.confirmMail": "Senda beint í tölvupósti →",

      "about.title": "Um okkur — ORLUM · Ríga vinnustofa",
      "about.hero.kicker": "Ríga vinnustofa · Stofnað í Lettlandi",
      "about.hero.title": "Fædd úr lettneskum stormum.<br />Mótuð í höndunum í Ríga.",
      "about.hero.sub": "ORLUM skapar arkitektúríska 1-af-1 lampa úr vindfelldri mýrareik, birki og Eystrasaltsaski — og breytir sjaldgæfum skógarlínum í kyrrlátar 2700K ljósskúlptúra.",
      "about.phil.kicker": "Heimspeki okkar",
      "about.phil.title": "Við fellum aldrei lifandi tré.<br />Náttúran dregur fyrstu línuna.",
      "about.phil.p1": "Á hverjum vetri í Gauja-dölum, Ķemeri-mýrum og við Kurzeme-strönd fella Eystrasaltsstormar greinar mótaðar af yfir öld af vindi, frosti og norrænu ljósi. Við göngum fótgangandi og veljum aðeins níu verk á ári.",
      "about.phil.p2": "Í þekktum alheimi verða gull og demantar til í milljörðum stjarna — en viður er aðeins til á einni lifandi plánetu. Hver ORLUM lampi heiðrar þann sjaldgæfleika með vottuðu evrópsku rafmagnshandverki.",
      "about.m1": "1-af-1 verk á ári",
      "about.m2": "Hæg náttúruleg þurrkun",
      "about.m3": "CRI 97+ hlý lýsing",
      "about.m4": "Viðarbundið vegabréf",
      "about.studio.kicker": "Innan vinnustofunnar",
      "about.studio.title": "Átján mánuðir úr skógi í ljós.",
      "about.cap1a": "Þurrkhvelfing í Ríga",
      "about.cap1b": "Náttúrulegt rakajafnvægi",
      "about.cap2a": "Gauja-friðland",
      "about.s1.num": "01 · Björgun",
      "about.s1.title": "Stormsöfnun",
      "about.s1.desc": "Hver grein er GPS-skráð á skógarbotni í fimm vernduðum svæðum í Lettlandi — aldrei felld né fræst eftir sniði.",
      "about.s2.num": "02 · Hvíld",
      "about.s2.title": "18 mánaða þurrkun",
      "about.s2.desc": "Viðurinn hvílir í loftstýrðri vinnustofu okkar í Ríga þar til innri spenna jafnast og sérhver náttúruleg sprunga helst.",
      "about.s3.num": "03 · Nákvæmni",
      "about.s3.title": "Úrholun & raflagnir",
      "about.s3.desc": "Hver grein er handskorin fyrir faldar LED-rásir og aðeins meðhöndluð með hreinu Eystrasaltsbýflugnavaxi og jurtaolíum.",
      "about.s4.num": "04 · Skráning",
      "about.s4.title": "Vegabréf & trékassi",
      "about.s4.desc": "Áritað með upphleyptu 1-af-1 leðurmerki, ekta viðarvegabréfi og sent í tryggðum ISPM-15 trékassa.",
      "about.makers.kicker": "Engir fjöldaframleiddir hlutar",
      "about.makers.title": "Aðeins vottað evrópskt handverk, frá snúru til peru.",
      "about.makers.copy": "Sérhver ósýnilegur íhlutur í ORLUM lampa kemur frá fremstu lýsingarverkfræðingum Evrópu og er skráður í viðarvegabréf þitt.",
      "about.mk1": "Fléttuð snúra",
      "about.mk2": "Ljósgjafi",
      "about.mk3": "LED-spennugjafi",
      "about.mk4": "Auðkenni",
      "about.close.kicker": "Vetur 2026 safn",
      "about.close.title": "Skoðaðu núverandi 1-af-1 verk",
      "about.close.sub": "Óskaðu eftir 48 klst. einkafrátekningu eða bókaðu heimsókn í Ríga.",
      "about.close.btn1": "Skoða söfn",
      "about.close.btn2": "Viðarsýniskassi & gjafir",

      "col.title": "Söfn — ORLUM · Ríga vinnustofa",
      "col.kicker": "Árstíðarsafn & virkt geymsluhvelfi",
      "col.heading": "Söfn",
      "col.intro": "ORLUM gefur út strangt númeruð árstíðarsöfn þegar viður lýkur 18 mánaða náttúrulegri þurrkun í Ríga. Þegar verk er eignast endurtekur lögun þess sig aldrei.",
      "col.pill": "Safn 01 · Í boði núna",
      "col.edName": "Vetur 2026<br />Fyrsta sólstöðusafn",
      "col.edDesc": "Níu 1-af-1 lampar úr vindfelldu birki, mýrareik og Eystrasaltsaski. Hvert verk berst með viðarvegabréfi og saumuðu leðurmerki.",
      "col.meta1": "09 verk",
      "col.meta2": "2700K CRI 97+",
      "col.meta3": "48 klst. einkafrátekning",
      "col.fAll": "Allt",
      "col.fHang": "Loftlampar",
      "col.fWall": "Vegginnsetningar",
      "col.fTable": "Borðlist",
      "col.countSuffix": "verk · Vetur 2026",
      "col.viewPiece": "Skoða verk →",
      "col.upKicker": "Í þurrkun · Ríga vinnustofa",
      "col.upTitle": "Væntanleg söfn",
      "col.upNote": "Viður sem hvílir nú í vinnustofu okkar í Ríga. Skráðu þig á listann til að fá myndir 72 klst. fyrir útgáfu.",
      "col.c2Badge": "Safn 02 · Haust 2026 · Væntanlegt",
      "col.c2Name": "Hnúðviður (Burl)",
      "col.c2Desc": "Sjaldgæfir birki- og elrihnúðar úr fornum skógum Vidzeme og Latgale. Mótaðir til að sýna hvirflóttan æðavef með falinni 2700K hlýrri lýsingu.",
      "col.c3Badge": "Safn 03 · Vetur 2027 · Væntanlegt",
      "col.c3Name": "Askur & Raf",
      "col.c3Desc": "Sex saltveðraðir Eystrasaltsasks-einlithöggvar frá Kolka-höfða og Slītere með brenndum sprungum og 2700K rafljósi.",
      "col.waitPh1": "Netfang þitt fyrir 72 klst. forgang",
      "col.waitPh2": "Netfang þitt fyrir einkaforskoðun",
      "col.notifyBtn": "Láta mig vita",
      "col.waitThanks": "Skráð {email} fyrir {edition} (72 klst. einkaforskoðun).",

      "home.title": "ORLUM — 1-af-1 skúlptúrísk viðarlýsing | Ríga, Lettland",
      "home.hero.eyebrow": "Skúlptúrísk viðarlýsing · Ríga, Lettland",
      "home.hero.title": "Lifandi viður,<br /><em>skorinn í ljós</em>",
      "home.hero.sub": "Níu 1-af-1 lampar á ári — björguð lettnesk mýrareik og birki, handúrholuð fyrir hlýja 2700K lýsingu.",
      "home.hero.cta": "Skoða verkin",
      "home.hero.scroll": "Skruna",
      "home.craft.eyebrow": "Ferli vinnustofu · Fjögur kyrrlát stig",
      "home.craft.title": "Úr vindfelldri grein<br />í <em>númeraðan lampa</em>",
      "home.craft.lead": "Hvert verk fylgir náttúrulegri hreyfingu einnar fallinnar greinar. Ekkert er beygt né fjölfaldað — ein vetraruppskera gefur níu árituð verk.",
      "home.c1.title": "Vindfelldur viður",
      "home.c1.desc": "Safnað eftir vetrarstorma í Gauja, Vidzeme og Daugava. Ekkert lifandi tré er nokkru sinni fellt.",
      "home.c2.title": "18 mánaða þurrkun",
      "home.c2.desc": "Hæg loftþurrkun í vinnustofu okkar í Ríga jafnar kjarnviðinn fyrir burstun og hreint lettneskt býflugnavax.",
      "home.c3.title": "Úrholað 2700K ljós",
      "home.c3.desc": "Nákvæmar rásir fela CRI 98 LED-ljós eða munnblásið rafgler beint inni í viðarklofanum.",
      "home.c4.title": "Messingnúmer & CE",
      "home.c4.desc": "Prófað samkvæmt EN 60598 með valkvæðri DALI-deyfingu og grafinnri 1-af-1 messingplötu.",
      "home.cat.eyebrow": "Þrjú arkitektúrform",
      "home.cat.title": "Loft, veggur & <em>borð</em>",
      "home.cat.note": "Veldu lampafjölskyldu til að fara beint að tiltækum 1-af-1 verkum og sérsníða snúrulengd.",
      "home.cat1.idx": "01 · Hengilampi",
      "home.cat1.title": "Loftlampar",
      "home.cat1.desc": "Svífandi viðarkrónur yfir borðstofuborð, eldhúseyjur og há loft.",
      "home.cat2.idx": "02 · Arkitektúr",
      "home.cat2.title": "Vegglampar",
      "home.cat2.desc": "Skúlptúrískar vegglágmyndir sem varpa mjúkum 2700K ljósboga yfir kalkpúss og stein.",
      "home.cat3.idx": "03 · Nánd",
      "home.cat3.title": "Borðlampar",
      "home.cat3.desc": "Rótarskúlptúrar úr mýrareik og náttborðseinlithöggvar sem glóa rólega í rökkri.",
      "home.cat.view": "Skoða →",
      "home.cat.editions": "{count} verk · Frá {price}",
      "home.gal.eyebrow": "Í rýminu · Innanhússrannsóknir",
      "home.gal.title": "Hvernig lifandi viður<br /><em>heldur rými</em>",
      "home.st1.title": "Kyrrláta borðstofuborðið",
      "home.st1.place": "Jūrmala · Loft",
      "home.st1.text": "115 cm Gauja-grein svífur yfir hráu eikarborði og umlykur kvöldið glampalausri 2700K hlýju.",
      "home.st2.title": "Skuggi á kalkpússi",
      "home.st2.place": "Rólegi miðbær Ríga · Veggur",
      "home.st2.text": "Föst þétt við handsléttaðan leirpúss breytir ein rafglufa þröngum gangi í kvöldgallerí.",
      "home.st3.title": "Rökkur á skrifstofunni",
      "home.st3.place": "Sigulda · Borð",
      "home.st3.text": "Skorið úr stormlyftri mýrareikarrót hvílir borðverkið á líni og steini eins og kyrrlát glóð.",
      "home.st4.title": "Vetrarljós innandyra",
      "home.st4.place": "Vidzeme-friðland · Vinnustofa",
      "home.st4.text": "Náttúrulegar barkarsprungur og handnuddað býflugnavax mýkja ljósið í gullinn Eystrasaltshaustblæ.",
      "home.vault.eyebrow": "Árssafn · Stök verk",
      "home.vault.title": "Hvert verk, <em>sérstaklega</em>",
      "home.tab.all": "Allt",
      "home.tab.ceiling": "Loft",
      "home.tab.wall": "Veggur",
      "home.tab.table": "Borð",
      "home.tab.saved": "Vistað",
      "home.empty": "Engir lampar í þessari sýn ennþá.",
      "home.reserve": "Taka frá 1 af 1",
      "home.portfolio": "Sýnismappa",
      "home.holdBtn": "Óska eftir 48 klst. frátekningu",
      "home.close": "Loka",
      "home.zoom": "Stækka"
    }
  };

  const V1_DICT = {
    en: {
      "v1.hero.eyebrow": "Sculptural Timber Lighting · Riga, Latvia",
      "v1.hero.title": "Where Light<br /><em>Becomes Art</em>",
      "v1.hero.sub": "Individual works of art that become a unique part of your interior, bringing the beauty and essence of nature into your space.",
      "v1.hero.cta": "Explore the Editions",
      "v1.hero.scroll": "Scroll",
      "v1.cat.hang": "Hanging Lights",
      "v1.cat.wall": "Wall Installations",
      "v1.cat.table": "Table Art",
      "v1.cat.all": "View All",
      "v1.port.sub": "Real Interiors · Click any space to view",
      "v1.port.foot": "07 Interior Studies",
      "v1.vault.title": "Vault",
      "v1.vault.all": "All",
      "v1.atmos.kicker": "Mystery Forest · Latvia",
      "v1.atmos.title": "Atmosphere<br />Lives Here",
      "v1.atmos.text": "Wind-felled Gauja and Vidzeme timber. Cured eighteen months, hand-hollowed for warm 2700K light, finished in raw beeswax.",
      "v1.atmos.cta": "Request Sample Coffer",
      "v1.atmos.note": "Nine pieces<br />never repeated",
      "v1.story.kicker": "Riga Atelier",
      "v1.story.lead": "Each bough is found once,<br />never replicated.",
      "v1.story.note": "Every winter solstice we select nine naturally fallen limbs of peat bog oak, silver birch, and primeval Baltic ash. Each luminaire carries an engraved brass serial plate and signed origin dossier.",
      "v1.map.label": "Latvia · Rare Timber Sanctuaries",
      "v1.rarity.kicker": "Material Rarity",
      "v1.rarity.title": "In the universe, gold &amp; diamonds are common.<span>Wood exists only here.</span>",
      "v1.rarity.galaxies": "Galaxies",
      "v1.rarity.planet": "Planet With Trees",
      "v1.rarity.idx1": "01 · Found in Space",
      "v1.rarity.gold": "Gold",
      "v1.rarity.goldNote": "Forged across billions of colliding stars throughout the cosmos.",
      "v1.rarity.idx2": "02 · Found in Space",
      "v1.rarity.diamonds": "Diamonds",
      "v1.rarity.diamondsNote": "Rains freely through the atmospheres of Neptune and Uranus.",
      "v1.rarity.idx3": "03 · Earth Only · 1 of 1",
      "v1.rarity.wood": "Living Wood",
      "v1.rarity.woodNote": "Born from sunlight, rainfall, and centuries of quiet Latvian seasons. Impossible to synthesize. No grain ever repeats.",
      "v1.pass.cap": "Real Oak Cover · Cotton Paper · Leather Badge",
      "v1.pass.seal": "Signed in Riga",
      "v1.pass.kicker": "Object Passport & Leather Badge · Included With Every Piece",
      "v1.pass.title": "Bound in Real Wood,<br />Sealed With Leather.",
      "v1.pass.lead": "Every luminaire arrives with a timber-bound passport holding archival cotton pages and a stitched full-grain leather 1-of-1 badge — recording the exact tree, its story, and every certified European component from wire to bulb.",
      "v1.pass.tab1": "01 · Origin & Story",
      "v1.pass.tab2": "02 · Premium Components",
      "v1.pass.guarantee": "Zero generic parts — every maker, wire & bulb documented by name",
      "v1.trade.kicker": "Architects & Collectors",
      "v1.trade.title": "Private Viewing<br />&amp; Trade Spec",
      "v1.trade.desc": "Reserve any piece for a 48-hour private hold, request our three-timber sample coffer, or specify custom ceiling drop lengths and DALI dimming for residential and hospitality projects.",
      "v1.trade.btn1": "Open Hold Portfolio",
      "v1.trade.btn2": "Atelier Desk →",
      "v1.faq.q1": "How does a 1-of-1 allocation work?",
      "v1.faq.a1": "Add any piece to your Portfolio to place a complimentary 48-hour private hold. Our Riga studio responds with high-resolution grain photographs, CAD drop measurements, and crating schedule before payment.",
      "v1.faq.q2": "Are luminaires certified for EU & Nordic installations?",
      "v1.faq.a2": "Yes. All ORLUM pieces are built to CE / EN 60598 low-voltage standards with 24V SELV drivers, optional DALI/Casambi dimming, and UL-listed components on request.",
      "v1.faq.q3": "Can we preview the timber finishes first?",
      "v1.faq.a3": "We dispatch a beeswax-finished Sample Coffer containing bog oak, silver birch, and Baltic ash cuts with brass hardware across the EU within 4 business days.",
      "v1.faq.q4": "What is the lead time and crating method?",
      "v1.faq.a4": "Completed annual vault pieces ship in custom ISPM-15 foam-suspended timber crates within 7–10 business days, fully insured door-to-door across Europe."
    },
    lv: {
      "v1.hero.eyebrow": "Skulpturāls koka apgaismojums · Rīga, Latvija",
      "v1.hero.title": "Kur gaisma<br /><em>kļūst par mākslu</em>",
      "v1.hero.sub": "Individuāli mākslas darbi, kas kļūst par neatkārtojamu jūsu interjera daļu, ienesot telpā dabas skaistumu un būtību.",
      "v1.hero.cta": "Iepazīt kolekciju",
      "v1.hero.scroll": "Ritināt",
      "v1.cat.hang": "Piekaramie gaismekļi",
      "v1.cat.wall": "Sienas instalācijas",
      "v1.cat.table": "Galda māksla",
      "v1.cat.all": "Skatīt visus",
      "v1.port.sub": "Īsti interjeri · Noklikšķiniet, lai apskatītu",
      "v1.port.foot": "07 interjera studijas",
      "v1.vault.title": "Kolekcija",
      "v1.vault.all": "Visi",
      "v1.atmos.kicker": "Noslēpumu mežs · Latvija",
      "v1.atmos.title": "Šeit dzīvo<br />atmosfēra",
      "v1.atmos.text": "Vēja nogāzta Gaujas un Vidzemes koksne. Žāvēta astoņpadsmit mēnešus, ar rokām izdobta siltai 2700K gaismai, apstrādāta ar tīru bišu vasku.",
      "v1.atmos.cta": "Pieprasīt paraugu lādīti",
      "v1.atmos.note": "Deviņi darbi,<br />kas neatkārtojas",
      "v1.story.kicker": "Rīgas darbnīca",
      "v1.story.lead": "Katrs zars tiek atrasts reizi,<br />nekad neatkārtojas.",
      "v1.story.note": "Katros ziemas saulgriežos mēs atlasām deviņus dabiski kritušus purva ozola, āra bērza un Baltijas oša zarus. Katram gaismeklim ir iegravēta misiņa plāksnīte un parakstīta izcelsmes pase.",
      "v1.map.label": "Latvija · Retas koksnes liegumi",
      "v1.rarity.kicker": "Materiāla retums",
      "v1.rarity.title": "Visumā zelts un dimanti ir sastopami bieži.<span>Koks pastāv tikai šeit.</span>",
      "v1.rarity.galaxies": "Galaktikas",
      "v1.rarity.planet": "Planēta ar kokiem",
      "v1.rarity.idx1": "01 · Atrodams kosmosā",
      "v1.rarity.gold": "Zelts",
      "v1.rarity.goldNote": "Radies miljardos sadurošos zvaigžņu visā kosmosā.",
      "v1.rarity.idx2": "02 · Atrodams kosmosā",
      "v1.rarity.diamonds": "Dimanti",
      "v1.rarity.diamondsNote": "Brīvi līst cauri Neptūna un Urāna atmosfērām.",
      "v1.rarity.idx3": "03 · Tikai uz Zemes · 1 no 1",
      "v1.rarity.wood": "Dzīva koksne",
      "v1.rarity.woodNote": "Dzimusi no saules gaismas, lietus un gadsimtiem ilgām Latvijas sezonām. Neiespējami sintezēt. Neviena šķiedra neatkārtojas.",
      "v1.pass.cap": "Īsta ozola vāki · Kokvilnas papīrs · Ādas zīme",
      "v1.pass.seal": "Parakstīts Rīgā",
      "v1.pass.kicker": "Objekta pase un ādas zīme · Iekļauta katram darbam",
      "v1.pass.title": "Iesieta īstā kokā,<br />apzīmogota ar ādu.",
      "v1.pass.lead": "Katrs gaismeklis tiek piegādāts ar koka vāku pasi, arhīva kokvilnas lapām un šūtu ādas 1-no-1 zīmi — dokumentējot konkrēto koku, tā stāstu un ikvienu sertificētu Eiropas detaļu.",
      "v1.pass.tab1": "01 · Izcelsme un stāsts",
      "v1.pass.tab2": "02 · Premium sastāvdaļas",
      "v1.pass.guarantee": "Nekādu masu detaļu — katrs ražotājs, vads un spuldze dokumentēta vārdā",
      "v1.trade.kicker": "Arhitektiem un kolekcionāriem",
      "v1.trade.title": "Privāta apskate<br />un projektu specifikācija",
      "v1.trade.desc": "Rezervējiet jebkuru darbu 48 stundu privātai apskatei, pieprasiet mūsu trīs koksņu paraugu lādīti vai pasūtiet individuālu vada garumu un DALI aptumšošanu.",
      "v1.trade.btn1": "Atvērt rezervācijas portfeli",
      "v1.trade.btn2": "Darbnīcas birojs →",
      "v1.faq.q1": "Kā darbojas 1-no-1 rezervācija?",
      "v1.faq.a1": "Pievienojiet darbu savam portfelim bezmaksas 48 stundu privātai rezervācijai. Mūsu Rīgas studija nosūtīs augstas izšķirtspējas tekstūras foto, izmērus un piegādes grafiku pirms apmaksas.",
      "v1.faq.q2": "Vai gaismekļi ir sertificēti ES un Ziemeļvalstīm?",
      "v1.faq.a2": "Jā. Visi ORLUM darbi atbilst CE / EN 60598 standartiem ar 24V SELV barošanas blokiem un DALI/Casambi aptumšošanas iespēju.",
      "v1.faq.q3": "Vai varam iepriekš apskatīt koksnes apdari?",
      "v1.faq.a3": "Mēs nosūtām ar bišu vasku apstrādātu paraugu lādīti ar purva ozola, bērza un Baltijas oša paraugiem visā ES 4 darba dienu laikā.",
      "v1.faq.q4": "Kāds ir piegādes laiks un iepakojums?",
      "v1.faq.a4": "Gatavie kolekcijas darbi tiek nosūtīti pielāgotās ISPM-15 koka transporta kastēs 7–10 darba dienu laikā ar pilnu apdrošināšanu."
    },
    lt: {
      "v1.hero.eyebrow": "Skulptūrinis medžio apšvietimas · Ryga, Latvija",
      "v1.hero.title": "Kur šviesa<br /><em>tampa menu</em>",
      "v1.hero.sub": "Individualūs meno kūriniai, tampantys unikalia jūsų interjero dalimi ir įnešantys į erdvę gamtos grožį bei esmę.",
      "v1.hero.cta": "Atrasti kolekciją",
      "v1.hero.scroll": "Slinkti",
      "v1.cat.hang": "Pakabinami šviestuvai",
      "v1.cat.wall": "Sieninės instaliacijos",
      "v1.cat.table": "Stalinis menas",
      "v1.cat.all": "Žiūrėti visus",
      "v1.port.sub": "Tikri interjerai · Spustelėkite norėdami peržiūrėti",
      "v1.port.foot": "07 interjero studijos",
      "v1.vault.title": "Kolekcija",
      "v1.vault.all": "Visi",
      "v1.atmos.kicker": "Paslapčių miškas · Latvija",
      "v1.atmos.title": "Čia gyvena<br />atmosfera",
      "v1.atmos.text": "Vėjo išversta Gaujos ir Vidžemės mediena. Brandinta aštuoniolika mėnesių, rankomis išskobta šiltai 2700K šviesai, padengta bičių vašku.",
      "v1.atmos.cta": "Užklausti pavyzdžių dėžutę",
      "v1.atmos.note": "Devyni kūriniai,<br />niekada nekartojami",
      "v1.story.kicker": "Rygos ateljė",
      "v1.story.lead": "Kiekviena šaka randama kartą,<br />niekada nekartojama.",
      "v1.story.note": "Kiekvieną žiemos saulėgrįžą atrenkame devynias natūraliai nukritusias pelkinio ąžuolo, beržo ir Baltijos uosio šakas su išgraviruota žalvario lentele ir pasirašytu kilmės pasu.",
      "v1.map.label": "Latvija · Retos medienos draustiniai",
      "v1.rarity.kicker": "Medžiagos retumas",
      "v1.rarity.title": "Visatoje auksas ir deimantai įprasti.<span>Medis egzistuoja tik čia.</span>",
      "v1.rarity.galaxies": "Galaktikos",
      "v1.rarity.planet": "Planeta su medžiais",
      "v1.rarity.idx1": "01 · Randama kosmose",
      "v1.rarity.gold": "Auksas",
      "v1.rarity.goldNote": "Sukurtas milijarduose susiduriančių žvaigždžių visame kosmose.",
      "v1.rarity.idx2": "02 · Randama kosmose",
      "v1.rarity.diamonds": "Deimantai",
      "v1.rarity.diamondsNote": "Laisvai lyja Neptūno ir Urano atmosferose.",
      "v1.rarity.idx3": "03 · Tik Žemėje · 1 iš 1",
      "v1.rarity.wood": "Gyva mediena",
      "v1.rarity.woodNote": "Gimusi iš saulės, lietaus ir šimtmečių Latvijos sezonų. Neįmanoma susintetinti. Nė vienas raštas nesikartoja.",
      "v1.pass.cap": "Tikro ąžuolo viršelis · Medvilninis popierius · Odos ženklas",
      "v1.pass.seal": "Pasirašyta Rygoje",
      "v1.pass.kicker": "Kūrinio pasas ir odos ženklas · Pridedama prie kiekvieno darbo",
      "v1.pass.title": "Įrišta tikrame medyje,<br />antspauduota oda.",
      "v1.pass.lead": "Kiekvienas šviestuvas atkeliauja su mediniu pasu ir siūtu 1-iš-1 odos ženklu, kuriame užfiksuotas konkretus medis, jo istorija ir kiekviena sertifikuota Europos detalė.",
      "v1.pass.tab1": "01 · Kilmė ir istorija",
      "v1.pass.tab2": "02 · Aukščiausios klasės detalės",
      "v1.pass.guarantee": "Jokių masinių detalių — kiekvienas gamintojas, laidas ir lemputė įvardyti",
      "v1.trade.kicker": "Architektams ir kolekcininkams",
      "v1.trade.title": "Privati peržiūra<br />ir projektų specifikacija",
      "v1.trade.desc": "Rezervuokite bet kurį kūrinį 48 valandoms, užsisakykite medienos pavyzdžių dėžutę arba pritaikykite laido ilgį bei DALI pritemdymą.",
      "v1.trade.btn1": "Atidaryti rezervacijų portfelį",
      "v1.trade.btn2": "Ateljė skyrius →",
      "v1.faq.q1": "Kaip veikia 1-iš-1 rezervacija?",
      "v1.faq.a1": "Pridėkite kūrinį į portfelį nemokamai 48 val. privačiai rezervacijai. Rygos studija atsiųs detalias nuotraukas, matmenis ir pristatymo grafiką prieš apmokėjimą.",
      "v1.faq.q2": "Ar šviestuvai sertifikuoti ES ir Šiaurės šalims?",
      "v1.faq.a2": "Taip. Visi ORLUM kūriniai atitinka CE / EN 60598 standartus su 24V SELV maitinimu ir DALI/Casambi pritemdymu.",
      "v1.faq.q3": "Ar galime pirmiausia pamatyti medienos pavyzdžius?",
      "v1.faq.a3": "Išsiunčiame bičių vašku dengtą pavyzdžių dėžutę su pelkinio ąžuolo, beržo ir uosio pavyzdžiais visoje ES per 4 darbo dienas.",
      "v1.faq.q4": "Koks pristatymo terminas ir pakavimas?",
      "v1.faq.a4": "Paruošti kūriniai išsiunčiami specialiose ISPM-15 medinėse dėžėse per 7–10 darbo dienų su pilnu draudimu."
    },
    et: {
      "v1.hero.eyebrow": "Skulpturaalne puitvalgustus · Riia, Läti",
      "v1.hero.title": "Kus valgus<br /><em>saab kunstiks</em>",
      "v1.hero.sub": "Unikaalsed kunstiteosed, mis saavad sinu interjööri kordumatuks osaks, tuues ruumi looduse ilu ja olemuse.",
      "v1.hero.cta": "Avasta teosed",
      "v1.hero.scroll": "Keri",
      "v1.cat.hang": "Rippvalgustid",
      "v1.cat.wall": "Seinainstallatsioonid",
      "v1.cat.table": "Lauakunst",
      "v1.cat.all": "Vaata kõiki",
      "v1.port.sub": "Päris interjöörid · Klõpsa vaatamiseks",
      "v1.port.foot": "07 interjööriuuringut",
      "v1.vault.title": "Kogu",
      "v1.vault.all": "Kõik",
      "v1.atmos.kicker": "Salapärane mets · Läti",
      "v1.atmos.title": "Siin elab<br />atmosfäär",
      "v1.atmos.text": "Tuulemurru Gauja ja Vidzeme puit. Kuivatatud kaheksateist kuud, käsitsi õõnestatud sooja 2700K valguse jaoks, viimistletud mesilasvahaga.",
      "v1.atmos.cta": "Telli näidiste karp",
      "v1.atmos.note": "Üheksa teost,<br />ei kordu kunagi",
      "v1.story.kicker": "Riia ateljee",
      "v1.story.lead": "Iga oks leitakse ühe korra,<br />ei korrata kunagi.",
      "v1.story.note": "Igal talvisel pööripäeval valime üheksa looduslikult langenud sootamme, arukase ja Balti saare oksa, igaüks graveeritud messingplaadi ja päritolupassiga.",
      "v1.map.label": "Läti · Haruldase puidu kaitsealad",
      "v1.rarity.kicker": "Materjali haruldus",
      "v1.rarity.title": "Universumis on kuld ja teemandid tavalised.<span>Puit eksisteerib ainult siin.</span>",
      "v1.rarity.galaxies": "Galaktikat",
      "v1.rarity.planet": "Planeet puudega",
      "v1.rarity.idx1": "01 · Leidub kosmoses",
      "v1.rarity.gold": "Kuld",
      "v1.rarity.goldNote": "Tekkinud miljardites põrkuvates tähtedes üle kogu kosmose.",
      "v1.rarity.idx2": "02 · Leidub kosmoses",
      "v1.rarity.diamonds": "Teemandid",
      "v1.rarity.diamondsNote": "Sajavad vabalt Neptuuni ja Uraani atmosfääris.",
      "v1.rarity.idx3": "03 · Ainult Maal · 1 of 1",
      "v1.rarity.wood": "Elav puit",
      "v1.rarity.woodNote": "Sündinud päikesevalgusest, vihmast ja sajanditepikkustest Läti aastaaegadest. Võimatu sünteesida. Ükski süümuster ei kordu.",
      "v1.pass.cap": "Ehtne tammekaan · Puuvillapaber · Nahamärk",
      "v1.pass.seal": "Signeeritud Riias",
      "v1.pass.kicker": "Teose pass ja nahamärk · Kaasas iga valgustiga",
      "v1.pass.title": "Köidetud ehtsasse puitu,<br />pitseeritud nahaga.",
      "v1.pass.lead": "Iga valgusti saabub puitkaanega passi ja õmmeldud 1-of-1 nahamärgiga, mis jäädvustab täpse puu, selle loo ja iga sertifitseeritud Euroopa komponendi.",
      "v1.pass.tab1": "01 · Päritolu ja lugu",
      "v1.pass.tab2": "02 · Tippkomponendid",
      "v1.pass.guarantee": "Null masstoodangu osa — iga tootja, juhe ja pirn on nimeliselt dokumenteeritud",
      "v1.trade.kicker": "Arhitektidele ja kollektsionääridele",
      "v1.trade.title": "Privaatne tutvustus<br />ja projektispetsifikatsioon",
      "v1.trade.desc": "Broneeri mis tahes teos 48 tunniks, telli kolme puidu näidiskarp või määra eritellimusel juhtme pikkus ja DALI-hämardus.",
      "v1.trade.btn1": "Ava broneeringu portfell",
      "v1.trade.btn2": "Ateljee laud →",
      "v1.faq.q1": "Kuidas töötab 1-of-1 broneerimine?",
      "v1.faq.a1": "Lisa teos portfelli tasuta 48-tunniseks privaatseks broneeringuks. Meie Riia stuudio saadab enne maksmist täpsed fotod, mõõdud ja tarnegraafiku.",
      "v1.faq.q2": "Kas valgustid on sertifitseeritud EL-i ja Põhjamaade jaoks?",
      "v1.faq.a2": "Jah. Kõik ORLUMi teosed vastavad CE / EN 60598 madalpingestandarditele 24V SELV draiverite ja DALI/Casambi hämardusega.",
      "v1.faq.q3": "Kas saame enne tutvuda puidu viimistlusega?",
      "v1.faq.a3": "Saadame mesilasvahaga viimistletud näidiskarbi sootamme, kase ja saare näidistega üle EL-i 4 tööpäeva jooksul.",
      "v1.faq.q4": "Milline on tarneaeg ja pakendamine?",
      "v1.faq.a4": "Valmis teosed saadetakse kohandatud ISPM-15 puitkastides 7–10 tööpäeva jooksul täiskindlustusega üle Euroopa."
    },
    sv: {
      "v1.hero.eyebrow": "Skulptural träbelysning · Riga, Lettland",
      "v1.hero.title": "Där ljus<br /><em>blir konst</em>",
      "v1.hero.sub": "Individuella konstverk som blir en unik del av din inredning och för in naturens skönhet och väsen i ditt rum.",
      "v1.hero.cta": "Utforska utgåvorna",
      "v1.hero.scroll": "Skrolla",
      "v1.cat.hang": "Pendellampor",
      "v1.cat.wall": "Vägginstallationer",
      "v1.cat.table": "Bordskonst",
      "v1.cat.all": "Visa alla",
      "v1.port.sub": "Verkliga interiörer · Klicka för att visa",
      "v1.port.foot": "07 interiörstudier",
      "v1.vault.title": "Valvet",
      "v1.vault.all": "Alla",
      "v1.atmos.kicker": "Mystikens skog · Lettland",
      "v1.atmos.title": "Här lever<br />atmosfären",
      "v1.atmos.text": "Vindfällt virke från Gauja och Vidzeme. Lagrat i arton månader, handurholkat för varmt 2700K-ljus och behandlat med rått bivax.",
      "v1.atmos.cta": "Begär provskrin",
      "v1.atmos.note": "Nio verk,<br />aldrig upprepade",
      "v1.story.kicker": "Riga Ateljé",
      "v1.story.lead": "Varje gren hittas en gång,<br />aldrig kopierad.",
      "v1.story.note": "Varje vintersolstånd väljer vi nio naturligt fallna grenar av mossek, vårtbjörk och baltisk ask. Varje armatur bär en graverad mässingsplatta och signerat ursprungspass.",
      "v1.map.label": "Lettland · Sällsynta träreservat",
      "v1.rarity.kicker": "Materialets sällsynthet",
      "v1.rarity.title": "I universum är guld &amp; diamanter vanliga.<span>Trä finns bara här.</span>",
      "v1.rarity.galaxies": "Galaxer",
      "v1.rarity.planet": "Planet med träd",
      "v1.rarity.idx1": "01 · Finns i rymden",
      "v1.rarity.gold": "Guld",
      "v1.rarity.goldNote": "Smitt i miljarder kolliderande stjärnor genom hela kosmos.",
      "v1.rarity.idx2": "02 · Finns i rymden",
      "v1.rarity.diamonds": "Diamanter",
      "v1.rarity.diamondsNote": "Regnar fritt genom atmosfärerna på Neptunus och Uranus.",
      "v1.rarity.idx3": "03 · Endast på jorden · 1 av 1",
      "v1.rarity.wood": "Levande trä",
      "v1.rarity.woodNote": "Fött av solljus, regn och sekel av tysta lettiska årstider. Omöjligt att syntetisera. Ingen ådring upprepas någonsin.",
      "v1.pass.cap": "Äkta ekomslag · Bomullspapper · Läderbricka",
      "v1.pass.seal": "Signerat i Riga",
      "v1.pass.kicker": "Objektpass & läderbricka · Ingår med varje verk",
      "v1.pass.title": "Inbundet i äkta trä,<br />förseglat med läder.",
      "v1.pass.lead": "Varje armatur levereras med ett träinbundet pass med arkivpapper i bomull och en handsydd 1-av-1-läderbricka som dokumenterar trädet, dess berättelse och varje certifierad europeisk komponent.",
      "v1.pass.tab1": "01 · Ursprung & berättelse",
      "v1.pass.tab2": "02 · Premiumkomponenter",
      "v1.pass.guarantee": "Inga standarddelar — varje tillverkare, sladd & ljuskälla dokumenterad vid namn",
      "v1.trade.kicker": "Arkitekter & samlare",
      "v1.trade.title": "Privat visning<br />&amp; projektspecifikation",
      "v1.trade.desc": "Reservera valfritt verk i 48 timmar, beställ vårt provskrin med tre träslag eller ange skräddarsydd sladdlängd och DALI-dimning.",
      "v1.trade.btn1": "Öppna reservationsportfölj",
      "v1.trade.btn2": "Ateljédisk →",
      "v1.faq.q1": "Hur fungerar en 1-av-1-reservation?",
      "v1.faq.a1": "Lägg valfritt verk i din portfölj för en kostnadsfri 48-timmars privat reservation. Vår studio i Riga återkommer med högupplösta bilder, CAD-mått och leveransplan före betalning.",
      "v1.faq.q2": "Är armaturerna certifierade för EU & Norden?",
      "v1.faq.a2": "Ja. Alla ORLUM-verk byggs enligt CE / EN 60598 med 24V SELV-drivdon och tillval för DALI/Casambi-dimning.",
      "v1.faq.q3": "Kan vi se träytorna i förväg?",
      "v1.faq.a3": "Vi skickar ett bivaxbehandlat provskrin med mossek, vårtbjörk och baltisk ask inom EU på 4 arbetsdagar.",
      "v1.faq.q4": "Vad är leveranstid och emballage?",
      "v1.faq.a4": "Färdiga verk skickas i specialbyggda ISPM-15-trälådor med skumupphängning inom 7–10 arbetsdagar, fullt försäkrade i hela Europa."
    },
    nb: {
      "v1.hero.eyebrow": "Skulpturell trebelysning · Riga, Latvia",
      "v1.hero.title": "Der lys<br /><em>blir kunst</em>",
      "v1.hero.sub": "Individuelle kunstverk som blir en unik del av interiøret ditt, og bringer naturens skjønnhet og vesen inn i rommet.",
      "v1.hero.cta": "Utforsk utgavene",
      "v1.hero.scroll": "Rull",
      "v1.cat.hang": "Pendellamper",
      "v1.cat.wall": "Vegginstallasjoner",
      "v1.cat.table": "Bordkunst",
      "v1.cat.all": "Se alle",
      "v1.port.sub": "Ekte interiører · Klikk for å se",
      "v1.port.foot": "07 interiørstudier",
      "v1.vault.title": "Hvelvet",
      "v1.vault.all": "Alle",
      "v1.atmos.kicker": "Mystikkens skog · Latvia",
      "v1.atmos.title": "Her lever<br />atmosfæren",
      "v1.atmos.text": "Vindfelt treverk fra Gauja og Vidzeme. Lagret i atten måneder, hånduthult for varmt 2700K-lys og behandlet med rå bivoks.",
      "v1.atmos.cta": "Be om prøveskrin",
      "v1.atmos.note": "Ni verk,<br />aldri gjentatt",
      "v1.story.kicker": "Riga Atelier",
      "v1.story.lead": "Hver gren finnes én gang,<br />aldri gjenskapt.",
      "v1.story.note": "Hvert vintersolverv velger vi ut ni naturlig falne grener av myreik, bjørk og baltisk ask. Hver lampe bærer en gravert messingplate og signert opprinnelsespass.",
      "v1.map.label": "Latvia · Sjeldne trereservater",
      "v1.rarity.kicker": "Materialets sjeldenhet",
      "v1.rarity.title": "I universet er gull &amp; diamanter vanlige.<span>Tre finnes bare her.</span>",
      "v1.rarity.galaxies": "Galakser",
      "v1.rarity.planet": "Planet med trær",
      "v1.rarity.idx1": "01 · Finnes i rommet",
      "v1.rarity.gold": "Gull",
      "v1.rarity.goldNote": "Smidd i milliarder av kolliderende stjerner i hele kosmos.",
      "v1.rarity.idx2": "02 · Finnes i rommet",
      "v1.rarity.diamonds": "Diamanter",
      "v1.rarity.diamondsNote": "Regner fritt gjennom atmosfærene på Neptun og Uranus.",
      "v1.rarity.idx3": "03 · Kun på jorden · 1 av 1",
      "v1.rarity.wood": "Levende tre",
      "v1.rarity.woodNote": "Født av sollys, regn og århundrer med stille latviske årstider. Umulig å syntetisere. Ingen årring gjentas noen gang.",
      "v1.pass.cap": "Ekte eikeomslag · Bomullspapir · Skinnmerke",
      "v1.pass.seal": "Signert i Riga",
      "v1.pass.kicker": "Objektpass & skinnmerke · Inkludert med hvert verk",
      "v1.pass.title": "Innbundet i ekte tre,<br />forseglet med skinn.",
      "v1.pass.lead": "Hver lampe kommer med et treinnbundet pass med arkivpapir i bomull og et sydd 1-av-1-skinnmerke som dokumenterer treet, historien og hver sertifiserte europeiske komponent.",
      "v1.pass.tab1": "01 · Opprinnelse & historie",
      "v1.pass.tab2": "02 · Premiumkomponenter",
      "v1.pass.guarantee": "Ingen standarddeler — hver produsent, kabel & lyskilde dokumentert ved navn",
      "v1.trade.kicker": "Arkitekter & samlere",
      "v1.trade.title": "Privat visning<br />&amp; prosjektspesifikasjon",
      "v1.trade.desc": "Reserver et hvilket som helst verk i 48 timer, be om vårt treprøveskrin eller spesifiser tilpasset kabellengde og DALI-dimming.",
      "v1.trade.btn1": "Åpne reservasjonsportefølje",
      "v1.trade.btn2": "Atelier-desk →",
      "v1.faq.q1": "Hvordan fungerer en 1-av-1-reservasjon?",
      "v1.faq.a1": "Legg et verk i porteføljen for en kostnadsfri 48-timers privat reservasjon. Vårt studio i Riga sender høyoppløselige bilder, CAD-mål og leveringsplan før betaling.",
      "v1.faq.q2": "Er lampene sertifisert for Europa & Norden?",
      "v1.faq.a2": "Ja. Alle ORLUM-verk bygges etter CE / EN 60598 med 24V SELV-drivere og valgfri DALI/Casambi-dimming.",
      "v1.faq.q3": "Kan vi se trefinishene på forhånd?",
      "v1.faq.a3": "Vi sender et bivoksbehandlet prøveskrin med myreik, bjørk og baltisk ask i hele Europa innen 4 virkedager.",
      "v1.faq.q4": "Hva er leveringstid og emballasje?",
      "v1.faq.a4": "Ferdige verk sendes i spesialbygde ISPM-15-trekasser med skumoppheng innen 7–10 virkedager, fullt forsikret i hele Europa."
    },
    da: {
      "v1.hero.eyebrow": "Skulpturel træbelysning · Riga, Letland",
      "v1.hero.title": "Hvor lys<br /><em>bliver kunst</em>",
      "v1.hero.sub": "Individuelle kunstværker, der bliver en unik del af dit interiør og bringer naturens skønhed og væsen ind i dit rum.",
      "v1.hero.cta": "Udforsk udgaverne",
      "v1.hero.scroll": "Rul",
      "v1.cat.hang": "Pendler",
      "v1.cat.wall": "Væginstallationer",
      "v1.cat.table": "Bordkunst",
      "v1.cat.all": "Se alle",
      "v1.port.sub": "Virkelige interiører · Klik for at se",
      "v1.port.foot": "07 interiørstudier",
      "v1.vault.title": "Hvelvet",
      "v1.vault.all": "Alle",
      "v1.atmos.kicker": "Mystikkens skov · Letland",
      "v1.atmos.title": "Her lever<br />atmosfæren",
      "v1.atmos.text": "Vindfældet træ fra Gauja og Vidzeme. Lagret i atten måneder, håndudhulet til varmt 2700K-lys og behandlet med rå bivoks.",
      "v1.atmos.cta": "Anmod om prøveskrin",
      "v1.atmos.note": "Ni værker,<br />aldrig gentaget",
      "v1.story.kicker": "Riga Atelier",
      "v1.story.lead": "Hver gren findes én gang,<br />aldrig genskabt.",
      "v1.story.note": "Hvert vintersolhverv udvælger vi ni naturligt faldne grene af moseeg, birk og baltisk ask. Hver lampe bærer en graveret messingplade og signeret oprindelsespas.",
      "v1.map.label": "Letland · Sjældne træreservater",
      "v1.rarity.kicker": "Materialets sjældenhed",
      "v1.rarity.title": "I universet er guld &amp; diamanter almindelige.<span>Træ findes kun her.</span>",
      "v1.rarity.galaxies": "Galakser",
      "v1.rarity.planet": "Planet med træer",
      "v1.rarity.idx1": "01 · Findes i rummet",
      "v1.rarity.gold": "Guld",
      "v1.rarity.goldNote": "Smedet i milliarder af kolliderende stjerner gennem kosmos.",
      "v1.rarity.idx2": "02 · Findes i rummet",
      "v1.rarity.diamonds": "Diamanter",
      "v1.rarity.diamondsNote": "Regner frit gennem atmosfærerne på Neptun og Uranus.",
      "v1.rarity.idx3": "03 · Kun på Jorden · 1 af 1",
      "v1.rarity.wood": "Levende træ",
      "v1.rarity.woodNote": "Født af sollys, regn og århundreders stille lettiske årstider. Umuligt at syntetisere. Ingen åretegning gentages nogensinde.",
      "v1.pass.cap": "Ægte egeomslag · Bomuldspapir · Lædermærke",
      "v1.pass.seal": "Signeret i Riga",
      "v1.pass.kicker": "Objektpas & lædermærke · Medfølger hvert værk",
      "v1.pass.title": "Indbundet i ægte træ,<br />forseglet med læder.",
      "v1.pass.lead": "Hver lampe leveres med et træindbundet pas med arkivbomuldspapir og et syet 1-af-1-lædermærke, der dokumenterer træet, historien og hver certificeret europæisk komponent.",
      "v1.pass.tab1": "01 · Oprindelse & historie",
      "v1.pass.tab2": "02 · Premiumkomponenter",
      "v1.pass.guarantee": "Ingen standarddele — hver producent, ledning & lyskilde dokumenteret ved navn",
      "v1.trade.kicker": "Arkitekter & samlere",
      "v1.trade.title": "Privat fremvisning<br />&amp; projektspecifikation",
      "v1.trade.desc": "Reservér ethvert værk i 48 timer, bestil vores prøveskrin med tre træsorter eller angiv tilpasset ledningslængde og DALI-dæmpning.",
      "v1.trade.btn1": "Åbn reservationsportefølje",
      "v1.trade.btn2": "Atelier-desk →",
      "v1.faq.q1": "Hvordan fungerer en 1-af-1-reservation?",
      "v1.faq.a1": "Tilføj et værk til din portefølje for en gratis 48-timers privat reservation. Vores studie i Riga sender billeder i høj opløsning, CAD-mål og leveringsplan før betaling.",
      "v1.faq.q2": "Er lamperne certificeret til EU & Norden?",
      "v1.faq.a2": "Ja. Alle ORLUM-værker er bygget efter CE / EN 60598 med 24V SELV-drivere og valgfri DALI/Casambi-dæmpning.",
      "v1.faq.q3": "Kan vi se træoverfladerne først?",
      "v1.faq.a3": "Vi sender et bivoksbehandlet prøveskrin med moseeg, birk og baltisk ask i hele EU inden for 4 hverdage.",
      "v1.faq.q4": "Hvad er leveringstid og emballage?",
      "v1.faq.a4": "Færdige værker sendes i specialbyggede ISPM-15-trækasser med skumophæng inden for 7–10 hverdage, fuldt forsikret i hele Europa."
    },
    fi: {
      "v1.hero.eyebrow": "Veistoksellinen puuvalaistus · Riika, Latvia",
      "v1.hero.title": "Missä valosta<br /><em>tulee taidetta</em>",
      "v1.hero.sub": "Yksilöllisiä taideteoksia, joista tulee ainutlaatuinen osa sisustustasi tuoden luonnon kauneuden ja olemuksen tilaasi.",
      "v1.hero.cta": "Tutustu teoksiin",
      "v1.hero.scroll": "Vieritä",
      "v1.cat.hang": "Riippuvalaisimet",
      "v1.cat.wall": "Seinäinstallaatiot",
      "v1.cat.table": "Pöytätaide",
      "v1.cat.all": "Näytä kaikki",
      "v1.port.sub": "Todellisia sisustuksia · Klikkaa nähdäksesi",
      "v1.port.foot": "07 sisustustutkielmaa",
      "v1.vault.title": "Kokoelma",
      "v1.vault.all": "Kaikki",
      "v1.atmos.kicker": "Salaperäinen metsä · Latvia",
      "v1.atmos.title": "Täällä elää<br />tunnelma",
      "v1.atmos.text": "Myrskyn kaatamaa Gaujan ja Vidzemen puuta. Kuivattu kahdeksantoista kuukautta, käsin koverrettu lämpimälle 2700K-valolle, viimeistelty mehiläisvahalla.",
      "v1.atmos.cta": "Pyydä näytelaatikko",
      "v1.atmos.note": "Yhdeksän teosta,<br />ei koskaan toisteta",
      "v1.story.kicker": "Riian ateljee",
      "v1.story.lead": "Jokainen oksa löydetään kerran,<br />ei koskaan kopioida.",
      "v1.story.note": "Joka talvipäivänseisauksena valitsemme yhdeksän luonnollisesti pudonnutta suotammen, rauduskoivun ja Baltian saarnen oksaa kaiverretulla messinkilaatalla ja alkuperäpassilla.",
      "v1.map.label": "Latvia · Harvinaisen puun suojelualueet",
      "v1.rarity.kicker": "Materiaalin harvinaisuus",
      "v1.rarity.title": "Universumissa kulta &amp; timantit ovat yleisiä.<span>Puuta on vain täällä.</span>",
      "v1.rarity.galaxies": "Galaksia",
      "v1.rarity.planet": "Planeetta jossa on puita",
      "v1.rarity.idx1": "01 · Löytyy avaruudesta",
      "v1.rarity.gold": "Kulta",
      "v1.rarity.goldNote": "Syntynyt miljardeissa törmäävissä tähdissä kautta maailmankaikkeuden.",
      "v1.rarity.idx2": "02 · Löytyy avaruudesta",
      "v1.rarity.diamonds": "Timantit",
      "v1.rarity.diamondsNote": "Satavat vapaasti Neptunuksen ja Uranuksen kaasukehissä.",
      "v1.rarity.idx3": "03 · Vain Maassa · 1 of 1",
      "v1.rarity.wood": "Elävä puu",
      "v1.rarity.woodNote": "Syntynyt auringonvalosta, sateesta ja vuosisatojen hiljaisista Latvian vuodenajoista. Mahdoton syntetisoida. Yksikään syykuvio ei toistu.",
      "v1.pass.cap": "Aito tammikansi · Puuvillapaperi · Nahkamerkki",
      "v1.pass.seal": "Signeerattu Riiassa",
      "v1.pass.kicker": "Teospassi & nahkamerkki · Mukana jokaisessa teoksessa",
      "v1.pass.title": "Sidottu aitoon puuhun,<br />sinetöity nahalla.",
      "v1.pass.lead": "Jokaisen valaisimen mukana tulee puukantinen passi arkistopuuvillasivuineen ja ommeltu 1-of-1-nahkamerkki, joka tallentaa puun, sen tarinan ja jokaisen sertifioidun eurooppalaisen osan.",
      "v1.pass.tab1": "01 · Alkuperä & tarina",
      "v1.pass.tab2": "02 · Huippukomponentit",
      "v1.pass.guarantee": "Ei massaosia — jokainen valmistaja, johto & valonlähde kirjattu nimeltä",
      "v1.trade.kicker": "Arkkitehdeille & keräilijöille",
      "v1.trade.title": "Yksityisesittely<br />&amp; projektispesifikaatio",
      "v1.trade.desc": "Varaa mikä tahansa teos 48 tunniksi, pyydä kolmen puulajin näytelaatikko tai räätälöi johdon pituus ja DALI-himmennys.",
      "v1.trade.btn1": "Avaa varaussalkku",
      "v1.trade.btn2": "Ateljeen yhteys →",
      "v1.faq.q1": "Miten 1-of-1-varaus toimii?",
      "v1.faq.a1": "Lisää teos salkkuusi maksuttomaan 48 tunnin yksityisvaraukseen. Riian studiomme lähettää tarkat kuvat, CAD-mitat ja toimitusaikataulun ennen maksua.",
      "v1.faq.q2": "Ovatko valaisimet sertifioituja EU:ssa & Pohjoismaissa?",
      "v1.faq.a2": "Kyllä. Kaikki ORLUM-teokset valmistetaan CE / EN 60598 -standardin mukaisesti 24V SELV -liitäntälaitteilla ja valinnaisella DALI/Casambi-himmennyksellä.",
      "v1.faq.q3": "Voimmeko nähdä puuviimeistelyt etukäteen?",
      "v1.faq.a3": "Lähetämme mehiläisvahalla käsitellyn näytelaatikon suotammen, koivun ja saarnen näytteineen EU:n alueella 4 arkipäivässä.",
      "v1.faq.q4": "Mikä on toimitusaika ja pakkaustapa?",
      "v1.faq.a4": "Valmiit teokset toimitetaan mittatilaustyönä tehdyissä ISPM-15-puulaatikoissa 7–10 arkipäivässä täysin vakuutettuna koko Eurooppaan."
    },
    is: {
      "v1.hero.eyebrow": "Skúlptúrísk viðarlýsing · Ríga, Lettland",
      "v1.hero.title": "Þar sem ljós<br /><em>verður list</em>",
      "v1.hero.sub": "Einstök listaverk sem verða sérstakur hluti af innanhússhönnun þinni og færa fegurð og kjarna náttúrunnar inn í rýmið.",
      "v1.hero.cta": "Skoða verkin",
      "v1.hero.scroll": "Skruna",
      "v1.cat.hang": "Loftlampar",
      "v1.cat.wall": "Vegginnsetningar",
      "v1.cat.table": "Borðlist",
      "v1.cat.all": "Sjá allt",
      "v1.port.sub": "Raunveruleg rými · Smelltu til að skoða",
      "v1.port.foot": "07 innanhússrannsóknir",
      "v1.vault.title": "Safnið",
      "v1.vault.all": "Allt",
      "v1.atmos.kicker": "Dularfullur skógur · Lettland",
      "v1.atmos.title": "Hér býr<br />andrúmsloftið",
      "v1.atmos.text": "Vindfelldur viður frá Gauja og Vidzeme. Þurrkaður í átján mánuði, handúrholaður fyrir hlýtt 2700K ljós og borinn hreinu býflugnavaxi.",
      "v1.atmos.cta": "Óska eftir sýniskassa",
      "v1.atmos.note": "Níu verk,<br />aldrei endurtekin",
      "v1.story.kicker": "Ríga vinnustofa",
      "v1.story.lead": "Hver grein finnst einu sinni,<br />aldrei endurgerð.",
      "v1.story.note": "Á hverjum vetrarsólstöðum veljum við níu náttúrulega fallnar greinar úr mýrareik, birki og Eystrasaltsaski, hver með grafinni messingplötu og árituðu upprunavegabréfi.",
      "v1.map.label": "Lettland · Sjaldgæf skógarfriðlönd",
      "v1.rarity.kicker": "Sjaldgæfleiki efnis",
      "v1.rarity.title": "Í alheiminum eru gull &amp; demantar algengir.<span>Viður er aðeins til hér.</span>",
      "v1.rarity.galaxies": "Vetrarbrautir",
      "v1.rarity.planet": "Pláneta með trjám",
      "v1.rarity.idx1": "01 · Finnst í geimnum",
      "v1.rarity.gold": "Gull",
      "v1.rarity.goldNote": "Mótað í milljörðum árekstra stjarna um allan alheiminn.",
      "v1.rarity.idx2": "02 · Finnst í geimnum",
      "v1.rarity.diamonds": "Demantar",
      "v1.rarity.diamondsNote": "Rigna frjálst í lofthjúpi Neptúnusar og Úranusar.",
      "v1.rarity.idx3": "03 · Aðeins á Jörðinni · 1 af 1",
      "v1.rarity.wood": "Lifandi viður",
      "v1.rarity.woodNote": "Fæddur af sólarljósi, regni og öldum kyrrlátra árstíða í Lettlandi. Ómögulegt að framleiða gervilega. Engin æð endurtekur sig.",
      "v1.pass.cap": "Ekta eikarkápa · Bómullarpappír · Leðurmerki",
      "v1.pass.seal": "Áritað í Ríga",
      "v1.pass.kicker": "Verksvegabréf & leðurmerki · Fylgir hverju verki",
      "v1.pass.title": "Bundið í ekta við,<br />innsiglað með leðri.",
      "v1.pass.lead": "Hver lampi kemur með viðarbundnu vegabréfi með skjalabómullarsíðum og saumuðu 1-af-1 leðurmerki sem skráir tréð, sögu þess og hvern vottaðan evrópskan hlut.",
      "v1.pass.tab1": "01 · Uppruni & saga",
      "v1.pass.tab2": "02 · Úrvalsíhlutir",
      "v1.pass.guarantee": "Engir fjöldaframleiddir hlutar — hver framleiðandi, snúra & pera skráð með nafni",
      "v1.trade.kicker": "Arkitektar & safnarar",
      "v1.trade.title": "Einkasýning<br />&amp; verkefnalýsing",
      "v1.trade.desc": "Taktu frá hvaða verk sem er í 48 klst., pantaðu þriggja viðartegunda sýniskassa eða sérsníddu snúrulengd og DALI-deyfingu.",
      "v1.trade.btn1": "Opna frátekningarmöppu",
      "v1.trade.btn2": "Skrifstofa vinnustofu →",
      "v1.faq.q1": "Hvernig virkar 1-af-1 frátekning?",
      "v1.faq.a1": "Bættu verki í sýnismöppuna til að fá endurgjaldslausa 48 klst. einkafrátekningu. Vinnustofan okkar í Ríga sendir myndir í hárri upplausn, CAD-mál og sendingaráætlun fyrir greiðslu.",
      "v1.faq.q2": "Eru lamparnir vottaðir fyrir Evrópu & Norðurlönd?",
      "v1.faq.a2": "Já. Öll ORLUM verk eru smíðuð samkvæmt CE / EN 60598 með 24V SELV spennugjöfum og valkvæðri DALI/Casambi deyfingu.",
      "v1.faq.q3": "Getum við skoðað viðaráferðina fyrst?",
      "v1.faq.a3": "Við sendum býflugnavaxborinn sýniskassa með mýrareik, birki og Eystrasaltsaski um alla Evrópu á 4 virkum dögum.",
      "v1.faq.q4": "Hver er afhendingartími og pökkun?",
      "v1.faq.a4": "Tilbúin verk eru send í sérsmíðuðum ISPM-15 trékössum með svampfjöðrun á 7–10 virkum dögum, fulltryggð um alla Evrópu."
    }
  };

  Object.keys(V1_DICT).forEach((lang) => {
    if (DICT[lang]) Object.assign(DICT[lang], V1_DICT[lang]);
  });

  function resolveInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q) {
        const norm = q.toLowerCase().slice(0, 2);
        const mapped = norm === "no" ? "nb" : norm === "ee" ? "et" : norm === "se" ? "sv" : norm === "dk" ? "da" : norm;
        if (VALID_CODES.has(mapped)) return mapped;
      }
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_CODES.has(saved)) return saved;
    } catch {}
    return "en";
  }

  let currentLang = resolveInitialLang();

  function t(key, vars) {
    const pack = DICT[currentLang] || DICT.en;
    let str = pack[key] !== undefined ? pack[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
    if (vars && typeof str === "string") {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      });
    }
    return str;
  }

  function injectStyles() {
    if (document.getElementById("orlum-i18n-styles")) return;
    const style = document.createElement("style");
    style.id = "orlum-i18n-styles";
    style.textContent = `
      .orlum-lang-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .orlum-lang-trigger {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 36px;
        padding: 0 11px;
        background: transparent;
        border: 1px solid currentColor;
        border-color: color-mix(in srgb, currentColor 24%, transparent);
        color: inherit;
        font-family: inherit;
        font-size: 0.64rem;
        font-weight: 500;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        cursor: pointer;
        transition: border-color 0.25s ease, color 0.25s ease, background 0.25s ease;
      }
      .orlum-lang-trigger:hover,
      .orlum-lang-wrap.open .orlum-lang-trigger {
        border-color: #c99252;
        color: #c99252;
      }
      .orlum-lang-trigger svg {
        width: 11px;
        height: 11px;
        stroke: currentColor;
        stroke-width: 1.6;
        fill: none;
        transition: transform 0.25s ease;
      }
      .orlum-lang-wrap.open .orlum-lang-trigger svg {
        transform: rotate(180deg);
      }
      .orlum-lang-menu {
        position: absolute;
        top: calc(100% + 10px);
        right: 0;
        min-width: 248px;
        background: #fbf9f6;
        color: #14110e;
        border: 1px solid rgba(20, 17, 14, 0.14);
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.18);
        padding: 12px 10px;
        z-index: 120;
        opacity: 0;
        transform: translateY(-6px);
        pointer-events: none;
        transition: opacity 0.22s ease, transform 0.22s ease;
      }
      .orlum-lang-wrap.open .orlum-lang-menu {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
      }
      .orlum-lang-group {
        padding: 6px 8px 4px;
        font-size: 0.56rem;
        font-weight: 500;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: #8b8175;
      }
      .orlum-lang-group + .orlum-lang-list {
        margin-bottom: 6px;
      }
      .orlum-lang-divider {
        height: 1px;
        background: rgba(20, 17, 14, 0.08);
        margin: 6px 4px;
      }
      .orlum-lang-item {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 7px 9px;
        background: transparent;
        border: none;
        color: #14110e;
        font-family: inherit;
        font-size: 0.76rem;
        font-weight: 400;
        letter-spacing: 0.04em;
        cursor: pointer;
        text-align: left;
        transition: background 0.18s ease, color 0.18s ease;
      }
      .orlum-lang-item:hover {
        background: rgba(201, 146, 82, 0.12);
      }
      .orlum-lang-item.active {
        background: #14110e;
        color: #f7f3ec;
      }
      .orlum-lang-item .ol-left {
        display: inline-flex;
        align-items: center;
        gap: 10px;
      }
      .orlum-lang-item .ol-code {
        font-size: 0.62rem;
        font-weight: 500;
        letter-spacing: 0.18em;
        opacity: 0.72;
        min-width: 22px;
      }
      .orlum-lang-item.active .ol-code {
        color: #c99252;
        opacity: 1;
      }
      .orlum-lang-item .ol-region {
        font-size: 0.66rem;
        opacity: 0.56;
      }
      .orlum-header-right {
        display: inline-flex;
        align-items: center;
        gap: 14px;
      }
      .orlum-account-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 999px;
        border: 1px solid currentColor;
        border-color: color-mix(in srgb, currentColor 24%, transparent);
        color: inherit;
        text-decoration: none;
        transition: border-color 0.2s ease, opacity 0.2s ease, background 0.2s ease;
        flex-shrink: 0;
      }
      .orlum-account-btn:hover {
        border-color: color-mix(in srgb, currentColor 60%, transparent);
      }
      .orlum-account-btn svg {
        width: 18px;
        height: 18px;
        stroke: currentColor;
        stroke-width: 1.5;
        fill: none;
      }
      .orlum-account-dot {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #c99252;
      }
      .orlum-mobile-auth-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        min-height: 48px;
        margin-bottom: 10px;
        padding: 13px 20px;
        background: transparent;
        color: #ffffff !important;
        border: 1px solid rgba(255, 255, 255, 0.34);
        border-radius: 6px;
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        text-decoration: none;
      }
      .orlum-mobile-auth-btn svg {
        width: 16px;
        height: 16px;
        stroke: currentColor;
        stroke-width: 1.5;
        fill: none;
      }

      /* ── Live Limit Auction Badges on Featured Item Cards & Piece Page ── */
      .piece-frame, .piece-thumb {
        position: relative;
      }
      .orlum-card-auction-pill {
        position: absolute;
        left: 12px;
        bottom: 12px;
        z-index: 4;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 7px 11px;
        background: rgba(14, 12, 10, 0.88);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(201, 146, 82, 0.55);
        color: #f7f3ec;
        font-size: 0.6rem;
        font-weight: 500;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      .orlum-card-auction-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #c99252;
        box-shadow: 0 0 0 3px rgba(201, 146, 82, 0.28);
        flex-shrink: 0;
      }
      .orlum-card-auction-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid rgba(20, 17, 14, 0.1);
      }
      .orlum-card-auction-meta {
        font-size: 0.62rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #7c6750;
        font-variant-numeric: tabular-nums;
      }
      .orlum-card-auction-cta {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        background: #14110e;
        color: #f7f3ec !important;
        font-size: 0.6rem;
        font-weight: 500;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        text-decoration: none;
        transition: background 0.2s ease, color 0.2s ease;
        white-space: nowrap;
      }
      .orlum-card-auction-cta:hover {
        background: #c99252;
        color: #14110e !important;
      }
      .orlum-piece-auction-box {
        margin: 18px 0 20px;
        padding: 18px 20px;
        background: #14110e;
        color: #f7f3ec;
        border: 1px solid rgba(201, 146, 82, 0.42);
      }
      .orlum-piece-auction-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
      }
      .orlum-piece-auction-kicker {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 0.62rem;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #c99252;
      }
      .orlum-piece-auction-clock {
        font-size: 0.72rem;
        font-weight: 500;
        letter-spacing: 0.14em;
        font-variant-numeric: tabular-nums;
        color: #ffffff;
        padding: 4px 10px;
        border: 1px solid rgba(255, 255, 255, 0.18);
      }
      .orlum-piece-auction-price-row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }
      .orlum-piece-auction-label {
        font-size: 0.64rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: rgba(247, 243, 236, 0.68);
      }
      .orlum-piece-auction-val {
        font-size: 1.4rem;
        font-weight: 300;
        letter-spacing: 0.04em;
        font-variant-numeric: tabular-nums;
        color: #ffffff;
      }
      .orlum-piece-auction-rules {
        font-size: 0.72rem;
        color: rgba(247, 243, 236, 0.72);
        margin: 0 0 14px;
        line-height: 1.5;
      }
      .orlum-piece-auction-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 13px 18px;
        background: #c99252;
        color: #14110e !important;
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        text-decoration: none;
        transition: background 0.2s ease;
      }
      .orlum-piece-auction-btn:hover {
        background: #dba769;
      }
      .orlum-mobile-langs {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        gap: 8px;
        margin-top: 14px;
        padding-bottom: 2px;
      }
      .orlum-mobile-langs::-webkit-scrollbar { display: none; }
      .orlum-mobile-lang-btn {
        flex: 0 0 auto;
        min-width: 44px;
        min-height: 36px;
        border-radius: 999px;
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: rgba(255, 255, 255, 0.72);
        font-family: inherit;
        font-size: 0.64rem;
        font-weight: 400;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        padding: 7px 13px;
        cursor: pointer;
        transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
      }
      .orlum-mobile-lang-btn.active {
        background: #ffffff;
        border-color: #ffffff;
        color: #0a0a0a;
        font-weight: 500;
      }

      /* ── Unified Monochrome Black & White Mobile Menu Overlay (All Pages) ── */
      .mobile-menu-panel {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100dvh !important;
        min-height: 100vh !important;
        min-height: -webkit-fill-available !important;
        z-index: 220 !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        padding: max(18px, env(safe-area-inset-top)) 24px max(28px, env(safe-area-inset-bottom)) !important;
        background: #0a0a0a !important;
        color: #ffffff !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        overscroll-behavior: contain !important;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateY(-10px);
        transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                    visibility 0.28s ease !important;
      }
      .mobile-menu-panel.open {
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
        transform: translateY(0) !important;
      }
      .mobile-menu-panel .mobile-menu-top {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding-bottom: 18px !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14) !important;
        flex-shrink: 0 !important;
      }
      .mobile-menu-panel .mobile-menu-top .brand-wordmark {
        color: #ffffff !important;
        font-size: 0.96rem !important;
        letter-spacing: 0.36em !important;
      }
      .mobile-menu-panel .mobile-menu-top .burger-btn {
        width: 42px !important;
        height: 42px !important;
        border-radius: 999px !important;
        border: 1px solid rgba(255, 255, 255, 0.24) !important;
        background: transparent !important;
        color: #ffffff !important;
      }
      .mobile-menu-panel .mobile-menu-links {
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
        margin: 22px 0 !important;
        flex: 1 1 auto !important;
      }
      .mobile-menu-panel .mobile-menu-links a,
      .mobile-menu-panel .mobile-menu-links button {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        min-height: 54px !important;
        padding: 12px 14px !important;
        border: none !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
        border-radius: 8px !important;
        background: transparent !important;
        font-family: inherit !important;
        font-size: 1.04rem !important;
        font-weight: 300 !important;
        letter-spacing: 0.16em !important;
        text-transform: uppercase !important;
        color: rgba(255, 255, 255, 0.86) !important;
        text-align: left !important;
        cursor: pointer !important;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease !important;
      }
      .mobile-menu-panel .mobile-menu-links a:active,
      .mobile-menu-panel .mobile-menu-links a.is-current {
        background: rgba(255, 255, 255, 0.1) !important;
        border-bottom-color: rgba(255, 255, 255, 0.35) !important;
        color: #ffffff !important;
      }
      .mobile-menu-panel .mobile-menu-links a.is-current::before {
        content: "";
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #ffffff;
        margin-right: 12px;
        flex-shrink: 0;
      }
      .mobile-menu-panel .mobile-menu-links a > span:first-child,
      .mobile-menu-panel .mobile-menu-links button > span:first-child {
        margin-right: auto;
      }
      .mobile-menu-panel .mobile-menu-links a > span:last-child,
      .mobile-menu-panel .mobile-menu-links button > span:last-child {
        font-size: 0.72rem !important;
        letter-spacing: 0.18em !important;
        color: rgba(255, 255, 255, 0.72) !important;
      }
      .mobile-menu-panel .mobile-menu-links .orlum-nav-num {
        display: none !important;
      }
      .orlum-mobile-cta {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        min-height: 48px;
        margin-bottom: 18px;
        padding: 13px 20px;
        background: #ffffff;
        color: #0a0a0a !important;
        border-radius: 6px;
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        text-decoration: none;
      }
      .mobile-menu-panel .mobile-menu-foot {
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 0 !important;
        padding-top: 18px !important;
        border-top: 1px solid rgba(255, 255, 255, 0.12) !important;
        font-size: 0.64rem !important;
        letter-spacing: 0.2em !important;
        text-transform: uppercase !important;
        color: rgba(255, 255, 255, 0.56) !important;
        flex-shrink: 0 !important;
      }
      .orlum-mobile-lang-label {
        display: block;
        margin-top: 14px;
        font-size: 0.58rem;
        letter-spacing: 0.24em;
        color: rgba(255, 255, 255, 0.44);
      }
      .mobile-basket-btn {
        display: none;
        width: 40px;
        height: 40px;
        align-items: center;
        justify-content: center;
        position: relative;
        color: inherit;
        text-decoration: none;
      }
      .mobile-basket-btn svg {
        width: 20px;
        height: 20px;
        stroke: currentColor;
        stroke-width: 1.35;
        fill: none;
      }
      @media (max-width: 960px) {
        .orlum-header-right .header-cta { display: none; }
      }
      @media (max-width: 900px) {
        .site-header .orlum-lang-wrap { display: none !important; }
        .site-header .orlum-account-btn { display: none !important; }
        .site-header .orlum-header-right { display: contents !important; }
        .site-header .orlum-header-right .header-cta { display: none !important; }
        .site-header .header-inner {
          display: grid !important;
          grid-template-columns: 44px 1fr 44px !important;
          align-items: center !important;
          gap: 8px !important;
        }
        .site-header .header-tools { display: contents !important; }
        .site-header .burger-btn {
          display: inline-flex !important;
          grid-column: 1 !important;
          grid-row: 1 !important;
          justify-self: start !important;
        }
        .site-header .brand-wordmark {
          grid-column: 2 !important;
          grid-row: 1 !important;
          justify-self: center !important;
          text-align: center !important;
        }
        .site-header #openCartBtn,
        .site-header .mobile-basket-btn {
          display: inline-flex !important;
          grid-column: 3 !important;
          grid-row: 1 !important;
          justify-self: end !important;
        }
        .site-header #openWishlistBtn { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function buildDropdownHtml() {
    const cur = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];
    const g = GROUP_LABELS[currentLang] || GROUP_LABELS.en;
    const renderGroup = (groupKey) =>
      LANGUAGES.filter((l) => l.group === groupKey)
        .map(
          (l) =>
            '<button type="button" class="orlum-lang-item' +
            (l.code === currentLang ? " active" : "") +
            '" data-orlum-lang="' +
            l.code +
            '" role="menuitemradio" aria-checked="' +
            (l.code === currentLang ? "true" : "false") +
            '">' +
            '<span class="ol-left"><span class="ol-code">' +
            l.badge +
            "</span><span>" +
            l.native +
            "</span></span>" +
            '<span class="ol-region">' +
            l.region +
            "</span>" +
            "</button>"
        )
        .join("");

    return (
      '<button type="button" class="orlum-lang-trigger" aria-haspopup="true" aria-expanded="false" aria-label="' +
      g.label +
      '">' +
      '<span class="ol-cur">' +
      cur.badge +
      "</span>" +
      '<svg viewBox="0 0 12 12" aria-hidden="true"><polyline points="2.5 4.5 6 8 9.5 4.5"/></svg>' +
      "</button>" +
      '<div class="orlum-lang-menu" role="menu" aria-label="' +
      g.label +
      '">' +
      '<div class="orlum-lang-group">' +
      g.intl +
      "</div>" +
      '<div class="orlum-lang-list">' +
      renderGroup("intl") +
      "</div>" +
      '<div class="orlum-lang-divider"></div>' +
      '<div class="orlum-lang-group">' +
      g.baltic +
      "</div>" +
      '<div class="orlum-lang-list">' +
      renderGroup("baltic") +
      "</div>" +
      '<div class="orlum-lang-divider"></div>' +
      '<div class="orlum-lang-group">' +
      g.nordic +
      "</div>" +
      '<div class="orlum-lang-list">' +
      renderGroup("nordic") +
      "</div>" +
      "</div>"
    );
  }

  function isCustomerSignedIn() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i) || "";
        if (key.startsWith("sb-") && key.endsWith("-auth-token") && !key.includes("admin")) {
          const raw = localStorage.getItem(key);
          if (raw && raw.includes("access_token")) return true;
        }
      }
    } catch {}
    return false;
  }

  const ACCOUNT_ICON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />' +
    "</svg>";

  function mountSwitchers() {
    const signedIn = isCustomerSignedIn();

    // 1. Desktop / Header switcher + human Account icon
    let host = document.querySelector(".orlum-lang-wrap");
    if (!host) {
      host = document.createElement("div");
      host.className = "orlum-lang-wrap";

      const headerTools = document.querySelector(".site-header .header-tools");
      if (headerTools) {
        headerTools.insertBefore(host, headerTools.firstChild);
      } else {
        const headerInner = document.querySelector(".site-header .header-inner");
        const cta = headerInner && headerInner.querySelector(".header-cta");
        const burger = headerInner && headerInner.querySelector(".burger-btn");
        if (headerInner && (cta || burger)) {
          const right = document.createElement("div");
          right.className = "orlum-header-right";
          right.appendChild(host);
          if (cta) right.appendChild(cta);
          if (burger) right.appendChild(burger);
          headerInner.appendChild(right);
        }
      }
    }
    host.innerHTML = buildDropdownHtml();

    // Mount desktop human Account icon once
    const headerContainer =
      document.querySelector(".site-header .header-tools") ||
      document.querySelector(".site-header .orlum-header-right");
    if (headerContainer) {
      let accBtn = headerContainer.querySelector(".orlum-account-btn");
      if (!accBtn) {
        accBtn = document.createElement("a");
        accBtn.className = "orlum-account-btn";
        accBtn.href = "/account";
        const cta = headerContainer.querySelector(".header-cta");
        const burger = headerContainer.querySelector(".burger-btn");
        const anchor = cta || burger || null;
        headerContainer.insertBefore(accBtn, anchor);
      }
      const accLabel = signedIn ? "My Account" : "Sign In / Register";
      accBtn.setAttribute("aria-label", accLabel);
      accBtn.setAttribute("title", accLabel);
      accBtn.innerHTML = ACCOUNT_ICON_SVG + (signedIn ? '<span class="orlum-account-dot" aria-hidden="true"></span>' : "");
    }

    const trigger = host.querySelector(".orlum-lang-trigger");
    if (trigger) {
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = host.classList.toggle("open");
        trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }
    host.querySelectorAll("[data-orlum-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLang(btn.getAttribute("data-orlum-lang"));
        host.classList.remove("open");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
    });

    // 2. Mobile menu switcher
    const mobileFoot = document.querySelector(".mobile-menu-foot");
    if (mobileFoot) {
      let strip = mobileFoot.querySelector(".orlum-mobile-langs");
      if (!strip) {
        strip = document.createElement("div");
        strip.className = "orlum-mobile-langs";
        strip.setAttribute("role", "group");
        strip.setAttribute("aria-label", "Language");
        mobileFoot.appendChild(strip);
      }
      // Highlight current active link & add primary CTA inside mobile menu
      const menuPanel = mobileFoot.closest(".mobile-menu-panel");
      if (menuPanel) {
        const curFile = (window.location.pathname.split("/").pop() || "kudra-landing.html").toLowerCase();
        menuPanel.querySelectorAll(".mobile-menu-links a, .mobile-menu-links button").forEach((el) => {
          const href = (el.getAttribute("href") || "").split("#")[0].toLowerCase();
          const isMatch = href && (href === curFile || (curFile === "" && href === "kudra-landing.html"));
          el.classList.toggle("is-current", Boolean(isMatch));
          const spans = el.querySelectorAll("span");
          if (spans.length > 1) {
            const tail = spans[spans.length - 1];
            if (/^\d+$/.test((tail.textContent || "").trim())) {
              tail.classList.add("orlum-nav-num");
            }
          }
        });
        if (!menuPanel.querySelector(".orlum-mobile-auth-btn")) {
          const authBtn = document.createElement("a");
          authBtn.className = "orlum-mobile-auth-btn";
          authBtn.href = "/account";
          authBtn.innerHTML = ACCOUNT_ICON_SVG + "<span>" + (signedIn ? "My Account" : "Sign In / Register") + "</span>";
          authBtn.addEventListener("click", () => {
            const closeBtn = document.getElementById("closeMobileBtn");
            if (closeBtn) closeBtn.click();
          });
          mobileFoot.parentNode.insertBefore(authBtn, mobileFoot);
        }
        if (!menuPanel.querySelector(".orlum-mobile-cta")) {
          const cta = document.createElement("a");
          cta.className = "orlum-mobile-cta";
          cta.href = curFile === "gifts.html" ? "#request-price" : "gifts.html#request-price";
          cta.textContent = curFile === "gifts.html" ? "Request a Price →" : "Gift Packaging & Inquiry →";
          cta.addEventListener("click", () => {
            const closeBtn = document.getElementById("closeMobileBtn");
            if (closeBtn) closeBtn.click();
          });
          mobileFoot.parentNode.insertBefore(cta, mobileFoot);
        }
      }

      if (!mobileFoot.querySelector(".orlum-mobile-lang-label")) {
        const lbl = document.createElement("span");
        lbl.className = "orlum-mobile-lang-label";
        lbl.textContent = "Language";
        mobileFoot.insertBefore(lbl, strip);
      }

      strip.innerHTML = LANGUAGES.map(
        (l) =>
          '<button type="button" class="orlum-mobile-lang-btn' +
          (l.code === currentLang ? " active" : "") +
          '" data-orlum-lang="' +
          l.code +
          '" title="' +
          l.native +
          '">' +
          l.badge +
          "</button>"
      ).join("");
      strip.querySelectorAll("[data-orlum-lang]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setLang(btn.getAttribute("data-orlum-lang"));
        });
      });
    }
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;

    const titleKey = document.body && document.body.getAttribute("data-i18n-title");
    if (titleKey) {
      document.title = t(titleKey);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (key) el.innerHTML = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    });
  }

  function setLang(code) {
    if (!VALID_CODES.has(code)) return;
    currentLang = code;
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {}
    applyTranslations();
    mountSwitchers();
    window.dispatchEvent(new CustomEvent("orlum:langchange", { detail: { lang: code } }));
  }

  document.addEventListener("click", (e) => {
    const host = document.querySelector(".orlum-lang-wrap.open");
    if (host && !host.contains(e.target)) {
      host.classList.remove("open");
      const trigger = host.querySelector(".orlum-lang-trigger");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const host = document.querySelector(".orlum-lang-wrap.open");
      if (host) {
        host.classList.remove("open");
        const trigger = host.querySelector(".orlum-lang-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    }
  });

  async function initAuctionCardBadges() {
    const hasCards = Boolean(document.querySelector("#vaultGrid, #winterCatalogGrid, #grid, .piece-card"));
    const isPiecePage = Boolean(document.getElementById("piecePrice") && document.querySelector(".dossier-aside"));
    if (!hasCards && !isPiecePage) return;

    let auction = null;
    try {
      const promise =
        window.__ORLUM_AUCTION_PROMISE ||
        (window.__ORLUM_AUCTION_PROMISE = fetch("/api/auction?t=" + Date.now(), { priority: "high" })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null));
      const payload = await promise;
      if (payload && payload.source === "supabase") {
        auction = payload.auction;
      } else if (payload && payload.auction) {
        auction = payload.auction;
      }
    } catch {}

    try {
      const rawOverride = localStorage.getItem("orlum_limit_auction_override_v1");
      if (rawOverride) {
        const localAuction = JSON.parse(rawOverride);
        if (localAuction && typeof localAuction.show_on_homepage === "boolean") {
          auction = localAuction.show_on_homepage ? localAuction : null;
        }
      }
    } catch {}

    if (auction === null) {
      const hadExplicitHide = (() => {
        try {
          const o = JSON.parse(localStorage.getItem("orlum_limit_auction_override_v1") || "null");
          return o && o.show_on_homepage === false;
        } catch {
          return false;
        }
      })();
      if (hadExplicitHide) return;

      const now = new Date();
      const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 0, 0));
      auction = {
        piece_id: "ceiling-xl",
        piece_name: "Vidzeme Canopy Hanging Light · III",
        title: "Winter 2026 Limit Auction · Lot III",
        status: "live",
        starts_at: new Date(now.getTime() - 3600000).toISOString(),
        ends_at: new Date(dayStart.getTime() + 5 * 86400000).toISOString(),
        starting_bid_cents: 380000,
        current_bid_cents: 0,
        bid_count: 0,
        min_increment_cents: 20000,
        max_bids_per_bidder: 5
      };
    }

    if (!auction || auction.status === "draft" || !auction.piece_id) return;

    const fmtEur = (cents) => "€" + Math.round((cents || 0) / 100).toLocaleString("en-IE");
    const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

    function computeClockText() {
      const nowMs = Date.now();
      const startMs = auction.starts_at ? new Date(auction.starts_at).getTime() : 0;
      const endMs = auction.ends_at ? new Date(auction.ends_at).getTime() : 0;
      if (auction.status === "ended" || (endMs && nowMs >= endMs)) {
        return { label: "AUCTION ENDED", clock: "00D 00H 00M 00S", ended: true };
      }
      const upcoming = auction.status === "scheduled" || (startMs && nowMs < startMs);
      const diff = Math.max(0, (upcoming ? startMs : endMs) - nowMs);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      return {
        label: upcoming ? "STARTS IN" : "LIVE AUCTION",
        clock: pad2(d) + "D " + pad2(h) + "H " + pad2(m) + "M " + pad2(s) + "S",
        ended: false
      };
    }

    const hasBids = (auction.current_bid_cents || 0) > 0;
    const displayPrice = fmtEur(hasBids ? auction.current_bid_cents : auction.starting_bid_cents);
    const priceLabel = hasBids ? "Current Bid" : "Starting Bid";
    const bidCountText =
      (auction.bid_count || 0) === 1
        ? "1 bid"
        : (auction.bid_count || 0) > 1
          ? auction.bid_count + " bids"
          : "No bids yet";

    function enhanceMatchingCards() {
      const cards = document.querySelectorAll('.piece-card[data-piece-id], .piece-card[data-id]');
      cards.forEach((card) => {
        const pid = decodeURIComponent(
          card.getAttribute("data-piece-id") || card.getAttribute("data-id") || ""
        );
        if (pid !== auction.piece_id) return;

        // 1. Live countdown pill on the card photo
        const frame = card.querySelector(".piece-frame, .piece-thumb");
        if (frame && !frame.querySelector(".orlum-card-auction-pill")) {
          const pill = document.createElement("span");
          pill.className = "orlum-card-auction-pill";
          pill.innerHTML =
            '<span class="orlum-card-auction-dot" aria-hidden="true"></span>' +
            '<span data-orlum-auction-clock>LIVE AUCTION</span>';
          frame.appendChild(pill);
        }

        // 2. Show public current last price right on the card
        const priceEl = card.querySelector(".piece-price");
        if (priceEl && !priceEl.dataset.auctionPriceApplied) {
          priceEl.textContent = (hasBids ? "Bid " : "Start ") + displayPrice;
          priceEl.title = priceLabel + ": " + displayPrice;
          priceEl.dataset.auctionPriceApplied = "true";
        }

        // 3. Direct Enter Limit Auction bar below card metadata
        if (!card.querySelector(".orlum-card-auction-bar")) {
          const bar = document.createElement("div");
          bar.className = "orlum-card-auction-bar";
          bar.innerHTML =
            '<span class="orlum-card-auction-meta">' + priceLabel + " · " + bidCountText + "</span>" +
            '<a href="/auction" class="orlum-card-auction-cta">Bid Now →</a>';
          const link = bar.querySelector("a");
          if (link) {
            link.addEventListener("click", (e) => e.stopPropagation());
          }
          const metaHost = card.querySelector(".piece-meta") || card;
          if (metaHost === card || metaHost.tagName === "P") {
            card.appendChild(bar);
          } else {
            metaHost.appendChild(bar);
          }
        }
      });
    }

    function enhancePieceDetailPage() {
      if (!isPiecePage) return;
      const params = new URLSearchParams(window.location.search);
      const currentId = params.get("id") || "wall-s";
      if (currentId !== auction.piece_id) return;

      const aside = document.querySelector(".dossier-aside");
      if (!aside || aside.querySelector(".orlum-piece-auction-box")) return;

      const box = document.createElement("div");
      box.className = "orlum-piece-auction-box";
      box.innerHTML =
        '<div class="orlum-piece-auction-top">' +
          '<span class="orlum-piece-auction-kicker"><span class="orlum-card-auction-dot"></span>Limit Auction Active</span>' +
          '<span class="orlum-piece-auction-clock" data-orlum-piece-clock>--</span>' +
        "</div>" +
        '<div class="orlum-piece-auction-price-row">' +
          '<span class="orlum-piece-auction-label">' + priceLabel + " (" + bidCountText + ")</span>" +
          '<span class="orlum-piece-auction-val">' + displayPrice + "</span>" +
        "</div>" +
        '<p class="orlum-piece-auction-rules">' +
          "Public current last price · Min step +" + fmtEur(auction.min_increment_cents || 20000) +
          " · Max " + (auction.max_bids_per_bidder || 5) + " bids / account · Registered collectors only." +
        "</p>" +
        '<a href="/auction" class="orlum-piece-auction-btn">Enter Limit Auction &amp; Place Bid →</a>';

      const acquireBtn = aside.querySelector(".btn-acquire");
      if (acquireBtn && acquireBtn.parentNode) {
        acquireBtn.parentNode.insertBefore(box, acquireBtn);
      } else {
        aside.appendChild(box);
      }
    }

    function updateClocks() {
      if (hasCards && !document.querySelector(".orlum-card-auction-pill")) {
        enhanceMatchingCards();
      }
      if (isPiecePage && !document.querySelector(".orlum-piece-auction-box")) {
        enhancePieceDetailPage();
      }
      const state = computeClockText();
      document.querySelectorAll("[data-orlum-auction-clock]").forEach((el) => {
        el.textContent = state.ended ? state.label : state.label + " · " + state.clock;
      });
      document.querySelectorAll("[data-orlum-piece-clock]").forEach((el) => {
        el.textContent = state.ended ? "ENDED" : state.clock;
      });
    }

    enhanceMatchingCards();
    enhancePieceDetailPage();
    updateClocks();
    setInterval(updateClocks, 1000);

    // Re-attach whenever Vault or Collections grid re-renders (filter/lang/wishlist)
    const gridTargets = document.querySelectorAll("#vaultGrid, #winterCatalogGrid, #grid");
    gridTargets.forEach((target) => {
      const obs = new MutationObserver(() => {
        enhanceMatchingCards();
        updateClocks();
      });
      obs.observe(target, { childList: true });
    });
  }

  function init() {
    injectStyles();
    applyTranslations();
    mountSwitchers();
    initAuctionCardBadges();
  }

  window.ORLUM_I18N = {
    LANGUAGES,
    getLang: () => currentLang,
    setLang,
    t
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
