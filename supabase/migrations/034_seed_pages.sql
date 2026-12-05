-- Seed pages table with content extracted from locale files

INSERT INTO public.pages (slug, title, route, sections, translations, is_published, sort_order)
VALUES

-- ═══════════════════════════════════════════════════════════════
-- 1. HOME PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'home',
  'Home Page',
  '/',
  '[
    {
      "key": "hero",
      "label": "Hero Section",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "Handcrafted Since 2024",
        "heading": "Embrace the Art",
        "subtitle": "Where timeless craftsmanship meets intelligent design",
        "cta_primary_label": "Explore Collection",
        "cta_primary_link": "/v2/collection",
        "cta_secondary_label": "Design Your Own",
        "cta_secondary_link": "/v2/mon-monogram",
        "scroll": "Scroll"
      }
    },
    {
      "key": "pillars",
      "label": "Three Pillars",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "overline": "The Foundation",
        "heading": "Built on Three Principles",
        "items": [
          { "title": "Bespoke Design", "description": "Wood, finish, hardware, carvings — every element shaped to your personal vision. No two chests are ever the same." },
          { "title": "Master Craftsmanship", "description": "Hand-cut dovetail joinery, traditional finishing, and techniques refined over generations of woodworking." },
          { "title": "Statement Dimensions", "description": "600 × 1000 × 500 mm — engineered for both function and presence. A centerpiece for any room." }
        ]
      }
    },
    {
      "key": "story",
      "label": "Story Section",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "overline": "Our Story",
        "heading": "A Personal\nExperience",
        "cta": "Read Our Story",
        "cta_link": "/v2/our-story",
        "paragraph1": "Twenty years ago, my family gave me a travel chest when we sold our home. It became my companion on journeys around the world, carrying pieces of my life wherever I went.",
        "paragraph2": "Over time, life changed and the chest was left behind, forgotten for nearly five years.",
        "paragraph3": "One evening, while visiting a friend''s workshop, I saw a chest standing in the corner. Instantly, the memories returned. That moment inspired a new idea — to revive the tradition of travel chests by combining timeless craftsmanship with modern technology.",
        "quote": "What began as a memory became the start of a new craft."
      }
    },
    {
      "key": "collection",
      "label": "Collection Showcase",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "overline": "The Collection",
        "heading": "Timeless Pieces",
        "viewAll": "View All",
        "viewAll_link": "/v2/collection",
        "quickView": "Quick View",
        "featuredOverline": "Featured Piece",
        "signatureHeading": "The Signature\nChest",
        "signatureDesc": "Natural hardwood, hand-cast brass hardware, and traditional lacquer finishing. Each piece is individually numbered and made to order.",
        "startingFrom": "Starting from",
        "discover": "Discover"
      }
    },
    {
      "key": "craftsmanship",
      "label": "Craftsmanship Section",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "overline": "The Atelier",
        "heading": "Every Move Tells a Story",
        "subtitle": "From the first cut to the final polish — each gesture carries decades of tradition.",
        "cta": "Explore Our Craft",
        "cta_link": "/v2/materials-craft"
      }
    },
    {
      "key": "testimonials",
      "label": "Testimonials",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "overline": "What Our Customers Say",
        "heading": "Trusted by Chest Lovers Across Europe",
        "subtitle": "Real stories from real homes.",
        "verifiedPurchase": "Verified Purchase"
      }
    },
    {
      "key": "cta",
      "label": "CTA Section",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "overline": "AI-Powered Design",
        "heading": "Craft Your Own",
        "headingAccent": "Masterpiece",
        "desc": "Describe your vision and watch our AI bring it to life. Choose every detail — wood grain, carvings, hardware — and see your unique chest take shape.",
        "button": "Start Crafting",
        "button_link": "/v2/mon-monogram"
      }
    },
    {
      "key": "newsSection",
      "label": "News / Journal",
      "visible": true,
      "sort_order": 7,
      "fields": {
        "overline": "Journal",
        "heading": "Latest News",
        "subtitle": "Stories from our workshop, new collections, and the art of fine craftsmanship.",
        "viewAll": "View All",
        "viewAll_link": "/blog",
        "readMore": "Read More"
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  0
),

-- ═══════════════════════════════════════════════════════════════
-- 2. OUR STORY PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'our-story',
  'Our Story',
  '/v2/our-story',
  '[
    {
      "key": "hero",
      "label": "Hero",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "Our Story",
        "heading": "A Chest That Carries Memories",
        "quote": "What began as a memory became the start of a new craft."
      }
    },
    {
      "key": "origin",
      "label": "Origin",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "overline": "The Beginning",
        "heading": "A Gift That Traveled the World",
        "paragraph1": "Twenty years ago, my family gave me a travel chest when we sold our home. It became my companion on journeys around the world, carrying pieces of my life wherever I went.",
        "paragraph2": "Over time, life changed and the chest was left behind, forgotten for nearly five years.",
        "paragraph3": "One evening, while visiting a friend''s workshop, I saw a chest standing in the corner. Instantly, the memories returned — the smell of aged wood, the brass clasps worn smooth by years of use, the weight of something built to last.",
        "spark": "That moment sparked everything."
      }
    },
    {
      "key": "vision",
      "label": "Vision",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "overline": "The Vision",
        "heading": "Reviving a Forgotten Craft",
        "paragraph1": "The travel chest was once an essential part of life — a companion for journeys, a keeper of treasures, a piece of furniture passed down through generations. Somewhere along the way, it was replaced by mass-produced storage with no soul.",
        "paragraph2": "Jackoré exists to bring it back. Not as a replica of the past, but as something that belongs to the present — combining centuries-old joinery techniques with modern design sensibility and the creative possibilities of AI.",
        "paragraph3": "We don''t just build chests. We build objects that carry meaning."
      }
    },
    {
      "key": "craft",
      "label": "Craft / Three Pillars",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "overline": "The Craft",
        "heading": "Built on Three Principles",
        "items": [
          { "title": "Bespoke Design", "description": "Wood, finish, hardware, carvings — every element shaped to your personal vision. No two chests are ever the same. Each commission begins with a conversation and ends with something uniquely yours." },
          { "title": "Master Craftsmanship", "description": "Hand-cut dovetail joinery, traditional finishing, and techniques refined over generations. Every joint is cut by hand. Every surface is polished by hand. There are no shortcuts." },
          { "title": "Materials That Live", "description": "Baltic oak air-dried for six months. Hand-cast brass that develops a living patina. Natural lacquers that deepen with age. Every material we choose is meant to grow more beautiful over time." }
        ]
      }
    },
    {
      "key": "stats",
      "label": "Statistics",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "items": [
          { "label": "Chests Crafted" },
          { "label": "Master Artisans" },
          { "label": "Countries Shipped" },
          { "label": "Client Satisfaction" }
        ]
      }
    },
    {
      "key": "workshop",
      "label": "Workshop",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "overline": "The Workshop",
        "heading": "Where Every Chest Begins",
        "subtitle": "From the first cut to the final polish — each gesture carries decades of tradition."
      }
    },
    {
      "key": "process",
      "label": "Process Steps",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "overline": "The Process",
        "heading": "From Raw Timber to Finished Chest",
        "steps": [
          { "title": "Selection", "description": "Each board is hand-picked from air-dried Baltic hardwood stocks. We choose for grain, density, and character." },
          { "title": "Shaping", "description": "Timber is cut and planed by hand, fitted together using traditional dovetail and mortise-and-tenon joints." },
          { "title": "Carving", "description": "Decorative panels are carved by a single craftsman using hand chisels, adapted to each commission." },
          { "title": "Finishing", "description": "Multiple coats of natural lacquer are hand-rubbed over weeks, building a finish that deepens with age." }
        ]
      }
    },
    {
      "key": "cta",
      "label": "Call to Action",
      "visible": true,
      "sort_order": 7,
      "fields": {
        "heading": "Begin Your Story",
        "subtitle": "Every Jackoré chest starts with a conversation. Tell us your vision and we''ll bring it to life.",
        "cta_primary_label": "Explore Collection",
        "cta_primary_link": "/v2/collection",
        "cta_secondary_label": "Design Your Own",
        "cta_secondary_link": "/v2/mon-monogram"
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  1
),

-- ═══════════════════════════════════════════════════════════════
-- 3. MATERIALS & CRAFT PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'materials-craft',
  'Materials & Craft',
  '/v2/materials-craft',
  '[
    {
      "key": "hero",
      "label": "Hero",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "The Materials",
        "heading": "Honest Materials, Nothing Hidden"
      }
    },
    {
      "key": "material1",
      "label": "Natural Hardwood",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "overline": "01 — Natural Hardwood",
        "title": "Aged Baltic Oak & Walnut",
        "description": "Our timber is sourced from sustainably managed forests across the Baltic region, where cold winters and slow growth produce wood of extraordinary density and beauty. Each board is hand-selected for its grain pattern — no two chests will ever look the same. The wood is air-dried naturally for a minimum of six months before it enters the workshop, allowing the fibres to settle and the colour to deepen into the rich, honeyed tones that define a Jackoré piece.",
        "details": [
          { "label": "Source", "value": "Baltic Forests" },
          { "label": "Drying", "value": "Air-Dried 6+ Months" },
          { "label": "Finish", "value": "Natural Lacquer" }
        ]
      }
    },
    {
      "key": "material2",
      "label": "Joinery",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "overline": "02 — Joinery",
        "title": "Traditional Hand-Cut Joints",
        "description": "Where modern furniture relies on screws and glue, a Jackoré chest is held together by precision-cut dovetail and mortise-and-tenon joints — techniques that have proven their strength over centuries. Our craftsmen cut each joint by hand, fitting the pieces with a tolerance measured in fractions of a millimetre. This is not decoration; it is engineering. A properly joined chest needs no fasteners to remain solid for generations.",
        "details": [
          { "label": "Technique", "value": "Dovetail Joints" },
          { "label": "Precision", "value": "Hand-Cut" },
          { "label": "Fasteners", "value": "None Required" }
        ]
      }
    },
    {
      "key": "material3",
      "label": "Hardware",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "overline": "03 — Hardware",
        "title": "Hand-Cast Bronze & Brass",
        "description": "Every clasp, hinge, and lock on a Jackoré chest is cast from solid brass or bronze using moulds modelled on 18th-century originals. We never use plated steel or die-stamped parts. The metal is hand-polished to a warm lustre, then left uncoated so it develops a living patina over time — growing richer and more personal with every touch. Hardware is not an afterthought here; it is the jewellery of the chest.",
        "details": [
          { "label": "Material", "value": "Solid Brass & Bronze" },
          { "label": "Method", "value": "Hand-Cast" },
          { "label": "Finish", "value": "Living Patina" }
        ]
      }
    },
    {
      "key": "material4",
      "label": "Finish",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "overline": "04 — Finish",
        "title": "Natural Oils & Lacquers",
        "description": "We finish every chest with natural lacquers and hand-rubbed oils that take weeks to fully cure — a process that cannot be rushed without sacrificing depth. These finishes do not sit on the surface like synthetic coatings; they penetrate the grain, protecting the wood from within while allowing it to breathe and age gracefully. The result is a surface that feels warm and alive under your hand, deepening in colour and character year after year.",
        "details": [
          { "label": "Type", "value": "Natural Lacquer" },
          { "label": "Curing", "value": "3–4 Weeks" },
          { "label": "Composition", "value": "100% Natural" }
        ]
      }
    },
    {
      "key": "uniqueness",
      "label": "Uniqueness",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "overline": "One of a Kind",
        "title": "No Two Chests Are Alike",
        "paragraph1": "Because we work with natural wood, every chest carries its own fingerprint — a unique pattern of grain, knots, and colour variation that no machine can reproduce. Each piece of brass ages differently. Each hand-carved detail bears the subtle marks of its maker.",
        "paragraph2": "This is not a flaw. It is the proof that your chest was made by human hands from materials that were once alive. It is what separates a Jackoré piece from everything else."
      }
    },
    {
      "key": "process",
      "label": "Process Steps",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "overline": "The Process",
        "heading": "From Raw Timber to Finished Chest",
        "steps": [
          { "title": "Selection", "description": "Each board is hand-picked from air-dried Baltic hardwood stocks. We choose for grain, density, and character." },
          { "title": "Shaping", "description": "Timber is cut and planed by hand, fitted together using traditional dovetail and mortise-and-tenon joints." },
          { "title": "Carving", "description": "Decorative panels are carved by a single craftsman using hand chisels, adapted to each commission." },
          { "title": "Finishing", "description": "Multiple coats of natural lacquer are hand-rubbed over weeks, building a finish that deepens with age." }
        ]
      }
    },
    {
      "key": "details",
      "label": "Detail Highlights",
      "visible": true,
      "sort_order": 7,
      "fields": {
        "overline": "The Details",
        "heading": "Craft in Every Corner",
        "items": [
          { "title": "Magnetic Closure", "description": "Invisible hold, effortless release" },
          { "title": "Lattice Carving", "description": "Hand-chiselled geometric patterns" },
          { "title": "Brass Clasps", "description": "Solid cast, living patina finish" },
          { "title": "Relief Carving", "description": "Baltic folk motifs, one of a kind" }
        ]
      }
    },
    {
      "key": "closing",
      "label": "Closing Quote",
      "visible": true,
      "sort_order": 8,
      "fields": {
        "quote": "We do not make chests quickly. We make them once, and we make them to last longer than we will.",
        "cite": "The Craftsmen of Jackoré"
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  2
),

-- ═══════════════════════════════════════════════════════════════
-- 4. COLLECTION PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'collection',
  'Collection',
  '/v2/collection',
  '[
    {
      "key": "hero",
      "label": "Hero",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "The Collection",
        "heading": "Our Pieces",
        "subtitle": "Each piece is handcrafted from the finest materials, built to last generations."
      }
    },
    {
      "key": "filters",
      "label": "Filter Labels",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "showAll": "Show All",
        "allCollections": "All Collections",
        "allMaterials": "All Materials",
        "clearFilters": "Clear filters",
        "filters": "Filters",
        "collection": "Collection",
        "material": "Material",
        "all": "All",
        "clearAll": "Clear All",
        "showResults": "Show Results ({{count}})"
      }
    },
    {
      "key": "grid",
      "label": "Product Grid Labels",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "piece": "{{count}} piece",
        "pieces": "{{count}} pieces",
        "from": "From {{price}}",
        "soldOut": "Sold Out",
        "off": "{{percent}}% Off",
        "loadMore": "Load More",
        "noPieces": "No pieces found",
        "showAllPieces": "Show All Pieces",
        "browseCollection": "Browse Collection"
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  3
),

