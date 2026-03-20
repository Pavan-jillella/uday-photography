export default function PortfolioLoading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-[980px] mx-auto text-center animate-pulse">
          <div className="h-3 bg-bg-light rounded w-24 mx-auto mb-4" />
          <div className="h-14 bg-bg-light rounded-lg w-72 mx-auto mb-5" />
          <div className="h-4 bg-bg-light rounded w-96 mx-auto" />
        </div>
      </section>

      {/* Filter bar skeleton */}
      <div className="sticky top-[56px] z-30 bg-bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex justify-center gap-2 animate-pulse">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-9 bg-bg-light rounded-full w-20" />
          ))}
        </div>
      </div>

      {/* Gallery skeleton */}
      <section className="py-16 md:py-24 px-6 bg-bg">
        <div className="max-w-[1400px] mx-auto animate-pulse">
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {[300, 400, 250, 350, 280, 320].map((h, i) => (
              <div key={i} className="bg-bg-light rounded-xl break-inside-avoid" style={{ height: h }} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
