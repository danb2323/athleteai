import { Link } from "react-router-dom";
import Logo from "../components/common/Logo";

// Hero thesis: lead with the product's core promise as a bold condensed
// headline over a dark "night match" backdrop, with the lime accent doing
// the heavy lifting. Avoids the generic big-number-stat hero.
const FEATURES = [
  {
    title: "Track every match",
    body: "Log goals, assists, passing accuracy, tackles and minutes in seconds. Your season builds itself.",
  },
  {
    title: "See what's improving",
    body: "Regression-based trend lines turn raw match logs into a clear improving / declining read on each skill.",
  },
  {
    title: "Coach AI in your corner",
    body: "Ask for a training plan or a performance breakdown. Answers are grounded in your real statistics, not generic tips.",
  },
  {
    title: "Built for teams",
    body: "Coaches compare players, view team form, and export reports. Athletes own their data.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-base text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-ink-muted hover:text-ink">
            Log in
          </Link>
          <Link to="/register" className="btn-primary text-sm">
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-accent-lime/10 blur-3xl"
        />
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-accent-lime">
          For student-athletes
        </p>
        <h1 className="max-w-3xl font-display text-6xl leading-[0.95] tracking-tight md:text-8xl">
          Train smarter.
          <br />
          <span className="text-accent-lime">Prove it with data.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink-muted">
          AthleteAI turns your match logs into performance insights and pairs you with an AI coach
          that actually knows your numbers.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/register" className="btn-primary">
            Create your free account
          </Link>
          <Link to="/login" className="btn-secondary">
            I already have an account
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-2">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card transition-colors hover:border-accent-lime/30">
              <span className="font-mono text-sm text-ink-faint">0{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl">{f.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-base-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink-faint md:flex-row">
          <Logo />
          <p>Built as a full-stack portfolio project · {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
