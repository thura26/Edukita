import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Logo from '../components/Logo'

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 px-5 dark:bg-slate-950">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="card mt-8 p-8">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Compass className="size-7" />
          </span>
          <p className="mt-5 text-5xl font-extrabold text-slate-200 dark:text-slate-800">404</p>
          <h1 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            This page took a wrong turn
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            The page you are looking for does not exist or has moved.
          </p>
          <Link to="/home" className="btn btn-primary mt-6 w-full">
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
