# Design brief | Digdarshan Khadka

Visitors should quickly understand that Digdarshan designs interfaces and builds websites, see how he makes decisions, then find a direct way to contact him. Use his full name and the working role “UI/UX designer & web developer”. Leave all unconfirmed personal details editable.

## Original design references

- [Milan](https://milanmoktan99.com.np/#intro) inspires a short name reveal, confident type, generous space, left navigation with current-section emphasis, a palette picker, clean work index and detailed case studies. Use an original composition. Keep the first page usable during the reveal. Preserve the visitor’s palette across pages.
- [Lightswind](https://lwportfolio01.lightswind.com/#hero) inspires a suspended draggable ID card with a blank portrait, gentle release and a keyboard alternative. Put a slow, pausable strip of tool names and icon slots at the hero base. Group education by institution and dates. A scroll-linked line travels through dated Journey milestones, highlighting each node. Alternate sides on desktop and use one left rail on mobile. Leave native scrolling intact. Reduced motion shows all milestones and stationary tools.
- Subin Tamang screenshots inform only Featured Project, Certificates and Hire Me. Use one prominent project with a concise summary, highlights, stack, flexible media area and relevant links. Offer certificate previews and a full index. End with editable availability, contact channels and a labeled message form. Give these sections the portfolio’s own typography and palette.

## Public experience and owner controls

[Stage 6.1 in CMS.md](CMS.md#stage-61--approved-scope) governs the owner dashboard. The original references and earlier design rounds below preserve design history. Follow the current five-section homepage and Project Files implementation for public behavior.

| Public surface | Source in the approved CMS |
| --- | --- |
| Intro, hero and interactive pass | Profile supplies shared identity, portrait, availability and contacts. Homepage supplies display copy, calls to action and tools. |
| Manifesto, technology strip and Craft | Homepage manages copy, ordered tools and discipline content. Section order, visitor themes and animation stay in code. |
| Selected Work, `/projects` and `/projects/[slug]` | Project Files supplies ordered published records and case studies. |
| About and Hire Me | Profile supplies biography, CV and contact channels. Homepage supplies contact copy. Credentials supplies education and certificates. |
| Search and sharing metadata | Settings supplies public metadata. Account security stays private. |

### Project Files and case-study editor

Use one project record for Selected Work, the directory, More Work and the responsive detail at `/projects/[slug]`. Use a stable ID for references and a unique slug for the public URL. Reordering projects must preserve their links. Keep the short teaser editable separately from discipline, year and summary. Allow a shorter mobile teaser with a fallback to the primary text.

The owner can add, edit, hide, reorder or remove sections per project using the [six approved block types](CMS.md#project-files-and-case-studies). Give each section a stable ID, parent project ID, type, position, visibility and editable content. Support drag and keyboard reordering, preview at phone and desktop widths, draft saves and publishing without a redeploy. Keep draft changes private until published. Allow media replacement, alt text, captions and independently ordered galleries.

| Figma starting structure | Editable content |
| --- | --- |
| Project header and facts | Discipline, year, title, summary, cover, role, timeline, team and tools |
| The Brief | Problem, audience, goals, constraints and success criteria |
| What I Learned | Research, feedback, decisions and optional sitemap or user flow |
| Visual Direction | Principles, type choices and repeatable color swatches with values |
| The Build | Technical decisions, interactions, primary screen, details and annotated media |
| Outcome | Shipped work, verified results, lessons and potential improvements |

Treat this sequence as an editable starting point. Allow short builds and long studies, repeatable text and media blocks, optional links and related published projects. Both breakpoints render the same ordered content. Let titles, metadata and captions wrap and push later blocks down. Hide empty fields and sections with their dividers.

Derive counts, directory rows and More Work cards from published project order. Exclude drafts, hidden records and the current project from More Work. Hide that section when no other projects qualify. Hide an empty directory, its links and any unavailable feature. Keep preview ordering separate from section order within a project. Prefer distinct preview rows when enough projects exist.

Design realistic empty states in the dashboard. Suppress empty public sections and their navigation links. Keep the home page useful before the first project is published. Use plain neutral media frames and editable text slots exclusively in design rounds.

## Decisions and links

The owner approved B1 Backstage as the creative direction. Stage 1.7 completes the hero and interaction polish. Record each round’s frame URLs, selection, feedback and outstanding decisions here.

### 2026-12-14 · Stage 1 · A and B shortlisted

Three editable 1440 × 900 heroes share the working role and “View work” action. Inspected all three renders. Tool categories stand in for confirmed names. Interactions are proposals for the selected direction.

- [A · The Editorial](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=5-2) pairs Instrument Serif with a left rail and a suspended ID that swings back on release.
- [B · Backstage Pass](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=5-57) pairs stacked Anton lettering with a flip pass for contact details.
- [C · Open Index](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=5-188) offsets Bricolage Grotesque around a pull-out identity tag and a featured project preview.

### 2026-12-14 · Stage 1.5 · B1 selected

[Compare four desktop heroes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=11-3) on Stage 1.5 — Creative Exploration. The original round remains on Page 1.

- [A1 · Editorial Refined](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=15-1002) · [Pass and themes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=12-2). Quiet serif hierarchy and fixed rail suit long case studies.
- [A2 · Experimental Editorial](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=15-1139) · [Pass and themes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=12-87). Offset type and a burgundy corded tag need careful reflow at narrower widths.
- [B1 · Backstage Refined](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=15-1276) · [Pass and themes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=12-177). Recommended for the recognizable suspended ticket and clear actions. Reserve Anton for short display text.
- [B2 · Creative Developer](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=15-1500) · [Pass and themes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=12-519). The role takes prominence alongside a yellow pass. Simplify the selection outline on dense pages.

All four use the supplied Kathmandu location, availability wording and proposed technology list. Figma transitions cover face changes, menu expansion and pausable marquees. Pause returns to the start of the strip. Only primary themes are shown. Tilt studies and notes specify future drag physics and vertical-axis flips.

### 2026-12-14 · Stage 1.6 · Backstage baseline

The final B1 study retains Anton and the orange die-cut ticket. A 152 px desktop rail holds section navigation and the theme control. The woven strap reaches the desktop viewport edge. Mobile uses a collapsible menu and anchors the pass below the primary actions. The pass stays orange across themes while the page controls adopt each palette.

- [Backstage desktop and Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=26-434)
- [Porcelain desktop and Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=26-717)
- [Backstage mobile at 390 px](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=26-1000)
- [Pass faces, tilted pose and browser interaction notes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=24-2)
- [Theme previews and expanded menu states](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=25-2)
- [Desktop and mobile marquee components](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=25-123)

The Figma prototype changes the pass face, toggles menus and switches between Backstage and Porcelain. Forest, Bordeaux and Monochrome are palette previews. Main text, supporting text and button labels meet 4.5:1 in all five palettes.

For browser development, use a fixed pin and flexible strap, capture the dragging pointer, model gravity and release velocity, and damp the swing. Clamp the rotated card inside its reserved area at each breakpoint so its swept bounds clear the title, actions and marquee. Suppress clicks after a drag. Support tap, Enter and Space on a labeled flip control and retain focus across the face change. Reduced motion keeps the card still and swaps faces immediately. Repeat the marquee track and wrap by one sequence width. Pause at the current position and resume from there. Figma's pause state returns to the beginning. Keep a stationary, manually scrollable strip for reduced motion.

### 2026-12-14 · Stage 1.7 · Final Hero

- [Backstage desktop and Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=36-1986)
- [Porcelain desktop and Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=36-2269)
- [390 px mobile hero](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=36-2552) and [360 px layout check](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=38-1233)
- [Full-screen mobile navigation](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=38-1051), [expanded and selected themes](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=38-1084) and [navigation component states](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=38-985)
- [Five physical flip poses](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=39-1260), [clickable flip prototype](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=39-3770) and [continuous 3D motion timeline](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=39-1263)

Keep the desktop rail at 152 px with more space between links. Under scroll, update the current section and ease the indicator to the next link over about 220 ms. Keep hover, focus and current states distinct. The mobile header has a DK monogram and 48 px menu control. In the browser, center the hamburger strokes and rotate them into the close icon over 180 ms. Stagger the menu links by 35 ms with an 8 px rise and a fade. Move focus to Close on open, keep background content inert and contain Tab within the overlay. Escape closes the menu and restores focus to the opener. Use `aria-current` for the active link and expose theme expansion and selection to assistive technology. Reduced motion shows the final state immediately. Social destinations remain editable and require owner-confirmed links.

For the marquee, repeat the same sequence and wrap by exactly one sequence width, with a constant speed and a subtle fade on both edges. Pause at the current offset and resume from there. Provide manual scrolling when motion is reduced. The Featured Project preview uses a neutral media slot and editable copy.

### 2026-12-14 · Stage 2 · Complete Homepage for review

Stage 1.7 is approved. The new page extends Backstage through the footer. Keep the orange pass, five editable tools on its back, compact mobile theme accordion and 152 px desktop sidebar. The feature pairs a large cover and optional inset with the project story. Follow it with the Project Files preview, personal portrait, four editable milestones, education, credentials and contact. Work covers both project sections.

- [Desktop · 1440](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=51-806) · [Mobile · 390](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=51-851) · [Small phone · 360](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=51-893) · [Porcelain section samples](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=55-1338)
- [Desktop intro](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2013) → [Scrolling desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-1689) · [Mobile intro](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2584) → [Scrolling mobile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2312)
- [Current section states](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2868) · [Menus and pass](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=55-1477) · [360 × 640 expanded menu](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-3417) · [Pass variants](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=49-4443)
- [Featured Project](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=51-807) · [Project Files rows](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-806) · [Journey positions](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=55-1265) · [Milestones and education](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=53-1010)
- [Certificate gallery](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=53-1405) · [Desktop preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=53-1420) · [Mobile preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=53-1446) · [Form and copy states](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=54-1205)
- [Motion timings](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-3055) · [Section and CMS map](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-3128)

**Motion handoff.** Use ease-out for entrances and ease-in-out for position and theme changes. Skip the 1.44 s name reveal on input, deep links and repeat visits. Dissolve over the last 320 ms. Lift hero lines 12 px over 420 ms, staggered by 55 ms. Allow 140 ms for navigation hover, 220 ms for the visible-section marker and 200 ms for theme changes. Use the Stage 1.7 mobile focus rules above and 220 ms for accordion expansion. Target a 900 ms lanyard catch, 750 ms flip and linear 40 px/s marquee with pause at the current position.

Reveal the feature title and media once over 400 and 520 ms. Scale media to 1.025× and shift the arrow 4 px in 160 ms. Allow 180 ms for row hover and 240 ms into a case study. Restore focus and scroll on return. Map Journey progress linearly to native scroll in both directions. Activate each node as the point reaches it and lift its entry 8 px over 240 ms. Fade certificate previews in and out over 160 ms. Focus Close, contain Tab, support Escape and restore the invoking control. Use 140 ms contact feedback, announce status, retain input on failure and confirm successful copy for 1.8 s. Reduced motion skips reveals and movement, keeps controls usable and shows all milestones.

**CMS decisions.** Reuse published records, remove missing fields, collapse empty sections and update visible anchors. If the feature is absent, Work leads to Project Files. Prefer three other published entries when available. The current Figma example includes the feature as row 01. Keep About copy, portrait, CV, education and interests editable. The confirmed qualification is Bachelor of Information Technology at Texas College of Management & IT. Dates, further records, project content, milestones, credentials, approved media, CV and contact destinations remain open. Review drafted personal copy and the proposed tool selection before publication. Footer links inherit the public profile. Form messages remain private.

**Review status.** Checked the three layouts and representative Porcelain sections. Across five palettes, tested normal text pairs reached at least 5.10:1 and field outlines at least 3.34:1. Figma demonstrates selected states and navigation. Validate live scroll tracking, physics, motion preferences, persistent themes, keyboard behavior, responsive data and form submission in the browser after approval. No application work or deployment in this round.

### 2026-12-14 · Stage 2 revision · Project Files and case studies

The owner's latest [Stage 2 — Complete Homepage](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=49-3698) replaces “Selected Work” with **Project Files**. Keep **Work** in the section navigation and **View Work** in the hero. The homepage preview, full directory and case-study pages are separate surfaces. The numbered projects are editable examples.

| Surface | Desktop | Mobile |
| --- | --- | --- |
| Homepage preview | [Project Files](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-870) | [390 px](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-936) · [360 px](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-999) |
| Scrolling prototype preview | [Desktop section](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-1818) | [Mobile section](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2402) |
| Full directory | [Project Files · Desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2862) | [Project Files · Mobile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-3089) |
| Case study 01 | [Desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2697) | [Mobile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2924) |
| Case study 02 | [Desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2752) | [Mobile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2979) |
| Case study 03 | [Desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-2807) | [Mobile](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=67-3034) |

**Figma names.** The [Reusable Components · Project rows](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-806) board contains the [Work index row](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-868) set with `State=Default`, `Hover`, `Keyboard focus`, `Mobile` and `Small phone`. The `Project Files` section contains `Work count` and `Published projects` with `Project slot 1` through `Project slot 3`. Instances show a thumbnail, title, short editorial teaser and **Open file**. The master still reads “Case Study” and “Category · Year”. Some text layers retain `SELECTED WORK` and `View All Work` internally. The standalone directory hides the latter. `Case navigation`, `Directory`, `All files` and `Next file` are frame names.

**Observed prototype navigation**

- In the scrolling homepages, Work and View Work lead to Featured Project. **View Case Study** opens 01, which also appears in the first row. The homepage **View all files** opens the full directory. Its **Home** control returns to the corresponding scrolling homepage.
- In both lists, each row opens its matching detail. **← Project Files** at the top and **All project files** at the bottom open the directory. **Next project →** cycles 01 → 02 → 03 → 01. The DK mark has no click action.
- The desktop and [Porcelain preview](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=55-1383) use desktop destinations. Both phone widths use the 390 px destinations. The 56 inspected project navigation actions use a 180 ms ease-out dissolve with scroll reset. This differs from the earlier 240 ms proposal. The future website should restore scroll and focus on browser Back.

### 2026-12-15 · Stage 2.5 · Case-study prototype review

Stage 2.5 updates the existing Stage 2 page and retains the eight directory and detail frame IDs listed above. Use those frames as the current public-design reference for the dashboard. The earlier Stage 2 audit is superseded by the findings here.

- Desktop case studies use a 1440 × 900 viewport and mobile case studies use 390 × 844. In each, `Case navigation` and its divider sit outside the clipped, vertical `Scrollable case study` region. The body scrolls independently beneath the header. The two directory frames also enable vertical scrolling. [Desktop scroll region](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=74-2552) · [Mobile scroll region](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=74-2639)
- `Case study content` uses vertical Auto Layout and hugs its contents. Titles, metadata, body text and captions wrap and grow with content. The content runs through `Introduction`, cover, `Project details`, The Brief, What I Learned, Visual Direction, The Build, Outcome and footer `Project navigation`. Desktop pairs headings with copy and places build media side by side. Mobile stacks the narrative and media and uses a two-column metadata grid. Keep reorderable sections independent in the CMS. [Desktop content](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=74-2553) · [Mobile content](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=74-2640)
- All 56 inspected project navigation actions resolve to their intended desktop or mobile destinations. Homepage **View all files** goes to the matching directory. Rows open the matching details. Header **Project Files** and footer **All project files** return to the directory. **Next project** cycles 01 → 02 → 03 → 01 and resets the scroll. **Home** opens the matching scrolling homepage. Present mode verified footer access, header persistence and 01 → 02 opening at the top at both widths. Mobile playback also verified the header return and opening project 03 from the directory.
- The directory and detail interface colors use the same semantic variables as the homepage. The four fixed case-study swatches per frame represent project palette examples. Checked normal text over surface or media-panel fills and button text over accent fills in Backstage, Porcelain, Forest, Bordeaux and Monochrome. The lowest tested pairing was 5.37:1. Live playback was checked in Backstage.
- Visually reviewed all six detail viewports and both directories. The Anton display type, Geist body copy, IBM Plex Mono metadata and Backstage palette remain consistent with the homepage. The current sample content fits at both designed widths. The 360 px homepage still links to the 390 px case-study frames. Validate narrower layouts and realistic long titles, captions and metadata during responsive implementation.

**Readiness.** The public designs and editable section model are ready to inform the admin dashboard design phase, pending owner approval. No critical issues were found in the reviewed scope. Keep theme persistence, browser Back scroll and focus restoration, and dynamic project ordering in the implementation handoff.

### 2026-12-15 · Stage 3A · Behind the Screen and admin dashboard

Behind the Screen replaces About Me in the existing public layouts. The About navigation label remains familiar. The rewritten biography covers Digdarshan’s Kathmandu background, Bachelor of Information Technology studies at Texas College of Management & IT, first JavaScript portfolio, interest in typography and interaction, and off-screen hobbies. Keep the heading, paragraphs, portrait, CV and interests editable. [Desktop](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-916) · [390 px](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-981) · [360 px](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=52-1044) · [Desktop prototype](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-1831) · [Mobile prototype](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=58-2414)

The owner workspace uses Geist for interface text, Anton on the DK mark and portfolio previews, and the existing Backstage semantic variables. Stage 3A includes owner sign-in, dashboard overview, Profile, Hero and ID Card, Project Files, case-study editing and Featured Project. The ID editor reuses the orange pass components. The case-study editor separates metadata from reusable content blocks and uses the Stage 2.5 responsive templates for draft preview examples. [Admin page](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=81-2549) · [Dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=84-354) · [Component kit](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=83-2) · [Case-study editor](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-736)

See [CMS.md](CMS.md) for screen links, publication rules, data and authorization requirements, and the Stage 3B backlog.

### Stage 3B · Complete admin design for review

The existing Stage 3 page now includes Technologies, Journey, Education, Certifications, Media Library, Messages, Appearance and Settings. The desktop shell keeps navigation visible while editors scroll. The phone shell uses a drawer and stacked records. Backstage variables, editable media placeholders and the Stage 3A controls carry through. [Admin page](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=81-2549) · [Mobile workspace](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2546)

The five prototype workflows, content coverage, data relationships and implementation checks are recorded in [CMS.md](CMS.md). The public portfolio remains the preview reference.

### Stage 4 · Application foundation

The App Router preview consumes the approved Backstage, Porcelain, Forest, Bordeaux and Monochrome values from the same semantic color roles. Backstage is the default. Anton, Geist and IBM Plex Mono are served with the application. Shared layout tokens cover content width, page gutters, control height, borders and focus. The dashboard’s 46 px controls, 6 px control radius and 1 px borders inform the foundation. The preview’s fluid display size and gutters are foundation choices. The homepage layouts remain the source for the future hero and navigation.

### Stage 4.2 · Backstage hero and navigation

Ship the Stage 1.7 hero with the resting orange pass and existing theme roles. A same-site theme cookie lets the server render the visitor’s selected theme on reload. The mobile menu uses a modal dialog with a scrollable interior. The technology strip is manually scrollable at this stage.

| Navigation | Planned target |
| --- | --- |
| Intro | `#intro` |
| Work and View Work | `#featured-project`, with `#project-files` as the fallback |
| About | `#about` for Behind the Screen |
| Journey | `#journey` |
| Education | `#education` |
| Certificates | `#certifications` |
| Hire Me and Get in Touch | `#contact` |

Only Intro links to a mounted section. Keep the remaining items and hero CTAs unavailable until their destinations exist. The resting pass reserves its own layout space. Dragging, swinging and the 180° flip belong to the interactive pass stage.

**Buy Me a Momo** was approved after Stage 6.8. Use the Homepage support settings for both links.

## Interactive Backstage Pass

### Preferred stack

Use Three.js with React Three Fiber, React Three Rapier for physics, Drei for scene utilities and MeshLine where appropriate for the strap. Use a spring or GSAP to control local flip rotation.

### Entrance and physics

Drop the pass in from above the viewport. The lanyard catches its weight, then the card swings and settles under gravity. Use a fixed anchor, a flexible lanyard and physical joints. Use pointer capture for pointer and touch dragging. Preserve normal page scrolling outside the drag affordance. Apply natural gravitational acceleration, release velocity and gradual damping. Calculate movement envelopes at each breakpoint and constrain the swept card bounds so the pass clears the headline, navigation, primary actions and marquee. Keep the scene responsive and performant.

### Physical flip

The labeled Flip control reversibly rotates the pass 180° around its local vertical axis. Render separate front and back surfaces with correct text orientation, a physical edge and natural perspective. Target 650–850 ms with subtle rotational overshoot and settling. Keep the parent physics simulation separate from local flip rotation so the card continues swinging during the flip. Rotate around the attachment axis and keep the swivel connected to the strap. Suppress click-through after a drag, using the existing 6 px gesture threshold as a starting point.

### Content and fallback

Keep pass details, portrait, technology stack, availability and contact destination editable through the owner dashboard. Provide accessible HTML controls for mouse, touch and keyboard, preserve focus across the face change, and expose readable HTML alternatives for both faces. Provide a lightweight fallback for limited graphics performance and reduced motion. Reduced motion keeps the pass still and swaps faces immediately.

### Hero fidelity checkpoint

Continue homepage sections on `feature/hero`. The shared mask in `public/dk.svg` uses the outlined [Stage 1.7 DK](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=36-2062) with the ticket circle subtracted from the K. Regenerate the 16, 32 and 48 px favicon from this artwork when it changes. The pass name uses self-hosted Archivo Bold. Keep the pass at rest and the tool strip manually scrollable until their interactions ship.

### Stage 4.3 · Physical Backstage Pass

Continue homepage checkpoints on `feature/hero`. This revision replaces the stationary Flip button and horizontal pendulum. The entire ticket is one native button with Flip ↻ on each stub. A six-pixel drag threshold, pointer capture and click suppression separate taps from pulls. Touch gestures on the ticket drag it in either axis. The surrounding page scrolls normally.

The existing DOM faces and CSS perspective remain readable without WebGL. The local Y flip and swivel take 780 ms. A damped gravity and tension model in `app/pass-motion.ts` drives translation and in-plane rotation. An SVG ribbon bends with slack and meets the buckle. The spring and curved ribbon approximate fabric without a cloth solver. The animation loop stops at rest. Strong desktop pulls may cross the name while leaving navigation and actions clear. Reduced motion keeps the pass stationary and swaps faces instantly.

Use `passContent` for the future published CMS data. Get in Touch is printed artwork until the contact stage. Keep one activation target on the card. The technology strip and entrance sequence remain separate work.

Checked Edge at 1440, 390 and 360 px, including simulated touch, keyboard, both release directions, lifting, scrolling beside the ticket, cancellation, resize, repeated flips and settling. Review touch feel on physical phones and WebKit rendering before release.

### Pass palettes and desktop theme selector

The pass now follows the active theme on both faces. Keep Backstage orange and use the semantic accent and on-accent pair for the other palettes. Derive the strap from the surface and ink. Theme changes only update paint, preserving the ongoing drag, swing and flip. The desktop picker opens above its trigger with separate swatch, name and checkmark columns. Escape returns focus to the trigger.

### Public homepage review

Work links to Featured Project and remains active through Project Files. The three expandable notes cover this portfolio and its pass and theme studies. Replace them with owner-approved projects when case-study routes exist. The Journey entries describe this build. Education uses the confirmed degree only. Portrait and certificate media remain placeholders.

Use the native dialog, disclosures and radios alongside the existing pass simulation. The tool strip pauses in place and becomes manually scrollable for reduced motion. The hero contour SVG is original. Contact supports direct email and the private message form. Support requires visibility, a button label and a valid HTTPS URL.

### Full-width navigation and motion foundation

The full-width homepage uses a sticky top bar that condenses into a pill. Its five destinations are Intro, Work, About, Journey and Hire Me. Education and Certifications remain in the Journey scroll range. The technology marquee runs in a separate full-width strip. The Backstage accent is #ff5e3a.

The root ScrollMotion component drives Lenis from the GSAP ticker and forwards scroll events to ScrollTrigger. Reduced motion uses browser scrolling. The current navigation is a custom implementation. React Bits Pro Navigation 17 requires REACTBITS_LICENSE_KEY in the ignored .env.local before installation. Keep the key out of Git.

### Hero motion checkpoint
- Mask each name line for a staggered GSAP reveal. Scrub the heading up 80px to 96% scale over one viewport. Move the contour canvas down 38px relative to the hero for depth.
- Recreate the reference recording with theme-aware procedural contours. Stop drawing offscreen. Reduced motion uses the static map and skips tilt and reveal.
- Layer pointer foil tilt outside the flip rotor inside the existing swing. Use nine Simple Icons marks in the marquee. Hover or focus pauses it without a separate button.

### Portfolio V2 showcase
- Keep the Work anchor outside the pinned stage. Scrub the preview and specs together over 1,200px. The preview cycles through five local palettes without changing the visitor’s theme.
- Use a scrolling reveal when content exceeds viewport height. Reduced motion shows the finished layout immediately. Scope GSAP cleanup to the featured project.

### Continuous homepage — current public layout
This supersedes the standalone feature, project list and Journey layouts. Use Intro, Manifesto, Selected Work, Craft & Stack and About & Hire Me in that order. Keep the fixed contour field, Backstage surface #1a1621, body #eae6df, display #d4c5f9, accent #ff5e3a and 10% white rules across all five. Visitor palette choices remain available.
Use Lenis with GSAP, power4.out reveals and one-second scrubbing. Pin the word reveal and horizontal studies. Keep short viewports and reduced motion readable in normal flow. The footer contains education, certificates, LinkedIn, email copy and Kathmandu time.

### Work motion and navigation
The navigation now contains Work, Craft and Hire Me. The DK mark returns to Intro and the manifesto stays in the page flow. The Work pin moves each file independently. The next file starts raised, smaller and tilted on the right, then turns face-on as the previous file tips away to the left. Scrolling back reverses this sequence. For reduced motion or heights below 560px, present a vertical list.
Edit the projects array in app/projects/data.ts to replace the numbered proofs. Set title, image (a path relative to public beginning with /) and alt. Each proof links to its case study.

### Monochrome and laminated pass
Monochrome uses obsidian #121211, warm chalk #f1efe9 and 14% chalk rules. Keep #c8ff00 for controls, active states and availability. The pass uses graphite paper, a grain placeholder and pointer lighting. Copy Email shares the footer address and is independent of flip and drag.

### Navbar theme reveal
Both radio groups use the existing changeTheme setter inside a root View Transition. The circle starts at the pointer or keyboard option center. Resize or a new selection skips the active animation. Reduced motion and unsupported browsers switch immediately. The portfolio-theme cookie remains the server-rendered theme source.

### Hero preloader
Hide the canvas only until the first visible glyph frame. Keep the original centered window (24% wide, 16% tall) behind the rolling letters, then expand it to the viewport over 560ms as in the December 22 recording.

Reuse the existing Anton heading and contour canvas. GSAP SplitText rolls matching glyph faces, then the canvas opens from the center and the measured words settle into their original two lines. Refresh restarts at the hero and clears any section hash. Direct links and restored history visits retain their destination. Supporting elements slide in with a 55ms stagger. Reduced motion skips the sequence. A resize ends the sequence and releases the input lock.

### Refresh stability
Wait for Anton before showing the slices. Apply both measured word transforms immediately on the paused timeline before starting playback so the final layout cannot flash for a frame.

### Selected Work motion
The three 16:9 project slots follow a pinned arc. Each incoming frame rises from the right-hand stack and settles flat at center as the previous frame bows down and left. Scroll progress drives 20 transformed strips so reversing the scroll retraces the bend. Tune geometry and timing in the work config in app/work.tsx. Reduced motion and short screens use a vertical list. Keep the numbered placeholders until approved project media and alt text are available.

The longer Manifesto reveals individual letters over 245% of the viewport height, overlapping 24 letters with a smooth sine fade. Keep spaces natural and expose the complete heading to screen readers.

### Chapter transitions
Keep the five sections and existing pins. The hero edge echoes the pass barcode, the completed Manifesto zooms into an I as the first project enters, the final sheet recedes into Craft, and a theme-colored veil leads into Contact. See [MOTION.md](MOTION.md) for the reference catalog, motion score, adaptations and review cases.

The preloader prepares both glyph faces while hidden and waits for a short run of stable frames before revealing the rolling title. A deadline prevents slow devices waiting indefinitely.

The Manifesto pin now owns the reveal, reading pause and type zoom on one timeline. After the 245vh reveal, keep the full sentence still for 42vh, then zoom for 112vh. Selected Work uses the outgoing ink as its paper and the original surface as its text in every theme. The individual files retain their dark or light theme artwork.

### Work and Craft refinement
The navbar starts frosting past 6px of scroll with a 180ms fade and a concurrent 200ms morph. Only the open mobile menu retains a header divider. The preloader keeps the contours fully clipped until the title rolls. Work keeps the Manifesto ink as paper. Work entry and exit use .8 scrub. Ease the sheet back gradually over its full travel into Craft without a full-screen blur or crossfade. See MOTION.md for measurements.

### Theme continuity
Repaint the fixed contours on theme and size changes even when the Hero is offscreen. Keep the Selected Work background solid, retaining the contour texture inside project proofs and in the surrounding sections. Project colors follow the theme and stay unchanged as the sheet recedes into Craft.

The sun opens a vertical palette rail on desktop and a horizontal row inside the mobile menu. Each swatch previews its theme’s ink, surface and accent. Keep native radio controls, the circular reveal and cookie persistence.

Keep the header offset on section anchors so focusing the theme picker leaves scroll progress alone. Finish the theme ripple early after 16px of travel to avoid displaying a stale viewport. Palette changes never refresh pins. Measure Manifesto before Work when layout changes.

Hero → Manifesto uses individually staggered barcode pulses. Keep the heading transform exclusive to the pinned type zoom so reverse scrolling retraces the same path.

### Contact flow
Hire Me and Get in Touch use #contact to focus the actions below the footer headline. Offer a project inquiry by email, the owner’s LinkedIn profile and a selectable address with copy feedback. The biography remains part of the same chapter. The later inbox decision below supersedes the Stage 6.1 form deferral.

### Project Files implementation
On hover or keyboard focus, reveal the ticket barcode beside the stationary link arrow. The desktop cover wipes from the list toward the left over 380ms. Reduced motion switches instantly.

Keep Project Files in Selected Work and off the homepage navbar. New project visits start at the top. Browser Back restores the departure position. Desktop rows update a shared preview on pointer entry or focus. Phones show each ticket inline. Carry each numbered line drawing into its case study until approved covers replace the placeholders. Use one Home ticket in the directory. On case studies the sticky ticket splits into DK for Home and a grid link for Project Files. Keep project switching in More Work.

Selected Work links to /projects and /projects/[slug]. The directory and gallery share ordered placeholders in app/projects/data.ts. Each detail uses the Stage 2.5 narrative, example palette, empty media slots and a More Work grid of the other project tickets. Keep the current site theme across routes. The sticky case header uses document scrolling. Browser Back restores scroll and link focus after the gallery pins mount. Replace the shared case placeholders with published, ordered CMS blocks when project content is available.
Returning Home from projects fades in the hero at the top. Reserve the preloader for fresh homepage visits and refreshes. Reload the homepage at the hero even with reduced motion. Preserve fresh deep links and browser Back from project pages. Keep the active navigation pill without a progress line. On narrow screens, damp side impacts so the rotating pass cannot keep driving the strap sideways. Extend the footer matte behind the page corners. Reduced motion skips both animations.

### Stage 6.1 — Approved CMS scope
The owner approved Dashboard, Profile, Homepage, Project Files, Credentials and Settings. Use [CMS.md](CMS.md) for the six block types, inline media, publishing rules and access checks. The Stage 3 Figma walkthroughs remain visual references. This checkpoint changed documentation only. Begin owner access work separately in Stage 6.2.

### Stages 6.2–6.3 — Owner access
Use the DK mark, existing theme, ticket perforation and barcode for the responsive sign-in, authenticator and recovery screens. Keep the public navigation unchanged. See [CMS.md](CMS.md) for setup and live checks.

### Stage 6.4 — Dashboard and navigation
Adapt the [desktop dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=84-354), [mobile dashboard](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2546) and [mobile menu](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=96-2570) to the six approved destinations. Keep the current theme, use a sticky desktop sidebar and switch to a full-screen menu below 56rem. Show the public availability and numbered project covers. Keep placeholders separate from publishing counts and omit editing actions until the corresponding editors are available.

### Stage 6.5 — Project publishing
Adapt the [file register](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-599) and [block editor](https://www.figma.com/design/X9kf9sYKnpBh0cizewwTKN/?node-id=86-736) to the six-area workspace. The register previews the focused file using the portfolio’s ticket stock, numbered artwork and a restrained reveal. Use self-hosted Outfit for Project Files headings and Geist for controls. Show the changing cover beside the metadata, keep save and publish reachable while scrolling and keep keyboard focus on reordered blocks. Private previews share the public renderer. Published records supersede the Stage 6.4 fixtures. See [CMS.md](CMS.md) for database setup and verification.

### Stage 6.6 — Profile and Homepage

The owner edits identity separately from homepage copy. Both share the public page renderer for saved previews. Keep the backstage pass recognizable with an angled ink stamp and three diagonal cuts in place of the status dot. “Taking briefs” is editable in Profile. Empty availability removes the imprint. Selected Work fills unpublished positions with non-clickable Coming Soon proofs from app/projects/data.ts. Publishing replaces them in display order. Only published projects enter the directory.

### Stage 6.7 — Credentials and search appearance

Keep education and certificates in the About disclosure. The owner can reorder each group, attach approved PDFs and preview the disclosure open. Settings separates private account actions from the public search and sharing preview. Keep the full name in the heading, title and Person structured data. Vercel testing precedes the custom-domain launch. Follow the indexing checklist in CMS.md.

### Backstage portrait refinement

The public pass and editor proof share one front layout. Use a 4:5 portrait beside the DK monogram, access label, location and availability stamp. Show the whole photo within the frame even for other aspect ratios. Keep the full-width name, role, perforated stub and existing hanging geometry.

### Stage 6.8 — Reverse of the backstage pass

The back uses the same ticket stock, slot and perforations as the portrait side. Pair the DK monogram and issue year with an engraved Himalayan skyline and rising sun, condensed BACKSTAGE masthead, editable focus and slash-separated tools. Keep a large Copy Email action or LinkedIn if email is absent. Keep a barcode, serial and flip cue on the tear-off stub. Only the strap paths move with the suspension. For the front, prefer a 4:5 head-and-shoulders portrait with a quiet background and enough space above the hair.

### Contact and workspace refinements

Keep Hire Me in the same chapter. Pair the existing invitation and direct links with a perforated contact sheet on the right. Stack the sheet after the links on narrow screens. Project, Hiring and Hello share contact details and preserve the message during a switch. Keep scope, role details and icebreakers specific to the active mode. Count their plain-text summary toward the message limit. Stamp the receipt only after storage. The form stays inactive in draft previews.

Use the approved Buy Me a Momo link above the footer and in Connect. Keep its visibility and content together in Homepage. Close with the owner’s name, local time and copyright. Use masked type and reversible scroll motion with reduced-motion support.

The dashboard surfaces unread inquiries. Messages keeps the sender, local time, email status and reply action together. Admin workspaces use native scrolling and lightweight cover changes. Public pages and full-page previews retain smooth motion.

### Contact motion

Tune `hire`, `momo` and `curtain` in `app/contact-motion.ts`. The ticket swings into place from top 90% to center 42% with a barcode scan and a separate perforated stub. On stacked layouts, measure the ticket independently of the invitation. Keep the ticket flat for navigation and typing. Form mode changes remain independent in `modeMotion`. The address copies directly and the footer keeps the mail link.

Group the editable Momo copy and illustrated action in a single voucher. The opaque page and its contours end after Momo. Measure the moving page edge to reveal the matte footer, which sticks only when it fits below the desktop navbar. When the sticky navigation would cover the Momo voucher, let it scroll off above the voucher and return on reverse scroll or keyboard focus. Reduced motion keeps the whole layout in normal flow. Shared hover and press timings live in `app/tokens.css`.

Return scrolling as soon as the intro cover clears. Fade the navbar in at its final position while supporting elements finish arriving.

Behind the Screen shares the optional Profile portrait with the pass, at its natural aspect ratio. Certificates with PDFs show a first-page proof and open in a paged viewer. Keep verification and download independent of rendering. Education and file-free entries remain text. Selected Work follows the full published order, keeping only nearby bend meshes mounted. Keep the pass location code and the footer’s 12-hour local clock as the two visible location references.
