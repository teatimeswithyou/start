import { buttonVariants } from '@/components/ui/button'
import { ThemeToggle } from './theme-toggle'
import { Link } from '@tanstack/react-router'

export const NavBar = () => {
  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <img
            src="/tanstack-circle-logo.png"
            alt="start logo"
            className="size-9"
          />
          <h1 className="text-lg font-semibold">Tanstack start</h1>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            className={buttonVariants({ variant: 'secondary' })}
            to="/login"
          >
            Login
          </Link>
          <Link className={buttonVariants()} to="/sign-up">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  )
}
