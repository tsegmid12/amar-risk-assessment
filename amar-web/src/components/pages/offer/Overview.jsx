import { ShieldCheck } from "lucide-react";

export function OfferHeader({ title, subtitle, name, children }) {
  return (
    <header>
      <p className="muted mb-4 flex items-center gap-2 text-xs font-medium">
        <ShieldCheck size={16} className="text-[#e31927]" />
        AMAR <span className="text-gray-300">/</span>
        {title}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {name || "—"}
          </h1>
          <p className="muted mt-2">{subtitle}</p>
        </div>
        {children}
      </div>
    </header>
  );
}

export function SummaryCards({ cards }) {
  const tones = [
    "bg-[#fff1f2] text-[#e31927]",
    "bg-blue-50 text-blue-600",
    "bg-emerald-50 text-[#059669]",
  ];
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1.2fr_1fr_1fr] lg:gap-5">
      {cards.map(([Icon, label, value, note], i) => (
        <div
          key={label}
          className="panel flex flex-col gap-4 p-4 first:col-span-2 first:flex-row first:items-center sm:first:col-span-1 sm:first:flex-col sm:first:items-start lg:flex-row lg:items-center lg:p-6 lg:first:flex-row lg:first:items-center"
        >
          <div className={"w-fit shrink-0 rounded-2xl p-3 " + tones[i]}>
            <Icon size={24} />
          </div>
          <div className="min-w-0">
            <p className="muted text-[13px] font-medium">{label}</p>
            <p className="mt-1 text-xl font-bold tracking-tight sm:text-2xl xl:text-[28px]">
              {value}
            </p>
            {note && <p className="muted mt-1 text-xs">{note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
