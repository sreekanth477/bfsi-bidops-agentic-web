// Client-side state store, sample Trade Finance RFP, Mermaid renderer, and HITL-gated exporters.
// Zero backend required: both manual UI controls and site-actions.js share BidOpsApp.

const SAMPLE_RFP_TITLE = "Synthetic Global Trade Finance Modernization RFP (2026)";
const PEER_URL = "https://cdn.jsdelivr.net/gh/sreekanth477/bfsi-bidops-agentic-web@main/peer-reg-node/bfsi_reg_peer";

const SAMPLE_REQUIREMENTS = [
  { req_id: "TF-001", page_ref: "p.1", category: "Functional", summary: "End-to-end Import Letter of Credit (LC) issuance, amendment, acceptance, and settlement lifecycle.", disposition: "Out-of-Box", confidence: "High", pattern: "Finastra / Temenos / Finacle Trade", notes: "Standard documentary credit workflow supported across Tier-1 COTS suites." },
  { req_id: "TF-002", page_ref: "p.2", category: "Functional", summary: "Export LC advising, confirmation, bill negotiation, and automated discrepancy tracking per UCP 600.", disposition: "Out-of-Box", confidence: "High", pattern: "Finacle Trade / UCP 600", notes: "Track 5-banking-day examination SLA (Article 14)." },
  { req_id: "TF-003", page_ref: "p.2", category: "Functional", summary: "Inward & outward Bank Guarantee (BG) / SBLC issuance, claim management, and auto-expiry diary.", disposition: "Config", confidence: "High", pattern: "Temenos Transact Trade", notes: "Configure bank-specific guarantee wording templates and fee tiers." },
  { req_id: "TF-004", page_ref: "p.3", category: "Functional", summary: "ISO 20022 pacs.008 / pacs.009 cross-border settlement messaging with structured postal addresses and UETR preservation.", disposition: "Config", confidence: "High", pattern: "ISO 20022 CBPR+", notes: "Validate structured address mapping and MT-to-MX coexistence gateway." },
  { req_id: "TF-005", page_ref: "p.3", category: "Functional", summary: "SWIFT MT 700 / MT 707 / MT 760 interoperability with automated ACK/NACK reconciliation.", disposition: "Out-of-Box", confidence: "High", pattern: "SWIFT Alliance / CBPR+", notes: "Native SWIFT adapter; confirm bank's existing SAA version in pre-bid." },
  { req_id: "TF-006", page_ref: "p.4", category: "Regulatory", summary: "Automated RBI EDPMS & IDPMS reporting for export bills, realizations, shipping bills, and overdue XOS monitoring.", disposition: "Custom Build", confidence: "Medium", pattern: "RBI EDPMS/IDPMS Adapter", notes: "Requires bank-specific exception queues and XML/API batch scheduling." },
  { req_id: "TF-007", page_ref: "p.4", category: "Regulatory", summary: "Real-time KYC, AML, OFAC/sanctions, PEP, vessel IMO, and dual-use goods TBML screening pre-execution.", disposition: "Config", confidence: "High", pattern: "External Sanctions Engine API", notes: "Enforce hard stop before LC release and SWIFT pacs.008 dispatch." },
  { req_id: "TF-008", page_ref: "p.5", category: "Regulatory", summary: "RBI payment data localization: primary DB, DR, backups, and SIEM audit logs strictly within India regions.", disposition: "Config", confidence: "High", pattern: "India Sovereign Cloud / DR", notes: "Verify SaaS telemetry and support tooling retain zero raw PII offshore." },
  { req_id: "TF-009", page_ref: "p.5", category: "Functional", summary: "Maker-checker-authorizer approval matrices with configurable limits by product, currency, and tenor.", disposition: "Out-of-Box", confidence: "High", pattern: "COTS Workflow Engine", notes: "Role-based limits aligned to bank DOA policy." },
  { req_id: "TF-010", page_ref: "p.6", category: "Functional", summary: "Corporate self-service portal for LC drafts, document uploads, status tracking, and discrepancy waivers.", disposition: "Config", confidence: "Medium", pattern: "Open Banking API + Portal", notes: "Confirm SSO/OIDC identity provider and mobile responsiveness." },
  { req_id: "TF-011", page_ref: "p.6", category: "Non-Functional", summary: "99.95% availability, active-active HA, RTO <= 30 min, RPO <= 5 min across two India availability zones.", disposition: "Config", confidence: "Medium", pattern: "Multi-AZ Active-Active", notes: "Run chaos/DR failover drill during UAT exit criteria." },
  { req_id: "TF-012", page_ref: "p.7", category: "SLA", summary: "End-to-end API response <= 2s p95 for LC inquiry and <= 5s p95 for pre-trade sanctions screening.", disposition: "Needs SME", confidence: "Low", pattern: "Performance Benchmark Pending", notes: "Depends on incumbent sanctions vendor latency and peak batch volume." },
  { req_id: "TF-013", page_ref: "p.7", category: "Non-Functional", summary: "Immutable 10-year audit trail, field-level encryption (AES-256/TLS 1.3), and HSM-backed signing keys.", disposition: "Config", confidence: "High", pattern: "KMS/HSM + WORM Audit Store", notes: "Validate cryptographic key rotation runbooks with CISO." },
  { req_id: "TF-014", page_ref: "p.8", category: "Functional", summary: "General Ledger (GL) posting, multi-currency FX rates, and accrual engine integration with core banking.", disposition: "Custom Build", confidence: "Medium", pattern: "Core Banking Event/API Bridge", notes: "Requires mapping to bank's chart of accounts and EOD batch windows." },
  { req_id: "TF-015", page_ref: "p.8", category: "SLA", summary: "Phased migration of active LCs/BGs with zero downtime cutover and parallel run reconciliation.", disposition: "Needs SME", confidence: "Low", pattern: "Dual-Run Migration Factory", notes: "Historical active deal count and legacy data quality not yet disclosed." }
];

