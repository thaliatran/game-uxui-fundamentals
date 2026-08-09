# AI Agents & Collaboration Matrix 2

This document outlines the specialized AI Agent roles, responsibilities, and workflow guidelines for building and maintaining the **Gamegabyte Campaign (Course-0926) Multi-Language Landing Page**. 

To deliver a premium, lightweight, and SEO-optimized website without the overhead of client-side JS frameworks, a team of virtual agents collaborates across distinct phases.

---

## 👥 AI Agent Team Roles

### 1. Lead Architect & i18n Planner
* **Responsibilities**:
  * Set up the project structure, `package.json`, and Vite build configuration.
  * Define EJS templating rules and split sections (`header`, `hero`, `features`, `about`, `contact`, `footer`).
  * Design the data structure for locales (`locales/vi.json` and `locales/en.json`).
  * Write the `compile.js` static page compiler script.
* **Focus**: Code architecture, build performance, template modularity.

### 2. UI/UX Craftsperson (Styling Agent)
* **Responsibilities**:
  * Create the core design system in `src/style.css` using Vanilla CSS.
  * Design harmonious color palettes (using HSL variables for light and dark modes).
  * Build modern layouts using CSS Flexbox and Grid.
  * Implement micro-animations, glassmorphism, responsive styles, and interactive hover transitions.
* **Focus**: Visual excellence, premium look & feel, user engagement.

### 3. Interaction & Routing Specialist (Vanilla JS Agent)
* **Responsibilities**:
  * Write clean, framework-free client-side JS (`src/main.js`).
  * Implement mobile navigation toggles, smooth scroll indicators, and mock form submit triggers.
  * Implement client-side language detection and automatic URL redirection (`index.html` to `en/index.html`).
  * Manage user preferences bypass via `localStorage` (to prevent redirection loops).
* **Focus**: User experience (UX), script size, redirect reliability.

### 4. QA & Build Engineer (Verification Agent)
* **Responsibilities**:
  * Audit the final bundle using `npm run build`.
  * Ensure `vite-plugin-singlefile` properly inlines all CSS, JS, and small SVGs/images.
  * Validate that the output consists of exactly **two static files**: `dist/index.html` (Vietnamese) and `dist/en/index.html` (English).
  * Verify SEO best practices (correct title tags, meta descriptions, and `<link rel="alternate" hreflang="..." />` tags in both HTML files).
  * Test compatibility under the `file://` protocol (offline testing).
* **Focus**: Bug-free deployment, SEO correctness, bundle size.

---

## 🔄 Development Workflow & Checklist

```mermaid
graph TD
    A[Phase 1: Setup] --> B[Phase 2: Templates & Locales]
    B --> C[Phase 3: CSS & Styling]
    C --> D[Phase 4: Interactions & Redirects]
    D --> E[Phase 5: QA & Build Verify]
```

### [ ] Phase 1: Project Setup & Config
- [ ] Initialize `package.json` with dependencies (`vite`, `vite-plugin-singlefile`, `ejs`).
- [ ] Configure `vite.config.js` with multi-page input configurations.
- [ ] Implement EJS compilation engine (`compile.js`).

### [ ] Phase 2: Content & Templating
- [ ] Create Vietnamese and English translations under `locales/`.
- [ ] Write master page `templates/index.html` with EJS variables.
- [ ] Design and split individual sections (`header`, `hero`, `features`, `about`, `contact`, `footer`).

### [ ] Phase 3: CSS Design System
- [ ] Setup modern typography (Google Fonts - Inter/Outfit).
- [ ] Define light/dark HSL CSS variables.
- [ ] Craft premium styles for all sections with glassmorphism and smooth transitions.

### [ ] Phase 4: Dynamic JS & i18n Routing
- [ ] Write mobile menu toggles and active state tracking.
- [ ] Implement smart language redirection logic in the EJS templates.
- [ ] Store chosen language preferences to localStorage.

### [ ] Phase 5: Verification & Delivery
- [ ] Run `npm run build` to generate final bundles.
- [ ] Inspect pre-rendered HTML for correct title tags, descriptions, and hreflang tags.
- [ ] Verify that files run offline seamlessly.
