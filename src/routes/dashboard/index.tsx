import { getSessionFn } from '@/data/session'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/')({
  component: RouteComponent,
  loader: () => {
    return getSessionFn()
  },
})

function RouteComponent() {
  const { user } = Route.useLoaderData()
  return <div>Hello {user.name}</div>
}
