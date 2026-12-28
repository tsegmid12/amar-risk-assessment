const currency = new Intl.NumberFormat("mn-MN", { maximumFractionDigits: 2 });
const precise = new Intl.NumberFormat("mn-MN", { maximumFractionDigits: 12 });
const compact = new Intl.NumberFormat("mn-MN", {
  maximumFractionDigits: 1,
});
const numeric = (value) =>
  (typeof value === "number" || (typeof value === "string" && value.trim())) &&
  Number.isFinite(Number(value))
    ? Number(value)
    : null;
export const formatMoney = (value) =>
  numeric(value) === null ? "—" : currency.format(value) + " ₮";
// Chromium can fall back to English compact suffixes for mn-MN.
export function compactMoney(value) {
  if (numeric(value) === null) return "—";
  const units = [
    [1e12, "их наяд"],
    [1e9, "тэрбум"],
    [1e6, "сая"],
    [1e3, "мянга"],
  ];
  const unit = units.find(([scale]) => Math.abs(value) >= scale);
  return unit
    ? compact.format(value / unit[0]) + " " + unit[1] + " ₮"
    : formatMoney(value);
}
export const toLines = (value) =>
  [value].flat().flatMap((entry) => {
    const text = typeof entry === "string" ? entry : entry?.name;
    return typeof text === "string"
      ? text
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
      : [];
  });

export function productRow(item, index, priced = true) {
  const product = priced ? item.insuranceId : item;
  const categories = [...new Set(toLines(product?.category))];
  const rate = numeric(item.feePercentage);
  const quantity = numeric(item.quantity);
  const premium = numeric(item.feeAmount);
  return {
    id: item._id ?? index,
    name: product?.name?.replaceAll("\u200B", "").trim() || "Нэр тодорхойгүй",
    categories,
    description: product?.description?.trim() || "",
    coverage: toLines(product?.coverage),
    premium,
    quantity,
    facts: priced
      ? [
          ["Үнэлгээ", formatMoney(item.valuation)],
          ["Тоо хэмжээ", quantity === null ? "—" : precise.format(quantity)],
          ["Хувь", rate === null ? "—" : precise.format(rate) + "%"],
          ["Хураамж", formatMoney(premium)],
        ]
      : [],
  };
}
// The admin form already includes quantity in feeAmount, including manual quotes.
export function totalPremium(rows) {
  if (rows.some((row) => row.premium === null)) return null;
  return rows.reduce((total, row) => total + row.premium, 0);
}
export function distribution(rows, total) {
  if (!(total > 0) || rows.some((r) => r.premium < 0)) return [];
  const sorted = rows
    .filter((r) => r.premium > 0)
    .sort((a, b) => b.premium - a.premium);
  const slices = sorted.slice(0, 4);
  if (sorted.length > 4)
    slices.push({ name: "Бусад", premium: totalPremium(sorted.slice(4)) });
  return slices.map(({ name, premium }) => ({
    name,
    premium,
    share:
      premium / total < 0.001
        ? "<0.1%"
        : currency.format(Math.round((premium / total) * 1000) / 10) + "%",
  }));
}
export function categoryCounts(rows) {
  const counts = new Map();
  for (const row of rows)
    for (const category of row.categories)
      counts.set(category, (counts.get(category) || 0) + 1);
  return [...counts];
}
export function matchProducts(rows, term, category, sort) {
  const query = term.replaceAll("\u200B", "").trim().toLocaleLowerCase("mn");
  const matches = rows.filter(
    (row) =>
      (category === "Бүгд" || row.categories.includes(category)) &&
      row.name.toLocaleLowerCase("mn").includes(query),
  );
  if (sort === "name")
    matches.sort((a, b) => a.name.localeCompare(b.name, "mn"));
  if (sort === "asc" || sort === "desc")
    matches.sort((a, b) => {
      if (a.premium === null || b.premium === null)
        return Number(a.premium === null) - Number(b.premium === null);
      return (a.premium - b.premium) * (sort === "asc" ? 1 : -1);
    });
  return matches;
}
export function proposalInfo(org, seller) {
  const date = org.priceOfferId.createdAt;
  const issued =
    date && Number.isFinite(Date.parse(date))
      ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ulaanbaatar" })
          .format(new Date(date))
          .replaceAll("-", ".")
      : "—";
  return [
    ["Хүлээн авагч байгууллага", org.name || "—"],
    ["Саналын дугаар", "—"],
    ["Үүсгэсэн огноо", issued],
    ["Хүчинтэй хугацаа", "—"],
    ["Даатгагч", seller.name],
    ["Байгууллагын хаяг", org.address || "—"],
  ];
}
