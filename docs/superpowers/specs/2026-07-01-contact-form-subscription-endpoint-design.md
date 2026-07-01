# Contact Form → Subscription Endpoint Design

## Goal
Wire the existing contact form (`templates/sections/contact.html`, `#contact-form`) to submit real data to the Cloudflare Worker subscription endpoint instead of the current client-side mock.

## Endpoint
`POST https://subscription-courses.gamegabyte.com`

Body (JSON):
```json
{
  "name": "<contact-name value>",
  "email": "<contact-email value>",
  "message": "<contact-message value>"
}
```
Headers: `Content-Type: application/json`

## Behavior

### Submit flow (`src/main.js`)
Replace the current mock handler for `#contact-form`:
1. `e.preventDefault()`.
2. Read form values via `FormData` → build the JSON payload above.
3. Disable the submit button, save its original text, swap it to the "submitting" locale string.
4. `fetch()` the endpoint with the JSON payload.
5. On success (`res.ok`):
   - Hide `#contact-error` if visible.
   - Reset the form.
   - Show `#contact-success` (existing behavior), scroll into view.
6. On failure (network error thrown, or `res.ok === false`):
   - Show `#contact-error` with the error locale string.
   - Do **not** reset the form — user's input is preserved so they can retry.
   - Hide `#contact-success` if visible.
7. In a `finally` block: re-enable the submit button and restore its original text.

### Markup (`templates/sections/contact.html`)
Add an error element alongside the existing success element:
```html
<p class="contact__error" id="contact-error" hidden><%= t.contact.form.errorMessage %></p>
```

### Styling (`src/style.css`)
Add `.contact__error`, visually mirroring `.contact__success` but using an error/warning color instead of the success color.

### Locales (`locales/en.json`, `locales/vi.json`)
Add two keys under `contact.form`:
- `submitting`: button label while the request is in flight (e.g. "Sending..." / "Đang gửi...").
- `errorMessage`: shown on failure (e.g. "Something went wrong, please try again." / "Có lỗi xảy ra, vui lòng thử lại.").

## Out of scope
- No changes to the Cloudflare Worker itself (assumed already deployed and reachable at the given domain).
- No client-side field validation beyond the existing `required`/`type="email"` HTML attributes.
- No retry/backoff logic beyond letting the user manually resubmit.
- The `enrollment` section's CTA (`<a href="#contact">`) is unchanged — it already just scrolls to the contact form.

## Testing
- Manual verification: submit the form with the dev server running, confirm request payload/headers in devtools network tab, confirm success and error UI paths (error path can be forced by temporarily pointing at an unreachable URL or using devtools offline mode).
- No existing automated test coverage for `src/main.js` DOM wiring; none added, consistent with current project test scope (existing `test/` directory does not cover this file — confirm before finalizing).
