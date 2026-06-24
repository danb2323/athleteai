import { Link } from "react-router-dom";

// Wordmark mixing the display face (condensed, athletic) with a lime
// "AI" accent — the signature element repeated across nav and auth pages.
export default function Logo({ to = "/", className = "" }) {
  return (
    <Link to={to} className={`inline-flex items-baseline gap-0.5 select-none ${className}`}>
      <span className="font-display text-2xl tracking-wide text-ink">ATHLETE</span>
      <span className="font-display text-2xl tracking-wide text-accent-lime">AI</span>
    </Link>
  );
}
