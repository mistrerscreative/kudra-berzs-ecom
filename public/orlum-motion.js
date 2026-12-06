(() => {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  document.documentElement.classList.add("orlum-motion");

  // Selectors for editorial blocks, sections, and card grids across all ORLUM pages
  const BLOCK_SELECTORS = [
    // Hero & page intros
    ".v2-hero-copy",
    ".v2-hero-card",
    ".page-hero-content",
    ".pass-hero-body",
    ".ribbon-item",
    ".collections-intro .container",
    ".gifts-hero-grid > *",
    ".dossier-gallery",
    ".dossier-aside",
    // Section headers & bars
    ".section-bar",
    ".section-head",
    ".section-head-split",
    ".edition-head",
    ".story-top",
    ".elements-head",
    ".gift-vault-head",
    ".v2-section-head",
    // Cards & repeating editorial units (staggered per parent)
    ".category-card",
    ".portfolio-item",
    ".vault-card",
    ".piece-card",
    ".future-card",
    ".tier-card",
    ".gift-piece-card",
    ".element-card",
    ".gallery-thumb",
    ".diptych-frame",
    ".craft-step",
    ".maker-card",
    ".faq-item",
    ".v2-piece-row",
    ".related-card",
    ".anatomy-frame",
    ".anatomy-inspector",
    ".pairing-card",
    ".pillar-card",
    ".chain-track",
    ".chain-step",
    ".no-wallet-note",
    ".verify-form-box",
    ".cert-card",
    ".closing-band .container",
    // Split / narrative / provenance / trade / footer blocks
    ".atmosphere-grid > *",
    ".story-grid > *",
    ".origin-grid > *",
    ".manifesto-grid > *",
    ".metrics-bar > *",
    ".trade-grid > *",
    ".inquiry-card",
    ".bespoke-band .container",
    ".site-footer > .container"
  ];

  const MEDIA_SELECTORS =
    ".category-card, .portfolio-item, .vault-card, .piece-card, .future-card, .gift-piece-card, .element-card, .diptych-frame, .gallery-stage, .hero-media, .v2-hero-card, .anatomy-frame, .pairing-card, .cert-card";

  const COMBINED_SELECTOR = BLOCK_SELECTORS.join(", ");
  const STAGGER_STEP_MS = 95;
  const STAGGER_CAP_MS = 480;

  const observed = new WeakSet();
  let io = null;

  function isExcluded(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest("header, .site-header, .mobile-menu-panel, .modal, .lightbox, [role='dialog'], [aria-modal='true']")) {
      return true;
    }
    // Never put a transform on an element whose descendant is position:sticky
    if (el.querySelector && el.querySelector(".dossier-aside")) return true;
    return false;
  }

  function reveal(el) {
    if (!el || el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    const onEnd = (ev) => {
      if (ev.target !== el || ev.propertyName !== "transform") return;
      el.classList.add("is-settled");
      el.removeEventListener("transitionend", onEnd);
    };
    el.addEventListener("transitionend", onEnd);
    // Guarantee settled state after full duration + max stagger
    window.setTimeout(() => el.classList.add("is-settled"), 1550);
  }

  function ensureObserver() {
    if (io || !("IntersectionObserver" in window)) return io;
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );
    return io;
  }

  function registerElements(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const raw = [];
    if (root && root.nodeType === 1 && root.matches && root.matches(COMBINED_SELECTOR)) {
      raw.push(root);
    }
    scope.querySelectorAll(COMBINED_SELECTOR).forEach((el) => raw.push(el));

    // Group newly found elements by parent to compute rhythmic sibling stagger
    const byParent = new Map();
    raw.forEach((el) => {
      if (observed.has(el) || isExcluded(el)) return;
      // Avoid double-animating a child whose direct ancestor is already animated
      if (el.parentElement && el.parentElement.classList.contains("orlum-anim")) return;
      observed.add(el);

      el.classList.add("orlum-anim");
      if (el.matches(MEDIA_SELECTORS)) {
        el.classList.add("orlum-anim--media");
      }

      const parent = el.parentElement || document.body;
      if (!byParent.has(parent)) byParent.set(parent, []);
      byParent.get(parent).push(el);
    });

    const vh = window.innerHeight || 900;
    const observer = ensureObserver();

    byParent.forEach((group) => {
      group.forEach((el, idx) => {
        const delay = Math.min(idx * STAGGER_STEP_MS, STAGGER_CAP_MS);
        if (delay > 0) {
          el.style.setProperty("--orlum-delay", delay + "ms");
        }
        const rect = el.getBoundingClientRect();
        const inView = rect.height > 0 && rect.top < vh * 0.88 && rect.bottom > 0;
        if (inView || !observer) {
          // Force initial hidden frame to paint before transitioning so above-the-fold reveals are clearly visible
          void el.offsetWidth;
          window.setTimeout(() => {
            window.requestAnimationFrame(() => reveal(el));
          }, 80);
        } else {
          observer.observe(el);
        }
      });
    });
  }

  function sweepVisible() {
    const vh = window.innerHeight || 900;
    document.querySelectorAll(".orlum-anim:not(.is-in)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.9 && rect.bottom > 0) {
        reveal(el);
      }
    });
  }

  function init() {
    registerElements(document);

    // Watch <main> for dynamically injected cards (Vault, Collections, Piece Dossier, etc.)
    const main = document.querySelector("main") || document.body;
    if ("MutationObserver" in window && main) {
      let pending = false;
      const mo = new MutationObserver(() => {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(() => {
          pending = false;
          registerElements(main);
        });
      });
      mo.observe(main, { childList: true, subtree: true });
    }

    // Safety sweep after fonts/images settle so nothing in view can stay hidden
    window.setTimeout(sweepVisible, 900);
    window.addEventListener("load", sweepVisible, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
