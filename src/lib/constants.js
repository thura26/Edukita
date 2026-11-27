export const PAYMENT_METHODS = [
  {
    id: 'kbzpay',
    name: 'KBZ Pay',
    description: 'Pay instantly with your KBZPay wallet',
    badge: 'KBZ',
    tone: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  },
  {
    id: 'wavepay',
    name: 'Wave Pay',
    description: 'Scan and pay with the Wave Money app',
    badge: 'Wave',
    tone: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  },
  {
    id: 'ayapay',
    name: 'AYA Pay',
    description: 'Use your AYA Pay wallet balance',
    badge: 'AYA',
    tone: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    description: 'Visa, Mastercard and JCB',
    badge: 'Card',
    tone: 'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200',
  },
]

export const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
]

export const COURSE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'popular', label: 'Popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'free', label: 'Free' },
]

export const DEMO_PROMO = {
  code: 'EDUKITA10',
  percent: 10,
}

export const SITE = {
  name: 'EduKita',
  tagline: 'Better Learning, Better Life',
  supportEmail: 'hello@edukita.app',
}
