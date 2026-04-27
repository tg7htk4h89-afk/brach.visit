/* =============================================================================
   Auth + API wrapper
   =============================================================================
   - login(), logout(), currentUser(), requireAuth(), hasRole()
   - callAPI(name, payload) — fetch JSON from n8n webhook, unwraps n8n array
   - DEMO MODE returns seeded data so you can click through before n8n is live
   ============================================================================= */

/* ------- Demo seed data (used when CONFIG.DEMO_MODE === true) ------- */
const DEMO_USERS = [
  { userId:"U-001", fullName:"Head of Quality Control", email:"hqc@kib.com.kw",  password:"hqc123", role:"HQC",  areaCode:"ALL" },
  { userId:"U-002", fullName:"Area Operation Manager 1", email:"aom1@kib.com.kw", password:"aom1",   role:"AOM",  areaCode:"A1"  },
  { userId:"U-003", fullName:"Area Operation Manager 2", email:"aom2@kib.com.kw", password:"aom2",   role:"AOM",  areaCode:"A2"  }
];

const DEMO_BRANCHES = [
  { branchId:"BR-001", branchName:"Main Branch",       branchCode:"001", areaCode:"A1", assignedAom:"U-002", formId:"FORM-CSS" },
  { branchId:"BR-002", branchName:"Salmiya",           branchCode:"002", areaCode:"A1", assignedAom:"U-002", formId:"FORM-CS"  },
  { branchId:"BR-003", branchName:"Hawalli",           branchCode:"003", areaCode:"A1", assignedAom:"U-002", formId:"FORM-WSS" },
  { branchId:"BR-004", branchName:"Avenues Kiosk",     branchCode:"004", areaCode:"A1", assignedAom:"U-002", formId:"FORM-WCSS"},
  { branchId:"BR-005", branchName:"Jahra",             branchCode:"005", areaCode:"A2", assignedAom:"U-003", formId:"FORM-CSS" },
  { branchId:"BR-006", branchName:"Ahmadi",            branchCode:"006", areaCode:"A2", assignedAom:"U-003", formId:"FORM-CS"  },
  { branchId:"BR-007", branchName:"Fahaheel",          branchCode:"007", areaCode:"A2", assignedAom:"U-003", formId:"FORM-WSS" },
  { branchId:"BR-008", branchName:"Mangaf Service",    branchCode:"008", areaCode:"A2", assignedAom:"U-003", formId:"FORM-WCSS"}
];

/* Demo reports (used when DEMO_MODE true and no real reports saved yet) */
const DEMO_REPORTS_KEY = "kib_bv_demo_reports";
const DEMO_DRAFTS_KEY  = "kib_bv_demo_drafts";

function _demoLoadReports() {
  try { return JSON.parse(localStorage.getItem(DEMO_REPORTS_KEY) || "[]"); }
  catch { return []; }
}
function _demoSaveReports(arr) {
  localStorage.setItem(DEMO_REPORTS_KEY, JSON.stringify(arr));
}
function _demoLoadDrafts() {
  try { return JSON.parse(localStorage.getItem(DEMO_DRAFTS_KEY) || "[]"); }
  catch { return []; }
}
function _demoSaveDrafts(arr) {
  localStorage.setItem(DEMO_DRAFTS_KEY, JSON.stringify(arr));
}

/* Build a realistic answer set for a seeded report so Report Details is not empty */
function _buildSeedAnswers(formId, targetScorePct) {
  const form = (typeof FORM_TEMPLATES !== "undefined") ? FORM_TEMPLATES[formId] : null;
  if (!form) return [];
  /* Distribute Pass/Partial/Fail so weighted sum roughly hits target */
  const answers = form.questions.map(q => ({
    questionId: q.id, category: q.category, questionText: q.text,
    weight: q.weight, maxScore: 100,
    score: 100, weightedScore: q.weight, comment: "", isCriticalIssue: false, photos: []
  }));
  /* Deterministic-ish shuffle */
  let rng = 0.3 + (targetScorePct / 200);
  const pickNextIdx = () => { rng = (rng * 9301 + 49297) % 233280 / 233280; return Math.floor(rng * answers.length); };
  let cur = 100;
  while (cur > targetScorePct + 3) {
    const i = pickNextIdx();
    if (answers[i].score === 100) {
      answers[i].score = 50;
      answers[i].weightedScore = +(answers[i].weight * 0.5).toFixed(2);
      answers[i].comment = "Partial compliance observed during visit.";
      cur -= answers[i].weight * 0.5;
    } else if (answers[i].score === 50) {
      answers[i].score = 0;
      answers[i].weightedScore = 0;
      answers[i].comment = "Not in compliance — requires immediate action.";
      const q = form.questions.find(x => x.id === answers[i].questionId);
      if (q && q.isCritical) answers[i].isCriticalIssue = true;
      cur -= answers[i].weight * 0.5;
    }
  }
  return answers;
}

