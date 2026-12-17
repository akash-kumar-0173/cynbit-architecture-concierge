# Technical Report: Improving Cynbit's Discovery & Conversion Flow

**Author:** Akash Kumar  
**Role:** Full Stack Developer Intern Assessment  
**Target Site:** `https://cynbit.in`

---

## 1. Problem Statement

After auditing `cynbit.in` across desktop (`1440x900`) and mobile (`390x844`), the site's visual branding and Next.js App Router foundation are solid, but there is a noticeable gap between how Cynbit positions itself and what visitors can actually do on the page:

1. **No interactive proof of AI/engineering capability:** Cynbit highlights autonomous AI agents, LLM automation, and ROI engineering, yet there is no live interactive tool, sandbox, or estimator anywhere on the site.
2. **High-friction, generic lead capture:** `/contact` uses a static 5-field form (`Full Name`, `Email`, `Company`, `Industry`, `Message`) with no way to specify project scope, integrations, or target timeline.
3. **UX & accessibility friction:**
   - An immediate newsletter modal blocks the hero on first load.
   - The `"Join Us"` button in the top bar opens the newsletter modal instead of `/careers`.
   - Primary CTAs wrap `<button>` inside `<a>`, and several form inputs lack programmatic `<label>` bindings.

## 2. Proposed Solution

I built the **Cynbit Architecture Concierge & Project Estimator**—a full-stack Next.js prototype that turns passive browsing into a 60-second interactive discovery session:

- **Live Scope & Budget Estimator (`/api/estimate`):** Users select their architecture track, complexity tier (`MVP`, `Growth`, `Enterprise`), delivery cadence (`Standard` vs. `Accelerated`), and integrations (`SSO/OAuth2`, `Stripe/Cashfree`, `LLM + Vector RAG`, `AI Voice Agent`, etc.). The backend computes realistic week ranges, USD/INR estimates, a 3-phase delivery roadmap, and matches a relevant Cynbit case study (`Evento`, `Marketing Addict`, `Pragya Healths`, `Cynbit Studio`).
- **AI Architecture Concierge (`/api/concierge`):** A lightweight chat interface where prospects can ask about stack trade-offs, voice latency, or scaling. Based on intent, it replies with concrete architectural guidance and auto-selects relevant integrations in the estimator.
- **Zero-Friction Blueprint Handoff (`/api/leads`):** Submitting the brief automatically attaches the user's configured track, tier, timeline, and budget range, returning a reference ID (`CYN-XXXXXX`).

## 3. Tech Stack Choices

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) + TypeScript | Matches Cynbit's existing stack, supports server API routes and SSR cleanly. |
| **Styling** | Tailwind CSS v4 | Fast iteration while matching Cynbit's `#0d5c63` teal / `#f7faf9` mint-tinted palette. |
| **Icons** | `lucide-react` | Avoids the Material Symbols ligature text leakage observed in the current site's accessibility tree. |
| **API Design** | Next.js Route Handlers (`/api/estimate`, `/api/concierge`, `/api/leads`) | Keeps estimation logic testable and decoupled from the client UI, with graceful client-side fallback. |

## 4. Implementation & Accessibility Fixes

- **Semantic HTML:** Removed nested `<button>`-inside-`<a>` patterns, used a single `<main>` landmark, and added explicit `<label>` elements and `aria-hidden="true"` on decorative icons.
- **Responsive Layout:** Replaced the collapsing desktop navbar and overlapping mobile dock with a clean sticky header and responsive 12-column grid.
- **Deterministic + Extensible Concierge:** The `/api/concierge` route works out-of-the-box without requiring external API keys during evaluation, while keeping the request/response contract ready to swap in an LLM provider.

## 5. Results & Next Steps

- **Build & Verification:** Verified with `npm run build` (zero TypeScript or Next.js build errors).
- **Next Steps for Production:** Connect `/api/leads` to Cynbit's CRM/Slack webhook, wire `/api/concierge` to an LLM with Cynbit's case-study embeddings, and embed this component directly into `/contact` and `/services`.

---

## 6. Extra Bugs & Recommended Fixes

During the audit of `cynbit.in`, I also noticed several smaller UX, layout, and copy issues that are quick to fix:

- **Mobile Bottom Dock Overlap (`390x844`):** The floating 5-tab bottom bar overlaps the secondary hero CTA (`View work`) above the fold. **Fix:** Add `pb-24` (or equivalent bottom safe-area padding) to the hero container on mobile.
- **Desktop Navbar Collapsing on Scroll:** At `1440x900`, scrolling down collapses the full top nav into a hamburger icon, and the open drawer shows double scrollbars. **Fix:** Keep the desktop nav links visible in a sticky header and only use the drawer below `md`/`lg`.
- **Immediate Newsletter Modal & `"Join Us"` Mismatch:** The *"Architect's Digest"* popup blocks the hero on initial load, and `"Join Us"` in the header opens the newsletter instead of `/careers`. **Fix:** Trigger the newsletter on exit-intent or footer/scroll, and route `"Join Us"` to `/careers`.
- **Scroll-Gated DOM Hiding:** Below-the-fold sections and footer columns stay invisible until scrolled into view, breaking `Ctrl+F` search and leaving washed-out hero text right after navigation. **Fix:** Keep content mounted in the DOM and use subtle, fast CSS transitions (`duration-200`) instead of hiding entire sections.
- **`/services` Grid & Contrast:** The 5-card dark-mode tech stack grid leaves `Databases` orphaned on row 3, and badge text has low contrast against the dark card background. **Fix:** Use a 3-column or balanced flex-wrap layout and lighten badge text/borders.
- **Copy & SEO Metadata:**
  - `/diaries` `<h1>` reads *"Student Diaries: Unheared Stories"* -> fix to *"Unheard"*.
  - `/contact` copy reads *"...scaling digitally, Our architects..."* -> fix comma/capitalization.
  - Most pages append `| Cynbit Technologies` twice in `<title>` -> deduplicate in the root `layout.tsx` metadata template.
- **High-Friction `/careers` & Competing Internship Funnels:** `/careers` opens a 23-field form upfront, while `/internship` (*"No Assessment Required"*) and `/bitelevate` (`₹3,999` sprint) compete in different links. **Fix:** Use a 2-step lightweight apply flow on `/careers` and unify the internship messaging.

