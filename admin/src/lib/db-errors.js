export function describeError(error) {
  switch (error?.code) {
    case 'PGRST202':
      return 'Admin verification is unavailable. Run the Supabase repair script.'
    case 'PGRST204':
    case 'PGRST205':
    case '42P01':
    case '42703':
      return 'The database schema is incomplete. Run the Supabase repair script.'
    case '42501':
      return 'Permission denied. Check the admin account and access policies.'
    case '23505':
      return 'This value is already in use. Check the project slug or credential ID.'
    case 'invalid_credentials':
      return 'Check your email and password.'
    case 'email_not_confirmed':
      return 'Confirm your email before signing in.'
  }
  if (/bucket not found/i.test(error?.message)) return 'Storage bucket portfolio-assets is missing.'
  if (/failed to fetch|networkerror|fetch failed/i.test(error?.message)) return 'Cannot reach Supabase. Check your connection and project URL.'
  return error?.message || 'Supabase request failed.'
}
