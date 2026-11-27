import { cn } from '../lib/utils'

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
}

const sizes = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
}

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className,
  type,
  ...props
}) {
  return (
    <Component
      type={Component === 'button' ? type || 'button' : type}
      className={cn('btn', variants[variant], sizes[size], className)}
      {...props}
    />
  )
}
