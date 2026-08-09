# Design vs Actual Audit - Gamegabyte Course 09/26

Date: 2026-07-01

## Source

- Design reference: `figma-screenshots/landing-601-259.png`
- Actual reference: `audit/actual-repo-full-1440.png`
- Actual page tested: `http://127.0.0.1:3001/`
- Viewport used: desktop `1440 x 1200`

## Overall Priority

1. Tighten vertical rhythm. The actual page is very tall at `11457px`; several sections have more vertical breathing room than the Figma export, especially hero, syllabus, enrollment, FAQ, and footer.
2. Recreate the design's compact editorial density. The Figma page feels like a composed landing page with shorter bands; the actual implementation often uses larger text, wider gaps, and taller cards.
3. Improve section-to-section proportionality. In Figma, hero, feedback, certificate, gallery, enrollment, FAQ, contact, and footer each have distinct but balanced heights. Actual sections are visually correct in order, but many are scaled up.
4. Match the Figma image crops more closely. Hero and gallery content are present, but crop/framing changes affect first impression and design fidelity.

## Section Audit

### Navbar

- Actual navbar is close in structure, but appears slightly taller and heavier than the Figma reference.
- Logo size should be checked against Figma; actual logo reads a bit more prominent relative to nav text.
- Nav text opacity is close, but spacing between nav items looks slightly wider than the compact design.
- CTA button is correct in lime color, but verify exact height/padding; Figma button appears more compact.

### Hero

- Highest priority section to fix.
- Actual hero height is `1200px` at desktop viewport; Figma hero is a 16:9-style first section and should feel closer to a designed viewport band, not an oversized poster.
- Background image crop differs: actual centers heavily on the foreground character and pushes content lower; Figma shows a wider game scene with the main characters more balanced across the frame.
- Hero content in actual sits too low and feels smaller relative to the large image area.
- The badge in actual is bottom-right and visible, but its position should be moved up/inward to match Figma's tighter lower-right placement.
- Overlay is a bit too dark/muddy in actual; Figma keeps more image detail and color contrast.
- Bullet row is structurally right, but spacing and size should be reduced to match the slimmer Figma row.

### Who Is This For

- Actual section is close in layout: left intro plus four dark cards.
- Actual section height is `1055px`, which feels taller than the Figma band.
- Left column has too much vertical looseness; heading, subtitle, and tool badge should sit more compactly.
- Cards appear taller and more padded than design. Reduce card padding, title size, and body line-height slightly.
- The reassurance line at the bottom is present, but actual has more blank space before and after it.

### Syllabus

- Actual section is much taller at `2314px`; this is one of the main reasons the full page feels elongated.
- Figma's module grid is dense and editorial; actual module cards have too much vertical padding.
- Module title type is likely too large in actual. Reduce title size and tighten line-height to fit the Figma density.
- Module body copy and tags should be more compact; tags in actual are readable but visually heavier than the design.
- Header block spacing before the grid should be reduced.
- Grid row heights should be normalized closer to Figma rather than being driven by generous padding.

### Feedback

- Purple band, content order, screenshot placement, and 100% statistic are generally aligned.
- Actual section height is `917px`; Figma feedback band is more compact.
- Right-side image is smaller relative to the purple band than in Figma. Increase image width or reduce surrounding spacing.
- Left text block has too much spacing between label, heading, body, feature chips, and stat.
- Decorative corner ornaments are present but subtle; verify their position against the Figma corners.

### Certificate

- This is one of the closer sections.
- Actual section height is `727px`, but it still feels slightly airier than Figma.
- Certificate image appears a bit small relative to the right column. Increase image width or reduce container gap.
- Left checklist spacing can be tightened.
- CTA button should be checked for exact padding and width; actual feels slightly heavier.

### Student Work

- Gallery structure matches the design: heading, first grayscale strip, caption, second grayscale strip, closing copy.
- Actual section height is `1716px`; acceptable directionally, but visual density should be checked after other vertical fixes.
- Heading area in actual has more vertical space than Figma.
- Gallery image crops look close, but the rows should align exactly to the Figma width and height ratio.
- Captions should be smaller/lighter to match the subtle Figma captions.

### Enrollment

- Actual enrollment section differs meaningfully from Figma.
- Figma enrollment appears as a compact CTA band with a patterned background and checklist-first emphasis.
- Actual adds large dark cards above the checklist, making the section `1121px` tall and changing the design hierarchy.
- If those cards are not in the Figma node, remove or compress them significantly.
- Reintroduce or strengthen the repeated light pattern background visible in Figma.
- Heading should be placed closer to the checklist and CTA.
- Price/CTA bar is visually strong, but should be aligned to Figma's narrower, cleaner CTA treatment.

### FAQ

- Actual black FAQ band is structurally correct: left intro, right accordion.
- Actual section height is `1067px`; Figma FAQ appears more compact.
- Left column sticky behavior is unnecessary for matching the static Figma look and may affect scroll feel.
- Accordion rows have too much vertical padding. Reduce row padding and font size slightly.
- Gap between left and right columns should be checked; actual feels wide.
- Plus icons are correct in concept, but size/offset should match Figma's small lime marks.

### Contact

- Actual section is close to Figma in layout.
- Actual left heading and form column spacing are slightly too large.
- Form submit button should be narrower and more aligned to the Figma button width.
- Input row spacing and underline opacity should be tuned lighter.
- Contact section should visually bridge into footer with less vertical padding.

### Footer

- Actual footer is taller and darker/heavier than Figma.
- Figma footer wordmark is huge but sits as a low-contrast background element; actual wordmark is present but section spacing makes it feel lower and more separated.
- Reduce top padding and column spacing.
- Footer column text should be smaller/lighter to match Figma.
- Bottom legal row should sit closer to the wordmark.
- Verify gradient: actual footer has a stronger gray-to-black transition than the Figma reference.

## Suggested Fix Order

1. Hero height/crop/content placement.
2. Syllabus vertical density.
3. Enrollment content hierarchy and patterned background.
4. FAQ row padding and section height.
5. Footer spacing and wordmark positioning.
6. Fine-tune navbar, who-is-this-for, feedback, certificate, student-work, and contact.

## Notes

- This audit compares against the local Figma export already committed in `figma-screenshots/`.
- For pixel-level matching, re-export or fetch fresh Figma screenshots for each node listed in `docs/superpowers/plans/2026-07-01-clone-figma-landing.md`, then compare each section at the same desktop width.
