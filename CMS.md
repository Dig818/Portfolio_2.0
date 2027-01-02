# Portfolio CMS

## Stage 6.1 — Approved scope

One owner manages the public portfolio without a redeploy. This is the implementation brief for Stage 6. It supersedes the broader Stage 3 prototypes. Stages 6.2–6.3 added owner authentication. Stage 6.4 added the dashboard. Stage 6.5 connects projects to Supabase. Stage 6.6 connects Profile and Homepage. Stage 6.7 connects Credentials and Settings.

## Contact inbox

Project scope, hiring engagement and team, or the selected Hello icebreaker appear as plain text above the visitor’s message. The combined body is limited to 2,500 characters.

**Messages** is now in the owner workspace. The dashboard shows the unread count and up to three recent unread senders. Open /admin/messages for the newest 15 inquiries, older pages, read toggles and a Reply link to your mail app. Opening the list does not mark everything as read. Archive, deletion and automatic retention are outside this version. Review stored inquiries periodically.

- Apply `20261231090308_contact_inbox.sql` after the site migrations. Development already has it. Set a separate high-entropy `CONTACT_SUBMISSION_KEY` per database in the server environment. Store only its lowercase SHA-256 hex digest in `portfolio_private.contact_config.key_hash` in the singleton row. Use the matching development key from the ignored local environment in any protected preview connected to that database. Never use a public environment variable for this key.
- The form posts to `/api/contact`. The server validates the origin, request size, topic, email, name and 10–2500 character message. A hidden field screens automated submissions. Postgres rejects duplicate IDs and suppresses the same email, topic and message for five minutes. It accepts at most three messages per address and thirty total per rolling hour. Review these limits after launch. Anonymous users cannot read or write the table directly. Owner access requires MFA and only read state is editable.
- SMTP notifications run after storage. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `CONTACT_FROM` (verified sender address) on the app server. Use a sending-only credential for the existing provider. Port 465 uses implicit TLS. Other ports require STARTTLS. Restart the local server after changing .env.local. Configure preview secrets separately. The app cannot read the Supabase Auth SMTP password.
- The notification recipient is the owner address in `app/contact.ts`, independent of the public profile field. Reply-To uses the validated visitor address. “Email accepted” means the relay took the message. Check the mail provider for final delivery. Missing settings, relay failure or an interrupted notification leave the inquiry in Messages as inbox only, failed or pending. There is no automatic retry. Verify actual receipt and Reply-To with a controlled inquiry before launch.

## Stage 6.8 — End-to-end review

**Decision:** ready for a protected preview after review. Keep indexing off. No public launch or domain change in this stage.

- Local PostgreSQL ran the three migrations with simulated Supabase identities. Tests cover anonymous reads and writes, non-owner and first-factor denials, revoked factor access, version conflicts, live ordering, draft isolation and file visibility after removing shared references. These tests run with `npm run test:projects`.
- Local production-mode browser checks used isolated Auth, Storage and REST fixtures. A signed-out visitor, first-factor session, invalidated session and signed-out former owner could not open the 17 protected routes tested. Non-owner login failed. Verified owner pages returned private responses. The password and authenticator flows used test credentials only.
- Editor checks covered rejected uploads, failed saves, private previews, publishing a revision of a live project, reordering, the original three-item homepage selection, case studies, unpublishing (404), deletion, empty lists, updated certificates, sharing metadata and Hire Me. No redeploy between changes. The server now loads the saved project revision for Publish.
- Hosted development checks were read-only. The profile is published. There are no project rows. Work stays hidden until an approved project is published. The anonymous role could read one profile file and zero project files and could not read either draft table.
- The reverse passed contrast and overflow checks across five themes at 375, 768, 1440 and 1920 px. Minimum measured ink contrast was 5.58:1. One local Edge production run with the hosted public feed and full motion measured desktop LCP 3.99 s, TTFB 1.85 s, CLS 0 at 1440 px and mobile LCP 2.75 s, TTFB 0.29 s, CLS 0 at 390 px. These sequential cold and warm samples are diagnostic, not field data. Recheck on Vercel with real projects.
- Before public release, test real owner sign-in, recovery email delivery, private uploads, publication and logout in a protected preview with separate test data. Review the Supabase leaked-password protection warning. Confirm actual device scrolling, accessibility and performance on Vercel. A password or authenticator change on the real account needs the owner's deliberate action.

## Stage 6.7 — Credentials and Settings

Migration `20261230045912_credentials_settings.sql` is applied to the development project. It extends the existing owner-only editor documents and published-file policy. No content is seeded. The existing degree is the starting copy.

