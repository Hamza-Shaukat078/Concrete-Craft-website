export default function ProductSkeleton() {
  return (
    <div className="glass rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-white/8" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-white/8 rounded-lg w-3/4" />
        <div className="h-4 bg-white/8 rounded-lg w-1/3" />
        <div className="h-9 bg-white/8 rounded-xl" />
      </div>
    </div>
  );
}
