/* =============================================================================
   KIB Branch Visit Reports — Main App Logic
   ============================================================================= */

/* Guard: require login */
const CURRENT_USER = Auth.requireAuth("index.html");
if (!CURRENT_USER) throw new Error("Not authed");

/* Populate topbar */
document.getElementById("userName").textContent = CURRENT_USER.fullName;
document.getElementById("userRole").textContent = CURRENT_USER.role === "HQC" ? "Head of Quality Control" : "Area Operations Manager";
document.getElementById("userInitials").textContent = initials(CURRENT_USER.fullName);

/* Sidebar role-gated links */
document.querySelectorAll(".nav-link[data-roles]").forEach(el => {
  const allowed = el.dataset.roles.split(",");
  if (!allowed.includes(CURRENT_USER.role)) el.style.display = "none";
});

/* Hamburger */
document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

/* Sign out */
document.getElementById("btnLogout").addEventListener("click", (e) => {
  e.preventDefault();
  Auth.logout();
  location.href = "index.html";
});

/* Modal */
(function(){
  const m = document.getElementById("imgModal");
  m.addEventListener("click", () => m.setAttribute("hidden", ""));
})();
function openImage(src) {
  document.getElementById("imgModalImg").src = src;
  document.getElementById("imgModal").removeAttribute("hidden");
}

/* =========================================================================
   ROUTING
   ========================================================================= */
const ROUTES = {
  "home":         { title: "Overview",                  render: viewHome },
  "new-visit":    { title: "New Visit Report",          render: viewNewVisit,   roles: ["HQC","AOM"] },
  "my-reports":   { title: "Submitted Reports",         render: viewMyReports },
  "branch-dash":  { title: "Branch Dashboard",          render: viewBranchDash },
  "aom-dash":     { title: "Area Manager Dashboard",    render: viewAomDash },
  "hqc-dash":     { title: "Quality Control Overview",  render: viewHqcDash,    roles: ["HQC"] },
  "issues":       { title: "Issues & Mistakes",         render: viewIssues },
  "report":       { title: "Report Details",            render: viewReportDetails }
};

function navigate() {
  const raw = location.hash.slice(1) || "home";
  const [name, param] = raw.split("/");
  const route = ROUTES[name];
  if (!route) { location.hash = "#home"; return; }
  if (route.roles && !route.roles.includes(CURRENT_USER.role)) {
    location.hash = "#home"; return;
  }
  document.getElementById("pageTitle").textContent = route.title;
  document.querySelectorAll(".nav-link").forEach(a => {
    a.classList.toggle("active", a.dataset.route === name);
  });
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo(0, 0);
  const target = document.getElementById("view");
  target.innerHTML = '<div class="loading"><span class="spinner"></span> Loading…</div>';
  Promise.resolve().then(() => route.render(target, param));
}
window.addEventListener("hashchange", navigate);
navigate();

/* =========================================================================
   VIEW: Home (role-aware summary)
   ========================================================================= */
async function viewHome(container) {
  const dash = await callAPI("DASHBOARD");
  if (!dash || !dash.success) return _showError(container, dash && dash.message);

  const s = dash.summary;
  const u = CURRENT_USER;
  const greeting = greetingFor(u.fullName);

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${escapeHtml(greeting)}</h1>
        <div class="sub">${u.role === "HQC"
          ? "Here's what's happening across all branches."
          : "Here's your latest activity and branch performance."}</div>
      </div>
      <div>
        <a href="#new-visit" class="btn btn-primary">+ New Visit Report</a>
      </div>
    </div>

    <div class="kpi-row">
      <div class="kpi green"><div class="label">Branches in scope</div><div class="value">${s.totalBranches}</div></div>
      <div class="kpi blue"><div class="label">Visits completed</div><div class="value">${s.totalVisits}</div></div>
      <div class="kpi amber"><div class="label">Average score</div><div class="value">${s.averageScore}%</div></div>
      <div class="kpi red"><div class="label">Critical issues</div><div class="value">${s.criticalIssues}</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <h3>Recent visits</h3>
          <a href="#my-reports" class="text-small">View all →</a>
        </div>
        <div class="card-body no-pad">
          ${renderRecentReportsTable(dash.reports.slice(0, 6))}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Branch performance</h3></div>
        <div class="card-body">
          ${renderBranchBars(dash.branches, dash.reports)}
        </div>
      </div>
    </div>
  `;
}

/* =========================================================================
   VIEW: New Visit Report
   ========================================================================= */
async function viewNewVisit(container) {
  const r = await callAPI("GET_BRANCHES");
  if (!r || !r.success) return _showError(container, r && r.message);
  const branches = r.branches || [];

  const now = new Date();
  const today = now.toISOString().slice(0,10);
  const hhmm  = now.toTimeString().slice(0,5);

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1>New Visit Report</h1>
        <div class="sub">Select the branch, then complete the assigned visit form.</div>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="form-meta">
          <div class="form-group">
            <label>Visit date</label>
            <input type="date" id="visitDate" value="${today}">
          </div>
          <div class="form-group">
            <label>Visit time</label>
            <input type="time" id="visitTime" value="${hhmm}">
          </div>
          <div class="form-group">
            <label>Area Operation Manager</label>
            <input type="text" value="${escapeHtml(CURRENT_USER.fullName)}" disabled>
          </div>
          <div class="form-group">
            <label>Branch</label>
            <select id="branchSelect">
              <option value="">— Select branch —</option>
              ${branches.map(b => `
                <option value="${b.branchId}" data-form="${b.formId}">
                  ${escapeHtml(b.branchName)} (${escapeHtml(b.branchCode)})
                </option>`).join("")}
            </select>
          </div>
        </div>
        <div id="formTypeNote" class="text-small text-muted"></div>
      </div>
    </div>

    <div id="formHost"></div>
  `;

  document.getElementById("branchSelect").addEventListener("change", (e) => {
    const opt = e.target.selectedOptions[0];
    if (!opt || !opt.value) { document.getElementById("formHost").innerHTML = ""; return; }
    loadFormForBranch(opt.value, opt.dataset.form);
  });
}

