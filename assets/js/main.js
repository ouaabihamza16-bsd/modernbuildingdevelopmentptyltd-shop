/* Modern Building Development Pty Ltd: site scripts */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  /* ---------- Smooth scroll for in-page links ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute('href');
    if (id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });

    if (history.pushState) history.pushState(null, '', id);

    // Move focus to the target for keyboard and screen reader users
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------- Contact form (not yet connected) ---------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showError(field, message) {
    var error = document.getElementById(field.id + '-error');
    field.setAttribute('aria-invalid', 'true');
    field.classList.add('input-invalid');
    if (error) {
      error.textContent = message;
      error.classList.remove('hidden');
    }
  }

  function clearError(field) {
    var error = document.getElementById(field.id + '-error');
    field.removeAttribute('aria-invalid');
    field.classList.remove('input-invalid');
    if (error) {
      error.textContent = '';
      error.classList.add('hidden');
    }
  }

  function validateField(field) {
    var value = field.value.trim();
    clearError(field);

    if (field.hasAttribute('required') && !value) {
      var label = document.querySelector('label[for="' + field.id + '"]');
      var name = label ? label.childNodes[0].textContent.trim().toLowerCase() : 'this field';
      showError(field, 'Please enter your ' + name + '.');
      return false;
    }

    if (field.type === 'email' && value && !emailPattern.test(value)) {
      showError(field, 'Please enter a valid email address, for example name@domain.com.au.');
      return false;
    }

    return true;
  }

  function setStatus(html, tone) {
    if (!status) return;
    var tones = {
      error: 'rounded-lg border border-[#B42318]/40 bg-[#FEF3F2] p-4 text-[#912018]',
      notice: 'rounded-lg border border-brand-navy/30 bg-brand-light p-4 text-brand-charcoal'
    };
    status.className = 'mt-4 text-sm ' + (tones[tone] || '');
    status.innerHTML = html;
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  if (form) {
    var requiredFields = form.querySelectorAll('[required]');

    requiredFields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (field.value.trim() || field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstInvalid = null;
      requiredFields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        setStatus('Please check the highlighted fields and try again.', 'error');
        firstInvalid.focus();
        return;
      }

      var name = escapeHtml(form.elements.name.value.trim());
      setStatus(
        '<strong>Thanks, ' + name + '. Your message has not been sent.</strong> ' +
        'This form is not yet connected, so nothing was sent to us and nothing has been stored. ' +
        'Your text is still in the form if you would like to copy it. Please contact us by phone or email once those details are shown on this page.',
        'notice'
      );
    });
  }

  /* ---------- Legal modals ---------- */
  var lastTrigger = null;

  function openModal(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
  }

  function closeModal(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach(function (button) {
    button.addEventListener('click', function () {
      lastTrigger = button;
      openModal(document.getElementById(button.getAttribute('data-open-modal')));
    });
  });

  document.querySelectorAll('dialog.legal-modal').forEach(function (dialog) {
    dialog.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(dialog); });
    });

    // Close when clicking the backdrop
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeModal(dialog);
    });

    // Fires for the close button, the backdrop and the Esc key
    dialog.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    });
  });

  // Esc fallback for browsers without native <dialog> support
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('dialog.legal-modal[open]').forEach(function (dialog) {
      if (typeof dialog.close !== 'function') closeModal(dialog);
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
