import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const ServicesContext = createContext(null);

export function useAdditionalServices(enabled) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    axios
      .get(import.meta.env.VITE_API_URL + "/additional-services", {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error();
        const names = data
          .map((service) => service?.name?.trim())
          .filter(Boolean);
        if (!controller.signal.aborted) setResult({ attempt, names });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({ attempt, failed: true, names: [] });
      });
    return () => controller.abort();
  }, [enabled, attempt]);
  return {
    names: result?.names ?? [],
    loading: result?.attempt !== attempt,
    failed: result?.failed,
    retry: () => setAttempt((n) => n + 1),
  };
}
