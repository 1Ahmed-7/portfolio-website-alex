/**
 * Alex Styles Portfolio — UI/UX Enhancements (Activity 3)
 * Interactions: theme toggle, mobile nav, scroll reveals,
 * active nav links, form validation, counter animation
 */

(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav__toggle');
  const navMenu = document.querySelector('.nav__menu');
  const navLinks = document.querySelectorAll('.nav__link');
  const themeToggle = document.querySelector('.theme-toggle');
  const contactForm = document.getElementById('contact-form');
  const revealElements = document.querySelectorAll('.reveal, .skill-card');
  const statNumbers = document.querySelectorAll('.stat__number');
  const sections = document.querySelectorAll('section[id]');

  /* --- Theme Toggle (UI/UX: user preference persistence) --- */
  function initTheme() {
    const saved = localStorage.getItem('alex-styles-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    } else if (prefersDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('alex-styles-theme', next);
  }

  initTheme();

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  /* --- Mobile Navigation (Responsive UX) --- */
  function closeNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openNav() {
    navToggle.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeNav() : openNav();
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* --- Scroll Header Effect --- */
  function handleScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 20);
    }
    updateActiveNav();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* --- Active Navigation Links (UX: wayfinding) --- */
  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  /* --- Scroll Reveal Animations (UI/UX: progressive disclosure) --- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* --- Counter Animation (UI/UX: engaging micro-interaction) --- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1500;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach((el) => counterObserver.observe(el));

  /* --- Contact Form Validation (UI/UX: clear feedback) --- */
  const validators = {
    name: (value) => {
      if (!value.trim()) return 'Please enter your name.';
      if (value.trim().length < 2) return 'Name must be at least 2 characters.';
      return '';
    },
    email: (value) => {
      if (!value.trim()) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.';
      return '';
    },
    subject: (value) => {
      if (!value.trim()) return 'Please enter a subject.';
      return '';
    },
    message: (value) => {
      if (!value.trim()) return 'Please enter your message.';
      if (value.trim().length < 10) return 'Message must be at least 10 characters.';
      return '';
    },
  };

  function validateField(field) {
    const name = field.name;
    const error = validators[name] ? validators[name](field.value) : '';
    const errorEl = field.parentElement.querySelector('.form-error');

    field.classList.toggle('is-invalid', !!error);
    field.setAttribute('aria-invalid', error ? 'true' : 'false');
    if (errorEl) errorEl.textContent = error;

    return !error;
  }

  if (contactForm) {
    const fields = contactForm.querySelectorAll('input, textarea');
    const successEl = contactForm.querySelector('.form-success');
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    fields.forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) validateField(field);
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      let isValid = true;
      fields.forEach((field) => {
        if (!validateField(field)) isValid = false;
      });

      if (!isValid) {
        const firstInvalid = contactForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
      if (successEl) successEl.textContent = '';

      await new Promise((resolve) => setTimeout(resolve, 1200));

      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      contactForm.reset();
      fields.forEach((f) => f.classList.remove('is-invalid'));

      if (successEl) {
        successEl.textContent = 'Thank you! Your message has been sent successfully.';
      }
    });
  }

  /* --- Smooth anchor offset fix on load --- */
  if (window.location.hash) {
    setTimeout(() => {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }
})();
