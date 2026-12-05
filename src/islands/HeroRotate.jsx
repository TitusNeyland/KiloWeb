import RotatingText from "../components/reactbits/RotatingText.jsx";

// The service name in the hero headline. The first entry must match the word
// written in index.html, so nothing jumps when React takes over.
const WORDS = ["Netflix", "Spotify", "Disney+", "ChatGPT", "Xbox"];

export default function HeroRotate() {
  return (
    <RotatingText
      texts={WORDS}
      effect="blur"
      splitBy="characters"
      staggerDuration={0.022}
      rotationInterval={2800}
      mainClassName="hero-rotate"
    />
  );
}
