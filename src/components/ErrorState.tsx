interface Props {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="mx-auto my-28 max-w-md animate-fade-up rounded-3xl border border-white/20 bg-white/10 p-9 text-center text-white shadow-2xl backdrop-blur-lg">
      <div className="mb-3 text-3xl">⚠️</div>
      <div className="mb-2 text-lg font-semibold">Something went sideways</div>
      <div className="mb-6 text-[15px] leading-relaxed text-white/75">{message}</div>
      <button
        onClick={onRetry}
        className="rounded-full border border-white/30 bg-white/15 px-7 py-2.5 text-[15px] font-semibold text-white transition hover:bg-white/25"
      >
        Try again
      </button>
    </div>
  );
}
