// Vamsi Remodelling Ltd: page interactions
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduce ? 'auto' : 'smooth';

  // ---------- mobile nav ----------
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const setNav = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  if (nav && toggle) {
    toggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
    nav.querySelectorAll('.nav__menu a').forEach((a) => a.addEventListener('click', () => setNav(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
    });
  }

  // ---------- nav stays pinned at the top while scrolling ----------
  if (nav) {
    const spacer = document.createElement('div');
    spacer.className = 'nav-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    nav.after(spacer);
    let stuck = false;
    const sync = () => {
      const anchor = stuck ? spacer : nav;
      const should = anchor.getBoundingClientRect().top < 12;
      if (should !== stuck) {
        if (should) spacer.style.setProperty('--nav-h', nav.offsetHeight + 'px');
        stuck = should;
        nav.classList.toggle('is-stuck', should);
      }
      document.documentElement.style.scrollPaddingTop = (nav.offsetHeight + 24) + 'px';
    };
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', () => {
      if (stuck) spacer.style.setProperty('--nav-h', nav.offsetHeight + 'px');
      sync();
    });
    sync();
  }

  // ---------- hero photo carousel (manual only, no autoplay) ----------
  const slides = [...document.querySelectorAll('.hero__slide')];
  let current = 0;
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
  };
  document.querySelector('[data-hero="prev"]')?.addEventListener('click', () => show(current - 1));
  document.querySelector('[data-hero="next"]')?.addEventListener('click', () => show(current + 1));

  // ---------- services carousel: centred cards, starts on the second ----------
  const track = document.getElementById('services-track');
  const prev = document.querySelector('[data-scroll="prev"]');
  const next = document.querySelector('[data-scroll="next"]');
  if (track && prev && next) {
    const cards = [...track.children];
    const centreOn = (card, how) => {
      track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2, behavior: how });
    };
    const activeIndex = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, dist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      return best;
    };
    const update = () => {
      const i = activeIndex();
      prev.disabled = i === 0;
      next.disabled = i === cards.length - 1;
    };
    prev.addEventListener('click', () => centreOn(cards[Math.max(0, activeIndex() - 1)], behavior));
    next.addEventListener('click', () => centreOn(cards[Math.min(cards.length - 1, activeIndex() + 1)], behavior));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    if (cards[1]) centreOn(cards[1], 'auto');
    update();
  }

  // ---------- before / after slider ----------
  document.querySelectorAll('.ba').forEach((ba) => {
    const range = ba.querySelector('.ba__range');
    if (!range) return;
    const set = () => {
      ba.style.setProperty('--pos', range.value + '%');
      range.setAttribute('aria-valuetext', `${range.value}% before photo shown`);
    };
    range.addEventListener('input', set);
    set();
  });

  // ---------- quote dialog ----------
  const dialog = document.getElementById('quote');
  const form = document.getElementById('quote-form');
  let opener = null;
  const openQuote = (e) => {
    e.preventDefault();
    setNav(false);
    opener = e.currentTarget;
    try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
    form.querySelector('.form__fields:not([hidden]) input')?.focus();
  };
  const closeQuote = () => {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  };
  document.querySelectorAll('[data-open-quote]').forEach((el) => el.addEventListener('click', openQuote));
  dialog.querySelectorAll('[data-close-quote]').forEach((el) => el.addEventListener('click', closeQuote));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeQuote(); }); // click on backdrop
  dialog.addEventListener('close', () => opener?.focus());

  // ---------- quote form validation ----------
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Enter your full name.',
    phone: (v) => /^[+\d][\d\s()-]{8,}$/.test(v.trim()) || 'Enter a phone number we can call, for example 07700 900123.',
    postcode: (v) => /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()) || 'Enter a UK postcode, for example TW3 1AB.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter an email address like name@example.com.',
  };
  const check = (input) => {
    const result = rules[input.name](input.value);
    const err = document.getElementById(input.id + '-err');
    if (result === true) {
      input.removeAttribute('aria-invalid');
      err.textContent = '';
      return true;
    }
    input.setAttribute('aria-invalid', 'true');
    err.textContent = result;
    return false;
  };

  // Validate on blur, but not when the blur comes from pressing Submit:
  // an error appearing mid-click would push the button down and the click would miss.
  const submitBtn = form.querySelector('button[type="submit"]');
  let pressingSubmit = false;
  submitBtn.addEventListener('pointerdown', () => { pressingSubmit = true; });
  document.addEventListener('pointerup', () => setTimeout(() => { pressingSubmit = false; }, 0));
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', (e) => {
      if (pressingSubmit || e.relatedTarget === submitBtn) return;
      if (input.value) check(input);
    });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid')) check(input); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const invalid = Object.keys(rules).map((n) => form.elements[n]).filter((i) => !check(i));
    if (invalid.length) { invalid[0].focus(); return; }

    // TODO: send the data to your inbox or CRM here (e.g. fetch() to a form service).
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    setTimeout(() => {
      form.querySelector('.form__fields').hidden = true;
      const ok = document.getElementById('form-success');
      ok.hidden = false;
      ok.focus();
    }, 600);
  });
})();
