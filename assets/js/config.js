/* =============================================================================
   KIB Branch Visit Reports Portal — Configuration
   =============================================================================
   Edit the N8N_BASE and webhook paths after you create your n8n workflows.
   Portal runs in DEMO_MODE = true until all webhooks are wired.
   ============================================================================= */

const CONFIG = {
  /* Set to false once all n8n webhooks are wired and Google Sheets is ready */
  DEMO_MODE: true,

  /* Your n8n cloud instance (e.g. https://atmproject.app.n8n.cloud) */
  N8N_BASE: "https://atmproject.app.n8n.cloud",

  /* Webhook paths — create each workflow, copy its production webhook path here */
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
  },

  /* Session & UI */
  SESSION_KEY:      "kib_bv_session",
  SESSION_TTL_HRS:  12,
  APP_TITLE:        "KIB Branch Visit Reports",
  ORG_SHORT:        "KIB",

  /* Scoring */
  GRADE_EXCELLENT:  90,
  GRADE_VERY_GOOD:  80,
  GRADE_GOOD:       70,
  GRADE_NEEDS_IMPR: 60
};

/* Convenience: full URL for a named webhook */
CONFIG.url = function (name) {
  const path = CONFIG.WEBHOOKS[name];
  if (!path) throw new Error("Unknown webhook: " + name);
  return CONFIG.N8N_BASE + path;
};

window.CONFIG = CONFIG;
