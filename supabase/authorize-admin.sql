-- Run separately in SQL Editor. Run after repair.sql for the approved account.
-- Never create a password or grant privileges to an unconfirmed account.
do $$
declare
  requested_email constant text := 'project_arona@admin.com';
  verified_email text;
begin
  select email into strict verified_email from auth.users
    where lower(email) = lower(btrim(requested_email))
      and email_confirmed_at is not null and deleted_at is null;
  insert into public.admin_users (email) values (verified_email)
    on conflict (email) do nothing;
exception
  when no_data_found then
    raise exception 'Akun belum ada atau email belum dikonfirmasi di Supabase Auth.';
end $$;

select exists (
  select 1 from public.admin_users a
  join auth.users u on lower(u.email) = lower(btrim(a.email))
  where lower(u.email) = 'project_arona@admin.com'
    and u.email_confirmed_at is not null and u.deleted_at is null
) as admin_registered;
