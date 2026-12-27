// Mounts the unmodified Open Agentic Web browser runtime into #agent-app.

class BidOpsAssistantMount {
  static GREETING = "I am the BFSI BidOps Swarm orchestrator. I can decompose your loaded Trade Finance RFP, score COTS Fit-Gap rows, update the Mermaid SAFe architecture, log Red-Team risks, check public regulatory rules via the peer site (after your consent), and request HITL approval before export.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href
      });
      BidOpsAssistantMount.engine = booted.engine;
      const needsKey = !booted.engine.mockLLM
        && !booted.engine.publisherFundedLLM
        && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      if (status) {
        status.textContent = needsKey
          ? "Runtime connected. Add your AI provider key in 'AI model settings (BYOK)' below to chat live. Workbench controls work offline without a key."
          : "Assistant connected to this workbench.";
      }
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      if (first && !needsKey) {
        first.textContent = BidOpsAssistantMount.GREETING;
      }
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent = "The assistant runtime could not initialize. You can still use the full workbench directly.";
      }
      console.error("BidOps assistant startup failed:", error);
      return null;
    }
  }
}

BidOpsAssistantMount.start();
