import { useContext } from "react";
import { Gift } from "lucide-react";
import { ServicesContext } from "./services";

export default function AdditionalServices({ print = false }) {
  const { names, loading, failed, retry } = useContext(ServicesContext);
  return (
    <section className="mt-6 border-t border-[#e7e9ee] pt-5">
      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
        {!print && <Gift size={19} className="text-[#059669]" />}Нэмэлт
        үйлчилгээ
      </h3>
      {loading ? (
        <p role="status">Үйлчилгээ ачаалж байна…</p>
      ) : failed ? (
        <p role="alert">
          Нэмэлт үйлчилгээний жагсаалтыг татаж чадсангүй.{" "}
          {!print && (
            <button className="action" onClick={retry}>
              Дахин оролдох
            </button>
          )}
        </p>
      ) : names.length ? (
        <>
          <p className="mb-3 text-[#667085]">
            Даатгагчийн ерөнхий жагсаалт. Таны даатгалд хамаарах үйлчилгээг
            зөвлөхөөс тодруулна уу.
          </p>
          <ul className="list-disc space-y-2 pl-5 leading-6 text-[#475467] marker:text-[#059669]">
            {names.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">Мэдээлэл байхгүй</p>
      )}
    </section>
  );
}
