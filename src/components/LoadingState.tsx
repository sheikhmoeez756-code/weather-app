export default function LoadingState() {
  return (
    <div className="flex animate-fade-up flex-col items-center gap-5 py-36 text-white">
      <div className="h-11 w-11 animate-[spin_0.9s_linear_infinite] rounded-full border-[3px] border-white/20 border-t-white/90" />
      <div className="text-base font-medium tracking-wide text-white/80">
        Fetching the sky…
      </div>
    </div>
  );
}