async function loadFormForBranch(branchId, formId) {
  const host = document.getElementById("formHost");
  host.innerHTML = '<div class="loading"><span class="spinner"></span> Loading form…</div>';
  const r = await callAPI("GET_FORM", { branchId });
  if (!r || !r.success) return _showError(host, r && r.message);

  const form = r.form;
  const branch = r.branch;

  document.getElementById("formTypeNote").innerHTML =
    `Branch form: <b>${escapeHtml(form.formName)}</b> — ${escapeHtml(form.description)}`;

  const byCategory = groupBy(form.questions, "category");
  let html = "";
  Object.keys(byCategory).forEach((cat, i) => {
    const isYellow = ["ATM","P&P access","Access doors"].some(x => cat.toLowerCase() === x.toLowerCase());
    html += `
      <div class="category-block">
        <div class="category-head">${escapeHtml(cat)}</div>
        <div class="category-body">
          ${byCategory[cat].map(q => renderQuestionRow(q, isYellow)).join("")}
        </div>
      </div>`;
  });

  html += `
    <div class="card">
      <div class="card-body">
        <div class="form-group">
          <label>Overall visit comment</label>
          <textarea id="overallComment" rows="3" placeholder="Summary notes about this branch visit..."></textarea>
        </div>
      </div>
    </div>

    <div class="submit-bar">
      <div>
        <div class="preview-score">
          Live score: <span id="liveScore">0.0%</span>
          <span class="grade" id="liveGrade" style="background:var(--c-muted)">—</span>
        </div>
        <div class="text-small text-muted">
          Progress: <span id="liveProg">0 / ${form.questions.length}</span> questions
        </div>
      </div>
      <div>
        <button class="btn" id="btnSaveDraft">Save draft</button>
        <button class="btn btn-primary" id="btnSubmitReport">Submit report</button>
      </div>
    </div>
  `;
  host.innerHTML = html;

  /* Wire score buttons */
  host.querySelectorAll(".score-group").forEach(group => {
    group.querySelectorAll(".score-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        group.querySelectorAll(".score-btn").forEach(b => b.className = "score-btn");
        const v = +btn.dataset.value;
        const cls = v === 100 ? "sel-pass" : v === 50 ? "sel-partial" : v === 0 ? "sel-fail" : "sel-na";
        btn.classList.add(cls);
        group.dataset.value = v;
        updateLivePreview(form);
      });
    });
  });

  /* Photo uploads */
  host.querySelectorAll(".q-photo-input").forEach(inp => {
    inp.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      const list = inp.closest(".q-row").querySelector(".q-photo-list");
      for (const f of files) {
        const dataUrl = await fileToDataUrl(f);
        const img = document.createElement("img");
        img.src = dataUrl;
        img.className = "q-photo-thumb";
        img.dataset.fileName = f.name;
        img.addEventListener("click", () => openImage(dataUrl));
        list.appendChild(img);
      }
      e.target.value = ""; /* reset so same file can be picked again */
    });
  });

  document.getElementById("btnSubmitReport").addEventListener("click", () => submitReport(form, branch));
  document.getElementById("btnSaveDraft").addEventListener("click", () => saveDraft(form, branch));

  /* Check for an existing draft for this user+branch */
  callAPI("LOAD_DRAFT", { branchId: branch.branchId }).then(res => {
    if (res && res.success && res.draft) {
      if (confirm("A draft exists for " + branch.branchName + " (saved " + formatAgo(res.draft.savedAt) + "). Resume it?")) {
        applyDraft(res.draft, form);
      }
    }
  });

  updateLivePreview(form);
}

async function saveDraft(form, branch) {
  const { answers, pct } = collectAnswers(form);
  const payload = {
    branchId:       branch.branchId,
    branchName:     branch.branchName,
    formId:         form.formId,
    visitDate:      document.getElementById("visitDate").value,
    visitTime:      document.getElementById("visitTime").value,
    overallComment: document.getElementById("overallComment").value,
    percentageScore: pct,
    answers
  };
  const btn = document.getElementById("btnSaveDraft");
  const prev = btn.textContent;
  btn.disabled = true; btn.textContent = "Saving…";
  try {
    const res = await callAPI("SAVE_DRAFT", payload);
    if (!res.success) throw new Error(res.message || "Save failed");
    btn.textContent = "✓ Saved";
    setTimeout(() => { btn.textContent = prev; btn.disabled = false; }, 1600);
  } catch (err) {
    alert("Could not save draft: " + err.message);
    btn.disabled = false; btn.textContent = prev;
  }
}

