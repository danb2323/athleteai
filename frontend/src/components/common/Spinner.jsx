export default function Spinner({ size = 20 }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-base-border border-t-accent-lime"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}
