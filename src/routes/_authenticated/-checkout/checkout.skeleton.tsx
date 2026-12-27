import { Skeleton } from '@/shared/ui/skeleton'

export function CheckoutSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading checkout"
      className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:px-8"
    >
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-10 w-full sm:w-40 sm:self-end" />
    </section>
  )
}
