import {
  BookOpen,
  Briefcase,
  Camera,
  Code2,
  GraduationCap,
  Languages,
  Megaphone,
  Music,
  Palette,
  Sprout,
} from 'lucide-react'
import { cn } from '../lib/utils'

const icons = {
  palette: Palette,
  code: Code2,
  megaphone: Megaphone,
  briefcase: Briefcase,
  graduation: GraduationCap,
  sprout: Sprout,
  camera: Camera,
  music: Music,
  languages: Languages,
  book: BookOpen,
}

const sizes = {
  sm: 'size-8 rounded-lg',
  md: 'size-11 rounded-xl',
  lg: 'size-14 rounded-2xl',
}

const iconSizes = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-7',
}

export default function CategoryIcon({
  icon = 'book',
  color = '#2563eb',
  size = 'md',
  className,
}) {
  const Icon = icons[icon] || BookOpen

  return (
    <span
      className={cn('grid shrink-0 place-items-center', sizes[size], className)}
      style={{ backgroundColor: `${color}18`, color }}
    >
      <Icon className={iconSizes[size]} strokeWidth={2} />
    </span>
  )
}