/* Seed a few example reports the first time */
(function seedDemoReports(){
  if (_demoLoadReports().length === 0) {
    const now = new Date();
    const iso = (d)=> d.toISOString().slice(0,10);
    const daysAgo = (n)=> { const d=new Date(now); d.setDate(d.getDate()-n); return iso(d); };
    const mk = (reportId, visitDate, branch, user, mgr, formId, pct, crit, comment) => ({
      reportId, visitDate, visitTime: "10:30", submittedAt: new Date().toISOString(),
      branchId: branch.id, branchName: branch.name,
      userId: user, areaManagerName: mgr, formId,
      totalScore: pct, maxScore: 100, percentageScore: pct,
      grade: (typeof gradeFromScore === "function" ? gradeFromScore(pct).label : "Good"),
      overallComment: comment,
      criticalIssuesCount: crit,
      answers: _buildSeedAnswers(formId, pct)
    });
    const seed = [
      mk("VR-20260401-A1-BR001-001", daysAgo(23), {id:"BR-001",name:"Main Branch"},   "U-002","Area Operation Manager 1","FORM-CSS",  86.7, 0, "Branch generally in good shape. Minor issues in PIN storage."),
      mk("VR-20260410-A1-BR002-001", daysAgo(14), {id:"BR-002",name:"Salmiya"},       "U-002","Area Operation Manager 1","FORM-CS",   72.4, 1, "Cash surprise check revealed minor variance; branch manager notified."),
      mk("VR-20260415-A2-BR005-001", daysAgo( 9), {id:"BR-005",name:"Jahra"},         "U-003","Area Operation Manager 2","FORM-CSS",  91.2, 0, "Excellent branch operations across the board."),
      mk("VR-20260418-A2-BR007-001", daysAgo( 6), {id:"BR-007",name:"Fahaheel"},      "U-003","Area Operation Manager 2","FORM-WSS",  58.0, 2, "Multiple findings — follow-up visit scheduled in 7 days."),
      mk("VR-20260422-A1-BR003-001", daysAgo( 2), {id:"BR-003",name:"Hawalli"},       "U-002","Area Operation Manager 1","FORM-WSS",  78.3, 0, "Good overall. Cards & PIN process needs minor refresh.")
    ];
    _demoSaveReports(seed);
  }
})();

/* =========================================================================
   Session management
   ========================================================================= */
const Auth = {
  login(email, password) {
    if (CONFIG.DEMO_MODE) {
      const u = DEMO_USERS.find(
        x => x.email.toLowerCase() === String(email||"").toLowerCase() &&
             x.password === password
      );
      if (!u) return Promise.reject(new Error("Invalid email or password"));
      return Promise.resolve(this._persist(u));
    }
    return callAPI("LOGIN", { email, password }).then(res => {
      if (!res || !res.success) throw new Error(res && res.message || "Login failed");
      return this._persist(res.user);
    });
  },

  _persist(user) {
    const session = {
      user, loginAt: Date.now(),
      expiresAt: Date.now() + CONFIG.SESSION_TTL_HRS * 3600e3
    };
    localStorage.setItem(CONFIG.SESSION_KEY, JSON.stringify(session));
    return user;
  },

  currentUser() {
    try {
      const s = JSON.parse(localStorage.getItem(CONFIG.SESSION_KEY) || "null");
      if (!s) return null;
      if (Date.now() > s.expiresAt) { this.logout(); return null; }
      return s.user;
    } catch { return null; }
  },

  logout() {
    localStorage.removeItem(CONFIG.SESSION_KEY);
  },

  requireAuth(redirectTo = "index.html") {
    const u = this.currentUser();
    if (!u) { location.href = redirectTo; return null; }
    return u;
  },

  hasRole(...roles) {
    const u = this.currentUser();
    return u && roles.includes(u.role);
  }
};

/* =========================================================================
   Generic n8n call (with array-unwrap that most n8n webhooks need)
   ========================================================================= */
