// Motion layer: Lenis smooth scrolling driven by GSAP's ticker, a short hero
// intro and quiet fade-ups as sections arrive. Kept deliberately small.
// Everything is skipped for people who ask their system for reduced motion.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export let lenis = null;

const EASE = "power3.out";

export function initMotion() {
  // Tells the fallback timer in <head> that the motion script did load.
  window.__siteMotion = true;

  if (reduceMotion) {
    root.classList.remove("motion");
    return;
  }

  initLenis();
  gsap.to("nav#mainNav", { opacity: 1, duration: 0.6, ease: "power1.out" });

  // One-time entrances.
  heroIntro();
  blockReveals();
  staggerReveals();
  chatThread();
  chartsAndCalendars();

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

function heroIntro() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  gsap.set(hero.querySelector("h1"), { visibility: "visible" });
  gsap
    .timeline({ defaults: { ease: EASE, duration: 0.9 } })
    .fromTo(hero.querySelectorAll("h1, .hero-sub, .hero-cta"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, clearProps: "transform" }, 0.1)
    .fromTo(hero.querySelector(".phone-stage"), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, clearProps: "transform" }, 0.25);
}

// Blocks marked .reveal fade up once as they scroll into view.
function blockReveals() {
  document.querySelectorAll(".reveal").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: EASE,
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      }
    );
  });
}

function staggerReveals() {
  document.querySelectorAll(".reveal-stagger").forEach((group) => {
    gsap.fromTo(
      group.children,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.08,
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
