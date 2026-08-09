# Clone Figma Landing Page (Gamegabyte Master Class) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Faithfully clone the Figma design `601:259` ("Gamegabyte Masterclass Landing page") into the existing static, framework-free landing-page project — desktop + mobile, VI + EN.

**Architecture:** EJS section partials in `templates/sections/` are compiled by `compile.js` into `index.html` (VI) and `en/index.html` (EN) using text from `locales/vi.json` + `locales/en.json`. Styling is Vanilla CSS in `src/style.css` driven by design tokens in `src/tokens.css`. Interactivity is Vanilla JS in `src/main.js`. `build.js` + `vite-plugin-singlefile` inline everything into two offline-capable HTML files.

**Tech Stack:** EJS, Vanilla CSS, Vanilla JS (ES modules), Vite 5, vite-plugin-singlefile, Node `node:test` for build assertions.

## Global Constraints

- **No client-side framework.** No React/Vue/Tailwind. Vanilla CSS + Vanilla JS only. (AGENTS.md)
- **Output = exactly two files:** `dist/index.html` (VI) and `dist/en/index.html` (EN). Must run under `file://`. (AGENTS.md Phase 5)
- **All user-facing text comes from `locales/*.json`** via `t.*` — never hardcode copy in templates. Both `vi.json` and `en.json` must define every key (a missing key renders `undefined` and fails the build test).
- **Design source of truth:** Figma file `fileKey = oNykLSc9akTMvQ59pa6Tf7`, page node `601:259`. Section node IDs are listed per task.
- **Design tokens, colors, fonts, and spacing are read from Figma at execution time** via `get_design_context` on the relevant node — transcribe exact hex/px values returned; do not invent them.
- **CSS uses tokens from `src/tokens.css`** (CSS custom properties). No raw hex literals inside section rules once tokens exist.
- **Every section `<section>` has a stable `id`** (used by nav anchors and by the build test): `hero`, `who-is-this-for`, `syllabus`, `feedback`, `certificate`, `student-work`, `enrollment`, `faq`, `contact`. Footer uses `<footer id="site-footer">`.
- **Assets** are downloaded to `src/assets/` and referenced with root-relative paths (`/src/assets/...`) so `vite-plugin-singlefile` inlines them.
- **Commit after every task** with a `feat:`/`chore:`/`test:` prefixed message.

---

## Design-to-Code Workflow (applies to every section task)

Each section task follows the same loop. This is NOT a placeholder — it is the required procedure; the exact markup/CSS values are produced by step A:

- **A. Extract:** Call `get_design_context` with `fileKey=oNykLSc9akTMvQ59pa6Tf7` and the section `nodeId`. Read the returned reference code + screenshot for exact colors, font sizes, weights, spacing, and layout. Call `download_assets` for the same node to pull images/SVGs into `src/assets/`.
- **B. Test-first:** Add the section's assertion to `test/build.test.mjs` (its `id` must appear in both compiled files, and compiled output must contain none of the literal string `undefined`). Run the test; watch it FAIL.
- **C. Content:** Add the section's copy to `locales/vi.json` (Vietnamese text is given verbatim per task) and `locales/en.json` (English — translate).
- **D. Markup:** Write `templates/sections/<name>.html` as an EJS partial reading `t.*`. Include it in `templates/index.html`.
- **E. Style:** Add section CSS to `src/style.css` using tokens from `src/tokens.css`. Match the Figma layout (desktop first).
- **F. Verify:** `npm run compile` then re-run the build test; watch it PASS. Take a screenshot of the rendered section (open compiled HTML) and visually compare against the Figma node screenshot from step A. Adjust until it matches.
- **G. Commit.**

---

## File Structure

**Create:**

- `src/tokens.css` — design tokens (colors, typography scale, spacing, radius) as CSS custom properties.
- `src/assets/` — images, logos, SVG icons downloaded from Figma.
- `test/build.test.mjs` — `node:test` assertions that both locales compile and contain every section id with no `undefined` leaks.
- `templates/sections/navbar.html`, `hero.html` (rewrite), `who-is-this-for.html`, `syllabus.html`, `feedback.html`, `certificate.html`, `student-work.html`, `enrollment.html`, `faq.html`, `contact.html` (rewrite), `footer.html` (rewrite).

**Modify:**

- `templates/index.html` — replace the section include list with the new sections; update Google Fonts link to the real font(s); import `src/tokens.css` before `src/style.css`.
- `src/style.css` — replace placeholder styles with the cloned design system + section styles.
- `src/main.js` — mobile menu, FAQ accordion, smooth scroll, language switch, mock form submit.
- `locales/vi.json`, `locales/en.json` — replace placeholder content with the real course copy.
- `package.json` — add `"test": "node --test"` script.

**Delete:**

- `templates/sections/features.html`, `about.html` — replaced by the new section set (their content does not exist in the Figma design).

**Section → node map (base = `601:259`):**

