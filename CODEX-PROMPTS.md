# Portfolio prompts

Open the folder containing AGENTS.md as the Codex project. Paste one prompt at a time. Supply a dedicated Figma Design link in the first message or ask Codex to create a new file in your Education team. Keep the decision log current.

## 1. Explore three heroes

Read AGENTS.md and DESIGN.md. Use the official Figma plugin to create three editable 1440 × 900 hero concepts side by side in my portfolio design file. Use the same name, role and main action across all three. A uses oversized editorial typography, a narrow left rail and an off-axis hanging ID. B uses a compact masthead, a bold stacked name and a large interactive pass as the focal point. C uses an asymmetrical type composition and a glimpse of featured work with a smaller identity tag. Each needs its own type scale, spacing rhythm and interaction idea. Explore the theme picker and tools strip. Use editable placeholders for every image. Draw no real logos or photos. Check rendered frames for overflow and awkward spacing. Give me direct frame links and one tradeoff per option. Record links in DESIGN.md and stop for my choice.

## 2. Expand my chosen concept

Use my chosen frame and feedback below. Duplicate it into V2, retain earlier concepts and extend the homepage at 1440 and 390 pixels wide. Include the featured project, work index preview, Journey, education, tools, certificates and Hire Me. Establish reusable components and palette modes. Show the open theme picker, card interaction and three scroll positions for the timeline. Annotate browser-only behaviors outside the frames. Inspect the renders and record links. My choice and feedback follow.

## 3. Review and iterate

Read my feedback and relevant design sticky notes. Duplicate the current version into the next numbered round. Apply the agreed changes to the affected sections. Check typography, touch targets, contrast, spacing, mobile wrapping and motion. Share updated frame links and a short change list. Update the decision log. Repeat this stage for as many rounds as requested.

## 4. Inner pages and CMS design

Use the reviewed Stage 2.5 Project Files and case-study layouts as the public reference. Read CMS.md for scope and the dashboard backlog.

- Stage 3A covers the Git workflow, Behind the Screen, dashboard shell, owner sign-in, overview, Profile, Hero and ID Card, Project Files, modular case-study editing and Featured Project. Keep design documentation on `design/admin-dashboard`.
- Stage 3B extends the same Figma page with the remaining modules, responsive designs, interaction patterns and five prototype workflows. Use the Stage 3B links and implementation notes in CMS.md. Review the design before beginning the build stages.

## 5. Build approved pages

Read the approved frame links and inspect the repository. Implement the responsive public routes, reusable components and content model. Use local fixtures only for development. Implement theme persistence, the hanging card, pausable tool strip, scroll-linked timeline and reduced motion. Test interaction, mobile layouts and keyboard use in a browser. Compare against approved frames and fix discrepancies. Record outstanding integration tasks.

## 6. Connect the owner dashboard

Read AGENTS.md, DESIGN.md and the approved scope in [CMS.md](CMS.md). Run only the requested checkpoint. Preserve local work, test the changed behavior and report any unverified checks. Stop for review before continuing. Keep public routes independent of admin dependencies.

### 6.1 — Approved scope
Documentation only. Record the six modules, six case-study blocks, feature cuts, private drafts, publication workflow and owner access requirements. Keep the Stage 3 Figma references available. Do not implement routes, change services or install packages.

### 6.2 — Secure admin routing and Supabase foundation
Inspect the existing Next.js setup and local version guides. Configure Supabase for development and document required environment variable names without credentials. Establish one privately provisioned owner, session verification and server-side authorization for admin pages and direct requests. Deny access by default. Add database and storage policies as resources are introduced. Verify the access matrix in CMS.md to the extent possible before the sign-in UI exists. Do not build dashboard modules yet.

### 6.3 — Owner sign-in
Build sign-in, two-factor verification, logout, recovery, rate limiting and expired-session handling. Keep public registration disabled. Test redirects, rejected access, session expiry, recovery and logout, including direct requests.

### 6.4 — Dashboard and navigation
Build the responsive shell with exactly the six approved destinations. Show project counts, drafts, availability and useful shortcuts when data is available. Show honest empty states and avoid dead links. Verify keyboard and mobile operation.

### 6.5 — Project Files
Implement project management, ordered case-study blocks, inline uploads, private preview and publishing. Connect the same published records to Selected Work, the directory, detail routes and More Work. Test keyboard reordering, failed saves, media access, publication, unpublishing and deletion.

### 6.6 — Profile and Homepage
Connect shared identity, portrait, CV, availability, biography and contact channels. Edit hero and pass content, manifesto, tools, Craft and contact copy. Preserve the current five-section order, themes, visitor preferences and motion.

### 6.7 — Credentials and Settings
Connect education and certificate management to the existing disclosure. Add SEO fields and owner account controls. Verify file visibility, missing fields and private account changes.

### 6.8 — End-to-end review
Verify the access matrix across routes, previews, direct writes, database reads and media. Check draft isolation, publishing without redeployment, cache refresh, safe deletion, responsive editing, accessibility and public page performance. Report release blockers. Stop before deployment.

## 7. Verify the release

Run build, lint and relevant tests. Check 375, 768, 1440 and 1920 pixel views, all themes, keyboard, reduced motion, editor errors and empty states. In a test environment, edit a live project privately, preview and publish it, reorder projects, update a certificate and Hire Me, then unpublish the project. Verify changes without redeployment across public pages and confirm drafts and private files remain inaccessible. Fix regressions. Report preview readiness, missing owner content and outstanding checks.
