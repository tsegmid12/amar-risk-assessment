import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  ChartColumn,
  ShieldCheck,
  TrendingUp,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  Cell,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { productRow, categoryCounts } from "./insuranceHelpers";
import { OfferHeader, SummaryCards } from "./Overview";
import Products from "./Products";

const RISK_LEVELS = [
  {
    max: 30,
    label: "Бага эрсдэл",
    short: "Бага",
    color: "#059669",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    ring: "ring-emerald-100",
  },
  {
    max: 40,
    label: "Дундаж эрсдэл",
    short: "Дунд",
    color: "#EAB308",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    ring: "ring-yellow-100",
  },
  {
    max: 60,
    label: "Их эрсдэл",
    short: "Их",
    color: "#F97316",
    bg: "bg-orange-50",
    text: "text-orange-700",
    ring: "ring-orange-100",
  },
  {
    max: Infinity,
    label: "Өндөр эрсдэл",
    short: "Маш их",
    color: "#E11D48",
    bg: "bg-rose-50",
    text: "text-rose-700",
    ring: "ring-rose-100",
  },
];

const LEGEND = ["0–30 Бага", "31–40 Дунд", "41–60 Их", "61–100 Маш их"];

const getRiskLevel = (score) =>
  RISK_LEVELS.find((level) => Number(score) <= level.max) || RISK_LEVELS[0];

const empty = [];
function Recommendations({ selected }) {
  const [catalog, setCatalog] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const needsCatalog = selected.some((item) => typeof item === "string");
  // The organization endpoint can return unpopulated selectedInsurance IDs.
  useEffect(() => {
    if (!needsCatalog) return;
    const controller = new AbortController();
    axios
      .get(import.meta.env.VITE_API_URL + "/insurance-products", {
        signal: controller.signal,
      })
      .then(({ data }) => {
        const list = Array.isArray(data)
          ? data
          : (data?.products ?? data?.insurances ?? data?.data);
        if (!Array.isArray(list)) throw new Error();
        if (!controller.signal.aborted)
          setCatalog(new Map(list.filter(Boolean).map((p) => [p._id, p])));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [needsCatalog, retry]);
  const rows = useMemo(
    () =>
      selected
        .map((item) => (typeof item === "string" ? catalog?.get(item) : item))
        .filter(Boolean)
        .map((item, i) => productRow(item, i, false)),
    [selected, catalog],
  );
  const counts = useMemo(() => categoryCounts(rows), [rows]);
  if (needsCatalog && !catalog && !failed)
    return <p role="status">Бүтээгдэхүүн ачаалж байна…</p>;
  return (
    <>
      {failed && (
        <p role="alert">
          Бүтээгдэхүүний мэдээлэл татаж чадсангүй.{" "}
          <button
            className="action"
            onClick={() => {
              setFailed(false);
              setRetry((n) => n + 1);
            }}
          >
            Дахин оролдох
          </button>
        </p>
      )}
      {!failed && rows.length < selected.length && (
        <p className="muted">Зарим бүтээгдэхүүний мэдээлэл олдсонгүй.</p>
      )}
      <Products risk rows={rows} counts={counts} />
    </>
  );
}

export default function RiskDashboard({ organization }) {
  const { id } = useParams();
  const risk = organization.riskAssessmentId;
  const selected = useMemo(
    () =>
      Array.isArray(risk.selectedInsurance)
        ? risk.selectedInsurance.filter(Boolean)
        : empty,
    [risk],
  );
  const ranked = useMemo(() => {
    if (!Array.isArray(risk.risks)) return [];
    return risk.risks
      .filter(Boolean)
      .map((item, i) => ({
        id: item._id || item.id || i,
        name: item.type || item.name || "Бусад эрсдэл",
        value: Math.max(0, Math.min(100, Number(item.score) || 0)),
      }))
      .sort((a, b) => b.value - a.value);
  }, [risk]);
  const average = ranked.length
    ? Math.round(ranked.reduce((sum, r) => sum + r.value, 0) / ranked.length)
    : null;
  const highest = ranked[0];
  const highCount = ranked.filter((r) => r.value >= 61).length;
  return (
    <div className="wrap dashboard">
      <OfferHeader
        title="Даатгалын санал"
        name={risk.organizationName || organization.name}
        subtitle="Эрсдэлийн үнэлгээ, даатгалын зөвлөмж"
      />
      <SummaryCards
        cards={[
          [ShieldCheck, "Санал болгосон даатгал", selected.length],
          [
            TrendingUp,
            "Хамгийн өндөр эрсдэл",
            highest ? highest.value + " / 100" : "—",
            highest?.name,
          ],
          [
            Activity,
            "Дундаж эрсдэл",
            average === null ? "—" : average + " / 100",
            average !== null && getRiskLevel(average).label,
          ],
        ]}
      />
      <div className="analysis-grid">
        <section className="panel p-5 sm:p-6">
          <h2 className="heading">
            <ChartColumn />
            Эрсдэлийн оноо
          </h2>
          {ranked.length ? (
            <div className="my-5 max-h-96 overflow-y-auto">
              <ResponsiveContainer
                width="100%"
                height={Math.max(180, ranked.length * 44)}
              >
                <BarChart
                  data={ranked}
                  layout="vertical"
                  margin={{ left: 0, right: 14, bottom: 0, top: 5 }}
                >
                  <CartesianGrid
                    stroke="#e7e9ee"
                    horizontal={false}
                    strokeDasharray="3 4"
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={105}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    fontSize={11}
                    tickFormatter={(name) =>
                      name.length > 15 ? name.slice(0, 14) + "…" : name
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "#f5f6f9" }}
                    contentStyle={{ borderRadius: 12, maxWidth: 220 }}
                    formatter={(value) => [
                      value + " / 100",
                      getRiskLevel(value).label,
                    ]}
                  />
                  <Bar
                    dataKey="value"
                    barSize={20}
                    radius={[0, 6, 6, 0]}
                    isAnimationActive={false}
                  >
                    {ranked.map((row) => (
                      <Cell key={row.id} fill={getRiskLevel(row.value).color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted py-8">Эрсдэлийн мэдээлэл байхгүй.</p>
          )}
          <div className="flex flex-wrap gap-4 border-t border-[#e7e9ee] pt-4 text-xs">
            {RISK_LEVELS.map((level, i) => (
              <span key={level.label} className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{ background: level.color }}
                />
                {LEGEND[i]}
              </span>
            ))}
          </div>
        </section>
        <section className="panel p-5 sm:p-6">
          <h2 className="heading">Эрсдэлийн эрэмбэ</h2>
          <p className="muted mt-2">
            {ranked.length} төрлийн эрсдэл · Өндөр эрсдэлтэй {highCount}
          </p>
          <ol className="mt-5 max-h-96 space-y-4 overflow-y-auto">
            {ranked.map((row) => {
              const level = getRiskLevel(row.value);
              return (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 font-medium"
                >
                  {row.name}
                  <span
                    className={[
                      "shrink-0 rounded-lg px-2 py-1 text-xs font-semibold ring-1 ring-inset",
                      level.bg,
                      level.text,
                      level.ring,
                    ].join(" ")}
                  >
                    {row.value} · {level.short}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      <Recommendations selected={selected} />
      {selected.length > 0 && (
        <section className="panel flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="font-semibold">
            Даатгалын нэмэлт үйлчилгээтэй танилцаарай.
          </p>
          <Link to={"/" + id + "/additional"} className="action primary">
            Нэмэлт үйлчилгээ <ArrowRight size={16} />
          </Link>
        </section>
      )}
    </div>
  );
}
