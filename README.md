# EntrepreneursFactory AI

Imagine. Create. Build. Grow.

A Next.js App Router MVP with TypeScript, Tailwind CSS and locally hosted Inter. The homepage links to six guided worksheets. The dashboard counts worksheets with all three answers saved and suggests the next incomplete worksheet. Settings personalize the dashboard.

## Local development

Use Node.js 24 LTS and npm. From the project root run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No API key is needed. To verify a production build, stop the development server and run

```sh
npm run lint
npm run build
npm start
```

For a smoke test, save three answers in Idea Lab, reload, and verify the dashboard reports one completed worksheet. Change your first name in Settings and check the dashboard greeting. Repeat in a fresh mobile browser profile.

## Storage and AI

Guest saves use localStorage (efai-projects-v2). The original efai-v1 record remains intact and is read until the first new save. Guest projects are visible to anyone using this browser profile and disappear when site data is cleared. Save before navigation. Switch projects on the dashboard. Settings apply per project.

### Optional Supabase accounts

1. Use a dedicated Supabase project. For a new database only, apply supabase/migrations/202612160001_projects.sql once via SQL Editor. This enables row-level security for authenticated owners and denies anonymous access.
2. Enable email authentication and new signups. For default magic links, add the exact private preview URL ending in /dashboard to Authentication → URL Configuration → Redirect URLs. Use an authenticated browser for that preview. For manual codes instead, include the one-time code {{ .Token }} in both the Magic Link and Confirm signup email templates. Configure SMTP and rate limits before external testing.
3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_ prefix) in .env.local and in any intended hosting environment before building. Never use a service role or secret key here. Restart or rebuild. Missing configuration leaves the app in guest mode.
4. On Dashboard, sign in with an email link or code. Create a project or explicitly copy a guest project. Copies are independent. Save a worksheet and reload on another signed-in device. Verify a different account cannot access it. Sign out on shared devices. Refresh to see changes from other devices. A stale revision blocks overwrites.

There are no payment flows or AI requests.

The lazy client factory in lib/openai.ts imports server-only. When adding AI features, copy .env.example to .env.local and set OPENAI_API_KEY locally. Never commit credentials or use a NEXT_PUBLIC_ prefix. Call getOpenAI only from server code. Before enabling requests, implement authentication, server input validation, per-user usage limits, cost controls and redacted error handling. Review data sharing with users before sending worksheet content.

## Vercel deployment when authorized

1. Push the source to GitHub and import the repository in Vercel. Importing can trigger a deployment, so wait until deployment is approved.
2. Select Next.js, the repository root, Node.js 24 and the default install, build and output settings. No custom configuration is required.
3. When AI features are enabled, add OPENAI_API_KEY as a sensitive server variable for the intended environments and redeploy. Keep production credentials out of unrelated previews.
4. Verify all nine routes, navigation and saving on a protected preview before releasing to production. Preview and production domains have separate browser storage.