| Section id      | Partial                | Figma node | Notes                                                      |
| --------------- | ---------------------- | ---------- | ---------------------------------------------------------- |
| navbar          | `navbar.html`          | `601:350`  | logo + 4 links + "ĐĂNG KÝ HỌC" button                      |
| hero            | `hero.html`            | `601:262`  | full-bleed 1920×1080 hero image + title                    |
| who-is-this-for | `who-is-this-for.html` | `601:376`  | left intro + 4 audience cards                              |
| syllabus        | `syllabus.html`        | `601:407`  | 13 module cards in a 3-col grid                            |
| feedback        | `feedback.html`        | `601:584`  | "Feedback 1:1 / 100%" purple block                         |
| certificate     | `certificate.html`     | `601:627`  | certificate mockup                                         |
| student-work    | `student-work.html`    | `601:665`  | student wireframe gallery (2 rows)                         |
| enrollment      | `enrollment.html`      | `611:966`  | "Đăng Ký Khóa Học Hôm Nay" CTA (node named "testimonials") |
| faq             | `faq.html`             | `601:698`  | accordion Q&A                                              |
| contact         | `contact.html`         | `601:758`  | contact info + message form                                |
| site-footer     | `footer.html`          | `601:781`  | 4 nav columns + big GAMEGABYTE wordmark + legal row        |

---

### Task 1: Foundation — restructure includes, section skeletons, build test harness

**Files:**

- Modify: `templates/index.html`
- Create: `templates/sections/navbar.html`, `who-is-this-for.html`, `syllabus.html`, `feedback.html`, `certificate.html`, `student-work.html`, `enrollment.html`, `faq.html` (empty skeletons)
- Modify: `templates/sections/hero.html`, `contact.html`, `footer.html`, `header.html`
- Delete: `templates/sections/features.html`, `templates/sections/about.html`
- Create: `test/build.test.mjs`
- Modify: `package.json` (add `test` script)

**Interfaces:**

- Produces: `templates/index.html` includes, in order: `navbar`, then inside `<main>`: `hero`, `who-is-this-for`, `syllabus`, `feedback`, `certificate`, `student-work`, `enrollment`, `faq`, `contact`; then `footer`.
- Produces: `test/build.test.mjs` exporting no API — it shells `node compile.js` and asserts on the generated `index.html` + `en/index.html`.

- [ ] **Step 1: Write the failing test**

Create `test/build.test.mjs`:

```javascript
import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Section ids that must appear in BOTH compiled locale files.
const SECTION_IDS = [
  "hero",
  "who-is-this-for",
  "syllabus",
  "feedback",
  "certificate",
  "student-work",
  "enrollment",
  "faq",
  "contact",
  "site-footer",
];

function compileAndRead() {
  execSync("node compile.js", { cwd: root, stdio: "pipe" });
  return {
    vi: readFileSync(join(root, "index.html"), "utf-8"),
    en: readFileSync(join(root, "en/index.html"), "utf-8"),
  };
}

test("both locales compile to HTML files", () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes("<!DOCTYPE html>"), "vi index missing doctype");
  assert.ok(en.includes("<!DOCTYPE html>"), "en index missing doctype");
});

test('no locale key leaks as literal "undefined"', () => {
  const { vi, en } = compileAndRead();
  assert.ok(
    !vi.includes(">undefined<") && !vi.includes('"undefined"'),
    "vi has undefined leak",
  );
  assert.ok(
    !en.includes(">undefined<") && !en.includes('"undefined"'),
    "en has undefined leak",
  );
});

for (const id of SECTION_IDS) {
  test(`section id "${id}" present in both locales`, () => {
    const { vi, en } = compileAndRead();
    assert.ok(vi.includes(`id="${id}"`), `vi missing #${id}`);
    assert.ok(en.includes(`id="${id}"`), `en missing #${id}`);
  });
}

test("hreflang alternates present in both locales", () => {
  const { vi, en } = compileAndRead();
  for (const html of [vi, en]) {
    assert.ok(html.includes('hreflang="vi"'), "missing hreflang vi");
    assert.ok(html.includes('hreflang="en"'), "missing hreflang en");
  }
});
```

- [ ] **Step 2: Add the test script and run the test to verify it fails**

Edit `package.json` `scripts`, add:

```json
    "test": "node --test"
```

Run: `npm test`
Expected: FAIL — sections like `#who-is-this-for`, `#enrollment` are not in the current templates.

- [ ] **Step 3: Create empty section skeletons**

For each of `navbar.html`, `who-is-this-for.html`, `syllabus.html`, `feedback.html`, `certificate.html`, `student-work.html`, `enrollment.html`, `faq.html`, create `templates/sections/<name>.html` with just the shell (content filled in later tasks). Example `who-is-this-for.html`:

```html
<section class="who-is-this-for" id="who-is-this-for">
  <!-- filled in Task 5 -->
</section>
```

Give each the matching `id` from the SECTION_IDS list (`navbar` has no id requirement; use `<header class="navbar" id="navbar">`). Rewrite `hero.html`, `contact.html`, `footer.html` shells to use ids `hero`, `contact`, and `<footer id="site-footer">` respectively (full content in their own tasks).

- [ ] **Step 4: Rewrite the include list in `templates/index.html`**

Replace the `<%- include('sections/header.html') %>` + `<main>` block with:

```html
<%- include('sections/navbar.html') %>

<main>
  <%- include('sections/hero.html') %> <%-
  include('sections/who-is-this-for.html') %> <%-
  include('sections/syllabus.html') %> <%- include('sections/feedback.html') %>
  <%- include('sections/certificate.html') %> <%-
  include('sections/student-work.html') %> <%-
  include('sections/enrollment.html') %> <%- include('sections/faq.html') %> <%-
  include('sections/contact.html') %>
</main>

<%- include('sections/footer.html') %>
```

- [ ] **Step 5: Delete obsolete partials and stale includes**

