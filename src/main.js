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
          // If we are at the root index.html, go to en/index.html
          window.location.href = 'en/index.html';
        } else {
          // If we are at en/index.html, go to ../index.html
          window.location.href = '../index.html';
        }
      } else {
        // Dev server or Production hosting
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
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });
  }

  // 3. Scrollspy - Active Navigation Link Tracking
  const sections = document.querySelectorAll('section[id], header');
  
  const scrollspy = () => {
    const scrollPosition = window.scrollY + 120; // offset for fixed header
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', scrollspy);
  scrollspy(); // Initial trigger

  // 4. Scroll Reveal Animations (IntersectionObserver)
  const animElements = document.querySelectorAll('.animate-on-scroll');
  
  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null, // viewport
      threshold: 0.15, // trigger when 15% visible
      rootMargin: '0px 0px -50px 0px' // adjust activation point
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // Animates only once
        }
      });
    }, observerOptions);

    animElements.forEach(element => {
      observer.observe(element);
    });
  } else {
    // Fallback if browser doesn't support IntersectionObserver
    animElements.forEach(element => {
      element.classList.add('revealed');
    });
  }

  // 5. Contact Form Submission mock
  const contactForm = document.getElementById('contact-form');
  const successCard = document.getElementById('contact-success');
  const submitBtn = document.getElementById('form-submit-btn');

  if (contactForm && successCard && submitBtn) {
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // UI feedback: loading state
      submitBtn.disabled = true;
      if (btnText) btnText.style.display = 'none';
      if (btnLoader) btnLoader.style.display = 'inline-block';
      
      // Simulate API submit delay
      setTimeout(() => {
        // Restore button state
        submitBtn.disabled = false;
        if (btnText) btnText.style.display = 'inline-block';
        if (btnLoader) btnLoader.style.display = 'none';
        
        // Hide form and show success message
        contactForm.style.display = 'none';
        successCard.style.display = 'block';
      }, 1500);
    });
  }
});
