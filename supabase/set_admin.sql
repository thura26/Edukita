-- ============================================================
--  EduKita — Promote the admin account
--  1. Sign up / sign in once with admin@gmail.com
--  2. Run this in Supabase → SQL Editor
-- ============================================================

do $$
declare
  v_user uuid;
begin
  select id into v_user
    from auth.users
   where lower(email) = lower('admin@gmail.com')
   limit 1;

  if v_user is null then
    raise notice 'No auth user found for admin@gmail.com. Sign up with that email first, then re-run this script.';
    return;
  end if;

  insert into public.profiles (id, full_name, role)
  values (v_user, 'EduKita Admin', 'admin')
  on conflict (id) do update set role = 'admin';

  raise notice 'admin@gmail.com is now an EduKita admin.';
end;
$$;

select id, full_name, role
  from public.profiles
 where role = 'admin';