```bash
rm templates/sections/features.html templates/sections/about.html templates/sections/header.html
```

(`header.html` is superseded by `navbar.html`.) Ensure no `include` references them.

- [ ] **Step 6: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — all section ids present, no `undefined` leaks (skeletons have no `t.*` yet), hreflang present.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: restructure sections and add build test harness"
```

---

### Task 2: Design system — tokens, fonts, base styles

**Files:**

- Create: `src/tokens.css`
- Modify: `templates/index.html` (import tokens, fix Google Fonts link)
- Modify: `src/style.css` (reset + base typography using tokens)
- Create: `src/assets/` (logo + any global bg from Figma)

**Interfaces:**

- Produces: CSS custom properties consumed by all later tasks. Required token names (fill values from Figma):
  `--color-bg`, `--color-bg-alt`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-accent` (the lime/green), `--color-accent-2` (the purple), `--color-border`;
  `--font-display`, `--font-body`;
  `--fs-hero`, `--fs-h2`, `--fs-h3`, `--fs-body`, `--fs-small`;
  `--space-section` (vertical section padding), `--container` (max content width = 1440px inside 1920 → use `1440px` with `240px` gutters), `--radius`.

- [ ] **Step 1: Extract the design system from Figma**

Call `get_design_context` on the hero (`nodeId=601:262`) and one syllabus card (`nodeId=601:418`) and the feedback block (`nodeId=601:584`). From the responses record: the two brand accent colors (lime-green + purple), background near-black, off-white section background, text colors, border color, the display font (headings — appears serif), the body font (grotesque/sans), and the base font sizes. Call `download_assets` on `601:351` (logo group) and save the logo to `src/assets/logo.svg` (or `.png` per returned `format`).

- [ ] **Step 2: Write the failing test**

Add to `test/build.test.mjs`:

```javascript
test("tokens.css is imported before style.css", () => {
  const { vi } = compileAndRead();
  const tokenIdx = vi.indexOf("tokens.css");
  const styleIdx = vi.indexOf("style.css");
  assert.ok(tokenIdx !== -1, "tokens.css not linked");
  assert.ok(tokenIdx < styleIdx, "tokens.css must be linked before style.css");
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `tokens.css` is not linked yet.

- [ ] **Step 4: Create `src/tokens.css`**

Write `:root { ... }` with the token names from Interfaces, values transcribed from Step 1. Structure (fill real values):

```css
:root {
  /* colors — from get_design_context on 601:262 / 601:584 */
  --color-bg: #0a0a0a; /* replace with exact hex from Figma */
  --color-bg-alt: #f4f1ea; /* off-white section bg */
  --color-surface: #ffffff;
  --color-text: #111111;
  --color-text-muted: #6b6b6b;
  --color-accent: #c8ff00; /* lime */
  --color-accent-2: #6d28d9; /* purple */
  --color-border: #e2e0d8;

  /* typography */
  --font-display: "Instrument Serif", Georgia, serif; /* confirm from Figma */
  --font-body: "Inter", system-ui, sans-serif; /* confirm from Figma */
  --fs-hero: clamp(2.5rem, 6vw, 5rem);
  --fs-h2: clamp(2rem, 4vw, 3.5rem);
  --fs-h3: 1.5rem;
  --fs-body: 1rem;
  --fs-small: 0.875rem;

  /* layout */
  --container: 1440px;
  --gutter: clamp(1.25rem, 12.5vw, 240px);
  --space-section: clamp(4rem, 10vw, 10rem);
  --radius: 8px;
}
```

> Replace every hex/font above with the exact values returned by `get_design_context`. Do not ship the sample values.

- [ ] **Step 5: Wire tokens + fonts into `templates/index.html`**

Add before the `style.css` link:

```html
<link rel="stylesheet" href="/src/tokens.css" />
```

Replace the Google Fonts `<link href="...Inter...Outfit...">` with the real fonts identified in Step 1 (e.g. the serif display + the body sans). Keep `preconnect` lines.

- [ ] **Step 6: Base reset + typography in `src/style.css`**

Replace the file's top with a reset and base rules that use tokens:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
html {
  scroll-behavior: smooth;
}
body {
  font-family: var(--font-body);
  font-size: var(--fs-body);
  color: var(--color-text);
  background: var(--color-bg-alt);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
h1,
h2,
h3 {
  font-family: var(--font-display);
  font-weight: 400;
  line-height: 1.05;
}
a {
  color: inherit;
  text-decoration: none;
}
img {
  max-width: 100%;
  display: block;
}
.container {
  max-width: var(--container);
  margin-inline: auto;
  padding-inline: var(--gutter);
}
.section {
  padding-block: var(--space-section);
}
```

- [ ] **Step 7: Run the test to verify it passes**

