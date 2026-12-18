import { Skeleton } from '@/components/ui';

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 gap-4">
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-4 w-64" />
    </div>
  );
}
