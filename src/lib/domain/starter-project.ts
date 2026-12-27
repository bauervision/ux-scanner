import type { UxSandbox } from "./types";

export interface StarterProjectFile {
  relativePath: string;
  content: string;
}

/**
 * Generates a standalone, runnable Vite + React + TypeScript test project
 * that embeds the interactive UX prototype alongside its UX brief & checklist.
 */
export function buildStarterProjectFiles(sandbox: UxSandbox): StarterProjectFile[] {
  const pkgName = `ux-test-${sandbox.slug}`;
  const safeHtmlLiteral = JSON.stringify(sandbox.html);
  const safeChecklist = JSON.stringify(sandbox.checklist, null, 2);

  const packageJson = JSON.stringify(
    {
      name: pkgName,
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "vite --host 127.0.0.1",
        build: "tsc && vite build",
        preview: "vite preview --host 127.0.0.1",
      },
      dependencies: {
        react: "^19.0.0",
        "react-dom": "^19.0.0",
      },
      devDependencies: {
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
        "@vitejs/plugin-react": "^4.3.4",
        typescript: "^5.7.2",
        vite: "^6.1.0",
      },
    },
    null,
    2,
  );

  const tsconfigJson = JSON.stringify(
    {
      compilerOptions: {
        target: "ES2020",
        useDefineForClassFields: true,
        lib: ["ES2020", "DOM", "DOM.Iterable"],
        module: "ESNext",
        skipLibCheck: true,
        moduleResolution: "bundler",
        allowImportingTsExtensions: true,
        isolatedModules: true,
        moduleDetection: "force",
        noEmit: true,
        jsx: "react-jsx",
        strict: true,
      },
      include: ["src"],
    },
    null,
    2,
  );

  const viteConfig = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
  },
});
`;

  const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${sandbox.title} — UX Test Project</title>
  </head>
  <body style="margin:0;background:#090b10;color:#e7e9ef;font-family:system-ui,-apple-system,sans-serif;">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

  const mainTsx = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

  const appTsx = `import { useState } from "react";

const PROTOTYPE_HTML = ${safeHtmlLiteral};
const CHECKLIST: string[] = ${safeChecklist};

export function App() {
  const [viewport, setViewport] = useState<"full" | "tablet" | "mobile">("full");
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const width = viewport === "full" ? "100%" : viewport === "tablet" ? "768px" : "390px";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", height: "100vh", overflow: "hidden" }}>
      <aside style={{ borderRight: "1px solid #232a38", background: "#0f131b", padding: "18px", overflowY: "auto" }}>
        <div style={{ fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#34d399", fontWeight: 600 }}>
          UX Scanner Test Project
        </div>
        <h1 style={{ fontSize: "18px", margin: "8px 0 6px", lineHeight: 1.3 }}>${sandbox.title}</h1>
        <p style={{ fontSize: "13px", color: "#94a3b8", lineHeight: 1.5, margin: "0 0 16px" }}>
          ${sandbox.principleSummary}
        </p>

        <div style={{ marginBottom: "16px" }}>
          <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", marginBottom: "8px" }}>Viewport</div>
          <div style={{ display: "flex", gap: "6px" }}>
            {(["full", "tablet", "mobile"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewport(mode)}
                style={{
                  flex: 1,
                  padding: "6px 8px",
                  borderRadius: "6px",
                  border: viewport === mode ? "1px solid #34d399" : "1px solid #232a38",
                  background: viewport === mode ? "rgba(52,211,153,0.14)" : "#151a24",
                  color: viewport === mode ? "#6ee7b7" : "#cbd5e1",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", marginBottom: "8px" }}>
          Evaluation Checklist
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {CHECKLIST.map((item, idx) => (
            <label key={idx} style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "12px", color: "#cbd5e1", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(checked[idx])}
                onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              />
              <span style={{ textDecoration: checked[idx] ? "line-through" : "none", opacity: checked[idx] ? 0.6 : 1 }}>
                {item}
              </span>
            </label>
          ))}
        </div>
      </aside>

      <main style={{ background: "#090b10", display: "flex", justifyContent: "center", alignItems: "stretch", padding: "16px", overflow: "auto" }}>
        <iframe
          title="${sandbox.title}"
          srcDoc={PROTOTYPE_HTML}
          sandbox="allow-scripts"
          style={{
            width,
            height: "100%",
            border: "1px solid #232a38",
            borderRadius: "12px",
            background: "#0b0e14",
            transition: "width 180ms ease",
          }}
        />
      </main>
    </div>
  );
}
`;

  const readme = `# ${sandbox.title} — UX Scanner Test Project

> ${sandbox.subtitle}

Generated by **UX Scanner** so you can evaluate and iterate on this UX principle in an isolated project.

## Quick Start

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

You can also open \`public/prototype.html\` directly in a browser, or read \`UX-BRIEF.md\` for the full implementation brief and real-world guidance.
`;

  return [
    { relativePath: "package.json", content: packageJson },
    { relativePath: "tsconfig.json", content: tsconfigJson },
    { relativePath: "vite.config.ts", content: viteConfig },
    { relativePath: "index.html", content: indexHtml },
    { relativePath: "src/main.tsx", content: mainTsx },
    { relativePath: "src/App.tsx", content: appTsx },
    { relativePath: "public/prototype.html", content: sandbox.html },
    { relativePath: "UX-BRIEF.md", content: sandbox.agentBrief },
    { relativePath: "README.md", content: readme },
  ];
}