- Under **Credentials**, edit education and certificates in display order. Each entry needs a title and institution or issuer. Dates, HTTPS verification links and PDF documents up to 4 MB are optional. Remove an entry and publish to withdraw it. Empty groups disappear. An empty publication hides the disclosure. Certificate PDFs supply their own first-page thumbnails and paged previews. Check PDFs for personal details before publishing.
- Under **Settings**, save and preview the homepage title, description and optional sharing image. Upload JPEG, PNG or WebP up to 4 MB. The server crops to 1200 × 630. Project pages use their own titles and teasers. Public pages inherit the published sharing image.
- **Private account** uses the existing owner-only password change flow and signs out after a password change. For a new authenticator, verify a fresh code from the old app, pair the new app and verify its code before retiring the previous device. Keep both until success. These actions never become site content.

### Vercel test and domain launch

1. Finish Stage 6.8 before deployment. Use a protected Vercel preview with development Supabase variables. Keep `ENABLE_INDEXING=false`. Noindex does not restrict access. Do not submit the Vercel URL to Google.
2. Review mobile and desktop, sign-in and recovery, approved content, the sharing crop and published projects. Link to the final domain from LinkedIn and GitHub when live.
3. At launch verify the production database and environment, connect `digdarshankhadka.com.np` with HTTPS, redirect the www alias to the apex, and set `ENABLE_INDEXING=true` only for production. Redeploy for the environment change. Only the exact domain can opt in. Subsequent content publication needs no deployment.
4. Check the public HTML for canonical URLs and removal of noindex. Check /robots.txt and /sitemap.xml on the domain. The sitemap lists only the homepage and published project routes. Verify the domain via DNS in Google Search Console, submit the sitemap, inspect the homepage and request indexing. Track impressions and clicks for both name queries. No ranking is guaranteed.

## Stage 6.4 — Dashboard and navigation

After two-factor verification, open `/admin` for Dashboard. The other five destinations are `/admin/profile`, `/admin/homepage`, `/admin/project-files`, `/admin/credentials` and `/admin/settings`. Each page checks owner access on the server. On phones, use Open menu, then choose a destination or sign out. Escape closes the menu.

The dashboard shows the published availability stamp from Profile. View live site opens the public site in a new tab. A dash means a count is unavailable. A published project with unpublished changes counts in both totals.

## Stage 6.6 — Profile and Homepage

The development project has migration `20261230041521_site_content.sql` after the Project Files migration. No public records are seeded. The existing copy is the starting point for each editor.

- **Profile** controls the two name lines, role, location and clock, pass location and availability stamp, portrait, biography, public email, LinkedIn and optional CV. Leave availability blank to hide the stamp. Keep at least one contact channel. Public email changes leave sign-in alone.
- **Homepage** controls hero actions, pass details and tools, manifesto, three Craft disciplines, tool order, About and contact labels. Set the short role to override the profile role on the pass.
- **Save draft** records one area privately. **Preview draft** uses that saved area with the other published area and published projects. Check both preview widths. **Publish** confirms and releases only the saved revision for that area. Stale saves fail if another tab changed the revision.
- **Selected Work** and its navigation link remain visible. Publications replace the three Coming Soon slots and extend the reel in Project Files order. Publishing Homepage cannot publish a project.
- The private `profile-assets` bucket accepts processed WebP portraits and PDF CVs up to 4 MB. Only the verified owner can upload. Public downloads require a reference from the current published Profile. Replaced and unused uploads remain private. A PDF structure check does not scan for malware. Use your own trusted CV.

## Stage 6.5 — Project Files

### One-time development setup
The existing development project already has migration `20261229174200` and its owner mapping. Skip steps 1 and 2 there. The public feed and database authorization checks passed without creating public projects. The signed-in upload and publication workflow still needs a live owner session.

1. For a fresh Supabase environment matching `NEXT_PUBLIC_SUPABASE_URL`, apply [the migration](supabase/migrations/20261229174200_project_files.sql) once. It creates the project table, a private owner mapping, the private project-files bucket and access policies. No content is seeded. Use a separate reviewed rollout for production.
2. In a new query, replace the placeholder below with the existing owner's UUID from `ADMIN_USER_ID` in `.env.local`. Keep the completed query out of Git. Only one owner can be registered.

```sql
insert into portfolio_private.owner (user_id)
values ('REPLACE_WITH_OWNER_UUID'::uuid);
```

