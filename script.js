/* Mindful Growth: small progressive enhancements, no dependencies */

(function () {
  'use strict';

  /* Mobile navigation ---------------------------------------------------- */
  var toggle = document.querySelector('.nav__toggle');
  var nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* Header hairline on scroll ------------------------------------------- */
  var header = document.querySelector('.site-header');

  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Reveal sections as they enter the viewport --------------------------- */
  var reveals = document.querySelectorAll('.reveal');

  if (reveals.length && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Contact form ---------------------------------------------------------
     Submits to Formspree when the form has a real endpoint set in the
     `action` attribute. Until then it falls back to opening the visitor's
     mail client with the message pre-filled, so no enquiry is ever lost. */
  var form = document.querySelector('form[data-contact-form]');

  if (form) {
    var status = form.querySelector('.form__status');
    var endpoint = form.getAttribute('action') || '';

    form.addEventListener('submit', function (e) {
      if (endpoint.indexOf('formspree.io') === -1) {
        e.preventDefault();

        var data = new FormData(form);
        var name = (data.get('name') || '').toString().trim();
        var email = (data.get('email') || '').toString().trim();
        var phone = (data.get('phone') || '').toString().trim();
        var service = (data.get('service') || '').toString().trim();
        var message = (data.get('message') || '').toString().trim();

        var body = [
          'Name: ' + name,
          'Email: ' + email,
          phone ? 'Phone: ' + phone : '',
          service ? 'Enquiry about: ' + service : '',
          '',
          message
        ].filter(Boolean).join('\n');

        var mailto = 'mailto:mindfulgrowthinfo@gmail.com'
          + '?subject=' + encodeURIComponent('Website enquiry' + (name ? ' from ' + name : ''))
          + '&body=' + encodeURIComponent(body);

        window.location.href = mailto;

        if (status) {
          status.textContent = 'Opening your email app. If nothing happens, please email mindfulgrowthinfo@gmail.com directly.';
        }
        return;
      }

      /* Formspree path: submit over fetch so the visitor stays on the page. */
      e.preventDefault();
      if (status) { status.textContent = 'Sending…'; }

      fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) { throw new Error('Request failed'); }
        form.reset();
        if (status) { status.textContent = 'Thank you. Your message has been sent. You will hear back shortly.'; }
      }).catch(function () {
        if (status) {
          status.textContent = 'Something went wrong. Please email mindfulgrowthinfo@gmail.com directly.';
        }
      });
    });
  }
})();
