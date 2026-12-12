-- Run in Supabase SQL Editor as the project owner.
-- Replace the email below with the exact Google sign-in email for the admin.
-- This grants access to seller application contact details and moderation tools.

do $$
declare
  admin_email text := lower('REPLACE_WITH_ADMIN_GOOGLE_EMAIL');
begin
  if admin_email = 'replace_with_admin_google_email' then
    raise exception 'Replace the placeholder with the intended admin email first.';
  end if;

  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object('marketplace_role', 'admin')
  where lower(email) = admin_email;

  if not found then
    raise exception 'No Supabase user found for %. Sign in once with Google, then run this setup again.', admin_email;
  end if;
end;
$$;

-- Confirm the selected account has the role. Sign out and back in after the update.
select email, raw_app_meta_data ->> 'marketplace_role' as marketplace_role
from auth.users
where lower(email) = lower('REPLACE_WITH_ADMIN_GOOGLE_EMAIL');