async function callAPI(name, payload = {}) {
  if (CONFIG.DEMO_MODE) return _demoAPI(name, payload);

  const url = CONFIG.url(name);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("API " + name + " failed: " + res.status);
  let data = await res.json();
  /* n8n usually returns [{ ...payload }] — unwrap to object */
  if (Array.isArray(data)) data = data[0] || {};
  return data;
}

/* =========================================================================
   DEMO MODE — local implementations of every webhook
   ========================================================================= */
function _demoAPI(name, payload) {
  return new Promise(resolve => setTimeout(() => resolve(_demoHandle(name, payload)), 250));
}
function _demoHandle(name, payload) {
  const user = Auth.currentUser();
  switch (name) {
    case "LOGIN": {
      const u = DEMO_USERS.find(
        x => x.email.toLowerCase() === String(payload.email||"").toLowerCase()
          && x.password === payload.password);
      return u
        ? { success:true,  user:u }
        : { success:false, message:"Invalid credentials" };
    }
    case "GET_BRANCHES": {
      if (!user) return { success:false, message:"Not authenticated" };
      const list = user.role === "HQC"
        ? DEMO_BRANCHES
        : DEMO_BRANCHES.filter(b => b.assignedAom === user.userId);
      return { success:true, branches:list };
    }
    case "GET_FORM": {
      const branch = DEMO_BRANCHES.find(b => b.branchId === payload.branchId);
      if (!branch) return { success:false, message:"Branch not found" };
      const form = FORM_TEMPLATES[branch.formId];
      if (!form) return { success:false, message:"Form template missing" };
      return { success:true, branch, form };
    }
    case "SUBMIT_REPORT": {
      const reports = _demoLoadReports();
      const reportId = _generateReportId(payload.branchId, user);
      const record = Object.assign(
        { reportId, submittedAt:new Date().toISOString() },
        payload
      );
      reports.unshift(record);
      _demoSaveReports(reports);
      return { success:true, reportId, record };
    }
    case "UPLOAD_FILE": {
      /* In demo: just pretend we uploaded; return a data URL as the "link" */
      return { success:true, fileId:"DEMO-"+Date.now(), fileURL:payload.dataUrl || "#", fileName:payload.fileName };
    }
    case "MY_REPORTS": {
      let reports = _demoLoadReports();
      if (user.role !== "HQC") reports = reports.filter(r => r.userId === user.userId);
      return { success:true, reports };
    }
    case "REPORT_DETAILS": {
      const r = _demoLoadReports().find(x => x.reportId === payload.reportId);
      return r ? { success:true, report:r } : { success:false, message:"Report not found" };
    }
    case "DASHBOARD": {
      return _demoDashboard(user);
    }

    /* --- Drafts --- */
    case "SAVE_DRAFT": {
      const drafts = _demoLoadDrafts();
      const key = user.userId + "::" + payload.branchId;
      const existing = drafts.findIndex(d => d.key === key);
      const draft = Object.assign({}, payload, {
        key, userId: user.userId, savedAt: new Date().toISOString()
      });
      if (existing >= 0) drafts[existing] = draft; else drafts.unshift(draft);
      _demoSaveDrafts(drafts);
      return { success:true, savedAt: draft.savedAt };
    }
    case "LOAD_DRAFT": {
      const key = user.userId + "::" + payload.branchId;
      const d = _demoLoadDrafts().find(x => x.key === key);
      return d ? { success:true, draft:d } : { success:true, draft:null };
    }
    case "MY_DRAFTS": {
      return { success:true, drafts: _demoLoadDrafts().filter(d => d.userId === user.userId) };
    }
    case "DELETE_DRAFT": {
      const key = user.userId + "::" + payload.branchId;
      _demoSaveDrafts(_demoLoadDrafts().filter(d => d.key !== key));
      return { success:true };
    }

    /* --- Issues & Mistakes analysis --- */
    case "ISSUES_ANALYSIS": {
      return _demoIssuesAnalysis(user, payload);
    }
  }
  return { success:false, message:"Unknown webhook in demo: " + name };
}

function _generateReportId(branchId, user) {
  const d = new Date();
  const ymd = d.getFullYear().toString()
            + String(d.getMonth()+1).padStart(2,"0")
            + String(d.getDate()).padStart(2,"0");
  const area = user && user.areaCode ? user.areaCode : "XX";
  const seq  = String(Math.floor(Math.random()*900)+100);
  return ["VR", ymd, area, branchId.replace(/^BR-/,"BR"), seq].join("-");
}

