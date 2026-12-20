export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <p className="text-sm text-red-700">{message || "Failed to load data"}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="border border-line bg-white px-3 py-1.5 text-sm text-ink hover:bg-sage"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
