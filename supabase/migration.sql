-- ============================================================
--  EduKita — Database schema, RLS policies & triggers
--  Run this file in Supabase Dashboard → SQL Editor
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. TABLES
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  avatar_url  text,
  role        text not null default 'student' check (role in ('student', 'admin')),
  created_at  timestamptz not null default now()
);

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  icon        text not null default 'book',
  color       text not null default '#2563eb',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.instructors (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  title       text,
  bio         text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

create table if not exists public.courses (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null,
  slug               text not null unique,
  subtitle           text,
  description        text,
  outcomes           text[] not null default '{}',
  requirements       text[] not null default '{}',
  thumbnail_url      text,
  preview_video_url  text,
  price              integer not null default 50000,
  original_price     integer,
  level              text not null default 'Beginner',
  language           text not null default 'English',
  duration_minutes   integer not null default 0,
  lessons_count      integer not null default 0,
  rating             numeric(2, 1) not null default 4.8,
  rating_count       integer not null default 0,
  students_count     integer not null default 0,
  category_id        uuid references public.categories (id) on delete set null,
  instructor_id      uuid references public.instructors (id) on delete set null,
  is_published       boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.sections (
  id         uuid primary key default gen_random_uuid(),
  course_id  uuid not null references public.courses (id) on delete cascade,
  title      text not null,
  position   integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id               uuid primary key default gen_random_uuid(),
  course_id        uuid not null references public.courses (id) on delete cascade,
  section_id       uuid not null references public.sections (id) on delete cascade,
  title            text not null,
  video_url        text,
  duration_seconds integer not null default 0,
  position         integer not null default 0,
  is_free_preview  boolean not null default false,
  created_at       timestamptz not null default now()
);

create table if not exists public.enrollments (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  course_id    uuid not null references public.courses (id) on delete cascade,
  progress     integer not null default 0 check (progress between 0 and 100),
  enrolled_at  timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, course_id)
);

create table if not exists public.lesson_progress (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  is_completed boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  total_amount   integer not null default 0,
  payment_method text not null default 'kbzpay',
  status         text not null default 'paid' check (status in ('pending', 'paid', 'refunded', 'failed')),
  created_at     timestamptz not null default now()
);

create table if not exists public.order_items (
  id        uuid primary key default gen_random_uuid(),
  order_id  uuid not null references public.orders (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  price     integer not null default 0
);

create table if not exists public.cart_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.wishlist (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null,
  message    text,
  type       text not null default 'system' check (type in ('system', 'promo', 'course')),
  link       text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  course_id      uuid not null references public.courses (id) on delete cascade,
  certificate_no text not null unique default (
    'EDK-' || to_char(now(), 'YYYY') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  ),
  issued_at      timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  rating     integer not null check (rating between 1 and 5),
  comment    text,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- ------------------------------------------------------------
-- 2. INDEXES
-- ------------------------------------------------------------

create index if not exists courses_category_idx on public.courses (category_id);
create index if not exists courses_published_idx on public.courses (is_published);
create index if not exists sections_course_idx on public.sections (course_id, position);
create index if not exists lessons_course_idx on public.lessons (course_id);
create index if not exists lessons_section_idx on public.lessons (section_id, position);
create index if not exists enrollments_user_idx on public.enrollments (user_id);
create index if not exists lesson_progress_user_idx on public.lesson_progress (user_id);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists notifications_user_idx on public.notifications (user_id, is_read);
create index if not exists reviews_course_idx on public.reviews (course_id);

-- ------------------------------------------------------------
-- 3. HELPER FUNCTIONS
-- ------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists courses_updated_at on public.courses;
create trigger courses_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

drop trigger if exists lesson_progress_updated_at on public.lesson_progress;
create trigger lesson_progress_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- Auto-create a profile whenever a user signs up (Google or email)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, 'learner'), '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students must not be able to promote themselves through the API.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() and new.role is distinct from old.role then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Keep courses.lessons_count in sync with the curriculum
create or replace function public.sync_lesson_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_course uuid;
begin
  if tg_op = 'DELETE' then
    v_course := old.course_id;
  else
    v_course := new.course_id;
  end if;

  update public.courses
     set lessons_count = (select count(*) from public.lessons where course_id = v_course)
   where id = v_course;

  return null;
end;
$$;

drop trigger if exists lessons_sync_count on public.lessons;
create trigger lessons_sync_count
  after insert or delete on public.lessons
  for each row execute function public.sync_lesson_count();

-- Recalculate progress for the signed-in user and issue a certificate at 100%
create or replace function public.recalculate_progress(p_course_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user     uuid := auth.uid();
  v_total    integer;
  v_done     integer;
  v_progress integer;
begin
  if v_user is null then
    return 0;
  end if;

  -- Only enrolled students can move their progress or earn a certificate.
  if not exists (
    select 1 from public.enrollments
     where user_id = v_user and course_id = p_course_id
  ) then
    return 0;
  end if;

  select count(*) into v_total
    from public.lessons where course_id = p_course_id;

  select count(*) into v_done
    from public.lesson_progress lp
    join public.lessons l on l.id = lp.lesson_id
   where lp.user_id = v_user and lp.is_completed and l.course_id = p_course_id;

  v_progress := case when v_total = 0 then 0
                     else round(v_done * 100.0 / v_total) end;

  update public.enrollments
     set progress = v_progress,
         completed_at = case when v_progress >= 100 then coalesce(completed_at, now()) else null end
   where user_id = v_user and course_id = p_course_id;

  if v_progress >= 100 then
    insert into public.certificates (user_id, course_id)
    values (v_user, p_course_id)
    on conflict (user_id, course_id) do nothing;
  end if;

  return v_progress;
end;
$$;

grant execute on function public.recalculate_progress(uuid) to authenticated;

-- Public certificate verification (returns only the fields needed to verify)
create or replace function public.verify_certificate(p_no text)
returns table (
  certificate_no text,
  student_name   text,
  course_title   text,
  issued_at      timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select c.certificate_no, p.full_name, co.title, c.issued_at
    from public.certificates c
    join public.profiles p on p.id = c.user_id
    join public.courses co on co.id = c.course_id
   where upper(c.certificate_no) = upper(trim(p_no))
   limit 1;
$$;

grant execute on function public.verify_certificate(text) to anon, authenticated;

-- Mock checkout: create the order, enroll the student and notify them atomically
create or replace function public.purchase_course(
  p_course_id uuid,
  p_payment_method text,
  p_amount integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user  uuid := auth.uid();
  v_order uuid;
  v_title text;
  v_price integer;
begin
  if v_user is null then
    raise exception 'You must be signed in to enroll.';
  end if;

  select title, price into v_title, v_price
    from public.courses where id = p_course_id;

  if v_title is null then
    raise exception 'Course not found.';
  end if;

  if exists (
    select 1 from public.enrollments
     where user_id = v_user and course_id = p_course_id
  ) then
    raise exception 'You are already enrolled in this course.';
  end if;

  insert into public.orders (user_id, total_amount, payment_method, status)
  values (v_user, coalesce(p_amount, v_price), p_payment_method, 'paid')
  returning id into v_order;

  insert into public.order_items (order_id, course_id, price)
  values (v_order, p_course_id, coalesce(p_amount, v_price));

  insert into public.enrollments (user_id, course_id)
  values (v_user, p_course_id)
  on conflict (user_id, course_id) do nothing;

  delete from public.cart_items
   where user_id = v_user and course_id = p_course_id;

  insert into public.notifications (user_id, title, message, type, link)
  values (
    v_user,
    'Enrollment confirmed',
    'You are now enrolled in "' || v_title || '". Start learning today!',
    'course',
    '/learn/' || p_course_id::text
  );

  update public.courses
     set students_count = students_count + 1
   where id = p_course_id;

  return v_order;
end;
$$;

grant execute on function public.purchase_course(uuid, text, integer) to authenticated;

-- ------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.instructors    enable row level security;
alter table public.courses        enable row level security;
alter table public.sections       enable row level security;
alter table public.lessons        enable row level security;
alter table public.enrollments    enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.cart_items     enable row level security;
alter table public.wishlist       enable row level security;
alter table public.notifications  enable row level security;
alter table public.certificates   enable row level security;
alter table public.reviews        enable row level security;

-- profiles
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

-- Self-created profiles can never choose the admin role.
drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id and role = 'student');

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles: admin all" on public.profiles;
create policy "profiles: admin all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- categories
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories
  for select using (true);

drop policy if exists "categories: admin all" on public.categories;
create policy "categories: admin all" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- instructors
drop policy if exists "instructors: public read" on public.instructors;
create policy "instructors: public read" on public.instructors
  for select using (true);

drop policy if exists "instructors: admin all" on public.instructors;
create policy "instructors: admin all" on public.instructors
  for all using (public.is_admin()) with check (public.is_admin());

-- courses
drop policy if exists "courses: published read" on public.courses;
create policy "courses: published read" on public.courses
  for select using (is_published or public.is_admin());

drop policy if exists "courses: admin all" on public.courses;
create policy "courses: admin all" on public.courses
  for all using (public.is_admin()) with check (public.is_admin());

-- sections
drop policy if exists "sections: read for published" on public.sections;
create policy "sections: read for published" on public.sections
  for select using (
    exists (
      select 1 from public.courses c
      where c.id = sections.course_id and (c.is_published or public.is_admin())
    )
  );

drop policy if exists "sections: admin all" on public.sections;
create policy "sections: admin all" on public.sections
  for all using (public.is_admin()) with check (public.is_admin());

-- lessons
drop policy if exists "lessons: read for published" on public.lessons;
create policy "lessons: read for published" on public.lessons
  for select using (
    exists (
      select 1 from public.courses c
      where c.id = lessons.course_id and (c.is_published or public.is_admin())
    )
  );

drop policy if exists "lessons: admin all" on public.lessons;
create policy "lessons: admin all" on public.lessons
  for all using (public.is_admin()) with check (public.is_admin());

-- enrollments
drop policy if exists "enrollments: read own or admin" on public.enrollments;
create policy "enrollments: read own or admin" on public.enrollments
  for select using (auth.uid() = user_id or public.is_admin());

-- Enrollments are only created through public.purchase_course(), which checks
-- the course and records the order. Direct inserts are intentionally disabled.
drop policy if exists "enrollments: insert own" on public.enrollments;

-- Progress is written by public.recalculate_progress(); students must not be
-- able to set their own progress to 100% and self-issue a certificate.
drop policy if exists "enrollments: update own or admin" on public.enrollments;
drop policy if exists "enrollments: admin update" on public.enrollments;
create policy "enrollments: admin update" on public.enrollments
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "enrollments: delete own or admin" on public.enrollments;
drop policy if exists "enrollments: admin delete" on public.enrollments;
create policy "enrollments: admin delete" on public.enrollments
  for delete using (public.is_admin());

-- lesson progress
drop policy if exists "progress: own or admin" on public.lesson_progress;
create policy "progress: own or admin" on public.lesson_progress
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- orders
drop policy if exists "orders: read own or admin" on public.orders;
create policy "orders: read own or admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

-- Orders and order items are created by public.purchase_course() only.
drop policy if exists "orders: insert own" on public.orders;

drop policy if exists "orders: admin all" on public.orders;
create policy "orders: admin all" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- order items
drop policy if exists "order items: read own or admin" on public.order_items;
create policy "order items: read own or admin" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "order items: insert own" on public.order_items;

drop policy if exists "order items: admin all" on public.order_items;
create policy "order items: admin all" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- cart
drop policy if exists "cart: own" on public.cart_items;
create policy "cart: own" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- wishlist
drop policy if exists "wishlist: own" on public.wishlist;
create policy "wishlist: own" on public.wishlist
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- notifications
drop policy if exists "notifications: own" on public.notifications;
create policy "notifications: own" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "notifications: admin read" on public.notifications;
create policy "notifications: admin read" on public.notifications
  for select using (public.is_admin());

-- certificates
drop policy if exists "certificates: read own or admin" on public.certificates;
create policy "certificates: read own or admin" on public.certificates
  for select using (auth.uid() = user_id or public.is_admin());

-- A certificate can only be self-issued for a fully completed enrollment.
drop policy if exists "certificates: insert own" on public.certificates;
create policy "certificates: insert own" on public.certificates
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.enrollments e
      where e.user_id = auth.uid()
        and e.course_id = certificates.course_id
        and e.progress >= 100
    )
  );

-- reviews
drop policy if exists "reviews: public read" on public.reviews;
create policy "reviews: public read" on public.reviews
  for select using (true);

drop policy if exists "reviews: insert own" on public.reviews;
create policy "reviews: insert own" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "reviews: update own" on public.reviews;
create policy "reviews: update own" on public.reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reviews: delete own or admin" on public.reviews;
create policy "reviews: delete own or admin" on public.reviews
  for delete using (auth.uid() = user_id or public.is_admin());

-- ------------------------------------------------------------
-- 5. GRANTS
-- ------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
