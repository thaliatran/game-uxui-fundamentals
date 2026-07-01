# Contact Form Subscription Endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the existing contact form to POST real submissions to the Cloudflare Worker subscription endpoint, with loading and error states, instead of the current client-side mock.

**Architecture:** Static EJS templates (`templates/sections/*.html`) are compiled by `compile.js` into `index.html` / `en/index.html`, driven by `locales/vi.json` / `locales/en.json`. Behavior lives in plain vanilla JS in `src/main.js`, wired up via `DOMContentLoaded`. This plan adds two new locale strings, one new markup element, one new CSS rule, and replaces the existing mock submit handler in `main.js` with a real `fetch()` call.

**Tech Stack:** EJS templating, vanilla JS (no framework), Node's built-in `node:test` runner for build tests, Vite for dev/build.

## Global Constraints

- Endpoint: `POST https://subscription-courses.gamegabyte.com`, JSON body `{ "name": ..., "email": ..., "message": ... }`, header `Content-Type: application/json` (from spec).
- On failure: show error message, do **not** reset the form (from spec).
- On success: existing behavior preserved — reset form, show `#contact-success` (from spec).
- Submit button must disable and show a "submitting" label while the request is in flight, and always restore afterward regardless of outcome (from spec).
- Both `locales/en.json` and `locales/vi.json` must stay structurally in sync (existing project invariant, enforced by `test/build.test.mjs`).

---

### Task 1: Locale strings, markup, and styling for error/loading states

**Files:**
- Modify: `locales/vi.json` (inside `t.contact.form`, after `"successMessage"` key, around line 162)
- Modify: `locales/en.json` (matching `t.contact.form` block — inspect file for exact line, same key ordering as `vi.json`)
- Modify: `templates/sections/contact.html:37` (after the `contact__success` `<p>`)
- Modify: `src/style.css` (after `.contact__success` rule, around line 1005)
- Test: `test/build.test.mjs` (extend existing file)

**Interfaces:**
- Consumes: none (first task).
- Produces: locale keys `t.contact.form.submitting` and `t.contact.form.errorMessage` (both locales), markup element `#contact-error` with class `contact__error` (initially `hidden`), CSS class `.contact__error`. Task 2 will read/toggle `#contact-error` and use these locale strings via the button's own text swap (JS-side, not template-side, for `submitting`).

- [ ] **Step 1: Add locale keys to `locales/vi.json`**

In `locales/vi.json`, inside the `contact.form` object (currently ends at line 162 with `"successMessage": "..."`), add two keys after it:

```json
        "successMessage": "Cảm ơn bạn! Tin nhắn đã được gửi thành công.",
        "submitting": "Đang gửi...",
        "errorMessage": "Có lỗi xảy ra, vui lòng thử lại."
```

(Keep the trailing structure — `}` closing `form`, `}` closing `contact` — unchanged.)

- [ ] **Step 2: Add matching locale keys to `locales/en.json`**

Find the equivalent `contact.form.successMessage` entry in `locales/en.json` and add the same two keys immediately after it, translated to English, e.g.:

```json
        "successMessage": "Thank you! Your message has been sent successfully.",
        "submitting": "Sending...",
        "errorMessage": "Something went wrong, please try again."
```

Use whatever the existing `successMessage` value in `en.json` actually says as your guide for tone — do not invent new phrasing style.

- [ ] **Step 3: Add the error element to `templates/sections/contact.html`**

Change:

```html
      <button type="submit" class="contact__submit"><%= t.contact.form.submit %></button>
      <p class="contact__success" id="contact-success" hidden><%= t.contact.form.successMessage %></p>
    </form>
```

to:

```html
      <button type="submit" class="contact__submit"><%= t.contact.form.submit %></button>
      <p class="contact__success" id="contact-success" hidden><%= t.contact.form.successMessage %></p>
      <p class="contact__error" id="contact-error" hidden><%= t.contact.form.errorMessage %></p>
    </form>
```

- [ ] **Step 4: Add `.contact__error` styling to `src/style.css`**

After the existing rule:

```css
.contact__success {
  color: var(--color-accent-2);
  font-size: 0.9375rem;
}
```

add:

```css
.contact__error {
  color: #d92d20;
  font-size: 0.9375rem;
}
```

- [ ] **Step 5: Write failing build tests for the new markup/locale wiring**

Add to `test/build.test.mjs`, after the existing `test('hreflang alternates present in both locales', ...)` block:

```js
test('contact form error element present in both locales', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('id="contact-error"'), 'vi missing #contact-error');
  assert.ok(en.includes('id="contact-error"'), 'en missing #contact-error');
});

test('contact form error message text renders (not literal key)', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('Có lỗi xảy ra'), 'vi missing errorMessage text');
  assert.ok(en.includes('Something went wrong'), 'en missing errorMessage text');
});
```