Run: `npm test`
Expected: PASS (tokens linked before style, ordering assertion satisfied).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add design tokens, fonts, and base styles from Figma"
```

---

### Task 3: Navbar (`601:350`)

**Files:** Modify `templates/sections/navbar.html`, `src/style.css`, `locales/vi.json`, `locales/en.json`.

**Content (VI, verbatim from Figma):** links = `Trang Chủ`, `Khóa Học`, `Nghiên Cứu Tình Huống`, `Liên Hệ`; CTA = `ĐĂNG KÝ HỌC`. Plus a language-switch control (VI ⇄ EN).

- [ ] **Step 1: Extract** — follow Workflow step A on `nodeId=601:350` (+ `download_assets` for the logo if not already saved in Task 2).
- [ ] **Step 2: Add locale keys** — in both `vi.json`/`en.json` under `t.nav`: `home`, `courses`, `caseStudies`, `contact`, `cta`, plus keep existing `langSwitchText`/`langSwitchCode`. VI values as above; EN = `Home`, `Courses`, `Case Studies`, `Contact`, `ENROLL NOW`.
- [ ] **Step 3: Run test to verify no regression** — Run `npm test`; expected PASS (navbar has no required id, but ensure no `undefined`).
- [ ] **Step 4: Markup** — write `navbar.html`: fixed/sticky header, logo (`/src/assets/logo.svg`), centered nav `<ul>` of the 4 links (anchors to `#hero`, `#syllabus`, `#student-work`, `#contact`), the CTA button (anchor to `#enrollment`), the `#lang-switcher` control (reuse existing data attributes), and a `#mobile-toggle` hamburger. All labels via `t.nav.*`.
- [ ] **Step 5: Style** — `.navbar` styles per Figma (height ~76px, gutter 240px→`--gutter`, transparent-over-hero then solid on scroll — the scroll behavior is added in Task 14; here style the resting state). Use tokens.
- [ ] **Step 6: Verify** — `npm run compile`, open `index.html`, compare navbar to Figma screenshot of `601:350`. Run `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: navbar section"`.

---

### Task 4: Hero (`601:262`)

**Files:** Modify `templates/sections/hero.html`, `src/style.css`, `locales/*.json`; add hero image to `src/assets/`.

**Content:** Full-bleed hero (1920×1080) with a game character background image, big display title (e.g. `GAME UXUI FUNDAMENTALS` / `THÁNG 9/2026`), a short supporting line, feature bullets, and a primary CTA. Confirm exact copy from `get_design_context`.

- [ ] **Step 1: Extract** — Workflow A on `601:262`. `download_assets` on `601:262` → save background image(s) to `src/assets/hero-*.{png,jpg}` (use returned `format`).
- [ ] **Step 2: Test-first** — the `#hero` id already asserted; add an assertion that `t.hero.title` renders (append: `assert.ok(vi.includes(<the VI title text>))`). Run `npm test` → FAIL until content added.
- [ ] **Step 3: Content** — replace `t.hero` in both locales with the real fields: `badgeOrKicker`, `title`, `titleAccent`, `subtitle`, `bullets` (array), `cta`. VI verbatim from Figma; EN translated.
- [ ] **Step 4: Markup** — rewrite `hero.html`: `<section class="hero" id="hero">` with background image layer, overlay, centered content, title using `--font-display`, bullet list via `<% t.hero.bullets.forEach(... ) %>`, CTA button → `#enrollment`.
- [ ] **Step 5: Style** — full-viewport-ish hero, background-size cover, dark overlay for legibility, title scale `--fs-hero`. Match Figma spacing.
- [ ] **Step 6: Verify** — compile, compare to `601:262` screenshot; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: hero section"`.

---

### Task 5: Who-is-this-for (`601:376`)

**Files:** Modify `who-is-this-for.html`, `src/style.css`, `locales/*.json`.

**Content (VI, verbatim):**

- Kicker: `#AI PHÙ HỢP` · Heading: `Khoá Học Này Dành Cho Bạn.` · Sub: `Bạn không cần biết vẽ tay. Chỉ cần Figma và đam mê với game UI.` · Tool badge: `FIGMA`.
- Cards (number / title / body):
  - `01` — `Nhà Thiết Kế Đồ Họa` — `Bạn đang làm trong ngành sáng tạo và muốn mở rộng kỹ năng sang thiết kế giao diện game chuyên nghiệp.`
  - `02` — `Nhà Thiết Kế Sản Phẩm / UI·UX Designer` — `Bạn có nền tảng thiết kế sản phẩm và muốn chuyển sang mảng game UI — một thị trường đang bùng nổ.`
  - `03` — `Nghệ Sĩ Game` — `Bạn đến từ lĩnh vực khác nhưng có passion với game và muốn bắt đầu sự nghiệp trong game UI design.`
  - `04` — `Sinh Viên Thiết Kế Đồ Họa` — `Bạn đang học thiết kế và muốn đi sâu vào game UI để tạo lợi thế cạnh tranh trong portfolio tốt nghiệp.`
- Reassurance strip: `✦ Không yêu cầu kinh nghiệm vẽ tay · Chỉ cần Figma · Phù hợp cho người mới đến intermediate`

- [ ] **Step 1: Extract** — Workflow A on `601:376`.
- [ ] **Step 2: Content** — add `t.whoIsThisFor = { kicker, heading, subtitle, toolBadge, cards: [{n,title,body}×4], reassurance }` to both locales (VI above, EN translated).
- [ ] **Step 3: Test-first** — add assertion that `#who-is-this-for` and the heading text render; `npm test` → FAIL.
- [ ] **Step 4: Markup** — left intro column + right 2×2 card grid via `<% t.whoIsThisFor.cards.forEach(... ) %>`; reassurance strip with top border line.
- [ ] **Step 5: Style** — off-white bg (`--color-bg-alt`), card layout matching the 408px card widths / 24px padding from metadata, muted body text.
- [ ] **Step 6: Verify** — compile, compare to `601:376`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: who-is-this-for section"`.

---