3. Sign in with the same owner and complete two-factor authentication. Visit `/admin/project-files`. A new installation shows an empty list. If storage is unavailable, check the migration and UUID. Do not add a service key to the app.
4. Save a draft with a title and slug. Preview it at desktop and phone widths. Confirm signed-out visitors cannot open the preview or fetch its media. Publish only approved content. Verify a follow-up draft does not change the public page. On a test project, unpublish, verify the public URL and unshared media disappear, then delete.

### Behavior and limits
- Keep `portfolio_private` outside the Data API's exposed schemas. The public functions run with the caller's privileges. Private functions isolate the owner and MFA checks, ordered moves and published-only reads. The owner mapping has row-level security and no browser-readable policy.
- The private row holds the latest draft and a separate live snapshot. Array order sets block positions. A version check rejects stale edits. Hidden blocks are removed before publication. Saving a private change never changes the live slug. Moving a project changes public order immediately.
- The dashboard links to the latest unfinished draft. Every published project appears in Selected Work. Placeholder cards have no destination. Unknown project URLs return 404.
- Upload JPEG, PNG or WebP images and H.264 MP4 files up to 8 MiB locally or 4 MiB on Vercel. The Vercel build reserves multipart overhead under the [default function request limit](https://vercel.com/docs/functions/limitations). Images become WebP up to 2400 px. Use English WebVTT captions up to 256,000 bytes. The editor supports up to 80 blocks, 24 items per collection and 60 distinct files per project. Check hosting request limits before deployment.
- Storage uses unique, immutable filenames. Removing a block or deleting a project revokes public access to media without another live reference. Files remain private in storage. Before any manual cleanup, check both draft and live references, including shared files. No automatic purge runs.
- Run `npm run test:projects` for document validation and isolated PostgreSQL tests. The tests stub Supabase identities and storage tables. They do not replace testing with the hosted account, real media and a signed-out browser.

## Six navigation items

| Area | What the owner can do | Public effect |
| --- | --- | --- |
| Dashboard | See published project and draft counts, current availability and shortcuts to create a project, resume a draft or edit availability. | Read from existing records. No separate dashboard content. |
| Profile | Update name, role, location, biography, portrait, availability, CV, public email and social links. | Reuse the same details in the hero, both pass faces, Behind the Screen and contact actions. Keep the public email separate from the sign-in identity. |
| Homepage | Edit hero copy and calls to action, pass copy and selected tools, marquee items and their order, manifesto, Craft descriptions and tags, and contact copy. | Keep the five sections in their current order. Selected Work comes from Project Files. Reuse Profile values and the same list of tools across the strip and pass. |
| Project Files | Create, edit, reorder, save, preview, publish, unpublish and delete projects. Edit case studies and upload media in context. | One published record supplies Selected Work, the directory, its detail page and More Work. |
| Credentials | Manage education and certificates together. Order entries and edit qualifications, institutions, issuers, dates, approved documents and verification links. | Show published entries in the existing Education & certificates disclosure. Omit empty groups and hide an empty disclosure. |
| Settings | Edit site title, description and social sharing image. Manage password and two-factor authentication. | Publish SEO changes separately from private account actions. |

Sign-in, recovery, previews and editors sit outside the primary menu. Show availability on the dashboard and edit it in Profile. Keep email, copy email and LinkedIn as the contact options. Hide missing links and any CV download without an approved PDF.

## Project Files and case studies

- Use a stable project ID and a unique slug for `/projects/[slug]`. Reordering changes the displayed number without changing the link. Keep title, teaser, optional short teaser, discipline, year, summary, cover, alt text, role, timeline, team and tools in project details.
- Show all published projects in display order in Selected Work and at `/projects`. Fill any gap below three on the homepage with Coming Soon cards. More Work uses the same order and excludes the current project. Never fill empty slots with drafts. Hide the directory link when no projects are published.
- Render the existing numbered ticket if a published project lacks a cover. Never publish placeholder copy or invented results.
- Keep the current five narrative headings as a suggested starting structure. The owner can combine the six block types below in any order. Each block has a stable ID, project revision, type, position, visibility and typed content. Allow add, edit, hide, reorder and remove.

| Block | Editable content |
| --- | --- |
| Heading and text | Section title and body for the brief, research, decisions, implementation or outcome |
| Single image | Image, alt text and optional caption |
| Image gallery | Ordered images with individual alt text and captions |
| Color palette | Ordered swatches with validated values and optional names |
| Video | Approved video, accessible description and captions where needed |
| External links | Labels and validated destinations for demos, source, design files or related work |

## Editing and publishing

1. Save changes to a private draft. Show unsaved, saving, saved and failed states. Keep input available on failure. Never replace the live revision on save.
2. Preview the draft privately at desktop and phone widths using the public renderer. Omit hidden blocks, empty optional fields and unavailable assets.
3. Confirm publication. Validate required content, unique slugs, dates, links, block types and media on the server. Publish each revision and its ordered children together. Refresh affected public routes after success without a Git push or deployment.
4. Unpublish to remove a record from public pages, direct links and related lists. Confirm deletion separately. Check references before replacing or deleting files so published content and shared assets remain intact.

## Admin implementation acceptance criteria

- Label **View live site**, **Preview draft**, **Save draft** and **Publish** distinctly. The live site shows the published revision, draft preview stays private, saving preserves draft edits, and publishing updates the public revision.
- Keep editor actions reachable on mobile. Provide keyboard-accessible **Move up** and **Move down** controls for case-study blocks, retain focus after moving a block, and announce its new position.
- Give keyboard focus a visible ring and identify validation errors with explicit messages. Verify contrast and touch targets at actual screen sizes.
- Use a desktop sidebar and a dismissible mobile drawer with the same six destinations. Keep touch targets at least 44 px and support keyboard operation, clear labels, save announcements and focus return after dialogs.
- Use inline uploads with file type, content and size checks, image optimization and clear failure states. Keep the public routes free of admin editor dependencies. Reuse existing tokens, fonts and controls.

## Owner access requirements for later stages

Use Next.js App Router with Supabase Auth, PostgreSQL and Storage. Provision one owner privately. Disable public sign-up. Verify the authenticated owner by stable user ID on the server for every protected read, action, upload and preview. A valid session alone does not grant owner access.

| Surface | Expected access |
| --- | --- |
| `/`, `/projects`, `/projects/[slug]` | Public. Return published content and approved media only. Unknown, draft-only and unpublished slugs return 404. |
| `/admin/login` and required recovery endpoints | Public entry to sign-in and recovery only. Rate-limit attempts, use generic errors and allow only approved redirect targets. |
| `/admin` and all other admin pages | Owner only. Send signed-out or expired sessions to sign-in. Deny signed-in non-owners. Keep admin routes out of public navigation, sitemaps and search indexing. |
| Protected data, mutations, storage and draft previews | Deny unauthenticated and non-owner requests even when accessed directly. Never expose drafts through public caches, media URLs or client payloads. |

Enforce database Row Level Security and storage policies independently. Keep privileged secrets server-side. Require two-factor verification for owner access and support secure sessions, password recovery and logout. Verify access with anonymous, non-owner, expired, partially authenticated and verified owner sessions, including direct requests and access after logout. Record any tests blocked by missing services.

## Scope cuts

- Fold Hero, ID Card and Technologies into Homepage. Combine Education and Certifications under Credentials. Upload inside editors instead of building a Media Library screen.
- Omit Featured Project, Journey, Appearance, animation controls, homepage section reordering, multiple roles and the 22-type block picker. Keep five visitor themes and motion behavior in code.
- Defer analytics. Homepage now includes Buy Me a Momo visibility, heading, message, action label and HTTPS destination on buymemomo.com. Older records use the approved defaults.

## Stages 6.2–6.3 — Owner sign-in

1. Use a development Supabase project with email/password enabled, public registration and anonymous access off. Provision one confirmed owner privately. Enable TOTP enrollment and verification in Authentication. Keep Supabase rate limits enabled.
2. Fill in the three names in [.env.example](.env.example) in a private `.env.local`. Use the project URL, publishable key and the owner's Auth user UUID. Never expose `ADMIN_USER_ID` to the client or supply a service key. Restart Next.js after changes.
3. Under Authentication → Emails → Reset Password, include the code in the body, for example `<p>Your portfolio recovery code is {{ .Token }}</p>`. Replace the default link. The recovery flow takes the email and numeric code at `/admin/login` and requires authenticator verification before a password change. Verify delivery to the owner address and configure custom SMTP before release.
4. Run `npm run dev` and visit `http://localhost:3000/admin`. Sign in and pair an authenticator using the QR or private setup key. Keep a secure backup. Never send the QR, setup key, password or codes in chat. Test sign-out, re-entry, a rejected code and recovery with the actual owner. Confirm the signed-in checkpoint before starting 6.4.

The proxy refreshes HTTP-only cookies and screens admin routes. Call `requireOwner()` inside each protected page and data read and `requireOwner(true)` inside each privileged server action. Keep verification independent of the UI. The local retry limiter is process-wide (eight sign-in or code attempts per group and three recovery requests per minute). It resets on restart. Before scaling, use shared abuse controls and test real session expiry and revocation. Add and verify RLS and storage policies with the first content tables and buckets.

### Recovery email delivery

The development project's Reset Password subject is **Your DK Portfolio password reset code**. Use [the Backstage HTML template](supabase/templates/recovery.html) as the entire source in Supabase. Dashboard templates are managed separately from Git. Keep the single `{{ .Token }}` in the body and out of the subject.

Supabase Auth sends recovery codes. The authenticator app generates sign-in codes locally. Editing the Reset Password template controls the message body. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) for a branded sender and delivery outside the Supabase team. A portfolio Auth user is not automatically an organization member.

