export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-sage-strong border-t-emerald" />
      {label}
    </div>
  );
}