function _demoDashboard(user) {
  let reports = _demoLoadReports();
  let branches = DEMO_BRANCHES.slice();
  if (user.role !== "HQC") {
    branches = branches.filter(b => b.assignedAom === user.userId);
    const ids = branches.map(b => b.branchId);
    reports = reports.filter(r => ids.includes(r.branchId));
  }
  const avg = reports.length
    ? reports.reduce((s,r)=>s+r.percentageScore,0)/reports.length
    : 0;
  const crits = reports.reduce((s,r)=>s+(r.criticalIssuesCount||0),0);
  return {
    success:true,
    summary: {
      totalBranches: branches.length,
      totalVisits:   reports.length,
      averageScore:  +avg.toFixed(1),
      criticalIssues:crits
    },
    branches, reports
  };
}

function _demoIssuesAnalysis(user, opts) {
  let reports = _demoLoadReports();
  if (user.role !== "HQC") reports = reports.filter(r => r.userId === user.userId);

  /* Optional filters from opts */
  if (opts && opts.branchId) reports = reports.filter(r => r.branchId === opts.branchId);
  if (opts && opts.fromDate) reports = reports.filter(r => (r.visitDate||"") >= opts.fromDate);
  if (opts && opts.toDate)   reports = reports.filter(r => (r.visitDate||"") <= opts.toDate);

  /* Aggregate across all answers */
  const qStats  = {}; /* questionId -> {id, category, text, fails, partials, passes, na, totalSeen } */
  const catStats = {}; /* category -> { pct sum, count, fails } */
  const critList = []; /* list of {reportId, branchName, date, category, questionText, comment} */
  let totalAnswered = 0, totalFails = 0, totalPartials = 0;

  reports.forEach(r => {
    (r.answers || []).forEach(a => {
      if (a.score === null || a.score === undefined || a.score === -1) return;
      totalAnswered++;
      const q = qStats[a.questionId] = qStats[a.questionId] ||
        { id:a.questionId, category:a.category, text:a.questionText, fails:0, partials:0, passes:0, totalSeen:0, weight:a.weight };
      q.totalSeen++;
      if (a.score === 0)   { q.fails++;    totalFails++; }
      else if (a.score === 50) { q.partials++; totalPartials++; }
      else q.passes++;

      const c = catStats[a.category] = catStats[a.category] || { category:a.category, totalWeight:0, earnedWeight:0, fails:0 };
      c.totalWeight  += a.weight || 0;
      c.earnedWeight += (a.weight || 0) * (a.score/100);
      if (a.score === 0) c.fails++;

      if (a.isCriticalIssue) {
        critList.push({
          reportId: r.reportId, branchName: r.branchName, date: r.visitDate,
          category: a.category, questionText: a.questionText, comment: a.comment
        });
      }
    });
  });

  const topFailingQuestions = Object.values(qStats)
    .map(q => ({ ...q, failRate: q.totalSeen ? +((q.fails + q.partials*0.5) / q.totalSeen * 100).toFixed(1) : 0 }))
    .filter(q => q.fails > 0 || q.partials > 0)
    .sort((a,b) => b.failRate - a.failRate || b.fails - a.fails)
    .slice(0, 10);

  const weakestCategories = Object.values(catStats)
    .map(c => ({ category:c.category, avgScore: c.totalWeight ? +(c.earnedWeight / c.totalWeight * 100).toFixed(1) : 0, fails:c.fails }))
    .sort((a,b) => a.avgScore - b.avgScore)
    .slice(0, 10);

  /* Risk ranking by branch */
  const byBranch = {};
  reports.forEach(r => {
    const b = byBranch[r.branchId] = byBranch[r.branchId] || { branchId:r.branchId, branchName:r.branchName, visits:0, sumScore:0, critCount:0, failCount:0 };
    b.visits++;
    b.sumScore += r.percentageScore || 0;
    b.critCount += r.criticalIssuesCount || 0;
    (r.answers||[]).forEach(a => { if (a.score === 0) b.failCount++; });
  });
  const riskBranches = Object.values(byBranch).map(b => ({
    ...b, avgScore: +(b.sumScore / b.visits).toFixed(1)
  })).sort((a,b) => (a.avgScore - b.avgScore) || (b.critCount - a.critCount));

  return {
    success: true,
    summary: {
      visitsCovered:  reports.length,
      answersAnalyzed: totalAnswered,
      totalFails, totalPartials, criticalFlagged: critList.length
    },
    topFailingQuestions,
    weakestCategories,
    riskBranches,
    criticalIssues: critList.slice(0, 50)
  };
}

window.Auth = Auth;
window.callAPI = callAPI;
