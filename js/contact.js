/**
 * MIRELLE – Contact page controller
 * Validates the form and shows feedback. Nothing is sent anywhere (demo).
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.contact = (function () {
  const U = Mirelle.Utils;
  const V = Mirelle.Validators;
  const R = V.rules;

  function openHashFaq() {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target && target.tagName === 'DETAILS') target.open = true;
  }

  function init() {
    const c = Mirelle.config.contact;
    U.qsa('[data-contact-email]').forEach((a) => { a.href = `mailto:${c.email}`; a.textContent = c.email; });
    U.qsa('[data-contact-phone]').forEach((a) => { a.href = `tel:${c.phone.replace(/\s/g, '')}`; a.textContent = c.phone; });
    U.qsa('[data-contact-address]').forEach((el) => { el.textContent = c.address; });
    U.qsa('[data-contact-hours]').forEach((el) => { el.textContent = c.hours; });
    U.qsa('[data-contact-whatsapp]').forEach((a) => { a.href = `https://wa.me/${c.whatsappNumber}?text=${encodeURIComponent('Hello MIRELLE!')}`; });
    U.qsa('[data-social-instagram]').forEach((a) => { a.href = Mirelle.config.social.instagram; });
    U.qsa('[data-social-facebook]').forEach((a) => { a.href = Mirelle.config.social.facebook; });

    const form = U.qs('#contact-form');
    const success = U.qs('#contact-success');
    const ctl = V.attach(form, {
      name: V.chain(R.required('Please enter your full name.'), R.minLength(2, 'Your name looks too short.')),
      email: V.chain(R.required('Please enter your email.'), R.email()),
      subject: R.required('Please choose a subject.'),
      message: V.chain(R.required('Please write a message.'), R.minLength(10, 'Please write at least 10 characters.'))
    }, async (vals) => {
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending…';
      await Mirelle.API.sendContactMessage(vals);
      btn.disabled = false; btn.textContent = 'Send Message';
      form.hidden = true;
      success.hidden = false;
      success.querySelector('[data-name]').textContent = vals.name.split(' ')[0];
      success.focus();
      U.toast('Message received (demo – nothing was sent).');
    });

    U.qs('#contact-again').addEventListener('click', () => {
      ctl.reset();
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });

    const msg = U.qs('#contact-message');
    const counter = U.qs('#message-count');
    msg.addEventListener('input', () => { counter.textContent = `${msg.value.length} / 1000`; });

    openHashFaq();
    window.addEventListener('hashchange', openHashFaq);
  }

  return { init };
})();
