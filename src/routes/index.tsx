import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className="p-10">
      hello from world
      <br />
      <Link to="/about">TO about</Link>
    </div>
  )
}