-- ═══════════════════════════════════════════════════════════════
-- 5. MONOGRAM / CHEST BUILDER PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'mon-monogram',
  'Chest Builder',
  '/v2/mon-monogram',
  '[
    {
      "key": "navigation",
      "label": "Builder Navigation",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "stepOf": "Step {{step}} of 8",
        "yourDesigns": "Your Designs",
        "pickDesign": "Pick the design you love. Click any image to view it full size.",
        "selectPreview": "Select a preview ({{count}} generated)",
        "generatingPreviews": "Generating previews…",
        "mayTake": "This may take 15–30 seconds",
        "selected": "Selected: {{label}}",
        "back": "← Back",
        "stepByStep": "Step-by-Step",
        "steps": "Steps",
        "freeDesignLabel": "Free Design",
        "free": "Free",
        "switchMode": "Switch Mode",
        "viewFullSize": "View full size",
        "fullSizePreview": "Full size preview"
      }
    },
    {
      "key": "stepDescriptions",
      "label": "Step Descriptions",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "items": [
          { "step": 1, "description": "The foundation of your chest. Select the type of wood that defines your piece." },
          { "step": 2, "description": "Define the level of design complexity — from decorative accents to full artistic carving." },
          { "step": 3, "description": "Determine the outer look — glossy lacquer, natural oil, or a unique decorative print." },
          { "step": 4, "description": "Select the internal aesthetics and feel with premium lining material." },
          { "step": 5, "description": "Add uniqueness with engraving — metal, leather, or keep it clean." },
          { "step": 6, "description": "Choose your presentation level — standard or premium gift-ready packaging." },
          { "step": 7, "description": "Generate a photorealistic AI preview of your chest based on your selections." },
          { "step": 8, "description": "Confirm your configuration and submit your order to our workshop." }
        ]
      }
    },
    {
      "key": "stepContent",
      "label": "Step Content Labels",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "nextStep": "Next Step",
        "reviewSubmit": "Review & Submit",
        "selectDesignWarning": "Please select your preferred design from the preview panel",
        "chooseMaterial": "Choose Your Material",
        "chooseMaterialSub": "Pick the foundation of your chest.",
        "designStyle": "Design Style",
        "designStyleSub": "Define the silhouette and proportions of your chest.",
        "colourPalette": "Colour Palette",
        "colourPaletteSub": "Transform raw wood with a finish that sets the tone.",
        "hardware": "Hardware",
        "hardwareSub": "Clasps, hinges, and fittings — the details that endure.",
        "decorations": "Decorations",
        "decorationsSub": "Add character — from minimal elegance to ornate carved panels.",
        "specialRequests": "Special Requests",
        "specialRequestsSub": "Engravings, symbols, dimensions — tell us your vision.",
        "specialRequestsNote": "This step is optional. Leave blank if you have no special requests.",
        "yourDetails": "Your Details",
        "yourDetailsSub": "We''ll reach out to discuss your design and provide a quote.",
        "aiPreview": "AI Preview",
        "aiPreviewDesc": "Generate an AI preview of your chest based on your selections. Your contact details will be linked to this design.",
        "generateMyDesign": "Generate My Design"
      }
    },
    {
      "key": "freeDesign",
      "label": "Free Design Mode",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "freeDesign": "Free Design",
        "imagineAnything": "Imagine Anything",
        "noRulesDesc": "No rules, no steps. Describe your dream chest in your own words and let AI bring it to life.",
        "describeYourChest": "Describe Your Chest",
        "describeSubtitle": "Tell us everything — materials, style, colours, size, or any inspiration you have.",
        "quickIdeas": "Quick Ideas",
        "aiPreview": "AI Preview",
        "submitDesignRequest": "Submit Design Request",
        "contactWithin24h": "Once submitted, our atelier will contact you within 24 hours."
      }
    },
    {
      "key": "review",
      "label": "Review Modal",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "review": "Review",
        "yourDesign": "Your Design",
        "confirmDetails": "Please confirm the details below before we begin crafting your chest.",
        "material": "Material",
        "processing": "Processing",
        "exteriorFinish": "Exterior Finish",
        "interior": "Interior",
        "personalization": "Personalization",
        "packaging": "Packaging",
        "specialRequests": "Special Requests",
        "selectedDesign": "Selected Design",
        "contact": "Contact",
        "contactWithin24h": "Once submitted, our atelier will contact you within 24 hours.",
        "edit": "Edit",
        "approveSubmit": "Approve & Submit"
      }
    },
    {
      "key": "success",
      "label": "Success Screen",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "designRequestReceived": "Design Request Received",
        "commissionReceived": "Commission Received",
        "thankYou": "Thank You",
        "orderNumber": "Order Number",
        "whatHappensNext": "What Happens Next",
        "quoteConsultation": "Quote & Consultation",
        "quoteDesc": "We''ll email you within 24 hours with your detailed quote.",
        "handcraftedForYou": "Handcrafted for You",
        "handcraftedDesc": "Once approved, our craftsmen begin building your one-of-a-kind chest.",
        "done": "Done"
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  4
),

