/* =============================================================================
   KIB Branch Visit Reports - Form Templates (Fallback/Seed Data)
   =============================================================================
   Four visit form structures transcribed exactly from the 2026 audit workbook.
   Weights are scaled so each form totals 100% (original workbook totals 60%).

   This file is a FALLBACK / SEED. In production, n8n should load form data
   from the FormQuestions sheet dynamically. Use this file to:
     1. Seed the FormQuestions Google Sheet initially.
     2. Fall back if n8n/Sheets is unreachable (demo mode).
   ============================================================================= */

const FORM_TEMPLATES = {
  /* --------------------------------------------------------------------------
     FORM 1 — Cash & Special Need & Safety locker (full-service branch)
     -------------------------------------------------------------------------- */
  "FORM-CSS": {
    formId: "FORM-CSS",
    formName: "Cash & Special Need & Safety Locker",
    description: "Full-service branch: cash + accessibility + safe deposit",
    questions: [
      { id:"Q01", category:"Clean Desk Policy",     text:"All staff Desk and Cabanit is locked and no document keept out of valut", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q02", category:"Clean Desk Policy",     text:"pending transactions not delayed", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q03", category:"Certificates & PO & DD",text:"Branch stock number to be balance (PO/DD/Certificate) with ETHIX and register", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q04", category:"Keys Register",         text:"Keys register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q05", category:"Stamps Register",       text:"Stamp register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q06", category:"TPU",                   text:"Updated & match with actual custodian not delayed", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q07", category:"Un Athorised sheet",    text:"Used / availability", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q08", category:"Cheque Book",           text:"Print report on weekly basis with BM/ABM signature and no expired cheque books available (over 60 days)", weight:3.33, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q09", category:"Cards & PIN",           text:"Power BI Card report printed on daily basis and insure that actual cards match the report", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q10", category:"Cards & PIN",           text:"jet EMV Instant Report - printed on daily basis - Balance - reject card form printed if there is card reject", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q11", category:"Cards & PIN",           text:"Undelivered cards over 60 Days", weight:3.33, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q12", category:"Cards & PIN",           text:"PIN number & cheque book are kept in box", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q13", category:"Cash",                  text:"Surprise Check by: BM - ABM - Area Operation monthly & if any mismatch in custodies", weight:8.33, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q14", category:"Cash",                  text:"Petty Cash: open & close with no delay - check the invoices along with form", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q15", category:"Cash",                  text:"Label attahced with all bundles sign & stamp with the actual custodian - seprate in teller Drawer & branch Vault (Withdraw / deposit)", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q16", category:"Cash",                  text:"Cash exceed Approval is Requierd", weight:6.67, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q17", category:"Cash",                  text:"Damage cash", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q18", category:"Cash",                  text:"Counting Machine - count all the currencies UV working", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q19", category:"Cash",                  text:"CBK instructions", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q20", category:"Special Need",          text:"Minimum 2 staff for sign language", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q21", category:"Special Need",          text:"ATM - Keyboard - handset", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q22", category:"Safe Deposit",          text:"Keys match with not rented box", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q23", category:"Safe Deposit",          text:"Check Safe deposit room (Clean - emergency door access)", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q24", category:"ATM",                   text:"Capture cards", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q25", category:"P&P access",            text:"All branch staff have access for retail policy and procedure and know how to view it", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q26", category:"Access doors",          text:"All employees have access to the roles assigned to them", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false }
    ]
  },

  /* --------------------------------------------------------------------------
     FORM 2 — Cash & Safety locker (no Special Need section)
     -------------------------------------------------------------------------- */
  "FORM-CS": {
    formId: "FORM-CS",
    formName: "Cash & Safety Locker",
    description: "Cash + safe deposit, no accessibility services",
    questions: [
      { id:"Q01", category:"Clean Desk Policy",     text:"All staff Desk and Cabanit is locked and no document keept out of valut", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q02", category:"Clean Desk Policy",     text:"pending transactions not delayed", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q03", category:"Certificates & PO & DD",text:"Branch stock number to be balance (PO/DD/Certificate) with ETHIX and register", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q04", category:"Keys Register",         text:"Keys register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q05", category:"Stamps Register",       text:"Stamp register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q06", category:"TPU",                   text:"Updated & match with actual custodian not delayed", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q07", category:"Un Athorised sheet",    text:"Used / availability", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q08", category:"Cheque Book",           text:"Print report on weekly basis with BM/ABM signature and no expired cheque books available (over 60 days)", weight:5.00, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q09", category:"Cards & PIN",           text:"Power BI Card report printed on daily basis and insure that actual cards match the report", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q10", category:"Cards & PIN",           text:"jet EMV Instant Report - printed on daily basis - Balance - reject card form printed if there is card reject", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q11", category:"Cards & PIN",           text:"Undelivered cards & pin over 60 Days", weight:3.33, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q12", category:"Cards & PIN",           text:"PIN number & cheque book are kept in box", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q13", category:"Cash",                  text:"Surprise Check by: BM - ABM - Area Operation monthly & if any mismatch in custodies", weight:8.33, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q14", category:"Cash",                  text:"Petty Cash: open & close with no delay - check the invoices along with form", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q15", category:"Cash",                  text:"Label attahced with all bundles sign & stamp with the actual custodian - seprate in teller Drawer & branch Vault (Withdraw / deposit)", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q16", category:"Cash",                  text:"Cash exceed Approval is Requierd", weight:6.67, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q17", category:"Cash",                  text:"Damage cash", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q18", category:"Cash",                  text:"Counting Machine - count all the currencies UV working", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q19", category:"Cash",                  text:"CBK instructions", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q20", category:"Safe Deposit",          text:"Keys match with not rented box", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q21", category:"Safe Deposit",          text:"Check Safe deposit room (Clean - emergency door access)", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q22", category:"ATM",                   text:"Capture cards", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q23", category:"P&P access",            text:"All branch staff have access for retail policy and procedure and know how to view it", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q24", category:"Access doors",          text:"All employees have access to the roles assigned to them", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false }
    ]
  },

  /* --------------------------------------------------------------------------
     FORM 3 — Without Special Need & Without Safety locker (cash branch only)
     -------------------------------------------------------------------------- */
  "FORM-WSS": {
    formId: "FORM-WSS",
    formName: "Cash Branch (without SS)",
    description: "Cash branch without Special Need, without Safety locker",
    questions: [
      { id:"Q01", category:"Clean Desk Policy",     text:"All staff Desk and Cabanit is locked and no document keept out of valut", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q02", category:"Clean Desk Policy",     text:"pending transactions not delayed", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q03", category:"Certificates & PO & DD",text:"Branch stock number to be balance (PO/DD/Certificate) with ETHIX and register", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q04", category:"Keys Register",         text:"Keys register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q05", category:"Stamps Register",       text:"Stamp register to be updated & match with actual custodian", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q06", category:"TPU",                   text:"Updated & match with actual custodian not delayed", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q07", category:"Un Athorised sheet",    text:"Used / availability", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q08", category:"Cheque Book",           text:"Print report on weekly basis with BM/ABM signature and no expired cheque books available (over 60 days)", weight:5.00, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q09", category:"Cards & PIN",           text:"Power BI Card report printed on daily basis and insure that actual cards match the report", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q10", category:"Cards & PIN",           text:"jet EMV Instant Report - printed on daily basis - Balance - reject card form printed if there is card reject", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q11", category:"Cards & PIN",           text:"Undelivered cards over 60 Days", weight:5.00, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q12", category:"Cards & PIN",           text:"PIN number & cheque book are kept in box", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q13", category:"Cash",                  text:"Surprise Check by: BM - ABM - Area Operation monthly & if any mismatch in custodies", weight:8.33, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q14", category:"Cash",                  text:"Petty Cash: open & close with no delay - check the invoices along with form", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q15", category:"Cash",                  text:"Label attahced with all bundles sign & stamp with the actual custodian - seprate in teller Drawer & branch Vault (Withdraw / deposit)", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q16", category:"Cash",                  text:"Cash exceed Approval is Required", weight:6.67, isCritical:true,  requiresComment:true,  requiresPhoto:false },
      { id:"Q17", category:"Cash",                  text:"Damage cash", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q18", category:"Cash",                  text:"Counting Machine - count all the currencies UV working", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q19", category:"Cash",                  text:"CBK instructions", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q20", category:"ATM",                   text:"Captured cards", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q21", category:"P&P access",            text:"All branch staff have access for retail policy and procedure and know how to view it", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q22", category:"Access doors",          text:"All employees have access to the roles assigned to them", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false }
    ]
  },

  /* --------------------------------------------------------------------------
     FORM 4 — Without CSS (service/ATM only — no cash, no SS)
     -------------------------------------------------------------------------- */
  "FORM-WCSS": {
    formId: "FORM-WCSS",
    formName: "Service Branch (without CSS)",
    description: "Service / ATM-only branch — no cash, no Special Need, no Safety locker",
    questions: [
      { id:"Q01", category:"Clean Desk Policy",     text:"All staff Desk and Cabanit is locked and no document keept out of valut", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q02", category:"Clean Desk Policy",     text:"pending transactions not delayed", weight:10.00, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q03", category:"Certificates & PO & DD",text:"Branch stock number to be balance (PO/DD/Certificate) with ETHIX and register", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q04", category:"Keys Register",         text:"Keys register to be updated & match with actual custodian", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q05", category:"Stamps Register",       text:"Stamp register to be updated & match with actual custodian", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q06", category:"TPU",                   text:"Updated & match with actual custodian not delayed", weight:6.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q07", category:"Cheque Book",           text:"Print report on weekly basis with BM/ABM signature and no expired cheque books available (over 60 days)", weight:8.33, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q08", category:"Cards & PIN",           text:"Power BI Card report printed on daily basis and insure that actual cards match the report", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q09", category:"Cards & PIN",           text:"jet EMV Instant Report - printed on daily basis - Balance - reject card form printed if there is card reject", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q10", category:"Cards & PIN",           text:"Undelivered cards over 60 Days", weight:8.33, isCritical:false, requiresComment:true, requiresPhoto:false },
      { id:"Q11", category:"Cards & PIN",           text:"PIN number & cheque book are kept in box", weight:5.00, isCritical:false, requiresComment:false, requiresPhoto:true },
      { id:"Q12", category:"ATM",                   text:"Captured cards", weight:8.33, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q13", category:"P&P access",            text:"All branch staff have access for retail policy and procedure and know how to view it", weight:1.67, isCritical:false, requiresComment:false, requiresPhoto:false },
      { id:"Q14", category:"Access doors",          text:"All employees have access to the roles assigned to them", weight:3.33, isCritical:false, requiresComment:false, requiresPhoto:false }
    ]
  }
};

/* Scoring options shown to the auditor for every question */
const SCORE_OPTIONS = [
  { value: 100, label: "Pass",    color: "var(--c-ok)",      icon: "✓" },
  { value: 50,  label: "Partial", color: "var(--c-warn)",    icon: "~" },
  { value: 0,   label: "Fail",    color: "var(--c-bad)",     icon: "✕" },
  { value: -1,  label: "N/A",     color: "var(--c-muted)",   icon: "—" }
];

/* Grade bands */
const GRADE_BANDS = [
  { min: 90, max: 100, label: "Excellent",           color: "var(--c-ok)"   },
  { min: 80, max: 89.99,  label: "Very Good",        color: "var(--c-ok2)"  },
  { min: 70, max: 79.99,  label: "Good",             color: "var(--c-warn)" },
  { min: 60, max: 69.99,  label: "Needs Improvement",color: "var(--c-warn2)"},
  { min: 0,  max: 59.99,  label: "Critical",         color: "var(--c-bad)"  }
];

function gradeFromScore(pct) {
  for (const g of GRADE_BANDS) if (pct >= g.min && pct <= g.max) return g;
  return GRADE_BANDS[GRADE_BANDS.length - 1];
}

/* Expose on window for non-module use */
window.FORM_TEMPLATES = FORM_TEMPLATES;
window.SCORE_OPTIONS  = SCORE_OPTIONS;
window.GRADE_BANDS    = GRADE_BANDS;
window.gradeFromScore = gradeFromScore;
