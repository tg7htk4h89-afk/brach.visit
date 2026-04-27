# KIB Branch Visit Reports — Portal

Static HTML/CSS/JS frontend, hosts on GitHub Pages with no build step.

## Quick test (no setup)

Open `index.html` in a browser. Sign in with:

| Role | Email | Password |
|---|---|---|
| Head of Quality Control | `hqc@kib.com.kw` | `hqc123` |
| Area Operation Manager 1 | `aom1@kib.com.kw` | `aom1` |
| Area Operation Manager 2 | `aom2@kib.com.kw` | `aom2` |

Demo mode is on by default — all data lives in your browser's `localStorage`.

## Deploy to GitHub Pages

```bash
git init
git add -A          # the -A flag includes hidden files like .nojekyll
git commit -m "Initial portal"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

Then on GitHub:
1. **Settings → Pages**
2. **Source:** Deploy from a branch
3. **Branch:** `main` / `/ (root)`
4. **Save**

After ~1 minute the portal is live at:
`https://<your-user>.github.io/<your-repo>/`

## Going live — point at real backend

Edit `assets/js/config.js`:

```js
const CONFIG = {
  DEMO_MODE: false,                              // ← FLIP THIS
  N8N_BASE:  "https://your-n8n-public-url",      // ← your n8n URL
  ...
};
```

Then commit and push. The cache-buster in `index.html` (`?v=2`) ensures browsers pick up changes — bump it to `?v=3` after major edits.

## Troubleshooting

### Page loads but is blank / unstyled

- **Check** browser DevTools → Console. If you see `Failed to load styles.css` (404), check the URL: should be `https://<user>.github.io/<repo>/assets/css/styles.css`
- **Cause** missing `.nojekyll` — confirm it's in your repo root on github.com (not just locally)
- **Cause** files committed inside a sub-folder — `index.html` must be at the repo **root**, not nested

### "Failed to load" error banner appears on the page

Look at the banner text — it tells you which file 404'd. Open that URL directly in your browser to confirm. If it's 404, check:
1. The file actually exists in your repo (`assets/js/config.js`, etc.)
2. Path uses correct case (GitHub Pages is case-sensitive)

### Old version keeps showing after push

Browsers cache hard. Either:
- Hard refresh: **Cmd/Ctrl+Shift+R**
- Or bump the version: in `index.html` and `portal.html` change `?v=2` to `?v=3` everywhere

## Files

```
.
├── .nojekyll          ← MUST be in repo (no Jekyll processing)
├── .gitattributes     ← consistent line endings
├── .gitignore
├── README.md
├── index.html         ← login
├── portal.html        ← main app (8 views)
└── assets/
    ├── css/styles.css
    └── js/
        ├── config.js          ← edit when going live
        ├── forms-data.js
        ├── auth.js
        └── app.js
```

## Backend (separate repo)

This repo is **frontend only**. The backend (Google Apps Script + n8n + Google Sheets + Google Drive) is in a separate package. The portal connects to it via `N8N_BASE` in `config.js`.
