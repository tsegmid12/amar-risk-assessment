const card = "rounded-2xl border border-gray-200 bg-white shadow-sm";

function Block({ className }) {
  return <div className={`rounded-lg bg-gray-200 motion-safe:animate-pulse ${className}`} />;
}

function Heading({ home }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex-1 space-y-3">
        <Block className="h-4 w-36" />
        <Block className="h-8 w-3/4 max-w-sm" />
        <Block className="h-4 w-full max-w-md" />
      </div>
      {home ? (
        <div className="flex gap-3">
          <Block className="h-10 w-28" />
          <Block className="h-10 w-32" />
        </div>
      ) : (
        <div className={`${card} flex items-center gap-3 p-3 sm:w-44`}>
          <Block className="size-11" />
          <Block className="h-6 w-20" />
        </div>
      )}
    </div>
  );
}

function Summary({ home }) {
  return (
    <div className={home
      ? "grid grid-cols-2 gap-4 sm:grid-cols-[1.2fr_1fr_1fr] lg:gap-5"
      : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5"}>
      {[1, 2, 3].map((i) => (
        <div key={i} className={`${card} flex flex-col gap-4 first:col-span-2 sm:first:col-span-1 ${home
          ? "p-4 first:flex-row sm:first:flex-col lg:flex-row lg:first:flex-row lg:items-center lg:p-6"
          : "p-3 sm:p-5"}`}>
          <Block className="size-11" />
          <div className="flex-1 space-y-3">
            <Block className="h-5 w-2/3" />
            <Block className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <main className="proposal min-h-[80vh] bg-[#f5f6f9]">
      <span role="status" className="sr-only">Мэдээлэл татаж байна…</span>
      <div aria-hidden="true" className="wrap dashboard">
        <Heading home />
        <Summary home />
        <div className="analysis-grid">
          <div className="panel space-y-6 p-6">
            <Block className="h-6 w-1/2" />
            <div className="mx-auto size-44 rounded-full border-[28px] border-gray-200 motion-safe:animate-pulse" />
            <Block className="mx-auto h-4 w-2/3" />
          </div>
          <div className="panel space-y-6 p-6">
            <Block className="h-6 w-2/3" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex justify-between border-b border-gray-100 pb-3">
                <Block className="h-4 w-1/3" />
                <Block className="h-4 w-2/5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export function CatalogSkeleton({ insurance = false, admin = false }) {
  return (
    <main className={`min-h-screen bg-[#f7f8fa] ${admin ? "lg:pl-65" : ""}`}>
      <span role="status" className="sr-only">
        {insurance ? "Даатгалын мэдээлэл татаж байна…" : "Нэмэлт үйлчилгээ татаж байна…"}
      </span>
      <div aria-hidden="true" className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <Heading />
        {insurance && <Summary />}
        <div className={`${card} p-4 sm:p-5`}>
          <div className="flex flex-col gap-3 md:flex-row">
            <Block className="h-12 w-full" />
            {insurance && <Block className="h-12 shrink-0 md:w-60" />}
          </div>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Block className="h-5 w-40" />
          </div>
        </div>
        {!insurance && (
          <div className="space-y-2">
            <Block className="h-6 w-56" />
            <Block className="h-4 w-full max-w-md" />
          </div>
        )}
        <div className={insurance
          ? "grid grid-cols-[repeat(auto-fit,minmax(min(100%,27rem),1fr))] gap-4 sm:gap-5"
          : "grid gap-4 md:grid-cols-2"}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={card}>
              <div className="p-4 sm:p-5">
                <div className="flex gap-3">
                  <Block className={insurance ? "size-10 sm:size-14" : "size-11"} />
                  <div className="flex-1 space-y-3">
                    <Block className="h-5 w-24" />
                    <Block className="h-5 w-3/4" />
                    {insurance && <Block className="h-4 w-full" />}
                    {insurance && <Block className="h-4 w-2/3" />}
                  </div>
                </div>
                {insurance && <Block className="mt-5 h-11" />}
              </div>
              <div className="flex justify-between border-t border-gray-100 p-4">
                <Block className="h-4 w-28" />
                <Block className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
