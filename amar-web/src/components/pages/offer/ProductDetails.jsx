import AdditionalServices from "./AdditionalServices";
import {
  Building2,
  Car,
  CheckCircle2,
  ChevronRight,
  HeartPulse,
  Layers,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import Modal from "./Modal";

const icons = {
  "Эд хөрөнгө": Building2,
  Хариуцлага: ShieldCheck,
  "Амь нас, эрүүл мэнд": HeartPulse,
  "Ачаа тээвэр": Truck,
  Тээвэр: Car,
  Бусад: Layers,
};
function CategoryIcon({ row }) {
  const Icon = icons[row.categories[0]] || Layers;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff1f2] text-[#e31927]">
      <Icon size={20} />
    </span>
  );
}
function ProductTitle({ row }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <CategoryIcon row={row} />
      <div>
        <h3 className="text-base font-bold">{row.name}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(row.categories.length ? row.categories : ["—"]).map((name) => (
            <span
              key={name}
              className="rounded-md bg-[#f2f4f7] px-2 py-1 text-xs font-medium text-[#475467]"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
function Facts({ row }) {
  if (!row.facts.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-4 rounded-xl bg-[#f5f6f9] p-4">
      {row.facts.map(([label, value]) => (
        <div key={label} className="last:text-[#059669]">
          <dt className="muted mb-1 text-xs">{label}</dt>
          <dd className="font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function InsuranceTable({ rows, open }) {
  return (
    <table className="hidden w-full table-fixed text-right text-[13px] lg:table">
      <thead className="bg-[#f8f9fb] text-[#667085]">
        <tr>
          <th className="w-[25%] text-left">Даатгалын нэр</th>
          <th className="w-[15%] text-left">Ангилал</th>
          {rows[0].facts.map(([label], i) => (
            <th key={label} style={{ width: ["16%", "9%", "8%", "16%"][i] }}>
              {label}
            </th>
          ))}
          <th>Дэлгэрэнгүй</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.id}
            className="cursor-pointer transition-colors hover:bg-[#fafbfc] focus-within:bg-[#fafbfc]"
            onClick={(event) => open(row, event)}
          >
            <td className="text-left">
              <div className="flex items-center gap-3 font-semibold">
                <CategoryIcon row={row} />
                {row.name}
              </div>
            </td>
            <td className="text-left text-[#475467]">
              {row.categories.join(", ") || "—"}
            </td>
            {row.facts.map(([label, value], i) => (
              <td key={label} className={i === 3 ? "font-bold" : ""}>
                {value}
              </td>
            ))}
            <td>
              <button
                aria-label={row.name + " — Дэлгэрэнгүй"}
                className="rounded-lg border border-[#e7e9ee] p-2 hover:text-[#e31927]"
              >
                <ChevronRight size={17} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function InsuranceCard({ row, open }) {
  return (
    <article
      className="panel flex cursor-pointer flex-col gap-4 p-5 transition-colors hover:border-red-200"
      onClick={(event) => open(row, event)}
    >
      <ProductTitle row={row} />
      <div className="muted flex-1">
        <p className="line-clamp-2 leading-6">
          {row.description || "Тайлбар оруулаагүй байна."}
        </p>
      </div>
      <div className="mt-auto space-y-4">
        <Facts row={row} />
        <button
          className="action w-full"
          aria-label={row.name + " — Дэлгэрэнгүй харах"}
        >
          Дэлгэрэнгүй харах <ChevronRight size={16} />
        </button>
      </div>
    </article>
  );
}
export function InsuranceDrawer({ row, onClose }) {
  return (
    <Modal label={row.name} onClose={onClose} drawer>
      {(dismiss) => (
        <div className="min-h-full space-y-6 p-5 text-sm tabular-nums sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <ProductTitle row={row} />
            <button
              aria-label="Хаах"
              className="action shrink-0"
              onClick={dismiss}
            >
              <X size={18} />
            </button>
          </div>
          <p className="whitespace-pre-line leading-6 text-[#475467]">
            {row.description || "Тайлбар оруулаагүй байна."}
          </p>
          <Facts row={row} />
          <section className="border-t border-[#e7e9ee] pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
              <CheckCircle2 size={19} className="text-[#059669]" />
              Хамрах хүрээ
            </h3>
            {row.coverage.length ? (
              <ul className="list-disc space-y-2 pl-5 leading-6 text-[#475467] marker:text-[#059669]">
                {row.coverage.map((text, i) => (
                  <li key={i}>{text}</li>
                ))}
              </ul>
            ) : (
              <p className="muted">Мэдээлэл байхгүй</p>
            )}
          </section>
          <AdditionalServices />
        </div>
      )}
    </Modal>
  );
}
