import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  PlayCircle,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { useAuth } from '../contexts/AuthContext'
import { cn } from '../lib/utils'

const slides = [
  {
    eyebrow: 'Learn without limits',
    title: 'Upgrade Yourself, Build a Better Future',
    description:
      'Access thousands of online courses in design, programming, business and more — built by industry experts, available whenever you are.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    floating: [
      { icon: BookOpen, label: '1,200+ lessons', className: 'top-6 left-5' },
      { icon: Star, label: '4.9 learner rating', className: 'bottom-16 right-5' },
    ],
  },
  {
    eyebrow: 'Your pace, your place',
    title: 'Learn Anywhere, Anytime',
    description:
      'Short video lessons, practical exercises and downloadable resources. Pick up exactly where you left off on any device.',
    image:
      'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80',
    floating: [
      { icon: PlayCircle, label: 'HD video lessons', className: 'top-6 right-5' },
      { icon: CheckCircle2, label: 'Track your progress', className: 'bottom-16 left-5' },
    ],
  },
  {
    eyebrow: 'Show the world',
    title: 'Earn Certificates That Matter',
    description:
      'Complete a course, pass the final quiz and receive a verifiable certificate you can share with employers and clients.',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
    floating: [
      { icon: Award, label: 'Verified certificate', className: 'top-6 left-5' },
      { icon: GraduationCap, label: 'Career ready', className: 'bottom-16 right-5' },
    ],
  },
]

export default function Onboarding() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const { user } = useAuth()
  const slide = slides[index]
  const isLast = index === slides.length - 1

  const finish = () => {
    window.localStorage.setItem('edukita-onboarded', '1')
    navigate(user ? '/home' : '/login')
  }

  const next = () => {
    if (isLast) finish()
    else setIndex((current) => current + 1)
  }

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[1.05fr_1fr] dark:bg-slate-950">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute -top-24 -left-24 size-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-24 bottom-10 size-96 rounded-full bg-brand-400/20 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative my-auto max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 backdrop-blur">
            <Sparkles className="size-3.5 text-amber-300" />
            Trusted by 25,000+ learners
          </span>
          <h1 className="mt-6 text-5xl leading-[1.08] font-extrabold tracking-tight text-balance">
            Better learning,
            <br />
            better life.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/75">
            Learn practical skills from expert instructors and build the future you
            want — one lesson at a time.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { value: '1,200+', label: 'Video lessons' },
              { value: '25k+', label: 'Learners' },
              { value: '4.9/5', label: 'Average rating' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold">{stat.value}</p>
                <p className="mt-1 text-xs text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <div className="flex -space-x-2">
              {[11, 32, 47, 65].map((id) => (
                <img
                  key={id}
                  src={`https://i.pravatar.cc/80?img=${id}`}
                  alt=""
                  className="size-9 rounded-full border-2 border-brand-700 object-cover"
                />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="size-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-1 text-xs text-white/70">
                “The lessons are practical and easy to follow.”
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} EduKita. Better learning, better life.
        </p>
      </div>

      {/* Onboarding content */}
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between lg:hidden">
          <Logo />
          <button
            type="button"
            onClick={finish}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
          >
            Skip
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <div className="animate-fade-up" key={index}>
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-brand-50 shadow-soft sm:aspect-[4/3] dark:bg-slate-900">
              <img
                src={slide.image}
                alt=""
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />

              {slide.floating.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    'absolute flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-slate-800 shadow-lg backdrop-blur dark:bg-slate-900/95 dark:text-slate-100',
                    item.className
                  )}
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                    <item.icon className="size-4" />
                  </span>
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-bold tracking-[0.18em] text-brand-600 uppercase dark:text-brand-400">
                {slide.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl leading-tight font-extrabold text-balance text-slate-900 sm:text-4xl dark:text-white">
                {slide.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
                {slide.description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-1.5">
            {slides.map((item, dotIndex) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setIndex(dotIndex)}
                aria-label={`Go to slide ${dotIndex + 1}`}
                className={cn(
                  'h-2 rounded-full transition-all',
                  dotIndex === index
                    ? 'w-7 bg-brand-600'
                    : 'w-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700'
                )}
              />
            ))}
          </div>

          <div className="mt-8 space-y-3">
            <Button size="lg" className="w-full" onClick={next}>
              {isLast ? 'Get Started' : 'Continue'}
              <ArrowRight className="size-4" />
            </Button>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="link">
                Sign in
              </Link>
            </p>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
              <Users className="size-3.5" />
              Join 25,000+ learners growing with EduKita
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