function applyDraft(draft, form) {
  if (draft.visitDate) document.getElementById("visitDate").value = draft.visitDate;
  if (draft.visitTime) document.getElementById("visitTime").value = draft.visitTime;
  if (draft.overallComment) document.getElementById("overallComment").value = draft.overallComment;
  (draft.answers || []).forEach(a => {
    const row = document.querySelector(`.q-row[data-qid="${a.questionId}"]`);
    if (!row) return;
    const g = row.querySelector(".score-group");
    if (a.score !== null && a.score !== undefined) {
      g.dataset.value = a.score;
      g.querySelectorAll(".score-btn").forEach(b => b.className = "score-btn");
      const btn = g.querySelector(`.score-btn[data-value="${a.score}"]`);
      if (btn) {
        const cls = a.score === 100 ? "sel-pass" : a.score === 50 ? "sel-partial" : a.score === 0 ? "sel-fail" : "sel-na";
        btn.classList.add(cls);
      }
    }
    if (a.comment) row.querySelector(".q-comment").value = a.comment;
  });
  updateLivePreview(form);
}

function renderQuestionRow(q, isYellow) {
  const opts = SCORE_OPTIONS.map(o => `
    <button type="button" class="score-btn" data-value="${o.value}" data-label="${o.label}">${o.icon} ${o.label}</button>
  `).join("");
  return `
    <div class="q-row ${isYellow ? "yellow" : "lav"}" data-qid="${q.id}">
      <div class="q-main">
        <div class="q-text">
          <span class="q-id">${q.id}</span>${escapeHtml(q.text)}
          <span class="q-weight">Weight ${q.weight.toFixed(2)}%</span>
          ${q.isCritical ? '<span class="q-crit">Critical</span>' : ""}
        </div>
        <div class="q-extra">
          ${q.requiresComment
            ? `<textarea class="q-comment" placeholder="Required comment if not Pass..."></textarea>`
            : `<textarea class="q-comment" placeholder="Optional comment..."></textarea>`}
          <div class="row wrap">
            <label class="q-photo-btn" style="cursor:pointer">
              📎 Attach photo
              <input type="file" class="q-photo-input" accept="image/*" multiple style="display:none">
            </label>
            <div class="q-photo-list"></div>
          </div>
        </div>
      </div>
      <div class="q-side">
        <div class="score-group" data-qid="${q.id}">
          ${opts}
        </div>
      </div>
    </div>
  `;
}

function collectAnswers(form) {
  const answers = [];
  let totalWeight = 0, earned = 0, critIssues = 0;
  form.questions.forEach(q => {
    const row = document.querySelector(`.q-row[data-qid="${q.id}"]`);
    if (!row) return;
    const g = row.querySelector(".score-group");
    const val = g.dataset.value != null ? +g.dataset.value : null;
    const cmt = row.querySelector(".q-comment").value.trim();
    const photos = Array.from(row.querySelectorAll(".q-photo-thumb")).map(i => ({ fileName: i.dataset.fileName, dataUrl: i.src }));
    const ans = {
      questionId: q.id,
      category: q.category,
      questionText: q.text,
      score: val,
      maxScore: 100,
      weight: q.weight,
      weightedScore: null,
      comment: cmt,
      isCriticalIssue: false,
      photos
    };
    if (val !== null && val >= 0) {
      totalWeight += q.weight;
      earned += q.weight * (val / 100);
      ans.weightedScore = +(q.weight * (val/100)).toFixed(3);
      if (q.isCritical && val < 100) { ans.isCriticalIssue = true; critIssues++; }
    }
    answers.push(ans);
  });
  const pct = totalWeight > 0 ? +((earned / totalWeight) * 100).toFixed(1) : 0;
  return { answers, totalWeight: +totalWeight.toFixed(2), earned: +earned.toFixed(2), pct, critIssues };
}

function updateLivePreview(form) {
  const { answers, pct, critIssues } = collectAnswers(form);
  const answered = answers.filter(a => a.score !== null).length;
  document.getElementById("liveScore").textContent = pct.toFixed(1) + "%";
  document.getElementById("liveProg").textContent = answered + " / " + form.questions.length;
  const g = gradeFromScore(pct);
  const el = document.getElementById("liveGrade");
  el.textContent = g.label;
  el.style.background = g.color;
}

