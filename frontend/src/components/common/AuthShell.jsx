import Logo from "./Logo";
import { Link } from "react-router-dom";

// Split-screen auth shell: a quiet form panel beside a brand panel that
// keeps the lime/turf identity present on every auth page.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-base">
      <div className="flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-10" />
          <h1 className="font-display text-4xl text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-ink-muted">{footer}</div>}
        </div>
      </div>

      <div className="relative hidden lg:flex lg:w-1/2 items-center justify-center overflow-hidden border-l border-base-border bg-base-surface">
        <div aria-hidden className="absolute h-[28rem] w-[28rem] rounded-full bg-accent-lime/10 blur-3xl" />
        <div className="relative max-w-md px-12 text-center">
          <p className="font-display text-5xl leading-tight text-ink">
            Every match is <span className="text-accent-lime">data</span>.
          </p>
          <p className="mt-4 text-ink-muted">
            Log it once. Watch your trends, get AI coaching, and show coaches exactly how you're
            improving.
          </p>
        </div>
      </div>
    </div>
  );
}
