# Scroll Reveal Animation Design

## Goal
When the user scrolls down the landing page, each main section should "rise up" into view (fade + translate) the first time it enters the viewport, instead of appearing instantly. Purely a visual polish feature — no new dependencies, no template changes.

## Scope
Targets, selected at runtime in `src/main.js` via `main > section, #site-footer`:
- hero, who-is-this-for, syllabus, feedback, certificate, student-work, enrollment, faq, contact (all `<section>` children of `<main>`)
- `#site-footer`

Excluded: the fixed `#navbar` header — it's always visible and should not hide/animate.

No template files are edited; the class is added purely by JS at runtime so the feature stays contained to `src/style.css` and `src/main.js`.

## Behavior

### CSS (`src/style.css`)
Add:
```css
.reveal {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
```

### JS (`src/main.js`)
Add a new numbered block after the contact form handler (section 6: "Scroll reveal animation"):

1. Select targets: `document.querySelectorAll('main > section, #site-footer')`.
2. If `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is true, skip entirely — do not add `.reveal` or set up an observer, so content just renders normally (the CSS media query above is a second line of defense, e.g. for a setting change without reload).
3. Otherwise, for each target element: add class `reveal`.
4. Create one `IntersectionObserver` with `{ threshold: 0.15, rootMargin: '0px 0px -10% 0px' }`.
   - On intersect (`entry.isIntersecting`): add `is-visible` to the element, then `observer.unobserve(entry.target)` (reveals once, never re-hides on re-scroll).
5. Observe each target element.

Because the hero section is already in the viewport on initial page load, it will animate in immediately (observer fires on the first frame) rather than waiting for a scroll — expected bonus behavior, no special-casing required.

## Out of scope
- Per-card/child-element stagger animations within a section (only whole-section reveal, per confirmed scope).
- Re-triggering the animation on repeat scroll past a section (once-only, per confirmed behavior).
- Any animation library (AOS, GSAP, etc.) or CSS `animation-timeline: view()` (insufficient cross-browser support today).
- Changes to `tokens.css` — the duration/easing values are specific to this one feature and not reused elsewhere yet.

## Testing
Manual verification via `npm run dev`: scroll through the page and confirm each section rises into view once, hero animates on load, and toggling "reduce motion" in OS/browser settings shows instant content with no animation.
