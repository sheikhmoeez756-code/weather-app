interface Props {
  label: string;
  value: string;
  sub?: string;
}

export default function StatCard({ label, value, sub }: Props) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/15">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
        {label}
      </div>
      <div className="mt-1.5 whitespace-nowrap text-[22px] font-semibold text-white">
        {value}
      </div>
      {sub && <div className="mt-0.5 h-4 text-xs text-white/60">{sub}</div>}
    </div>
  );
}