### Task 6: Syllabus (`601:407`) — 13 module cards

**Files:** Modify `syllabus.html`, `src/style.css`, `locales/*.json`.

**Content (VI, verbatim):**

- Kicker `#CHƯƠNG TRÌNH` · Heading `Chương Trình học (Syllabus).`
- Sub line 1: `20% UX - 80% UI. Sau khóa học, học viên sẽ có một portfolio mạnh mẽ để ứng tuyển vào các công ty game`
- Sub line 2: `Từ cơ bản game UI đến hệ thống HUD nâng cao, 13 module trang bị toàn bộ kiến thức nền tảng thiết kế giao diện game.`
- 13 modules (`n` / `title` / `body` / `tags[]`):

```json
[
  {
    "n": "01",
    "title": "Introduction to Game UI/UX, Styles & Moodboard",
    "body": "Khám phá ngôn ngữ hình ảnh của giao diện game và xây dựng moodboard đầu tiên của bạn.",
    "tags": ["Nền Tảng", "Thiết Kế Hình Ảnh", "Moodboard"]
  },
  {
    "n": "02",
    "title": "Setup Frames, Wireframing a Game MVP (1)",
    "body": "Thiết lập môi trường Figma và wireframe màn hình game đầu tiên của bạn.",
    "tags": ["Figma", "Wireframe", "MVP"]
  },
  {
    "n": "03",
    "title": "Wireframing a Game MVP (2)",
    "body": "Tiếp tục xây dựng game MVP với kỹ thuật wireframe nâng cao và flow.",
    "tags": ["Bố Cục", "Luồng", "Di Động"]
  },
  {
    "n": "04",
    "title": "Hệ Thống Thiết Kế Game: Bố Cục PC & Typography",
    "body": "Xây dựng hệ thống chữ có thể mở rộng và lưới bố cục cho giao diện game PC.",
    "tags": ["Typography", "Lưới", "PC"]
  },
  {
    "n": "05",
    "title": "Hệ Thống Thiết Kế Game: Màu Sắc, Gradient & Background",
    "body": "Phát triển bảng màu nhất quán với gradient và nền không khí.",
    "tags": ["Màu Sắc", "Gradient", "Không Khí"]
  },
  {
    "n": "06",
    "title": "Hệ Thống Thiết Kế Game: Icons & Buttons",
    "body": "Thiết kế thư viện icon nhất quán và trạng thái nút tương tác cho game.",
    "tags": ["Biểu Tượng", "Thành Phần", "Nút Bấm"]
  },
  {
    "n": "07",
    "title": "Main Menu & Player HUD",
    "body": "Xây dựng thanh trạng thái, minimap, thanh kỹ năng và hệ thống crosshair dùng trong các game AAA.",
    "tags": ["HUD", "Điều Hướng", "Thanh Trạng Thái"]
  },
  {
    "n": "08",
    "title": "Overlay: Inventory, Pause & Loading Screens",
    "body": "Thiết kế bộ màn hình phủ hoàn chỉnh với hiệu ứng chuyển tiếp mượt mà.",
    "tags": ["Màn Hình Phủ", "UX", "Phản Hồi"]
  },
  {
    "n": "09",
    "title": "Modals & Popups",
    "body": "Tạo hộp xác nhận, tooltip và hệ thống popup cảm giác tự nhiên trong game.",
    "tags": ["Hộp Thoại", "Tương Tác", "Hoàn Thiện"]
  },
  {
    "n": "10",
    "title": "Trang Bị & Cài Đặt",
    "body": "Thiết kế giao diện chọn trang bị và bảng cài đặt dễ tiếp cận.",
    "tags": ["Cài Đặt", "UX", "Khả Năng Tiếp Cận"]
  },
  {
    "n": "11",
    "title": "Prototype & Trình Bày Portfolio",
    "body": "Đưa game UI vào cuộc sống với Figma prototyping và trình bày tác phẩm của bạn.",
    "tags": ["Prototype", "Portfolio", "Figma"]
  },
  {
    "n": "12",
    "title": "Trình Bày Portfolio (2)",
    "body": "Tinh chỉnh, lặp lại và trình bày một tác phẩm portfolio sẵn sàng sản xuất.",
    "tags": ["Portfolio", "Trình Bày", "Đánh Giá"]
  },
  {
    "n": "+13",
    "title": "Mẹo / Thủ Thuật / Chuẩn Bị Phỏng Vấn (Bonus)",
    "body": "Bí mật ngành, mẹo freelance và cách tìm được công việc game UI đầu tiên.",
    "tags": ["Bonus", "Sự Nghiệp", "Phỏng Vấn"]
  }
]
```

- [ ] **Step 1: Extract** — Workflow A on `601:407` (grid = 3 columns × 480px, rows separated by `<hr>`-style lines).
- [ ] **Step 2: Content** — add `t.syllabus = { kicker, heading, sub1, sub2, modules: [ ...13 above... ] }` to VI; translate for EN (keep English module titles that are already English).
- [ ] **Step 3: Test-first** — assert `#syllabus` present and that the compiled VI HTML contains `"+13"` (proves the loop ran to the bonus card). `npm test` → FAIL.
- [ ] **Step 4: Markup** — heading block + a CSS grid; loop `<% t.syllabus.modules.forEach(function(m){ %>` rendering number, title, body, and tag pills via a nested loop over `m.tags`.
- [ ] **Step 5: Style** — 3-col responsive grid, row divider lines, tag pill style, number in accent color.
- [ ] **Step 6: Verify** — compile, compare to `601:407`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: syllabus section with 13 modules"`.

