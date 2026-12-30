import { submitContact } from '../api.js';
import { showToast } from '../utils/dom.js';

/**
 * Wires the contact form to POST /api/contact with accessible feedback.
 */
export function initContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const feedback = document.getElementById('formFeedback');
  if (!form || !submitBtn || !feedback) return;

  const originalLabel = submitBtn.innerHTML;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    feedback.textContent = '';
    feedback.className = 'form-feedback';

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim()
    };

    if (payload.name.length < 2) {
      feedback.textContent = 'Please enter your name.';
      feedback.classList.add('is-error');
      form.name.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      feedback.textContent = 'Please enter a valid email address.';
      feedback.classList.add('is-error');
      form.email.focus();
      return;
    }

    if (payload.message.length < 10) {
      feedback.textContent = 'Please write at least 10 characters.';
      feedback.classList.add('is-error');
      form.message.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Transmitting...';

    try {
      const res = await submitContact(payload);
      feedback.textContent = res.message || 'Signal received.';
      feedback.classList.add('is-success');
      showToast('Message transmitted');
      form.reset();
    } catch (err) {
      feedback.textContent = err.message || 'Could not send message. Please try again.';
      feedback.classList.add('is-error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  });
}
