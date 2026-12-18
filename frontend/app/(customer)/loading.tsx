import { ProductCardSkeleton, Skeleton } from '@/components/ui';

export default function CustomerLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-10 w-72" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <ProductCardSkeleton key={n} />
        ))}
      </div>
    </div>
  );
}
