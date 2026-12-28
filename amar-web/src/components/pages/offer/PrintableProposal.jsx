import AdditionalServices from "./AdditionalServices";
import { createPortal } from "react-dom";
import logo from "../../../assets/logo.svg";
import { formatMoney } from "./insuranceHelpers";

export default function PrintableProposal({ rows, total, info }) {
  return createPortal(
    <article lang="mn" className="proposal-print">
      <style>{"@media print { @page { size:A4; margin:15mm } }"}</style>
      <header className="mb-5 flex items-center justify-between">
        <img src={logo} className="h-10" alt="AMAR" />
        <h1 className="text-xl font-bold">Даатгалын үнийн санал</h1>
      </header>
      <dl>
        {info.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[200px_1fr] gap-3">
            <dt>{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <table className="my-5 w-full table-fixed text-right tabular-nums">
        <thead>
          <tr>
            <th className="w-[30%] text-left">Даатгалын нэр</th>
            <th className="w-[23%]">Үнэлгээ</th>
            <th className="w-[11%]">Тоо</th>
            <th className="w-[12%]">Хувь</th>
            <th>Хураамж</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id}>
              <td className="text-left">
                {i + 1}. {row.name}
              </td>
              {row.facts.map(([label, value]) => (
                <td key={label}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-right text-base font-bold">
        Нийт хураамж　{formatMoney(total)}
      </p>
      {rows.map((row, i) => (
        <section className="mt-6" key={row.id}>
          <h2 className="text-base font-bold">
            {i + 1}. {row.name}
          </h2>
          <p>{row.categories.join(", ")}</p>
          <p className="whitespace-pre-line">{row.description}</p>
          {row.coverage.length > 0 && (
            <div className="mt-2">
              <h3 className="font-bold">Хамрах хүрээ</h3>
              <ul className="list-disc pl-5">
                {row.coverage.map((text, i) => (
                  <li key={i}>{text}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ))}
      <AdditionalServices print />
    </article>,
    document.body,
  );
}
