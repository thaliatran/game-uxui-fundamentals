# Instructor Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone instructor bio page (`/instructor.html` vi, `/en/instructor.html` en) cloned from Figma frame `639:1340`, reusing the existing enrollment/contact/footer sections so the page is a self-contained conversion funnel.

**Architecture:** New EJS template `templates/instructor.html` mirrors `templates/index.html`'s shell (navbar → `<main>` of section partials → footer → `main.js`), rendered per-locale by a generalized `compile.js` and built by two additional Vite passes in `build.js`. Seven new section partials carry the bio content; three of them (achievement, teaching-cert, community) reuse the existing `.certificate` CSS component instead of inventing new styles.

**Tech Stack:** EJS templates, vanilla CSS (no framework), Vite (`vite-plugin-singlefile`), Node's built-in test runner (`node --test`).

## Global Constraints

- Design tokens only — colors/fonts must come from `src/tokens.css` (`--color-accent: #b6e802`, `--color-accent-2: #601feb`, `--color-bg: #0d0d0d`, `--color-bg-alt: #f5f3ee`, `--font-display: 'Lora', Georgia, serif`, `--font-body: 'Geist', ...`). Never hardcode a hex that already has a token.
- Every new locale key must exist in **both** `locales/vi.json` and `locales/en.json` with identical key shape (enforced by the existing `vi and en locales have identical key shapes` test in `test/build.test.mjs`).
- `href="#"` placeholders are correct and final for the Behance CTA and the community-join CTA — the user has not provided real URLs yet. Do not invent URLs.
- Follow the project's existing EJS/CSS conventions exactly (BEM-ish class names, numbered `/* --- N. SECTION --- */` comment blocks in `src/style.css`, `t.<section>.<key>` locale namespacing).
- Run `npm test` after every task; all tests (existing + new) must pass before committing.

---

### Task 1: Download Figma image assets

**Files:**
- Create: `src/assets/instructor/avatar.png`
- Create: `src/assets/instructor/mc-event.jpg`
- Create: `src/assets/instructor/achievement-certificate.jpg`
- Create: `src/assets/instructor/teaching-certificate.jpg`
- Create: `src/assets/instructor/video-thumbnail.jpg`
- Create: `src/assets/instructor/talk-01.jpg`
- Create: `src/assets/instructor/talk-02.jpg`
- Create: `src/assets/instructor/talk-03.jpg`
- Create: `src/assets/instructor/community-banner.jpg`

**Interfaces:**
- Produces: 9 static image files at the paths above, referenced by `src="/src/assets/instructor/<name>"` in the section partials built in Tasks 3–8.

Figma file key: `oNykLSc9akTMvQ59pa6Tf7`.

- [ ] **Step 1: Create the assets directory**

```bash
mkdir -p src/assets/instructor
```

- [ ] **Step 2: Download each asset via the Figma MCP `download_assets` tool**

Call `mcp__plugin_figma_figma__download_assets` once per row below (`fileKey: "oNykLSc9akTMvQ59pa6Tf7"`, `nodeId` as given). Each response includes an **exported render** image URL — use that (not the raw source-fill list) — and `curl -o <path> "<url>"` it to the destination. If the response's `format` field differs from the extension below, use the returned format's extension instead.

| nodeId | destination |
|---|---|
| `639:2020` | `src/assets/instructor/avatar.png` |
| `646:299` | `src/assets/instructor/mc-event.jpg` |
| `652:732` | `src/assets/instructor/achievement-certificate.jpg` |
| `652:733` | `src/assets/instructor/teaching-certificate.jpg` |
| `652:706` | `src/assets/instructor/video-thumbnail.jpg` |
| `659:1100` | `src/assets/instructor/talk-01.jpg` |
| `659:1142` | `src/assets/instructor/talk-02.jpg` |
| `659:1163` | `src/assets/instructor/talk-03.jpg` |
| `659:3864` | `src/assets/instructor/community-banner.jpg` |

- [ ] **Step 3: Verify all 9 files exist and are non-empty**

```bash
ls -la src/assets/instructor/
```

Expected: 9 files, none 0 bytes.

- [ ] **Step 4: Commit**

```bash
git add src/assets/instructor/
git commit -m "Add instructor page image assets from Figma"
```

---

### Task 2: Scaffold the instructor page (routing, navbar link, lang switcher, page shell)

**Files:**
- Create: `templates/instructor.html`
- Modify: `compile.js`
- Modify: `build.js`
- Modify: `templates/index.html:1-2, 63`
- Modify: `templates/sections/navbar.html`
- Modify: `src/main.js:7-31`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: `templates/instructor.html` containing `<main>` (empty of bio sections, but with `enrollment`/`contact` includes already wired), navbar `currentPage` prop convention (`'home'` | `'instructor'`), `t.nav.instructor` locale key, `seoInstructor` locale key, a `compileAndReadInstructor()` test helper. Tasks 3–8 will insert their `<%- include(...) %>` lines into `templates/instructor.html` between the navbar and the enrollment include.

- [ ] **Step 1: Add `nav.instructor` and `seoInstructor` to both locale files**

In `locales/vi.json`, add `"instructor": "Về Giảng Viên"` as the last key inside `t.nav` (after `"contact"`, before the closing brace — actually insert alphabetically-irrelevant, just add anywhere inside `nav`), and add a new top-level `seoInstructor` object as a sibling of the existing `seo` key:

```json
  "seoInstructor": {
    "title": "Giảng Viên — Thalia Thao Tran | Gamegabyte",
    "description": "Tìm hiểu về Thalia Thao Tran — giảng viên khóa học Game UXUI Fundamentals, Sr. Game UI/UX Designer với hơn 6 năm kinh nghiệm tại Gameloft, Seedworld Studio và Founder của Gamegabyte Studio.",
    "keywords": "giảng viên game ui, thalia thao tran, gamegabyte, game ui ux designer",
    "alternateUrl": "/en/instructor.html"
  },
```
(Place it right after the existing `"seo": { ... },` block, before `"t": {`.)

And inside `t.nav`:
```json
      "contact": "Liên Hệ",
      "instructor": "Về Giảng Viên",
      "cta": "ĐĂNG KÝ HỌC",
```

In `locales/en.json`, mirror both additions:
```json
  "seoInstructor": {
    "title": "Course Instructor — Thalia Thao Tran | Gamegabyte",
    "description": "Meet Thalia Thao Tran — instructor of the Game UXUI Fundamentals course, a Sr. Game UI/UX Designer with 6+ years across Gameloft, Seedworld Studio, and Founder of Gamegabyte Studio.",
    "keywords": "game ui instructor, thalia thao tran, gamegabyte, game ui ux designer",
    "alternateUrl": "/instructor.html"
  },
```
```json
      "contact": "Contact",
      "instructor": "About The Instructor",
      "cta": "ENROLL NOW",
```

- [ ] **Step 2: Generalize `compile.js` to render multiple pages per locale**

Replace the entire contents of `compile.js` with:

