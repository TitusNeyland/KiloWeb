// Motion layer: Lenis smooth scrolling driven by GSAP's ticker, plus the
// homepage entrance and scroll reveals. Every animation ends on the page's
// resting layout, and all of it is skipped for people who ask their system
// for reduced motion.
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

  if (document.querySelector(".lead")) {
    heroIntro();
    headlineReveals();
    blockReveals();
    phoneRing();
  } else {
    // Long legal and help pages get a reading-progress bar.
    initScrollProgress();
  }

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
    anchors: true, // the 24px gap above the target comes from scroll-padding-top in site.css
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

// Thin bar at the top of the window that fills as you read down the page.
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

// "Sharing is better." rises in word by word, the photo settles into its
// crop, then the copy, button and caption follow.
function heroIntro() {
  const lead = document.querySelector(".lead");
  const h1 = lead.querySelector("h1");
  const split = SplitText.create(h1, { type: "words" });
  gsap.set(h1, { visibility: "visible" });

  const tl = gsap.timeline({ defaults: { ease: EASE, duration: 1.2 } });
  tl.fromTo(
    split.words,
    { yPercent: 55, opacity: 0 },
    { yPercent: 0, opacity: 1, stagger: 0.08, duration: 1.3 },
    0.1
  )
    .fromTo(
      lead.querySelector("img"),
      { scale: 1.12 },
      { scale: 1, duration: 2, ease: "power3.out", clearProps: "transform" },
      0
    )
    .fromTo(
      lead.querySelectorAll(".intro p, .intro .pill"),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.08, clearProps: "transform" },
      0.45
    )
    .fromTo(
      lead.querySelector("figcaption"),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, clearProps: "transform" },
      0.8
    );
}

// Section headlines rise in word by word as they scroll into view.
function headlineReveals() {
  document.querySelectorAll("main section:not(.lead) h2").forEach((h2) => {
    const split = SplitText.create(h2, { type: "words" });
    gsap.fromTo(
      split.words,
      { yPercent: 60, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        ease: EASE,
        stagger: 0.06,
        scrollTrigger: { trigger: h2, start: "top 88%", once: true },
      }
    );
  });
}

function blockReveals() {
  document.querySelectorAll(".reveal").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: EASE,
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      }
    );
  });
}

// The savings ring on the phone's Home screen draws itself in, one colored
// segment after another, when the app preview comes into view.
function phoneRing() {
  const screen = document.querySelector(".device-scene");
  const segs = screen?.querySelectorAll(".app-ring-seg");
  if (!segs?.length) return;
  gsap.from(segs, {
    attr: { "stroke-dasharray": "0 100" },
    duration: 1.2,
    stagger: 0.3,
    ease: "power2.out",
    delay: 0.3,
    scrollTrigger: { trigger: screen, start: "top 75%", once: true },
  });
}
