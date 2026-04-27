# KIB Branch Visit Reports — Portal (Frontend)

Static HTML/CSS/JS frontend for the Branch Visit Reports portal.
Hosts on GitHub Pages with no build step.

## Files

```
.
├── index.html              Login page
├── portal.html             Main SPA (8 views)
├── assets/
│   ├── css/styles.css      Corporate KIB theme
│   └── js/
│       ├── config.js       ★ Edit before going live
│       ├── forms-data.js   Form templates fallback
│       ├── auth.js         Session + API wrapper + demo seed
│       └── app.js          Routing, views, scoring, drafts, photos
└── .nojekyll               Tells GitHub Pages not to run Jekyll
```

## Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "Initial portal"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

Then in the repo on GitHub:

1. **Settings** → **Pages**
2. **Source:** Deploy from a branch
3. **Branch:** `main` / `/ (root)`
4. **Save**

After ~1 minute the portal is live at:
`https://<your-user>.github.io/<your-repo>/`

## Demo mode (works immediately)

Open `index.html` in any browser — sign in with:

| Role | Email | Password |
|---|---|---|
| Head of Quality Control | `hqc@kib.com.kw` | `hqc123` |
| Area Operation Manager 1 | `aom1@kib.com.kw` | `aom1` |
| Area Operation Manager 2 | `aom2@kib.com.kw` | `aom2` |

All data lives in `localStorage` so you can click through every page without any backend.

## Going live

Edit **`assets/js/config.js`**:

```js
const CONFIG = {
  DEMO_MODE: false,                              // ← FLIP THIS
  N8N_BASE:  "https://your-n8n-public-url",      // ← your n8n URL
  WEBHOOKS: {
    LOGIN:           "/webhook/bv-login",
    GET_BRANCHES:    "/webhook/bv-get-branches",
    GET_FORM:        "/webhook/bv-get-form",
    SUBMIT_REPORT:   "/webhook/bv-submit-report",
    UPLOAD_FILE:     "/webhook/bv-upload-file",
    DASHBOARD:       "/webhook/bv-dashboard",
    REPORT_DETAILS:  "/webhook/bv-report-details",
    MY_REPORTS:      "/webhook/bv-my-reports",
    SAVE_DRAFT:      "/webhook/bv-save-draft",
    LOAD_DRAFT:      "/webhook/bv-load-draft",
    MY_DRAFTS:       "/webhook/bv-my-drafts",
    DELETE_DRAFT:    "/webhook/bv-delete-draft",
    ISSUES_ANALYSIS: "/webhook/bv-issues-analysis"
  }
};
```

Commit, push, GitHub Pages picks it up in ~30 seconds.

## Backend (separate)

This repo is **frontend only**. The backend (Google Apps Script + n8n + Google Sheets + Google Drive) lives elsewhere — it's the one with the `Code.gs`, the 14 n8n workflow JSONs, and the Sheets database. The portal connects to it via `N8N_BASE` above.

## Update flow

```
Edit config.js / styles.css / etc.
          ↓
git add . && git commit -m "..." && git push
          ↓
GitHub Pages rebuilds (~30 seconds)
          ↓
Hard refresh the portal in browser (Cmd+Shift+R)
```

Browsers cache static assets aggressively — if changes don't appear, hard-refresh or bump a `?v=2` query string on the script tags in `index.html` / `portal.html`.
