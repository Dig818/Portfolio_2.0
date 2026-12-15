# Portfolio CMS

Stage 3A defines a private workspace for one portfolio owner. The current designs live on [Stage 3 — Admin Dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=81-2549). The Figma controls demonstrate the workflow using editable sample data.

## Stage 3A modules

| Module | Owner controls and public effect |
| --- | --- |
| [Owner sign-in](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=84-223) | Sign in with email and password or request a password reset. Loading, invalid credentials and expired-session states are specified. Invite or provision the owner privately. |
| [Dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=84-354) | Summarize publication counts, certifications, unread messages, recent edits, featured project and availability. Quick actions open management screens. |
| [Profile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=85-107) | Edit name, role, location, introduction, Behind the Screen heading and rich text, interests, portrait, CV, email and social links. Remove missing assets and unavailable links from the public page. |
| [Hero](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=85-264) and [Interactive ID Card](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=85-397) | Edit headline, role, support copy, location, CTA labels and targets, availability, pass face content, portrait, selected technologies and motion preference. Reuse public profile defaults with explicit overrides. Keep the approved physical model in DESIGN.md. |
| [Project Files](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-599) | Search, filter, sort, change display order, create, edit, duplicate, preview, publish, unpublish, archive, delete and feature eligible projects. Derive amounts from visible records. |
| [Case-study editor](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-736) and [Project details](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-912) | Edit project name, stable URL slug, category, teaser, description, cover, thumbnail, role, team, duration, dates, stack and GitHub, demo and Figma URLs. Add, edit, duplicate, hide, reorder and remove blocks. Support drag and keyboard moves, expandable editing, image captions and alt text. |
| [Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=85-730) | Choose a published project, set section visibility and order, and override description, highlights or media when needed. Toggle the project’s existing external links and preview the homepage feature. |


The [block picker](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-1071) groups all 22 types from the brief. Structure covers heading, rich text, overview, problem, goals and audience. Design process covers research, challenges, principles, typography, palette, sitemap, user flow, wireframes and UI screens. Media and outcomes covers image, gallery, video, technical implementation, results, lessons and external links.

The 1440 px desktop prototype keeps the sidebar and top bar visible while the workspace scrolls. It demonstrates navigation, confirmations and previews using Stage 2.5 public samples. Its forms do not persist data.

- [Shared admin components](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=83-2)
- [Project Files empty, loading and error states](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-1006)
- [Manual project reorder](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=90-1658)
- [Editor feedback and compact navigation](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-1033)
- [Publish confirmation](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-906)
- [Delete confirmation](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-914)
- [Desktop draft preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-1052)
- [Mobile draft preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=88-1144)

## Drafts, publication and moderation

1. Create or duplicate into a private draft. Use stable record and block IDs. The editor autosaves drafts and preserves input if a save fails. Show the unsaved state until the server confirms the latest save. Keep a manual Save draft action.
2. Preview the draft at desktop and phone widths. Render the same ordered content with empty optional blocks, missing media and missing fields omitted. Only the signed-in owner can open draft previews.
3. Confirm publication. Validate the slug, URL schemes, media, permitted block types and required fields. Publish the project and its blocks as one consistent revision. Refresh affected public routes after success without a Git push or redeploy. Keep the last published revision live while it is being edited.
4. Unpublish or archive to remove the record from public project lists and next-project ordering. If it is the featured project, suppress the homepage feature and route Work to Project Files. Delete requires explicit confirmation and leaves shared media intact. Skip draft or archived projects in next-project links.

Use keyboard-visible focus, labeled controls, status text as well as color, status announcements, and confirmation dialogs that return focus to the initiating control. Keep published and draft ordering separate where editorial changes need review.

## Data and authorization

Use Next.js App Router and TypeScript with Supabase PostgreSQL, Auth and Storage in development. Candidate records are profiles and links, hero and pass settings, projects and published revisions, ordered project blocks, ordered media attachments, featured settings, technologies, journey entries, education, certifications, website settings and messages.

Use one project ID across the homepage, index and case study. A unique validated slug provides the public URL. Store each block with an ID, project ID, type, position, visibility and typed content. Keep galleries and technology selections independently orderable. Store optional media references, alt text and usage relationships. Store the feature as a reference to an eligible project with optional overrides.

Server handlers must verify the signed-in owner and validate all writes. Enforce Row Level Security and storage policies independently of the interface. Expose only published records and approved assets. Protect drafts, preview files, contact messages and unpublished certificates. Validate file type, size and content. Add contact form spam protection and keep the inbox private. Keep credentials server-side in environment variables and document expected variable names without secrets.

## Stage 3B backlog

- **13 · Technologies.** Manage name, icon, category, visibility, order and ID card inclusion. Design drag and keyboard reordering, marquee speed and motion controls, and strip preview.
- **14 · Journey and Education.** Design create, edit, order, hide and delete flows for timeline milestones and education entries. Include the dates, role, organization, project and technology relationships, coursework, highlights and achievements from the brief. Add a compact timeline preview.
- **15 · Certifications.** Design add, edit, preview, replace, reorder, hide and remove flows for images and PDFs. Cover issuer, category, issue and expiry dates, credential ID, verification link and public access rules.
- **16 · Media Library.** Design uploads, list and grid, filters, file size, preview, alt text, replace, copy URL and asset usage warnings before deletion. Connect upload selectors on Stage 3A screens.
- **17 · Contact inbox.** Design private search, message detail, unread, archive, deletion and reply by email. Use fictional submission examples.
- **18 · Appearance and Settings.** Cover all five themes, website and social metadata, section ordering and visibility, availability, social/contact details, favicon, social sharing image and CV. Add public previews.
- **19 and 22 · Interaction system.** Extend the Stage 3A components with remaining state variants, accessible focus and keyboard transitions, toasts, loading, failures, empty states, dialogs and reusable list/media/content controls across the new modules. Finish sample interactions for drag and keyboard reorder, duplication, draft-saving outcomes and signed-out recovery.
- **20 · Responsive admin.** Make 390 px versions of login, overview, Project Files, editor and Messages. Test the collapsible sidebar, adapted table rows, readable forms and 44 px touch targets. The Stage 3A mobile preview shows the public case study.
- **21 · Backend handoff.** Finalize table relationships, publication behavior, owner authorization, previews, media/file policies and contact submission handling after all modules are designed.
- **23 and 24 · Review and delivery.** Walk through each management flow and boundary state, check mobile and longer content, resolve obvious issues, record final Figma links and decisions, then validate the documentation and commit the Stage 3B changes to the design branch.
