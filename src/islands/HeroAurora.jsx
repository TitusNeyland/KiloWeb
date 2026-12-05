import Aurora from "../components/reactbits/Aurora.jsx";

// Soft moving light behind the hero, in Kilo's purple and green. Kept low
// so it tints the background rather than taking it over.
export default function HeroAurora() {
  return (
    <Aurora
      colorStops={["#5b3fb8", "#7c5ce8", "#0f766e"]}
      amplitude={0.7}
      blend={0.75}
      height={0.34}
      speed={0.5}
      glow={0.3}
      opacity={0.28}
      layers={2}
    />
  );
}
