// Homepage entry. The legal and help pages use main.js instead.
import "./site.css";
import "./phone.css";
import "./home.css";
import "./motion.css";
import { initMotion } from "./motion.js";
import { initSplitCalc } from "./splitCalc.js";

initSplitCalc();

// GSAP + Lenis: smooth scrolling, the hero entrance and scroll reveals.
initMotion();

// React Bits count-up for the savings figure on the phone.
if (document.querySelector("[data-island]")) {
  import("./islands/index.jsx").then(({ mountIslands }) => mountIslands());
}
