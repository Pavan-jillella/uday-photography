export default function AdminLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-bg-light rounded-lg w-48 mb-2" />
      <div className="h-4 bg-bg-light rounded-lg w-72 mb-10" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-border p-5 h-32" />
        ))}
      </div>

      <div className="bg-white rounded-xl border border-border p-6 h-48" />
    </div>
  );
}
