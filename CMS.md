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

## Admin implementation acceptance criteria

- Label **View live site**, **Preview draft**, **Save draft** and **Publish** distinctly. The live site shows the published revision, draft preview stays private, saving preserves draft edits, and publishing updates the public revision.
- Keep editor actions reachable on mobile. Provide keyboard-accessible **Move up** and **Move down** controls for case-study blocks, retain focus after moving a block, and announce its new position.
- Give keyboard focus a visible ring and identify validation errors with explicit messages. Verify contrast and touch targets at actual screen sizes.

## Buy Me Momo

In the later homepage and footer stage, place this section immediately above the footer. Provide admin fields for visibility, heading, short message, button label and destination URL. Default visibility off. Render the section only when enabled with a valid external HTTPS destination. Show the optional link when a button label is present. Keep the content editable without a redeploy.

## Data and authorization

Use Next.js App Router and TypeScript with Supabase PostgreSQL, Auth and Storage in development. Candidate records are profiles and links, hero and pass settings, projects and published revisions, ordered project blocks, ordered media attachments, featured settings, technologies, journey entries, education, certifications, website settings and messages.

Use one project ID across the homepage, index and case study. A unique validated slug provides the public URL. Store each block with an ID, project ID, type, position, visibility and typed content. Keep galleries and technology selections independently orderable. Store optional media references, alt text and usage relationships. Store the feature as a reference to an eligible project with optional overrides.

Server handlers must verify the signed-in owner and validate all writes. Enforce Row Level Security and storage policies independently of the interface. Expose only published records and approved assets. Protect drafts, preview files, contact messages and unpublished certificates. Validate file type, size and content. Add contact form spam protection and keep the inbox private. Keep credentials server-side in environment variables and document expected variable names without secrets.

## Stage 3B · Complete dashboard design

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

## Public content coverage

Every row has an admin design. Implementation is pending.

| Public section | Admin module | Editable content | Required media | Publishing behavior | Visibility controls | Empty state | Implementation status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Introduction | Hero / Appearance | Copy, motion | None | Publish hero settings | Intro toggle, reduced motion | Start at Hero | Design |
| Hero | Hero / Profile | Headline, role, intro, location, CTAs | None | Publish validated labels and targets | Homepage visibility | Omit empty support copy | Design |
| Interactive ID | Hero and ID Card | Both faces, availability, tools, CTA, motion | Optional portrait | Publish profile references and overrides | Motion and section settings | Static faces or blank portrait | Design |
| Marquee | Technologies | Name, category, order, speed, direction, spacing | Optional icon | Publish eligible tools and settings | Per item and whole strip | Hide empty strip | Design |
| Featured Project | Featured Project | Selection, copy, highlights, links, order | Optional cover override | Resolve published project | Section and links | Hide ineligible selection | Design |
| Project Files | Project Files | Teaser, category, thumbnail, sort order | Optional thumbnail | Published entries only | Project status and section toggle | Hide links to empty index | Design |
| Case studies | Case-study editor | Metadata and ordered modular blocks | Optional cover and block media | Publish a coherent project revision | Project status and block flags | Omit empty blocks | Design |
| Behind the Screen | Profile | Heading, bio, interests and portrait | Optional portrait | Publish profile | Section toggle | Reflow around missing media | Design |
| Journey | Journey | Milestones, order, dates and relationships | None | Publish eligible entries | Per milestone and section | Hide empty timeline | Design |
| Education | Education | Study dates, qualifications, coursework, highlights | Optional logo | Publish records | Per record and section | Hide empty section | Design |
| Certifications | Certifications | Credentials, dates, links, homepage selection | Credential image or PDF | Publish valid files and records | Status, homepage selection and section | Omit empty gallery and links | Design |
| Hire Me and contact | Settings / Messages | Heading, description, email, availability, form | None | Publish public settings. Inbox stays private. | Section and form toggles | Show available contact channels | Design |
| Social links | Profile / Settings | Labels and URLs | None | Publish normalized links | Per-link presence | Omit absent channels | Design |
| CV | Profile / Settings | Shared CV record | PDF if download is enabled | Publish approved PDF URL | Presence of approved file | Hide download | Design |
| Footer | Settings / Appearance | Copyright, social links, section visibility | None | Publish site settings | Section toggle | Omit empty links and optional text | Design |
| Themes | Appearance / Settings | Default, enabled themes and motion | Optional sharing image and favicon separate | Save and publish validated theme settings | Enabled themes and accessibility preference | Keep at least one theme enabled | Design |

## Proposed data model

Use existing owner identity and centralized media assets. Store editable settings once and reference them from renderers. Record who owns every record. Owner profile and website settings are one-to-one with the portfolio. Website settings reference public SEO assets, profile links, shared availability and the public CV. Homepage sections belong to the website and carry stable keys, position and visibility. The featured entry references one eligible project with optional overrides.

Projects have one-to-many revisions, ordered content blocks and media references. Project technologies is a many-to-many join with order. Technologies live once and can be referenced by marquee settings, pass selection, milestones and certifications. Journey milestones, education records and certifications belong to the portfolio and have independent ordering. A milestone may reference one related project. Certification-to-technology associations are many-to-many. Media assets have many usages and may be reused across owner records. Contact messages belong to the portfolio and have private read and archive state.

Require meaningful titles and valid unique project slugs. Credentials require issuer and an approved file before publishing. Dates and results are optional when unconfirmed. Validate date ordering, links, allowed block content, media MIME and size, and publication eligibility on the server. Keep draft and published revisions distinct. Publish records and ordered children atomically and invalidate public caches after success. Check usage before replacing or deleting assets, including references from published revisions. Public storage or signed URLs may expose only approved media. Use owner-only RLS and storage policies, with server authorization on every owner request. Apply contact submission validation, rate limits and spam prevention. Render submitted content as escaped text. Password updates and recovery use Supabase Auth and approved redirect targets.

## Prototype walkthroughs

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

### Current homepage mapping
Keep the five public anchors intro, manifesto, work, craft and contact. Edit the manifesto as one sentence. Order three published studies for the horizontal gallery with title, role, summary, preview and interaction note. Order three craft disciplines with description, visual and tool tags. Place the bio, public email, LinkedIn link, education and published credentials in Contact. Preserve separate case-study records for future detail pages. The homepage currently uses local content.

### Work preview update
The public Work section now uses three ordered placeholder files. Map title, published image and descriptive alt text from each project when the CMS is connected. Keep the number derived from display order. With no published image, render the numbered production file. Role and summary are reserved for project details.
