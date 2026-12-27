// Read-only public regulatory knowledge shared by peer-reg-node through its action bridge.
// Runs inside the isolated bridge frame on peer-reg-node's origin.

const REGULATORY_RULES = [
  {
    id: "REG-RBI-LOC-01",
    topic: "rbi",
    keywords: ["rbi", "localization", "residency", "data", "india", "storage", "sovereignty"],
    authority: "Reserve Bank of India (DPSS.CO.OD No. 2785/06.08.005/2017-18)",
    summary: "End-to-end payment transaction data, customer/settlement instructions, and audit logs for Indian payment systems must be stored strictly in systems located in India. Cross-border leg copies may be mirrored transiently for processing but must be purged or returned to India within 24 hours.",
    checks: [
      "Verify primary DB, DR region, backups, and SIEM logs reside in India regions (e.g., ap-south-1 / ap-south-2).",
      "Confirm vendor SaaS telemetry and support tooling do not persist raw PAN/account data offshore.",
      "Document 24-hour purge SLA for offshore processing legs in the Red-Team risk register."
    ]
  },
  {
    id: "REG-KYC-AML-02",
    topic: "kyc",
    keywords: ["kyc", "aml", "sanctions", "ofac", "pep", "pmla", "tbml", "screening"],
    authority: "FATF / RBI KYC Master Direction / PMLA",
    summary: "Trade finance and cross-border payment flows must perform real-time sanctions, PEP, vessel/dual-use goods, and Trade-Based Money Laundering (TBML) screening before LC issuance, amendment, bill settlement, or outward remittance.",
    checks: [
      "Enforce pre-execution screening hooks on LC issue/amend and SWIFT pacs.008 release.",
      "Retain immutable screening hit/override decisions and maker-checker sign-off for statutory retention (5-10 years).",
      "Include dual-use goods and vessel IMO number checks for documentary trade."
    ]
  },
  {
    id: "REG-UCP600-03",
    topic: "ucp600",
    keywords: ["ucp", "ucp600", "lc", "letter of credit", "discrepancy", "isbp", "doc"],
    authority: "ICC UCP 600 & ISBP 821",
    summary: "Under UCP 600 Article 14, an issuing/confirming bank has a maximum of 5 banking days following presentation to examine documents and determine compliance solely on the face of the presentation.",
    checks: [
      "Track 5-banking-day SLA timers with automated escalation alerts.",
      "Support structured discrepancy notice generation citing exact UCP 600 articles.",
      "Maintain full audit trail of applicant waiver approvals before releasing discrepant bills."
    ]
  },
  {
    id: "REG-EDPMS-04",
    topic: "edpms",
    keywords: ["edpms", "idms", "xos", "fema", "export", "import", "shipping bill"],
    authority: "RBI FEMA / EDPMS & IDPMS",
    summary: "Authorized Dealer (AD) banks must report export bills, realizations, and write-offs to EDPMS and import remittances/Bills of Entry to IDPMS within prescribed RBI timelines, and monitor overdue export bills (historically tracked via XOS/EDPMS).",
    checks: [
      "Validate automated XML/API ingestion and reconciliation for EDPMS/IDPMS reporting.",
      "Provide exception queues for unmatched shipping bills, IRM/ORM knock-off, and overdue alerts.",
      "Confirm batch cut-off windows and error re-submission handling in UAT."
    ]
  },
  {
    id: "REG-ISO20022-05",
    topic: "iso20022",
    keywords: ["iso", "iso20022", "pacs", "pacs.008", "cbpr", "swift", "mx", "mt700", "structured"],
    authority: "SWIFT CBPR+ / ISO 20022",
    summary: "Cross-border payment flows migrating to ISO 20022 (e.g., pacs.008, pacs.009, camt.053) require structured postal addresses, LEI/BIC enrichment, and end-to-end UETR preservation; Trade Finance continues to interoperate with SWIFT MT 7xx categories.",
    checks: [
      "Verify canonical ISO 20022 schema validation and structured address truncation rules.",
      "Confirm MT-to-MX coexistence/translation gateways where legacy corridors remain.",
      "Preserve UETR end-to-end across core banking, payment hub, and reconciliation."
    ]
  }
];

function lookupRegulatoryRule(args = {}) {
  const query = String(args.query || "").trim().toLowerCase();
  if (!query) {
    return {
      ok: true,
      note: "Showing all public regulatory rule summaries (synthetic reference data; not legal advice).",
      rules: REGULATORY_RULES.map(({ id, topic, authority, summary, checks }) => ({
        id, topic, authority, summary, checks
      }))
    };
  }
  const matches = REGULATORY_RULES.filter((rule) =>
    rule.id.toLowerCase().includes(query) ||
    rule.topic.includes(query) ||
    rule.authority.toLowerCase().includes(query) ||
    rule.summary.toLowerCase().includes(query) ||
    rule.keywords.some((k) => query.includes(k) || k.includes(query))
  );
  if (matches.length === 0) {
    return {
      ok: true,
      query,
      rules: [],
      note: "No matching public rule found. Mark as Needs SME / Compliance Officer Review."
    };
  }
  return {
    ok: true,
    query,
    note: "Public reference summaries only; confirm bank-specific interpretations with Compliance/Legal.",
    rules: matches.map(({ id, topic, authority, summary, checks }) => ({
      id, topic, authority, summary, checks
    }))
  };
}

export function registerActions(actions) {
  actions.register({
    name: "lookup_regulatory_rule",
    description: "Look up public banking regulatory rules (RBI data localization, KYC/AML/TBML, UCP 600, EDPMS/IDPMS/XOS, ISO 20022 CBPR+).",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: {
          type: "string",
          description: "Keyword or standard name, e.g. 'rbi', 'kyc', 'ucp600', 'edpms', 'iso20022', or empty for all rules."
        }
      }
    },
    execute: lookupRegulatoryRule
  });
}
