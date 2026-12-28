import { ServicesContext, useAdditionalServices } from "./offer/services";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { AlertTriangle, LoaderCircle, RefreshCw } from "lucide-react";
import PriceDashboard from "./offer/PriceDashboard";
import RiskDashboard from "./offer/RiskDashboard";
import "./offer/offer.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Home() {
  const { id } = useParams();
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState(null);
  const services = useAdditionalServices(Boolean(id && API_URL));
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data } = await axios.get(
          `${API_URL}/api/v1/organizations/${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        if (!data || typeof data !== "object" || Array.isArray(data))
          throw new Error();
        if (!controller.signal.aborted)
          setResult({ id, retry, organization: data });
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({
            id,
            retry,
            error:
              error.response?.status === 404
                ? "Байгууллага олдсонгүй."
                : "Мэдээлэл татаж чадсангүй. Дахин оролдоно уу.",
          });
      }
    }
    if (id && API_URL) load();
    return () => controller.abort();
  }, [id, retry]);

  if (!id || !API_URL)
    return (
      <p role="alert" className="py-20 text-center">
        Холбоос эсвэл серверийн тохиргоо дутуу байна.
      </p>
    );
  if (result?.id !== id || result.retry !== retry)
    return (
      <div
        role="status"
        className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-[#667085]"
      >
        <LoaderCircle className="animate-spin text-[#e31927]" />
        Мэдээлэл ачаалж байна…
      </div>
    );
  const { organization, error } = result;
  const pageType = organization?.priceOfferId
    ? "price"
    : organization?.riskAssessmentId
      ? "risk"
      : null;
  return (
    <ServicesContext.Provider value={services}>
      <main
        key={id}
        lang="mn"
        className="proposal min-h-[80vh] bg-[#f5f6f9] text-sm text-[#101828] tabular-nums"
      >
        {error ? (
          <div
            className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-20 text-center"
            role="alert"
          >
            <AlertTriangle className="text-[#e31927]" />
            {error}
            <button
              className="action primary"
              onClick={() => setRetry((n) => n + 1)}
            >
              <RefreshCw size={16} />
              Дахин оролдох
            </button>
          </div>
        ) : pageType === "price" ? (
          <PriceDashboard organization={organization} />
        ) : pageType === "risk" ? (
          <RiskDashboard organization={organization} />
        ) : (
          <section className="mx-auto max-w-xl px-4 py-20 text-center">
            <h1 className="mb-3 text-2xl font-bold">
              {organization.name || "Байгууллага"}
            </h1>
            <p>
              Үнийн санал болон эрсдэлийн үнэлгээ хараахан бүртгэгдээгүй байна.
            </p>
          </section>
        )}
      </main>
    </ServicesContext.Provider>
  );
}
