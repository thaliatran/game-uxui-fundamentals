/* -------------------------------------------------------------
 * GAMEGABYTE LANDING PAGE INTERACTIONS & ROUTING
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {

  // 1. Language Switcher Routing Handler
  const langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.addEventListener('click', (e) => {
      e.preventDefault();
      const targetLang = langSwitcher.getAttribute('data-target-lang');
      localStorage.setItem('gamegabyte-lang', targetLang);

      const isLocalFile = window.location.protocol === 'file:';
      if (isLocalFile) {
        if (targetLang === 'en') {
          window.location.href = 'en/index.html';
        } else {
          window.location.href = '../index.html';
        }
      } else {
        const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (targetLang === 'en') {
          window.location.href = isDev ? '/en/index.html' : '/en/';
        } else {
          window.location.href = '/';
        }
      }
    });
  }

  // 2. Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.navbar__link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      mobileToggle.classList.toggle('is-open', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        mobileToggle.classList.remove('is-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Navbar solid background on scroll
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const updateNavbarScrolled = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', updateNavbarScrolled, { passive: true });
    updateNavbarScrolled();
  }

  // 4. FAQ accordion — only one item open at a time
  const faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // 5. Contact form submission
  const contactForm = document.getElementById('contact-form');
  const successMessage = document.getElementById('contact-success');
  const errorMessage = document.getElementById('contact-error');
  const CONTACT_ENDPOINT = 'https://gamegabyte-course-subs.nguyenthanhson162001.workers.dev/';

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
});
