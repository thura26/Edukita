# EduKita — Better Learning, Better Life

A responsive online-learning web app built with **React 19 + Vite + Tailwind CSS v4 + Supabase**. It includes the full learner experience (onboarding, auth, catalogue, checkout, video learning, progress, certificates) and an admin workspace for managing courses, categories, orders and students.

## Features

- **12 core screens** — onboarding, login, home, categories, course listing, course detail, course materials/player, checkout, my classes, certificate, notifications and profile.
- **Responsive layout** — mobile bottom navigation, desktop sidebar, tablet-friendly grids and a sticky mobile purchase bar.
- **Real Supabase auth** — email/password and Google OAuth, with automatic profile creation.
- **Course catalogue** — search, category filters, sorting, wishlist and cart.
- **Mock Myanmar checkout** — KBZ Pay, Wave Pay, AYA Pay and card UI. No real money moves; orders are recorded as paid in Supabase.
- **Learning experience** — video player (MP4 or YouTube), lesson completion, progress tracking and a certificate at 100%.
- **Certificates** — downloadable PNG/PDF, QR code and a public verification page at `/verify/:certificateNo`.
- **Admin panel** — dashboard with revenue chart, course/curriculum CRUD, category CRUD, order status management and student roles.
- **Dark mode**, toast notifications, loading skeletons and empty/error states throughout.
- **Demo promo code:** `EDUKITA10` (10% off).

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, React Router 7, Tailwind CSS 4, lucide-react, sonner |
| Data | Supabase (Postgres, Auth, Row Level Security) |
| Data fetching | TanStack Query 5 |
| Charts | Recharts |
| Certificates | html-to-image, jsPDF, qrcode.react |
| Build | Vite 8, oxlint |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Supabase project values:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Use the **publishable (anon) key**, never the service-role key, in a Vite app.

### 3. Set up the database

In the Supabase dashboard open **SQL Editor** and run these files in order:

1. `supabase/migration.sql` — tables, indexes, RLS policies, triggers and RPCs.
2. `supabase/seed.sql` — 9 categories, 8 instructors, 8 sample courses with 12 lessons each.

The app detects a missing schema and shows setup instructions instead of crashing.

### 4. Configure Google OAuth (optional but recommended)

1. In **Google Cloud Console** create an OAuth 2.0 Client ID (Web application).
2. Add an authorized redirect URI:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In Supabase → **Authentication → Providers → Google**, paste the Client ID and Client Secret and enable the provider.
4. In **Authentication → URL Configuration** set:
   - **Site URL:** `http://localhost:5173`
   - **Redirect URLs:** `http://localhost:5173/auth/callback` and
     `http://localhost:5173/reset-password` (add your production URLs too).

Email/password auth works without any extra setup. For local testing, you can turn off “Confirm email” in Supabase → Authentication → Providers → Email, or confirm via the email Supabase sends.

### 5. Create the admin account

The admin password is **not** stored in this repository.

1. Run the app and sign up with the admin email (or create the user in Supabase → Authentication → Users).
2. Run `supabase/set_admin.sql` in the SQL Editor.
3. Sign in again — the **Admin** entry appears in the sidebar and `/admin` becomes available.

To promote another account later, either run the SQL again with a different email or use **Admin → Students → Access** (you cannot change your own role).

### 6. Run the app

```bash
npm run dev
```

Open <http://localhost:5173>.

## Available scripts

```bash
npm run dev       # start the Vite dev server
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # run oxlint
```

## Project structure

```
src/
├── components/        # Layout, cards, form controls, states, route guards
├── contexts/          # Auth, theme and cart/wishlist stores
├── hooks/             # useDebouncedValue
├── lib/               # Supabase client, API layer, constants, helpers
├── pages/             # Learner screens
│   └── admin/         # Admin layout, dashboard and management screens
├── App.jsx            # Providers and routes
└── index.css          # Tailwind theme and design-system classes
supabase/
├── migration.sql      # Schema, RLS, triggers, RPCs
├── seed.sql           # Sample catalogue and curriculum
└── set_admin.sql      # Promote the admin account
```

## How the mock flow works

- **Checkout** calls the `purchase_course` RPC, which atomically creates a paid order, order item and enrollment, removes the course from the cart, increments the student count and adds a notification.
- **Lesson completion** writes to `lesson_progress`, then calls `recalculate_progress`; at 100% a certificate row is created automatically.
- **Certificates** are rendered in the browser and exported as PNG or PDF. The QR code points to `/verify/<certificate_no>`, which uses the `verify_certificate` RPC so verification works without exposing the certificates table.
- **Payments are simulated** — no wallet integration or card details are collected.

## Troubleshooting

- **“Database setup required” / `PGRST205`** — the schema has not been applied. Run `supabase/migration.sql` then `supabase/seed.sql`.
- **Google sign-in returns to the login page** — check the redirect URLs in Supabase and Google Cloud, and make sure `/auth/callback` is allowed.
- **Password reset link says it expired** — add `/reset-password` to the Supabase redirect URLs and request a fresh link; reset links can only be used once.
- **Admin panel redirects home** — the signed-in profile does not have `role = 'admin'`. Run `supabase/set_admin.sql`.
- **Certificate download looks blurry** — downloads use a 2× pixel ratio; use the PDF option for print.
- **No courses on the home page** — run `supabase/seed.sql`, or create a course in the admin panel.

## License

This project is provided for educational/demo purposes. Replace the sample Unsplash images, videos and content before using it commercially.
