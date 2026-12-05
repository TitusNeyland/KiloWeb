import CountUp from "../components/reactbits/CountUp.jsx";

// <span data-island="countup" data-to="6" data-from="0" data-delay="1">6</span>
export default function StatCount({ to, from = "0", delay = "0", separator = "," }) {
  return (
    <CountUp
      to={Number(to)}
      from={Number(from)}
      delay={Number(delay)}
      duration={1.8}
      separator={separator}
      mode="roll"
      easing="expo"
    />
  );
}
