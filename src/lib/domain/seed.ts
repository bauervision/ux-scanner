import { buildPatternAgentBrief } from "./brief";
import { DEFAULT_GEMINI_MODEL } from "./models";
import {
  SANDBOX_AI_INTENT_PREVIEW_HTML,
  SANDBOX_COMMAND_PALETTE_HTML,
  SANDBOX_INLINE_CONFIRM_HTML,
  SANDBOX_OPTIMISTIC_UNDO_HTML,
} from "./seed-sandboxes";
import type {
  PortfolioApp,
  QaThread,
  ResearchCycle,
  UxPattern,
  UxSandbox,
  WorkspaceData,
} from "./types";

const NOW = "2026-12-27T21:00:00.000Z";

export function createSeedWorkspace(sandboxRootDir = "C:\\dev\\ux-sandboxes"): WorkspaceData {
  const apps: PortfolioApp[] = [
    {
      id: "app_radar",
      name: "RADAR",
      tagline: "Workspace-first AI research & opportunity discovery platform",
      platform: "ai-workspace",
      stack: "Next.js · Tailwind · Firestore · Gemini",
      currentUxChallenges: [
        "Surfacing long-running research progress without cluttering the discovery feed",
        "Helping users evaluate & triage findings rapidly without modal fatigue",
      ],
      uxGoals: [
        "Make AI provenance and evidence citations effortless to verify",
        "Keep desktop views locked to viewport height with zero awkward page scrolling",
      ],
      accentHue: "#34d399",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "app_creative_studio",
      name: "Vision Studio Apps",
      tagline: "Creative desktop-first tools (Easel, Frames, Lightwell, Realm Audio)",
      platform: "creative-tool",
      stack: "React · TypeScript · Canvas / Web Audio",
      currentUxChallenges: [
        "Balancing high control density with approachable first-time onboarding",
        "Providing safe, fast destructive actions inside dense inspector rails",
      ],
      uxGoals: [
        "Sub-50ms tactile responsiveness with keyboard-first shortcuts",
        "Progressive disclosure that hides power controls until relevant",
      ],
      accentHue: "#a78bfa",
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const patterns: UxPattern[] = [
    {
      id: "pat_inline_confirm",
      slug: "inline-two-step-destructive-confirmation",
      title: "Inline Two-Step Destructive Confirmation",
      tagline:
        "Replace blocking confirmation modals with layout-stable, in-place Cancel / Confirm controls.",
      summary:
        "Confirmation dialogs train users to reflexively click 'OK' while forcing their eyes and pointer across the screen. Replacing modals with an in-place two-step confirmation preserves spatial context, eliminates backdrop fatigue, and pairs cleanly with Escape-to-cancel and an optional Undo toast.",
      category: "interaction",
      maturity: "battle-tested",
      evidenceStrength: "strong",
      status: "adopt",
      whenToUse: [
        "Deleting items in lists, rows, layers, tracks, API keys, or toolbar items",
        "Reverting local drafts or clearing filters where accidental clicks are possible",
      ],
      avoidWhen: [
        "Catastrophic, irreversible account or billing deletion (use typed confirmation instead)",
      ],
      tradeoffs: [
        "Requires reserving stable horizontal width for the Cancel / Confirm pair so sibling controls do not jitter",
        "Only one row should remain armed at a time to prevent accidental double confirmation",
      ],
      accessibilityNotes: [
        "Move focus cleanly to the Cancel button (safe default) or announce armed state via aria-live",
        "Support Escape key to disarm immediately and return focus to the original trigger",
      ],
      realWorldExamples: [
        {
          product: "Linear",
          howTheyUseIt:
            "Inline action confirmations and immediate undo toasts for triage & issue edits.",
          whyItWorks: "Keeps keyboard-first users in flow without breaking spatial continuity.",
          url: "https://linear.app",
        },
        {
          product: "Vercel Dashboard",
          howTheyUseIt:
            "Contextual inline confirmations for environment variable & preview removals.",
          whyItWorks:
            "Prevents accidental clicks while avoiding heavy modal stacking on dense tables.",
          url: "https://vercel.com",
        },
        {
          product: "Stripe Workbench",
          howTheyUseIt:
            "Localized popover/inline confirmations paired with audit logs for developer controls.",
          whyItWorks: "High speed for repeat workflows while preserving deliberate friction.",
          url: "https://stripe.com",
        },
      ],
      implementationSteps: [
        "Track a single armedItemId in component state instead of a modal open boolean",
        "Reserve fixed min-width on the action container so swapping Delete -> Cancel/Confirm causes 0px layout shift",
        "Bind Escape and blur-outside cleanup to reset armedItemId safely",
        "Pair deletion with a brief non-blocking Undo toast where recovery is feasible",
      ],
      sourceUrls: [
        {
          title:
            "Nielsen Norman Group — Confirmation Dialogs Can Prevent User Errors — If Not Overused",
          url: "https://www.nngroup.com/articles/confirmation-dialog/",
        },
      ],
      applicableAppIds: ["app_radar", "app_creative_studio"],
      sourceCycleId: "cyc_seed_01",
      sandboxId: "sbx_inline_confirm",
      notes: "Core Bauervision UI standard — verified directly in Sandbox Lab.",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pat_cmd_palette",
      slug: "command-palette-contextual-discovery",
      title: "Command Palette + Shortcut Graduation",
      tagline:
        "Turn every deep menu action into a searchable Cmd/Ctrl+K command that teaches shortcuts organically.",
      summary:
        "Modern power applications unify navigation, mutations, and settings behind a single fuzzy-searchable command menu. Showing each command's keyboard chord right beside the search result lets newcomers discover features by intent while effortlessly graduating into power-user speed.",
      category: "navigation",
      maturity: "battle-tested",
      evidenceStrength: "strong",
      status: "evaluating",
      whenToUse: [
        "Apps with 15+ actions, views, filters, or tools across multiple workspaces",
        "Desktop-first creative tools, developer studios, and research apps",
      ],
      avoidWhen: ["Simple single-purpose consumer flows where visible primary buttons are clearer"],
      tradeoffs: [
        "Never hide essential primary actions exclusively inside Cmd+K — always pair with a visible trigger button",
        "Requires thoughtful verb+noun synonyms so search matches user mental models",
      ],
      accessibilityNotes: [
        "Implement combobox/listbox ARIA roles with aria-activedescendant for screen readers",
        "Trap focus inside the palette while open and restore focus to the invoker on Escape",
      ],
      realWorldExamples: [
        {
          product: "Linear",
          howTheyUseIt:
            "Universal Cmd+K palette with contextual prioritization based on the currently open issue.",
          whyItWorks:
            "Reduces pointer travel to near zero while keeping the main UI ultra-minimal.",
          url: "https://linear.app",
        },
        {
          product: "Figma",
          howTheyUseIt:
            "Quick Actions (Cmd+/) searches menu items, plugins, and component actions with shortcut hints.",
          whyItWorks:
            "Eliminates hunting through 8-level desktop menus without memorizing every hotkey.",
          url: "https://figma.com",
        },
        {
          product: "Raycast",
          howTheyUseIt: "Sub-50ms ranked fuzzy search with recent actions pinned at the top.",
          whyItWorks:
            "Rewarding muscle memory turns frequent multi-click chores into 2-keystroke reflexes.",
          url: "https://raycast.com",
        },
      ],
      implementationSteps: [
        "Register a centralized command registry with label, group, keywords, shortcut hint, and handler",
        "Expose a visible search pill in the top header advertising Ctrl/Cmd+K",
        "Support ArrowUp/ArrowDown wrapping, Enter execution, and Escape dismissal",
        "Boost recently executed commands and current-screen contextual actions to the top",
      ],
      sourceUrls: [
        {
          title: "Rauno Freiberg — Invisible Details of Interaction Design",
          url: "https://rauno.me/craft/interaction-design",
        },
      ],
      applicableAppIds: ["app_radar", "app_creative_studio"],
      sourceCycleId: "cyc_seed_01",
      sandboxId: "sbx_cmd_palette",
      notes: "",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pat_optimistic_undo",
      slug: "optimistic-ui-with-undo-rollback",
      title: "Optimistic UI with Undo Toast & Graceful Rollback",
      tagline:
        "Reflect user intent in 0ms, offer a calm Undo window, and roll back cleanly only if persistence fails.",
      summary:
        "Waiting 400–1500ms on network round-trips for routine toggles, archives, or status updates makes even well-engineered apps feel sluggish. Optimistic updates apply the expected state immediately, surface a non-blocking Undo toast for reversible safety, and restore prior state transparently if the server rejects the mutation.",
      category: "feedback",
      maturity: "battle-tested",
      evidenceStrength: "strong",
      status: "adopt",
      whenToUse: [
        "High-frequency triage actions: archiving, bookmarking, tagging, reordering, status toggles",
        "Local-first and cloud-synced workspaces where 99%+ of mutations succeed",
      ],
      avoidWhen: [
        "Irreversible external side effects like charging a card or sending an external email (delay dispatch during the Undo window instead)",
      ],
      tradeoffs: [
        "Requires clean client-side snapshot rollback and clear error recovery messaging on failure",
      ],
      accessibilityNotes: [
        "Announce toast updates in a polite aria-live region and ensure the Undo button is keyboard reachable",
        "Keep Undo visible for at least 4–6 seconds and pause auto-dismiss on hover or focus",
      ],
      realWorldExamples: [
        {
          product: "Gmail",
          howTheyUseIt:
            "Instant archive/delete with a bottom-left Undo toast and delayed 'Undo Send' window.",
          whyItWorks: "Replaces confirmation anxiety with speed + reversibility.",
          url: "https://mail.google.com",
        },
        {
          product: "Superhuman",
          howTheyUseIt: "Sub-100ms local state transitions for every email action with Z-to-undo.",
          whyItWorks: "Perceived speed becomes the product's signature ergonomic feel.",
          url: "https://superhuman.com",
        },
      ],
      implementationSteps: [
        "Snapshot previous item state and index before applying the optimistic UI mutation",
        "Render a compact Undo toast with pause-on-hover countdown",
        "Catch mutation errors and restore the exact prior state with a calm, actionable explanation",
      ],
      sourceUrls: [
        {
          title: "Nielsen Norman Group — Response Times: The 3 Important Limits",
          url: "https://www.nngroup.com/articles/response-times-3-important-limits/",
        },
      ],
      applicableAppIds: ["app_radar"],
      sourceCycleId: "cyc_seed_01",
      sandboxId: "sbx_optimistic_undo",
      notes: "",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pat_ai_intent_preview",
      slug: "ai-streaming-intent-preview-diff-gate",
      title: "AI Streaming Intent Preview & Diff Gate",
      tagline:
        "Show the AI's plan, retrieved evidence, and exact proposed diff before mutating user workspace state.",
      summary:
        "Black-box 'magic AI buttons' erode user trust whenever an agent surprises the user or silently edits workspace data. Emerging 2025–2026 AI-native UX replaces opaque spinners with progressive intent disclosure: stream concise reasoning steps, highlight grounded citations, preview the exact structured diff, and let the user accept or reject with one click.",
      category: "ai-native",
      maturity: "emerging",
      evidenceStrength: "strong",
      status: "evaluating",
      whenToUse: [
        "Any AI workflow that writes, refactors, reorganizes, or summarizes durable user data",
        "Multi-step research or generation pipelines taking more than 2 seconds",
      ],
      avoidWhen: [
        "Read-only autocomplete or instant formatting where inline ghost text is lighter",
      ],
      tradeoffs: [
        "Adds one intentional review click before mutation — worth it for trust, but should allow batch acceptance for repetitive changes",
      ],
      accessibilityNotes: [
        "Do not spam screen readers with token-by-token live announcements; announce stage transitions instead",
        "Ensure diffs do not rely solely on red/green color — include +/- prefixes and clear labels",
      ],
      realWorldExamples: [
        {
          product: "Cursor",
          howTheyUseIt: "Streams edits into inline diffs with per-hunk Accept/Reject controls.",
          whyItWorks: "Keeps the human firmly in the driver's seat while delivering full AI speed.",
          url: "https://cursor.com",
        },
        {
          product: "Perplexity",
          howTheyUseIt:
            "Shows query expansion, source retrieval cards, and inline numbered citations as it synthesizes.",
          whyItWorks: "Turns wait time into transparent proof of rigor.",
          url: "https://perplexity.ai",
        },
        {
          product: "RADAR",
          howTheyUseIt:
            "Explicit Research Trace (plan → search → evaluate → recommend) with non-mutating proposals.",
          whyItWorks: "Separates unverified AI interpretations from user-approved workspace truth.",
        },
      ],
      implementationSteps: [
        "Break long AI jobs into explicit, user-legible stages with timestamps and counts",
        "Render proposed changes in an inspectable side-by-side or unified diff before persisting",
        "Provide explicit Apply and Reject actions that leave state untouched on cancellation",
      ],
      sourceUrls: [
        {
          title: "Google PAIR — People + AI Guidebook (Explainability & Trust)",
          url: "https://pair.withgoogle.com/guidebook/",
        },
      ],
      applicableAppIds: ["app_radar", "app_creative_studio"],
      sourceCycleId: "cyc_seed_01",
      sandboxId: "sbx_ai_intent",
      notes: "Directly relevant to RADAR and future AI copilots across Bauervision apps.",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pat_viewport_studio_shell",
      slug: "viewport-locked-desktop-studio-shell",
      title: "Viewport-Locked Studio Shell with Independent Scroll Panes",
      tagline:
        "Eliminate awkward page-level scrolling in desktop workspaces by locking the shell to 100dvh and scrolling only true lists.",
      summary:
        "When desktop productivity or creative apps allow the whole document to scroll, primary toolbars drift off-screen and dialogs trigger tiny, frustrating 50px scrollbars. Locking the application frame to the viewport height (`h-dvh overflow-hidden`) with cleanly proportioned, independently scrolling list and detail panes makes the tool feel like a native desktop studio.",
      category: "layout",
      maturity: "battle-tested",
      evidenceStrength: "strong",
      status: "adopt",
      whenToUse: [
        "Dashboards, editors, research workspaces, triage queues, and design studios on desktop viewports",
      ],
      avoidWhen: [
        "Long-form editorial articles, marketing landing pages, or mobile portrait viewports",
      ],
      tradeoffs: [
        "Requires strict discipline with `min-h-0` on flex/grid children so nested scroll containers behave predictably",
        "Must test at 1280×800 and 125% browser zoom to confirm no controls get clipped",
      ],
      accessibilityNotes: [
        "Allow responsive fallback to natural scrolling on narrow mobile viewports and high zoom levels",
        "Ensure each scrollable pane is keyboard-scrollable and uses distinct landmark roles (nav, main, aside)",
      ],
      realWorldExamples: [
        {
          product: "Figma",
          howTheyUseIt:
            "Fixed toolbar + independently scrollable layers rail, infinite canvas, and contextual right inspector.",
          whyItWorks: "Every critical control stays spatially anchored to muscle memory.",
          url: "https://figma.com",
        },
        {
          product: "Linear",
          howTheyUseIt: "Fixed sidebar + header with smooth internal issue list scrolling.",
          whyItWorks:
            "Zero visual wobble or lost navigation context while scanning hundreds of items.",
          url: "https://linear.app",
        },
      ],
      implementationSteps: [
        "Set desktop root shell to `h-dvh overflow-hidden flex` with `min-h-0` on nested grid/flex tracks",
        "Keep modals and drawers sized generously or multi-column so primary CTA buttons never require scrolling",
        "Verify zero horizontal/vertical document overflow at 1280×800 and 1440×900",
      ],
      sourceUrls: [
        {
          title: "Apple Human Interface Guidelines — Layout & Split Views",
          url: "https://developer.apple.com/design/human-interface-guidelines/split-views",
        },
      ],
      applicableAppIds: ["app_radar", "app_creative_studio"],
      notes: "",
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pat_progressive_disclosure",
      slug: "progressive-disclosure-smart-defaults",
      title: "Progressive Disclosure with High-Signal Smart Defaults",
      tagline:
        "Keep the default canvas calm and opinionated; reveal advanced controls only when user intent demands them.",
      summary:
        "Exposing every knob upfront overwhelms first-time users without helping experts. Great interfaces lead with the 20% of controls used 80% of the time, pre-filled with sensible defaults, and tuck power options behind crisp inline disclosures or contextual inspector panels.",
      category: "onboarding",
      maturity: "evolving",
      evidenceStrength: "strong",
      status: "watch",
      whenToUse: [
        "Complex configuration forms, research launchers, export dialogs, and creative parameter panels",
      ],
      avoidWhen: [
        "Safety-critical parameters that must always be visible before triggering an irreversible action",
      ],
      tradeoffs: [
        "Hiding frequently tweaked controls too deeply increases click count — measure and promote top actions",
      ],
      accessibilityNotes: [
        "Use semantic `<details>/<summary>` or `aria-expanded` + `aria-controls` for collapsible panels",
        "Display a compact summary badge of non-default values even while the section is collapsed",
      ],
      realWorldExamples: [
        {
          product: "Stripe Checkout & Dashboard",
          howTheyUseIt:
            "Minimal required inputs first, with 'Advanced options' cleanly folded unless toggled.",
          whyItWorks: "Boosts completion rates while preserving full enterprise configurability.",
          url: "https://stripe.com",
        },
        {
          product: "Apple Logic / GarageBand",
          howTheyUseIt:
            "Clean Smart Controls upfront with expandable deep parameter drawers for pros.",
          whyItWorks: "Welcomes beginners in 10 seconds without putting a ceiling on experts.",
          url: "https://apple.com",
        },
      ],
      implementationSteps: [
        "Audit every form/panel field and classify into Core (always visible) vs. Power (collapsed by default)",
        "Pre-select the safest, highest-value default and display active overrides as compact pills",
      ],
      sourceUrls: [
        {
          title: "Nielsen Norman Group — Progressive Disclosure",
          url: "https://www.nngroup.com/articles/progressive-disclosure/",
        },
      ],
      applicableAppIds: ["app_creative_studio"],
      notes: "",
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const sandboxes: UxSandbox[] = [
    {
      id: "sbx_inline_confirm",
      slug: "inline-two-step-destructive-confirmation",
      title: "Inline Two-Step Confirmation",
      subtitle: "Compare Linear-style in-place Cancel/Confirm vs. conventional modal dialogs",
      principleSummary:
        "Eliminates confirmation dialog fatigue and pointer travel while keeping layout completely stable.",
      sourcePatternId: "pat_inline_confirm",
      targetAppId: "app_radar",
      mode: "curated",
      html: SANDBOX_INLINE_CONFIRM_HTML,
      agentBrief: buildPatternAgentBrief(patterns[0], apps[0]),
      checklist: [
        "Click Delete in 'After' mode — notice 0px layout shift and zero backdrop interruption",
        "Press Escape to disarm cleanly without deleting",
        "Switch to 'Before' mode and feel the extra pointer travel & modal interruption",
        "Verify Undo toast restores the removed item cleanly",
      ],
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "sbx_cmd_palette",
      slug: "command-palette-contextual-discovery",
      title: "Command Palette + Shortcut Discovery",
      subtitle: "Compare Ctrl/Cmd+K fuzzy intent routing vs. hunting through nested dropdown menus",
      principleSummary:
        "Unifies navigation and mutations into a keyboard-first launcher that teaches hotkeys passively.",
      sourcePatternId: "pat_cmd_palette",
      targetAppId: "app_creative_studio",
      mode: "curated",
      html: SANDBOX_COMMAND_PALETTE_HTML,
      agentBrief: buildPatternAgentBrief(patterns[1], apps[1]),
      checklist: [
        "Press Ctrl+K (or click the trigger) and type 'audit' then hit Enter",
        "Test ArrowUp / ArrowDown wrapping and Escape dismissal",
        "Compare task speed against 'Before: Nested Menus'",
      ],
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "sbx_optimistic_undo",
      slug: "optimistic-ui-with-undo-rollback",
      title: "Optimistic UI + Graceful Rollback",
      subtitle: "Compare 0ms optimistic triage with Undo vs. 1.2s blocking network spinners",
      principleSummary:
        "Feels instantaneous under normal conditions and recovers transparently when network failures occur.",
      sourcePatternId: "pat_optimistic_undo",
      targetAppId: "app_radar",
      mode: "curated",
      html: SANDBOX_OPTIMISTIC_UNDO_HTML,
      agentBrief: buildPatternAgentBrief(patterns[2], apps[0]),
      checklist: [
        "Archive 3 items rapidly in Optimistic mode and test Undo",
        "Toggle 'Simulate network failure' and confirm clean automatic rollback",
        "Switch to Blocking Spinner mode to feel the latency tax",
      ],
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "sbx_ai_intent",
      slug: "ai-streaming-intent-preview-diff-gate",
      title: "AI Streaming Intent Preview & Diff Gate",
      subtitle: "Compare transparent plan + diff approval vs. opaque one-click AI mutations",
      principleSummary:
        "Builds user trust by revealing why the AI wants to act and letting the user approve the exact diff.",
      sourcePatternId: "pat_ai_intent_preview",
      targetAppId: "app_radar",
      mode: "curated",
      html: SANDBOX_AI_INTENT_PREVIEW_HTML,
      agentBrief: buildPatternAgentBrief(patterns[3], apps[0]),
      checklist: [
        "Run the AI action in Intent Preview mode and inspect the streamed steps + diff",
        "Test both Reject Proposal and Apply Change",
        "Compare trust level against Opaque Magic Button mode",
      ],
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const qaThreads: QaThread[] = [
    {
      id: "qa_seed_destructive",
      question:
        "How should we handle destructive actions inside dense lists and toolbars without causing modal confirmation fatigue?",
      targetAppId: "app_radar",
      mode: "demo-offline",
      modelUsed: "Curated Battle-Hardened Playbook",
      usedWebGrounding: false,
      verdict:
        "Never use a center-screen confirmation modal for routine item deletions. Use an inline two-step Cancel/Confirm swap for medium-risk deletes, or instant optimistic deletion paired with a 5-second Undo toast for easily recoverable items.",
      recommendedPattern:
        "Reserve a fixed-width action slot at the right edge of the row. First click arms the row and swaps [Delete] into [Cancel] [Confirm] with zero layout shift; pressing Escape disarms it. Reserve typed-name confirmation modals strictly for irreversible workspace, repo, or billing destruction.",
      realWorldExamples: [
        {
          product: "Linear",
          howTheyUseIt:
            "Instant triage mutations paired with Cmd+Z / Undo toasts; inline confirmations where needed.",
          whyItWorks:
            "Eliminates modal habituation so users stay focused on the row they are acting on.",
          url: "https://linear.app",
        },
        {
          product: "GitHub",
          howTheyUseIt:
            "Tiered friction: inline undo for comments/labels, typed repo-name modal ONLY for deleting a repository.",
          whyItWorks: "Matches interaction friction strictly to blast radius.",
          url: "https://github.com",
        },
        {
          product: "Gmail",
          howTheyUseIt: "Zero-modal delete/archive with an immediately accessible Undo toast.",
          whyItWorks: "Reversibility beats interruption for high-frequency actions.",
          url: "https://mail.google.com",
        },
      ],
      tradeoffs: [
        "Inline confirmation requires careful min-width sizing so neighboring buttons never jump horizontally.",
        "Undo toasts require either delayed server commits or soft-delete restoration endpoints.",
      ],
      antiPatterns: [
        "Using native window.confirm() or identical 'Are you sure?' modals for every delete (causes automatic blind clicking).",
        "Placing Confirm on the left where the user's cursor already sits (risks accidental double-click deletion).",
      ],
      implementationChecklist: [
        "Keep a single armedId in state so arming row B automatically disarms row A",
        "Position Cancel closer to the original trigger or require deliberate pointer move to Confirm",
        "Bind Escape key and outside-click cleanup to disarm safely",
        "Add a 4–6s Undo toast for soft-deletable records",
      ],
      accessibilityChecklist: [
        "Move focus to Cancel (safe default) when the confirmation pair appears",
        "Use aria-label including the item name (e.g. 'Confirm delete Production Deploy Key')",
        "Restore focus to the next row or list container after deletion",
      ],
      sources: [
        {
          title: "NN/g — Confirmation Dialogs Can Prevent User Errors — If Not Overused",
          url: "https://www.nngroup.com/articles/confirmation-dialog/",
        },
      ],
      linkedPatternId: "pat_inline_confirm",
      linkedSandboxId: "sbx_inline_confirm",
      createdAt: NOW,
    },
    {
      id: "qa_seed_ai_trust",
      question:
        "What is the best battle-tested UX pattern for AI features that modify user data or take 5–15 seconds to run?",
      targetAppId: "app_radar",
      mode: "demo-offline",
      modelUsed: "Curated Battle-Hardened Playbook",
      usedWebGrounding: false,
      verdict:
        "Replace opaque loading spinners with a live stage trace (Plan → Search/Read → Synthesize) and gate all durable writes behind an inspectable preview or diff.",
      recommendedPattern:
        "Show concrete progress milestones as soon as the request starts, ground claims with clickable source pills, and render proposed edits as an explicit draft/diff that users can apply, refine, or discard without side effects.",
      realWorldExamples: [
        {
          product: "Cursor",
          howTheyUseIt:
            "Streams code changes into inline green/red diffs with per-block Accept/Reject buttons.",
          whyItWorks:
            "Users verify intent in seconds instead of wondering what the AI silently changed.",
          url: "https://cursor.com",
        },
        {
          product: "Perplexity",
          howTheyUseIt:
            "Displays search queries and retrieved source cards live before streaming the cited answer.",
          whyItWorks: "Converts waiting latency into transparency and evidence confidence.",
          url: "https://perplexity.ai",
        },
      ],
      tradeoffs: [
        "Requires designing structured intermediate outputs (stages, citations, diffs) rather than dumping raw prose.",
      ],
      antiPatterns: [
        "Generic 10-second spinner saying 'AI is working its magic...'",
        "Silently overwriting user-authored text without a diff or single-click revert",
      ],
      implementationChecklist: [
        "Emit structured stage events (planning, retrieving, evaluating, proposing) with counts",
        "Keep AI proposals separated from committed user state until explicit approval",
        "Provide a clear Cancel action and preserve partial work if a step times out",
      ],
      accessibilityChecklist: [
        "Announce stage transitions politely via aria-live without flooding screen readers per token",
        "Pair diff color coding with +/- symbols and explicit 'Added' / 'Removed' labels",
      ],
      sources: [
        {
          title: "Google PAIR — People + AI Guidebook",
          url: "https://pair.withgoogle.com/guidebook/",
        },
      ],
      linkedPatternId: "pat_ai_intent_preview",
      linkedSandboxId: "sbx_ai_intent",
      createdAt: NOW,
    },
  ];

  const cycles: ResearchCycle[] = [
    {
      id: "cyc_seed_01",
      topic: "High-craft desktop app ergonomics & AI-native trust patterns",
      focus: "both",
      targetAppId: "app_radar",
      mode: "demo-offline",
      status: "completed",
      modelUsed: "Curated Starter Baseline",
      directions: [
        {
          id: "D1",
          angle: "Low-friction destructive confirmation & reversible triage",
          rationale:
            "Reduce modal fatigue across dense desktop workspaces while preventing accidental loss.",
          queries: [
            "inline destructive confirmation UX Linear Vercel best practices",
            "optimistic UI undo toast vs confirmation modal Nielsen Norman",
          ],
        },
        {
          id: "D2",
          angle: "Keyboard-first discoverability & AI-native intent previews",
          rationale:
            "Accelerate repeat workflows and establish transparent human-in-the-loop AI trust.",
          queries: [
            "command palette UX shortcut graduation Figma Linear Raycast",
            "AI native UX streaming intent preview diff approval Cursor Perplexity",
          ],
        },
      ],
      sources: [
        {
          id: "S1",
          title: "Confirmation Dialogs Can Prevent User Errors — If Not Overused",
          url: "https://www.nngroup.com/articles/confirmation-dialog/",
          domain: "nngroup.com",
          snippet:
            "Reserve confirmation dialogs for truly serious consequences; favor Undo and lightweight inline safety for routine actions.",
          retrievedVia: "curated-offline",
        },
        {
          id: "S2",
          title: "Invisible Details of Interaction Design",
          url: "https://rauno.me/craft/interaction-design",
          domain: "rauno.me",
          snippet:
            "Subtle motion continuity, responsive affordances, and command-first navigation turn software into a tactile instrument.",
          retrievedVia: "curated-offline",
        },
        {
          id: "S3",
          title: "Google PAIR — People + AI Guidebook",
          url: "https://pair.withgoogle.com/guidebook/",
          domain: "pair.withgoogle.com",
          snippet:
            "Calibrate user trust with explainable steps, source provenance, and graceful human override.",
          retrievedVia: "curated-offline",
        },
      ],
      trace: [
        {
          stage: "plan",
          status: "completed",
          summary:
            "Planned 2 UX research directions spanning battle-tested desktop ergonomics and emerging AI-native trust patterns.",
          durationMs: 120,
          timestamp: NOW,
        },
        {
          stage: "retrieve",
          status: "completed",
          summary: "Loaded 3 foundational UX references (NN/g, Rauno Freiberg, Google PAIR).",
          durationMs: 180,
          timestamp: NOW,
        },
        {
          stage: "evaluate",
          status: "completed",
          summary:
            "Evaluated 4 high-impact UX patterns with real-world examples from Linear, Figma, Vercel, Gmail, Cursor, and Perplexity.",
          durationMs: 210,
          timestamp: NOW,
        },
        {
          stage: "recommend",
          status: "completed",
          summary:
            "Published 4 patterns to the library and linked 4 interactive A/B sandboxes ready for immediate evaluation.",
          durationMs: 95,
          timestamp: NOW,
        },
      ],
      discoveredPatternIds: [
        "pat_inline_confirm",
        "pat_cmd_palette",
        "pat_optimistic_undo",
        "pat_ai_intent_preview",
      ],
      executiveSummary:
        "Baseline UX scan seeded your workspace with 4 interactive, real-world UX patterns (Inline Confirmation, Command Palette, Optimistic Undo, and AI Intent Preview). Configure a Gemini API key in Settings or .env.local to run live web-grounded UX scans on any topic.",
      createdAt: NOW,
      completedAt: NOW,
    },
  ];

  return {
    schemaVersion: 1,
    apps,
    patterns,
    cycles,
    qaThreads,
    sandboxes,
    settings: {
      geminiModel: DEFAULT_GEMINI_MODEL,
      sandboxRootDir,
      defaultFocus: "both",
    },
  };
}
