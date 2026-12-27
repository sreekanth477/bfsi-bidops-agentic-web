// Registers BFSI BidOps Workbench actions with the Open Agentic Web browser runtime.
// Loaded via agent-manifest.json ("actions.module"). Only names in "actions.agentTools"
// become model tools, exposed as website_<name>.
//
// Both manual UI buttons and the in-browser agent network share BidOpsApp methods.
import { BidOpsApp } from "./app.js";

export function registerActions(actions) {
  actions.register({
    name: "get_workbench_state",
    description: "Read the active RFP title, requirement list with req_id/page_ref citations, Fit-Gap dispositions, Red-Team risks, pre-bid Q&A, Mermaid code, and HITL approval status.",
    effect: "read",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false
    },
    execute: () => BidOpsApp.getSnapshot()
  });

  actions.register({
    name: "load_sample_rfp",
    description: "Load or reset the built-in 15-requirement synthetic Trade Finance RFP into the workbench.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false
    },
    execute: () => BidOpsApp.loadSampleRfp()
  });

  actions.register({
    name: "set_fit_gap_row",
    description: "Update the disposition, confidence, COTS pattern, or architect notes for an existing requirement row identified by req_id.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["req_id", "disposition"],
      properties: {
        req_id: { type: "string", description: "Existing requirement ID, e.g. TF-004." },
        disposition: {
          type: "string",
          enum: ["Out-of-Box", "Config", "Custom Build", "Needs SME"],
          description: "COTS Fit-Gap disposition."
        },
        confidence: {
          type: "string",
          enum: ["High", "Medium", "Low"],
          description: "Confidence level."
        },
        pattern: { type: "string", description: "Public COTS or architecture pattern." },
        notes: { type: "string", description: "Grounded architect notes citing req_id and page_ref." }
      }
    },
    execute: (args) => BidOpsApp.setFitGapRow(args)
  });

  actions.register({
    name: "add_red_team_finding",
    description: "Append a cited compliance or delivery risk finding to the Red-Team Risk Register.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["severity", "req_id", "page_ref", "title", "impact", "mitigation"],
      properties: {
        severity: { type: "string", enum: ["Critical", "High", "Medium", "Low"] },
        req_id: { type: "string", description: "Cited requirement ID." },
        page_ref: { type: "string", description: "Cited page reference, e.g. p.5." },
        title: { type: "string", description: "Short risk title." },
        impact: { type: "string", description: "Impact if unmitigated." },
        mitigation: { type: "string", description: "Concrete mitigation step." }
      }
    },
    execute: (args) => BidOpsApp.addRedTeamFinding(args)
  });

  actions.register({
    name: "add_clarification_question",
    description: "Append a cited pre-bid clarification question for the bank.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["req_id", "page_ref", "question"],
      properties: {
        req_id: { type: "string", description: "Cited requirement ID." },
        page_ref: { type: "string", description: "Cited page reference." },
        category: { type: "string", description: "Topic, e.g. Regulatory, SLA, Integration, Migration." },
        question: { type: "string", description: "Clear pre-bid question." },
        rationale: { type: "string", description: "Why the answer changes scope or risk." }
      }
    },
    execute: (args) => BidOpsApp.addClarificationQuestion(args)
  });

  actions.register({
    name: "set_architecture_mermaid",
    description: "Update the Mermaid target architecture diagram and optional SAFe PI summary.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["mermaidCode"],
      properties: {
        mermaidCode: { type: "string", description: "Valid Mermaid flowchart or sequenceDiagram code." },
        piSummary: { type: "string", description: "Optional concise SAFe PI effort summary." }
      }
    },
    execute: (args) => BidOpsApp.setArchitectureMermaid(args.mermaidCode, args.piSummary)
  });

  actions.register({
    name: "request_hitl_approval",
    description: "Grant Human-in-the-Loop approval for the Fit-Gap Matrix so client-side CSV and Markdown exports unlock. Always requires visitor confirmation.",
    effect: "irreversible",
    availability: "local-only",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        note: { type: "string", description: "Optional architect sign-off note." }
      }
    },
    execute: (args) => BidOpsApp.approveHitl(args?.note || "Approved via agent confirmation gate.")
  });
}
