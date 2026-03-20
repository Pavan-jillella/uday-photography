export default function GalleryLoading() {
  return (
    <section className="min-h-screen flex items-center justify-center bg-bg">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-bg-light" />
        <div className="h-4 w-40 bg-bg-light rounded" />
        <div className="h-3 w-28 bg-bg-light rounded" />
      </div>
    </section>
  );
}
