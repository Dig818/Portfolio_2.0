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

Implement the CMS specified in DESIGN.md with migrations, owner-only authentication, database and media policies, drafts, preview, publication and safe deletion. Support reordering case-study blocks and editing all three sections from the final reference. Refresh affected routes on publish. Validate and rate-limit contact submissions and store messages privately. Document required configuration without credentials. Verify anonymous visitors, non-owner accounts and the owner have the intended permissions. Report any checks blocked by missing services.

## 7. Verify the release

Run build, lint and relevant tests. Check 375, 768, 1440 and 1920 pixel views, all themes, keyboard, reduced motion, navigation and form errors. In a test environment, publish a draft, feature it, update a certificate and Hire Me, then unpublish the project. Verify public changes without redeployment and confirm drafts and inbox data remain private. Fix regressions. Report preview readiness, missing owner content and any outstanding checks.