---

### Task 7: 1-on-1 Feedback / 100% (`601:584`)

**Files:** Modify `feedback.html`, `src/style.css`, `locales/*.json`; add any video-call thumbnail image to `src/assets/`.

**Content:** Purple full-width block, heading around `Feedback 1:1 Cùng Giảng Viên. Bất Cứ Lúc Nào.`, a big `100%` figure with a caption, supporting paragraph, and a decorative video-call grid image. Confirm exact copy via `get_design_context`.

- [ ] **Step 1: Extract** — Workflow A on `601:584`; `download_assets` for the call-grid image.
- [ ] **Step 2: Content** — `t.feedback = { kicker, heading, body, statValue: "100%", statCaption }` (VI verbatim from extraction, EN translated).
- [ ] **Step 3: Test-first** — assert `#feedback` present + contains `100%`. `npm test` → FAIL.
- [ ] **Step 4: Markup** — `<section class="feedback" id="feedback">` with two columns (copy + image), big stat.
- [ ] **Step 5: Style** — purple background `--color-accent-2`, light text, large `100%` in `--font-display`.
- [ ] **Step 6: Verify** — compile, compare to `601:584`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: 1-on-1 feedback section"`.

---

### Task 8: Certificate (`601:627`)

**Files:** Modify `certificate.html`, `src/style.css`, `locales/*.json`; add certificate mockup image to `src/assets/`.

**Content:** Dark block, heading ~`Nhận Chứng Chỉ Hoàn Thành`, supporting copy, and a certificate mockup image. Confirm via extraction.

- [ ] **Step 1: Extract** — Workflow A on `601:627`; `download_assets` for the certificate image + badge (`601:820` "image 452" if part of it).
- [ ] **Step 2: Content** — `t.certificate = { kicker, heading, body }`.
- [ ] **Step 3: Test-first** — assert `#certificate` present. `npm test` → FAIL if skeleton lacked id (already present) — add a heading-text assertion instead; FAIL until content added.
- [ ] **Step 4: Markup** — two columns: copy left, certificate image right.
- [ ] **Step 5: Style** — dark bg (`--color-bg`), light text, image with subtle glow/border.
- [ ] **Step 6: Verify** — compile, compare to `601:627`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: certificate section"`.

---

### Task 9: Student work gallery (`601:665`)

**Files:** Modify `student-work.html`, `src/style.css`, `locales/*.json`; add wireframe thumbnails to `src/assets/`.

**Content (VI, verbatim):**

- Heading `Wireframe Do Học Viên Thực Hiện`
- Caption 1: `1// Wireframe thực hiện bởi Thu Hà từ lớp K01` (gallery row group `601:669`, 11 tiles)
- Caption 2: `2// Wireframe thực hiện bởi Ngọc Anh từ lớp K01` (gallery row group `601:683`, 12 tiles)
- Closing: `Và còn nhiều học viên xuất sắc khác!`

- [ ] **Step 1: Extract** — Workflow A on `601:665`; `download_assets` on `601:669` and `601:683` to pull all wireframe tile images into `src/assets/student/`. Tiles are 480×270 (16:9).
- [ ] **Step 2: Content** — `t.studentWork = { heading, group1Caption, group2Caption, closing, group1: [<image filenames>], group2: [<image filenames>] }`. Image lists are identical across locales; captions translated for EN.
- [ ] **Step 3: Test-first** — assert `#student-work` present + heading text. `npm test` → FAIL.
- [ ] **Step 4: Markup** — heading, then two galleries; each a 4-column grid looping over its image array with `loading="lazy"` and descriptive `alt`.
- [ ] **Step 5: Style** — 4-col grid on desktop (matches 480px tiles), 16:9 tiles, gap per Figma, captions in accent/mono style.
- [ ] **Step 6: Verify** — compile, compare to `601:665`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: student work gallery"`.

---

### Task 10: Enrollment CTA (`611:966`)

**Files:** Modify `enrollment.html`, `src/style.css`, `locales/*.json`.

**Content:** The "Đăng Ký Khóa Học Hôm Nay." block seen in the full-page screenshot (node is confusingly named `testimonials`). Confirm exact heading, benefit bullets, and CTA button via extraction.

- [ ] **Step 1: Extract** — Workflow A on `611:966`; `download_assets` for any background pattern.
- [ ] **Step 2: Content** — `t.enrollment = { heading, bullets: [...], cta }` (VI from extraction, EN translated).
- [ ] **Step 3: Test-first** — assert `#enrollment` present + heading text. `npm test` → FAIL.
- [ ] **Step 4: Markup** — `<section class="enrollment" id="enrollment">` with heading, bullet list, prominent CTA button (mock submit / link to contact).
- [ ] **Step 5: Style** — match the light/patterned background from Figma; accent CTA button.
- [ ] **Step 6: Verify** — compile, compare to the enrollment block in the `601:259` screenshot; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: enrollment CTA section"`.

---

### Task 11: FAQ (`601:698`)

**Files:** Modify `faq.html`, `src/style.css`, `locales/*.json`.

**Content:** `Câu Hỏi Thường Gặp` heading + a list of Q&A accordion items. Extract exact questions/answers from `get_design_context` on `601:698`.

