export default function BlogLoading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center animate-pulse">
          <div className="h-3 bg-bg-light rounded w-32 mx-auto mb-5" />
          <div className="h-12 bg-bg-light rounded-lg w-64 mx-auto mb-4" />
          <div className="h-4 bg-bg-light rounded w-80 mx-auto" />
        </div>
      </section>

      {/* Featured post skeleton */}
      <section className="bg-bg-white py-24 px-6">
        <div className="max-w-[1200px] mx-auto animate-pulse">
          <div className="h-3 bg-bg-light rounded w-20 mx-auto mb-5" />
          <div className="h-10 bg-bg-light rounded-lg w-56 mx-auto mb-16" />
          <div className="bg-bg-light rounded-xl h-[440px]" />
        </div>
      </section>

      {/* Grid skeleton */}
      <section className="bg-bg py-16 px-6">
        <div className="max-w-[1200px] mx-auto animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-bg-light rounded-xl h-80" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
