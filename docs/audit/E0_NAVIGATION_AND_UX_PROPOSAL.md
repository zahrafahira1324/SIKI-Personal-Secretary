# SIKI E0 — Navigation & UX Proposal (SIKI 2.0)

**Date:** 2026-12-21  
**Design Identity:** Elegant rose-pink + sky-blue, clean minimal Smart Helper (collaborative, playful mascot, not cluttered or childish), responsive desktop/tablet/mobile, Light & Dark mode.

---

## 1. Current Navigation Problem
`frontend/src/app/page.tsx` currently renders a **flat 12-item sidebar**:
`Dashboard · Workspace · Board · Visualizer · Itinerary · Pet & Game · Projects · Registry · Knowledge · Issues · LinkedIn · Governance`

Issues:
- Mixes daily work tools, knowledge tools, governance, and personal/fun features at the same hierarchy level.
- Reminders are buried inside `Pet & Game`.
- No dedicated entry point for **Universal Inbox**, **Tasks/Calendar**, **Approvals/Agent Hub**, or **Growth/Achievements**.

## 2. Proposed Grouped Information Architecture (SIKI 2.0)
Keep the sidebar compact with **5 logical groups** (collapsible on desktop, drawer on mobile):

1. **Daily (Core Secretary)**
   - **Today** *(Unified Dashboard: greeting + mascot, today's tasks/deadlines, reminders, pending approvals badge, Ask SIKI bar)*
   - **Inbox** *(Universal quick capture & triage)*
   - **Tasks & Calendar** *(Deadlines, recurring, weekly review)*
2. **Work & Memory**
   - **Projects** *(Context links, project timeline, work sessions)*
   - **Workspace** *(Activity timeline, Table, Board)*
   - **Issues & Decisions** *(Structured troubleshooting & ADR log)*
3. **Knowledge & AI**
   - **Knowledge** *(Notes, MarkdownView, MdVisualizer, Knowledge Links)*
   - **Ask SIKI** *(Contextual AI drawer accessible from any page via `Ctrl+J`, showing citations & proposals)*
4. **Agents & Growth**
   - **Agent Hub** *(Approval queue, Agents, Registry: Automations & Integrations, Audit Logs)*
   - **Growth & LinkedIn** *(Achievements, Skills, Monthly Insights, Draft-only LinkedIn)*
5. **Personal**
   - **Itinerary** *(Travel planner + packing list)*
   - **Pet & Game** *(Companion game synced with Today's reminders)*

## 3. Core Dashboard Hierarchy (`Today`)
1. **Top Bar:** Current page title, backend/AI status pill (`DB OK · Ollama Offline/Fallback`), `Ctrl+K` Quick Jump, `+ Capture` button.
2. **Hero Strip (compact):** `SikiMascot` (with `overflow-visible` & subtle 3D tilt) + personalized greeting + single **Ask SIKI** input bar.
3. **Three Actionable Columns (Clean, low clutter):**
   - **Due Today & Overdue** *(Tasks + Reminders)*
   - **Needs Approval** *(Inbox triage + AI Action Proposals)*
   - **Recent Activity (WIB)** *(Last 5 manual/MCP records)*

## 4. UX & Design Principles
- **Progressive disclosure:** Keep defaults calm; expand Markdown, citations, or metadata on click.
- **Zero hidden traps:** Never put core productivity features (like reminders) exclusively inside a game view.
- **Consistent feedback:** Every async action shows loading, success toast, empty state, and actionable error message.
- **Lightweight visuals:** Keep Three.js ambient background subtle (`pointer-events-none`) with a toggle in Preferences for low-battery/mobile devices.
