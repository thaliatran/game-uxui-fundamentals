# Instructor Page Design

## Goal
Add a standalone "About the Instructor" page (`/instructor.html` vi, `/en/instructor.html` en) cloned from Figma frame `639:1340` ("Gamegabyte Masterclass Landing page" instructor variant, file `oNykLSc9akTMvQ59pa6Tf7`). The page is a full, self-contained funnel — bio/experience content followed by the same enrollment CTA, contact form, and footer used on the main landing page — so a visitor never has to leave it to convert.

## Routing & build

- New template `templates/instructor.html`, structurally mirroring `templates/index.html` (navbar → `<main>` → footer → `/src/main.js`), using the same `<head>` (fonts, tokens.css, style.css, locale redirect script) with page-specific `seo.title`/`seo.description` for the instructor page.
- `compile.js`: extend `compileTemplate` (or add a second call) to also render `templates/instructor.html` → `instructor.html` (vi, root) and `en/instructor.html`, passing the same `t`/`seo`/`currentLocale` shape, sourced from `locales/vi.json` / `locales/en.json`'s existing `t.instructor` + a new `seo` key (e.g. `seoInstructor`) or a nested `instructor.seo` — decided at implementation time to match `compile.js`'s existing per-locale-file shape.
- `build.js`: add two more `build()` calls (vi + en) with `rollupOptions.input` pointing at `instructor.html` / `en/instructor.html`, `emptyOutDir: false` for all but the first, matching the existing pattern for the two `index.html` builds.
- `vite.config.js` dev server: no change needed — Vite serves any `.html` file in the root during `npm run dev`.

## Navbar change (shared, affects both pages)

`templates/sections/navbar.html` gets one new link, inserted after "Nghiên Cứu Tình Huống" and before "Liên Hệ":
```html
<a href="/instructor.html" class="navbar__link"><%= t.nav.instructor %></a>
```
- New locale key `t.nav.instructor`: "Về Giảng Viên" (vi) / "About the Instructor" (en).
- On the `/en/` build the link must resolve to `/en/instructor.html`. Existing nav links are anchors (`#hero` etc.) with no locale-prefixing logic today, so this is the first cross-page link — resolve the href in the template via `currentLocale === 'en' ? '/en/instructor.html' : '/instructor.html'`, computed once and interpolated.
- On the instructor page itself, this link gets `navbar__link--active` instead of "Trang Chủ"; on the landing page, "Trang Chủ" keeps `--active`. Simplest approach: pass a `currentPage` variable into the navbar include (`'home'` or `'instructor'`) and switch the active class accordingly.
- Everything else in the navbar (Khóa Học, Liên Hệ, CTA "ĐĂNG KÝ HỌC", lang switcher) is unchanged. The Figma frame shows a different nav set ("Bảng vàng", "Tài liệu học Game UXUI", "Nhận tư vấn" CTA) — those point to pages that don't exist in this project and are out of scope; only "Về giảng viên" is added.

## New sections (`templates/sections/`)

All new, each included from `templates/instructor.html` in order. Content/copy below is the rendered text pulled from Figma via `get_design_context` (not layer names, which are unreliable per prior project notes).

