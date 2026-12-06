/**
 * ORLUM Atelier — Editorial Legal, Provenance & Policy Document Reader
 * Matches ORLUM's warm ivory / obsidian / brushed amber visual system
 * across all 5 storefront pages on desktop and mobile.
 */
(function () {
  "use strict";

  const DOCS = [
    {
      id: "impressum",
      tab: "Impressum",
      kicker: "ORLUM Atelier · Riga, Latvia · Legal Disclosure",
      code: "ORL-LEG-01",
      updated: "December 2026",
      jurisdiction: "Republic of Latvia · EU",
      title: "Atelier Impressum & Registry Disclosure",
      summary:
        "Statutory studio identification, European Union commercial disclosure, and official correspondence details for ORLUM sculptural timber lighting.",
      sections: [
        {
          h: "Registered Atelier & Studio Seat",
          p: "ORLUM operates as an independent architectural lighting studio and timber workshop based in Riga, Republic of Latvia (European Union). Every luminaire is designed, cured, hollowed, wired, and finished by hand in our Riga atelier."
        },
        {
          h: "Commercial & Tax Identification",
          p: "All invoices issued to private collectors, interior architects, and hospitality clients comply with Latvian and European Union VAT regulations, including EU intra-community reverse-charge invoicing for verified VAT-registered trade partners."
        },
        {
          h: "Editorial & Intellectual Property Notice",
          p: "All luminaire silhouettes, edition photography, provenance dossiers, and written specifications published on this site are the intellectual property of ORLUM Riga Atelier. Each numbered edition is a 1-of-1 sculpture and may not be reproduced without written studio consent."
        },
        {
          h: "EU Dispute Resolution & Applicable Law",
          p: "In accordance with Regulation (EU) No 524/2013, European Union consumers may submit inquiries to the European Commission Online Dispute Resolution (ODR) platform. Unless mandatory consumer protection law provides otherwise, agreements are governed by the laws of the Republic of Latvia."
        }
      ],
      table: {
        headers: ["Disclosure Field", "Atelier Record"],
        rows: [
          ["Studio Brand", "ORLUM Sculptural Timber Lighting"],
          ["Location", "Riga, Republic of Latvia (European Union)"],
          ["Direct Correspondence", "atelier@orlum.lv"],
          ["Studio Hours", "Monday – Friday, 10:00 – 18:00 EET"],
          ["Primary Market", "European Union, United Kingdom, North America & Worldwide"]
        ]
      }
    },
    {
      id: "privacy",
      tab: "Privacy",
      kicker: "ORLUM Atelier · Regulation (EU) 2016/679 (GDPR)",
      code: "ORL-PRV-02",
      updated: "December 2026",
      jurisdiction: "EU GDPR · Latvia",
      title: "Privacy Policy & Collector Data Protection",
      summary:
        "How ORLUM collects, safeguards, and limits personal information shared through private viewing requests, acquisition inquiries, and sample coffer orders.",
      sections: [
        {
          h: "Data Controller & Scope",
          p: "ORLUM Riga Atelier acts as the data controller for personal information submitted via our website forms, private viewing bookings, acquisition portfolio submissions, and direct email correspondence at atelier@orlum.lv."
        },
        {
          h: "Information We Collect & Legal Basis",
          p: "We collect only the details you voluntarily provide — such as your name, email address, delivery country, architectural project notes, and shortlisted editions — strictly to respond to your inquiry, prepare bespoke quotations, fulfill orders, and meet statutory accounting obligations (GDPR Art. 6(1)(b) and 6(1)(c))."
        },
        {
          h: "Zero Data Brokerage & Minimal Sub-Processors",
          p: "ORLUM never sells, rents, or trades collector or architect contact details. Data is processed solely by essential infrastructure partners required to host the storefront, deliver insured art freight, and process invoicing under EU-compliant data processing agreements."
        },
        {
          h: "Retention & Your GDPR Rights",
          p: "Inquiry records are retained only as long as needed to serve your project; financial and warranty records follow Latvian statutory retention periods. You may request access, rectification, portability, restriction, or erasure of your personal data at any time by writing to atelier@orlum.lv."
        }
      ],
      table: {
        headers: ["Data Category", "Purpose", "Retention"],
        rows: [
          ["Private Viewing & Trade Inquiries", "Architectural consultation & bespoke quotes", "Up to 24 months"],
          ["Acquisition & Shipping Records", "Order fulfillment, customs & 2-year warranty", "5 years (statutory)"],
          ["Local Shortlist & Bag", "Saved solely in your own browser storage", "Until cleared by you"]
        ]
      }
    },
    {
      id: "terms",
      tab: "Terms",
      kicker: "ORLUM Atelier · Collector & Trade Sales Conditions",
      code: "ORL-TRM-03",
      updated: "December 2026",
      jurisdiction: "Republic of Latvia · EU",
      title: "Acquisition Terms & Commission Conditions",
      summary:
        "Clear terms governing the reservation, acquisition, bespoke commissioning, and insured delivery of numbered 1-of-1 ORLUM luminaires.",
      sections: [
        {
          h: "One-of-One Editions & Natural Timber Character",
          p: "Every ORLUM luminaire is sculpted from a unique piece of wind-felled Latvian bog oak, silver birch, or Baltic ash. Subtle variations in grain, bark edge, natural fissures, and beeswax patina are authentic signatures of the timber rather than defects."
        },
        {
          h: "Reservation, Pricing & Payment",
          p: "Prices are stated in Euros (EUR). Submitting an acquisition portfolio or private viewing request places a complimentary 48-hour courtesy hold on a Vault edition while the atelier confirms electrical voltage (220–240V EU/UK or 110–120V US/CA), ceiling canopy finish, and insured crating quote. Orders are confirmed upon invoice settlement."
        },
        {
          h: "Bespoke Architectural Commissions",
          p: "Custom-scaled pieces and hospitality installations require a 50% studio deposit upon timber selection and shop-drawing approval, with the remaining 50% due prior to crating and dispatch after final atelier lighting photographs are approved."
        },
        {
          h: "Installation & Electrical Safety",
          p: "Hardwired ceiling canopies and wall sconces must be installed by a licensed electrician in accordance with local building codes. Full mounting templates, brass hardware, and wiring diagrams are included inside every crate."
        }
      ],
      table: {
        headers: ["Acquisition Type", "Deposit / Payment", "Typical Studio Lead Time"],
        rows: [
          ["Live Vault 1-of-1 Edition", "100% upon confirmed invoice", "5 – 10 business days"],
          ["Bespoke Commission", "50% start / 50% pre-dispatch", "4 – 6 weeks"],
          ["Timber Sample Coffer", "100% (credited toward piece)", "3 – 5 business days"]
        ]
      }
    },
    {
      id: "cookies",
      tab: "Cookies",
      kicker: "ORLUM Atelier · ePrivacy Directive 2002/58/EC",
      code: "ORL-COK-04",
      updated: "December 2026",
      jurisdiction: "European Union",
      title: "Cookie & Browser Storage Policy",
      summary:
        "Transparent disclosure and live controls for browser storage used on ORLUM. We run a quiet, zero-ad-tracker storefront.",
      sections: [
        {
          h: "Strictly Necessary Browser Storage",
          p: "ORLUM uses lightweight, first-party browser localStorage keys solely to remember your selected language, saved Favorites shortlist, and Acquisition Portfolio items as you browse between pages. These keys never leave your device for advertising purposes."
        },
        {
          h: "Zero Third-Party Ad-Network Pixels",
          p: "Unlike mass-market e-commerce stores, ORLUM does not load behavioral retargeting pixels, cross-site ad trackers, or social media surveillance scripts."
        },
        {
          h: "Managing Preferences",
          p: "You may clear localStorage at any time through your browser settings or adjust optional studio preferences below."
        }
      ],
      interactiveCookies: true,
      table: {
        headers: ["Storage Key", "Category", "Purpose"],
        rows: [
          ["kudra_cart_v1", "Strictly Necessary", "Preserves pieces in your Acquisition Portfolio"],
          ["kudra_wishlist_v1", "Strictly Necessary", "Remembers your saved Favorites shortlist"],
          ["orlum_lang", "Strictly Necessary", "Keeps your chosen interface language (EN / LV / DE / etc.)"],
          ["orlum_cookie_prefs", "Preferences", "Stores your cookie consent choice locally"]
        ]
      }
    },
    {
      id: "shipping",
      tab: "Shipping",
      kicker: "ORLUM Atelier · White-Glove Art Freight",
      code: "ORL-SHP-05",
      updated: "December 2026",
      jurisdiction: "Worldwide · From Riga, LV",
      title: "Custom Crating & Worldwide Delivery",
      summary:
        "How every sculptural luminaire is suspended, crated, insured, and delivered safely from our Riga workshop to private residences and projects worldwide.",
      sections: [
        {
          h: "Bespoke ISPM-15 Timber Art Crates",
          p: "Each luminaire is measured and packed in a custom-fitted, heat-treated ISPM-15 export crate lined with high-density archival foam supports so branches, bark edges, and Edison glass bulbs remain completely suspended during transit."
        },
        {
          h: "Insured Express & White-Glove Transit",
          p: "All shipments depart from Riga, Latvia via insured DHL Express, FedEx International Priority, or dedicated fine-art road transport within Europe. Full all-risk transit insurance covering 100% of the piece's value is included."
        },
        {
          h: "Customs, Duties & Regional Wiring",
          p: "Deliveries within the European Union travel customs-free. For shipments to the United Kingdom, Switzerland, the United States, and other destinations, ORLUM prepares all commercial invoices and timber provenance declarations; regional 110–120V UL-listed components can be fitted before dispatch upon request."
        }
      ],
      table: {
        headers: ["Destination Region", "Transit Method", "Estimated Transit"],
        rows: [
          ["Latvia & Baltics", "Direct Atelier Courier", "1 – 2 business days"],
          ["European Union", "Insured Air / Art Road Freight", "3 – 5 business days"],
          ["UK, Switzerland, Norway", "Insured Express Air (DDU/DDP)", "4 – 6 business days"],
          ["USA, Canada & Worldwide", "Insured International Priority", "5 – 8 business days"]
        ]
      }
    },
    {
      id: "returns",
      tab: "Returns",
      kicker: "ORLUM Atelier · EU Consumer Rights Directive",
      code: "ORL-RET-06",
      updated: "December 2026",
      jurisdiction: "European Union",
      title: "Returns, Statutory Withdrawal & Transit Care",
      summary:
        "Fair, straightforward return conditions for Vault editions, bespoke commissions, and immediate resolution in the rare event of transit damage.",
      sections: [
        {
          h: "14-Day Statutory Withdrawal (Vault Editions)",
          p: "Private collectors within the European Union have the right to withdraw from a standard Vault edition purchase within 14 calendar days of delivery. Pieces must be returned unused, uninstalled, and securely packed in their original ORLUM timber crate."
        },
        {
          h: "Bespoke & Custom-Wired Commissions",
          p: "Luminaires crafted to custom dimensions, custom cord drops, or client-specified finishes are exempted from statutory withdrawal under EU Consumer Rights Directive Art. 16(c), except in the event of a verified defect or transit damage."
        },
        {
          h: "Transit Damage Protocol",
          p: "Please inspect the crate upon arrival. In the unlikely event of transit damage, photograph the exterior crate and piece within 48 hours and email atelier@orlum.lv. ORLUM immediately arranges insured return collection and full atelier restoration or refund at zero cost to you."
        }
      ]
    },
    {
      id: "warranty",
      tab: "CE & Provenance",
      kicker: "ORLUM Atelier · Electrical Certification & Timber Care",
      code: "ORL-PRV-07",
      updated: "December 2026",
      jurisdiction: "EU CE · 2014/35/EU",
      title: "CE Certification, Provenance & Timber Care",
      summary:
        "Electrical safety compliance, two-year craftsmanship warranty, signed Latvian forest provenance, and lifetime beeswax care instructions.",
      sections: [
        {
          h: "EU CE & Low Voltage Compliance",
          p: "Every ORLUM luminaire is individually assembled and bench-tested in Riga using CE-certified European electrical components, textile-braided double-insulated wiring, solid brass sockets, and high-CRI (95+) dimmable 2700K warm LED / Edison filaments compliant with EU Directive 2014/35/EU."
        },
        {
          h: "Signed Latvian Forest Provenance",
          p: "Each piece ships with a numbered cotton-paper provenance dossier documenting the timber species (bog oak, silver birch, or Baltic ash), approximate Latvian harvest region (Gauja, Vidzeme, or Kurzeme), curing duration, and master maker's signature."
        },
        {
          h: "2-Year Atelier Warranty & Beeswax Care",
          p: "ORLUM warrants all electrical assemblies, sockets, drivers, and structural joints for 24 months from delivery. To preserve the hand-rubbed matte sheen, dust gently with a dry soft cloth and nourish the timber once a year with natural beeswax balm; keep away from direct steam or outdoor rain unless commissioned for damp locations."
        }
      ],
      table: {
        headers: ["Technical Parameter", "Atelier Standard"],
        rows: [
          ["Color Temperature & CRI", "2700K Warm Architectural · CRI 95+"],
          ["Electrical Standard", "CE Certified · 220–240V (110–120V on request)"],
          ["Dimming Compatibility", "Trailing-edge / TRIAC / DALI (upon request)"],
          ["Craftsmanship Warranty", "24 Months Full Atelier Coverage"]
        ]
      }
    }
  ];

  // Alias map so legacy hashes/links always resolve cleanly
  const DOC_ALIASES = {
    "cold-chain-shipping": "shipping",
    "shipping-logistics": "shipping",
    "atelier-returns": "returns",
    "return-policy": "returns",
    "provenance": "warranty",
    "ce-provenance": "warranty"
  };

  function resolveDocId(rawId) {
    if (!rawId) return "impressum";
    const clean = String(rawId).toLowerCase().trim();
    const mapped = DOC_ALIASES[clean] || clean;
    return DOCS.some((d) => d.id === mapped) ? mapped : "impressum";
  }

  function injectStyles() {
    if (document.getElementById("orlum-doc-styles")) return;
    const style = document.createElement("style");
    style.id = "orlum-doc-styles";
    style.textContent = `
      /* Hide main page content cleanly while an editorial text page is open */
      body.orq-legal-open main,
      body.orq-legal-open .crumb-bar {
        display: none !important;
      }

      /* Keep the fixed site header dark, crisp, and legible above the document reader */
      body.orq-legal-open .site-header {
        background: rgba(17, 14, 11, 0.96) !important;
        color: #f7f3ec !important;
        border-bottom: 1px solid rgba(247, 243, 236, 0.1) !important;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
      }
      body.orq-legal-open .site-header .brand-wordmark,
      body.orq-legal-open .site-header .nav-links a,
      body.orq-legal-open .site-header .icon-btn,
      body.orq-legal-open .site-header .burger-btn,
      body.orq-legal-open .site-header .mobile-basket-btn,
      body.orq-legal-open .site-header .orlum-lang-trigger {
        color: #f7f3ec !important;
      }
      body.orq-legal-open .site-header .header-cta {
        color: #f7f3ec !important;
        border-color: rgba(247, 243, 236, 0.34) !important;
      }

      /* Full-page ORLUM Editorial Document Reader */
      .orq-legal-page-view {
        display: none;
        background: #f7f3ec;
        color: #14110e;
        min-height: 82vh;
        font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, sans-serif);
        -webkit-font-smoothing: antialiased;
      }
      body.orq-legal-open .orq-legal-page-view {
        display: block;
        animation: orlumDocFadeIn 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes orlumDocFadeIn {
        from { opacity: 0; transform: translate3d(0, 12px, 0); }
        to { opacity: 1; transform: translate3d(0, 0, 0); }
      }

      /* Dark architectural header band */
      .odoc-hero {
        background: #110e0b;
        color: #f7f3ec;
        padding: 112px 0 52px;
        border-bottom: 1px solid rgba(247, 243, 236, 0.08);
      }
      .odoc-container {
        width: min(1160px, calc(100% - 64px));
        margin: 0 auto;
      }
      .odoc-back {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        background: transparent;
        border: none;
        padding: 0;
        color: rgba(247, 243, 236, 0.66);
        font-family: inherit;
        font-size: 0.66rem;
        font-weight: 500;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        cursor: pointer;
        margin-bottom: 34px;
        transition: color 0.25s ease, transform 0.25s ease;
      }
      .odoc-back:hover {
        color: #c99252;
        transform: translateX(-3px);
      }
      .odoc-kicker {
        font-size: 0.64rem;
        font-weight: 500;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: #c99252;
        margin: 0 0 16px;
      }
      .odoc-title {
        font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
        font-weight: 300;
        font-size: clamp(2.15rem, 4.2vw, 3.35rem);
        line-height: 1.08;
        letter-spacing: 0.01em;
        color: #f7f3ec;
        margin: 0 0 20px;
        max-width: 780px;
      }
      .odoc-summary {
        font-size: 0.98rem;
        font-weight: 300;
        line-height: 1.72;
        color: rgba(247, 243, 236, 0.72);
        max-width: 660px;
        margin: 0 0 32px;
      }
      .odoc-meta-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 24px 36px;
        padding-top: 22px;
        border-top: 1px solid rgba(247, 243, 236, 0.12);
      }
      .odoc-meta-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .odoc-meta-label {
        font-size: 0.58rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: rgba(247, 243, 236, 0.45);
      }
      .odoc-meta-val {
        font-size: 0.78rem;
        font-weight: 400;
        letter-spacing: 0.04em;
        color: rgba(247, 243, 236, 0.9);
      }

      /* Clean single-row document switcher bar */
      .odoc-tabs-bar {
        background: #fbf9f6;
        border-bottom: 1px solid rgba(20, 17, 14, 0.1);
        position: sticky;
        top: 64px;
        z-index: 20;
      }
      .odoc-tabs {
        display: flex;
        align-items: center;
        gap: 28px;
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
        white-space: nowrap;
      }
      .odoc-tabs::-webkit-scrollbar {
        display: none;
      }
      .odoc-tab {
        position: relative;
        background: transparent;
        border: none;
        padding: 18px 0;
        font-family: inherit;
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: rgba(20, 17, 14, 0.52);
        cursor: pointer;
        flex-shrink: 0;
        transition: color 0.25s ease;
      }
      .odoc-tab:hover {
        color: #14110e;
      }
      .odoc-tab.active {
        color: #14110e;
      }
      .odoc-tab.active::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2px;
        background: #c99252;
      }

      /* Two-column luxury reading layout */
      .odoc-body-wrap {
        padding: 64px 0 96px;
      }
      .odoc-layout {
        display: grid;
        grid-template-columns: 240px minmax(0, 1fr);
        gap: 64px;
        align-items: start;
      }
      .odoc-aside {
        position: sticky;
        top: 140px;
      }
      .odoc-aside-label {
        font-size: 0.6rem;
        font-weight: 500;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: rgba(20, 17, 14, 0.45);
        margin: 0 0 16px;
      }
      .odoc-toc {
        list-style: none;
        padding: 0;
        margin: 0 0 32px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        border-left: 1px solid rgba(20, 17, 14, 0.12);
        padding-left: 16px;
      }
      .odoc-toc a {
        display: flex;
        gap: 8px;
        font-size: 0.78rem;
        line-height: 1.45;
        color: rgba(20, 17, 14, 0.62);
        text-decoration: none;
        transition: color 0.2s ease;
      }
      .odoc-toc a:hover {
        color: #14110e;
      }
      .odoc-toc-num {
        font-size: 0.66rem;
        color: #a87439;
        font-variant-numeric: tabular-nums;
        padding-top: 2px;
        flex-shrink: 0;
        white-space: nowrap;
        min-width: 18px;
      }
      .odoc-atelier-card {
        background: #fbf9f6;
        border: 1px solid rgba(20, 17, 14, 0.1);
        padding: 20px;
      }
      .odoc-atelier-card h4 {
        font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
        font-weight: 400;
        font-size: 1.15rem;
        margin: 0 0 8px;
        color: #14110e;
      }
      .odoc-atelier-card p {
        font-size: 0.78rem;
        line-height: 1.6;
        color: rgba(20, 17, 14, 0.65);
        margin: 0 0 12px;
      }
      .odoc-atelier-card a {
        font-size: 0.72rem;
        font-weight: 500;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #9e6a2e;
        text-decoration: none;
        border-bottom: 1px solid rgba(158, 106, 46, 0.4);
        padding-bottom: 2px;
      }

      /* Main editorial reading column */
      .odoc-article {
        max-width: 740px;
      }
      .odoc-section {
        padding: 0 0 36px;
        margin: 0 0 36px;
        border-bottom: 1px solid rgba(20, 17, 14, 0.1);
        scroll-margin-top: 140px;
      }
      .odoc-section:last-of-type {
        border-bottom: none;
        margin-bottom: 28px;
      }
      .odoc-sec-num {
        display: block;
        font-size: 0.62rem;
        font-weight: 500;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #a87439;
        margin-bottom: 8px;
        font-variant-numeric: tabular-nums;
      }
      .odoc-section h2 {
        font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
        font-weight: 400;
        font-size: clamp(1.45rem, 2.2vw, 1.85rem);
        line-height: 1.2;
        color: #14110e;
        margin: 0 0 14px;
      }
      .odoc-section p {
        font-size: 0.96rem;
        font-weight: 300;
        line-height: 1.82;
        color: rgba(20, 17, 14, 0.78);
        margin: 0;
      }

      /* Specification / Disclosure table */
      .odoc-table-wrap {
        margin: 12px 0 40px;
        background: #fbf9f6;
        border: 1px solid rgba(20, 17, 14, 0.1);
        overflow-x: auto;
      }
      .odoc-table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }
      .odoc-table th {
        font-size: 0.62rem;
        font-weight: 500;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: rgba(20, 17, 14, 0.52);
        padding: 15px 20px;
        border-bottom: 1px solid rgba(20, 17, 14, 0.1);
        background: rgba(20, 17, 14, 0.025);
      }
      .odoc-table td {
        font-size: 0.86rem;
        line-height: 1.55;
        color: rgba(20, 17, 14, 0.84);
        padding: 15px 20px;
        border-bottom: 1px solid rgba(20, 17, 14, 0.07);
      }
      .odoc-table tr:last-child td {
        border-bottom: none;
      }
      .odoc-table td:first-child {
        font-weight: 500;
        color: #14110e;
      }

      /* Interactive Cookie Preferences Card */
      .odoc-cookie-box {
        background: #fbf9f6;
        border: 1px solid rgba(20, 17, 14, 0.12);
        padding: 26px 28px;
        margin: 0 0 36px;
      }
      .odoc-cookie-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 18px;
      }
      .odoc-cookie-head h3 {
        font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
        font-weight: 400;
        font-size: 1.4rem;
        margin: 0;
        color: #14110e;
      }
      .odoc-cookie-status {
        font-size: 0.64rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #9e6a2e;
      }
      .odoc-cookie-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding: 14px 0;
        border-top: 1px solid rgba(20, 17, 14, 0.08);
      }
      .odoc-cookie-row strong {
        display: block;
        font-size: 0.86rem;
        font-weight: 500;
        color: #14110e;
        margin-bottom: 2px;
      }
      .odoc-cookie-row span {
        font-size: 0.78rem;
        color: rgba(20, 17, 14, 0.6);
      }
      .odoc-pill-locked {
        font-size: 0.62rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: rgba(20, 17, 14, 0.5);
        border: 1px solid rgba(20, 17, 14, 0.16);
        padding: 5px 10px;
        flex-shrink: 0;
      }
      .odoc-switch {
        position: relative;
        width: 44px;
        height: 24px;
        flex-shrink: 0;
      }
      .odoc-switch input {
        opacity: 0;
        width: 0;
        height: 0;
      }
      .odoc-slider {
        position: absolute;
        inset: 0;
        background: rgba(20, 17, 14, 0.18);
        cursor: pointer;
        transition: background 0.25s ease;
        border-radius: 999px;
      }
      .odoc-slider::before {
        content: "";
        position: absolute;
        width: 18px;
        height: 18px;
        left: 3px;
        top: 3px;
        background: #fbf9f6;
        border-radius: 50%;
        transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .odoc-switch input:checked + .odoc-slider {
        background: #14110e;
      }
      .odoc-switch input:checked + .odoc-slider::before {
        transform: translateX(20px);
      }

      /* Document footer actions */
      .odoc-foot-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding-top: 28px;
        border-top: 1px solid rgba(20, 17, 14, 0.14);
        flex-wrap: wrap;
      }
      .odoc-foot-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: transparent;
        border: 1px solid rgba(20, 17, 14, 0.2);
        color: #14110e;
        padding: 11px 18px;
        font-family: inherit;
        font-size: 0.66rem;
        font-weight: 500;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        cursor: pointer;
        transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
      }
      .odoc-foot-btn:hover {
        background: #14110e;
        color: #f7f3ec;
        border-color: #14110e;
      }

      @media (max-width: 900px) {
        .odoc-container {
          width: calc(100% - 36px);
        }
        .odoc-hero {
          padding: 94px 0 36px;
        }
        .odoc-back {
          margin-bottom: 22px;
        }
        .odoc-summary {
          font-size: 0.9rem;
          margin-bottom: 24px;
        }
        .odoc-meta-strip {
          gap: 16px 24px;
        }
        .odoc-tabs {
          gap: 20px;
        }
        .odoc-tab {
          padding: 15px 0;
          font-size: 0.64rem;
        }
        .odoc-body-wrap {
          padding: 36px 0 68px;
        }
        .odoc-layout {
          grid-template-columns: 1fr;
          gap: 32px;
        }
        .odoc-aside {
          display: none;
        }
        .odoc-section {
          padding-bottom: 26px;
          margin-bottom: 26px;
        }
        .odoc-section p {
          font-size: 0.92rem;
          line-height: 1.74;
        }
        .odoc-table th,
        .odoc-table td {
          padding: 12px 14px;
          font-size: 0.8rem;
        }
        .odoc-cookie-box {
          padding: 20px;
        }
        .odoc-foot-nav {
          flex-direction: column;
          align-items: stretch;
        }
        .odoc-foot-btn {
          justify-content: center;
        }
      }

      @media print {
        .site-header,
        .odoc-back,
        .odoc-tabs-bar,
        .odoc-aside,
        .odoc-foot-nav,
        footer {
          display: none !important;
        }
        .odoc-hero {
          background: #fff !important;
          color: #000 !important;
          padding: 0 0 24px !important;
        }
        .odoc-title, .odoc-summary, .odoc-meta-val {
          color: #000 !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function loadCookiePref() {
    try {
      const raw = localStorage.getItem("orlum_cookie_prefs");
      if (raw) return JSON.parse(raw);
    } catch {}
    return { analytics: false };
  }

  function saveCookiePref(prefs) {
    try {
      localStorage.setItem("orlum_cookie_prefs", JSON.stringify(prefs));
    } catch {}
  }

  function renderDoc(docId) {
    const container = document.getElementById("orq-legal-page-view");
    if (!container) return;

    const idx = DOCS.findIndex((d) => d.id === docId);
    const doc = DOCS[idx >= 0 ? idx : 0];
    const prevDoc = DOCS[(idx - 1 + DOCS.length) % DOCS.length];
    const nextDoc = DOCS[(idx + 1) % DOCS.length];
    const cookiePrefs = loadCookiePref();

    const tabsHtml = DOCS.map(
      (d) =>
        `<button type="button" class="odoc-tab${d.id === doc.id ? " active" : ""}" data-open-doc="${d.id}">${d.tab}</button>`
    ).join("");

    const tocHtml = doc.sections
      .map(
        (s, i) =>
          `<li><a href="#odoc-sec-${i + 1}"><span class="odoc-toc-num">0${i + 1}</span><span>${s.h}</span></a></li>`
      )
      .join("");

    const sectionsHtml = doc.sections
      .map(
        (s, i) => `
        <article class="odoc-section" id="odoc-sec-${i + 1}">
          <span class="odoc-sec-num">0${i + 1}</span>
          <h2>${s.h}</h2>
          <p>${s.p}</p>
        </article>`
      )
      .join("");

    const cookieWidgetHtml = doc.interactiveCookies
      ? `
      <div class="odoc-cookie-box">
        <div class="odoc-cookie-head">
          <h3>Live Browser Storage Controls</h3>
          <span class="odoc-cookie-status" id="odocCookieStatus">${cookiePrefs.analytics ? "Preferences Saved · Active" : "Essential Only · Private"}</span>
        </div>
        <div class="odoc-cookie-row">
          <div>
            <strong>Strictly Necessary Atelier Storage</strong>
            <span>Required for your Acquisition Portfolio, Favorites shortlist, and selected language.</span>
          </div>
          <span class="odoc-pill-locked">Always Active</span>
        </div>
        <div class="odoc-cookie-row">
          <div>
            <strong>Anonymous Studio Telemetry</strong>
            <span>Helps the Riga studio understand which editions are viewed most (zero ad tracking).</span>
          </div>
          <label class="odoc-switch" aria-label="Toggle anonymous studio telemetry">
            <input type="checkbox" id="odocAnalyticsToggle" ${cookiePrefs.analytics ? "checked" : ""} />
            <span class="odoc-slider"></span>
          </label>
        </div>
      </div>`
      : "";

    const tableHtml = doc.table
      ? `
      <div class="odoc-table-wrap">
        <table class="odoc-table">
          <thead>
            <tr>${doc.table.headers.map((h) => `<th>${h}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${doc.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>`
      : "";

    container.innerHTML = `
      <div class="odoc-hero">
        <div class="odoc-container">
          <button type="button" class="odoc-back" id="odocBackBtn">← Return to Atelier</button>
          <p class="odoc-kicker">${doc.kicker}</p>
          <h1 class="odoc-title">${doc.title}</h1>
          <p class="odoc-summary">${doc.summary}</p>
          <div class="odoc-meta-strip">
            <div class="odoc-meta-item">
              <span class="odoc-meta-label">Document</span>
              <span class="odoc-meta-val">${doc.code}</span>
            </div>
            <div class="odoc-meta-item">
              <span class="odoc-meta-label">Updated</span>
              <span class="odoc-meta-val">${doc.updated}</span>
            </div>
            <div class="odoc-meta-item">
              <span class="odoc-meta-label">Jurisdiction</span>
              <span class="odoc-meta-val">${doc.jurisdiction}</span>
            </div>
            <div class="odoc-meta-item">
              <span class="odoc-meta-label">Studio Desk</span>
              <span class="odoc-meta-val">atelier@orlum.lv</span>
            </div>
          </div>
        </div>
      </div>

      <nav class="odoc-tabs-bar" aria-label="Atelier documents">
        <div class="odoc-container">
          <div class="odoc-tabs">${tabsHtml}</div>
        </div>
      </nav>

      <div class="odoc-body-wrap">
        <div class="odoc-container">
          <div class="odoc-layout">
            <aside class="odoc-aside" aria-label="On this page">
              <p class="odoc-aside-label">On This Page</p>
              <ul class="odoc-toc">${tocHtml}</ul>
              <div class="odoc-atelier-card">
                <h4>Riga Atelier Desk</h4>
                <p>Questions regarding acquisitions, trade specifications, or customs documentation?</p>
                <a href="mailto:atelier@orlum.lv">atelier@orlum.lv</a>
              </div>
            </aside>

            <div class="odoc-article">
              ${sectionsHtml}
              ${cookieWidgetHtml}
              ${tableHtml}

              <div class="odoc-foot-nav">
                <button type="button" class="odoc-foot-btn" data-open-doc="${prevDoc.id}">← ${prevDoc.tab}</button>
                <button type="button" class="odoc-foot-btn" id="odocPrintBtn">Print / Save PDF</button>
                <button type="button" class="odoc-foot-btn" data-open-doc="${nextDoc.id}">${nextDoc.tab} →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const backBtn = document.getElementById("odocBackBtn");
    if (backBtn) backBtn.addEventListener("click", () => closeCategoryDoc(true));

    const printBtn = document.getElementById("odocPrintBtn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    const toggle = document.getElementById("odocAnalyticsToggle");
    if (toggle) {
      toggle.addEventListener("change", () => {
        saveCookiePref({ analytics: toggle.checked });
        const status = document.getElementById("odocCookieStatus");
        if (status) {
          status.textContent = toggle.checked ? "Preferences Saved · Active" : "Essential Only · Private";
        }
      });
    }

    // Scroll active tab gently into view on mobile
    const activeTab = container.querySelector(".odoc-tab.active");
    if (activeTab && activeTab.scrollIntoView) {
      activeTab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function openCategoryDoc(pageId, updateHash) {
    const resolved = resolveDocId(pageId);
    renderDoc(resolved);
    document.body.classList.add("orq-legal-open");
    if (updateHash !== false) {
      const targetHash = "#page-" + resolved;
      if (window.location.hash !== targetHash) {
        try {
          history.pushState(null, "", targetHash);
        } catch {
          window.location.hash = targetHash;
        }
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeCategoryDoc(clearHash) {
    document.body.classList.remove("orq-legal-open");
    if (clearHash && window.location.hash.startsWith("#page-")) {
      try {
        history.pushState(null, "", window.location.pathname + window.location.search);
      } catch {
        window.location.hash = "";
      }
    }
  }

  function checkUrlHash() {
    const h = window.location.hash || "";
    if (h.startsWith("#page-")) {
      openCategoryDoc(h.slice(6), false);
    } else if (document.body.classList.contains("orq-legal-open")) {
      closeCategoryDoc(false);
    }
  }

  function init() {
    injectStyles();

    if (!document.getElementById("orq-legal-page-view")) {
      const legalView = document.createElement("section");
      legalView.id = "orq-legal-page-view";
      legalView.className = "orq-legal-page-view";
      legalView.setAttribute("aria-live", "polite");
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(legalView, footer);
      } else {
        document.body.appendChild(legalView);
      }
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-doc]");
      if (trigger) {
        e.preventDefault();
        openCategoryDoc(trigger.getAttribute("data-open-doc"), true);
        return;
      }

      if (
        document.body.classList.contains("orq-legal-open") &&
        (e.target.closest("header a") ||
          e.target.closest("header .brand-wordmark") ||
          e.target.closest("#mobileNavLinks a"))
      ) {
        closeCategoryDoc(true);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("orq-legal-open")) {
        closeCategoryDoc(true);
      }
    });

    window.addEventListener("hashchange", checkUrlHash);
    window.addEventListener("popstate", checkUrlHash);
    checkUrlHash();
  }

  window.OrqanixCategoryPages = {
    open: openCategoryDoc,
    close: closeCategoryDoc,
    docs: DOCS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