```javascript
import fs from 'fs';
import path from 'path';
import ejs from 'ejs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const localesDir = path.join(__dirname, 'locales');
const templatesDir = path.join(__dirname, 'templates');
const outputDirVi = __dirname;
const outputDirEn = path.join(__dirname, 'en');

// Ensure output directories exist
if (!fs.existsSync(outputDirEn)) {
  fs.mkdirSync(outputDirEn, { recursive: true });
}

const PAGES = [
  { template: 'index.html', output: 'index.html', seoKey: 'seo' },
  { template: 'instructor.html', output: 'instructor.html', seoKey: 'seoInstructor' },
];

function compilePage(locale, page) {
  const localePath = path.join(localesDir, `${locale}.json`);
  if (!fs.existsSync(localePath)) {
    console.error(`Locale file not found: ${localePath}`);
    return;
  }

  const localeData = JSON.parse(fs.readFileSync(localePath, 'utf-8'));
  const templatePath = path.join(templatesDir, page.template);

  if (!fs.existsSync(templatePath)) {
    console.error(`Template not found: ${templatePath}`);
    return;
  }

  ejs.renderFile(templatePath, {
    t: localeData.t,
    seo: localeData[page.seoKey],
    currentLocale: locale,
  }, {}, (err, str) => {
    if (err) {
      console.error(`Error rendering ${locale}/${page.output}:`, err);
      process.exit(1);
    }

    const outputPath = locale === 'vi'
      ? path.join(outputDirVi, page.output)
      : path.join(outputDirEn, page.output);

    fs.writeFileSync(outputPath, str, 'utf-8');
    console.log(`Successfully compiled: ${outputPath}`);
  });
}

console.log('Compiling templates...');
for (const locale of ['vi', 'en']) {
  for (const page of PAGES) {
    compilePage(locale, page);
  }
}
```

- [ ] **Step 3: Create `templates/instructor.html`**

Copy `templates/index.html`'s `<head>` boilerplate, adjusting the hreflang alternates to point at the instructor page, and give it an empty-of-bio-sections `<main>`:

```html
<!DOCTYPE html>
<html lang="<%= currentLocale %>">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><%= seo.title %></title>
  <meta name="description" content="<%= seo.description %>">
  <meta name="keywords" content="<%= seo.keywords %>">
  <meta name="robots" content="index, follow">

  <!-- SEO Alternate URLs for Multi-language (Absolute URLs are Google SEO best practice) -->
  <link rel="alternate" hreflang="vi" href="https://gamegabyte.studio/instructor.html" />
  <link rel="alternate" hreflang="en" href="https://gamegabyte.studio/en/instructor.html" />
  <link rel="alternate" hreflang="x-default" href="https://gamegabyte.studio/instructor.html" />

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Geist:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">

  <!-- Design Tokens (Vite will bundle/inline this) -->
  <link rel="stylesheet" href="/src/tokens.css">

  <!-- Main Style (Vite will bundle/inline this) -->
  <link rel="stylesheet" href="/src/style.css">

  <!-- Smart Client-side Redirection for Browser Language -->
  <script>
    (function() {
      const currentLocale = '<%= currentLocale %>';
      const savedLang = localStorage.getItem('gamegabyte-lang');

      const isLocal = window.location.protocol === 'file:' ||
                      window.location.hostname === 'localhost' ||
                      window.location.hostname === '127.0.0.1';

      if (isLocal) {
        return;
      }

      if (currentLocale === 'vi') {
        if (savedLang === 'en') {
          window.location.replace('/en/instructor.html');
        } else if (!savedLang) {
          const browserLang = navigator.language || navigator.userLanguage || '';
          if (browserLang.toLowerCase().startsWith('en')) {
            window.location.replace('/en/instructor.html');
          }
        }
      } else if (currentLocale === 'en') {
        if (savedLang === 'vi') {
          window.location.replace('/instructor.html');
        }
      }
    })();
  </script>
</head>
<body>
  <!-- Header / Navigation -->
  <%- include('sections/navbar.html', { currentPage: 'instructor' }) %>

  <!-- Main Content Sections -->
  <main>
    <%- include('sections/enrollment.html') %>
    <%- include('sections/contact.html') %>
  </main>

  <!-- Footer Section -->
  <%- include('sections/footer.html') %>

  <!-- Client-Side Interactivity (Vite will bundle/inline this) -->
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

(Tasks 3–8 will insert `<%- include('sections/instructor-*.html') %>` lines right before the `enrollment.html` include, in page order.)

- [ ] **Step 4: Pass `currentPage: 'home'` from `templates/index.html`**

In `templates/index.html:63`, change:
```html
  <%- include('sections/navbar.html') %>
```
to:
```html
  <%- include('sections/navbar.html', { currentPage: 'home' }) %>
```

- [ ] **Step 5: Make `templates/sections/navbar.html` page- and locale-aware**

Replace the full file contents with:

```html
<% const homeHref = currentLocale === 'en' ? '/en/' : '/'; %>
<% const instructorHref = currentLocale === 'en' ? '/en/instructor.html' : '/instructor.html'; %>
<% const hrefHome = currentPage === 'instructor' ? homeHref : '#hero'; %>
<% const hrefCourses = currentPage === 'instructor' ? (homeHref + '#syllabus') : '#syllabus'; %>
<% const hrefCaseStudies = currentPage === 'instructor' ? (homeHref + '#student-work') : '#student-work'; %>
<header class="navbar" id="navbar">
  <div class="container navbar__container">
    <a href="#hero" class="navbar__logo">
      <img src="/src/assets/logo.svg" alt="<%= t.nav.logoText %>" width="104" height="48">
    </a>

    <nav class="navbar__nav" id="nav-menu">
      <a href="<%= hrefHome %>" class="navbar__link<%= currentPage !== 'instructor' ? ' navbar__link--active' : '' %>"><%= t.nav.home %></a>
      <a href="<%= hrefCourses %>" class="navbar__link"><%= t.nav.courses %></a>
      <a href="<%= hrefCaseStudies %>" class="navbar__link"><%= t.nav.caseStudies %></a>
      <a href="<%= instructorHref %>" class="navbar__link<%= currentPage === 'instructor' ? ' navbar__link--active' : '' %>"><%= t.nav.instructor %></a>
      <a href="#contact" class="navbar__link"><%= t.nav.contact %></a>
      <a href="#" class="navbar__lang" id="lang-switcher" data-target-lang="<%= t.nav.langSwitchCode %>">
        <%= t.nav.langSwitchText %>
      </a>
    </nav>

    <a href="#enrollment" class="navbar__cta"><%= t.nav.cta %></a>

    <button class="navbar__toggle" id="mobile-toggle" aria-label="Toggle Navigation" aria-expanded="false">
      <span class="navbar__toggle-bar"></span>
      <span class="navbar__toggle-bar"></span>
      <span class="navbar__toggle-bar"></span>
    </button>
  </div>
</header>
```

Note: `href="#hero"` on the logo link is left unchanged (it's decorative on the instructor page — no `#hero` id exists there, so clicking it is a harmless no-op, matching how "Trang Chủ" behaved before this task on every page).

