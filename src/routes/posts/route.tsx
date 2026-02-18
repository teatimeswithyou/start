import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/posts')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mt-10 ml-5 mr-5">
      Hello "/posts"!
      <Outlet />
    </div>
  )
}
