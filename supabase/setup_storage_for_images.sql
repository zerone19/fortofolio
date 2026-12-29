-- Compatibility entry point. Keep storage access restricted to portfolio admins.
-- Run migrations through 005_admin_storage.sql in order before using this check.
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets where id = 'portfolio-assets';
