/**
 * Orqanix v4.1 — Stage 0 Visual DNA + Stage 5 Business Category Standard Text-Pages Engine
 * Replaces dead href="#" links and single-page skeletons with:
 *   - Stage 0 Pinterest / Dribbble / Awwwards / Godly / Mobbin Visual DNA Manifest per category
 *   - 4 Universal Core Legal Pages: impressum, privacy, terms, cookies (with live consent receipt)
 *   - 4 Category-Specific Standard Text Pages for:
 *     [fintech, ecommerce, saas, marketing, healthcare, marketplace]
 *   - Bookmarkable #page-<id> hash routing, interactive batch/audit verifiers, and .md export
 */
(function () {
  "use strict";

  const STAGE0_INSPIRE_DNA = {
    fintech: {
      archetype: "High-Craft Dark UI (data-theme='dark-craft')",
      pinterestMaterial: "Anodized grade-5 titanium, matte carbon fiber, emerald LED enclave telemetry, dark obsidian glass",
      dribbbleBento: "7:5 Hero Split with live 3-of-5 MPC Quorum Co-Signer + Exposed 1px Hairline Bento Grid",
      awwwardsTypography: "Cabinet Grotesk / Syne 800 Display + Plus Jakarta Sans Body + JetBrains Mono SHA-256 Telemetry",
      godlyInteraction: "Interactive Hardware Key Shard Co-Signing Sandbox + 3-Tab Docker/Rego/SDK Code Switcher"
    },
    ecommerce: {
      archetype: "Swiss Editorial Luxury (data-theme='swiss-editorial')",
      pinterestMaterial: "Wet Kyoto basalt stone, hand-glazed Arita porcelain, 24k brushed gold leaf, warm silk alabaster",
      dribbbleBento: "Editorial Split Hero + Shoppable '+' Hotspot Pins + Staggered Lookbook Masonry Cards",
      awwwardsTypography: "Cormorant Garamond / Instrument Serif Italic + Plus Jakarta Sans + JetBrains Mono Lot Codes",
      godlyInteraction: "Interactive Before/After Clinical Ultrasound Slider + Floating Quick-Acquire Bottom Dock"
    },
    saas: {
      archetype: "High-Craft Dark or Analytical Terminal",
      pinterestMaterial: "Subtle radial luminance, crisp 1px specular borders, layered glassmorphic command palettes",
      dribbbleBento: "Asymmetric Feature Bento (1.35fr : 1fr) + Interactive API Latency & Seat ROI Calculator",
      awwwardsTypography: "Space Grotesk Display + Inter/Plus Jakarta UI + JetBrains Mono API Schemas",
      godlyInteraction: "Live Prompt/Workflow Playground + Multi-Region Residency Switcher (EU-Frankfurt / US-East)"
    },
    marketing: {
      archetype: "Swiss Editorial / High-Contrast Kinetic Studio",
      pinterestMaterial: "Editorial paper grain, vermilion accent rules, high-contrast studio portrait photography",
      dribbbleBento: "Case-Study ROAS Bento Grid + Interactive Before/After Creative Conversion Slider",
      awwwardsTypography: "Editorial Serif / Clash Display + Crisp Grotesque Body + Tabular ROAS Metrics",
      godlyInteraction: "Interactive Ad-Spend & ROAS Growth Simulator + Slide-Over Sprint Brief Builder"
    },
    healthcare: {
      archetype: "Tactile Clinical Editorial",
      pinterestMaterial: "Clinical borosilicate glass, warm botanical stone, calming sage & surgical alabaster surfaces",
      dribbbleBento: "Clinical Biomarker Proof Grid + Interactive Dosage / Nutrition Weight Calculator",
      awwwardsTypography: "Editorial Serif Headings + High-Legibility Sans Body + Monospace COA Batch Telemetry",
      godlyInteraction: "Interactive Diagnostic Regimen Builder + Cold-Chain Batch COA Lookup"
    },
    marketplace: {
      archetype: "Tactile Industrial / Architectural Editorial",
      pinterestMaterial: "Architectural travertine, warm oak, brushed bronze badges, sunlit interior photography",
      dribbbleBento: "Split Map/Listing Bento + Interactive Escrow & Yield Calculator",
      awwwardsTypography: "Architectural Serif/Grotesque + Tabular Price-per-Sqm & Commission Readouts",
      godlyInteraction: "Live Multi-Filter Listing Switcher + Escrow Milestone Timeline"
    }
  };

  const UNIVERSAL_PAGES = function (brand, jurisdiction, regNo) {
    return [
      {
        id: "impressum",
        kind: "Universal Legal",
        code: "LEG-IMP-01",
        title: "Corporate Impressum & Registry Disclosure",
        badge: "EU E-Commerce Directive Art. 5 / TMG §5",
        updated: "November 2026",
        verifyLabel: "Commercial Register Extract ID",
        verifySample: regNo,
        summary: `Official corporate identification, registered office, commercial register extract, VAT identification, and statutory dispute resolution for ${brand}.`,
        sections: [
          {
            h: "1. Registered Corporate Entity & Statutory Seat",
            p: `${brand} operates as a registered commercial entity under the laws of ${jurisdiction}. Commercial Registration Number: ${regNo}. All contractual, fiduciary, and statutory notices may be served at the registered headquarters or via our verified legal desk.`
          },
          {
            h: "2. Tax, VAT & EORI Identification",
            p: `Value Added Tax (VAT) & Cross-Border Digital Services Identification: Validated under the EU One-Stop-Shop (OSS) and local tax authority ledger. Electronic invoices include cryptographic signatures and Peppol-compliant XML metadata upon enterprise request.`
          },
          {
            h: "3. Executive Governance & Regulatory Oversight",
            p: `Authorized Managing Directors and Compliance Officers oversee daily operations, statutory reporting, and consumer protection compliance. External statutory audits are conducted annually by accredited independent public accountants.`
          },
          {
            h: "4. EU Online Dispute Resolution (ODR) & Arbitration",
            p: `Pursuant to Regulation (EU) No 524/2013 on consumer online dispute resolution, customers may reference the European Commission ODR platform. Where mandatory consumer law does not override, commercial disputes are subject to the exclusive jurisdiction of ${jurisdiction}.`
          }
        ],
        table: {
          headers: ["Statutory Field", "Verified Disclosure Value", "Verification Status"],
          rows: [
            ["Legal Entity Name", brand, "Verified Active"],
            ["Primary Jurisdiction", jurisdiction, "Statutory Seat"],
            ["Commercial Register / VAT", regNo, "Registry Checked"],
            ["DPO & Legal Contact", `legal-compliance@${brand.toLowerCase().replace(/[^a-z0-9]/g, "")}.io`, "PGP Key Published"]
          ]
        }
      },
      {
        id: "privacy",
        kind: "Universal Legal",
        code: "LEG-PRV-02",
        title: "GDPR / UK DPA / CCPA Privacy & Data Protection Notice",
        badge: "EU GDPR Art. 13 & 14 / CCPA-CPRA",
        updated: "November 2026",
        verifyLabel: "DPO Registration & SCC Filing ID",
        verifySample: "GDPR-SCC-2026-EU-9941",
        summary: `Comprehensive personal data processing schedule, lawful basis matrix under GDPR Article 6, retention periods, and data subject rights for ${brand}.`,
        sections: [
          {
            h: "1. Data Controller & Lawful Basis of Processing",
            p: `${brand} acts as the Data Controller for visitor, customer, and counterparty personal data collected through this platform. Processing is strictly grounded in GDPR Art. 6(1)(b) (contract performance), Art. 6(1)(c) (statutory tax/AML retention), and Art. 6(1)(f) (security telemetry).`
          },
          {
            h: "2. Zero Unconsented Profiling & Data Minimization",
            p: `We enforce strict privacy-by-design. Telemetry logs are IP-anonymized at the edge, encrypted in transit via TLS 1.3 (X25519Kyber768Draft00), and encrypted at rest using AES-256-GCM with hardware-backed key rotation.`
          },
          {
            h: "3. Data Subject Rights (Access, Erasure, Portability)",
            p: `Under GDPR Articles 15–22 and the California Consumer Privacy Act (CCPA/CPRA), you have the right to request a machine-readable export of your data, rectify inaccuracies, restrict processing, or trigger cryptographic erasure ("Right to be Forgotten") within 72 hours.`
          },
          {
            h: "4. International Transfers & Standard Contractual Clauses",
            p: `Primary databases reside in sovereign European Union / regional data centers. Any cross-border processing utilizes the European Commission's 2021 Standard Contractual Clauses (Module 2) with supplementary Transfer Impact Assessments (TIAs).`
          }
        ],
        table: {
          headers: ["Data Category", "Lawful Basis (GDPR)", "Retention Schedule"],
          rows: [
            ["Order / Account Records", "Art. 6(1)(b) Contract", "Duration of account + 24 months"],
            ["Statutory Tax & Invoices", "Art. 6(1)(c) Legal Obligation", "7–10 years (Statutory Tax Law)"],
            ["Edge Security & Rate-Limit Logs", "Art. 6(1)(f) Legitimate Interest", "14 days rolling rotation"],
            ["Marketing & Ritual Updates", "Art. 6(1)(a) Explicit Consent", "Until 1-click withdrawal"]
          ]
        }
      },
      {
        id: "terms",
        kind: "Universal Legal",
        code: "LEG-TOS-03",
        title: "Master Terms of Service, Sale & Liability Charter",
        badge: "Commercial Contract Law / EU Directive 2019/770",
        updated: "November 2026",
        verifyLabel: "Master Contract Template Hash",
        verifySample: "TOS-V4.1-SHA256-8F92A",
        summary: `Binding contractual terms governing access, purchases, software licensing, warranties, limitation of liability, and governing law for ${brand}.`,
        sections: [
          {
            h: "1. Scope of Agreement & Contract Formation",
            p: `These Master Terms govern all commercial transactions, software deployments, and product orders placed with ${brand}. A binding contract is formed only upon issuance of a cryptographic order confirmation or countersigned enterprise order form.`
          },
          {
            h: "2. Pricing, Taxes & Transparent Billing",
            p: `All published prices state clearly whether VAT/sales tax is included or calculated at settlement. We never apply hidden platform surcharges, surprise renewal traps, or undisclosed currency conversion markups.`
          },
          {
            h: "3. Warranty, Remedies & Limitation of Liability",
            p: `Physical goods and digital deliverables are warranted to conform to their published technical specifications. Nothing in these Terms excludes statutory consumer rights or liability for gross negligence, willful misconduct, or statutory product liability.`
          },
          {
            h: "4. Force Majeure, Severability & Governing Law",
            p: `If any provision of these Terms is held invalid by a court of competent jurisdiction, the remaining provisions remain in full force. This agreement is governed by the laws of ${jurisdiction}.`
          }
        ]
      },
      {
        id: "cookies",
        kind: "Universal Legal",
        code: "LEG-CKI-04",
        title: "ePrivacy Cookie Matrix & Telemetry Storage Controls",
        badge: "ePrivacy Directive 2002/58/EC / IAB TCF v2.2",
        updated: "November 2026",
        isCookieMatrix: true,
        summary: `Granular disclosure and live toggle controls for browser localStorage, session tokens, and zero-third-party ad tracking architecture for ${brand}.`,
        sections: [
          {
            h: "1. Strictly Necessary Session & Cart Storage",
            p: `We use first-party, non-tracking storage keys solely to preserve your active shopping bag / deployment stack, selected currency, and cryptographic CSRF protection tokens during your session.`
          },
          {
            h: "2. Zero Third-Party Ad-Network Pixels by Default",
            p: `Unlike generic storefronts that load 15+ invasive ad-broker scripts on page load, ${brand} blocks all third-party behavioral retargeting pixels unless explicitly opted in by the user.`
          },
          {
            h: "3. First-Party Privacy-Preserving Performance Telemetry",
            p: `Aggregate Core Web Vitals (LCP, CLS, INP) are measured without cookies or browser fingerprinting to ensure sub-second rendering across desktop and mobile devices.`
          }
        ],
        table: {
          headers: ["Storage Key / Token", "Classification", "Expiration & Purpose"],
          rows: [
            ["orq_cart_manifest_v4", "Strictly Necessary (First-Party)", "Session — Preserves active bag/stack items"],
            ["orq_currency_pref", "Functional Preference", "30 Days — Remembers EUR/GBP/USD display"],
            ["orq_consent_matrix", "Statutory Compliance", "180 Days — Stores your ePrivacy choice"],
            ["3rd-Party Ad Trackers", "Blocked by Default", "0 Active — Never loaded without opt-in"]
          ]
        }
      }
    ];
  };

  const CATEGORY_CATALOG = {
    fintech: {
      label: "FinTech / Crypto / Web3 / Institutional Treasury",
      code: "CAT-FINTECH",
      pages: function (brand) {
        return [
          {
            id: "aml-kyb",
            kind: "FinTech Standard",
            code: "FIN-AML-05",
            title: "AML / KYB, Sanctions Screening & FATF Travel Rule Policy",
            badge: "EU AMLD6 / FATF Rec. 16 / OFAC",
            updated: "November 2026",
            verifyLabel: "OPA Pre-Sign Sanctions Policy Digest",
            verifySample: "SHA256:9f86d081884c7d659a2feaa0",
            summary: `Institutional anti-money laundering controls, real-time KYT (Know-Your-Transaction) enclave hooks, and non-custodial compliance architecture for ${brand}.`,
            sections: [
              {
                h: "1. Non-Custodial Software Architecture vs. VASP Obligations",
                p: `${brand} provides open-source, self-hosted Multi-Party Computation (MPC-TSS) software where the enterprise retains 100% sovereign control of all key shards. ${brand} never takes possession of client private keys or unilateral signing authority.`
              },
              {
                h: "2. Pre-Signature KYT & Sanctions Enclave Hooks",
                p: `Every transaction proposal in ${brand} passes through a deterministic Open Policy Agent (OPA) webhook that screens destination addresses against OFAC SDN, EU Consolidated Sanctions, UN Security Council lists, and Chainalysis/TRM Labs risk scores before enclave key shards co-sign.`
              },
              {
                h: "3. FATF Recommendation 16 (Travel Rule) Interoperability",
                p: `Built-in IVMS101 payload encryption supports automated Travel Rule VASP-to-VASP messaging (TRP / Notabene / Sygna) for institutional transfers exceeding statutory EUR 1,000 / USD 3,000 thresholds.`
              },
              {
                h: "4. Immutable Cryptographic Audit Trail for Financial Auditors",
                p: `Every policy rule change, quorum approval, and rejected transfer generates a SHA-256 hash-chained audit record exportable directly to Big-4 audit format, Oracle NetSuite, SAP S/4HANA, and DATEV.`
              }
            ],
            table: {
              headers: ["Compliance Layer", "Technical Enforcement Mechanism", "SLA / Threshold"],
              rows: [
                ["Sanctions Screening", "OFAC / EU / UK HM Treasury Pre-Sign Hook", "< 45ms Synchronous Block"],
                ["Travel Rule (IVMS101)", "Encrypted VASP Counterparty Handshake", "Auto-triggered ≥ €1,000"],
                ["Quorum Policy Bypass", "Mathematically Impossible (CGGMP21 t-of-n)", "Zero Single Point of Failure"],
                ["Audit Log Retention", "WORM (Write-Once-Read-Many) Signed Ledger", "10-Year Statutory Archive"]
              ]
            }
          },
          {
            id: "security-audits",
            kind: "FinTech Standard",
            code: "FIN-SEC-06",
            title: "Cryptographic Audits, SOC 2 Type II & $250k Bug Bounty",
            badge: "SOC 2 Type II / ISO 27001 / Trail of Bits",
            updated: "November 2026",
            verifyLabel: "Trail of Bits & Halborn Audit Certificate ID",
            verifySample: "AUDIT-TOB-2026-CGGMP21-PASS",
            summary: `Published third-party cryptographic security audits, deterministic Docker build verification hashes, and Safe Harbor vulnerability disclosure for ${brand}.`,
            sections: [
              {
                h: "1. Independent Cryptographic & Enclave Security Audits",
                p: `Our Rust CGGMP21 (ECDSA secp256k1) and FROST (Ed25519) threshold signature implementations undergo semi-annual white-box cryptographic audits by Trail of Bits, Halborn, and NCC Group. Zero critical or high-severity findings remain open.`
              },
              {
                h: "2. Reproducible Builds & SLSA Level 3 Supply-Chain Attestation",
                p: `Every release binary and Docker container image is deterministically compiled from our public Apache-2.0 repository and signed with Cosign / Sigstore. Enterprises can verify the exact SHA-256 digest before air-gapped deployment.`
              },
              {
                h: "3. Safe Harbor Responsible Disclosure & $250,000 Bug Bounty",
                p: `Security researchers acting in good faith are granted full legal Safe Harbor under our Coordinated Vulnerability Disclosure (CVD) charter, with rewards up to $250,000 USDC for critical threshold-cryptography or enclave-isolation bypasses.`
              }
            ],
            table: {
              headers: ["Audit / Standard", "Lead Assessor", "Status & Report Reference"],
              rows: [
                ["CGGMP21 & FROST Rust Core", "Trail of Bits Cryptography Group", "Passed — 0 Critical/High (Q3 2026)"],
                ["Nitro Enclave & HSM Bridge", "Halborn Enterprise Security", "Passed — Verified Isolated (Q4 2026)"],
                ["SOC 2 Type II + ISO 27001", "AICPA Accredited Auditor", "Active Bridge Letter Available"],
                ["Critical Bug Bounty Tier", "Immunefi / Internal Security Desk", "Up to $250,000 (24h Triage SLA)"]
              ]
            }
          },
          {
            id: "custody-risk",
            kind: "FinTech Standard",
            code: "FIN-RSK-07",
            title: "MiCA Regulatory Classification & Non-Custodial Key Risk Disclosure",
            badge: "EU MiCA (Reg. 2023/1114) / Recital 83",
            updated: "November 2026",
            verifyLabel: "MiCA Recital 83 Legal Opinion Ref",
            verifySample: "MICA-REC83-NONCUSTODIAL-2026",
            summary: `Statutory disclosure on EU Markets in Crypto-Assets (MiCA) software exemptions, shard backup responsibilities, and Proactive Secret Sharing recovery.`,
            sections: [
              {
                h: "1. EU MiCA Recital 83 Non-Custodial Software Status",
                p: `Pursuant to Recital 83 of Regulation (EU) 2023/1114 (MiCA), providers of non-custodial hardware or open-source software tools that do not control client crypto-assets or private key quorum are distinct from custodial CASPs. Clients deploying ${brand} maintain full legal and operational custody.`
              },
              {
                h: "2. Threshold Quorum & Offline Disaster Recovery Responsibility",
                p: `In a 3-of-5 threshold configuration, loss of 3 or more independent key shards without an offline encrypted recovery quorum renders the vault permanently unrecoverable. Enterprises must store their offline recovery shards in geographically separated bank safety deposit boxes or FIPS 140-3 HSMs.`
              },
              {
                h: "3. Smart Contract, L1/L2 Network & Finality Risks",
                p: `On-chain transactions broadcast after valid MPC quorum co-signing are irreversible upon network finality. Clients are solely responsible for verifying destination contract logic and gas parameters.`
              }
            ]
          },
          {
            id: "sla-uptime",
            kind: "FinTech Standard",
            code: "FIN-SLA-08",
            title: "99.99% Enterprise Support SLA & Open-Source Apache-2.0 License",
            badge: "Apache-2.0 / 15-Min P1 Response SLA",
            updated: "November 2026",
            verifyLabel: "SPDX License & SLA Identifier",
            verifySample: "SPDX:Apache-2.0-SLA-99.99",
            summary: `Full Apache-2.0 open-source grant plus institutional response times, dedicated cryptographic engineer escalation, and service credit guarantees.`,
            sections: [
              {
                h: "1. Perpetual Apache-2.0 Open-Source Freedom (Zero Vendor Lock-In)",
                p: `The core MPC signing engine, policy guard, and CLI recovery tools are licensed under Apache-2.0. Even if an enterprise terminates its commercial support subscription, its self-hosted nodes continue operating forever with zero license keys or phone-home kill switches.`
              },
              {
                h: "2. Enterprise SLA Severity Tiers & Response Guarantees",
                p: `For Commercial Enterprise subscribers (€490/mo flat), P1 Critical Enclave Incidents receive a guaranteed 15-minute live cryptographic engineer response 24/7/365 via dedicated Slack/PagerDuty bridge.`
              }
            ],
            table: {
              headers: ["Incident Severity", "Response Time SLA", "Service Credit Remedy"],
              rows: [
                ["P1 — Signing Quorum / Enclave Halted", "< 15 Minutes (24/7/365)", "25% Monthly Fee Credit per hour"],
                ["P2 — ERP Connector / Policy Degradation", "< 1 Hour", "10% Monthly Fee Credit"],
                ["P3 — Non-Critical Configuration Query", "< 4 Business Hours", "SLA Tracked"],
                ["Self-Hosted Core Signing Uptime", "99.99% Deterministic Local", "Zero Cloud Dependency"]
              ]
            }
          }
        ];
      }
    },

    ecommerce: {
      label: "E-Commerce / Hyper-Luxury D2C / Cosmetics & Retail",
      code: "CAT-ECOMMERCE",
      pages: function (brand) {
        return [
          {
            id: "shipping-duties",
            kind: "E-Commerce Standard",
            code: "ECM-SHP-05",
            title: "8°C Cold-Chain Air Logistics, DDP Customs & Insured Delivery Policy",
            badge: "Incoterms 2020 DDP / IATA Temperature-Controlled",
            updated: "November 2026",
            verifyLabel: "Cold-Chain Telemetry & DDP Tariff Code",
            verifySample: "DHL-THERMAL-8C-DDP-3304.99",
            summary: `Thermal phase-change packaging standards, Delivered Duty Paid (DDP) customs clearance across 42 countries, and white-glove courier SLAs for ${brand}.`,
            sections: [
              {
                h: "1. 8°C–14°C Active Thermal Cold-Chain Preservation",
                p: `Bio-fermented botanical exosomes and unheated peptide emulsions degrade when exposed to cargo-hold heat above 30°C. Every ${brand} vessel is dispatched from our Tokyo, Seoul, or Zurich vaults inside a medical-grade phase-change thermal coffret that maintains 8°C–14°C for up to 96 hours in transit.`
              },
              {
                h: "2. 100% Delivered Duty Paid (DDP) — Zero Surprise Import Fees",
                p: `All orders shipped to the European Union, United Kingdom, United States, Switzerland, UAE, Japan, and South Korea are sent strictly Incoterms 2020 DDP (Delivered Duty Paid). All customs duties, import tariffs, and brokerage clearance fees are absorbed upfront.`
              },
              {
                h: "3. Full Transit Insurance & Signature Hand-Delivery",
                p: `Every parcel is insured for 100% of its retail value via DHL Express Medical / FedEx Priority Alert and requires an adult signature at delivery.`
              }
            ],
            table: {
              headers: ["Destination Region", "Cold-Chain Courier", "Transit SLA & Duty Terms"],
              rows: [
                ["European Union & UK", "DHL Express Thermal Priority", "24–48 Hours • Complimentary DDP"],
                ["United States & Canada", "FedEx Priority Cold-Pack", "48–72 Hours • Complimentary DDP"],
                ["Tokyo / Seoul / Ginza Local", "Private White-Glove Chauffeur", "Same-Day 4-Hour Window"],
                ["Switzerland, Monaco & UAE", "DHL Express Diplomatic Air", "24–48 Hours • Complimentary DDP"]
              ]
            }
          },
          {
            id: "returns-refunds",
            kind: "E-Commerce Standard",
            code: "ECM-RET-06",
            title: "30-Day Atelier Return Privilege, Statutory Withdrawal & Hygiene Seal RMA",
            badge: "EU Directive 2011/83/EU Art. 9 & Art. 16(e)",
            updated: "November 2026",
            verifyLabel: "RMA & Complimentary Vial Policy Code",
            verifySample: "RMA-30DAY-3ML-TRIAL-SEAL",
            summary: `Statutory 14-day EU/UK cooling-off rights extended to 30 days by ${brand}, plus complimentary trial vial testing so you never break the full-size porcelain seal blindly.`,
            sections: [
              {
                h: "1. The Complimentary 3ml Trial Vial Protocol (Try Before Unsealing)",
                p: `Every full-size ${brand} porcelain jar arrives accompanied by a matching 3ml glass sample vial of the exact same formula. We invite you to experience the 3ml vial on your skin for 7 days before breaking the gold tamper-evident hygiene seal on the 50ml porcelain jar.`
              },
              {
                h: "2. 30-Day Complimentary Return & Full Refund Guarantee",
                p: `If the complimentary trial vial does not harmonize with your skin, simply request a pre-paid DHL return label within 30 days of delivery and return the unopened, tamper-sealed full-size porcelain jar for a 100% refund to your original payment method within 5 business days.`
              },
              {
                h: "3. Adverse Skin Reaction Clinical Escalation Exception",
                p: `Pursuant to EU Directive 2011/83/EU Art. 16(e), unsealed cosmetic vessels cannot be restocked for hygiene reasons. However, in the rare event of a documented dermatological sensitivity within 14 days, our Lead Aesthetician Desk provides a full store credit or formula exchange.`
              }
            ]
          },
          {
            id: "authenticity-batch",
            kind: "E-Commerce Standard",
            code: "ECM-INC-07",
            title: "Full INCI Allergen Declaration, ISO 22716 GMP & Batch Authenticity Dossier",
            badge: "EU Reg. EC 1223/2009 / UK SCPN / FDA MoCRA",
            updated: "November 2026",
            verifyLabel: "Kiln Batch & CPNP Notification Number",
            verifySample: "LOT-SZ-2026-09B / CPNP-4918204",
            summary: `Complete International Nomenclature of Cosmetic Ingredients (INCI) disclosure, heavy-metal zero-tolerance certificates, and cryptographic lot verification.`,
            sections: [
              {
                h: "1. EU Regulation (EC) No 1223/2009 & FDA MoCRA Registration",
                p: `Every formulation is backed by a complete Cosmetic Product Safety Report (CPSR Part A & Part B) signed by a certified European/Japanese toxicologist, registered in the EU CPNP, UK SCPN, and US FDA MoCRA portals.`
              },
              {
                h: "2. Complete INCI Transparency & Zero-Allergen Standard",
                p: `Formulated strictly without synthetic fragrance, essential oil allergens (Linalool, Limonene, Citral), parabens, silicones, PEGs, phthalates, or BHT. Every batch is ICP-MS tested to < 0.01 ppm for heavy metals and 64 pesticide residues.`
              },
              {
                h: "3. Hand-Numbered Arita Porcelain Lot Traceability",
                p: `Each jar base bears an engraved kiln lot number (e.g., LOT-SZ-2026-09B) linking to the exact harvest date of the Geumsan Panax Ginseng root and Kyoto Bombyx Mori silk cocoon batch.`
              }
            ],
            table: {
              headers: ["Formula / Vessel", "Primary Registered INCI Actives", "Regulatory Filing ID"],
              rows: [
                ["La Crème Impériale No. 01", "Panax Ginseng Root Ferment Filtrate (68.4%), Squalane, Acetyl Hexapeptide-8, Colloidal Gold", "CPNP-4918204-EU / MoCRA-US"],
                ["Kyoto Celadon Silk Crème", "Hydrolyzed Fibroin (Sub-400Da), Chamaecyparis Obtusa Water, Ceramide NP/AP/EOP", "CPNP-4918209-EU / MHLW-JP"],
                ["Jeju Amber Nectar Exosome", "Camellia Japonica Callus Extracellular Vesicles, Niacinamide (5%), Adenosine", "CPNP-4918215-EU / MFDS-KR"]
              ]
            }
          },
          {
            id: "sustainability-packaging",
            kind: "E-Commerce Standard",
            code: "ECM-SUS-08",
            title: "Arita Porcelain Lifetime Refill Charter & Leaping Bunny Cruelty-Free Pledge",
            badge: "ISO 14001 / Cruelty-Free / 82% Carbon Reduction",
            updated: "November 2026",
            verifyLabel: "ISO 14001 & Peace-Silk Certificate ID",
            verifySample: "ECO-ARITA-REFILL-2026-JP",
            summary: `Refillable heirloom porcelain architecture, biodegradable mycelium cold-chain insulation, and ethical botanical harvesting standards.`,
            sections: [
              {
                h: "1. Heirloom Arita-Yaki Porcelain Vessel & Inner Glass Pod Refills",
                p: `Your hand-glazed Arita porcelain jar is engineered to last a lifetime. Replenishing with our recyclable borosilicate inner refill pod reduces packaging mass by 82% and grants a permanent 20% privilege on every refill order.`
              },
              {
                h: "2. Zero Animal Testing & Non-Harm Silk Sericin Extraction",
                p: `All ${brand} formulations are 100% cruelty-free and never tested on animals at any stage. Our Kyoto silk fibroin is upcycled from peace-silk cocoons after natural moth emergence.`
              }
            ]
          }
        ];
      }
    },

    saas: {
      label: "B2B SaaS / AI Platforms / Cloud & Developer Infrastructure",
      code: "CAT-SAAS",
      pages: function (brand) {
        return [
          {
            id: "dpa",
            kind: "B2B SaaS Standard",
            code: "SAS-DPA-05",
            title: "GDPR Article 28 Data Processing Agreement (DPA) & EU SCCs",
            badge: "GDPR Art. 28 / EU 2021/914 SCCs",
            updated: "November 2026",
            verifyLabel: "Countersigned DPA Registry Code",
            verifySample: "DPA-ART28-SCC-2026-VALID",
            summary: `Pre-signed enterprise Data Processing Agreement governing customer data processing, technical organizational measures (TOMs), and 24-hour breach notification.`,
            sections: [
              {
                h: "1. Subject Matter, Nature & Customer Controller Authority",
                p: `Where Customer uploads or processes personal data within ${brand}, Customer acts as Data Controller and ${brand} acts strictly as Data Processor on documented instructions pursuant to GDPR Article 28.`
              },
              {
                h: "2. Technical and Organizational Security Measures (Annex II)",
                p: `Includes tenant-level cryptographic key isolation, mutual TLS (mTLS) service mesh, RBAC/SSO with SAML 2.0 & OIDC, automated secret scanning, and continuous SOC 2 Type II control monitoring.`
              }
            ]
          },
          {
            id: "subprocessors",
            kind: "B2B SaaS Standard",
            code: "SAS-SUB-06",
            title: "Live Sub-Processor Registry & EU/US Data Residency Pinning",
            badge: "30-Day Prior Notice Guarantee",
            updated: "November 2026",
            verifyLabel: "Sovereign Region Pinning Certificate",
            verifySample: "EU-CENTRAL-1-FRANKFURT-ISO27001",
            summary: `Complete list of infrastructure sub-processors, sovereign region pinning (Frankfurt eu-central-1 / Virginia us-east-1), and objection workflow.`,
            sections: [
              {
                h: "1. Sovereign Data Residency Pinning",
                p: `Enterprise workspaces can lock data storage and compute execution exclusively to EU-Frankfurt (AWS/Hetzner ISO 27001) or US-East with zero cross-region replication.`
              }
            ],
            table: {
              headers: ["Sub-Processor Entity", "Service Function", "Data Region"],
              rows: [
                ["AWS EMEA SARL", "Encrypted Compute & RDS Storage", "Frankfurt (eu-central-1)"],
                ["Cloudflare Inc.", "WAF & Anycast DDoS Mitigation", "EU Regional Edge"],
                ["Stripe Payments Europe", "PCI-DSS Level 1 Billing Settlement", "Dublin, Ireland"]
              ]
            }
          },
          {
            id: "sla-credits",
            kind: "B2B SaaS Standard",
            code: "SAS-SLA-07",
            title: "99.95% Uptime Service Level Agreement & Credit Schedule",
            badge: "RPO < 5 Min / RTO < 15 Min",
            updated: "November 2026",
            verifyLabel: "Statuspage Uptime Audit ID",
            verifySample: "SLA-99.95-RTO15M-VERIFIED",
            summary: `Contractual monthly availability commitments, multi-AZ failover metrics, and automatic invoice credit remedies.`,
            sections: [
              {
                h: "1. Availability Calculation & Automatic Service Credits",
                p: `If monthly API or application uptime falls below 99.95%, Customer automatically receives service credits ranging from 10% to 100% of the monthly subscription fee.`
              }
            ]
          },
          {
            id: "ai-acceptable-use",
            kind: "B2B SaaS Standard",
            code: "SAS-AUP-08",
            title: "AI Acceptable Use Policy & Zero-Model-Training Guarantee",
            badge: "EU AI Act Art. 50 / Zero-Retention API",
            updated: "November 2026",
            verifyLabel: "Zero-Training Enclave Attestation",
            verifySample: "AI-ZEROTRAIN-EU-ACT-ART50",
            summary: `Contractual guarantee that customer prompts, documents, and code are never used to train foundation models.`,
            sections: [
              {
                h: "1. Zero Foundation Model Training on Customer Data",
                p: `${brand} contractually guarantees that no customer inputs, embeddings, or outputs are ever used to train, fine-tune, or improve shared or third-party AI models.`
              }
            ]
          }
        ];
      }
    },

    marketing: {
      label: "Marketing / Performance Agency / Creative Studio / AdTech",
      code: "CAT-MARKETING",
      pages: function (brand) {
        return [
          {
            id: "msa-sow",
            kind: "Marketing Standard",
            code: "MKT-MSA-05",
            title: "Master Services Agreement (MSA), SOW Deliverables & Revision SLA",
            badge: "Agency Commercial Standard",
            updated: "November 2026",
            verifyLabel: "Standard SOW Governance Template ID",
            verifySample: "MSA-SOW-48H-SLA-2026",
            summary: `Clear governance for campaign sprints, milestone acceptance criteria, turnaround SLAs, and kill-fee protections.`,
            sections: [
              {
                h: "1. Statement of Work (SOW) Acceptance & Revision Cycles",
                p: `Each deliverable includes two structured revision rounds within a 48-hour turnaround SLA. Any scope additions require a written Change Order prior to billing.`
              }
            ]
          },
          {
            id: "ip-assignment",
            kind: "Marketing Standard",
            code: "MKT-IPA-06",
            title: "100% Client IP Assignment, Source Files & Font/Stock Licensing",
            badge: "Full Work-for-Hire IP Transfer",
            updated: "November 2026",
            verifyLabel: "IP Transfer & Commercial Font Clearance ID",
            verifySample: "IP-WORKFORHIRE-100PCT-CLEAR",
            summary: `Unconditional assignment of all campaign creatives, Figma/HTML source files, and commercial font/photography clearances upon invoice settlement.`,
            sections: [
              {
                h: "1. Full Intellectual Property Transfer Upon Settlement",
                p: `Upon payment of the applicable milestone invoice, ${brand} assigns 100% of worldwide right, title, and interest in all custom creatives, code, and copy directly to the Client.`
              }
            ]
          },
          {
            id: "ad-spend-transparency",
            kind: "Marketing Standard",
            code: "MKT-ADS-07",
            title: "Direct Media Spend Transparency & Zero-Hidden-Rebate Charter",
            badge: "ANA / ISBA Media Transparency Code",
            updated: "November 2026",
            verifyLabel: "ANA Zero-Rebate Audit Code",
            verifySample: "ANA-ISBA-ZEROREBATE-2026",
            summary: `Client-owned ad accounts (Meta, Google, LinkedIn, TikTok), zero agency media-buying markups, and server-side ROAS attribution verification.`,
            sections: [
              {
                h: "1. 100% Direct Ad-Account Ownership & Zero Rebates",
                p: `All media spend is billed directly to the Client's own ad accounts. ${brand} never accepts undisclosed agency kickbacks, volume rebates, or arbitrage markups from media networks.`
              }
            ]
          },
          {
            id: "ftc-disclosure",
            kind: "Marketing Standard",
            code: "MKT-FTC-08",
            title: "FTC / UK ASA Endorsement, UGC & First-Party Consent Compliance",
            badge: "FTC 16 CFR Part 255 / UK CAP Code",
            updated: "November 2026",
            verifyLabel: "FTC / CAP Advertising Compliance ID",
            verifySample: "FTC-16CFR255-CAP-VERIFIED",
            summary: `Mandatory truth-in-advertising substantiation, creator disclosure rules, and server-side Consent Mode v2 compliance.`,
            sections: [
              {
                h: "1. Substantiation of Performance Claims & Creator Disclosures",
                p: `All quantitative ROI claims, before/after visuals, and creator partnerships include clear, conspicuous statutory disclosures in compliance with FTC and EU Unfair Commercial Practices rules.`
              }
            ]
          }
        ];
      }
    },

    healthcare: {
      label: "Healthcare / BioTech / MedTech / Veterinary & Longevity",
      code: "CAT-HEALTHCARE",
      pages: function (brand) {
        return [
          {
            id: "medical-disclaimer",
            kind: "Healthcare Standard",
            code: "HLT-MED-05",
            title: "Clinical Scope Disclaimer & Veterinary / Medical Advisory Charter",
            badge: "FDA / EMA / FEDIAF / DEFRA Standard",
            updated: "November 2026",
            verifyLabel: "Clinical / Veterinary Board Charter ID",
            verifySample: "CLIN-BOARD-DEFRA-FEDIAF-2026",
            summary: `Clear separation between wellness/nutritional optimization and acute medical diagnosis, plus board-certified advisory governance.`,
            sections: [
              {
                h: "1. Informational, Nutritional & Wellness Scope",
                p: `Formulations, calculators, and feeding/dosage guides provided by ${brand} are reviewed by our Clinical & Veterinary Advisory Board for nutritional optimization and do not substitute for acute in-person clinical care.`
              }
            ]
          },
          {
            id: "hipaa-health-data",
            kind: "Healthcare Standard",
            code: "HLT-HIP-06",
            title: "HIPAA Security Rule & GDPR Article 9 Health Data Encryption",
            badge: "HIPAA BAA / GDPR Art. 9(2)(a)",
            updated: "November 2026",
            verifyLabel: "Vault Encryption Key Attestation",
            verifySample: "AES256-GCM-HIPAA-ART9-ISOLATED",
            summary: `Zero-knowledge encryption of biomarker, diagnostic, and health quiz inputs with explicit consent controls.`,
            sections: [
              {
                h: "1. Special Category Health Data Segregation",
                p: `Diagnostic quiz inputs and profile records are stored in a logically isolated vault encrypted with customer-specific keys and never shared with advertisers or insurers.`
              }
            ]
          },
          {
            id: "clinical-methodology",
            kind: "Healthcare Standard",
            code: "HLT-CLN-07",
            title: "IRB Clinical Trial Methodology, FEDIAF/GMP Approval & COA Registry",
            badge: "ISO 17025 Lab COA / FEDIAF & DEFRA Approved",
            updated: "November 2026",
            verifyLabel: "ISO 17025 Batch Certificate of Analysis (COA)",
            verifySample: "COA-ISO17025-2026-BATCH-09A",
            summary: `Published study protocols, nutritional bioavailability metrics, and ISO 17025 third-party Certificates of Analysis.`,
            sections: [
              {
                h: "1. Independent ISO 17025 Certificate of Analysis (COA) per Batch",
                p: `Every production run undergoes independent HPLC potency verification, heavy-metal screening, and microbiological clearance prior to chilled dispatch.`
              }
            ]
          },
          {
            id: "adverse-event-sop",
            kind: "Healthcare Standard",
            code: "HLT-AER-08",
            title: "24/7 Pharmacovigilance, Adverse Event Reporting & Cold-Chain Recall SOP",
            badge: "ISO 13485 / GMP Traceability",
            updated: "November 2026",
            verifyLabel: "Cold-Chain Lot Traceability SOP Code",
            verifySample: "SOP-RECALL-24H-TRACE-2026",
            summary: `Direct clinical escalation hotline, lot-level cold-chain recall readiness, and statutory safety reporting.`,
            sections: [
              {
                h: "1. Direct Lot Traceability & 24-Hour Clinical Triage",
                p: `Any unexpected sensitivity or packaging temperature excursion reported to our clinical desk is triaged within 24 hours with full batch replacement.`
              }
            ]
          }
        ];
      }
    },

    marketplace: {
      label: "Marketplace / Real Estate / PropTech / Multi-Vendor Platform",
      code: "CAT-MARKETPLACE",
      pages: function (brand) {
        return [
          {
            id: "dsa-seller-kyb",
            kind: "Marketplace Standard",
            code: "MKP-DSA-05",
            title: "EU Digital Services Act (DSA) Trader KYB & Traceability Charter",
            badge: "EU DSA Reg. 2022/2065 Art. 30",
            updated: "November 2026",
            verifyLabel: "DSA Article 30 KYB Registry ID",
            verifySample: "DSA-ART30-KYB-VERIFIED-2026",
            summary: `Mandatory Know-Your-Business (KYB) verification of all listed merchants/landlords before any listing goes live.`,
            sections: [
              {
                h: "1. 100% Pre-Listing Merchant & Property KYB Verification",
                p: `Pursuant to Article 30 of the EU Digital Services Act, ${brand} verifies the corporate identity, identity document, and bank account of every supplier prior to publishing listings.`
              }
            ]
          },
          {
            id: "escrow-protection",
            kind: "Marketplace Standard",
            code: "MKP-ESC-06",
            title: "Segregated Escrow Protection, Payout Rules & 14-Day Dispute Mediation",
            badge: "PSD2 / Segregated Client Funds",
            updated: "November 2026",
            verifyLabel: "Segregated Escrow Trust Account Ref",
            verifySample: "PSD2-ESCROW-RINGFENCED-2026",
            summary: `Buyer payments are held in ring-fenced escrow until delivery/check-in confirmation.`,
            sections: [
              {
                h: "1. Ring-Fenced Escrow Hold Until Verified Delivery",
                p: `Funds are never released to the vendor until the buyer confirms receipt or the 48-hour inspection window passes without dispute.`
              }
            ]
          },
          {
            id: "fee-schedule",
            kind: "Marketplace Standard",
            code: "MKP-FEE-07",
            title: "Transparent Platform Commission, Ranking Criteria & P2B Disclosure",
            badge: "EU P2B Regulation 2019/1150",
            updated: "November 2026",
            verifyLabel: "EU P2B Ranking Transparency Filing",
            verifySample: "P2B-2019-1150-TRANSPARENT",
            summary: `Complete disclosure of buyer/seller fees and algorithmic search ranking parameters.`,
            sections: [
              {
                h: "1. Zero Hidden Ranking Manipulation",
                p: `Search ranking parameters (verified rating, response speed, price accuracy) are disclosed transparently under EU P2B rules.`
              }
            ]
          },
          {
            id: "notice-takedown",
            kind: "Marketplace Standard",
            code: "MKP-NTD-08",
            title: "Notice-and-Action Takedown SOP & Counterfeit Zero-Tolerance",
            badge: "DSA Art. 16 Notice & Action",
            updated: "November 2026",
            verifyLabel: "DSA Art. 16 Notice Desk ID",
            verifySample: "DSA-ART16-24H-TAKEDOWN",
            summary: `24-hour review SLA for IP infringement, inaccurate listings, or safety reports.`,
            sections: [
              {
                h: "1. 24-Hour Takedown Triage",
                p: `Reported listings are reviewed within 24 hours with a reasoned statement provided to both parties.`
              }
            ]
          }
        ];
      }
    },
    mobile_app: {
      label: "Consumer Mobile Application (iOS & Android)",
      code: "CAT-APP",
      pages: function (brand) {
        return [
          {
            id: "subscription-terms",
            kind: "Mobile App Standard",
            code: "APP-SUB-05",
            title: "App Store & Google Play Subscription, Free Trial & Cancellation Terms",
            badge: "One-Tap Cancel / Zero Lock-In",
            updated: "November 2026",
            verifyLabel: "App Store Billing Compliance ID",
            verifySample: "APP-TRIAL-TRANSPARENT-2026",
            summary: `Clear terms governing free trials, auto-renewal intervals, and instant cancellation via Apple App Store or Google Play settings.`,
            sections: [
              {
                h: "1. Free Trial & Auto-Renewal Transparency",
                p: `Free trials convert to the selected subscription plan only at the end of the trial window. Cancel at least 24 hours before trial expiration in your device settings to incur zero charges.`
              }
            ]
          },
          {
            id: "device-permissions",
            kind: "Mobile App Standard",
            code: "APP-MIC-06",
            title: "On-Device Microphone, Camera & Local Neural Processing Charter",
            badge: "100% On-Device Inference",
            updated: "November 2026",
            verifyLabel: "Local Privacy Attestation",
            verifySample: "COREML-NNAPI-LOCAL-ONLY",
            summary: `How ${brand} processes audio and camera frames locally on your phone without uploading raw home recordings to external servers.`,
            sections: [
              {
                h: "1. Ephemeral Microphone & Camera Capture",
                p: `Audio spectrograms and visual frames are analyzed locally in device RAM. Raw ambient recordings are never sold or shared with third-party data brokers.`
              }
            ]
          }
        ];
      }
    },
    local_service: {
      label: "Local Studio, Salon, Clinic & Hospitality Service",
      code: "CAT-SVC",
      pages: function (brand) {
        return [
          {
            id: "booking-cancellation",
            kind: "Studio & Service Standard",
            code: "SVC-BKG-05",
            title: "Appointment Booking, 24-Hour Rescheduling & Deposit Policy",
            badge: "Free 24h Reschedule",
            updated: "November 2026",
            verifyLabel: "Client Booking Charter ID",
            verifySample: "SVC-24H-FAIR-BOOKING",
            summary: `Transparent policies for appointment reservations, deposits, late arrivals, and complimentary rescheduling.`,
            sections: [
              {
                h: "1. 24-Hour Notice & Rescheduling",
                p: `Appointments may be rescheduled or cancelled free of charge up to 24 hours before the reserved time slot.`
              }
            ]
          },
          {
            id: "hygiene-safety",
            kind: "Studio & Service Standard",
            code: "SVC-HYG-06",
            title: "Medical-Grade Sterilization, Hygiene & Patch-Test Protocol",
            badge: "Class-B Autoclave Certified",
            updated: "November 2026",
            verifyLabel: "Sanitation Log Protocol",
            verifySample: "AUTOCLAVE-134C-STERILE",
            summary: `Hospital-grade instrument sterilization, single-use disposables, and hypoallergenic product standards at ${brand}.`,
            sections: [
              {
                h: "1. Sealed Pouch Sterilization",
                p: `All reusable metal instruments undergo ultrasonic cleaning followed by Class-B vacuum autoclave sterilization at 134°C in dated individual pouches.`
              }
            ]
          }
        ];
      }
    },
    ai_tool: {
      label: "AI Creative, Audio, Vision & Productivity Tool",
      code: "CAT-AI",
      pages: function (brand) {
        return [
          {
            id: "ai-safety-provenance",
            kind: "AI Tool Standard",
            code: "AI-PRV-05",
            title: "Zero-Training Privacy, Content Provenance & Output Ownership",
            badge: "100% User IP Ownership / Zero Training",
            updated: "November 2026",
            verifyLabel: "Model Provenance Charter ID",
            verifySample: "AI-OPT-OUT-DEFAULT-2026",
            summary: `Full commercial ownership of generated outputs and strict opt-out from foundation model training on user uploads.`,
            sections: [
              {
                h: "1. User Ownership & Zero Model Training",
                p: `You retain 100% ownership of all audio, image, video, and text uploads and outputs created in ${brand}. User inputs are never used to train shared foundation models.`
              }
            ]
          }
        ];
      }
    },
    crypto_web3: {
      label: "Non-Custodial Crypto Wallet, Web3 & DeFi Protocol",
      code: "CAT-WEB3",
      pages: function (brand) {
        return [
          {
            id: "non-custodial-charter",
            kind: "Web3 & Self-Custody Standard",
            code: "WEB3-CUST-05",
            title: "Non-Custodial Key Sovereignty, Security Audits & MiCA Recital 83 Notice",
            badge: "100% Self-Custody / Zero Key Access",
            updated: "November 2026",
            verifyLabel: "Audit & Checksum Registry",
            verifySample: "SELF-CUSTODY-AUDITED-2026",
            summary: `Client-side key generation, independent cryptographic security audits, and non-custodial software disclosure.`,
            sections: [
              {
                h: "1. Client-Side Key Sovereignty",
                p: `Seed phrases and private keys are generated and encrypted exclusively inside your device's local secure enclave. ${brand} never has custody or access to user funds.`
              }
            ]
          }
        ];
      }
    }
  };

  function detectBusinessCategory() {
    const body = document.body;
    if (body && body.dataset && body.dataset.businessCategory) {
      return body.dataset.businessCategory.toLowerCase();
    }
    const sample = ((document.title || "") + " " + (body ? body.innerText.slice(0, 2500) : "")).toLowerCase();
    if (/salon|manicure|nail|barber|spa|massage|stylist|appointment|studio booking/.test(sample)) return "local_service";
    if (/wallet|seed phrase|self-custody|non-custodial|staking|solana|ethereum|bitcoin|web3|defi/.test(sample)) return "crypto_web3";
    if (/app store|google play|ios|android|meow|cat voice|translator app|mobile app/.test(sample)) return "mobile_app";
    if (/generative|voice clone|synthesizer|upscaler|text-to-speech|ai studio|neural filter/.test(sample)) return "ai_tool";
    if (/clinical|patient|medical|biotech|nutrition|therapy|supplement|pharma/.test(sample)) return "healthcare";
    if (/api|sdk|cloud|vpc|cluster|kubernetes|inference|saas|developer|latency/.test(sample)) return "saas";
    if (/escrow|marketplace|multi-vendor|listing|property|real estate|broker/.test(sample)) return "marketplace";
    if (/agency|roas|campaign|retainer|attribution|creative sprint/.test(sample)) return "marketing";
    if (/treasury|custody|mpc|hsm|iban|sepa|vault|ledger|quorum/.test(sample)) return "fintech";
    return "ecommerce";
  }

  function getActiveConfig() {
    const body = document.body;
    const catKey = detectBusinessCategory();
    const brand = body.dataset.brandName || document.title.split(/[—|•·]/)[0].trim() || "Orqanix";
    const jurisdiction = body.dataset.brandJurisdiction || "Zurich, Switzerland & Riga, European Union";
    const regNo = body.dataset.brandReg || "CHE-492.810.334 / EU-OSS-LV40203";
    const catObj = CATEGORY_CATALOG[catKey] || CATEGORY_CATALOG.ecommerce;
    const dna = STAGE0_INSPIRE_DNA[catKey] || STAGE0_INSPIRE_DNA.ecommerce;
    const universal = UNIVERSAL_PAGES(brand, jurisdiction, regNo);
    const specific = catObj.pages(brand);
    return {
      catKey,
      catLabel: catObj.label,
      catCode: catObj.code,
      dna,
      brand,
      jurisdiction,
      regNo,
      allPages: [...universal, ...specific]
    };
  }

  function injectStyles() {
    if (document.getElementById("orq-category-pages-css")) return;
    const style = document.createElement("style");
    style.id = "orq-category-pages-css";
    style.textContent = `
      .orq-legal-ribbon {
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid rgba(150, 150, 150, 0.16);
        background: transparent;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        font-family: inherit;
        font-size: 12px;
        opacity: 0.75;
      }
      .orq-legal-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        align-items: center;
      }
      .orq-legal-pill {
        background: transparent;
        border: none;
        padding: 0;
        color: inherit;
        font-family: inherit;
        font-size: 12px;
        cursor: pointer;
        opacity: 0.78;
        transition: opacity 0.18s ease;
        text-decoration: none;
      }
      .orq-legal-pill:hover {
        opacity: 1;
        text-decoration: underline;
      }

      /* Full-Page Blank/Editorial Legal & Policy View (Header at top, Text in middle, Footer at bottom — NO Modal Popup) */
      body.orq-legal-open .page-view,
      body.orq-legal-open main:not(#orq-legal-page-view) {
        display: none !important;
      }
      .orq-legal-page-view {
        display: none;
        width: 100%;
        min-height: 72vh;
        background: inherit;
        color: inherit;
        font-family: inherit;
        padding: 64px 24px 96px;
      }
      body.orq-legal-open .orq-legal-page-view {
        display: block;
      }
      .orq-legal-page-inner {
        max-width: 820px;
        margin: 0 auto;
      }
      .orq-legal-topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;
        padding-bottom: 24px;
        margin-bottom: 44px;
        border-bottom: 1px solid rgba(150, 150, 150, 0.22);
      }
      .orq-legal-back-btn {
        background: transparent;
        border: 1px solid currentColor;
        color: inherit;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 10px 20px;
        border-radius: 0px;
        cursor: pointer;
        transition: opacity 0.18s ease;
      }
      .orq-legal-back-btn:hover {
        opacity: 0.7;
      }
      .orq-legal-sibling-nav {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        align-items: center;
      }
      .orq-legal-sibling-link {
        background: transparent;
        border: none;
        border-bottom: 1px solid transparent;
        padding: 4px 0;
        color: inherit;
        font-family: inherit;
        font-size: 12px;
        letter-spacing: 0.04em;
        opacity: 0.6;
        cursor: pointer;
        transition: opacity 0.18s ease, border-color 0.18s ease;
      }
      .orq-legal-sibling-link:hover,
      .orq-legal-sibling-link.active {
        opacity: 1;
        border-bottom-color: currentColor;
      }
      .orq-legal-eyebrow {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        opacity: 0.62;
        margin-bottom: 14px;
        display: block;
      }
      .orq-legal-title {
        font-family: var(--serif, var(--font-display, Georgia, serif));
        font-size: clamp(32px, 4vw, 48px);
        font-weight: 400;
        line-height: 1.12;
        margin: 0 0 18px 0;
      }
      .orq-legal-lead {
        font-size: 16px;
        line-height: 1.68;
        opacity: 0.8;
        margin: 0 0 40px 0;
        padding-bottom: 32px;
        border-bottom: 1px solid rgba(150, 150, 150, 0.22);
      }
      .orq-doc-section {
        margin-bottom: 32px;
        padding-bottom: 28px;
        border-bottom: 1px solid rgba(150, 150, 150, 0.15);
      }
      .orq-doc-section h3 {
        font-family: var(--serif, var(--font-display, inherit));
        font-size: 22px;
        font-weight: 500;
        margin: 0 0 10px 0;
      }
      .orq-doc-section p {
        font-size: 15px;
        line-height: 1.72;
        opacity: 0.84;
        margin: 0;
      }
      .orq-doc-table {
        width: 100%;
        border-collapse: collapse;
        margin: 28px 0 36px;
        font-size: 13.5px;
      }
      .orq-doc-table th, .orq-doc-table td {
        padding: 12px 14px;
        border: 1px solid rgba(150, 150, 150, 0.24);
        text-align: left;
      }
      .orq-doc-table th {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        opacity: 0.75;
      }
      .orq-legal-meta-foot {
        margin-top: 40px;
        padding-top: 24px;
        border-top: 1px solid rgba(150, 150, 150, 0.22);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;
        font-size: 12.5px;
        opacity: 0.7;
      }
      /* Stage 0 Interactive Storefront Components */
      .orq-s0-pin {
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 0px;
        background: rgba(10, 12, 18, 0.92);
        border: 1.5px solid #2DD4BF;
        color: #FFFFFF;
        font-size: 13px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 25;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s;
      }
      .orq-s0-pin:hover, .orq-s0-pin.active {
        transform: scale(1.12);
        background: #13BBAF;
        color: #061014;
      }
      .orq-s0-popover {
        position: absolute;
        width: 280px;
        background: rgba(11, 13, 19, 0.96);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(45, 212, 191, 0.55);
        border-radius: 0px;
        padding: 14px;
        color: #F3F4F6;
        z-index: 32;
        display: none;
        text-align: left;
      }
      .orq-s0-popover.open {
        display: block;
      }
    `;
    document.head.appendChild(style);
  }

  let activeConfig = null;
  let currentOpenPage = null;

  function downloadMarkdownDossier(page) {
    if (!activeConfig || !page) return;
    const lines = [
      `# ${page.code} — ${page.title}`,
      `- **Entity:** ${activeConfig.brand} (${activeConfig.regNo})`,
      `- **Jurisdiction:** ${activeConfig.jurisdiction}`,
      `- **Standard / Regulation:** ${page.badge}`,
      `- **Last Audited:** ${page.updated}`,
      ``,
      `## Summary`,
      page.summary,
      ``
    ];
    page.sections.forEach(s => {
      lines.push(`### ${s.h}`);
      lines.push(s.p);
      lines.push(``);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${page.id}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function closeCategoryDoc(clearHash) {
    document.body.classList.remove("orq-legal-open");
    currentOpenPage = null;
    if (clearHash !== false && window.location.hash && window.location.hash.startsWith("#page-")) {
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
  }

  function openCategoryDoc(pageId, updateHash) {
    if (!activeConfig) activeConfig = getActiveConfig();
    const viewEl = document.getElementById("orq-legal-page-view");
    if (!viewEl) return;
    const norm = String(pageId || "").toLowerCase().trim();
    const target =
      activeConfig.allPages.find(p => p.id === norm) ||
      activeConfig.allPages.find(p => p.id.startsWith(norm) || norm.startsWith(p.id)) ||
      (norm === "safety" ? activeConfig.allPages.find(p => p.id.includes("sustainability") || p.id.includes("safety") || p.id.includes("authenticity")) : null) ||
      activeConfig.allPages[0];
    currentOpenPage = target;

    if (updateHash !== false && history.replaceState) {
      history.replaceState(null, "", `#page-${target.id}`);
    }

    let tableHtml = "";
    if (target.table) {
      tableHtml = `
        <table class="orq-doc-table">
          <thead>
            <tr>${target.table.headers.map(h => `<th>${h}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${target.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      `;
    }

    let cookiePrefsHtml = "";
    if (target.isCookieMatrix) {
      cookiePrefsHtml = `
        <div class="orq-doc-section">
          <h3>Cookie & Telemetry Preferences</h3>
          <p style="margin-bottom:16px;">Select which non-essential preferences remain active during your session.</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; font-size:14px; margin-bottom:20px;">
            <label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" checked disabled> Essential Session & Security (Required)</label>
            <label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="orqPrefToggle" checked> Currency & Region Preferences</label>
            <label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="orqPerfToggle"> Anonymous Performance Telemetry</label>
          </div>
          <button type="button" class="orq-legal-back-btn" onclick="this.textContent='Saved'">Save</button>
        </div>
      `;
    }

    const universalLinks = activeConfig.allPages.slice(0, 6);

    viewEl.innerHTML = `
      <div class="orq-legal-page-inner">
        <div class="orq-legal-topbar">
          <button type="button" class="orq-legal-back-btn" id="orqLegalBackBtn">← Back</button>
          <nav class="orq-legal-sibling-nav" aria-label="Legal & Policy Pages">
            ${universalLinks.map(p => `
              <button type="button" class="orq-legal-sibling-link ${p.id === target.id ? 'active' : ''}" data-open-doc="${p.id}">
                ${p.id === 'impressum' ? 'Impressum' : p.id === 'privacy' ? 'Privacy' : p.id === 'terms' ? 'Terms' : p.id === 'cookies' ? 'Cookies' : p.title.split(/[&—·]/)[0].trim()}
              </button>
            `).join("")}
          </nav>
        </div>

        <span class="orq-legal-eyebrow">${activeConfig.brand} · ${target.badge} · Updated ${target.updated}</span>
        <h1 class="orq-legal-title">${target.title}</h1>
        <p class="orq-legal-lead">${target.summary}</p>

        ${target.sections.map(s => `
          <div class="orq-doc-section">
            <h3>${s.h}</h3>
            <p>${s.p}</p>
          </div>
        `).join("")}

        ${tableHtml}
        ${cookiePrefsHtml}

        <div class="orq-legal-meta-foot">
          <span>${activeConfig.brand} · ${activeConfig.jurisdiction} · Reg. ${activeConfig.regNo}</span>
          <div style="display:flex; gap:12px;">
            <button type="button" class="orq-legal-back-btn" onclick="window.print()">Print</button>
          </div>
        </div>
      </div>
    `;

    const backBtn = document.getElementById("orqLegalBackBtn");
    if (backBtn) {
      backBtn.onclick = function () {
        closeCategoryDoc(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }

    document.body.classList.add("orq-legal-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function checkUrlHash() {
    const h = window.location.hash || "";
    if (h.startsWith("#page-")) {
      const id = h.replace("#page-", "").trim();
      if (id) openCategoryDoc(id, false);
    } else if (document.body.classList.contains("orq-legal-open")) {
      closeCategoryDoc(false);
    }
  }

  const STAGE0_STOREFRONT_MODULES = {
    ecommerce: {
      hotspots: [
        { top: "28%", left: "34%", tag: "PINTEREST MATERIAL CUE", title: "Arita Obsidian Porcelain & 24k Gold Rim", spec: "Kiln-fired 1,300°C Saga Prefecture refillable vessel • 8°C thermal lock", item: "La Crème Impériale No. 01 (50ml)", price: 680, docId: "sustainability-packaging" },
        { top: "54%", left: "62%", tag: "DRIBBBLE TELEMETRY", title: "30-Year Geumsan Black Ginseng Compound K", spec: "1,000-day Onggi earthen bio-fermentation • 18.5% active ginsenosides", item: "La Crème Impériale No. 01 (50ml)", price: 680, docId: "authenticity-batch" },
        { top: "72%", left: "26%", tag: "GODLY MICRO-INTERACTION", title: "Jeju White Camellia & Koishimaru Silk Exosomes", spec: "1.2B plant exosomes per jar • +38.4% dermal matrix density at Day 28", item: "Kyoto Celadon Barrier Crème (50ml)", price: 520, docId: "shipping-duties" }
      ],
      baTitle: "20MHz High-Frequency Dermal Ultrasound Comparison (Day 0 vs. Day 28)",
      baBefore: {
        badge: "DAY 0 BASELINE • UNTREATED STRATUM CORNEUM",
        heading: "Fragmented Collagen Matrix & Barrier Transepidermal Water Loss",
        metrics: ["Dermal Density: 41.2% baseline", "TEWL Rate: 18.4 g/m²/h (compromised)", "Periorbital Rhytid Depth: 310 µm"],
        desc: "Conventional high-molecular-weight emulsions (>85,000 Da) remain on the superficial epidermis without penetrating the dermal-epidermal junction."
      },
      baAfter: {
        badge: "DAY 28 • 1,000-DAY BIO-FERMENTED EXOSOME INFUSION",
        heading: "Rebuilt Type I/III Collagen Lattice & Intact Ceramide Seal",
        metrics: ["Dermal Density: 79.6% (+38.4% verified)", "TEWL Rate: 6.1 g/m²/h (-66.8% lock)", "Periorbital Rhytid Depth: 173 µm (-44.2%)"],
        desc: "Low-dalton (<420 Da) Geumsan Compound K and 1.2B Jeju Camellia exosomes cross the stratum corneum within 14 minutes (Batch SZH-2026-084-GINZA)."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST MATERIAL BOARD", title: "Kiln-Fired Arita Obsidian & 24k Gold Leaf Spatula", metric: "Batch #084/400 • 1,300°C", desc: "Tactile ceramic glaze and brushed champagne gold hardware extracted from Stage 0 luxury editorial boards.", docId: "sustainability-packaging", item: "La Crème Impériale No. 01 (50ml)", price: 680 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "Cold-Chain 8°C DHL Express Air-Waybill & DDP Ledger", metric: "EU CPNP #4918204 • 48h", desc: "Asymmetric telemetry card pairing clinical batch GC-MS purity with zero-duty doorstep clearance.", docId: "shipping-duties", item: "Jeju Amber Nectar Crème (50ml)", price: 590 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "14-Day Sealed Sampling Vial Guarantee", metric: "2ml Trial Vial Included", desc: "Every full-size Arita vessel ships with a matching 2ml elixir vial so you can test skin affinity before unsealing.", docId: "returns-refunds", item: "Kyoto Celadon Barrier Crème (50ml)", price: 520 }
      ],
      dockSkus: [
        { label: "La Crème Impériale No. 01 (50ml) — €680", name: "La Crème Impériale No. 01 (50ml)", price: 680 },
        { label: "Jeju Amber Nectar Crème (50ml) — €590", name: "Jeju Amber Nectar Crème (50ml)", price: 590 },
        { label: "Kyoto Celadon Barrier Crème (50ml) — €520", name: "Kyoto Celadon Barrier Crème (50ml)", price: 520 }
      ],
      dockCta: "Acquire Vessel",
      verifyDoc: "authenticity-batch"
    },
    fintech: {
      hotspots: [
        { top: "30%", left: "36%", tag: "PINTEREST MATERIAL CUE", title: "Grade-5 Anodized Titanium Coordinator Enclave", spec: "FIPS 140-3 Level 3 physical tamper mesh • Zero cloud private key exposure", item: "Aegis Titanium Quorum Kit (5 Cards)", price: 890, docId: "security-audits" },
        { top: "55%", left: "64%", tag: "DRIBBBLE TELEMETRY", title: "CGGMP21 & FROST Threshold Signature Shard", spec: "Deterministic 3-of-5 quorum signing in 184ms • EAL6+ NFC smartcard", item: "Aegis Enterprise HSM SLA", price: 490, docId: "custody-risk" },
        { top: "74%", left: "28%", tag: "GODLY MICRO-INTERACTION", title: "Self-Hosted Apache-2.0 Docker & Rego Policy Engine", spec: "Zero basis-point volume tax • Reproducible SHA-256 build manifest", item: "Aegis Core Community (Apache-2.0)", price: 0, docId: "sla-uptime" }
      ],
      baTitle: "Institutional Treasury Architecture Comparison (Legacy Custodial vs. AegisVault MPC-TSS)",
      baBefore: {
        badge: "LEGACY ARCHITECTURE • CUSTODIAL API OR SINGLE SEED",
        heading: "Counterparty Solvency Risk & Basis-Point Volume Extraction",
        metrics: ["Key Compromise Surface: Single seed / vendor API", "Volume Tax: 5–15 bps per treasury transfer", "Vendor Outage Recovery: Locked until SaaS restores"],
        desc: "Traditional omnibus custodians co-mingle governance approvals or charge punitive basis-point fees on your own treasury volume."
      },
      baAfter: {
        badge: "STAGE 0 VERIFIED • AEGISVAULT 3-OF-5 HARDWARE MPC-TSS",
        heading: "Zero-Knowledge Self-Hosted Enclave & Air-Gapped Recovery",
        metrics: ["Key Compromise Surface: 0 (Shards never reconstructed)", "Volume Tax: €0 flat (Apache-2.0 self-hosted)", "Offline Recovery: 100% deterministic air-gapped CLI tool"],
        desc: "Audited by Trail of Bits & Halborn (Q3 2026) with 0 Critical/High findings and 99.995% multi-region enclave uptime SLA."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST INDUSTRIAL CRAFT", title: "CNC-Milled Anodized Titanium & EAL6+ NFC Shards", metric: "FIPS 140-3 Level 3", desc: "Machined hardware quorum cards with Faraday sleeve protection and tactile emerald LED enclave status.", docId: "security-audits", item: "Aegis Titanium Quorum Kit (5 Cards)", price: 890 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "OPA Rego Programmable Spending Policy Gate", metric: "<190ms Quorum Sign", desc: "Enforce time-windows, whitelisted destination contracts, and CFO hardware co-signing in real time.", docId: "aml-kyb", item: "Aegis Enterprise HSM SLA", price: 490 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "Deterministic Apache-2.0 Docker Image Verification", metric: "SHA-256 Reproducible", desc: "Inspect and verify the exact container digest before deploying to AWS Nitro, Azure Confidential VM, or bare metal.", docId: "custody-risk", item: "Aegis Core Community (Apache-2.0)", price: 0 }
      ],
      dockSkus: [
        { label: "Aegis Titanium Quorum Kit — €890", name: "Aegis Titanium Quorum Kit (5 Cards)", price: 890 },
        { label: "Aegis Enterprise HSM SLA — €490/mo", name: "Aegis Enterprise HSM SLA", price: 490 },
        { label: "Aegis Core Docker (Apache-2.0) — €0", name: "Aegis Core Community (Apache-2.0)", price: 0 }
      ],
      dockCta: "Add to Stack",
      verifyDoc: "security-audits"
    },
    healthcare: {
      hotspots: [
        { top: "32%", left: "38%", tag: "PINTEREST MATERIAL CUE", title: "92% Human-Grade Yorkshire Chicken & Scottish Salmon", spec: "Gently steam-cooked at 72°C in Malton, North Yorkshire • DEFRA 08/441", item: "14-Day UK Starter Box (28 Pouches)", price: 19.40, docId: "clinical-methodology" },
        { top: "58%", left: "66%", tag: "DRIBBBLE TELEMETRY", title: "2,450 mg/kg Bio-Active Natural Taurine & Omega-3", spec: "FEDIAF complete feline profile • 78.4% natural broth hydration", item: "Yorkshire Chicken & Heart (14x 85g)", price: 18.90, docId: "practitioner-credentials" },
        { top: "74%", left: "28%", tag: "GODLY MICRO-INTERACTION", title: "48h Chilled British Sheep's Wool Insulated Dispatch", spec: "Recyclable mono-material pouches • Held below 4°C to your UK doorstep", item: "Scottish Salmon & Krill (14x 85g)", price: 21.50, docId: "contraindications-safety" }
      ],
      baTitle: "Feline Clinical Nutrition Comparison (200°C Extruded Kibble vs. 72°C Steamed British Meat)",
      baBefore: {
        badge: "CONVENTIONAL COMMERCIAL PET FOOD • 200°C EXTRUSION",
        heading: "Dehydrated Meat Meal, Cereal Fillers & Chronic Low Hydration",
        metrics: ["Natural Moisture: 8–10% (chronic renal strain)", "Carb & Grain Load: 34–48% maize/pea starch", "Protein Denaturation: High-heat Maillard loss at 200°C"],
        desc: "Obligate carnivores lack salivary amylase and have a low thirst drive; dry starch kibble leaves cats chronically dehydrated."
      },
      baAfter: {
        badge: "STAGE 0 VERIFIED • ALBION & PAW 72°C GENTLE STEAMING",
        heading: "92% Fresh British Muscle Meat, Offal & Natural Bone Broth",
        metrics: ["Natural Moisture: 78.4% (supports feline urinary tract)", "Carb & Grain Load: 0.0% grains, fillers, or carrageenan", "Bio-Active Taurine: 2,450 mg/kg intact retention"],
        desc: "Formulated by RCVS-registered veterinary nutritionists and batch-tested at Eurofins UK under DEFRA Approval 08/441/8920/ABP."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST PACKAGING CRAFT", title: "British Sheep's Wool Chilled Box & Ceramic Scoop", metric: "≤4°C 48h Thermal Lock", desc: "Compostable Yorkshire fleece insulation replaces expanded polystyrene while keeping pouches chilled.", docId: "clinical-methodology", item: "14-Day UK Starter Box (28 Pouches)", price: 19.40 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "FEDIAF & RCVS Micronutrient Lab Certificate", metric: "2,450 mg/kg Taurine", desc: "Complete amino acid, Ca:P ratio (1.18:1), and heavy-metal screening published per North Yorkshire kitchen batch.", docId: "practitioner-credentials", item: "Yorkshire Chicken & Heart (14x 85g)", price: 18.90 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "14-Day Clean Bowl Money-Back Guarantee", metric: "40% Off Trial Box", desc: "Includes our 7-day feline transition chart; full refund if your fussy cat does not lick the bowl clean.", docId: "hipaa-health-data", item: "Scottish Salmon & Krill (14x 85g)", price: 21.50 }
      ],
      dockSkus: [
        { label: "14-Day UK Starter Box (40% Off) — £19.40", name: "14-Day UK Starter Box (28 Pouches)", price: 19.40 },
        { label: "Yorkshire Chicken & Heart (14x 85g) — £18.90", name: "Yorkshire Chicken & Heart (14x 85g)", price: 18.90 },
        { label: "Scottish Salmon & Krill (14x 85g) — £21.50", name: "Scottish Salmon & Krill (14x 85g)", price: 21.50 }
      ],
      dockCta: "Add to UK Basket",
      verifyDoc: "clinical-methodology"
    },
    saas: {
      hotspots: [
        { top: "26%", left: "32%", tag: "PINTEREST MATERIAL CUE", title: "Zero-Retention Ephemeral GPU Inference Pod", spec: "SOC 2 Type II & ISO 27001:2022 audited • Zero customer prompt training", item: "Enterprise Dedicated VPC Node", price: 1490, docId: "dpa-gdpr" },
        { top: "52%", left: "64%", tag: "DRIBBBLE TELEMETRY", title: "p95 Token Latency <140ms Multi-Region Router", spec: "99.99% contractual uptime SLA • Automatic failover across Frankfurt & Zurich", item: "Pro AI Engineering Cluster (25 Seats)", price: 490, docId: "sla-status" },
        { top: "74%", left: "30%", tag: "GODLY MICRO-INTERACTION", title: "EU AI Act Art. 50 Provenance & CycloneDX SBOM", spec: "Cryptographic model card attestation • 6-vetted sub-processor registry", item: "Self-Hosted Air-Gapped Runner", price: 890, docId: "ai-ethics-security" }
      ],
      baTitle: "Enterprise AI Cloud Comparison (Opaque Wrapper SaaS vs. SOC 2 Zero-Retention VPC)",
      baBefore: {
        badge: "LEGACY AI WRAPPER • SHARED MULTI-TENANT LOGGING",
        heading: "Silent Prompt Harvesting, Unbounded Latency & Missing DPA",
        metrics: ["Data Retention: 30-day third-party training logs", "p95 Tail Latency: 1,450ms–3,200ms unthrottled", "Sub-Processor Disclosure: Unlisted shadow endpoints"],
        desc: "Generic AI SaaS wrappers route enterprise payloads through shared consumer endpoints without SCCs or deterministic rate-limit isolation."
      },
      baAfter: {
        badge: "STAGE 0 VERIFIED • ZERO-RETENTION DEDICATED VPC CLUSTER",
        heading: "SOC 2 Type II Enclave, Art. 28 GDPR DPA & 99.99% SLA Credits",
        metrics: ["Data Retention: 0ms RAM-only ephemeral inference", "p95 Tail Latency: 138ms deterministic Frankfurt/Zurich", "Sub-Processor Transparency: 30-day advance webhook notice"],
        desc: "Audited under AICPA SOC 2 Type II and ISO/IEC 27001:2022 with automated service-credit rebates up to 30%."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST TERMINAL CRAFT", title: "Obsidian Glass Command Palette & Token Telemetry", metric: "138ms p95 Latency", desc: "High-craft dark developer console with tabular latency histograms and live sub-processor region locks.", docId: "subprocessors", item: "Pro AI Engineering Cluster (25 Seats)", price: 490 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "EU-US DPF & Art. 28 GDPR Data Processing Addendum", metric: "SOC 2 Type II Verified", desc: "Pre-countersigned Module 2/3 SCCs with downloadable CycloneDX SBOM and penetration test executive summary.", docId: "dpa-gdpr", item: "Enterprise Dedicated VPC Node", price: 1490 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "Interactive Seat & Token Volume ROI Calculator", metric: "99.99% Uptime SLA", desc: "Real-time seat/token cost modeling paired with contractual service-credit rebate tiers (10% / 25% / 30%).", docId: "sla-status", item: "Self-Hosted Air-Gapped Runner", price: 890 }
      ],
      dockSkus: [
        { label: "Pro AI Cluster (25 Seats) — €490/mo", name: "Pro AI Engineering Cluster (25 Seats)", price: 490 },
        { label: "Enterprise Dedicated VPC — €1,490/mo", name: "Enterprise Dedicated VPC Node", price: 1490 },
        { label: "Self-Hosted Air-Gapped Runner — €890/mo", name: "Self-Hosted Air-Gapped Runner", price: 890 }
      ],
      dockCta: "Provision Cluster",
      verifyDoc: "dpa-gdpr"
    },
    marketing: {
      hotspots: [
        { top: "28%", left: "34%", tag: "PINTEREST MATERIAL CUE", title: "Swiss Editorial Campaign Art Direction Deck", spec: "Full 100% client IP & Figma/RAW source file assignment upon milestone settlement", item: "Full-Funnel Growth Retainer", price: 4800, docId: "ip-client-terms" },
        { top: "54%", left: "62%", tag: "DRIBBBLE TELEMETRY", title: "Server-Side GTM + Meta CAPI + Stripe Net-ROAS Pipeline", spec: "Deduplicated MER & cohort LTV:CAC attribution • Zero view-through inflation", item: "Server-Side Attribution Audit & Setup", price: 1950, docId: "roi-attribution" },
        { top: "72%", left: "28%", tag: "GODLY MICRO-INTERACTION", title: "FTC 16 CFR Part 255 & ASA CAP Verified Case Ledgers", spec: "Audited net-revenue baselines • Zero unverified vanity ROAS multipliers", item: "Creative Sprint (12 Ad Variants)", price: 2900, docId: "ftc-disclosures" }
      ],
      baTitle: "Growth Attribution Comparison (In-Platform Vanity ROAS vs. Server-Side Net MER)",
      baBefore: {
        badge: "LEGACY AGENCY REPORTING • 7-DAY VIEW-THROUGH INFLATION",
        heading: "Double-Counted Pixel Conversions & Locked Creative Source Files",
        metrics: ["Reported vs. Banked ROAS Gap: 42% phantom overlap", "Refund & COGS Deduction: Excluded from agency deck", "Work-for-Hire IP Ownership: Agency retains raw project files"],
        desc: "Traditional retainers report inflated ad-manager screenshots where Meta, Google, and TikTok all claim credit for the same organic buyer."
      },
      baAfter: {
        badge: "STAGE 0 VERIFIED • DEDUPLICATED SERVER-SIDE MER & FULL IP TRANSFER",
        heading: "Warehouse-Verified Net Contribution Margin & 100% Client IP",
        metrics: ["Attribution Accuracy: 99.2% Stripe/Shopify webhook match", "Refund & COGS Deduction: Net-of-VAT & 60-day chargeback adjusted", "Work-for-Hire IP Ownership: 100% Figma, C4D & code assigned to client"],
        desc: "Every case study is audited under FTC 16 CFR Part 255 and EU Directive 2005/29/EC with direct media-buy pass-through."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST EDITORIAL CRAFT", title: "High-Contrast Swiss Grid & Studio Campaign Stills", metric: "100% Raw IP Transfer", desc: "Editorial art direction combining tactile studio product photography with disciplined typographic hierarchy.", docId: "ip-client-terms", item: "Creative Sprint (12 Ad Variants)", price: 2900 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "Cohort LTV:CAC & Incremental Lift Holdout Matrix", metric: "3.8x Verified Net MER", desc: "Asymmetric attribution cards comparing 90-day cohort payback against baseline organic run-rate.", docId: "roi-attribution", item: "Server-Side Attribution Audit & Setup", price: 1950 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "Zero-Markup Direct Media Pass-Through Ledger", metric: "0% Hidden Ad-Spend Tax", desc: "All Meta, Google, and programmatic invoices bill directly to the client's payment instrument.", docId: "brand-safety-ai", item: "Full-Funnel Growth Retainer", price: 4800 }
      ],
      dockSkus: [
        { label: "Full-Funnel Growth Retainer — €4,800/mo", name: "Full-Funnel Growth Retainer", price: 4800 },
        { label: "Creative Sprint (12 Ad Variants) — €2,900", name: "Creative Sprint (12 Ad Variants)", price: 2900 },
        { label: "Server-Side Attribution Setup — €1,950", name: "Server-Side Attribution Audit & Setup", price: 1950 }
      ],
      dockCta: "Book Sprint",
      verifyDoc: "roi-attribution"
    },
    marketplace: {
      hotspots: [
        { top: "28%", left: "35%", tag: "PINTEREST MATERIAL CUE", title: "Segregated Tier-1 Ring-Fenced Escrow Account", spec: "PSD2 / Stripe Connect licensed EMI safeguarding • Zero operational commingling", item: "Escrow Milestone Protection Tier", price: 290, docId: "escrow-payout-terms" },
        { top: "55%", left: "63%", tag: "DRIBBBLE TELEMETRY", title: "3-Factor Deterministic Ranking & Zero Pay-to-Rank", spec: "EU P2B Regulation 2019/1150 Art. 5 algorithmic weight transparency", item: "Verified Supplier KYB Onboarding", price: 150, docId: "ranking-transparency" },
        { top: "73%", left: "28%", tag: "GODLY MICRO-INTERACTION", title: "48h Evidence-Backed Dispute & DAC7 Tax Ledger", spec: "EU Digital Services Act Art. 16 notice-and-action + automated annual DAC7 XML", item: "Institutional Liquidity Seat", price: 450, docId: "dispute-mediation" }
      ],
      baTitle: "Multi-Vendor Exchange Comparison (Unverified Classifieds vs. PSD2 Escrow & KYB Marketplace)",
      baBefore: {
        badge: "LEGACY DIRECTORY • UNVERIFIED SELLERS & OPAQUE RANKING",
        heading: "Direct Wire Counterparty Fraud & Hidden Pay-to-Rank Boosts",
        metrics: ["Fund Protection: Unprotected off-platform wire transfers", "Seller Vetting: Unchecked shell accounts & fake reviews", "Dispute Resolution: 30+ day dead-end support tickets"],
        desc: "Unregulated listing sites expose buyers to non-delivery fraud while burying organic suppliers behind undisclosed paid ranking boosts."
      },
      baAfter: {
        badge: "STAGE 0 VERIFIED • PSD2 RING-FENCED ESCROW & DSA/P2B COMPLIANCE",
        heading: "Biometric KYB Vetting, Milestone Escrow & 48h SLA Arbitration",
        metrics: ["Fund Protection: 100% segregated EMI escrow until acceptance", "Seller Vetting: UBO registry + liveness KYB before first listing", "Dispute Resolution: 48h cryptographic evidence arbitration"],
        desc: "Compliant with EU DSA (2022/2065), P2B Regulation (2019/1150), and DAC7 Directive (2021/514) with transparent fee splits."
      },
      masonry: [
        { filter: "pinterest", height: "250px", badge: "PINTEREST ARCHITECTURAL TRUST", title: "Daylight Architectural Gallery & Verified KYB Seal", metric: "100% UBO Vetted", desc: "Editorial listing cards displaying verified registry numbers, escrow status, and notarized inspection badges.", docId: "seller-kyb-dsa", item: "Verified Supplier KYB Onboarding", price: 150 },
        { filter: "dribbble", height: "300px", badge: "DRIBBBLE BENTO TELEMETRY", title: "Real-Time Commission, Escrow & T+1 SEPA Payout Split", metric: "T+1 Instant Settlement", desc: "Interactive fee breakdown showing exact platform take-rate, escrow insurance, and net seller payout.", docId: "escrow-payout-terms", item: "Escrow Milestone Protection Tier", price: 290 },
        { filter: "godly", height: "270px", badge: "AWWWARDS & GODLY MOTION", title: "EU P2B Algorithmic Ranking Weight Inspector", metric: "0% Hidden Boosts", desc: "Transparent disclosure of the 3 ranking parameters: Relevance (45%), Completion SLA (35%), and Price Competitiveness (20%).", docId: "ranking-transparency", item: "Institutional Liquidity Seat", price: 450 }
      ],
      dockSkus: [
        { label: "Escrow Milestone Protection — €290", name: "Escrow Milestone Protection Tier", price: 290 },
        { label: "Verified Supplier KYB Onboarding — €150", name: "Verified Supplier KYB Onboarding", price: 150 },
        { label: "Institutional Liquidity Seat — €450/mo", name: "Institutional Liquidity Seat", price: 450 }
      ],
      dockCta: "Open Escrow",
      verifyDoc: "escrow-payout-terms"
    }
  };

  let stage0AcquireCount = 0;

  function triggerStage0Acquire(itemName, priceNum, btnEl) {
    stage0AcquireCount += 1;
    const badgeEl = document.getElementById("orqS0DockCount");
    if (badgeEl) badgeEl.textContent = String(stage0AcquireCount);

    if (typeof window.addToBag === "function") {
      window.addToBag(itemName, Number(priceNum));
    } else if (typeof window.addToStack === "function") {
      window.addToStack(itemName, Number(priceNum));
    } else if (typeof window.addBag === "function") {
      window.addBag(itemName, Number(priceNum));
    }

    if (btnEl) {
      const orig = btnEl.textContent;
      btnEl.textContent = "✓ Added (" + itemName.slice(0, 22) + ")";
      setTimeout(function () {
        btnEl.textContent = orig;
      }, 1600);
    }
  }

  function setStage0Slider(val) {
    const num = Math.max(0, Math.min(100, Number(val)));
    const slider = document.getElementById("orqS0RangeInput");
    if (slider && Number(slider.value) !== num) slider.value = String(num);
    const labelEl = document.getElementById("orqS0SplitLabel");
    if (labelEl) labelEl.textContent = "Stage 0 Comparison Split: " + (100 - num) + "% Baseline / " + num + "% Stage 0 Verified";
    const beforePane = document.getElementById("orqS0BeforePane");
    const afterPane = document.getElementById("orqS0AfterPane");
    if (beforePane && afterPane) {
      beforePane.style.opacity = String((0.45 + ((100 - num) / 100) * 0.55).toFixed(2));
      afterPane.style.opacity = String((0.45 + (num / 100) * 0.55).toFixed(2));
      afterPane.style.boxShadow = num >= 50 ? "inset 0 0 0 2px #13BBAF" : "none";
      beforePane.style.boxShadow = num < 50 ? "inset 0 0 0 2px #F59E0B" : "none";
    }
  }

  function filterStage0Masonry(filterKey, btnEl) {
    const cards = document.querySelectorAll(".orq-s0-masonry-card");
    cards.forEach(function (c) {
      const f = c.getAttribute("data-s0-filter");
      c.style.display = (filterKey === "all" || f === filterKey) ? "block" : "none";
    });
    if (btnEl && btnEl.parentElement) {
      btnEl.parentElement.querySelectorAll("button").forEach(function (b) {
        b.style.background = "rgba(255,255,255,0.06)";
        b.style.color = "#D1D5DB";
      });
      btnEl.style.background = "#13BBAF";
      btnEl.style.color = "#061014";
    }
  }

  function mountStage0StorefrontComponents() {
    if (!activeConfig) activeConfig = getActiveConfig();
    const mod = STAGE0_STOREFRONT_MODULES[activeConfig.catKey];
    if (!mod) return;
    const autoInjectExtras = document.body.getAttribute("data-stage0-auto-inject") === "true";

    // 1. Mount Shoppable + Hotspot Pins on Hero Studio Photo Frame (when enabled)
    const heroFrame = document.querySelector('[data-stage0-hotspots="enabled"]');
    if (heroFrame && !heroFrame.querySelector(".orq-s0-pin")) {
      if (getComputedStyle(heroFrame).position === "static") {
        heroFrame.style.position = "relative";
      }
      mod.hotspots.forEach(function (h, idx) {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "orq-s0-pin";
        pin.style.top = h.top;
        pin.style.left = h.left;
        pin.setAttribute("aria-label", h.title);
        pin.textContent = "+";

        const pop = document.createElement("div");
        pop.className = "orq-s0-popover";
        pop.style.top = "calc(" + h.top + " + 40px)";
        pop.style.left = "clamp(12px, calc(" + h.left + " - 110px), calc(100% - 292px))";
        pop.innerHTML = `
          <div style="font-size:13.5px; font-weight:600; color:#FFFFFF; margin-bottom:4px;">${h.title}</div>
          <div style="font-size:12px; color:#9CA3AF; line-height:1.45; margin-bottom:10px;">${h.spec}</div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="orq-s0-acquire-btn" data-item="${h.item}" data-price="${h.price}" style="background:#FFFFFF; color:#0A090C; border:none; padding:6px 14px; font-size:11.5px; font-weight:600; cursor:pointer;">Buy</button>
          </div>
        `;

        pin.addEventListener("click", function (ev) {
          ev.stopPropagation();
          const isOpen = pop.classList.contains("open");
          heroFrame.querySelectorAll(".orq-s0-popover").forEach(function (el) { el.classList.remove("open"); });
          heroFrame.querySelectorAll(".orq-s0-pin").forEach(function (el) { el.classList.remove("active"); });
          if (!isOpen) {
            pop.classList.add("open");
            pin.classList.add("active");
          }
        });

        heroFrame.appendChild(pin);
        heroFrame.appendChild(pop);
      });
    }

    // 2. Only auto-inject extra showcase / dock when explicitly requested via data-stage0-auto-inject="true"
    const footer = document.querySelector("footer");
    if (autoInjectExtras && footer && !document.getElementById("stage0-interactive-showcase")) {
      const sec = document.createElement("section");
      sec.id = "stage0-interactive-showcase";
      sec.className = "orq-s0-section";
      sec.innerHTML = `
        <div class="container">
          <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:14px; margin-bottom:24px;">
            <div>
              <h2 style="font-size:26px; font-weight:600; margin:0;">${mod.baTitle}</h2>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              <span id="orqS0SplitLabel" style="font-size:12px; color:#9CA3AF;">75%</span>
              <input id="orqS0RangeInput" type="range" min="0" max="100" value="75" aria-label="Comparison Split" style="width:140px; cursor:pointer;">
            </div>
          </div>
          <div class="orq-s0-ba-wrap">
            <div class="orq-s0-ba-stage">
              <div id="orqS0BeforePane" class="orq-s0-ba-pane" style="border-right:1px solid rgba(255,255,255,0.12);">
                <div>
                  <h3 style="font-size:18px; font-weight:600; color:#FFFFFF; margin:0 0 8px;">${mod.baBefore.heading}</h3>
                  <p style="font-size:13px; color:#9CA3AF; line-height:1.6; margin:0;">${mod.baBefore.desc}</p>
                </div>
              </div>
              <div id="orqS0AfterPane" class="orq-s0-ba-pane">
                <div>
                  <h3 style="font-size:18px; font-weight:600; color:#FFFFFF; margin:0 0 8px;">${mod.baAfter.heading}</h3>
                  <p style="font-size:13px; color:#D1D5DB; line-height:1.6; margin:0;">${mod.baAfter.desc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      footer.parentNode.insertBefore(sec, footer);

      const rangeInput = document.getElementById("orqS0RangeInput");
      if (rangeInput) {
        rangeInput.addEventListener("input", function (ev) {
          setStage0Slider(ev.target.value);
        });
      }
    }

    document.addEventListener("click", function (ev) {
      const acqBtn = ev.target.closest(".orq-s0-acquire-btn");
      if (acqBtn) {
        ev.preventDefault();
        triggerStage0Acquire(acqBtn.getAttribute("data-item") || "Flagship Item", Number(acqBtn.getAttribute("data-price") || 0), acqBtn);
        return;
      }
      const fBtn = ev.target.closest(".orq-s0-filter-btn");
      if (fBtn) {
        ev.preventDefault();
        filterStage0Masonry(fBtn.getAttribute("data-s0-filter-btn") || "all", fBtn);
      }
    });
  }

  function buildComplianceUI() {
    injectStyles();
    activeConfig = getActiveConfig();

    // Rules 14–18: Never create a giant legal footer block. Keep legal links small, discreet, and compact.
    // Only append a discreet bottom link row if the footer does not already have its own [data-open-doc] links.
    const footer = document.querySelector("footer");
    if (footer && !document.getElementById("orqLegalRibbon") && footer.querySelectorAll("[data-open-doc]").length < 4) {
      const container = footer.querySelector(".container") || footer.querySelector(".footer-inner") || footer;
      const ribbon = document.createElement("div");
      ribbon.id = "orqLegalRibbon";
      ribbon.className = "orq-legal-ribbon";
      ribbon.innerHTML = `
        <span>© ${new Date().getFullYear()} ${activeConfig.brand}</span>
        <div class="orq-legal-grid">
          ${activeConfig.allPages.slice(0, 6).map(p => `
            <button type="button" class="orq-legal-pill" data-open-doc="${p.id}">
              ${p.id === 'impressum' ? 'Impressum' : p.id === 'privacy' ? 'Privacy' : p.id === 'terms' ? 'Terms' : p.id === 'cookies' ? 'Cookies' : p.title.split(/[&—·]/)[0].trim()}
            </button>
          `).join("")}
        </div>
      `;
      container.appendChild(ribbon);
    }

    // Create full-page in-layout document view right between <header>/main content and <footer> (NO modal popup)
    if (!document.getElementById("orq-legal-page-view")) {
      const legalView = document.createElement("section");
      legalView.id = "orq-legal-page-view";
      legalView.className = "orq-legal-page-view";
      legalView.setAttribute("aria-live", "polite");
      if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(legalView, footer);
      } else {
        document.body.appendChild(legalView);
      }
    }

    document.addEventListener("click", function (e) {
      const trigger = e.target.closest("[data-open-doc]");
      if (trigger) {
        e.preventDefault();
        openCategoryDoc(trigger.dataset.openDoc);
        return;
      }
      // If user clicks any header navigation item, logo, or page switcher while a legal page is open, close the legal view seamlessly
      if (
        document.body.classList.contains("orq-legal-open") &&
        (e.target.closest("header a") ||
          e.target.closest("header button") ||
          e.target.closest(".nav-btn") ||
          e.target.closest(".nav-link") ||
          e.target.closest("[data-target]") ||
          e.target.closest("[data-page]") ||
          e.target.closest(".brand-logo"))
      ) {
        closeCategoryDoc(true);
      }
    });

    window.addEventListener("hashchange", checkUrlHash);
    checkUrlHash();
    mountStage0StorefrontComponents();
  }

  window.OrqanixCategoryPages = {
    open: openCategoryDoc,
    close: closeCategoryDoc,
    catalog: CATEGORY_CATALOG,
    universal: UNIVERSAL_PAGES,
    inspireDna: STAGE0_INSPIRE_DNA,
    stage0Modules: STAGE0_STOREFRONT_MODULES,
    setStage0Slider: setStage0Slider,
    filterStage0Masonry: filterStage0Masonry,
    triggerStage0Acquire: triggerStage0Acquire
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildComplianceUI);
  } else {
    buildComplianceUI();
  }
})();
