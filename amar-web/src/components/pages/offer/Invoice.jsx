import { useState } from "react";
import { FileCheck2, Printer, ShieldCheck, X } from "lucide-react";
import logo from "../../../assets/logo.svg";
import tamga from "../../../assets/amar-tamga.png";
import { seller, bank, accountant } from "./issuer";
import { formatMoney } from "./insuranceHelpers";
import Modal from "./Modal";
import axios from "axios";

const styles = {
  page: {
    background: "#fff",
    color: "#000",
    padding: "20mm 22mm",
    boxSizing: "border-box",
    fontFamily: "'Liberation Serif','Times New Roman',serif",
    fontSize: 15,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  logoWrap: { display: "flex", alignItems: "flex-start", gap: 12 },
  title: { fontSize: 34, margin: 0, fontWeight: 400, textAlign: "right" },
  meta: { textAlign: "right", marginTop: 10, lineHeight: 1.5 },
  parties: {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    columnGap: 16,
    marginTop: 36,
  },
  line: { margin: "0 0 18px", lineHeight: 1.4 },
  table: {
    width: "100%",
    boxSizing: "border-box",
    borderCollapse: "collapse",
    marginTop: 36,
  },
  th: {
    background: "gray",
    color: "white",
    fontWeight: 400,
    padding: "14px 10px",
    textAlign: "left",
    border: "1px solid #000",
  },
  td: {
    padding: "14px 10px",
    border: "1px solid #000",
    verticalAlign: "middle",
  },
  totals: { marginLeft: "auto", width: "50%", borderCollapse: "collapse" },
  totalLabel: {
    textAlign: "right",
    padding: "6px 12px",
    border: "1px solid #000",
  },
  totalValue: {
    textAlign: "right",
    padding: "6px 12px",
    border: "1px solid #000",
    width: "45%",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 16,
    marginTop: 80,
  },
};

export default function Invoice({ rows, organization, total, onClose }) {
  const [rd, setRd] = useState(organization.registrationNumber || "—");
  const [phone, setPhone] = useState(organization.phone || "—");
  const API_URL = import.meta.env.VITE_API_URL;

  const [issued] = useState(() => new Date());
  const buyer = {
    name: organization.name || "—",
    rd: organization.registrationNumber || "—",
    address: organization.address || "—",
    phone: organization.phone || "—",
    dueDate: new Date(issued.getTime() + 7 * 86400000).toLocaleDateString(
      "en-GB",
    ),
  };
  const issuedDate = issued.toLocaleDateString("en-GB");

  const handleUpdate = async () => {
    try{
      await axios.put(`${API_URL}/api/v1/organizations/${organization._id}`, {
        registrationNumber: rd,
        phone
      });
    }
    catch (error) {
      console.error("Failed to update organization:", error);
    }
  }

  return (
    <Modal
      id="invoice-print-root"
      label="Төлбөрийн нэхэмжлэх"
      onClose={onClose}
    >
      {(close) => (
        <>
          <style>{`
        #invoice-print-root::backdrop { background: rgb(15 23 42 / 50%); }
        @media print { #invoice-print-root::backdrop { background: transparent; } .invoice-page tr { break-inside:avoid; } }
        @media print {
          #invoice-print, #invoice-print * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body > *:not(#invoice-print-root) { display: none !important; }
          html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
          #invoice-print-root { margin: 0!important; width:100%!important; max-width:none!important; max-height:none!important; overflow:visible!important;
            position: static !important; display: block !important;
            inset: auto !important; padding: 0 !important; background: #fff !important;
          }
            
          #invoice-print {
            position: static !important; width: 100% !important; max-width: none !important;
            max-height: none !important; overflow: visible !important;
            border: none !important; box-shadow: none !important; border-radius: 0 !important;
          }
          #invoice-scroll { overflow: visible !important; }
          .invoice-page {
            padding: 0 2mm 0 0 !important;
            box-sizing: border-box !important;
            width: 100% !important;
          }
          .invoice-no-print { display: none !important; }
          @page { size: A4; margin: 10mm; }
        }
      `}</style>

          <section
            id="invoice-print"
            className="flex max-h-[96vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            {/* Хяналтын хэсэг (хэвлэхэд харагдахгүй) */}
            <div className="invoice-no-print border-b border-slate-100 bg-slate-50 px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                      <FileCheck2 size={22} className="text-red-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">
                        Төлбөрийн нэхэмжлэх
                      </h3>
                      <p className="text-xs text-slate-500">
                        Нэхэмжлэхээ хэвлэхийн тулд мэдээллээ оруулна уу
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={close}
                    aria-label="Хаах"
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Input section */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck size={16} className="text-green-600" />
                    <span className="text-sm font-semibold text-slate-700">
                      Хэрэглэгчийн мэдээлэл
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="registration"
                        className="mb-1.5 block text-xs font-semibold text-slate-600"
                      >
                        Регистрийн дугаар
                      </label>
                      <input
                        id="registration"
                        type="text"
                        placeholder="Регистрийн дугаар"
                        value={rd}
                        onChange={(e) => setRd(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="mb-1.5 block text-xs font-semibold text-slate-600"
                      >
                        Утасны дугаар
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="Утасны дугаар"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Print button */}
                <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-xs text-slate-500">
                    <span className="text-red-500">*</span> Бүх мэдээллийг
                    бөглөсний дараа хэвлэх боломжтой.
                  </p>

                  <button
                    type="button"
                    disabled={!rd|| !phone}
                    onClick={() => {window.print(); handleUpdate()}}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <Printer size={17} />
                    Нэхэмжлэх хэвлэх
                  </button>
                </div>
              </div>
            </div>

            {/* Нэхэмжлэх (дотроо scroll хийнэ) */}
            <div id="invoice-scroll" className="overflow-y-auto">
              <div
                className="invoice-page min-w-[720px] print:min-w-0"
                style={styles.page}
              >
                <div style={styles.header}>
                  <div style={styles.logoWrap}>
                    <div>
                      <img src={logo} alt="AMAR" style={{ height: 55 }} />
                    </div>
                  </div>
                  <div>
                    <h1 style={styles.title}>Нэхэмжлэх</h1>
                    <div style={styles.meta}>
                      <div>Нэхэмжилсэн огноо: {issuedDate}</div>
                    </div>
                  </div>
                </div>

                <div style={styles.parties}>
                  <div>
                    <p style={styles.line}>Нэхэмжлэгч:</p>
                    <p style={styles.line}>Байгууллагын нэр: {seller.name}</p>
                    <p style={styles.line}>РД: {seller.rd}</p>
                    <p style={styles.line}>Хаяг: {seller.address}</p>
                    <p style={styles.line}>Утас: {seller.phone}</p>
                    <p style={styles.line}>Банкны нэр: {bank.name}</p>
                    <p style={styles.line}>
                      Банкны дансны дугаар: {bank.currency} {bank.account}
                    </p>
                  </div>
                  <div></div>
                  <div>
                    <p style={styles.line}>Төлөгч:</p>
                    <p style={styles.line}>Байгууллагын нэр: {buyer.name}</p>
                    <p style={styles.line}>РД: {buyer.rd}</p>
                    <p style={styles.line}>Хаяг: {buyer.address}</p>
                    <p style={styles.line}>Утасны дугаар: {buyer.phone}</p>
                    <p style={styles.line}>
                      Төлбөр төлөх хугацаа: {buyer.dueDate}
                    </p>
                  </div>
                </div>

                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={{ ...styles.th, width: "42%" }}>
                        Гүйлгээний утга
                      </th>
                      <th style={{ ...styles.th, textAlign: "center" }}>
                        Тоо хэмжээ
                      </th>
                      <th style={{ ...styles.th, textAlign: "center" }}>
                        Нэгжийн үнэ
                      </th>
                      <th style={{ ...styles.th, textAlign: "center" }}>
                        Нийт үнэ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} style={{ height: 80 }}>
                        <td style={styles.td}>{r.name}</td>
                        <td style={{ ...styles.td, textAlign: "center" }}>
                          {r.quantity ?? "—"}
                        </td>
                        <td style={{ ...styles.td, textAlign: "center" }}>
                          {formatMoney(
                            r.quantity > 0 && r.premium !== null
                              ? r.premium / r.quantity
                              : null,
                          )}
                        </td>
                        <td style={{ ...styles.td, textAlign: "center" }}>
                          {formatMoney(r.premium)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table style={styles.totals}>
                  <tbody>
                    <tr>
                      <td style={styles.totalLabel}>Дүн</td>
                      <td style={styles.totalValue}>{formatMoney(total)}</td>
                    </tr>
                    <tr>
                      <td style={styles.totalLabel}>Нийт</td>
                      <td style={styles.totalValue}>{formatMoney(total)}</td>
                    </tr>
                  </tbody>
                </table>

                <div style={styles.footer}>
                  <span>Санхүү нягтлан бодогч:</span>
                  <img src={tamga} alt="Тамга" style={{ height: 75 }} />
                  <span>{accountant}</span>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </Modal>
  );
}
