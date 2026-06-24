import Spinner from "./Spinner";

export default function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-base">
      <div className="flex flex-col items-center gap-3">
        <Spinner size={32} />
        <p className="text-sm text-ink-muted">Loading AthleteAI…</p>
      </div>
    </div>
  );
}
