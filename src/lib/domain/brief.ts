import type { PortfolioApp, QaThread, UxPattern } from "./types";

export function buildPatternAgentBrief(pattern: UxPattern, targetApp?: PortfolioApp): string {
  const lines: string[] = [
    `# UX Implementation Brief: ${pattern.title}`,
    "",
    `> ${pattern.tagline}`,
    "",
    `- **Maturity**: ${pattern.maturity}`,
    `- **Category**: ${pattern.category}`,
    `- **Evidence**: ${pattern.evidenceStrength}`,
  ];

  if (targetApp) {
    lines.push(`- **Target App**: ${targetApp.name} (${targetApp.stack || targetApp.platform})`);
  }

  lines.push("", "## Summary", pattern.summary);

  if (pattern.realWorldExamples.length > 0) {
    lines.push("", "## Real-World Reference Implementations");
    for (const ex of pattern.realWorldExamples) {
      lines.push(`- **${ex.product}**: ${ex.howTheyUseIt} — _Why it works:_ ${ex.whyItWorks}`);
    }
  }

  if (pattern.implementationSteps.length > 0) {
    lines.push("", "## Implementation Requirements");
    for (const step of pattern.implementationSteps) {
      lines.push(`- [ ] ${step}`);
    }
  }

  if (pattern.accessibilityNotes.length > 0) {
    lines.push("", "## Accessibility & Keyboard Verification");
    for (const note of pattern.accessibilityNotes) {
      lines.push(`- [ ] ${note}`);
    }
  }

  if (pattern.avoidWhen.length > 0 || pattern.tradeoffs.length > 0) {
    lines.push("", "## Guardrails & Tradeoffs");
    for (const item of [...pattern.avoidWhen, ...pattern.tradeoffs]) {
      lines.push(`- ${item}`);
    }
  }

  return lines.join("\n");
}

export function buildQaAgentBrief(thread: QaThread, targetApp?: PortfolioApp): string {
  const lines: string[] = [
    `# UX Implementation Brief (from Ask UX)`,
    "",
    `## Question`,
    thread.question,
    "",
    `## Verdict`,
    thread.verdict,
    "",
    `## Recommended Pattern`,
    thread.recommendedPattern,
  ];

  if (targetApp) {
    lines.push("", `## Target App`, `${targetApp.name} (${targetApp.stack || targetApp.platform})`);
  }

  if (thread.realWorldExamples.length > 0) {
    lines.push("", "## Real-World Examples");
    for (const ex of thread.realWorldExamples) {
      lines.push(`- **${ex.product}**: ${ex.howTheyUseIt} (${ex.whyItWorks})`);
    }
  }

  if (thread.implementationChecklist.length > 0) {
    lines.push("", "## Implementation Checklist");
    for (const item of thread.implementationChecklist) {
      lines.push(`- [ ] ${item}`);
    }
  }

  if (thread.accessibilityChecklist.length > 0) {
    lines.push("", "## Accessibility Checklist");
    for (const item of thread.accessibilityChecklist) {
      lines.push(`- [ ] ${item}`);
    }
  }

  if (thread.antiPatterns.length > 0) {
    lines.push("", "## Anti-Patterns to Avoid");
    for (const anti of thread.antiPatterns) {
      lines.push(`- ${anti}`);
    }
  }

  return lines.join("\n");
}
