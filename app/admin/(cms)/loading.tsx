export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-[1080px] px-6 py-10 md:px-8">
      <span className="sr-only">Loading content</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="h-12 w-64 rounded-[10px] bg-[#2B104314]" />
        <div className="grid gap-6 pt-14 md:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-56 rounded-2xl bg-[#2B10430A]" />
          ))}
        </div>
      </div>
    </div>
  );
}
