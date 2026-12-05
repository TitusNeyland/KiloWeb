import Aurora from "../components/reactbits/Aurora.jsx";

// Soft moving light behind the hero, in Kilo's purple and green.
export default function HeroAurora() {
  return (
    <Aurora
      colorStops={["#7c5ce8", "#c4b0f7", "#10b981"]}
      amplitude={0.8}
      blend={0.6}
      height={0.42}
      speed={0.6}
      glow={0.5}
      opacity={0.3}
      layers={2}
    />
  );
}