### 1. `instructor-hero.html` — `id="instructor-hero"`
Dark hero (reuses `.hero`'s dark background treatment, not the same background image). Content:
- Kicker: "Online course khóa #03" (reuse `t.hero.kicker`, already identical).
- Title: "GIẢNG VIÊN KHÓA HỌC" (vi) / "COURSE INSTRUCTOR" (en), serif, uppercase, centered — same treatment as `.hero__title` but centered, no `<br>` split.
- Circular avatar (164px photo in a decorative rotating-ring frame — 2 ellipse rings + 4 corner tick-mark ornaments, all decorative SVG/PNG assets from Figma).
- Name caption below avatar: "THALIA THAO TRAN", serif, uppercase, muted white.
- No CTA button in this hero (unlike main hero) — confirmed from Figma, section ends after the name.

### 2. `instructor-experience.html` — `id="instructor-experience"`
**Light** section (`#f5f3ee` bg — same as `.syllabus`), reusing the `.syllabus` grid pattern:
- Kicker: "#Work experience" (both locales, matches Figma literal — confirm casing against other kickers, which are uppercase via CSS `text-transform`, so source string can stay mixed-case like existing kicker strings).
- Heading: "Experience & Expertise" (vi copy is already in English per Figma — keep as-is for vi, same or lightly localized for en).
- 2-column grid, 7 numbered entries (`01`–`07`), each: role title (serif), `company • period • location` line in accent purple (`#601feb`, not lime — new tag/link color for this page), 2–3 bullet points, purple pill tags (reuse `.syllabus__tag` visual but purple bg instead of lime).
- 7th grid cell's sibling (8th cell) is a dark video-showcase card instead of a text entry: black background, centered square thumbnail image, caption "THINH SUY - 50M views" / "Video Animation: Thalia Tran". Static image, not an embedded video player.
- Below the grid: centered lime CTA button "VIEW MY WORKS ON BEHANCE" (vi: "Xem portfolio trên Behance"), `href="#"` placeholder (no real Behance URL yet).
- Full entry data (all 7, en text as shown, vi mirrors where Figma gave Vietnamese labels only for kicker/heading):
  1. **Sr. Game UI/UX Designer** — Eighth Era Studios • 1/2025 - Now • The United States. Bullets: wireframes/prototypes/high-fidelity mockups iterating on feedback; design systems for consistency across game interfaces; collaborate with multidisciplinary teams. Tags: Figma, UI Design, Game UI/UX, Prototyping.
  2. **Founder, Creative Director** — Gamegabyte Studio • July 2025 - Now • Vietnam. Bullets: building Gamegabyte from the ground up; direct creative vision/brand identity/production pipeline; oversee end-to-end production. Tags: Creative Direction, Game Design, Branding, Studio Management.
  3. **Sr. Game UI/UX Designer** — Seedworld Studio • April 2024 - Now • Singapore. Bullets: game interface/interactive experience design for an AAA Web2/Web3 title; scalable in-game UI design system; collaborate with Art Director/Game Designers/Engineers. Tags: AAA, Web2/3, Figma, Unreal Engine, Miro, Slack, Confluence, Jira.
  4. **Lead UI/UX Creative Design** — Gameloft • March 2024 - July 2024 • Vietnam. Bullets: UI/UX for game-supporting platforms/internal tools; communicate with clients/stakeholders; cross-functional collaboration. Tags: Figma, Adobe, Jira, Confluence, Miro.
  5. **Sr. UI/UX Creative Designer** — Gameloft • November 2021 - March 2024 • Vietnam. Bullets: interfaces for Gameloft's gaming website/branding/internal tools; full UX flow wireframing to hi-fi; cross-functional collaboration. Tags: Figma, Adobe, Jira, Confluence, Miro.
  6. **Product Manager** — Tungtung JSC • January 2021 - December 2021 • Vietnam. Bullets: Agile delivery; Scrum Master duties; client meetings/project pitches. Tags: Agile, Scrum, Stakeholder, Jira, Confluence.
  7. **Product Designer** — Simplamo • January 2018 - November 2021 • Vietnam. Bullets: mobile/web UI/UX for SaaS products; company branding/mascot/illustrations; mentored team members. Tags: SaaS, Branding, Illustration, Mentorship.

### 3. `instructor-photo-banner.html` — `id="instructor-photo-banner"`
Full-bleed dark section, single large photo (MC event) with bottom gradient overlay and italic caption bottom-left: "Being an MC at Gameloft Christmas event 2022: SOUNDS OF JOY" (vi translation: "Làm MC tại sự kiện Giáng Sinh Gameloft 2022: SOUNDS OF JOY").

### 4. `instructor-achievement.html` — `id="instructor-achievement"`
Dark section, 2-column: certificate/award photo (Hall of Fame plaque) on the right, text block on the left:
- Kicker pill: "#CHỨNG CHỈ" (lime-tinted pill, reuse existing kicker-pill visual).
- Heading: "Thành tích nổi bật" (vi) / "Notable Achievements" (en).
- 4-item checklist (lime check icon in circle, matches `.enrollment__check-icon` visual but circular bg):
  1. Top 5 featured UI Artists by UIPEEPS COMMUNITY (2025)
  2. Nhận giải thưởng MVP tại Gameloft Hall of Fame (2023) / MVP Award at Gameloft Hall of Fame (2023)
  3. Top 10 featured animators of the week by Lottieflies (2020)
  4. Hit Video animation maker: MỘT ĐÊM SAY (X) - THỊNH SUY đạt ~50 triệu views (2018) / ~50M views (2018)
- Photo caption (small italic, bottom-right of image): "Reward Gameloft Hall of Fame 2023".

### 5. `instructor-teaching-cert.html` — `id="instructor-teaching-cert"`
Dark section, mirrored layout (certificate photo on the **left** this time — UTM Certificate of Appreciation), text block on the right:
- Kicker pill: "#CHỨNG CHỈ" (same style).
- Heading: "Nghiệp vụ Sư phạm" (vi) / "Teaching Qualification" (en).
- 3-item checklist:
  1. Tốt nghiệp Cử nhân Sư phạm (Bachelor of Arts in TESOL, verified by AUN-QA) - Đại học Sư Phạm Kỹ Thuật TP.HCM.
  2. Thực tập giảng dạy tại Malaysia - Universiti Teknologi Malaysia.
  3. IELTS 7.0

### 6. `instructor-talks.html` — `id="instructor-talks"`
**Light** section (same `#f5f3ee` bg as experience), reuses the same numbered/card visual language as experience but as a list, not a 2-col grid:
- Kicker: "#Work experience", Heading: "Diễn giả" (vi) / "Speaker" (en).
- 1 large talk card (4-image collage banner) + 2 side-by-side talk cards below (single image each), separated by a vertical hairline between the two.
- Each card: image, serif title, `venue/host • date` line in accent purple, 1-sentence description, purple pill tags.
- Content:
  1. **Howard Le Talkshow: From Product Designer to game UI Design** — Online Event hosted by Howard Le • 28/2/2026. "A deep-dive talkshow on the real journey of becoming a Game UI Designer, from personal experiences and industry insights to collaboration mindset, Game UI thinking, and the truth about salary & hiring expectations." Tags: Online Event, Talkshow, Game UI/UX, Career.
  2. **Real to Realm Workshop** — University of Science, Vietnam National University Ho Chi Minh City • 28/12/2025. "A hands-on workshop introducing game UI/UX fundamentals and guiding students from traditional design thinking to immersive, interactive game experiences." Tags: Workshop, Game UI/UX, Education, Hands-on.
  3. **Creativity with Figma Slides, Draw, Site & Buzz** — Friend of Figma HCM • 28/6/2025. "A practical talk on applying Figma Draw to Game UI design, showcasing real-world workflows for building immersive player interfaces." Tags: Virtual Event, Figma, Game UI/UX, Workflow.

### 7. `instructor-community.html` — `id="instructor-community"`
Dark section, 2-column split: text on the left, community banner graphic on the right.
- Kicker pill: "#CỘNG ĐỒNG GAME UIUX VIỆT NAM".
- Heading: "Xây Dựng Cộng đồng Game UIUX Vietnam" (vi) / "Building Vietnam's Game UI/UX Community" (en).
- Body: "A non-profit organization dedicated to empowering the next generation of game designers through resource sharing and mentorship." (vi translation needed).
- 3-item checklist: Established Oct 2, 2025 / Founder & Admin: Thalia Tran / 500+ active members in 2 months (vi equivalents).
- Lime CTA button: "THAM GIA CỘNG ĐỒNG GAME UIUX VIỆT NAM →" (vi) / "JOIN THE VIETNAM GAME UI/UX COMMUNITY →" (en), `href="#"` placeholder (no real group URL yet).
- Right-side graphic: static banner image ("WE ARE VIETNAM GAME UI/UX COMMUNITY" pixel-art illustration) — this is a single flattened design asset, pulled as one image.

### Reused unchanged: `enrollment.html`, `contact.html`, `footer.html`
Included verbatim, same `id`s (`enrollment`, `contact`, `site-footer`) and same locale keys (`t.enrollment`, `t.contact`, `t.footer`) as the main page — no new content. This keeps `#enrollment` / `#contact` anchors (including the ones inside `enrollment.html`'s own CTA) working identically on both pages.

## Assets
Pulled from Figma via `download_assets` into `src/assets/instructor/`:
- `avatar.jpg` (+ ring/ornament decorative graphics, or recreate the rings/ticks as CSS if simple enough — decide at implementation time by inspecting the SVG shapes)
- `mc-event.jpg` (photo banner)
- `achievement-certificate.jpg` (Hall of Fame plaque)
- `teaching-certificate.jpg` (UTM certificate)
- `talk-01.jpg` (4-image collage banner, or 4 separate images if the collage is composed in code rather than pre-flattened in Figma — check `get_design_context` output before deciding)
- `talk-02.jpg`, `talk-03.jpg`
- `community-banner.jpg` (or `.png`, whichever the Figma source is)
- Video-showcase thumbnail image (reuse or new asset)

## Locales
New `t.instructor` namespace added to both `locales/vi.json` and `locales/en.json` with matching key shapes (enforced by the existing `vi and en locales have identical key shapes` test), covering: `hero`, `experience` (kicker/heading/entries array/behanceCta), `photoBanner` (caption), `achievement` (kicker/heading/checklist/photoCaption), `teachingCert` (kicker/heading/checklist), `talks` (kicker/heading/entries array), `community` (kicker/heading/body/checklist/cta). Also add `nav.instructor` and a `seo` block for the instructor page (title/description/keywords), following whatever shape `compile.js` ends up using.

## Styling
New CSS in `src/style.css` (or a new `src/instructor.css` imported alongside, matching whatever pattern the project prefers — check for precedent before deciding) for: `.instructor-hero`, avatar ring ornament, `.instructor-experience` (purple tag variant + video card), `.instructor-photo-banner`, `.instructor-achievement` / `.instructor-teaching-cert` (shared checklist-with-photo layout, mirrorable via a modifier class), `.instructor-talks` (card list + divider), `.instructor-community` (split layout). Reuse existing design tokens (`--color-accent-purple: #601feb`, `--color-accent-lime: #b6e802`, `--color-surface-dark: #0d0d0d`, fonts) from `src/tokens.css` — confirm exact token names before use.

## Out of scope
- "Bảng vàng" and "Tài liệu học Game UXUI" nav destinations (not requested, no design/content available).
- Real URLs for the Behance CTA and community-join CTA — both ship as `href="#"` until the user provides real links.
- Video embed/playback for the "MỘT ĐÊM SAY (X)" showcase — static image only.
- Any change to the main landing page's existing sections beyond the one new navbar link.

## Testing
Extend `test/build.test.mjs`:
- `/instructor.html` and `/en/instructor.html` compile without errors, contain `<!DOCTYPE html>`, no literal `"undefined"` leaks.
- All 7 new section ids present in both locale outputs.
- Reused `enrollment`/`contact`/`site-footer` ids present on the instructor page too.
- New `nav.instructor` link text renders in both locales.
- `vi`/`en` locale key-shape parity test (already generic — will automatically cover the new `t.instructor` namespace once both files are updated).
- Manual verification in the browser (dev server): visually compare each section against the Figma screenshots captured during design, check responsive breakpoints, check nav link active-state switches correctly between the two pages.
