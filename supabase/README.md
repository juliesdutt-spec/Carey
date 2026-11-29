# Carey Supabase Migrations

This folder contains version-controlled PostgreSQL schema and Row Level Security (RLS) migrations for Carey.

## Migrations

1. [`migrations/20261129202554_create_profiles.sql`](./migrations/20261129202554_create_profiles.sql)
   - Creates `public.profiles` linked 1:1 to `auth.users(id)` with `ON DELETE CASCADE`.
   - Stores only non-sensitive profile metadata (`id`, `display_name`, internal `role`, `created_at`, `updated_at`). Never stores passwords or clinical records.
   - Automatically provisions a `'member'` profile on signup via `auth.users` trigger (`handle_new_user`), ignoring any client-supplied role metadata.
   - Enables RLS and grants least-privilege column permissions (`SELECT (id, display_name, created_at, updated_at)`, `INSERT (id, display_name)`, `UPDATE (display_name)` to `authenticated`; zero access to `anon` or `PUBLIC`).
   - Enforces immutability of `id`, `role`, and `created_at` from unprivileged client sessions via trigger (`handle_profile_before_update`).

## Applying Migrations

### Option A: Supabase CLI (recommended for linked projects)

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

### Option B: Supabase Dashboard SQL Editor

1. Open your Supabase project dashboard -> **SQL Editor** -> **New query**.
2. Paste the contents of [`migrations/20261129202554_create_profiles.sql`](./migrations/20261129202554_create_profiles.sql).
3. Run the query and verify `public.profiles` exists under **Table Editor** with RLS enabled.

## Auth Redirect URL Configuration

In Supabase Dashboard -> **Authentication** -> **URL Configuration**:

- Add your local URL (`http://localhost:3000/**`) and Vercel production URL (`https://<your-domain>/**`) to **Redirect URLs**, specifically allowing `/auth/confirm` and `/auth/update-password`.
