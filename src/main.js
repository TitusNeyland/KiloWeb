import "./style.css";
import "./motion.css";
import { initMotion, scrollToTop, lenis } from "./motion.js";
import { hydrateServiceIcons } from "./serviceIcons.js";

hydrateServiceIcons();

// FAQ accordion
document.querySelectorAll(".faq-item").forEach((item) => {
  const btn = item.querySelector(".faq-q");
  if (!btn) return;
  item.addEventListener("click", () => {
    const isOpen = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });
});

// Billing toggle for Kilo Plus — hidden until Plus launches
// const toggleOptions = document.querySelectorAll(".bt-option");
// const priceAmount = document.querySelector(".price-card.featured .price-amount");
// const pricePeriod = document.querySelector(".price-card.featured .price-period");
// toggleOptions.forEach((opt) => {
//   opt.addEventListener("click", () => {
//     toggleOptions.forEach((o) => o.classList.remove("active"));
//     opt.classList.add("active");
//     const period = opt.dataset.period;
//     if (!priceAmount || !pricePeriod) return;
//     if (period === "annual") {
//       priceAmount.textContent = priceAmount.dataset.annual;
//       pricePeriod.textContent = pricePeriod.dataset.annualLabel;
//     } else {
//       priceAmount.textContent = priceAmount.dataset.monthly;
//       pricePeriod.textContent = pricePeriod.dataset.monthlyLabel;
//     }
//   });
// });

// Simple QR code pattern (decorative — real QR generated server-side for production)
const qr = document.getElementById("qr");
if (qr) {
  const pattern = [
    1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0,
    1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1,
    1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0,
    0, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1,
    1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0,
    0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1,
    1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1,
    0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0,
  ];
  pattern.forEach((px) => {
    const d = document.createElement("div");
    d.className = "qr-pixel" + (px ? "" : " empty");
    qr.appendChild(d);
  });
}

// Nav color detection
const nav = document.getElementById("mainNav");
if (nav) {
  const darkSelectors = [".hero", ".try-it", ".trust-section", ".final-cta", ".legal-hero", ".help-hero", ".help-contact"];
  const lightSelectors = [".problem", ".feature-deep", ".pricing", ".faq", ".legal-shell", ".help-shell"];
  const darkEls = darkSelectors.map((s) => document.querySelector(s)).filter(Boolean);
  const lightEls = lightSelectors.map((s) => document.querySelector(s)).filter(Boolean);

  function updateNavColor() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    const checkY = 60;
    let currentMode = "on-dark";

    for (const el of darkEls) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= checkY && rect.bottom > checkY) {
        currentMode = "on-dark";
        nav.classList.remove("on-dark", "on-light");
        nav.classList.add(currentMode);
        return;
      }
    }
    for (const el of lightEls) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= checkY && rect.bottom > checkY) {
        currentMode = "on-light";
        break;
      }
    }

    nav.classList.remove("on-dark", "on-light");
    nav.classList.add(currentMode);
  }

  let navTicking = false;
  const onNavScroll = () => {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => {
      navTicking = false;
      updateNavColor();
    });
  };

  window.addEventListener("scroll", onNavScroll, { passive: true });
  window.addEventListener("resize", onNavScroll, { passive: true });
  updateNavColor();
}

const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
const isSmallScreen = window.matchMedia("(max-width: 768px)").matches;

// GSAP + Lenis: hero intro, scroll reveals, smooth scrolling (see motion.js).
initMotion();

// React Bits islands load only on pages that have them.
if (document.querySelector("[data-island]")) {
  import("./islands/index.jsx").then(({ mountIslands }) => mountIslands());
}

// Legal / privacy page: active-section highlighting in the sticky TOC,
// plus a mobile toggle to collapse the contents list.
// Runs regardless of motion preferences; null-guarded so it's a no-op
// on pages without a .legal-toc element (like the marketing homepage).
const toc = document.querySelector(".legal-toc");
if (toc) {
  const tocLinks = Array.from(toc.querySelectorAll(".legal-toc-list a"));
  const sectionsById = new Map();
  tocLinks.forEach((link) => {
    const id = link.getAttribute("href")?.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    if (section) sectionsById.set(section, link);
  });

  if (sectionsById.size > 0 && "IntersectionObserver" in window) {
    const tocIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = sectionsById.get(entry.target);
          if (!link) return;
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove("is-active"));
            link.classList.add("is-active");
          }
        });
      },
      {
        // Trigger when a section crosses into the upper portion of the
        // viewport — matches the reader's attention better than center.
        rootMargin: "-20% 0px -70% 0px",
        threshold: 0,
      }
    );
    sectionsById.forEach((_link, section) => tocIO.observe(section));
  }

  const tocToggle = toc.querySelector(".legal-toc-toggle");
  if (tocToggle) {
    tocToggle.addEventListener("click", () => {
      const isOpen = toc.classList.toggle("is-open");
      tocToggle.setAttribute("aria-expanded", String(isOpen));
    });
    tocLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.matchMedia("(max-width: 960px)").matches) {
          toc.classList.remove("is-open");
          tocToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }
}