- [ ] **Step 6: Make the language switcher in `src/main.js` page-aware**

In `src/main.js:7-31`, replace the `langSwitcher` click handler body with:

```javascript
  const langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.addEventListener('click', (e) => {
      e.preventDefault();
      const targetLang = langSwitcher.getAttribute('data-target-lang');
      localStorage.setItem('gamegabyte-lang', targetLang);

      const pageFile = window.location.pathname.includes('instructor') ? 'instructor.html' : 'index.html';
      const isLocalFile = window.location.protocol === 'file:';
      if (isLocalFile) {
        if (targetLang === 'en') {
          window.location.href = `en/${pageFile}`;
        } else {
          window.location.href = `../${pageFile}`;
        }
      } else {
        const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (targetLang === 'en') {
          window.location.href = pageFile === 'index.html' ? (isDev ? '/en/index.html' : '/en/') : `/en/${pageFile}`;
        } else {
          window.location.href = pageFile === 'index.html' ? '/' : `/${pageFile}`;
        }
      }
    });
  }
```

- [ ] **Step 7: Add the instructor-page test helper and base assertions**

In `test/build.test.mjs`, add a second compile-and-read helper right after the existing `compileAndRead()` function (around line 22):

```javascript
function compileAndReadInstructor() {
  execSync('node compile.js', { cwd: root, stdio: 'pipe' });
  return {
    vi: readFileSync(join(root, 'instructor.html'), 'utf-8'),
    en: readFileSync(join(root, 'en/instructor.html'), 'utf-8'),
  };
}
```

Then add these tests at the end of the file:

```javascript
test('instructor page compiles to HTML files in both locales', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('<!DOCTYPE html>'), 'vi instructor page missing doctype');
  assert.ok(en.includes('<!DOCTYPE html>'), 'en instructor page missing doctype');
});

test('instructor page reuses enrollment, contact and footer sections', () => {
  const { vi, en } = compileAndReadInstructor();
  for (const html of [vi, en]) {
    assert.ok(html.includes('id="enrollment"'), 'instructor page missing #enrollment');
    assert.ok(html.includes('id="contact"'), 'instructor page missing #contact');
    assert.ok(html.includes('id="site-footer"'), 'instructor page missing #site-footer');
  }
});

test('navbar renders the instructor nav link on both pages', () => {
  const { vi: homeVi } = compileAndRead();
  const { vi: instructorVi, en: instructorEn } = compileAndReadInstructor();
  assert.ok(homeVi.includes('Về Giảng Viên'), 'home page navbar missing instructor link');
  assert.ok(instructorVi.includes('Về Giảng Viên') && instructorVi.includes('navbar__link--active'), 'vi instructor page navbar missing active state');
  assert.ok(instructorEn.includes('About The Instructor'), 'en instructor page navbar missing instructor link');
});
```

- [ ] **Step 8: Add the two instructor-page Vite builds to `build.js`**

In `build.js`, after the existing "Step 3: Building English" block and before the final `console.log('\n--- Build Completed...')`, insert:

```javascript
  // 4. Build Vietnamese Instructor Page (dist/instructor.html)
  console.log('\n--- Step 4: Building Vietnamese Instructor Page (dist/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'instructor.html'),
      },
    },
  });

  // 5. Build English Instructor Page (dist/en/instructor.html)
  console.log('\n--- Step 5: Building English Instructor Page (dist/en/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'en/instructor.html'),
      },
    },
  });
```

- [ ] **Step 9: Run the tests to verify the scaffold works**

```bash
npm test
```

Expected: all tests PASS, including the 3 new ones added in Step 7. (The old `compileAndRead()` tests must still pass unchanged.)

- [ ] **Step 10: Commit**

```bash
git add compile.js build.js templates/instructor.html templates/index.html templates/sections/navbar.html src/main.js locales/vi.json locales/en.json test/build.test.mjs
git commit -m "Scaffold instructor page routing, navbar link, and locale-aware lang switcher"
```

---

### Task 3: Instructor hero section

**Files:**
- Create: `templates/sections/instructor-hero.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `src/style.css` (append section 14)
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `compileAndReadInstructor()` from Task 2.
- Produces: `t.instructor.hero.{kicker,title,name}` locale keys; `id="instructor-hero"`; CSS classes `.instructor-hero`, `.instructor-hero__content`, `.instructor-hero__kicker`, `.instructor-hero__title`, `.instructor-hero__avatar-frame`, `.instructor-hero__name`.

- [ ] **Step 1: Write the failing test**

Add to `test/build.test.mjs`:

```javascript
test('instructor hero renders kicker, title and name', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-hero"') && vi.includes('GIẢNG VIÊN KHÓA HỌC') && vi.includes('THALIA THAO TRAN'), 'vi instructor hero missing content');
  assert.ok(en.includes('COURSE INSTRUCTOR'), 'en instructor hero missing title');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL — `instructor-hero.html` doesn't exist yet, so the include in Step 5 hasn't happened; the compiled HTML won't contain `id="instructor-hero"`.

- [ ] **Step 3: Add `t.instructor.hero` to both locale files**

In `locales/vi.json`, add a new top-level key `instructor` inside `t` (place it right after the `footer` key, i.e. as the last key before `t`'s closing brace — or anywhere inside `t`, order doesn't matter for EJS):

```json
    "instructor": {
      "hero": {
        "kicker": "Online course khóa #03",
        "title": "GIẢNG VIÊN KHÓA HỌC",
        "name": "THALIA THAO TRAN"
      }
    }
```

In `locales/en.json`, mirror it:

```json
    "instructor": {
      "hero": {
        "kicker": "Online course, batch #03",
        "title": "COURSE INSTRUCTOR",
        "name": "THALIA THAO TRAN"
      }
    }
```

- [ ] **Step 4: Create `templates/sections/instructor-hero.html`**

```html
<section class="instructor-hero" id="instructor-hero">
  <div class="instructor-hero__content">
    <p class="instructor-hero__kicker"><%= t.instructor.hero.kicker %></p>
    <h1 class="instructor-hero__title"><%= t.instructor.hero.title %></h1>
    <div class="instructor-hero__avatar-frame">
      <img src="/src/assets/instructor/avatar.png" alt="<%= t.instructor.hero.name %>" width="165" height="165">
    </div>
    <p class="instructor-hero__name"><%= t.instructor.hero.name %></p>
  </div>
</section>
```

- [ ] **Step 5: Include it in `templates/instructor.html`**

Change:
```html
  <main>
    <%- include('sections/enrollment.html') %>
```
to:
```html
  <main>
    <%- include('sections/instructor-hero.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 6: Append CSS section 14 to `src/style.css`**

Add at the very end of the file (after section 13's closing `}`):

```css

/* -------------------------------------------------------------
 * 14. INSTRUCTOR HERO
 * ------------------------------------------------------------- */
.instructor-hero {
  position: relative;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  padding-block: clamp(6rem, 10vw, 8rem);
}

