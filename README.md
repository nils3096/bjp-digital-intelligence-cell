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

## Notes

- Do not commit `.env` (API keys). It is listed in `.gitignore`.
- Live news and AI proxies used in `npm run dev` are **not** available on static GitHub Pages unless you add separate serverless functions.