async function submitReport(form, branch) {
  const { answers, pct, critIssues } = collectAnswers(form);
  const unanswered = answers.filter(a => a.score === null).length;
  if (unanswered > 0) {
    if (!confirm(unanswered + " question(s) have no score. Submit anyway?")) return;
  }
  /* Validate required comments on Fail / Partial */
  const missingCmt = answers.find(a => a.score !== null && a.score < 100 && !a.comment && form.questions.find(q => q.id === a.questionId).requiresComment);
  if (missingCmt) {
    alert("Please add a comment for: " + missingCmt.questionText);
    return;
  }
  if (!confirm("Submit this visit report?\nFinal score: " + pct.toFixed(1) + "%")) return;

  const payload = {
    visitDate:         document.getElementById("visitDate").value,
    visitTime:         document.getElementById("visitTime").value,
    userId:            CURRENT_USER.userId,
    areaManagerName:   CURRENT_USER.fullName,
    branchId:          branch.branchId,
    branchName:        branch.branchName,
    formId:            form.formId,
    totalScore:        pct,
    maxScore:          100,
    percentageScore:   pct,
    grade:             gradeFromScore(pct).label,
    criticalIssuesCount: critIssues,
    overallComment:    document.getElementById("overallComment").value.trim(),
    answers
  };

  const btn = document.getElementById("btnSubmitReport");
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Submitting…';
  try {
    const res = await callAPI("SUBMIT_REPORT", payload);
    if (!res.success) throw new Error(res.message || "Submission failed");

    /* Upload photos — in real mode, one by one */
    for (const a of answers) {
      for (const p of a.photos) {
        await callAPI("UPLOAD_FILE", {
          reportId:  res.reportId,
          branchId:  branch.branchId,
          questionId:a.questionId,
          fileName:  p.fileName,
          dataUrl:   p.dataUrl
        });
      }
    }
    alert("Report submitted. Report ID: " + res.reportId);
    /* Clear any outstanding draft for this branch */
    callAPI("DELETE_DRAFT", { branchId: branch.branchId }).catch(() => {});
    location.hash = "#report/" + res.reportId;
  } catch (err) {
    alert("Error: " + err.message);
    btn.disabled = false; btn.textContent = "Submit report";
  }
}

/* =========================================================================
   VIEW: My Reports
   ========================================================================= */
