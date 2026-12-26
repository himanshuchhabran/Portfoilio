/* form.js — contact form validation + submit handling */

document.addEventListener('DOMContentLoaded', () => {
  const form     = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const EMAIL = 'himanshuchhabra4321@gmail.com';
  const ENDPOINT = 'https://api.web3forms.com/submit';
  // Web3Forms access key. It is public by design: it can only send mail to its owner.
  const ACCESS_KEY = '4fad8a99-d001-48fa-8045-df6a3ca9d76c';

  /* ── Helpers ──────────────────────────────────── */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function showError(msg) {
    feedback.className = 'form-feedback error';
    feedback.innerHTML = '&#10005; ' + msg;
  }

  function showSuccess() {
    feedback.className = 'form-feedback success';
    feedback.textContent = 'Message sent. Thank you, I will reply by email.';
  }

  // Keeps what the visitor typed and offers email as a way out
  function showSendFailed(mailto) {
    feedback.className = 'form-feedback error';
    feedback.textContent = 'Your message could not be sent. Please try again, or ';
    const link = document.createElement('a');
    link.href = mailto;
    link.textContent = 'send it by email';
    feedback.append(link, '.');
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
  form.addEventListener('submit', async (e) => {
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

    const subject = serviceEl.selectedOptions[0].textContent + ' - from ' + name;
    const mailto =
      'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(
        (message + '\n\n' + name + '\n' + email).replace(/\r?\n/g, '\r\n')
      );

    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;
    feedback.className = 'form-feedback';
    feedback.textContent = '';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: subject,
          from_name: 'Portfolio contact form',
          name: name,
          email: email,
          topic: serviceEl.selectedOptions[0].textContent,
          message: message,
          botcheck: form.querySelector('#botcheck').checked,
        }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error('Form service rejected the message');
      showSuccess();
      form.reset();
    } catch (err) {
      showSendFailed(mailto);
    } finally {
      clearTimeout(timer);
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});
