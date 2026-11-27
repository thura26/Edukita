import { useState } from 'react'
import { cn, getInitials, initialsColor } from '../lib/utils'

const sizes = {
  xs: 'size-7 text-[10px]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-16 text-lg',
  xl: 'size-24 text-2xl',
}

export default function Avatar({
  src,
  name = '',
  size = 'md',
  className,
  ring = false,
}) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full',
        sizes[size],
        !showImage && initialsColor(name || 'U'),
        ring && 'ring-4 ring-white dark:ring-slate-900',
        className
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span className="font-bold">{getInitials(name)}</span>
      )}
    </span>
  )
}