-- ═══════════════════════════════════════════════════════════════
-- 6. PRIVACY POLICY PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'privacy',
  'Privacy Policy',
  '/privacy',
  '[
    {
      "key": "hero",
      "label": "Header",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "Legal",
        "title": "Privacy Policy",
        "lastUpdated": "Last updated: March 2026"
      }
    },
    {
      "key": "s1",
      "label": "1. Introduction",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "title": "1. Introduction",
        "text": "Jackoré (\"we\", \"our\", \"us\") is committed to protecting and respecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal data when you visit our website or use our services, in compliance with the General Data Protection Regulation (GDPR) and other applicable data protection laws."
      }
    },
    {
      "key": "s2",
      "label": "2. Data We Collect",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "title": "2. Data We Collect",
        "intro": "We may collect the following personal data:",
        "items": [
          "Identity data: name, email address, phone number",
          "Delivery data: shipping address, city, postal code, country",
          "Order data: chest specifications, design preferences, order history",
          "Technical data: IP address, browser type, device information, cookies",
          "Communication data: messages sent through our contact forms"
        ]
      }
    },
    {
      "key": "s3",
      "label": "3. How We Use Your Data",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "title": "3. How We Use Your Data",
        "items": [
          "To process and manage your orders and enquiries",
          "To communicate with you regarding your orders or account",
          "To provide customer support and respond to messages",
          "To improve our website and services",
          "To comply with legal obligations"
        ]
      }
    },
    {
      "key": "s4",
      "label": "4. Legal Basis",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "title": "4. Legal Basis for Processing (GDPR)",
        "items": [
          "Contract: processing necessary to fulfil your order",
          "Consent: where you have given explicit consent (e.g., cookies, marketing)",
          "Legitimate interest: to improve our services and ensure security"
        ]
      }
    },
    {
      "key": "s5",
      "label": "5. Data Sharing",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "title": "5. Data Sharing",
        "text": "We do not sell your personal data. We may share your data with trusted service providers who assist in operating our website (e.g., hosting, analytics), strictly under data processing agreements that ensure your data is protected."
      }
    },
    {
      "key": "s6",
      "label": "6. Cookies",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "title": "6. Cookies",
        "text": "Our website uses cookies to enhance your experience. Essential cookies are required for the site to function. Analytics cookies help us understand how visitors interact with the site. You can manage your cookie preferences through the banner displayed on your first visit."
      }
    },
    {
      "key": "s7",
      "label": "7. Your Rights",
      "visible": true,
      "sort_order": 7,
      "fields": {
        "title": "7. Your Rights",
        "intro": "Under GDPR, you have the right to:",
        "items": [
          "Access the personal data we hold about you",
          "Request correction of inaccurate data",
          "Request deletion of your data (\"right to be forgotten\")",
          "Object to or restrict processing of your data",
          "Data portability",
          "Withdraw consent at any time"
        ],
        "contact": "To exercise any of these rights, please contact us at hello@jackore.com."
      }
    },
    {
      "key": "s8",
      "label": "8. Data Retention",
      "visible": true,
      "sort_order": 8,
      "fields": {
        "title": "8. Data Retention",
        "text": "We retain your personal data only for as long as necessary to fulfil the purposes for which it was collected, or as required by law. Order records are retained for a minimum of 6 years for accounting purposes."
      }
    },
    {
      "key": "s9",
      "label": "9. Contact",
      "visible": true,
      "sort_order": 9,
      "fields": {
        "title": "9. Contact",
        "text": "For any privacy-related questions, please contact us at hello@jackore.com."
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  5
),

-- ═══════════════════════════════════════════════════════════════
-- 7. TERMS & CONDITIONS PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'terms',
  'Terms & Conditions',
  '/terms',
  '[
    {
      "key": "hero",
      "label": "Header",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "Legal",
        "title": "Terms & Conditions",
        "lastUpdated": "Last updated: March 2026"
      }
    },
    {
      "key": "s1",
      "label": "1. General",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "title": "1. General",
        "text": "These Terms & Conditions govern your use of the Jackoré website and the purchase of our products. By accessing this website or placing an order, you agree to be bound by these terms. Jackoré reserves the right to update these terms at any time."
      }
    },
    {
      "key": "s2",
      "label": "2. Products & Pricing",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "title": "2. Products & Pricing",
        "text": "All chests displayed on our website are handcrafted to order. Due to the nature of natural materials, slight variations in wood grain, colour, and finish are inherent and not considered defects. Prices displayed are indicative. Final pricing is confirmed by our team after reviewing your specifications and will be communicated via a personal quote."
      }
    },
    {
      "key": "s3",
      "label": "3. Orders & Enquiries",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "title": "3. Orders & Enquiries",
        "text": "Submitting a design through our chest builder or enquiry form constitutes a request for a quote, not a binding purchase. Our team will contact you to confirm specifications, pricing, and delivery details. An order is confirmed only upon mutual written agreement and receipt of deposit where applicable."
      }
    },
    {
      "key": "s4",
      "label": "4. Private Viewings",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "title": "4. Private Viewings",
        "text": "Private viewings are available for a fee of $500 for groups of up to six guests. The viewing fee is credited in full toward the purchase of any piece selected during the session. Viewings are subject to availability and confirmed by our team within 24 hours of your request. Cancellations must be made at least 48 hours in advance."
      }
    },
    {
      "key": "s5",
      "label": "5. Intellectual Property",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "title": "5. Intellectual Property",
        "text": "All content on this website — including text, images, designs, and logos — is the property of Jackoré and is protected by copyright and intellectual property laws. No content may be reproduced, distributed, or used without prior written consent."
      }
    },
    {
      "key": "s6",
      "label": "6. Limitation of Liability",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "title": "6. Limitation of Liability",
        "text": "Jackoré shall not be liable for any indirect, incidental, or consequential damages arising from the use of this website or the purchase of our products, to the fullest extent permitted by law. Our total liability shall not exceed the value of the specific product or service in question."
      }
    },
    {
      "key": "s7",
      "label": "7. Governing Law",
      "visible": true,
      "sort_order": 7,
      "fields": {
        "title": "7. Governing Law",
        "text": "These terms shall be governed by and construed in accordance with the laws of the European Union and the applicable national laws of the jurisdiction in which the order is placed."
      }
    },
    {
      "key": "s8",
      "label": "8. Contact",
      "visible": true,
      "sort_order": 8,
      "fields": {
        "title": "8. Contact",
        "text": "For any questions about these terms, please contact us at hello@jackore.com."
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  6
),

-- ═══════════════════════════════════════════════════════════════
-- 8. SHIPPING & RETURNS PAGE
-- ═══════════════════════════════════════════════════════════════
(
  'shipping-returns',
  'Shipping & Returns',
  '/shipping-returns',
  '[
    {
      "key": "hero",
      "label": "Header",
      "visible": true,
      "sort_order": 0,
      "fields": {
        "overline": "Client Services",
        "title": "Shipping & Returns",
        "lastUpdated": "Last updated: March 2026"
      }
    },
    {
      "key": "delivery",
      "label": "Delivery",
      "visible": true,
      "sort_order": 1,
      "fields": {
        "title": "Delivery",
        "description": "Every Jackoré chest is made to order and ships from our Baltic workshop. Delivery timelines depend on the complexity of your design and current workshop capacity.",
        "details": [
          { "label": "Production time", "value": "4 – 8 weeks" },
          { "label": "European delivery", "value": "5 – 10 business days" },
          { "label": "International delivery", "value": "10 – 20 business days" },
          { "label": "White-glove service", "value": "Available on request" }
        ]
      }
    },
    {
      "key": "packaging",
      "label": "Packaging",
      "visible": true,
      "sort_order": 2,
      "fields": {
        "title": "Packaging",
        "description": "Each chest is wrapped in acid-free tissue, placed in a cotton dust bag, and secured inside a custom-built wooden crate for transit. Our packaging is designed to protect your piece from any handling during delivery."
      }
    },
    {
      "key": "shippingCosts",
      "label": "Shipping Costs",
      "visible": true,
      "sort_order": 3,
      "fields": {
        "title": "Shipping Costs",
        "description": "Shipping costs are calculated based on destination and chest dimensions. A precise shipping quote will be provided as part of your order confirmation. For large or international orders, white-glove delivery with in-room placement is available at an additional fee."
      }
    },
    {
      "key": "returns",
      "label": "Returns",
      "visible": true,
      "sort_order": 4,
      "fields": {
        "title": "Returns",
        "description": "We accept returns within 14 days of delivery for standard collection pieces, provided the chest is in its original, unused condition and returned in the original packaging.",
        "items": [
          "Contact us at hello@jackore.com to initiate a return",
          "Return shipping costs are the responsibility of the buyer",
          "Refunds are processed within 10 business days of receiving the returned item",
          "Custom or bespoke pieces are made to order and are not eligible for return"
        ]
      }
    },
    {
      "key": "damages",
      "label": "Damages",
      "visible": true,
      "sort_order": 5,
      "fields": {
        "title": "Damages",
        "description": "All shipments are fully insured. If your chest arrives damaged, please contact us within 48 hours of delivery with photographs. We will arrange a replacement or repair at no additional cost."
      }
    },
    {
      "key": "care",
      "label": "Care & Repairs",
      "visible": true,
      "sort_order": 6,
      "fields": {
        "title": "Care & Repairs",
        "description": "Every Jackoré chest comes with a natural wax care kit and a lifetime structural warranty. Should your chest ever need repair, our workshop offers a full restoration service. Contact us for details."
      }
    }
  ]'::jsonb,
  '{}'::jsonb,
  true,
  7
)

ON CONFLICT (slug) DO NOTHING;
