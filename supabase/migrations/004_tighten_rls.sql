-- Administrator harus memiliki email terkonfirmasi di Supabase Auth.
CREATE TABLE IF NOT EXISTS admin_users (
    email TEXT PRIMARY KEY,
    added_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;

CREATE OR REPLACE FUNCTION public.is_portfolio_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER
SET search_path = ''
STABLE AS $$
    SELECT EXISTS (
      SELECT 1 FROM public.admin_users a JOIN auth.users u
        ON lower(btrim(a.email)) = lower(u.email)
      WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
    )
$$;
REVOKE EXECUTE ON FUNCTION public.is_portfolio_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_portfolio_admin() TO authenticated;

-- 3) Hapus policy tulis lama yang longgar
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can insert projects"     ON projects;
DROP POLICY IF EXISTS "Authenticated users can update projects"     ON projects;
DROP POLICY IF EXISTS "Authenticated users can delete projects"     ON projects;
DROP POLICY IF EXISTS "Authenticated users can insert certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can update certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can delete certificates" ON certificates;

-- ---------------------------------------------------------------------------
-- 4) Policy baru: hanya admin yang boleh menulis
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin can insert projects" ON public.projects;
CREATE POLICY "Admin can insert projects"
ON public.projects FOR INSERT TO authenticated
WITH CHECK (is_portfolio_admin());

DROP POLICY IF EXISTS "Admin can update projects" ON public.projects;
CREATE POLICY "Admin can update projects"
ON public.projects FOR UPDATE TO authenticated
USING (is_portfolio_admin())
WITH CHECK (is_portfolio_admin());

DROP POLICY IF EXISTS "Admin can delete projects" ON public.projects;
CREATE POLICY "Admin can delete projects"
ON public.projects FOR DELETE TO authenticated
USING (is_portfolio_admin());

DROP POLICY IF EXISTS "Admin can insert certificates" ON public.certificates;
CREATE POLICY "Admin can insert certificates"
ON public.certificates FOR INSERT TO authenticated
WITH CHECK (is_portfolio_admin());

DROP POLICY IF EXISTS "Admin can update certificates" ON public.certificates;
CREATE POLICY "Admin can update certificates"
ON public.certificates FOR UPDATE TO authenticated
USING (is_portfolio_admin())
WITH CHECK (is_portfolio_admin());

DROP POLICY IF EXISTS "Admin can delete certificates" ON public.certificates;
CREATE POLICY "Admin can delete certificates"
ON public.certificates FOR DELETE TO authenticated
USING (is_portfolio_admin());

-- Public READ tetap seperti semula (tidak diubah).
-- Pastikan masih ada:
--   "Public can view published projects" ON projects FOR SELECT USING (true);
--   "Public can view certificates"       ON certificates FOR SELECT USING (true);
