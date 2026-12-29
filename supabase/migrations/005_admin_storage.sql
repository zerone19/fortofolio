-- Requires 004_tighten_rls (formerly 003_tighten_rls).


drop policy if exists "Admins can view admin_users" on public.admin_users;
create policy "Admins can view admin_users" on public.admin_users
  for select to authenticated using (public.is_portfolio_admin());

revoke execute on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;
revoke all on public.admin_users from public, anon, authenticated;
grant select on public.admin_users to authenticated;
grant usage on schema public to anon, authenticated;
revoke insert, update, delete, truncate on public.projects, public.certificates from public, anon;
revoke truncate on public.projects, public.certificates from authenticated;
grant select on public.projects, public.certificates to anon, authenticated;
grant insert, update, delete on public.projects, public.certificates to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 5242880,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm','application/pdf'])
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated upload portfolio-assets" on storage.objects;
drop policy if exists "Authenticated update portfolio-assets" on storage.objects;
drop policy if exists "Authenticated delete portfolio-assets" on storage.objects;
drop policy if exists "Admin manage portfolio-assets" on storage.objects;
create policy "Admin manage portfolio-assets" on storage.objects
  for all to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-assets'
    and (storage.foldername(name))[1] in ('projects', 'certificates')
    and public.is_portfolio_admin());
notify pgrst, 'reload schema';
