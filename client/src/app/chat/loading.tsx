import { Skeleton } from "@/components/ui/skeleton";

export default function ChatRouteLoading() {
  return (
    <div
      role="status"
      aria-label="Loading chat"
      aria-busy="true"
      className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row"
    >
      <aside className="hidden w-72 border-r border-border p-4 md:block">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="mt-4 h-10 w-full" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="mx-auto mt-24 h-28 w-2/3 max-w-lg" />
      </main>
    </div>
  );
}
