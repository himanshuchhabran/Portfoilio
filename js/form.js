/* form.js — contact form validation + submit handling */

document.addEventListener('DOMContentLoaded', () => {
  const form     = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  const EMAIL = 'himanshuchhabra4321@gmail.com';

  /* ── Helpers ──────────────────────────────────── */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function showError(msg) {
    feedback.className = 'form-feedback error';
    feedback.innerHTML = '&#10005; ' + msg;
  }

  function showOpened() {
    feedback.className = 'form-feedback success';
    feedback.innerHTML =
      'Your email app should open now. Press send there to deliver the message. ' +
      'If nothing opened, write to <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.';
  }

  /* ── Input focus glow is handled via CSS :focus ─ */

  /* ── Inline field validation on blur ─────────── */
  const fields = form.querySelectorAll('.form-input');
  fields.forEach(field => {
    field.addEventListener('blur', () => {
      if (field.required && !field.value.trim()) {
        field.style.borderColor = '#e11d48';
      } else if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
        field.style.borderColor = '#e11d48';
      } else {
        field.style.borderColor = '';
      }
    });
    field.addEventListener('input', () => {
      field.style.borderColor = '';
    });
  });

  /* ── Submit ───────────────────────────────────── */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = form.querySelector('#name').value.trim();
    const email   = form.querySelector('#email').value.trim();
    const serviceEl = form.querySelector('#service');
    const service = serviceEl.value;
    const message = form.querySelector('#message').value.trim();

    // Validate
    if (!name) { showError('Please enter your name.'); return; }
    if (!email) { showError('Please enter your email.'); return; }
    if (!isValidEmail(email)) { showError('Please enter a valid email address.'); return; }
    if (!service) { showError('Please select a topic.'); return; }
    if (!message) { showError('Please write a message.'); return; }

    // No backend: hand the message to the visitor's email app
    const subject = serviceEl.selectedOptions[0].textContent + ' - from ' + name;
    const body = message + '\n\n' + name + '\n' + email;
    window.location.href =
      'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
    showOpened();
  });
});
