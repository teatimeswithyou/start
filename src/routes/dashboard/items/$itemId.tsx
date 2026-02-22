import { getItemById } from '@/data/items'
import { createFileRoute, Link } from '@tanstack/react-router'
import { LucideArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/dashboard/items/$itemId')({
  component: RouteComponent,
  loader: ({ params }) => getItemById({ data: { id: params.itemId } }),
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/dashboard/items">
        <LucideArrowLeft className="size-8" />
      </Link>
    </div>
  )
}