- [ ] **Step 1: Extract** — Workflow A on `601:698`; transcribe every question + answer.
- [ ] **Step 2: Content** — `t.faq = { heading, items: [{q, a}, ...] }` (VI verbatim, EN translated).
- [ ] **Step 3: Test-first** — assert `#faq` present + first question text. `npm test` → FAIL.
- [ ] **Step 4: Markup** — use native `<details><summary>` per item (accordion works without JS; JS enhancement in Task 14 for single-open + animation). Loop over `t.faq.items`.
- [ ] **Step 5: Style** — accordion rows with divider lines, `+`/`−` indicator via `summary::after`, expanded state styling.
- [ ] **Step 6: Verify** — compile, compare to `601:698`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: faq accordion section"`.

---

### Task 12: Contact (`601:758`)

**Files:** Modify `contact.html`, `src/style.css`, `locales/*.json`.

**Content (VI, verbatim):**

- Kicker `#LIÊN HỆ` · Heading `Nếu còn câu hỏi →`
- Email label `Email` → `thalia@gamegabyte.com`
- Social label `Mạng Xã Hội` → `@GAMEGABYTEplatform`
- Form fields: `Họ Và Tên`, `Địa Chỉ Email`, `Tin Nhắn`; submit `GỬI TIN NHẮN`

- [ ] **Step 1: Extract** — Workflow A on `601:758`.
- [ ] **Step 2: Content** — `t.contact = { kicker, heading, emailLabel, email, socialLabel, social, form: { name, email, message, submit } }`. VI above; EN translated (keep email/handle literal).
- [ ] **Step 3: Test-first** — assert `#contact` present + email string `thalia@gamegabyte.com`. `npm test` → FAIL.
- [ ] **Step 4: Markup** — two columns: left contact info, right `<form id="contact-form">` (name + email inputs, message textarea, submit button). No real backend — `main.js` mocks submit (Task 14).
- [ ] **Step 5: Style** — match Figma: underline-style inputs, off-white bg, big serif heading.
- [ ] **Step 6: Verify** — compile, compare to `601:758`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: contact section"`.

---

### Task 13: Footer (`601:781`)

**Files:** Modify `footer.html`, `src/style.css`, `locales/*.json`.

**Content (VI, verbatim):**

- Columns:
  - `Điều Hướng`: `Trang Chủ`, `Khóa Học`, `Về Chúng Tôi`, `Giá Cả`
  - `Khóa Học`: `Thiết Kế HUD`, `Hệ Thống UX`, `Chuyển Động`, `Micro`
  - `Tài Nguyên`: `Nghiên Cứu Tình Huống`, `Blog`, `Tài Liệu`, `Tài Nguyên Thiết Kế`
  - `Pháp Lý`: `Bảo Mật`, `Điều Khoản`, `Cookies`, `Giấy Phép`
- Big wordmark: `GAMEGABYTE`
- Legal: `© 2024 NỀN TẢNG THIẾT KẾ GAMEGABYTE. BẢO LƯU MỌI QUYỀN.` · socials `INSTAGRAM`, `TWITTER`, `LINKEDIN`

- [ ] **Step 1: Extract** — Workflow A on `601:781`.
- [ ] **Step 2: Content** — `t.footer = { columns: [{title, links:[...]}×4], wordmark: "GAMEGABYTE", legal, socials:[...] }`.
- [ ] **Step 3: Test-first** — assert `#site-footer` present + `GAMEGABYTE`. `npm test` → FAIL.
- [ ] **Step 4: Markup** — `<footer id="site-footer">` with a 4-column link grid (loop), the oversized wordmark, and the legal + socials row.
- [ ] **Step 5: Style** — dark bg, huge wordmark in `--font-display` clipped to full width, muted legal text.
- [ ] **Step 6: Verify** — compile, compare to `601:781`; `npm test` → PASS.
- [ ] **Step 7: Commit** — `git commit -am "feat: footer section"`.

---

### Task 14: Interactivity (`src/main.js`)

**Files:** Modify `src/main.js`, `src/style.css` (for JS-driven states), `templates/sections/navbar.html` (if extra hooks needed).

**Interfaces:**

- Consumes: DOM ids `#mobile-toggle`, `#nav-menu`, `#lang-switcher` (with `data-target-lang`), `#contact-form`, `.navbar`, `details` elements in `#faq`.
- Produces: no exports (runs on `DOMContentLoaded`).

- [ ] **Step 1: Write the failing test**

Add to `test/build.test.mjs`:

```javascript
test("main.js is bundled and defines expected behaviors", () => {
  const src = readFileSync(join(root, "src/main.js"), "utf-8");
  for (const hook of [
    "mobile-toggle",
    "lang-switcher",
    "contact-form",
    "DOMContentLoaded",
  ]) {
    assert.ok(src.includes(hook), `main.js missing ${hook}`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — current `main.js` may not reference all hooks.

- [ ] **Step 3: Implement `src/main.js`**

Implement, on `DOMContentLoaded`: (a) mobile menu toggle (`#mobile-toggle` toggles `.is-open` on `#nav-menu`, sets `aria-expanded`); (b) navbar solid-on-scroll (add `.scrolled` to `.navbar` when `window.scrollY > 40`); (c) language switch (`#lang-switcher` reads `data-target-lang`, writes `localStorage['gamegabyte-lang']`, navigates to `/` or `/en/`); (d) FAQ single-open (clicking one `#faq details` closes siblings); (e) mock contact submit (`preventDefault`, show a success message, reset form). Vanilla JS only.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Manual verify** — compile, open `index.html`, test: mobile menu opens, navbar turns solid on scroll, FAQ toggles, form shows mock success, language button routes.