const DEFAULT_MERMAID = `flowchart LR
  CORP["Corporate Portal / API"] --> GW["API Gateway + OIDC"]
  GW --> TF["Trade Finance Core (LC / BG / UCP 600)"]
  TF --> SCR["KYC / AML / TBML Screening"]
  TF --> SWIFT["SWIFT CBPR+ & ISO 20022 Gateway"]
  TF --> REG["RBI EDPMS / IDPMS Adapter"]
  TF --> CBS["Core Banking GL / FX Bridge"]
  TF --> DB[("India Region DB + WORM Audit")]`;

const DEFAULT_PI_SUMMARY = "3-PI (18-sprint) indicative SAFe delivery plan covering Foundation & Localization, Trade Core + ISO 20022, and EDPMS/Migration Cutover. Non-binding engineering estimate only.";

const DEFAULT_PI_BACKLOG = [
  { epic: "PI-1: Landing Zone, India Localization & IAM", points: 42, reqs: ["TF-008", "TF-011", "TF-013"], notes: "Multi-AZ India cloud, KMS/HSM, SSO, WORM audit logging." },
  { epic: "PI-2: LC / BG Core, Workflow & Sanctions", points: 68, reqs: ["TF-001", "TF-002", "TF-003", "TF-007", "TF-009"], notes: "COTS configuration, UCP 600 5-day timers, pre-execution screening." },
  { epic: "PI-2/3: ISO 20022 CBPR+ & SWIFT Interop", points: 54, reqs: ["TF-004", "TF-005"], notes: "pacs.008 structured addresses, UETR preservation, MT 7xx flows." },
  { epic: "PI-3: EDPMS/IDPMS, GL Bridge & Migration", points: 60, reqs: ["TF-006", "TF-010", "TF-012", "TF-014", "TF-015"], notes: "RBI reporting adapter, corporate portal, parallel run & cutover." }
];

const DEFAULT_RISKS = [
  {
    id: "RISK-001",
    severity: "Critical",
    req_id: "TF-008",
    page_ref: "p.5",
    title: "Offshore Telemetry / Support Data Leakage",
    impact: "Vendor SaaS observability or support bundles persisting raw transaction data outside India violate RBI localization mandates.",
    mitigation: "Mandate India-only primary/DR/SIEM residency and contractual 24-hour purge SLA for transient cross-border legs."
  },
  {
    id: "RISK-002",
    severity: "High",
    req_id: "TF-006",
    page_ref: "p.4",
    title: "EDPMS/IDPMS Schema Drift & Exception Backlog",
    impact: "Unmatched shipping bills or changed RBI XML schemas can delay statutory export realization reporting.",
    mitigation: "Build configurable XML/API mapping layer with automated exception dashboards and UAT regression pack."
  },
  {
    id: "RISK-003",
    severity: "Medium",
    req_id: "TF-012",
    page_ref: "p.7",
    title: "External Sanctions Screening Latency Bottleneck",
    impact: "Synchronous screening timeouts can breach the 5s p95 SLA during peak trade cut-off windows.",
    mitigation: "Confirm incumbent sanctions throughput metrics and design circuit-breaker + retry queues with maker-checker fallback."
  }
];

