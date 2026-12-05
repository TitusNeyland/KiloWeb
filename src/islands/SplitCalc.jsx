import { useState } from "react";
import CountUp from "../components/reactbits/CountUp.jsx";

// Example plans. The monthly totals match the per-member amounts shown in the
// "Your subscriptions" card further down the page (e.g. 4 x $6.74 for Netflix).
const SERVICES = [
  { name: "Netflix Premium", short: "N", color: "#e50914", price: 26.96 },
  { name: "Spotify Family", short: "S", color: "#1db954", price: 17.0 },
  { name: "Xbox Game Pass", short: "X", color: "#107c10", price: 19.0 },
];

const FRIENDS = [
  { initial: "Y", color: "#7c5ce8", name: "You" },
  { initial: "E", color: "#fb923c", name: "Erik" },
  { initial: "Z", color: "#10b981", name: "Zeek" },
  { initial: "T", color: "#60a5fa", name: "Taylor" },
  { initial: "M", color: "#f472b6", name: "Maya" },
  { initial: "J", color: "#facc15", name: "Jordan" },
];

const MIN = 2;
const MAX = FRIENDS.length;

export default function SplitCalc() {
  const [service, setService] = useState(SERVICES[0]);
  const [people, setPeople] = useState(4);

  const share = Math.round((service.price / people) * 100) / 100;
  const saved = Math.round((service.price - share) * 100) / 100;

  return (
    <div className="split-ui">
      <div className="split-step">
        <div className="split-step-label">1. Pick a subscription</div>
        <div className="split-services" role="radiogroup" aria-label="Subscription">
          {SERVICES.map((s) => (
            <button
              key={s.name}
              type="button"
              role="radio"
              aria-checked={s === service}
              className={`split-service${s === service ? " active" : ""}`}
              onClick={() => setService(s)}
            >
              <span className="split-service-icon" style={{ background: s.color }}>{s.short}</span>
              <span className="split-service-name">{s.name}</span>
              <span className="split-service-price">${s.price.toFixed(2)}/mo</span>
            </button>
          ))}
        </div>
      </div>

      <div className="split-step">
        <div className="split-step-label">2. Who's in?</div>
        <div className="split-people">
          <button type="button" className="split-stepper" aria-label="One fewer person" disabled={people <= MIN} onClick={() => setPeople((n) => n - 1)}>
            −
          </button>
          <div className="split-avatars" aria-live="polite" aria-label={`${people} people`}>
            {FRIENDS.slice(0, people).map((f) => (
              <span key={f.name} className="split-avatar" style={{ background: f.color }} title={f.name}>
                {f.initial}
              </span>
            ))}
          </div>
          <button type="button" className="split-stepper" aria-label="One more person" disabled={people >= MAX} onClick={() => setPeople((n) => n + 1)}>
            +
          </button>
        </div>
      </div>

      <div className="split-result">
        <div>
          <div className="split-result-label">Your share</div>
          <div className="split-result-big">
            <CountUp to={share} duration={0.7} decimals={2} prefix="$" />
            <span>/mo</span>
          </div>
        </div>
        <div className="split-result-save">
          You keep <strong><CountUp to={saved} duration={0.7} decimals={2} prefix="$" /></strong> a month
          <br />
          instead of fronting the whole bill.
        </div>
      </div>
      <p className="split-note">Example prices. Even split shown.</p>
    </div>
  );
}
