// Motion layer: Lenis smooth scrolling driven by GSAP's ticker, plus the GSAP
// hero intro, scroll reveals and small interactions. Everything is skipped for
// people who ask their system for reduced motion.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export let lenis = null;

const EASE = "expo.out";

export function initMotion() {
  // Tells the fallback timer in <head> that the motion script did load.
  window.__siteMotion = true;

  if (reduceMotion) {
    root.classList.remove("motion");
    return;
  }

  initLenis();
  initScrollProgress();
  gsap.fromTo("nav#mainNav", { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: EASE, clearProps: "transform" });

  // One-time entrances. They are sized for the screen the page opened on and
  // are not tied to media queries, so resizing the window never replays them.
  const desktop = window.matchMedia("(min-width: 769px)").matches;
  heroIntro(desktop);
  headlineReveals();
  blockReveals(desktop);
  staggerReveals();
  chatThread();
  chartsAndCalendars();

  // Ongoing effects switch on and off with the screen size and pointer type.
  const mm = gsap.matchMedia();
  mm.add("(min-width: 769px)", () => parallax());
  mm.add("(hover: hover) and (pointer: fine)", () => magneticButtons());

  // Late layout changes (fonts, React islands, FAQ answers opening) move
  // things down the page, so trigger positions are re-measured.
  let refreshTimer;
  new ResizeObserver(() => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
  }).observe(document.body);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function initLenis() {
  lenis = new Lenis({
    anchors: true,
    lerp: 0.1,
    wheelMultiplier: 1,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

// Thin bar under the nav that fills as you read down the page.
function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  gsap.to(bar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
  });
}

function heroIntro(desktop) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const h1 = hero.querySelector("h1");
  const rotate = h1.querySelector("[data-island='rotate']");
  const split = SplitText.create(h1, { type: "words", ignore: rotate ? "[data-island='rotate']" : undefined });
  const words = rotate ? [...split.words, rotate] : split.words;

  const tl = gsap.timeline({ defaults: { ease: EASE, duration: 1.2 } });
  gsap.set(h1, { visibility: "visible" });
  tl.fromTo(
      words,
      { yPercent: 60, opacity: 0, rotateX: -50, transformPerspective: 700, filter: "blur(10px)" },
      { yPercent: 0, opacity: 1, rotateX: 0, filter: "blur(0px)", stagger: 0.07, duration: 1.3, clearProps: "filter" },
      0.2
    )
    .fromTo(
      hero.querySelectorAll(".hero-sub, .hero-cta > *"),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.08 },
      0.55
    )
    .fromTo(
      hero.querySelector(".phone-stage"),
      { y: desktop ? 140 : 60, rotation: desktop ? 6 : 0, opacity: 0 },
      { y: 0, rotation: 0, opacity: 1, duration: 1.6 },
      0.3
    )
    .fromTo(
      hero.querySelectorAll(".float-badge"),
      { opacity: 0, filter: "blur(12px)" },
      { opacity: 1, filter: "blur(0px)", stagger: 0.15, duration: 1, clearProps: "filter" },
      1.1
    );

  // The savings ring on the phone's Home screen draws itself in, one
  // colored segment after another.
  const segs = hero.querySelectorAll(".app-ring-seg");
  if (segs.length) {
    tl.from(segs, { attr: { "stroke-dasharray": "0 100" }, duration: 1.2, stagger: 0.3, ease: "power2.out" }, 0.9);
  }
}

// Section headlines rise in word by word.
function headlineReveals() {
  document.querySelectorAll("section:not(.hero) h2").forEach((h2) => {
    if (h2.closest(".legal-shell, .help-shell")) return;
    const split = SplitText.create(h2, { type: "words" });
    gsap.fromTo(
      split.words,
      { yPercent: 70, opacity: 0, rotateX: -45, transformPerspective: 700 },
      {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 1.1,
        ease: EASE,
        stagger: 0.06,
        scrollTrigger: { trigger: h2, start: "top 85%", once: true },
      }
    );
  });
}

const VARIANTS = {
  "reveal-left": { x: -80 },
  "reveal-right": { x: 80 },
  "reveal-zoom": { scale: 0.9 },
  "reveal-rotate": { y: 60, rotation: -5 },
  "reveal-tilt": { y: 60, rotation: 4 },
};

function blockReveals(desktop) {
  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.matches("h2")) {
      gsap.set(el, { opacity: 1 });
      return;
    }
    let from = { y: 48 };
    for (const [cls, vars] of Object.entries(VARIANTS)) if (el.classList.contains(cls)) from = { ...vars };
    if (!desktop) from = { y: 28 }; // no sideways slides on phones: they can clip the edges
    gsap.fromTo(
      el,
      { opacity: 0, ...from },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 1.2,
        ease: EASE,
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      }
    );
  });
}

function staggerReveals() {
  document.querySelectorAll(".reveal-stagger").forEach((group) => {
    gsap.fromTo(
      group.children,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: EASE,
        stagger: 0.1,
        clearProps: "transform",
        scrollTrigger: { trigger: group, start: "top 85%", once: true },
      }
    );
  });
}

// The group chat plays out message by message, like it is arriving live.
function chatThread() {
  const viz = document.querySelector(".problem-viz");
  if (!viz) return;
  const msgs = viz.querySelectorAll(".chat-msg, .chat-indicator");
  gsap.fromTo(
    msgs,
    { opacity: 0, y: 24, scale: 0.92 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.7,
      ease: "back.out(1.8)",
      stagger: 0.28,
      scrollTrigger: { trigger: viz, start: "top 70%", once: true },
    }
  );
}

// Bar charts grow up from zero, and billing-day calendars pop in day by day.
function chartsAndCalendars() {
  document.querySelectorAll(".fd-bar").forEach((bar, i) => {
    gsap.from(bar, {
      scaleY: 0,
      transformOrigin: "50% 100%",
      duration: 1.1,
      delay: (i % 7) * 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: bar.closest(".fd-visual") || bar, start: "top 75%", once: true },
    });
  });
  const days = document.querySelectorAll(".fd-cal-day");
  if (days.length) {
    gsap.from(days, {
      opacity: 0,
      scale: 0.5,
      duration: 0.5,
      ease: "back.out(2)",
      stagger: { each: 0.03, grid: "auto", from: "start" },
      scrollTrigger: { trigger: days[0].closest(".fd-visual") || days[0], start: "top 75%", once: true },
    });
  }
}

function parallax() {
  const hero = document.querySelector(".hero");
  const stage = hero?.querySelector(".phone-stage");
  if (stage) {
    gsap.to(stage, {
      yPercent: 14,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    });
  }

  // The white card inside each feature visual drifts against the scroll.
  document.querySelectorAll(".fd-visual > *").forEach((card) => {
    gsap.fromTo(
      card,
      { yPercent: 10 },
      {
        yPercent: -10,
        ease: "none",
        scrollTrigger: { trigger: card.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });
}

// Store buttons lean toward the cursor and spring back when it leaves.
// Returns a cleanup so gsap.matchMedia can remove the listeners.
function magneticButtons() {
  const cleanups = [];
  document.querySelectorAll(".store-btn").forEach((btn) => {
    const xTo = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e) => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const leave = () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
    };
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      btn.removeEventListener("pointermove", move);
      btn.removeEventListener("pointerleave", leave);
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
