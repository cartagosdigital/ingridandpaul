(() => {
  'use strict';

  /* Mobile menu */
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');
  if (toggle && menu) {
    const setOpen = (open) => toggle.setAttribute('aria-expanded', String(open));
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  /* Countdown to the wedding day */
  const countdown = document.querySelector('[data-date]');
  if (countdown) {
    const [y, m, d] = countdown.dataset.date.split('-').map(Number);
    const now = new Date();
    const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (days >= 0) {
      countdown.textContent = days > 1 ? `Plus que ${days} jours avant le grand jour.`
        : days === 1 ? 'C’est demain\u00a0!' : 'C’est aujourd’hui\u00a0!';
      countdown.hidden = false;
    }
  }

  /* Tabs (things to do) */
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (target === undefined) return;
        e.preventDefault();
        select(tabs[(target + tabs.length) % tabs.length], true);
      });
    });
    select(tabs[0]);
  });

  /* RSVP form */
  const form = document.getElementById('rsvp-form');
  if (!form) return;

  const ifYes = form.querySelector('.if-yes');
  const guests = form.querySelector('.guests');
  const adults = form.elements.adults;
  const status = form.querySelector('.rsvp-form__status');
  const button = form.querySelector('[type="submit"]');
  const thanks = document.getElementById('thanks');

  // One "first and last name" field per adult besides the person answering
  const renderGuests = () => {
    const values = [...guests.querySelectorAll('input')].map((input) => input.value);
    guests.replaceChildren(...Array.from({ length: Number(adults.value) - 1 }, (_, i) => {
      const field = document.createElement('div');
      field.className = 'field';
      field.innerHTML = `<label for="guest-${i + 2}">Prénom et nom de l’adulte ${i + 2}</label>` +
        `<input id="guest-${i + 2}" name="guest" type="text" maxlength="120" required>`;
      field.querySelector('input').value = values[i] || '';
      return field;
    }));
  };

  // Follow-up questions only apply to guests who are coming
  const updateAttendance = () => {
    const yes = form.elements.attending.value === 'oui';
    ifYes.hidden = !yes;
    ifYes.querySelectorAll('input, select, textarea').forEach((el) => { el.disabled = !yes; });
  };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'attending') updateAttendance();
    if (e.target === adults) renderGuests();
  });
  renderGuests();
  updateAttendance();

  const showError = (message) => {
    status.textContent = message;
    status.classList.add('is-error');
    button.disabled = false;
  };

  const showThanks = (name, yes) => {
    thanks.querySelector('.thanks__title').textContent = `Merci, ${name.split(/\s+/)[0]}\u00a0!`;
    thanks.querySelector('.thanks__text').textContent = yes
      ? 'Votre réponse a bien été envoyée. Nous avons hâte de faire la fête avec vous le 7 mai.'
      : 'Votre réponse a bien été envoyée. Vous allez nous manquer, merci de nous avoir prévenus.';
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = data.get('name').trim();
    const yes = data.get('attending') === 'oui';
    const body = new URLSearchParams({ name, attending: data.get('attending'), website: data.get('website') || '' });
    if (yes) {
      body.set('adults', data.get('adults'));
      body.set('guests', data.getAll('guest').map((g) => g.trim()).filter(Boolean).join(' ; '));
      body.set('children', data.get('children'));
      body.set('diet', data.get('diet').trim());
      body.set('song', data.get('song').trim());
    }

    // The Apps Script URL has not been pasted into index.html yet
    if (form.action.includes('COLE_AQUI')) {
      showError('Le formulaire n’est pas encore relié à la feuille de réponses.');
      return;
    }

    button.disabled = true;
    status.classList.remove('is-error');
    status.textContent = 'Envoi en cours…';

    try {
      const res = await fetch(form.action, { method: 'POST', body });
      const result = await res.json().catch(() => ({ ok: res.ok }));
      if (!result.ok) throw new Error('Rejected');
      showThanks(name, yes);
    } catch {
      showError('L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.');
    }
  });
})();