async function viewMyReports(container) {
  const r = await callAPI("MY_REPORTS");
  if (!r || !r.success) return _showError(container, r && r.message);
  const reports = r.reports || [];

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${CURRENT_USER.role === "HQC" ? "All Submitted Reports" : "My Submitted Reports"}</h1>
        <div class="sub">${reports.length} report${reports.length === 1 ? "" : "s"} total</div>
      </div>
      ${CURRENT_USER.role === "HQC"
        ? ""
        : `<div><a href="#new-visit" class="btn btn-primary">+ New Visit Report</a></div>`}
    </div>

    <div class="card">
      <div class="card-head">
        <div class="row wrap" style="gap:8px">
          <input id="filterText" class="btn" style="min-width:220px;text-align:left" placeholder="Filter by branch or report ID...">
          <select id="filterGrade" class="btn" style="padding:8px 10px">
            <option value="">All grades</option>
            <option value="Excellent">Excellent</option>
            <option value="Very Good">Very Good</option>
            <option value="Good">Good</option>
            <option value="Needs Improvement">Needs Improvement</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </div>
      <div class="card-body no-pad" id="reportsTableHost">
        ${renderReportsTable(reports)}
      </div>
    </div>
  `;

  const apply = () => {
    const q = document.getElementById("filterText").value.toLowerCase();
    const g = document.getElementById("filterGrade").value;
    const filtered = reports.filter(r => {
      if (g && r.grade !== g) return false;
      if (q && !(r.branchName.toLowerCase().includes(q) || r.reportId.toLowerCase().includes(q))) return false;
      return true;
    });
    document.getElementById("reportsTableHost").innerHTML = renderReportsTable(filtered);
  };
  document.getElementById("filterText").addEventListener("input", apply);
  document.getElementById("filterGrade").addEventListener("change", apply);
}

function renderReportsTable(reports) {
  if (!reports.length) return `<div class="loading">No reports yet.</div>`;
  return `<div class="table-wrap"><table>
    <thead><tr>
      <th>Report ID</th><th>Date</th><th>Branch</th><th>Area Manager</th>
      <th>Score</th><th>Grade</th><th>Critical</th><th></th>
    </tr></thead>
    <tbody>
      ${reports.map(r => `
        <tr>
          <td><code>${escapeHtml(r.reportId)}</code></td>
          <td>${escapeHtml(r.visitDate || "-")}</td>
          <td>${escapeHtml(r.branchName)}</td>
          <td>${escapeHtml(r.areaManagerName || "")}</td>
          <td><b>${(r.percentageScore || 0).toFixed(1)}%</b></td>
          <td>${gradeBadge(r.grade)}</td>
          <td>${r.criticalIssuesCount > 0 ? `<span class="badge bad">${r.criticalIssuesCount}</span>` : `<span class="text-muted">—</span>`}</td>
          <td><a href="#report/${encodeURIComponent(r.reportId)}" class="btn btn-sm">Open</a></td>
        </tr>
      `).join("")}
    </tbody>
  </table></div>`;
}

/* =========================================================================
   VIEW: Branch Dashboard
   ========================================================================= */
async function viewBranchDash(container) {
  const d = await callAPI("DASHBOARD");
  if (!d || !d.success) return _showError(container, d && d.message);

  const branches = d.branches || [];
  const reports  = d.reports  || [];

  const branchStats = branches.map(b => {
    const rs = reports.filter(r => r.branchId === b.branchId).sort((a,b)=> (a.visitDate<b.visitDate?1:-1));
    const last = rs[0];
    const avg  = rs.length ? rs.reduce((s,r)=>s+r.percentageScore,0)/rs.length : 0;
    const crit = rs.reduce((s,r)=>s+(r.criticalIssuesCount||0),0);
    return { branch:b, visits:rs.length, lastScore: last?last.percentageScore:null, lastDate: last?last.visitDate:null, avg: +avg.toFixed(1), crit, latestId: last?last.reportId:null };
  });

  container.innerHTML = `
    <div class="page-head">
      <div><h1>Branch Dashboard</h1><div class="sub">Performance overview per branch in your scope</div></div>
    </div>
    <div class="card">
      <div class="card-body no-pad">
        <div class="table-wrap"><table>
          <thead><tr>
            <th>Branch</th><th>Form</th><th>Last visit</th><th>Last score</th>
            <th>Average</th><th>Visits</th><th>Critical</th><th></th>
          </tr></thead>
          <tbody>
            ${branchStats.map(s => `
              <tr>
                <td><b>${escapeHtml(s.branch.branchName)}</b><div class="text-small text-muted">${escapeHtml(s.branch.branchCode)}</div></td>
                <td>${escapeHtml((FORM_TEMPLATES[s.branch.formId]||{}).formName || s.branch.formId)}</td>
                <td>${s.lastDate || "<span class='text-muted'>—</span>"}</td>
                <td>${s.lastScore != null ? `<b>${s.lastScore.toFixed(1)}%</b> ${gradeBadge(gradeFromScore(s.lastScore).label)}` : "<span class='text-muted'>No visits</span>"}</td>
                <td>${s.visits ? s.avg + "%" : "—"}</td>
                <td>${s.visits}</td>
                <td>${s.crit > 0 ? `<span class="badge bad">${s.crit}</span>` : "<span class='text-muted'>0</span>"}</td>
                <td>${s.latestId ? `<a href="#report/${encodeURIComponent(s.latestId)}" class="btn btn-sm">Open latest</a>` : ""}</td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Average score by branch</h3></div>
        <div class="card-body">${renderBranchBars(branches, reports)}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Branches needing urgent attention</h3></div>
        <div class="card-body">
          ${renderUrgentList(branchStats)}
        </div>
      </div>
    </div>
  `;
}

function renderUrgentList(stats) {
  const urgent = stats.filter(s => s.visits > 0 && (s.avg < 70 || s.crit > 0))
                      .sort((a,b)=> a.avg - b.avg);
  if (!urgent.length) return `<div class="text-muted text-small">No urgent attention required. Good work.</div>`;
  return urgent.map(s => `
    <div class="between" style="padding:8px 0;border-bottom:1px solid var(--c-border)">
      <div>
        <b>${escapeHtml(s.branch.branchName)}</b>
        <div class="text-small text-muted">${s.crit} critical • ${s.visits} visits</div>
      </div>
      <div class="text-right">
        <div><b>${s.avg}%</b> ${gradeBadge(gradeFromScore(s.avg).label)}</div>
      </div>
    </div>
  `).join("");
}

/* =========================================================================
   VIEW: Area Manager Dashboard
   ========================================================================= */
async function viewAomDash(container) {
  const d = await callAPI("DASHBOARD");
  if (!d || !d.success) return _showError(container, d && d.message);

  const reports = d.reports;
  const byMgr = groupBy(reports, "areaManagerName");
  const mgrs = Object.keys(byMgr).map(name => {
    const rs = byMgr[name];
    const avg = rs.reduce((s,r)=>s+r.percentageScore,0)/rs.length;
    const crit = rs.reduce((s,r)=>s+(r.criticalIssuesCount||0),0);
    const branchIds = [...new Set(rs.map(r=>r.branchId))];
    return { name, visits: rs.length, avg:+avg.toFixed(1), crit, branches: branchIds.length, reports: rs };
  }).sort((a,b) => b.avg - a.avg);

  const myMgrName = CURRENT_USER.fullName;

  container.innerHTML = `
    <div class="page-head">
      <div><h1>Area Manager Dashboard</h1><div class="sub">${CURRENT_USER.role === "HQC" ? "Compare all area managers" : "Your own performance"}</div></div>
    </div>

    <div class="kpi-row">
      ${mgrs.filter(m => CURRENT_USER.role === "HQC" || m.name === myMgrName).map(m => `
        <div class="kpi ${m.avg >= 80 ? "green" : m.avg >= 70 ? "blue" : m.avg >= 60 ? "amber" : "red"}">
          <div class="label">${escapeHtml(m.name)}</div>
          <div class="value">${m.avg}%</div>
          <div class="delta">${m.visits} visits • ${m.branches} branches • ${m.crit} critical</div>
        </div>
      `).join("") || `<div class="kpi"><div class="label">No data</div><div class="value">—</div></div>`}
    </div>

    <div class="card">
      <div class="card-head"><h3>Branch ranking — highest & lowest</h3></div>
      <div class="card-body">${renderBranchBars(d.branches, reports, true)}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Most common issues</h3></div>
      <div class="card-body">${renderCommonIssues(reports)}</div>
    </div>
  `;
}

function renderCommonIssues(reports) {
  /* Without full answers per report in demo dashboards, show critical-count by branch */
  const byBranch = {};
  reports.forEach(r => {
    if ((r.criticalIssuesCount||0) === 0) return;
    byBranch[r.branchName] = (byBranch[r.branchName] || 0) + r.criticalIssuesCount;
  });
  const rows = Object.entries(byBranch).sort((a,b)=> b[1]-a[1]);
  if (!rows.length) return `<div class="text-muted text-small">No critical issues recorded across these visits.</div>`;
  return rows.map(([name, count]) => `
    <div class="bar-row">
      <div class="bar-label">${escapeHtml(name)}</div>
      <div class="bar-track"><div class="bar-fill bad" style="width:${Math.min(100, count*20)}%"></div></div>
      <div class="bar-value">${count}</div>
    </div>
  `).join("");
}

/* =========================================================================
   VIEW: HQC Overview
   ========================================================================= */
async function viewHqcDash(container) {
  const d = await callAPI("DASHBOARD");
  if (!d || !d.success) return _showError(container, d && d.message);
  const reports = d.reports;

  const ranking = d.branches.map(b => {
    const rs = reports.filter(r => r.branchId === b.branchId);
    const avg = rs.length ? rs.reduce((s,r)=>s+r.percentageScore,0)/rs.length : null;
    return { b, avg, count: rs.length };
  }).filter(x => x.avg !== null).sort((a,b)=> b.avg-a.avg);

  container.innerHTML = `
    <div class="page-head">
      <div><h1>Quality Control Overview</h1><div class="sub">Bank-wide view, filtered views and rankings</div></div>
    </div>

    <div class="kpi-row">
      <div class="kpi green"><div class="label">Bank-wide avg</div><div class="value">${d.summary.averageScore}%</div></div>
      <div class="kpi blue"><div class="label">Total visits</div><div class="value">${d.summary.totalVisits}</div></div>
      <div class="kpi amber"><div class="label">Branches in scope</div><div class="value">${d.summary.totalBranches}</div></div>
      <div class="kpi red"><div class="label">Critical issues</div><div class="value">${d.summary.criticalIssues}</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Top 5 branches</h3></div>
        <div class="card-body">
          ${ranking.slice(0,5).map(r => `
            <div class="between" style="padding:6px 0;border-bottom:1px solid var(--c-border)">
              <div><b>${escapeHtml(r.b.branchName)}</b><div class="text-small text-muted">${r.count} visits</div></div>
              <div class="text-right"><b>${r.avg.toFixed(1)}%</b> ${gradeBadge(gradeFromScore(r.avg).label)}</div>
            </div>
          `).join("") || `<div class="text-muted">No data yet.</div>`}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Bottom 5 branches</h3></div>
        <div class="card-body">
          ${ranking.slice(-5).reverse().map(r => `
            <div class="between" style="padding:6px 0;border-bottom:1px solid var(--c-border)">
              <div><b>${escapeHtml(r.b.branchName)}</b><div class="text-small text-muted">${r.count} visits</div></div>
              <div class="text-right"><b>${r.avg.toFixed(1)}%</b> ${gradeBadge(gradeFromScore(r.avg).label)}</div>
            </div>
          `).join("") || `<div class="text-muted">No data yet.</div>`}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>All branch scores</h3></div>
      <div class="card-body">${renderBranchBars(d.branches, reports, true)}</div>
    </div>
  `;
}

/* =========================================================================
   VIEW: Report Details
   ========================================================================= */
async function viewReportDetails(container, reportId) {
  if (!reportId) { location.hash = "#my-reports"; return; }
  const r = await callAPI("REPORT_DETAILS", { reportId: decodeURIComponent(reportId) });
  if (!r || !r.success) return _showError(container, r && r.message);
  const rep = r.report;
  const g = gradeFromScore(rep.percentageScore || 0);

  const answersHtml = !rep.answers ? `<div class="loading">No answer detail available for this report.</div>`
    : rep.answers.map(a => renderAnswerRow(a)).join("");

  const photos = (rep.answers || []).flatMap(a => (a.photos || []).map(p => p.dataUrl || p.url).filter(Boolean));

  container.innerHTML = `
    <div class="page-head no-print">
      <div><a href="#my-reports" class="text-small">← Back to reports</a></div>
      <div>
        <button class="btn" onclick="window.print()">Print / PDF</button>
      </div>
    </div>

    <div class="report-header">
      <div class="between wrap" style="align-items:flex-start">
        <div>
          <h1>${escapeHtml(rep.branchName)}</h1>
          <div class="meta-grid">
            <div><div class="m-label">Report ID</div><div class="m-value"><code style="color:#fff">${escapeHtml(rep.reportId)}</code></div></div>
            <div><div class="m-label">Date</div><div class="m-value">${escapeHtml(rep.visitDate || "-")} ${escapeHtml(rep.visitTime || "")}</div></div>
            <div><div class="m-label">Area Manager</div><div class="m-value">${escapeHtml(rep.areaManagerName || "")}</div></div>
            <div><div class="m-label">Form type</div><div class="m-value">${escapeHtml((FORM_TEMPLATES[rep.formId]||{}).formName || rep.formId)}</div></div>
            <div><div class="m-label">Critical issues</div><div class="m-value">${rep.criticalIssuesCount || 0}</div></div>
          </div>
        </div>
        <div class="text-right">
          <div class="score-big">${(rep.percentageScore || 0).toFixed(1)}%</div>
          <div class="grade-pill" style="background:${g.color};color:#fff;border-color:transparent">${g.label}</div>
        </div>
      </div>
    </div>

    ${rep.overallComment ? `
      <div class="card"><div class="card-head"><h3>Overall comment</h3></div>
      <div class="card-body">${escapeHtml(rep.overallComment).replace(/\n/g,"<br>")}</div></div>` : ""}

    <div class="card">
      <div class="card-head"><h3>Answered questions</h3></div>
      <div class="card-body no-pad answers-list">${answersHtml}</div>
    </div>

    ${photos.length ? `
      <div class="card">
        <div class="card-head"><h3>Photo evidence (${photos.length})</h3></div>
        <div class="card-body">
          <div class="photo-grid">
            ${photos.map(p => `<img src="${p}" alt="" onclick="openImage('${p}')">`).join("")}
          </div>
        </div>
      </div>` : ""}
  `;
}

function renderAnswerRow(a) {
  const scoreLabel = a.score === null || a.score === undefined ? "—"
                   : a.score === -1 ? "N/A"
                   : a.score === 100 ? "Pass"
                   : a.score === 50 ? "Partial"
                   : a.score === 0 ? "Fail" : a.score + "%";
  const cls = a.isCriticalIssue ? "critical" : "";
  const badge = a.score === 100 ? `<span class="badge ok">${scoreLabel}</span>`
              : a.score === 50 ? `<span class="badge warn">${scoreLabel}</span>`
              : a.score === 0 ? `<span class="badge bad">${scoreLabel}</span>`
              : `<span class="badge muted">${scoreLabel}</span>`;
  return `
    <div class="answer ${cls}">
      <div class="answer-main">
        <div class="q-cat">${escapeHtml(a.category)} • ${escapeHtml(a.questionId)} • Weight ${(a.weight||0).toFixed(2)}%</div>
        <div class="q-txt">${escapeHtml(a.questionText)}</div>
        ${a.comment ? `<div class="q-cmt">${escapeHtml(a.comment)}</div>` : ""}
      </div>
      <div class="answer-side">
        ${badge}
        <div class="text-small text-muted mt-1">Weighted: ${a.weightedScore != null ? a.weightedScore.toFixed(2) : "—"}</div>
      </div>
    </div>
  `;
}

/* =========================================================================
   VIEW: Issues & Mistakes — top failing questions, weakest categories, risk
   ========================================================================= */
async function viewIssues(container) {
  /* Load branches for filter dropdown + first analysis pass */
  const dash = await callAPI("DASHBOARD");
  if (!dash || !dash.success) return _showError(container, dash && dash.message);

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1>Issues &amp; Mistakes</h1>
        <div class="sub">Where are things going wrong — and in which branches?</div>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="form-meta" style="margin-bottom:0">
          <div class="form-group">
            <label>Branch</label>
            <select id="flt-branch">
              <option value="">All branches</option>
              ${dash.branches.map(b => `<option value="${b.branchId}">${escapeHtml(b.branchName)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>From date</label>
            <input type="date" id="flt-from">
          </div>
          <div class="form-group">
            <label>To date</label>
            <input type="date" id="flt-to">
          </div>
          <div class="form-group" style="display:flex;align-items:flex-end">
            <button class="btn btn-primary" id="flt-apply" style="width:100%">Apply filters</button>
          </div>
        </div>
      </div>
    </div>

    <div id="issuesHost">
      <div class="loading"><span class="spinner"></span> Analyzing…</div>
    </div>
  `;

  async function run() {
    const payload = {
      branchId: document.getElementById("flt-branch").value || undefined,
      fromDate: document.getElementById("flt-from").value   || undefined,
      toDate:   document.getElementById("flt-to").value     || undefined
    };
    const r = await callAPI("ISSUES_ANALYSIS", payload);
    const host = document.getElementById("issuesHost");
    if (!r || !r.success) return _showError(host, r && r.message);

    const s = r.summary;
    host.innerHTML = `
      <div class="kpi-row">
        <div class="kpi blue"><div class="label">Visits covered</div><div class="value">${s.visitsCovered}</div></div>
        <div class="kpi amber"><div class="label">Partial answers</div><div class="value">${s.totalPartials}</div></div>
        <div class="kpi red"><div class="label">Failed answers</div><div class="value">${s.totalFails}</div></div>
        <div class="kpi red"><div class="label">Critical flagged</div><div class="value">${s.criticalFlagged}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3>Top failing questions</h3></div>
          <div class="card-body no-pad">
            ${renderFailingQuestions(r.topFailingQuestions)}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Weakest categories (by average score)</h3></div>
          <div class="card-body">
            ${renderWeakCategories(r.weakestCategories)}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Highest risk branches</h3></div>
        <div class="card-body no-pad">
          ${renderRiskBranches(r.riskBranches)}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Critical issues (${r.criticalIssues.length})</h3></div>
        <div class="card-body no-pad">
          ${renderCriticalIssuesList(r.criticalIssues)}
        </div>
      </div>
    `;
  }

  document.getElementById("flt-apply").addEventListener("click", run);
  run();
}

function renderFailingQuestions(qs) {
  if (!qs.length) return `<div class="loading">No failing questions in this range. 🎉</div>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Question</th><th>Category</th><th>Seen</th><th>Fail</th><th>Partial</th><th>Fail rate</th></tr></thead>
    <tbody>
      ${qs.map(q => `
        <tr>
          <td><b>${escapeHtml(q.id)}</b> <span class="text-small text-muted">— ${escapeHtml((q.text||"").slice(0,90))}${(q.text||"").length>90?"…":""}</span></td>
          <td>${escapeHtml(q.category)}</td>
          <td>${q.totalSeen}</td>
          <td>${q.fails > 0 ? `<span class="badge bad">${q.fails}</span>` : "<span class='text-muted'>0</span>"}</td>
          <td>${q.partials > 0 ? `<span class="badge warn">${q.partials}</span>` : "<span class='text-muted'>0</span>"}</td>
          <td><b>${q.failRate}%</b></td>
        </tr>
      `).join("")}
    </tbody>
  </table></div>`;
}

function renderWeakCategories(cats) {
  if (!cats.length) return `<div class="text-muted">No category data.</div>`;
  return `<div class="bar-chart">
    ${cats.map(c => {
      const cls = c.avgScore >= 80 ? "" : c.avgScore >= 60 ? "warn" : "bad";
      return `<div class="bar-row">
        <div class="bar-label">${escapeHtml(c.category)}</div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, c.avgScore)}%"></div></div>
        <div class="bar-value">${c.avgScore}%</div>
      </div>`;
    }).join("")}
  </div>`;
}

function renderRiskBranches(branches) {
  if (!branches.length) return `<div class="loading">No data to rank.</div>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Branch</th><th>Avg score</th><th>Visits</th><th>Fail answers</th><th>Critical</th></tr></thead>
    <tbody>
      ${branches.map(b => `
        <tr>
          <td><b>${escapeHtml(b.branchName)}</b></td>
          <td><b>${b.avgScore}%</b> ${gradeBadge(gradeFromScore(b.avgScore).label)}</td>
          <td>${b.visits}</td>
          <td>${b.failCount}</td>
          <td>${b.critCount > 0 ? `<span class="badge bad">${b.critCount}</span>` : "<span class='text-muted'>0</span>"}</td>
        </tr>
      `).join("")}
    </tbody>
  </table></div>`;
}

function renderCriticalIssuesList(list) {
  if (!list.length) return `<div class="loading">No critical issues recorded in this range.</div>`;
  return `<div class="answers-list">${list.map(c => `
    <div class="answer critical">
      <div class="answer-main">
        <div class="q-cat">${escapeHtml(c.category)} • ${escapeHtml(c.branchName)} • ${escapeHtml(c.date || "")}</div>
        <div class="q-txt">${escapeHtml(c.questionText)}</div>
        ${c.comment ? `<div class="q-cmt">${escapeHtml(c.comment)}</div>` : ""}
      </div>
      <div class="answer-side">
        <a href="#report/${encodeURIComponent(c.reportId)}" class="btn btn-sm">Open report</a>
      </div>
    </div>
  `).join("")}</div>`;
}

function formatAgo(iso) {
  if (!iso) return "recently";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " hr ago";
  const d = Math.floor(h / 24);
  return d + " day" + (d === 1 ? "" : "s") + " ago";
}

/* =========================================================================
   HELPERS
   ========================================================================= */
function _showError(container, msg) {
  container.innerHTML = `<div class="alert alert-error">${escapeHtml(msg || "Something went wrong.")}</div>`;
}

function renderRecentReportsTable(reports) {
  if (!reports.length) return `<div class="loading">No visits yet.</div>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Date</th><th>Branch</th><th>Score</th><th>Grade</th><th></th></tr></thead>
    <tbody>
      ${reports.map(r => `
        <tr>
          <td>${escapeHtml(r.visitDate || "-")}</td>
          <td>${escapeHtml(r.branchName)}</td>
          <td><b>${(r.percentageScore || 0).toFixed(1)}%</b></td>
          <td>${gradeBadge(r.grade)}</td>
          <td><a href="#report/${encodeURIComponent(r.reportId)}" class="btn btn-sm">Open</a></td>
        </tr>
      `).join("")}
    </tbody>
  </table></div>`;
}

function renderBranchBars(branches, reports, withGradeBadge = false) {
  if (!branches.length) return `<div class="text-muted">No branches.</div>`;
  const rows = branches.map(b => {
    const rs = reports.filter(r => r.branchId === b.branchId);
    const avg = rs.length ? rs.reduce((s,r)=>s+r.percentageScore,0)/rs.length : 0;
    return { name: b.branchName, avg: +avg.toFixed(1), has: rs.length > 0 };
  }).sort((a,b) => b.avg - a.avg);

  return `<div class="bar-chart">
    ${rows.map(r => {
      const cls = r.avg >= 80 ? "" : r.avg >= 60 ? "warn" : "bad";
      return `<div class="bar-row">
        <div class="bar-label">${escapeHtml(r.name)}</div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${r.has ? Math.min(100, r.avg) : 0}%"></div></div>
        <div class="bar-value">${r.has ? r.avg.toFixed(0) + "%" : "—"}</div>
      </div>`;
    }).join("")}
  </div>`;
}

function gradeBadge(label) {
  if (!label) return "";
  const cls = label === "Excellent" || label === "Very Good" ? "ok"
            : label === "Good" ? "info"
            : label === "Needs Improvement" ? "warn"
            : "bad";
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}

function greetingFor(name) {
  const h = new Date().getHours();
  const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const first = (name || "").split(" ")[0] || "";
  return part + (first ? ", " + first : "");
}

function initials(name) {
  return (name || "").split(/\s+/).map(s=>s[0]).filter(Boolean).slice(0,2).join("").toUpperCase();
}

function groupBy(arr, key) {
  return (arr || []).reduce((acc, x) => { (acc[x[key]] = acc[x[key]] || []).push(x); return acc; }, {});
}

function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function fileToDataUrl(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error("File read failed"));
    r.readAsDataURL(file);
  });
}

/* Expose for inline handlers */
window.openImage = openImage;