.instructor-hero__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  max-width: 960px;
  text-align: center;
  padding-inline: var(--gutter);
}

.instructor-hero__kicker {
  background: linear-gradient(90deg, rgba(170, 130, 255, 0.2), rgba(255, 255, 255, 0.2));
  color: rgba(255, 255, 255, 0.8);
  font-size: var(--fs-small);
  padding: 0.5rem 1rem;
  border-radius: 100px;
}

.instructor-hero__title {
  color: var(--color-text-on-dark);
  text-transform: uppercase;
  font-size: var(--fs-hero);
  line-height: 1.25;
}

.instructor-hero__avatar-frame {
  width: 165px;
  height: 165px;
  border-radius: 50%;
  padding: 8px;
  background: conic-gradient(from 180deg, #aa82ff, #ffffff, #aa82ff);
}

.instructor-hero__avatar-frame img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--color-bg);
}

.instructor-hero__name {
  font-family: var(--font-display);
  text-transform: uppercase;
  font-size: 1.75rem;
  color: rgba(255, 255, 255, 0.6);
}
```

- [ ] **Step 7: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add templates/sections/instructor-hero.html templates/instructor.html locales/vi.json locales/en.json src/style.css test/build.test.mjs
git commit -m "Add instructor hero section"
```

---

### Task 4: Instructor experience section

**Files:**
- Create: `templates/sections/instructor-experience.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `src/style.css` (append section 15)
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `t.instructor.hero` block already present from Task 3 (edits happen inside the same `t.instructor` object).
- Produces: `t.instructor.experience.{kicker,heading,entries[],videoCard,behanceCta}`; `id="instructor-experience"`; CSS classes `.instructor-experience*`.

- [ ] **Step 1: Write the failing test**

```javascript
test('instructor experience renders all 7 entries and the video card', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-experience"'), 'vi missing #instructor-experience');
  assert.ok(vi.includes('Sr. Game UI/UX Designer') && vi.includes('Product Designer') && vi.includes('Simplamo'), 'vi experience entries missing');
  assert.ok(vi.includes('THINH SUY - 50M views'), 'vi experience video card missing');
  assert.ok(en.includes('Founder, Creative Director'), 'en experience entries missing');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL — `instructor-experience.html` doesn't exist and isn't included yet.

- [ ] **Step 3: Add `t.instructor.experience` to both locale files**

The entries are identical in both locale files (the source content is already in English in the Figma design). In `locales/vi.json`, inside the `t.instructor` object added in Task 3, add `experience` as a sibling of `hero`:

```json
    "instructor": {
      "hero": { "kicker": "Online course khóa #03", "title": "GIẢNG VIÊN KHÓA HỌC", "name": "THALIA THAO TRAN" },
      "experience": {
        "kicker": "#Work experience",
        "heading": "Experience & Expertise",
        "behanceCta": "Xem portfolio trên Behance",
        "entries": [
          { "n": "01", "title": "Sr. Game UI/UX Designer", "meta": "Eighth Era Studios • 1/2025 - Now • The United States", "bullets": ["Create wireframes, prototypes, and high-fidelity mockups to visualize design concepts and iterate based on feedback.", "Develop and maintain design systems that ensure consistency across all game interfaces and visual elements.", "Collaborate with multidisciplinary teams including developers, artists, and product managers to ensure cohesive game design."], "tags": ["Figma", "UI Design", "Game UI/UX", "Prototyping"] },
          { "n": "02", "title": "Founder, Creative Director", "meta": "Gamegabyte Studio • July 2025 - Now • Vietnam", "bullets": ["Building Gamegabyte from the ground up - a studio dedicated to crafting fun, accessible, and beautiful browser game experiences.", "Direct all aspects of creative vision, brand identity, and production pipeline.", "Oversee end-to-end production - from concept, design, and development to marketing launch."], "tags": ["Creative Direction", "Game Design", "Branding", "Studio Management"] },
          { "n": "03", "title": "Sr. Game UI/UX Designer", "meta": "Seedworld Studio • April 2024 - Now • Singapore", "bullets": ["Fully responsible for Game Interface and Interactive Experience design for Seedworld, an AAA title integrating Web2 and Web3 technologies.", "Established a scalable in-game UI design system supporting gameplay features, HUD elements, menus, overlays, and future expansion.", "Collaborated closely with the Art Director, Game Designers, and Game Engineers to make strategic decisions improving usability, clarity, and player immersion."], "tags": ["AAA", "Web2/3", "Figma", "Unreal Engine", "Miro", "Slack", "Confluence", "Jira"] },
          { "n": "04", "title": "Lead UI/UX Creative Design", "meta": "Gameloft • March 2024 - July 2024 • Vietnam", "bullets": ["Owned UI/UX design for game-supporting platforms and internal tools, collaborating closely with engineers and product teams.", "Communicated with clients/stakeholders to ensure the designs meet expectations and align with project goals.", "Collaborated with cross-functional teams to deliver game-supporting interfaces aligned with production and performance constraints."], "tags": ["Figma", "Adobe", "Jira", "Confluence", "Miro"] },
          { "n": "05", "title": "Sr. UI/UX Creative Designer", "meta": "Gameloft • November 2021 - March 2024 • Vietnam", "bullets": ["Crafting user-focused interfaces for Gameloft's gaming website, Gameloft Branding and other internal tools.", "Handled the entire UX flow from wireframing to high fidelity mockups leading to a more streamlined process for the design team.", "Working closely with cross-functional teams to ensure our designs are visually engaging and intuitive."], "tags": ["Figma", "Adobe", "Jira", "Confluence", "Miro"] },
          { "n": "06", "title": "Product Manager", "meta": "Tungtung JSC • January 2021 - December 2021 • Vietnam", "bullets": ["Monitored product progress and ensured smooth delivery within the Agile framework.", "Acted as Scrum Master, facilitating sprint planning, stand-ups, and retrospectives to drive team efficiency.", "Met with clients and delivered project pitches, ensuring alignment with business goals and user needs."], "tags": ["Agile", "Scrum", "Stakeholder", "Jira", "Confluence"] },
          { "n": "07", "title": "Product Designer", "meta": "Simplamo • January 2018 - November 2021 • Vietnam", "bullets": ["Took full responsibility for designing the user interface and user experience of mobile and web applications, with a focus on Software-as-a-Service (SaaS) products.", "Fully responsible for company branding, including mascot creation, UI assets, graphic design, and illustrations.", "Guided and mentored team members, fostering collaboration and skill development."], "tags": ["SaaS", "Branding", "Illustration", "Mentorship"] }
        ],
        "videoCard": { "caption1": "THINH SUY - 50M views", "caption2": "Video Animation: Thalia Tran" }
      }
    }
```

In `locales/en.json`, add the identical block, except `behanceCta` becomes `"View My Works On Behance"`.

- [ ] **Step 4: Create `templates/sections/instructor-experience.html`**

```html
<section class="instructor-experience" id="instructor-experience">
  <div class="container">
    <div class="instructor-experience__header">
      <p class="instructor-experience__kicker"><%= t.instructor.experience.kicker %></p>
      <h2 class="instructor-experience__heading"><%= t.instructor.experience.heading %></h2>
    </div>

    <div class="instructor-experience__grid">
      <% t.instructor.experience.entries.forEach(function(entry) { %>
        <div class="instructor-experience__entry">
          <p class="instructor-experience__n"><%= entry.n %></p>
          <p class="instructor-experience__role"><%= entry.title %></p>
          <p class="instructor-experience__meta"><%= entry.meta %></p>
          <ul class="instructor-experience__bullets">
            <% entry.bullets.forEach(function(bullet) { %>
              <li><%= bullet %></li>
            <% }); %>
          </ul>
          <div class="instructor-experience__tags">
            <% entry.tags.forEach(function(tag) { %>
              <span class="instructor-experience__tag"><%= tag %></span>
            <% }); %>
          </div>
        </div>
      <% }); %>

      <div class="instructor-experience__video-card">
        <img src="/src/assets/instructor/video-thumbnail.jpg" alt="<%= t.instructor.experience.videoCard.caption1 %>" width="260" height="260">
        <p><%= t.instructor.experience.videoCard.caption1 %></p>
        <p><%= t.instructor.experience.videoCard.caption2 %></p>
      </div>
    </div>

    <div class="instructor-experience__cta-wrap">
      <a href="#" class="instructor-experience__cta"><%= t.instructor.experience.behanceCta %></a>
    </div>
  </div>
</section>
```

- [ ] **Step 5: Include it in `templates/instructor.html`**

Change:
```html
    <%- include('sections/instructor-hero.html') %>
    <%- include('sections/enrollment.html') %>
```
to:
```html
    <%- include('sections/instructor-hero.html') %>
    <%- include('sections/instructor-experience.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 6: Append CSS section 15 to `src/style.css`**

```css

/* -------------------------------------------------------------
 * 15. INSTRUCTOR EXPERIENCE
 * ------------------------------------------------------------- */
.instructor-experience {
  background: var(--color-bg-alt);
  padding-block: var(--space-section);
}

.instructor-experience__header {
  margin-bottom: 2rem;
}

.instructor-experience__kicker {
  color: var(--color-accent-2);
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.instructor-experience__heading {
  font-size: var(--fs-h2);
  color: #111111;
  margin-block: 0.5rem;
}

.instructor-experience__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border-top: 1px solid var(--color-border);
}

.instructor-experience__entry {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 2rem 2rem 2rem 0;
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.instructor-experience__entry:nth-child(2n) {
  border-right: none;
  padding-left: 2rem;
}

.instructor-experience__n {
  color: var(--color-accent-2);
  font-size: var(--fs-small);
  font-weight: 600;
}

.instructor-experience__role {
  font-family: var(--font-display);
  font-size: 1.5rem;
  line-height: 1.16;
  color: var(--color-text);
}

.instructor-experience__meta {
  color: var(--color-accent-2);
  font-size: 0.9375rem;
}

.instructor-experience__bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--color-text-muted);
}

