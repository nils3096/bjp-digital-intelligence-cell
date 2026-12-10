# BJP Digital Intelligence Cell

Vite + React desk app.

## Local development

```bash
npm install
npm run dev
```

## Host on GitHub Pages (free)

This repo includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Each push to **`main`** builds and deploys the site.

### One-time setup

1. Create a new repository on [GitHub](https://github.com/new) (public or private).
2. Install [Git for Windows](https://git-scm.com/download/win) if needed.
3. From this folder, push the code (replace `YOUR_USER` and `YOUR_REPO`):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
   git push -u origin main
   ```

4. On GitHub: **Settings → Pages → Build and deployment**
   - **Source:** GitHub Actions (not “Deploy from a branch”).

5. Wait for the **Deploy to GitHub Pages** workflow to finish (**Actions** tab).

6. Open the site URL shown under **Settings → Pages**, usually:
   - `https://YOUR_USER.github.io/YOUR_REPO/`

If the repository is named **`YOUR_USER.github.io`**, the site is served at `https://YOUR_USER.github.io/` (no repo subpath).

### Updates

```bash
git add .
git commit -m "Describe your change"
git push
```

## Host on Netlify (recommended — full features + AI)

[`netlify.toml`](netlify.toml) builds the app and runs **Netlify Functions** for the same APIs as `npm run dev`:

- `/feeds/gnews` — Google News RSS cache  
- `/desk/openai/*` — OpenAI proxy (API key on server only)  
- `/desk/article-frame` & `/desk/resolve-gnews` — article reader  

### One-time setup

1. Sign in at [netlify.com](https://www.netlify.com) → **Add new site** → **Import an existing project** → GitHub → **`bjp-digital-intelligence-cell`**.
2. Netlify should read **Build command** `npm run build` and **Publish** `dist` from `netlify.toml` automatically.
3. **Site configuration → Environment variables** (for production):
   - `OPENAI_API_KEY` — your OpenAI secret (**Functions** scope; do not use `VITE_OPENAI_API_KEY` in production).
4. Deploy. Open the `*.netlify.app` URL (site root — no `/repo-name/` prefix).

`VITE_DESK_OPENAI_PROXY=1` is set in `netlify.toml` for builds so stance, assistant, and translate use the proxy.

### Manual deploy (drag-and-drop)

```bash
npm run build
```

Upload the **`dist`** folder only — **without** functions you get static UI only. For AI/feeds, use **Git deploy** above.

## Notes

- Do not commit `.env` (API keys). It is listed in `.gitignore`.
- **GitHub Pages** is static-only (feeds use a fragile CORS fallback; no OpenAI proxy). Use **Netlify** for parity with local dev.