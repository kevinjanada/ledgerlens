import { TxListSkeleton } from "@/components/tx-list";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Next wraps page.tsx in <Suspense fallback={<Loading />}> automatically.
// Mirrors the real page's shape so nothing jumps when it loads.
export default function Loading() {
  return (
    <div className="flex flex-col flex-1 items-center font-sans bg-background text-foreground">
      <main className="flex flex-1 flex-col gap-6 w-full max-w-3xl py-12 px-4 sm:px-8">
        <Card className="w-full">
          <CardHeader>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)}
          </CardContent>
        </Card>
        <TxListSkeleton />
      </main>
    </div>
  );
}
