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
npm test
npm run build
npm start
```

For a smoke test, save three answers in Idea Lab, reload, and verify the dashboard reports one completed worksheet. Change your first name in Settings and check the dashboard greeting. Repeat in a fresh mobile browser profile.

## Storage and AI

Guest saves use localStorage (efai-projects-v2). The original efai-v1 record remains intact and is read until the first new save. Guest projects are visible to anyone using this browser profile and disappear when site data is cleared. Worksheets and settings autosave 1.5 seconds after typing stops. Use Save for immediate submission. Wait for the green confirmation before leaving. The last saved time uses the device clock at the start of the last successful write and is stored per worksheet. Older projects display it after their first new save. A failed save keeps the draft on the page. Retry temporary failures or copy the draft before reloading a conflicting project. Switch projects on the dashboard. Settings apply per project.

### Optional Supabase accounts

1. Use a dedicated Supabase project. For a new database, apply the projects and project_limits files in supabase/migrations once in filename order. For an existing database, check migration history and schema first and apply only missing migrations after a backup. This enables row-level security for authenticated owners and denies anonymous access.
2. Enable email authentication. For a private beta, disable new signups and anonymous sign-ins in Supabase and provision invited accounts separately. For default magic links, add the exact private preview URL ending in /dashboard to Authentication → URL Configuration → Redirect URLs. Use an authenticated browser for that preview. For manual codes instead, include the one-time code {{ .Token }} in both the Magic Link and Confirm signup email templates. Configure SMTP and rate limits before external testing.
3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_ prefix) in .env.local and in any intended hosting environment before building. Never use a service role or secret key here. Restart or rebuild. For private hosting set NEXT_PUBLIC_PRIVATE_BETA=true before building. This hides guest worksheets and disables account creation in the sign-in form. Missing configuration blocks workspace access in this mode. The flag is a UI control only. Protect every hostname at the hosting layer, verify existing accounts are invited, and enforce signup restrictions in Supabase. Keep the local default false to retain guest mode.
4. On Dashboard, sign in with an email link or code. Create a project or explicitly copy a guest project. Copies are independent. Save a worksheet and reload on another signed-in device. Verify a different account cannot access it. Sign out on shared devices. Refresh to see changes from other devices. A stale revision blocks overwrites.

### Business plans and saved coaching

From the dashboard select a project and expand **Business plan · Preview & download**. Guests and signed-in users can download a standalone HTML file or use Print / Save PDF. The plan compiles all six worksheets, marks missing answers and lets you exclude current coaching. Exports run in the browser without an AI request. Downloaded files may contain private information and remain on the device after sign-out or project deletion.

The server stores one timestamped response per worksheet inside project notes under a coach-prefixed key. This uses existing access policies, size limits and revision checks. No new migration is required. Changing saved answers marks previous coaching as outdated and excludes it from the plan. A revision conflict or failed save leaves the response available to copy until you navigate away. Reopening a saved response uses no quota. Feedback generated before this update was never stored and cannot be recovered from the database.

### Private AI coaching

AI is off by default. Ordinary worksheet saves never call OpenAI. When enabled, invited users can request feedback on one saved worksheet. Only its three questions and answers plus coaching instructions go to OpenAI. The latest successful response per worksheet is saved to the signed-in user's project. A new response replaces the previous one. The Responses API uses store=false, which does not guarantee zero provider retention. Review provider data handling and inform testers before enabling this feature.

1. Run npm test on Node 24. Tests simulate Supabase and OpenAI HTTP responses and use an in-memory PostgreSQL database. They require no secrets or paid requests.
2. Before a live pilot, confirm the environment is private, reconcile existing migrations by schema and name, back up the database and apply the coach_usage migration once after the project migrations. Verify account isolation with two test accounts. The quota table stores only a user ID, UTC date and count, and cascades on account deletion.
3. For an authorized pilot only, set AI_BETA_USER_IDS to a comma-separated list of up to ten confirmed Supabase user UUIDs. Set OPENAI_API_KEY only in the server secret store. Set AI_COACH_ENABLED=true on the server and NEXT_PUBLIC_SHOW_COACH=true at build time. Rebuild in the protected environment. Never expose the key or allowlist to the client.
4. Save three answers, request feedback, verify a non-invited user is blocked and confirm stale saves cannot be reviewed. The server checks the bearer token and uses the caller's database permissions. It accepts up to 6,000 total answer characters and limits gpt-4.1-mini to 450 output tokens. Each account has five attempts per UTC day across all worksheets. Provider failures count. Automatic provider retries are off.
5. Review model access and pricing, configure spending alerts and monitor usage. Request limits do not guarantee a dollar cap. Disable AI_COACH_ENABLED and restart the server to stop new requests. Hiding the button alone does not disable the endpoint.

## Vercel deployment when authorized

1. Push the source to GitHub and import the repository in Vercel. Importing can trigger a deployment, so wait until deployment is approved.
2. Select Next.js, the repository root, Node.js 24 and the default install, build and output settings. No custom configuration is required.
3. When AI features are enabled, add OPENAI_API_KEY as a sensitive server variable for the intended environments and redeploy. Keep production credentials out of unrelated previews.
4. Verify all nine routes, navigation and saving on a protected preview before releasing to production. Preview and production domains have separate browser storage.

## Account launch checklist

- Run `npm test` on Node 24 for an in-memory PostgreSQL migration test with simulated identities. Run `npm run lint` and `npm run build`. ESLint 10 currently exceeds the peer ranges of the Next configuration's React, import and JSX accessibility plugins. Recheck those ranges before upgrading.
- Review migration 002 before applying it. It allows owners to delete projects, checks answer arrays on new writes, requires changed revisions on updates and caps new projects at 50 per account. Existing rows are untouched. Review older rows for invalid answers before rollout. To change the limit, update the trigger in a new migration, the workspace message and quota test together.
- Disable anonymous Auth sign-ins. Configure the site URL, exact redirects, SMTP, signup controls and abuse limits. Keep public registration closed until private testing passes. Test with two accounts, two tabs and two devices, including expired links, stale saves and deletes, guest copying, and logout.
- Set NEXT_PUBLIC_ACCOUNT_SUPPORT_EMAIL to a monitored public mailbox before building. The signed-in dashboard opens an email request. Verify ownership through a fresh challenge to the registered address and confirm intent before an authorized operator deletes the Auth user. Never accept the sender address alone as proof. Confirm cloud rows were removed by cascade. Explain local guest storage and backup retention separately.
- Publish privacy and retention terms, assign support and incident owners, verify backup coverage and practice a restore in isolation. Monitor login failures, write errors and storage growth without logging tokens or answers. Reconcile deletion requests after restores.


### Optional autosave browser test

Use a clean local checkout without credentials, Python Playwright and Chromium. From a POSIX shell run the isolated test server below. In another terminal run `python tests/autosave.py`. The test uses a simulated account, intercepts database traffic and makes no AI requests.

```sh
NEXT_PUBLIC_SUPABASE_URL=https://test.invalid NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_test NEXT_PUBLIC_SHOW_COACH=true npm run dev -- --hostname 127.0.0.1 --port 3217
```