.instructor-experience__bullets li::before {
  content: '• ';
}

.instructor-experience__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.instructor-experience__tag {
  background: var(--color-accent-2-soft);
  border: 1px solid var(--color-border);
  color: var(--color-accent-2);
  font-size: 0.625rem;
  font-weight: 500;
  text-transform: uppercase;
  padding: 0.2rem 0.5rem;
}

.instructor-experience__video-card {
  background: #000000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  text-align: center;
}

.instructor-experience__video-card img {
  max-width: 260px;
}

.instructor-experience__video-card p {
  font-family: var(--font-display);
  color: #fbfaf5;
}

.instructor-experience__video-card p:first-of-type {
  font-size: 1.0625rem;
}

.instructor-experience__video-card p:last-of-type {
  font-size: 1rem;
  opacity: 0.7;
}

.instructor-experience__cta-wrap {
  text-align: center;
  margin-top: 2.5rem;
}

.instructor-experience__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  padding-inline: 1.75rem;
  background: var(--color-accent);
  color: var(--color-bg);
  font-weight: 500;
  text-transform: uppercase;
  font-size: var(--fs-small);
}
```

- [ ] **Step 7: Add responsive overrides**

In `src/style.css`, inside the existing `@media (max-width: 1024px)` block (section 12), add:
```css
  .instructor-experience__grid {
    grid-template-columns: 1fr;
  }

  .instructor-experience__entry:nth-child(2n) {
    border-right: 1px solid var(--color-border);
    padding-left: 0;
  }
```

Inside the existing `@media (max-width: 640px)` block (section 13), add:
```css
  .instructor-experience__entry {
    padding-right: 0;
    border-right: none !important;
  }
```

- [ ] **Step 8: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add templates/sections/instructor-experience.html templates/instructor.html locales/vi.json locales/en.json src/style.css test/build.test.mjs
git commit -m "Add instructor experience & expertise section"
```

---

### Task 5: Instructor photo banner section

