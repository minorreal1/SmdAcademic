# Student accounts

The public library stays available without accounts. The endpoint is a Vercel Node function. Vite alone does not serve it. Use separate private Neon databases for preview and production. Run this migration once as database owner.

```sql
CREATE TABLE smd_users (
  id uuid PRIMARY KEY,
  username text UNIQUE NOT NULL,
  salt text NOT NULL,
  password_hash text NOT NULL,
  bookmarks jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE smd_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES smd_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX smd_sessions_exp ON smd_sessions(expires_at);
CREATE INDEX smd_sessions_uid ON smd_sessions(user_id);
CREATE TABLE smd_limits (
  bucket text PRIMARY KEY,
  hits integer NOT NULL,
  reset_at timestamptz NOT NULL
);
CREATE INDEX smd_limits_reset ON smd_limits(reset_at);
```

Set server-only variables in Vercel. Never expose via VITE_ or client build definitions.

- SMD_DATABASE_URL — Neon runtime connection with TLS. Grant SELECT, INSERT and UPDATE(bookmarks) on smd_users, SELECT/INSERT/DELETE on smd_sessions, SELECT/INSERT/UPDATE/DELETE on smd_limits. Keep these tables private.
- SMD_ORIGIN — exact HTTPS origin, no trailing slash. Only that hostname serves accounts. Use a stable alias on preview.
- SMD_ADMIN_ID — optional UUID. Register an account yourself, compare its authenticated response ID with the database record before granting access and redeploy. Never grant access based on a requested username.

Use direct Vercel edge IP headers for throttling. Configure edge request limits before public enrollment. Review student privacy, consent and retention with the school. Use pseudonyms. No email verification or self-service password recovery. Deleting a user in the database removes their bookmarks and sessions. Sessions expire after seven days. Removing SMD_ADMIN_ID disables admin access. The admin list covers the latest 100 registrations. Revocation signs out existing sessions and allows future logins.

Run `node --test tests/account.test.mjs` with development dependencies. Tests use disposable local PostgreSQL via PGlite. After building, `node tests/account.preview.mjs` runs a localhost-only test harness. Its first registration is admin for tests only. Never deploy the harness. Before release test cookies over HTTPS in separate browser profiles, expiry, two-tab conflicts, revocation and Neon connectivity.
