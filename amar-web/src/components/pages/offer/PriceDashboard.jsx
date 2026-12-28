import { ServicesContext } from "./services";
import { useContext, useMemo, useState } from "react";
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from "recharts";
import {
  WalletCards,
  NotepadText,
  Layers,
  Download,
  Phone,
  Wallet,
  FileText,
  ChartPie,
  ReceiptText,
} from "lucide-react";
import {
  productRow,
  categoryCounts,
  formatMoney,
  compactMoney,
  distribution,
  totalPremium,
  proposalInfo,
} from "./insuranceHelpers";
import { seller } from "./issuer";
import { OfferHeader, SummaryCards } from "./Overview";
import Products from "./Products";
import Invoice from "./Invoice";
import PrintableProposal from "./PrintableProposal";

const palette = ["#E31927", "#F17B83", "#F6B0B5", "#D89D65", "#98A2B3"];

function PremiumDistribution({ rows, total }) {
  const slices = useMemo(() => distribution(rows, total), [rows, total]);
  return (
    <section className="panel flex flex-col p-5 sm:p-6">
      <h2 className="heading">
        <ChartPie />
        Хураамжийн задаргаа
      </h2>
      {!slices.length ? (
        <p className="muted m-auto py-12 text-center">
          Хураамжийн задаргаа харуулах боломжгүй байна.
        </p>
      ) : (
        <div className="mt-5 flex flex-1 flex-col items-center gap-6 sm:flex-row">
          <div className="relative size-52 max-w-full shrink-0 xl:size-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="premium"
                  nameKey="name"
                  innerRadius="70%"
                  outerRadius="98%"
                  paddingAngle={2}
                  cornerRadius={3}
                  startAngle={90}
                  endAngle={-270}
                  isAnimationActive={false}
                >
                  {slices.map((s, i) => (
                    <Cell key={i} fill={palette[i]} />
                  ))}
                </Pie>
                <Tooltip
                  position={{ x: 6, y: 65 }}
                  wrapperStyle={{ zIndex: 1 }}
                  content={({ active, payload }) => {
                    const slice = payload?.[0]?.payload;
                    return active && slice ? (
                      <div className="panel w-48 p-3 text-xs">
                        {slice.name}
                        <p className="mt-1 font-bold">
                          {formatMoney(slice.premium)} · {slice.share}
                        </p>
                      </div>
                    ) : null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <span className="muted text-xs">Нийт хураамж</span>
              <strong className="mt-1 max-w-32 text-lg tracking-tight">
                {compactMoney(total)}
              </strong>
            </div>
          </div>
          <ul className="w-full min-w-0 space-y-4">
            {slices.map((s, i) => (
              <li
                key={i}
                className="flex items-center gap-2.5 text-[13px]"
                title={formatMoney(s.premium)}
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: palette[i] }}
                />
                <span className="flex-1 text-[#475467]">{s.name}</span>
                <strong>{s.share}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ProposalInformation({ info }) {
  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="heading">
        <FileText />
        Саналын мэдээлэл
      </h2>
      <dl className="mt-4 divide-y divide-[#eef0f4]">
        {info.map(([label, value]) => (
          <div
            className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5 text-[13px] last:pb-0"
            key={label}
          >
            <dt className="muted">{label}</dt>
            <dd className="ml-auto text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
function StickySummary({ count, total, onInvoice }) {
  return (
    <aside className="sticky bottom-0 z-20 border-t border-[#e7e9ee] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_14px_#10182806]">
      <div className="wrap flex flex-wrap items-center justify-between gap-1.5 py-2.5 sm:gap-3 sm:py-3">
        <div className="flex items-center gap-3">
          <Wallet className="size-4 text-[#e31927] sm:size-5" size={21} />
          <div className="flex flex-wrap gap-x-2 sm:block">
            <p className="text-xs font-semibold sm:text-sm">
              Нийт даатгалын хураамж
            </p>
            <p className="muted text-xs">{count} бүтээгдэхүүн</p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:gap-5">
          <strong className="text-sm min-[380px]:text-base sm:text-xl">
            {formatMoney(total)}
          </strong>
          <button
            disabled={!count || total === null}
            className="action primary"
            onClick={onInvoice}
          >
            <ReceiptText className="hidden sm:block" size={17} />
            Нэхэмжлэх үүсгэх
          </button>
        </div>
      </div>
    </aside>
  );
}
export default function PriceDashboard({ organization }) {
  const [invoice, setInvoice] = useState(false);
  const services = useContext(ServicesContext);
  const offer = organization.priceOfferId;
  const rows = useMemo(
    () =>
      Array.isArray(offer?.priceOffers)
        ? offer.priceOffers
            .filter(Boolean)
            .map((item, i) => productRow(item, i))
        : [],
    [offer],
  );
  const counts = useMemo(() => categoryCounts(rows), [rows]);
  const totalFee = useMemo(() => totalPremium(rows), [rows]);
  const info = proposalInfo(organization, seller);
  return (
    <>
      <div className="wrap dashboard">
        <OfferHeader
          title="Даатгалын үнийн санал"
          subtitle="Даатгалын бүтээгдэхүүний үнийн санал"
          name={organization.name}
        >
          <div className="flex flex-wrap gap-3">
            <button
              className="action"
              disabled={!rows.length || services.loading}
              onClick={() => window.print()}
              title="Хэвлэх цонхноос PDF хэлбэрээр хадгална уу"
            >
              <Download size={16} />
              PDF татах
            </button>
            <a
              className="action primary"
              href={"tel:" + seller.phone}
              title={seller.phone}
            >
              <Phone size={16} />
              Холбоо барих
            </a>
          </div>
        </OfferHeader>
        <SummaryCards
          cards={[
            [WalletCards, "Нийт хураамж", formatMoney(totalFee)],
            [NotepadText, "Нийт бүтээгдэхүүн", rows.length],
            [Layers, "Даатгалын ангилал", counts.length],
          ]}
        />
        {totalFee === null && (
          <p role="status">
            Зарим хураамж дутуу тул нийт дүн болон нэхэмжлэх гаргах боломжгүй
            байна.
          </p>
        )}
        <div className="analysis-grid">
          <PremiumDistribution rows={rows} total={totalFee} />
          <ProposalInformation info={info} />
        </div>
        <Products rows={rows} counts={counts} />
      </div>
      <StickySummary
        count={rows.length}
        total={totalFee}
        onInvoice={() => setInvoice(true)}
      />
      {invoice ? (
        <Invoice
          rows={rows}
          organization={organization}
          total={totalFee}
          onClose={() => setInvoice(false)}
        />
      ) : (
        <PrintableProposal rows={rows} info={info} total={totalFee} />
      )}
    </>
  );
}