// Help center: live search filter across all articles.
// Null-guarded so it's a no-op on pages without the help search input.
const helpSearch = document.getElementById("helpSearch");
if (helpSearch) {
  const clearBtn = document.getElementById("helpSearchClear");
  const emptyState = document.getElementById("helpEmpty");
  const emptyTerm = document.getElementById("helpEmptyTerm");
  const articles = Array.from(document.querySelectorAll(".help-article"));
  const categories = Array.from(document.querySelectorAll(".help-category"));

  // Pre-compute lowercase search text for each article to keep filtering fast
  // even with many articles — avoids re-reading the DOM on every keystroke.
  const index = articles.map((article) => ({
    article,
    text: (article.textContent || "").toLowerCase(),
    // Remember whether the article was manually opened before a search
    // started, so we can restore that state when the search is cleared.
    wasOpen: article.open,
  }));

  // Track which articles the search has opened vs which the user opened;
  // clearing the search should only close search-opened ones.
  const searchOpened = new WeakSet();

  const applyFilter = (rawQuery) => {
    const query = rawQuery.trim().toLowerCase();

    if (!query) {
      // Reset to initial state: show everything, close any articles we
      // forced open because of a match, leave user-opened ones alone.
      articles.forEach((article) => {
        article.hidden = false;
        article.classList.remove("is-match");
        if (searchOpened.has(article)) {
          article.open = false;
          searchOpened.delete(article);
        }
      });
      categories.forEach((cat) => { cat.hidden = false; });
      emptyState.hidden = true;
      clearBtn.hidden = true;
      return;
    }

    clearBtn.hidden = false;

    let anyMatch = false;

    index.forEach(({ article, text }) => {
      const matches = text.includes(query);
      article.hidden = !matches;
      article.classList.toggle("is-match", matches);
      if (matches) {
        anyMatch = true;
        // Auto-open matching articles so users can scan answers without
        // another click, but remember we did so for later cleanup.
        if (!article.open) {
          article.open = true;
          searchOpened.add(article);
        }
      } else if (searchOpened.has(article)) {
        article.open = false;
        searchOpened.delete(article);
      }
    });

    // Hide categories that now have no visible articles.
    categories.forEach((cat) => {
      const visibleArticles = cat.querySelectorAll(".help-article:not([hidden])");
      cat.hidden = visibleArticles.length === 0;
    });

    emptyTerm.textContent = rawQuery.trim();
    emptyState.hidden = anyMatch;
  };

  // Simple debounce so we don't thrash on every keystroke in very long lists.
  let debounce;
  helpSearch.addEventListener("input", (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => applyFilter(e.target.value), 60);
  });

  clearBtn.addEventListener("click", () => {
    helpSearch.value = "";
    applyFilter("");
    helpSearch.focus();
  });

  // Pressing Escape inside the search clears it.
  helpSearch.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && helpSearch.value) {
      e.preventDefault();
      helpSearch.value = "";
      applyFilter("");
    }
  });

  // Support deep-linking to a specific article via URL hash (e.g. /help#getting-started).
  // Scroll the target category into view after initial paint.
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      requestAnimationFrame(() => {
        if (lenis) lenis.scrollTo(target);
        else target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }
}

// Back-to-top button — appears once the user has scrolled past
// one viewport height; smooth-scrolls to the top on click (or
// jumps instantly for users who prefer reduced motion).
(() => {
  // The homepage is short enough without it; legal and help pages are long.
  if (document.querySelector(".hero")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  const threshold = () => Math.max(400, window.innerHeight * 0.6);
  let visible = false;
  let ticking = false;

  const update = () => {
    ticking = false;
    const shouldShow = window.scrollY > threshold();
    if (shouldShow !== visible) {
      visible = shouldShow;
      btn.classList.toggle("visible", shouldShow);
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();

  btn.addEventListener("click", () => {
    // Instant on phones without Lenis: iOS smooth-scroll to top often fails to
    // paint the hero and flashes the page background for a frame.
    if (!lenis && (isSmallScreen || isTouchDevice)) window.scrollTo({ top: 0, behavior: "auto" });
    else scrollToTop();
  });
})();

// SMS form handler
const smsForm = document.getElementById("sms-form");
if (smsForm) {
  smsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("phone-input");
    const phone = input.value.trim();
    if (!phone) {
      alert("Please enter a phone number.");
      return;
    }
    // Simulate sending SMS
    alert(`Download link sent to ${phone}! Check your messages.`);
    input.value = "";
  });
}
