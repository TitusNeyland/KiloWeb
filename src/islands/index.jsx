// React "islands": the pages stay plain HTML, and React mounts only into the
// elements marked with data-island="name". The HTML inside each one is the
// no-JavaScript fallback, which React replaces once it loads.
import { createRoot } from "react-dom/client";

const loaders = {
  aurora: () => import("./HeroAurora.jsx"),
  rotate: () => import("./HeroRotate.jsx"),
  countup: () => import("./StatCount.jsx"),
  split: () => import("./SplitCalc.jsx"),
};

export function mountIslands(root = document) {
  root.querySelectorAll("[data-island]").forEach(async (el) => {
    const load = loaders[el.dataset.island];
    if (!load || el.dataset.mounted) return;
    el.dataset.mounted = "true";
    const { default: Island } = await load();
    createRoot(el).render(<Island {...el.dataset} />);
  });
}