- [ ] **Step 6: Commit** — `git commit -am "feat: interactivity — nav, faq, form, lang switch"`.

---

### Task 15: Responsive pass (desktop → tablet → mobile)

**Files:** Modify `src/style.css` (media queries per section), `src/tokens.css` (fluid token tweaks if needed).

**Note:** The Figma design only specifies 1920px desktop; mobile layout is derived. Breakpoints: `max-width: 1024px` (tablet) and `max-width: 640px` (mobile).

- [ ] **Step 1: Write the failing test**

Add to `test/build.test.mjs`:

```javascript
test("responsive breakpoints exist in stylesheet", () => {
  const css = readFileSync(join(root, "src/style.css"), "utf-8");
  assert.ok(
    css.includes("@media (max-width: 1024px)"),
    "missing tablet breakpoint",
  );
  assert.ok(
    css.includes("@media (max-width: 640px)"),
    "missing mobile breakpoint",
  );
});
```

- [ ] **Step 2: Run test to verify it fails** — Run `npm test`; expected FAIL.

- [ ] **Step 3: Implement responsive rules** — for each section, collapse multi-column grids: syllabus 3→2→1, who-is-this-for 2×2→1 col, student galleries 4→2 cols, feedback/certificate/contact two-column→stacked, footer 4→2 cols, navbar → hamburger under 1024px, reduce `--gutter`/`--fs-hero` on small screens.

- [ ] **Step 4: Run test to verify it passes** — Run `npm test`; expected PASS.

- [ ] **Step 5: Manual verify** — compile, open `index.html`, use browser devtools responsive mode at 375px, 768px, 1440px; confirm no horizontal scroll and each section reflows cleanly.

- [ ] **Step 6: Commit** — `git commit -am "feat: responsive layouts for tablet and mobile"`.

---

### Task 16: English translation completeness + build QA

**Files:** Modify `locales/en.json`; verify `dist/` output.

- [ ] **Step 1: Write the failing test**

Add to `test/build.test.mjs`:

```javascript
test("vi and en locales have identical key shapes", () => {
  const vi = JSON.parse(readFileSync(join(root, "locales/vi.json"), "utf-8"));
  const en = JSON.parse(readFileSync(join(root, "locales/en.json"), "utf-8"));
  const keys = (o, p = "") =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? keys(v, `${p}${k}.`)
        : [`${p}${k}`],
    );
  assert.deepEqual(
    keys(vi.t).sort(),
    keys(en.t).sort(),
    "locale key shapes differ",
  );
});
```

- [ ] **Step 2: Run test to verify it fails** — Run `npm test`; expected FAIL if any EN key is missing.

- [ ] **Step 3: Complete EN translations** — fill every missing key in `en.json` with natural English; keep proper nouns/emails/handles literal. Update `en.json` `seo.title`/`seo.description`/`seo.keywords`.

- [ ] **Step 4: Run test to verify it passes** — Run `npm test`; expected PASS (all tests, all sections, key parity).

- [ ] **Step 5: Full build verification**

Run: `npm run build`
Expected: `dist/index.html` and `dist/en/index.html` produced. Then verify:

```bash
ls dist dist/en
grep -c 'hreflang' dist/index.html dist/en/index.html   # expect >=3 each
```

Open `dist/index.html` and `dist/en/index.html` directly via `file://` and confirm: styles/images inlined (no broken links offline), language switch navigates between them, all sections render, VI and EN both correct.

- [ ] **Step 6: Final visual QA** — compare full-page `dist/index.html` against `figma-screenshots/landing-601-259.png` top to bottom; note and fix any remaining spacing/color drift.

- [ ] **Step 7: Commit** — `git commit -am "feat: complete EN translations and pass build QA"`.

---

## Self-Review

**Spec coverage:** Every Figma section in `601:259` maps to a task (navbar→T3, hero→T4, who-is-this-for→T5, syllabus→T6, feedback→T7, certificate→T8, student-work→T9, enrollment→T10, faq→T11, contact→T12, footer→T13). Cross-cutting requirements: design system→T2, interactivity→T14, responsive (desktop+mobile per user choice)→T15, i18n VI/EN + singlefile build + offline + SEO→T16 (+ compile pipeline reused from existing scaffold). Foundation/tests→T1.

**Placeholder scan:** Sample token hex values in T2 Step 4 are explicitly marked "replace with exact values from Figma" — the real values are produced by the mandatory `get_design_context` extraction step, which is the correct pattern for design-to-code (colors cannot be known before reading the file). All copy for sections with known text (T5, T6, T9, T12, T13) is embedded verbatim; sections whose copy must be read at execution (T4, T7, T8, T10, T11) state exactly which node to extract from.

**Type/name consistency:** Section ids are fixed in the `SECTION_IDS` array (T1) and reused unchanged by every section task and by `main.js` hooks (T14). Locale namespaces (`t.nav`, `t.hero`, `t.whoIsThisFor`, `t.syllabus`, `t.feedback`, `t.certificate`, `t.studentWork`, `t.enrollment`, `t.faq`, `t.contact`, `t.footer`) are defined once and referenced consistently; key parity is enforced by the T16 test.
