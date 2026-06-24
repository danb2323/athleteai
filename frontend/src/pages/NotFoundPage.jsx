import { Link } from "react-router-dom";
import Logo from "../components/common/Logo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base px-6 text-center">
      <Logo />
      <p className="font-display text-8xl text-accent-lime">404</p>
      <p className="text-ink-muted">That page is offside — we couldn't find it.</p>
      <Link to="/dashboard" className="btn-primary">Back to dashboard</Link>
    </div>
  );
}