1. Verify a sending domain with your email provider. For [Resend](https://resend.com/docs/send-with-supabase-smtp), add its DNS records, wait for verification and create a sending-only key restricted to that domain.
2. In Supabase Authentication → Emails → SMTP Settings, enable custom SMTP. Enter a sender on that domain and a display name. For Resend use `smtp.resend.com`, port `465`, username `resend` and the key as the SMTP password. Store the credential only in Supabase, outside the app and repository.
3. Save and request one code from Forgot password with the owner email. The generic Check email screen does not confirm delivery. Check Supabase Auth logs, provider delivery events and the inbox. Verify that the received code proceeds to authenticator verification. Complete a controlled reset and test signing back in before marking recovery verified.

Follow [the Stage 6 checkpoints](CODEX-PROMPTS.md#6-connect-the-owner-dashboard) one at a time.

## Stage 3 Figma archive

These links preserve the original design walkthroughs. Use them for layout and interaction references only. Earlier controls for omitted or deferred features do not expand the approved scope.

Stage 3A defines a private workspace for one portfolio owner. The current designs live on [Stage 3 — Admin Dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=81-2549). The Figma controls demonstrate the workflow using editable sample data.

### Original Stage 3A modules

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

### Original Stage 3B modules

Stage 3B extends the existing [admin page](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=81-2549). It reuses the Backstage sidebar, top navigation, buttons, fields, upload controls, status labels and content blocks.

| Desktop module | Scope |
| --- | --- |
| [Technologies](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=95-1762) | Tool editor, public visibility, display order, marquee behavior and preview, with a five-tool limit on the pass. |
| [Journey](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=95-1951) | Ordered milestones, public preview, date validation and unpublished or empty content. |
| [Education](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=95-2138) | Editable study records and public preview. Existing education facts remain editable. |
| [Certifications](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=95-2300) | File and credential details, status, homepage inclusion and public preview. |
| [Media Library](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-1799) | Library views and filters, asset details, media picker, usage checks and unavailable assets. |
| [Messages](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-1957) | Private inbox, message details, read state, archive and deletion. |
| [Appearance](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2078) | Five existing themes, homepage ordering and visibility, motion settings and previews. |
| [Website Settings](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2322) | Site, contact, availability, SEO, CV and owner account settings. |

### Responsive admin

Use a persistent desktop sidebar and top bar with a scrollable workspace. At phone widths use a dismissible drawer, stacked fields and record summaries in place of wide tables. Keep primary actions reachable with 44 px controls. Long titles, descriptions, emails and filenames wrap. Move complex editors into single-column views or short focused dialogs.

[Owner login](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2525) · [Dashboard overview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2546) · [Navigation drawer](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2570) · [Project Files](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2615) · [Project creation and editing](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2670) · [Case-study block editor](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2704) · [Certificate management](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2765) · [Contact inbox](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2788) · [Message detail](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2817) · [Website settings](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2841)

360 px checks cover [Owner login](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2873), [Project Files](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2894), [Message detail](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2949).

### Prototype walkthroughs

Start from the [desktop dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=84-354) or the [390 px sign-in](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2525).

| Workflow | Connected Figma example |
| --- | --- |
| Create a project | [Project Files](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-599) → Create project → Project details → Case-study editor → Add block → Preview → Publish → [Project published](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2264). |
| Update the portfolio | [Profile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=85-107) → edit biography → [Profile preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2271) → publish → biography published. |
| Add a certificate | [Certifications](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=95-2300) → upload sample → enter information → [Certificate preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2301) → published. |
| Manage a message | [Messages](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-1957) → open fictional inquiry → mark as read → archive. |
| Change appearance | [Appearance](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2078) → choose Porcelain → [Theme preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2351) → saved. |

Shared patterns on the [interaction component board](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2472) cover focus, status feedback, error recovery, filter/search, selection, pagination, reorder, uploads and confirmations. The [Media picker](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=97-2417) is shared across editor examples.

Figma uses prepared example states. Runtime editing and validation, live dragging and keyboard reordering, upload progress, authentication, persistence, publishing, copy and mail actions, focus management and screen-reader behavior require development. Confirm final media limits and owner content before release.