- [ ] **Step 6: Run the tests to verify they fail before the markup/locale changes are compiled**

This step only makes sense if Steps 1-4 haven't been applied yet. Since this plan has you write markup and tests together in this task, instead run the tests now (after Steps 1-4) to confirm they pass — there is no separate "red" state to observe here because the deliverable is static template content, not logic. Skip ahead to Step 7.

- [ ] **Step 7: Run the build tests**

Run: `npm test`
Expected: all tests pass, including the two new ones. If the English error text assertion fails because your actual `en.json` copy differs from "Something went wrong", update the assertion in the test to match whatever exact string you wrote in Step 2 — the test must assert your real copy, not a guess.

- [ ] **Step 8: Commit**

```bash
git add locales/vi.json locales/en.json templates/sections/contact.html src/style.css test/build.test.mjs
git commit -m "feat: add error/loading state markup, locale strings, and styling for contact form"
```

---

### Task 2: Wire real fetch submission with loading and error handling in `src/main.js`

**Files:**
- Modify: `src/main.js:76-87` (the "5. Contact form submission mock" block)

**Interfaces:**
- Consumes: `#contact-form`, `#contact-success` (existing), `#contact-error` (new, from Task 1), the submit `<button>` inside `#contact-form` (selector: `contactForm.querySelector('.contact__submit')`).
- Produces: none consumed by later tasks (this is the last task).

- [ ] **Step 1: Make the submitting label locale-aware via a data attribute**

`main.js` is plain JS with no access to the EJS-rendered `t` object at runtime, so the "submitting" label must be passed in via the DOM instead of hardcoded. Update `templates/sections/contact.html`:

Change:

```html
      <button type="submit" class="contact__submit"><%= t.contact.form.submit %></button>
```

to:

```html
      <button type="submit" class="contact__submit" data-submitting-text="<%= t.contact.form.submitting %>"><%= t.contact.form.submit %></button>
```

- [ ] **Step 2: Replace the mock handler with the real submission flow**

Replace this block in `src/main.js`:

```js
  // 5. Contact form submission mock
  const contactForm = document.getElementById('contact-form');
  const successMessage = document.getElementById('contact-success');

  if (contactForm && successMessage) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactForm.reset();
      successMessage.hidden = false;
      successMessage.scrollIntoView({ block: 'nearest' });
    });
  }
```

with:

```js
  // 5. Contact form submission
  const contactForm = document.getElementById('contact-form');
  const successMessage = document.getElementById('contact-success');
  const errorMessage = document.getElementById('contact-error');
  const CONTACT_ENDPOINT = 'https://subscription-courses.gamegabyte.com';

  if (contactForm && successMessage && errorMessage) {
    const submitButton = contactForm.querySelector('.contact__submit');
    const originalButtonText = submitButton ? submitButton.textContent : '';
    const submittingText = submitButton ? submitButton.dataset.submittingText : '';

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
      };

      errorMessage.hidden = true;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = submittingText;
      }

      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        contactForm.reset();
        successMessage.hidden = false;
        successMessage.scrollIntoView({ block: 'nearest' });
      } catch (err) {
        console.error('Contact form submission failed:', err);
        errorMessage.hidden = false;
        errorMessage.scrollIntoView({ block: 'nearest' });
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalButtonText;
        }
      }
    });
  }
```

- [ ] **Step 3: Recompile and manually verify in the browser**

Run: `npm run dev`

In the browser:
1. Open devtools Network tab, submit the contact form with valid name/email/message.
2. Confirm a request fires to `https://subscription-courses.gamegabyte.com` with method POST, header `Content-Type: application/json`, and a JSON body matching the three fields.
3. Confirm the submit button becomes disabled and shows the "submitting" locale text while the request is pending (throttle network to "Slow 3G" in devtools if it resolves too fast to observe).
4. Confirm that whichever outcome occurs (this endpoint may not yet be live — a network failure is an acceptable and expected result of this manual check), the button re-enables and its original label is restored afterward.
5. If the request fails (expected while the Worker isn't live yet): confirm `#contact-error` becomes visible with the correct locale text, and the form fields keep their entered values (not reset).
6. If the request succeeds: confirm `#contact-success` becomes visible and the form fields are cleared.

- [ ] **Step 4: Run the full test suite to confirm no regressions**

Run: `npm test`
Expected: all tests pass (this task doesn't change compiled template test coverage from Task 1, so results should be identical to Task 1's Step 7 run).

- [ ] **Step 5: Commit**

```bash
git add src/main.js templates/sections/contact.html
git commit -m "feat: submit contact form to subscription endpoint with loading and error handling"
```
