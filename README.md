# Career Compass v4

Developer: Vineet Sharma

A polished, trust-first career-direction prototype for students after Class 12.

Design principles:
- Only 3 broad directions are shown to reduce decision overload.
- No fake AI accuracy claims or guaranteed outcomes.
- Matching is explainable.
- Important education facts are explicitly meant to be verified through official sources.
- Privacy-first positioning: the static prototype does not ask for name, phone, email, marks, Aadhaar, etc.


## Supabase authentication and private workspaces

The Student Career Hub uses Supabase Auth (email/password and Google OAuth) and a per-user JSON workspace.

### Required Supabase setup

1. Open the Supabase project dashboard.
2. In **SQL Editor**, run the complete contents of `supabase/schema.sql`. This creates `public.user_workspaces` and enables Row Level Security so authenticated users can read/write only rows whose `user_id = auth.uid()`.
3. In **Authentication → URL Configuration**, set the Site URL to the deployed Career Compass origin and add that origin to Redirect URLs. For local testing, add the local origin too.
4. In **Authentication → Providers → Google**, enable Google and enter the OAuth Client ID and Client Secret from Google Cloud Console. Add the Supabase callback URL shown by the provider setup to the Google OAuth client's authorised redirect URIs.
5. Keep email/password enabled. Configure email confirmation and SMTP according to your preferred production policy.

The browser uses the project's public Supabase publishable key. This key is designed for client use; the database is protected by RLS. Never put a Supabase secret or service_role key in frontend code.

### Current scope and limitations

- Student Hub records (roadmap checklist, skill checklist, college comparison entries, exam reminders, scholarship reminders and portfolio fields) are stored per authenticated Supabase user.
- Google sign-in will not work until the Google provider is enabled and its OAuth credentials and redirect URL are configured in Supabase/Google Cloud.
- Password reset and email confirmation depend on Supabase Auth email settings.
- Parent mode is currently a view/planning mode inside the signed-in account; it does not grant access to a student's data. A consent-based parent–student linking feature needs a separate relationship table and approval flow.
- Career assessment results outside the Student Hub are not yet persisted to the account.
- Run `supabase/schema.sql` before using the authenticated workspace. Without the table/policies, sign-in can succeed but workspace loading will fail.
