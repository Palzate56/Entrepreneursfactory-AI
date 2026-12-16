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

The explicit Save buttons write plain text to localStorage under efai-v1 on the current origin. Unsaved changes are lost on navigation. Clearing site data removes saved work. Anyone using the same browser profile can see it. Avoid sensitive information. There are no accounts, cloud backups, payment flows or AI requests.

The lazy client factory in lib/openai.ts imports server-only. When adding AI features, copy .env.example to .env.local and set OPENAI_API_KEY locally. Never commit credentials or use a NEXT_PUBLIC_ prefix. Call getOpenAI only from server code. Before enabling requests, implement authentication, server input validation, per-user usage limits, cost controls and redacted error handling. Review data sharing with users before sending worksheet content.

## Vercel deployment when authorized

1. Push the source to GitHub and import the repository in Vercel. Importing can trigger a deployment, so wait until deployment is approved.
2. Select Next.js, the repository root, Node.js 24 and the default install, build and output settings. No custom configuration is required.
3. When AI features are enabled, add OPENAI_API_KEY as a sensitive server variable for the intended environments and redeploy. Keep production credentials out of unrelated previews.
4. Verify all nine routes, navigation and saving on a protected preview before releasing to production. Preview and production domains have separate browser storage.
