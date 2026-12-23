# SIM Ekskul — SOT Starter Pack

1. Extract this ZIP into the root of your project/repository.
2. Open the project in VS Code/Codex.
3. Open `EXECUTION_PROMPT.md` and paste its contents into Codex.
4. Codex must execute only STEP 01 and then wait.
5. Review the result; reply `ACC, lanjut STEP 02` only if the step is correct.

The approved SOT is in `SOT/`. `AGENTS.md` is the execution contract.

Note: Current Vite documentation requires a compatible modern Node.js version; check your installed Node version before scaffolding if Codex reports a Vite engine/version error.

## Vercel Deployment
Set the Vercel project root to the repository root. `vercel.json` builds `frontend/dist` and routes the Node API from `api/[...path].js`. Add a strong `AUTH_SECRET` and the Postgres connection string as `DATABASE_URL` in Vercel Project Settings → Environment Variables. Use a TLS-enabled connection string from your PostgreSQL provider. For a demo deployment that needs the built-in admin, coach, student, and principal accounts, also set `DEMO_AUTH=true`. `/tmp` is never used for persistent production data.