const DEFAULT_QA = [
  {
    id: "QA-001",
    req_id: "TF-012",
    page_ref: "p.7",
    category: "SLA",
    question: "What are the expected peak daily volumes and current p95 latency of the incumbent KYC/AML/sanctions screening engine?",
    rationale: "Required to validate the <= 5s p95 pre-trade screening SLA."
  },
  {
    id: "QA-002",
    req_id: "TF-015",
    page_ref: "p.8",
    category: "Migration",
    question: "How many active LCs, BGs, and open export/import bills must be migrated, and how many legacy source systems are in scope?",
    rationale: "Drives parallel-run duration, reconciliation tooling, and cutover effort."
  },
  {
    id: "QA-003",
    req_id: "TF-004",
    page_ref: "p.3",
    category: "Integration",
    question: "Is an enterprise MT-to-MX translation gateway already deployed, or must this program deliver CBPR+ coexistence?",
    rationale: "Changes scope between configuration and custom translation gateway build."
  }
];

let mermaidModule = null;

export const BidOpsApp = {
  state: {
    rfpTitle: "",
    requirements: [],
    mermaidCode: DEFAULT_MERMAID,
    piSummary: DEFAULT_PI_SUMMARY,
    piBacklog: structuredClone(DEFAULT_PI_BACKLOG),
    risks: structuredClone(DEFAULT_RISKS),
    questions: structuredClone(DEFAULT_QA),
    hitlApproved: false,
    hitlApprovedAt: null,
    hitlApproverNote: ""
  },

  init() {
    this.bindEvents();
    this.loadSampleRfp();
  },

  bindEvents() {
    document.getElementById("btn-load-sample")?.addEventListener("click", () => {
      this.loadSampleRfp();
      this.showToast("Loaded synthetic 15-requirement Trade Finance RFP.");
    });

    document.getElementById("btn-parse-paste")?.addEventListener("click", () => {
      const raw = document.getElementById("rfp-paste-input")?.value || "";
      const res = this.parseRawRfp(raw, "Pasted Custom RFP");
      if (!res.ok) {
        this.showToast(res.reason);
        return;
      }
      this.showToast(`Parsed ${res.count} requirements from pasted RFP.`);
    });

    document.getElementById("rfp-file-input")?.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const res = this.parseRawRfp(text, file.name);
      this.showToast(res.ok ? `Loaded ${res.count} requirements from ${file.name}.` : res.reason);
      event.target.value = "";
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        this.switchTab(target);
      });
    });

    document.getElementById("btn-render-mermaid")?.addEventListener("click", () => {
      const code = document.getElementById("mermaid-source")?.value || "";
      this.setArchitectureMermaid(code);
      this.showToast("Updated Mermaid target architecture diagram.");
    });

    document.getElementById("btn-approve-hitl")?.addEventListener("click", () => {
      this.approveHitl("Approved directly by human architect via workbench button.");
      this.showToast("Fit-Gap Matrix approved. CSV and Markdown exports are now unlocked.");
    });

    document.getElementById("btn-export-csv")?.addEventListener("click", () => this.exportCsv());
    document.getElementById("btn-export-md")?.addEventListener("click", () => this.exportMarkdown());
  },

  switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.getAttribute("data-tab") === tabId;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      const active = p.id === tabId;
      p.classList.toggle("active", active);
      p.hidden = !active;
    });
    if (tabId === "tab-arch") {
      this.renderMermaid();
    }
  },

  loadSampleRfp() {
    this.state.rfpTitle = SAMPLE_RFP_TITLE;
    this.state.requirements = structuredClone(SAMPLE_REQUIREMENTS);
    this.state.mermaidCode = DEFAULT_MERMAID;
    this.state.piSummary = DEFAULT_PI_SUMMARY;
    this.state.piBacklog = structuredClone(DEFAULT_PI_BACKLOG);
    this.state.risks = structuredClone(DEFAULT_RISKS);
    this.state.questions = structuredClone(DEFAULT_QA);
    this.revokeHitl();
    this.renderAll();
    return this.getSnapshot();
  },

  parseRawRfp(rawText, title = "Uploaded RFP") {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) {
      return { ok: false, reason: "Paste RFP text or upload a .txt, .md, or .json file first." };
    }
    let parsed = [];
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const json = JSON.parse(trimmed);
        const list = Array.isArray(json) ? json : (Array.isArray(json.requirements) ? json.requirements : []);
        parsed = list.map((item, idx) => ({
          req_id: String(item.req_id || `REQ-${String(idx + 1).padStart(3, "0")}`),
          page_ref: String(item.page_ref || `p.${Math.floor(idx / 3) + 1}`),
          category: ["Functional", "Non-Functional", "Regulatory", "SLA"].includes(item.category) ? item.category : "Functional",
          summary: String(item.summary || item.text || JSON.stringify(item)),
          disposition: ["Out-of-Box", "Config", "Custom Build", "Needs SME"].includes(item.disposition) ? item.disposition : "Needs SME",
          confidence: ["High", "Medium", "Low"].includes(item.confidence) ? item.confidence : "Low",
          pattern: String(item.pattern || "Needs Evaluation"),
          notes: String(item.notes || "")
        }));
      } catch {
        return { ok: false, reason: "Invalid JSON format. Use an array of requirement objects or plain text lines." };
      }
    } else {
      const lines = trimmed.split(/\r?\n/).map((l) => l.replace(/^[-*•]\s*/, "").trim()).filter(Boolean);
      parsed = lines.map((line, idx) => {
        const parts = line.split("|").map((p) => p.trim());
        if (parts.length >= 4) {
          return {
            req_id: parts[0],
            page_ref: parts[1],
            category: ["Functional", "Non-Functional", "Regulatory", "SLA"].includes(parts[2]) ? parts[2] : "Functional",
            summary: parts.slice(3).join(" | "),
            disposition: "Needs SME",
            confidence: "Low",
            pattern: "Pending Fit-Gap",
            notes: ""
          };
        }
        return {
          req_id: `REQ-${String(idx + 1).padStart(3, "0")}`,
          page_ref: `p.${Math.floor(idx / 3) + 1}`,
          category: /rbi|kyc|aml|ucp|sanction|edpms|regul|compliance/i.test(line)
            ? "Regulatory"
            : /sla|latency|rto|rpo|uptime|p95/i.test(line)
              ? "SLA"
              : /encrypt|audit|ha|availability|security|backup/i.test(line)
                ? "Non-Functional"
                : "Functional",
          summary: line,
          disposition: "Needs SME",
          confidence: "Low",
          pattern: "Pending Fit-Gap",
          notes: ""
        };
      });
    }

    if (parsed.length === 0) {
      return { ok: false, reason: "No requirements found in input." };
    }
    this.state.rfpTitle = title;
    this.state.requirements = parsed;
    this.revokeHitl();
    this.renderAll();
    return { ok: true, count: parsed.length };
  },

  revokeHitl() {
    this.state.hitlApproved = false;
    this.state.hitlApprovedAt = null;
    this.state.hitlApproverNote = "";
  },

  approveHitl(note = "Approved via HITL gate.") {
    this.state.hitlApproved = true;
    this.state.hitlApprovedAt = new Date().toISOString();
    this.state.hitlApproverNote = note;
    this.renderHitl();
    return {
      ok: true,
      hitlApproved: true,
      approvedAt: this.state.hitlApprovedAt,
      note: this.state.hitlApproverNote
    };
  },

  setFitGapRow({ req_id, disposition, confidence, pattern, notes }) {
    const row = this.state.requirements.find((r) => r.req_id === req_id);
    if (!row) {
      return { ok: false, reason: `Unknown req_id "${req_id}". Load state first and use an existing req_id.` };
    }
    if (disposition) row.disposition = disposition;
    if (confidence) row.confidence = confidence;
    if (pattern !== undefined) row.pattern = pattern;
    if (notes !== undefined) row.notes = notes;
    this.revokeHitl();
    this.renderFitGapTable();
    this.renderKpis();
    this.renderHitl();
    return { ok: true, row: structuredClone(row) };
  },

  addRedTeamFinding({ severity, req_id, page_ref, title, impact, mitigation }) {
    const item = {
      id: `RISK-${String(this.state.risks.length + 1).padStart(3, "0")}`,
      severity: severity || "Medium",
      req_id,
      page_ref,
      title,
      impact,
      mitigation
    };
    this.state.risks.unshift(item);
    this.revokeHitl();
    this.renderRisksAndQa();
    this.renderKpis();
    this.renderHitl();
    return { ok: true, finding: item };
  },

  addClarificationQuestion({ req_id, page_ref, category, question, rationale }) {
    const item = {
      id: `QA-${String(this.state.questions.length + 1).padStart(3, "0")}`,
      req_id,
      page_ref,
      category: category || "Scope",
      question,
      rationale: rationale || ""
    };
    this.state.questions.unshift(item);
    this.renderRisksAndQa();
    return { ok: true, question: item };
  },

  setArchitectureMermaid(code, piSummary) {
    if (!String(code || "").trim()) {
      return { ok: false, reason: "Mermaid diagram code cannot be empty." };
    }
    this.state.mermaidCode = String(code).trim();
    if (piSummary) {
      this.state.piSummary = String(piSummary).trim();
    }
    const sourceEl = document.getElementById("mermaid-source");
    if (sourceEl) sourceEl.value = this.state.mermaidCode;
    const sumEl = document.getElementById("pi-summary");
    if (sumEl) sumEl.textContent = this.state.piSummary;
    this.renderMermaid();
    return { ok: true, piSummary: this.state.piSummary };
  },

  getSnapshot() {
    const counts = { "Out-of-Box": 0, Config: 0, "Custom Build": 0, "Needs SME": 0 };
    for (const r of this.state.requirements) {
      counts[r.disposition] = (counts[r.disposition] || 0) + 1;
    }
    return {
      rfpTitle: this.state.rfpTitle,
      requirementCount: this.state.requirements.length,
      counts,
      hitlApproved: this.state.hitlApproved,
      hitlApprovedAt: this.state.hitlApprovedAt,
      peerRegulatoryUrl: PEER_URL,
      requirements: this.state.requirements,
      risks: this.state.risks,
      questions: this.state.questions,
      mermaidCode: this.state.mermaidCode,
      piSummary: this.state.piSummary
    };
  },

  renderAll() {
    document.getElementById("rfp-title").textContent = this.state.rfpTitle || "—";
    document.getElementById("rfp-count").textContent = String(this.state.requirements.length);
    document.getElementById("mermaid-source").value = this.state.mermaidCode;
    document.getElementById("pi-summary").textContent = this.state.piSummary;
    this.renderKpis();
    this.renderFitGapTable();
    this.renderBacklog();
    this.renderRisksAndQa();
    this.renderHitl();
    this.renderMermaid();
  },

  renderKpis() {
    const counts = { "Out-of-Box": 0, Config: 0, "Custom Build": 0, "Needs SME": 0 };
    for (const r of this.state.requirements) {
      counts[r.disposition] = (counts[r.disposition] || 0) + 1;
    }
    document.getElementById("kpi-oob").textContent = String(counts["Out-of-Box"]);
    document.getElementById("kpi-config").textContent = String(counts.Config);
    document.getElementById("kpi-custom").textContent = String(counts["Custom Build"]);
    document.getElementById("kpi-sme").textContent = String(counts["Needs SME"]);
    document.getElementById("kpi-risks").textContent = String(this.state.risks.length);
  },

  renderFitGapTable() {
    const tbody = document.getElementById("fitgap-tbody");
    if (!tbody) return;
    tbody.replaceChildren();
    for (const row of this.state.requirements) {
      const tr = document.createElement("tr");

      const tdCit = document.createElement("td");
      const cit = document.createElement("span");
      cit.className = "citation-pill";
      cit.textContent = `${row.req_id} · ${row.page_ref}`;
      tdCit.appendChild(cit);

      const tdCat = document.createElement("td");
      const cat = document.createElement("span");
      cat.className = "cat-pill";
      cat.textContent = row.category;
      tdCat.appendChild(cat);

      const tdSum = document.createElement("td");
      tdSum.textContent = row.summary;

      const tdDisp = document.createElement("td");
      const selDisp = document.createElement("select");
      for (const opt of ["Out-of-Box", "Config", "Custom Build", "Needs SME"]) {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        o.selected = row.disposition === opt;
        selDisp.appendChild(o);
      }
      selDisp.addEventListener("change", () => {
        row.disposition = selDisp.value;
        this.revokeHitl();
        this.renderKpis();
        this.renderHitl();
      });
      tdDisp.appendChild(selDisp);

      const tdConf = document.createElement("td");
      const selConf = document.createElement("select");
      for (const opt of ["High", "Medium", "Low"]) {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        o.selected = row.confidence === opt;
        selConf.appendChild(o);
      }
      selConf.addEventListener("change", () => {
        row.confidence = selConf.value;
        this.revokeHitl();
        this.renderHitl();
      });
      tdConf.appendChild(selConf);

      const tdPat = document.createElement("td");
      const inpPat = document.createElement("input");
      inpPat.type = "text";
      inpPat.value = row.pattern;
      inpPat.addEventListener("change", () => {
        row.pattern = inpPat.value;
        this.revokeHitl();
        this.renderHitl();
      });
      tdPat.appendChild(inpPat);

      const tdNotes = document.createElement("td");
      const inpNotes = document.createElement("input");
      inpNotes.type = "text";
      inpNotes.value = row.notes;
      inpNotes.addEventListener("change", () => {
        row.notes = inpNotes.value;
        this.revokeHitl();
        this.renderHitl();
      });
      tdNotes.appendChild(inpNotes);

      tr.append(tdCit, tdCat, tdSum, tdDisp, tdConf, tdPat, tdNotes);
      tbody.appendChild(tr);
    }
  },

  renderBacklog() {
    const list = document.getElementById("pi-backlog-list");
    if (!list) return;
    list.replaceChildren();
    let total = 0;
    for (const item of this.state.piBacklog) {
      total += item.points;
      const card = document.createElement("div");
      card.className = "item-card";
      card.innerHTML = `
        <div class="item-card-head">
          <h4>${this.escape(item.epic)}</h4>
          <span class="pill pill-info">${item.points} SP</span>
        </div>
        <p>${this.escape(item.notes)}</p>
        <p><span class="citation-pill">${this.escape(item.reqs.join(", "))}</span></p>
      `;
      list.appendChild(card);
    }
    const totalEl = document.getElementById("pi-total-pts");
    if (totalEl) totalEl.textContent = `${total} SP`;
  },

  renderRisksAndQa() {
    const risksList = document.getElementById("risks-list");
    if (risksList) {
      risksList.replaceChildren();
      for (const r of this.state.risks) {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-card-head">
            <h4>${this.escape(r.title)}</h4>
            <span class="pill sev-${this.escape(r.severity)}">${this.escape(r.severity)}</span>
          </div>
          <p><span class="citation-pill">${this.escape(r.req_id)} · ${this.escape(r.page_ref)}</span></p>
          <p><strong>Impact:</strong> ${this.escape(r.impact)}</p>
          <p><strong>Mitigation:</strong> ${this.escape(r.mitigation)}</p>
        `;
        risksList.appendChild(card);
      }
    }

    const qaList = document.getElementById("qa-list");
    if (qaList) {
      qaList.replaceChildren();
      for (const q of this.state.questions) {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-card-head">
            <h4>${this.escape(q.id)} · ${this.escape(q.category)}</h4>
            <span class="citation-pill">${this.escape(q.req_id)} · ${this.escape(q.page_ref)}</span>
          </div>
          <p><strong>Q:</strong> ${this.escape(q.question)}</p>
          ${q.rationale ? `<p><strong>Rationale:</strong> ${this.escape(q.rationale)}</p>` : ""}
        `;
        qaList.appendChild(card);
      }
    }
  },

  renderHitl() {
    const approved = this.state.hitlApproved;
    const badge = document.getElementById("hitl-badge");
    if (badge) {
      badge.textContent = approved ? "HITL Approved" : "HITL Pending";
      badge.className = `status-pill ${approved ? "status-approved" : "status-pending"}`;
    }
    const statusText = document.getElementById("hitl-status-text");
    if (statusText) {
      statusText.textContent = approved
        ? "Fit-Gap Matrix approved. Client-side CSV and Markdown exports are unlocked."
        : "Exports are locked until a human architect approves the Fit-Gap Matrix.";
    }
    const tsEl = document.getElementById("hitl-timestamp");
    if (tsEl) {
      tsEl.textContent = approved && this.state.hitlApprovedAt
        ? `Approved at ${new Date(this.state.hitlApprovedAt).toLocaleString()}`
        : "";
    }
    const btnCsv = document.getElementById("btn-export-csv");
    const btnMd = document.getElementById("btn-export-md");
    if (btnCsv) btnCsv.disabled = !approved;
    if (btnMd) btnMd.disabled = !approved;
  },

  async renderMermaid() {
    const container = document.getElementById("mermaid-preview");
    if (!container) return;
    const code = this.state.mermaidCode;
    try {
      if (!mermaidModule) {
        mermaidModule = (await import("https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs")).default;
        mermaidModule.initialize({ startOnLoad: false, theme: "neutral", securityLevel: "strict" });
      }
      const id = `arch-${Date.now()}`;
      const { svg } = await mermaidModule.render(id, code);
      container.innerHTML = svg;
    } catch {
      const pre = document.createElement("pre");
      pre.style.margin = "0";
      pre.style.fontFamily = "var(--mono)";
      pre.style.fontSize = "0.8rem";
      pre.textContent = code;
      container.replaceChildren(pre);
    }
  },

  exportCsv() {
    if (!this.state.hitlApproved) {
      this.showToast("HITL approval required before exporting CSV.");
      return;
    }
    const header = ["req_id", "page_ref", "category", "summary", "disposition", "confidence", "pattern", "notes"];
    const rows = this.state.requirements.map((r) =>
      header.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    this.downloadBlob(csv, "bfsi-fit-gap-matrix.csv", "text/csv;charset=utf-8");
    this.showToast("Downloaded bfsi-fit-gap-matrix.csv.");
  },

  exportMarkdown() {
    if (!this.state.hitlApproved) {
      this.showToast("HITL approval required before exporting Brief (.md).");
      return;
    }
    const snap = this.getSnapshot();
    const lines = [
      `# ${snap.rfpTitle} — Executive BidOps Brief`,
      "",
      `- **HITL Approved:** ${snap.hitlApprovedAt}`,
      `- **Requirements:** ${snap.requirementCount} (Out-of-Box: ${snap.counts["Out-of-Box"]}, Config: ${snap.counts.Config}, Custom Build: ${snap.counts["Custom Build"]}, Needs SME: ${snap.counts["Needs SME"]})`,
      "",
      "## Fit-Gap Matrix",
      "| Citation | Category | Disposition | Confidence | Pattern | Summary | Notes |",
      "|---|---|---|---|---|---|---|",
      ...snap.requirements.map((r) =>
        `| ${r.req_id} (${r.page_ref}) | ${r.category} | ${r.disposition} | ${r.confidence} | ${r.pattern} | ${r.summary} | ${r.notes} |`
      ),
      "",
      "## Target Architecture (Mermaid)",
      "```mermaid",
      snap.mermaidCode,
      "```",
      "",
      "## SAFe PI Summary",
      snap.piSummary,
      "",
      "## Red-Team Risk Register",
      ...snap.risks.map((r) => `- **[${r.severity}] ${r.title}** (\`${r.req_id} · ${r.page_ref}\`) — Impact: ${r.impact} Mitigation: ${r.mitigation}`),
      "",
      "## Pre-Bid Clarification Questions",
      ...snap.questions.map((q) => `- **${q.id}** (\`${q.req_id} · ${q.page_ref}\`, ${q.category}): ${q.question}${q.rationale ? ` *(Rationale: ${q.rationale})*` : ""}`)
    ];
    this.downloadBlob(lines.join("\n"), "bfsi-executive-brief.md", "text/markdown;charset=utf-8");
    this.showToast("Downloaded bfsi-executive-brief.md.");
  },

  downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  showToast(message) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  },

  escape(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
};

BidOpsApp.init();