**Files:**
- Create: `templates/sections/instructor-photo-banner.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `src/style.css` (append section 16)
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `t.instructor.experience` block from Task 4 (sibling addition).
- Produces: `t.instructor.photoBanner.caption`; `id="instructor-photo-banner"`; CSS classes `.instructor-photo-banner`, `.instructor-photo-banner__caption`.

- [ ] **Step 1: Write the failing test**

```javascript
test('instructor photo banner renders caption', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-photo-banner"') && vi.includes('SOUNDS OF JOY'), 'vi photo banner missing content');
  assert.ok(en.includes('Being an MC at Gameloft Christmas event 2022'), 'en photo banner missing caption');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL.

- [ ] **Step 3: Add `t.instructor.photoBanner` to both locale files**

In `locales/vi.json`, inside `t.instructor`, add as a sibling of `experience`:
```json
      "photoBanner": { "caption": "Làm MC tại sự kiện Giáng Sinh Gameloft 2022: SOUNDS OF JOY" }
```

In `locales/en.json`:
```json
      "photoBanner": { "caption": "Being an MC at Gameloft Christmas event 2022: SOUNDS OF JOY" }
```

- [ ] **Step 4: Create `templates/sections/instructor-photo-banner.html`**

```html
<section class="instructor-photo-banner" id="instructor-photo-banner">
  <img src="/src/assets/instructor/mc-event.jpg" alt="<%= t.instructor.photoBanner.caption %>" width="1920" height="705">
  <p class="instructor-photo-banner__caption"><%= t.instructor.photoBanner.caption %></p>
</section>
```

- [ ] **Step 5: Include it in `templates/instructor.html`**

Change:
```html
    <%- include('sections/instructor-experience.html') %>
    <%- include('sections/enrollment.html') %>
```
to:
```html
    <%- include('sections/instructor-experience.html') %>
    <%- include('sections/instructor-photo-banner.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 6: Append CSS section 16 to `src/style.css`**

```css

/* -------------------------------------------------------------
 * 16. INSTRUCTOR PHOTO BANNER
 * ------------------------------------------------------------- */
.instructor-photo-banner {
  position: relative;
}

.instructor-photo-banner img {
  width: 100%;
  height: clamp(320px, 40vw, 705px);
  object-fit: cover;
}

.instructor-photo-banner__caption {
  position: absolute;
  left: var(--gutter);
  bottom: 1.5rem;
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.75rem;
  color: #ffffff;
}
```

- [ ] **Step 7: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add templates/sections/instructor-photo-banner.html templates/instructor.html locales/vi.json locales/en.json src/style.css test/build.test.mjs
git commit -m "Add instructor photo banner section"
```

---

### Task 6: Instructor achievement & teaching-certificate sections

**Files:**
- Create: `templates/sections/instructor-achievement.html`
- Create: `templates/sections/instructor-teaching-cert.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `src/style.css` (append section 17: `.certificate--reverse` modifier)
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `t.instructor.photoBanner` block from Task 5 (sibling addition); reuses the existing `.certificate`, `.certificate__content`, `.certificate__left`, `.certificate__right`, `.certificate__kicker`, `.certificate__heading`, `.certificate__body`, `.certificate__checklist`, `.certificate__check-item`, `.certificate__check-icon`, `.certificate__cta` classes already defined in `src/style.css` (section 6) — no new class names needed for these except the reverse modifier.
- Produces: `t.instructor.achievement.{kicker,heading,checklist[],photoCaption}`, `t.instructor.teachingCert.{kicker,heading,checklist[]}`; `id="instructor-achievement"`, `id="instructor-teaching-cert"`; CSS class `.certificate--reverse`.

- [ ] **Step 1: Write the failing test**

```javascript
test('instructor achievement and teaching cert sections render', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-achievement"') && vi.includes('Thành tích nổi bật') && vi.includes('UIPEEPS COMMUNITY'), 'vi achievement missing content');
  assert.ok(vi.includes('id="instructor-teaching-cert"') && vi.includes('Nghiệp vụ Sư phạm') && vi.includes('IELTS 7.0'), 'vi teaching cert missing content');
  assert.ok(en.includes('Notable Achievements') && en.includes('Teaching Qualification'), 'en headings missing');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL.

- [ ] **Step 3: Add `t.instructor.achievement` and `t.instructor.teachingCert` to both locale files**

In `locales/vi.json`, inside `t.instructor`, add as siblings of `photoBanner`:
```json
      "achievement": {
        "kicker": "#CHỨNG CHỈ",
        "heading": "Thành tích nổi bật",
        "checklist": [
          "Top 5 featured UI Artists by UIPEEPS COMMUNITY (2025)",
          "Nhận giải thưởng MVP tại Gameloft Hall of Fame (2023)",
          "Top 10 featured animators of the week by Lottieflies (2020)",
          "Hit Video animation maker: MỘT ĐÊM SAY (X) - THỊNH SUY đạt ~50 triệu views (2018)"
        ],
        "photoCaption": "Reward Gameloft Hall of Fame 2023"
      },
      "teachingCert": {
        "kicker": "#CHỨNG CHỈ",
        "heading": "Nghiệp vụ Sư phạm",
        "checklist": [
          "Tốt nghiệp Cử nhân Sư phạm đào tạo theo chương trình Bachelor of Arts in TESOL được verify bởi AUN-QA (ASEAN University Network - Quality Assurance) - trường Đại học Sư Phạm Kỹ Thuật TP.HCM.",
          "Thực tập giảng dạy tại Malaysia - Trường Đại học Khoa học Malaysia - Universiti teknologi Malaysia",
          "IELTS 7.0"
        ]
      }
```

In `locales/en.json`:
```json
      "achievement": {
        "kicker": "#CERTIFICATE",
        "heading": "Notable Achievements",
        "checklist": [
          "Top 5 featured UI Artists by UIPEEPS COMMUNITY (2025)",
          "MVP Award at Gameloft Hall of Fame (2023)",
          "Top 10 featured animators of the week by Lottieflies (2020)",
          "Hit video animation maker: MỘT ĐÊM SAY (X) - THỊNH SUY reached ~50M views (2018)"
        ],
        "photoCaption": "Reward Gameloft Hall of Fame 2023"
      },
      "teachingCert": {
        "kicker": "#CERTIFICATE",
        "heading": "Teaching Qualification",
        "checklist": [
          "Graduated with a Bachelor of Arts in TESOL, verified by AUN-QA (ASEAN University Network - Quality Assurance) - Ho Chi Minh City University of Technology and Education.",
          "Teaching practicum in Malaysia - Universiti Teknologi Malaysia",
          "IELTS 7.0"
        ]
      }
```

- [ ] **Step 4: Create `templates/sections/instructor-achievement.html`**

```html
<section class="certificate" id="instructor-achievement">
  <div class="container certificate__content">
    <div class="certificate__left">
      <p class="certificate__kicker"><%= t.instructor.achievement.kicker %></p>
      <h2 class="certificate__heading"><%= t.instructor.achievement.heading %></h2>
      <ul class="certificate__checklist">
        <% t.instructor.achievement.checklist.forEach(function(item) { %>
          <li class="certificate__check-item">
            <span class="certificate__check-icon">✓</span>
            <span><%= item %></span>
          </li>
        <% }); %>
      </ul>
    </div>
    <div class="certificate__right">
      <img src="/src/assets/instructor/achievement-certificate.jpg" alt="<%= t.instructor.achievement.photoCaption %>" width="600" height="600">
    </div>
  </div>
</section>
```

- [ ] **Step 5: Create `templates/sections/instructor-teaching-cert.html`**

```html
<section class="certificate certificate--reverse" id="instructor-teaching-cert">
  <div class="container certificate__content">
    <div class="certificate__left">
      <p class="certificate__kicker"><%= t.instructor.teachingCert.kicker %></p>
      <h2 class="certificate__heading"><%= t.instructor.teachingCert.heading %></h2>
      <ul class="certificate__checklist">
        <% t.instructor.teachingCert.checklist.forEach(function(item) { %>
          <li class="certificate__check-item">
            <span class="certificate__check-icon">✓</span>
            <span><%= item %></span>
          </li>
        <% }); %>
      </ul>
    </div>
    <div class="certificate__right">
      <img src="/src/assets/instructor/teaching-certificate.jpg" alt="<%= t.instructor.teachingCert.heading %>" width="433" height="612">
    </div>
  </div>
</section>
```

- [ ] **Step 6: Include both in `templates/instructor.html`**

Change:
```html
    <%- include('sections/instructor-photo-banner.html') %>
    <%- include('sections/enrollment.html') %>
```
to:
```html
    <%- include('sections/instructor-photo-banner.html') %>
    <%- include('sections/instructor-achievement.html') %>
    <%- include('sections/instructor-teaching-cert.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 7: Append the reverse modifier as CSS section 17 to `src/style.css`**

```css

/* -------------------------------------------------------------
 * 17. INSTRUCTOR CERTIFICATE — REVERSE MODIFIER
 * (reuses the existing .certificate component from section 6)
 * ------------------------------------------------------------- */
@media (min-width: 1025px) {
  .certificate--reverse .certificate__content {
    flex-direction: row-reverse;
  }
}
```

- [ ] **Step 8: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add templates/sections/instructor-achievement.html templates/sections/instructor-teaching-cert.html templates/instructor.html locales/vi.json locales/en.json src/style.css test/build.test.mjs
git commit -m "Add instructor achievement and teaching certificate sections"
```

---

### Task 7: Instructor talks (speaker) section

**Files:**
- Create: `templates/sections/instructor-talks.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `src/style.css` (append section 18)
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `t.instructor.teachingCert` block from Task 6 (sibling addition).
- Produces: `t.instructor.talks.{kicker,heading,entries[]}` (3 entries: index 0 is the featured talk, indices 1–2 are the two-column row); `id="instructor-talks"`; CSS classes `.instructor-talks*`.

- [ ] **Step 1: Write the failing test**

```javascript
test('instructor talks renders all 3 speaking engagements', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-talks"') && vi.includes('Diễn giả'), 'vi talks section missing');
  assert.ok(vi.includes('Howard Le Talkshow') && vi.includes('Real to Realm Workshop') && vi.includes('Figma Slides, Draw, Site'), 'vi talk entries missing');
  assert.ok(en.includes('Speaker'), 'en talks heading missing');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL.

- [ ] **Step 3: Add `t.instructor.talks` to both locale files**

Entries are identical in both locale files (source content is already in English). In `locales/vi.json`, inside `t.instructor`, add as a sibling of `teachingCert`:
```json
      "talks": {
        "kicker": "#Work experience",
        "heading": "Diễn giả",
        "entries": [
          { "title": "Howard Le Talkshow: From Product Designer to game UI Design", "meta": "Online Event hosted by Howard Le • 28/2/2026", "body": "A deep-dive talkshow on the real journey of becoming a Game UI Designer, from personal experiences and industry insights to collaboration mindset, Game UI thinking, and the truth about salary & hiring expectations.", "tags": ["Online Event", "Talkshow", "Game UI/UX", "Career"] },
          { "title": "Real to Realm Workshop", "meta": "University of Science, Vietnam National University Ho Chi Minh City • 28/12/2025", "body": "A hands-on workshop introducing game UI/UX fundamentals and guiding students from traditional design thinking to immersive, interactive game experiences.", "tags": ["Workshop", "Game UI/UX", "Education", "Hands-on"] },
          { "title": "Creativity with Figma Slides, Draw, Site & Buzz", "meta": "Friend of Figma HCM • 28/6/2025", "body": "A practical talk on applying Figma Draw to Game UI design, showcasing real-world workflows for building immersive player interfaces.", "tags": ["Virtual Event", "Figma", "Game UI/UX", "Workflow"] }
        ]
      }
```

In `locales/en.json`, identical except `"heading": "Speaker"`.

- [ ] **Step 4: Create `templates/sections/instructor-talks.html`**

```html
<section class="instructor-talks" id="instructor-talks">
  <div class="container">
    <div class="instructor-talks__header">
      <p class="instructor-talks__kicker"><%= t.instructor.talks.kicker %></p>
      <h2 class="instructor-talks__heading"><%= t.instructor.talks.heading %></h2>
    </div>

    <% var featured = t.instructor.talks.entries[0]; %>
    <div class="instructor-talks__featured">
      <div class="instructor-talks__card">
        <img src="/src/assets/instructor/talk-01.jpg" alt="<%= featured.title %>" width="1408" height="387">
        <p class="instructor-talks__title"><%= featured.title %></p>
        <p class="instructor-talks__meta"><%= featured.meta %></p>
        <p class="instructor-talks__body"><%= featured.body %></p>
        <div class="instructor-talks__tags">
          <% featured.tags.forEach(function(tag) { %>
            <span class="instructor-talks__tag"><%= tag %></span>
          <% }); %>
        </div>
      </div>
    </div>

    <div class="instructor-talks__grid">
      <% [t.instructor.talks.entries[1], t.instructor.talks.entries[2]].forEach(function(talk, i) { %>
        <div class="instructor-talks__card">
          <img src="/src/assets/instructor/talk-<%= String(i + 2).padStart(2, '0') %>.jpg" alt="<%= talk.title %>" width="688" height="387">
          <p class="instructor-talks__title"><%= talk.title %></p>
          <p class="instructor-talks__meta"><%= talk.meta %></p>
          <p class="instructor-talks__body"><%= talk.body %></p>
          <div class="instructor-talks__tags">
            <% talk.tags.forEach(function(tag) { %>
              <span class="instructor-talks__tag"><%= tag %></span>
            <% }); %>
          </div>
        </div>
      <% }); %>
    </div>
  </div>
</section>
```

- [ ] **Step 5: Include it in `templates/instructor.html`**

Change:
```html
    <%- include('sections/instructor-teaching-cert.html') %>
    <%- include('sections/enrollment.html') %>
```
to:
```html
    <%- include('sections/instructor-teaching-cert.html') %>
    <%- include('sections/instructor-talks.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 6: Append CSS section 18 to `src/style.css`**

```css

/* -------------------------------------------------------------
 * 18. INSTRUCTOR TALKS
 * ------------------------------------------------------------- */
.instructor-talks {
  background: var(--color-bg-alt);
  padding-block: var(--space-section);
}

.instructor-talks__header {
  margin-bottom: 2rem;
}

.instructor-talks__kicker {
  color: var(--color-accent-2);
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.instructor-talks__heading {
  font-style: italic;
  font-size: var(--fs-h2);
  color: #111111;
  margin-block: 0.5rem;
}

.instructor-talks__featured {
  padding-block: 2rem;
  border-top: 1px solid var(--color-border);
}

.instructor-talks__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3rem;
  border-top: 1px solid var(--color-border);
  padding-top: 2rem;
}

.instructor-talks__grid .instructor-talks__card:first-child {
  border-right: 1px solid var(--color-border);
  padding-right: 3rem;
}

.instructor-talks__card img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  margin-bottom: 1rem;
}

.instructor-talks__title {
  font-family: var(--font-display);
  font-style: italic;
  font-size: 2rem;
  color: #111111;
  margin-bottom: 0.5rem;
}

.instructor-talks__meta {
  color: var(--color-accent-2);
  font-size: 1rem;
  margin-bottom: 1rem;
}

.instructor-talks__body {
  font-size: 1rem;
  line-height: 1.6;
  color: var(--color-text-muted);
  margin-bottom: 1rem;
}

.instructor-talks__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.instructor-talks__tag {
  background: var(--color-accent-2);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 999px;
  padding: 0.375rem 0.75rem;
}
```

- [ ] **Step 7: Add responsive override**

In `src/style.css`, inside the existing `@media (max-width: 640px)` block (section 13), add:
```css
  .instructor-talks__grid {
    grid-template-columns: 1fr;
  }

  .instructor-talks__grid .instructor-talks__card:first-child {
    border-right: none;
    padding-right: 0;
  }
```

- [ ] **Step 8: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add templates/sections/instructor-talks.html templates/instructor.html locales/vi.json locales/en.json src/style.css test/build.test.mjs
git commit -m "Add instructor speaker talks section"
```

---

### Task 8: Instructor community section

**Files:**
- Create: `templates/sections/instructor-community.html`
- Modify: `templates/instructor.html`
- Modify: `locales/vi.json`, `locales/en.json`
- Modify: `test/build.test.mjs`

**Interfaces:**
- Consumes: `t.instructor.talks` block from Task 7 (sibling addition); reuses `.certificate` classes (no new CSS needed — same component family as Task 6).
- Produces: `t.instructor.community.{kicker,heading,body,checklist[],cta}`; `id="instructor-community"`.

- [ ] **Step 1: Write the failing test**

```javascript
test('instructor community section renders', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-community"') && vi.includes('Xây Dựng Cộng đồng Game UIUX Vietnam') && vi.includes('500+ thành viên'), 'vi community section missing content');
  assert.ok(en.includes("Building Vietnam's Game UI/UX Community") && en.includes('500+ active members'), 'en community section missing content');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL.

- [ ] **Step 3: Add `t.instructor.community` to both locale files**

In `locales/vi.json`, inside `t.instructor`, add as a sibling of `talks`:
```json
      "community": {
        "kicker": "#Cộng Đồng Game UIUX Việt Nam",
        "heading": "Xây Dựng Cộng đồng Game UIUX Vietnam",
        "body": "Một tổ chức phi lợi nhuận hướng đến trao quyền cho thế hệ nhà thiết kế game tiếp theo thông qua việc chia sẻ tài nguyên và mentorship.",
        "checklist": ["Thành lập ngày 2/10/2025", "Người sáng lập & Quản trị viên: Thalia Tran", "500+ thành viên hoạt động trong 2 tháng"],
        "cta": "Tham gia cộng đồng Game UIUX Việt Nam →"
      }
```

In `locales/en.json`:
```json
      "community": {
        "kicker": "#Vietnam Game UI/UX Community",
        "heading": "Building Vietnam's Game UI/UX Community",
        "body": "A non-profit organization dedicated to empowering the next generation of game designers through resource sharing and mentorship.",
        "checklist": ["Established Oct 2, 2025", "Founder & Admin: Thalia Tran", "500+ active members in 2 months"],
        "cta": "Join The Vietnam Game UI/UX Community →"
      }
```

- [ ] **Step 4: Create `templates/sections/instructor-community.html`**

```html
<section class="certificate" id="instructor-community">
  <div class="container certificate__content">
    <div class="certificate__left">
      <p class="certificate__kicker"><%= t.instructor.community.kicker %></p>
      <h2 class="certificate__heading"><%= t.instructor.community.heading %></h2>
      <p class="certificate__body"><%= t.instructor.community.body %></p>
      <ul class="certificate__checklist">
        <% t.instructor.community.checklist.forEach(function(item) { %>
          <li class="certificate__check-item">
            <span class="certificate__check-icon">✓</span>
            <span><%= item %></span>
          </li>
        <% }); %>
      </ul>
      <a href="#" class="certificate__cta"><%= t.instructor.community.cta %></a>
    </div>
    <div class="certificate__right">
      <img src="/src/assets/instructor/community-banner.jpg" alt="<%= t.instructor.community.heading %>" width="1166" height="512">
    </div>
  </div>
</section>
```

- [ ] **Step 5: Include it in `templates/instructor.html`**

Change:
```html
    <%- include('sections/instructor-talks.html') %>
    <%- include('sections/enrollment.html') %>
```
to:
```html
    <%- include('sections/instructor-talks.html') %>
    <%- include('sections/instructor-community.html') %>
    <%- include('sections/enrollment.html') %>
```

- [ ] **Step 6: Run test to verify it passes**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add templates/sections/instructor-community.html templates/instructor.html locales/vi.json locales/en.json test/build.test.mjs
git commit -m "Add instructor community section"
```

---

### Task 9: Full build verification and manual QA

**Files:**
- None created/modified (verification only), unless issues are found — in that case, fix them in the relevant file from Tasks 1–8.

**Interfaces:**
- Consumes: everything from Tasks 1–8.

- [ ] **Step 1: Run the full test suite**

```bash
npm test
```

Expected: all tests PASS (existing landing-page tests + all new instructor-page tests).

- [ ] **Step 2: Run the production build**

```bash
npm run build
```

Expected: exits 0, produces `dist/index.html`, `dist/en/index.html`, `dist/instructor.html`, `dist/en/instructor.html`.

```bash
ls dist/ dist/en/
```

Expected: all 4 files listed.

- [ ] **Step 3: Start the dev server and visually verify**

```bash
npm run dev
```

In a browser, open `http://localhost:3000/instructor.html` and `http://localhost:3000/en/instructor.html`. Check:
- All 7 new sections render in order: hero → experience (7 entries + video card) → photo banner → achievement (photo right) → teaching cert (photo left, mirrored) → talks (1 featured + 2 side-by-side) → community → enrollment → contact → footer.
- Navbar shows "Về Giảng Viên" / "About The Instructor" as the active link on this page, and it's a normal (non-active) link on `/` and `/en/`.
- Clicking "Trang Chủ" / "Home" from the instructor page navigates to `/` (or `/en/`); clicking "Khóa Học" / "Courses" navigates to `/#syllabus`.
- The language switcher toggles between `/instructor.html` and `/en/instructor.html` (not back to the homepage).
- Resize to tablet (≤1024px) and mobile (≤640px) widths — grids collapse to 1–2 columns, no horizontal overflow, mobile nav toggle still works.
- All 9 images load (no broken image icons).

- [ ] **Step 4: Stop the dev server**

Press `Ctrl+C` in the terminal running `npm run dev`.

- [ ] **Step 5: Fix any visual issues found**

If any section looks wrong, fix the relevant CSS in `src/style.css` or markup in the corresponding `templates/sections/instructor-*.html` file, re-run `npm test`, and commit the fix with a message like `Fix instructor <section> visual issue: <description>`.

- [ ] **Step 6: Final commit (only if Step 5 produced changes)**

```bash
git add -A
git commit -m "Fix instructor page visual issues found during manual QA"
```

## Self-Review Notes

- **Spec coverage:** all 7 new sections, reused enrollment/contact/footer, navbar link, page-aware lang switcher, asset download, and locale additions from the design spec each map to a task above.
- **Placeholder scan:** no TBD/TODO; the two `href="#"` CTAs are an intentional, spec-approved final state, not placeholders for later plan work.
- **Type/name consistency:** `t.instructor.<section>` naming, `.instructor-<section>__*` CSS naming, and `id="instructor-<section>"` are used consistently from Task 3 through Task 8; `.certificate`/`.certificate--reverse` reuse is called out explicitly in Tasks 6 and 8 so the implementer doesn't invent a parallel class family.
