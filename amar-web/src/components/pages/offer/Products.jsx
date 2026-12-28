import { useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Building2,
  Car,
  HeartPulse,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
} from "lucide-react";
import { matchProducts } from "./insuranceHelpers";
import {
  InsuranceTable,
  InsuranceCard,
  InsuranceDrawer,
} from "./ProductDetails";

import OfferDropdown from "./OfferDropdown";

const categoryIcons = {
  "Эд хөрөнгө": Building2,
  Хариуцлага: ShieldCheck,
  "Амь нас, эрүүл мэнд": HeartPulse,
  "Ачаа тээвэр": Truck,
  Тээвэр: Car,
};
const sortOptions = [
  { value: "default", label: "Эрэмбэлэх", icon: Layers },
  { value: "desc", label: "Хураамж буурахаар", icon: ArrowDownWideNarrow },
  { value: "asc", label: "Хураамж өсөхөөр", icon: ArrowUpNarrowWide },
  { value: "name", label: "Нэрээр (А–Я)", icon: ArrowDownAZ },
];

const pageSize = 10;
function InsuranceFilters({
  risk,
  counts,
  searchTerm,
  onSearch,
  sortBy,
  onSort,
  viewMode,
  onView,
  activeCategory,
  onCategory,
}) {
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="heading w-full">
          {risk
            ? "Эрсдэлийг хамгаалах даатгалууд"
            : "Санал болгож буй даатгалууд"}
        </h2>
        <label className="action h-12 w-full sm:flex-1 sm:basis-56">
          <Search size={17} className="muted" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearch(e.target.value)}
            className="min-w-0 flex-1 font-normal focus-visible:outline-none!"
            aria-label="Бүтээгдэхүүн хайх"
            placeholder="Бүтээгдэхүүн хайх…"
          />
        </label>
        <OfferDropdown
          label="Ангилал"
          icon={SlidersHorizontal}
          value={activeCategory}
          onChange={onCategory}
          options={counts.map(([name, count]) => ({
            value: name,
            label: name,
            count,
            icon: categoryIcons[name] || Layers,
          }))}
        />
        <OfferDropdown
          label="Эрэмбэлэх"
          icon={ArrowUpDown}
          value={sortBy}
          onChange={onSort}
          options={risk ? sortOptions.filter(({value}) => value === "default" || value === "name") : sortOptions}
        />
        {!risk && (
          <div className="hidden rounded-xl bg-[#f2f4f7] p-1 lg:flex">
            {[
              ["table", List, "Хүснэгтээр"],
              ["grid", LayoutGrid, "Картаар"],
            ].map(([mode, Icon, label]) => (
              <button
                key={mode}
                className="rounded-lg px-3 py-2 text-[#667085] aria-pressed:bg-white aria-pressed:text-[#e31927] aria-pressed:shadow-sm"
                aria-pressed={viewMode === mode}
                aria-label={label}
                title={label}
                onClick={() => onView(mode)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function Pagination({ count, currentPage, onPage }) {
  const pages = Math.ceil(count / pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e9ee] p-4 text-[13px] sm:px-6">
      <span aria-live="polite" className="muted">
        {count} бүтээгдэхүүнээс {(currentPage - 1) * pageSize + 1}–
        {Math.min(count, currentPage * pageSize)}
      </span>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <button
            className="action"
            aria-label="Өмнөх хуудас"
            disabled={currentPage === 1}
            onClick={() => onPage(currentPage - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          {currentPage} / {pages}
          <button
            className="action"
            aria-label="Дараах хуудас"
            disabled={currentPage === pages}
            onClick={() => onPage(currentPage + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
export default function Products({ rows, counts, risk = false }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("Бүгд");
  const [viewMode, setViewMode] = useState("table");
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const section = useRef(null);
  const filtered = useMemo(
    () => matchProducts(rows, searchTerm, activeCategory, sortBy),
    [rows, searchTerm, activeCategory, sortBy],
  );
  const visible = useMemo(
    () => filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filtered, currentPage],
  );
  const categories = useMemo(
    () => [["Бүгд", rows.length], ...counts],
    [rows, counts],
  );
  const change = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };
  function open(row, event) {
    event.currentTarget.querySelector("button").focus({ preventScroll: true });
    setSelectedProduct(row);
  }
  function paginate(page) {
    setCurrentPage(page);
    section.current.focus({ preventScroll: true });
    section.current.scrollIntoView();
  }
  const table = !risk && viewMode === "table";
  if (!rows.length)
    return (
      <p className="panel muted p-10 text-center">
        Одоогоор бүтээгдэхүүн бүртгэгдээгүй байна.
      </p>
    );
  return (
    <section
      tabIndex={-1}
      ref={section}
      className="panel scroll-mt-24 focus-visible:outline-none!"
    >
      <InsuranceFilters
        {...{ risk, searchTerm, activeCategory, sortBy, viewMode }}
        counts={categories}
        onSearch={change(setSearchTerm)}
        onCategory={change(setActiveCategory)}
        onSort={change(setSortBy)}
        onView={setViewMode}
      />
      {visible.length ? (
        <>
          {table && <InsuranceTable rows={visible} open={open} />}
          <div
            className={
              "grid auto-rows-fr gap-4 px-4 pb-5 sm:px-6 md:grid-cols-2 " +
              (table ? "lg:hidden" : "")
            }
          >
            {visible.map((row) => (
              <InsuranceCard row={row} open={open} key={row.id} />
            ))}
          </div>
          <Pagination
            count={filtered.length}
            currentPage={currentPage}
            onPage={paginate}
          />
        </>
      ) : (
        <div role="status" className="p-8 text-center">
          Тохирох бүтээгдэхүүн олдсонгүй.{" "}
          <button
            className="font-semibold text-[#c51624]"
            onClick={() => {
              setSearchTerm("");
              setActiveCategory("Бүгд");
              setCurrentPage(1);
            }}
          >
            Шүүлтүүр арилгах
          </button>
        </div>
      )}
      {selectedProduct && (
        <InsuranceDrawer
          row={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </section>
  );
}
