# Digdarshan Khadka | Portfolio

This is a fresh multipage design and development portfolio with an owner-only CMS. Read DESIGN.md for the brief and approved Figma links. Run only the requested stage of CODEX-PROMPTS.md. Keep a short decision log in DESIGN.md so a new chat can resume cheaply.

## Design workflow

- Start with three editable hero concepts in a dedicated Figma Design file. Preserve earlier rounds. Expand the chosen direction after feedback. Expect at least three rounds. Wait for design approval before implementation.
- Use native frames, editable typography, reusable components, Auto Layout and semantic color variables. Every image area uses a plain editable placeholder in Figma, including portraits, icons representing tools, certificates and project media. Leave image generation off.
- Start fresh. Exclude the old layout and projects including Shopzaar and WanderWave. Use neutral slots. Publish only owner-confirmed content. Never invent employers, dates, availability, ratings, metrics, certificates or project results.
- Use references for principles. Develop an original hierarchy, typography and interaction design. Keep motion purposeful. Avoid repeated generic cards, filler badges, gratuitous gradients and stock marketing copy.

## Implementation

Use CMS.md for the approved admin review references, public content coverage and proposed record relationships. Preserve the distinction between Figma walkthroughs and verified application behavior.

Inspect existing conventions first. Suggested greenfield stack is Next.js App Router, TypeScript, Tailwind and Supabase for Postgres, Auth and Storage. Prefer native browser features for simple interactions. Add motion dependencies only where justified.

Keep all public portfolio content editable. Enforce owner authorization server-side and with database and storage policies. Keep secrets server-side. Public reads must expose only published data and approved media. Protect drafts, previews and messages. Validate inputs. Save and publish without a code change or redeploy.

Check mobile and desktop, keyboard use, contrast in every theme, reduced motion, forms, and empty states. Run relevant build and test commands. Report what was verified and what remains. Deployment and domain changes require a separate request.

## Git workflow

- Keep `main` stable and production-ready. Use `develop` to integrate and test changes. Fetch from origin and check branch status and divergence before starting. Create independent work from an up-to-date `develop` and check status again at the end.
- Use feature branches such as `feature/hero`, `feature/interactive-id`, `feature/navigation`, `feature/featured-project`, `feature/project-files`, `feature/about`, `feature/journey`, `feature/education`, `feature/certifications`, `feature/contact`, `feature/admin-dashboard`, `feature/authentication` and `feature/cms`.
- Run relevant validation, review the diff and stage only task files. Keep each commit focused and use descriptive conventional messages such as `feat(hero): implement responsive backstage hero` or `design(admin): document dashboard design system`.
- Push completed feature branches to origin and summarize changes and checks. Use pull requests to integrate features into `develop`. Review releases before merging into `main`. Explain branch changes and merges in everyday language. If a conflict occurs, inspect both sides and preserve the intended behavior.
- Preserve unrelated user changes. Keep secrets and environment credentials out of Git. Never force-push, reset destructively or discard work. Ask before merging into `main` or deploying to production.
- Figma designs live in Figma. Commit meaningful design decisions, links and implementation notes alongside the project. Avoid empty commits for Figma-only changes.
