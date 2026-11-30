# Komandas release - local testing

The full setup, test checklist, Claude Code prompt and launch order live in
`TESTING.md` in the **skultesapi** repo (branch `release/komandas`).

Frontend only:

```bash
git checkout release/komandas
npm ci
cp .env.local.example .env.local   # Clerk development keys, local API URL
npm run dev
```

- `/preview/komandas` renders all new screens with fixed demo data, no backend needed.
- To test on a phone: run `npm run dev -- -H 0.0.0.0`, open `http://<laptop IP>:3000`,
  and add that origin to `ALLOWED_ORIGINS` in the backend `.env`.
