/* ============================================================
   Saleh Muamar — interactions
   No dependencies. Everything degrades to static HTML.
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced = () => reduceMotion.matches;

  /* ---------------------------------------------------------
     1. Header state + scroll progress
  --------------------------------------------------------- */
  const header = $('#header');
  const progressBar = $('#progressBar');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      header.classList.toggle('is-stuck', y > 24);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + '%';

      updateActiveSection(y);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     2. Nav pill + active section
  --------------------------------------------------------- */
  const nav = $('.nav');
  const navPill = $('#navPill');
  const navLinks = $$('[data-nav]');
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function movePill(link) {
    if (!link || !navPill || !nav) return;
    const navBox = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    const left = box.left - navBox.left - nav.clientLeft;
    navPill.style.width = box.width + 'px';
    navPill.style.height = box.height + 'px';
    navPill.style.top = (box.top - navBox.top - nav.clientTop) + 'px';
    navPill.style.transform = `translateX(${left}px)`;
    navPill.style.opacity = '1';
  }

  function setActive(link) {
    navLinks.forEach(a => a.classList.toggle('is-active', a === link));
    if (link) movePill(link);
  }

  function updateActiveSection(y) {
    if (!sections.length) return;

    // Nothing is "current" while the hero owns the viewport.
    if (y < 160) {
      navLinks.forEach(a => a.classList.remove('is-active'));
      if (navPill) {
        navPill.style.opacity = '0';
        navPill.style.width = '0px';
      }
      return;
    }

    const offset = (header?.offsetHeight || 72) + 120;
    let current = sections[0];
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= offset) current = sec;
    }
    const link = navLinks.find(a => a.getAttribute('href') === '#' + current.id);
    if (link && !link.classList.contains('is-active')) setActive(link);
  }

  window.addEventListener('resize', () => {
    const active = navLinks.find(a => a.classList.contains('is-active'));
    if (active) movePill(active);
  });

  /* ---------------------------------------------------------
     3. Reveal on scroll
  --------------------------------------------------------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------
     4. Counters
  --------------------------------------------------------- */
  function runCounters() {
    if (prefersReduced()) return;
    $$('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      if (!Number.isFinite(target)) return;
      const dur = 1200;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  setTimeout(runCounters, 700);

  /* ---------------------------------------------------------
     5. Pointer spotlight (fine pointers only)
  --------------------------------------------------------- */
  const spotlight = $('.spotlight');
  if (spotlight && window.matchMedia('(pointer: fine)').matches && !prefersReduced()) {
    let raf = null;
    window.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mx', e.clientX + 'px');
        document.documentElement.style.setProperty('--my', e.clientY + 'px');
        spotlight.classList.add('is-on');
        raf = null;
      });
    }, { passive: true });
    document.addEventListener('pointerleave', () => spotlight.classList.remove('is-on'));
  }

  /* ---------------------------------------------------------
     6. Magnetic buttons
  --------------------------------------------------------- */
  if (window.matchMedia('(pointer: fine)').matches && !prefersReduced()) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        el.style.transform = `translate(${dx * 5}px, ${dy * 4}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     7. Subtle 3D tilt
  --------------------------------------------------------- */
  if (window.matchMedia('(pointer: fine)').matches && !prefersReduced()) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-dy * 4).toFixed(2)}deg) rotateY(${(dx * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     8. Project screenshot switcher
  --------------------------------------------------------- */
  const shotBtns = $$('[data-shot]');
  const shots = $$('.shot-frame img');

  shotBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.shot);
      shotBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      shots.forEach((img, idx) => img.classList.toggle('is-active', idx === i));
    });
  });

  /* ---------------------------------------------------------
      8b. Screenshot lightbox
  --------------------------------------------------------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxClose = $('#lightboxClose');
  let lightboxLast = null;

  function openLightbox(img) {
    if (!lightbox || !img) return;
    lightboxLast = document.activeElement;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || 'Taskly screenshot';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lightboxLast && typeof lightboxLast.focus === 'function') {
      lightboxLast.focus({ preventScroll: true });
    }
  }

  $('.shot-frame')?.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (img) openLightbox(img);
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxImg || e.target === lightboxClose) {
      closeLightbox();
    }
  });

  /* ---------------------------------------------------------
     9. Mobile menu
  --------------------------------------------------------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  const mainEl = $('#main');

  function closeMenu() {
    if (!mobileMenu || mobileMenu.hidden) return;
    mobileMenu.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
    if (mainEl) mainEl.inert = false;
    setTimeout(() => { mobileMenu.hidden = true; }, 240);
  }

  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.hidden = false;
    document.body.style.overflow = 'hidden';
    if (mainEl) mainEl.inert = true;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    requestAnimationFrame(() => {
      mobileMenu.classList.add('is-open');
      $('a', mobileMenu)?.focus({ preventScroll: true });
    });
  }

  menuBtn?.addEventListener('click', () => {
    menuBtn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------------------------------------------------------
     10. Toast
  --------------------------------------------------------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
  }

  /* ---------------------------------------------------------
     11. Copy email
  --------------------------------------------------------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch { return false; }
    }
  }

  $('#copyEmail')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const email = btn.dataset.email || 'salehmuammr30@gmail.com';
    const ok = await copyText(email);
    showToast(ok ? 'Email copied — talk soon.' : `Couldn't copy. Address: ${email}`);
  });

  /* ---------------------------------------------------------
     12. Command palette
  --------------------------------------------------------- */
  const palette = $('#palette');
  const paletteInput = $('#paletteInput');
  const paletteList = $('#paletteList');
  const paletteBtn = $('#paletteBtn');
  let lastFocused = null;
  let items = [];
  let index = 0;

  const ICONS = {
    section: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H5.5A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M9 7h8v8"/></svg>'
  };

  const commands = [
    { label: 'Go to Work',        hint: 'Section', icon: ICONS.section, run: () => goTo('#work') },
    { label: 'Go to Stack',       hint: 'Section', icon: ICONS.section, run: () => goTo('#stack') },
    { label: 'Go to Process',      hint: 'Section', icon: ICONS.section, run: () => goTo('#experience') },
    { label: 'Go to About',       hint: 'Section', icon: ICONS.section, run: () => goTo('#about') },
    { label: 'Go to Contact',     hint: 'Section', icon: ICONS.section, run: () => goTo('#contact') },
    { label: 'Copy email address', hint: 'salehmuammr30@gmail.com', icon: ICONS.copy, run: async () => {
        const ok = await copyText('salehmuammr30@gmail.com');
        showToast(ok ? 'Email copied — talk soon.' : 'Copy failed — salehmuammr30@gmail.com');
      } },
    { label: 'Send an email',     hint: 'mailto', icon: ICONS.mail, run: () => { window.location.href = 'mailto:salehmuammr30@gmail.com?subject=Project%20enquiry'; } },
    { label: 'Call me',           hint: '+962 78 041 6659', icon: ICONS.mail, run: () => { window.location.href = 'tel:+962780416659'; } },
    { label: 'WhatsApp me',       hint: 'wa.me', icon: ICONS.mail, run: () => window.open('https://wa.me/962780416659', '_blank', 'noopener') },
    { label: 'LinkedIn profile',  hint: 'opens ↗', icon: ICONS.external, run: () => window.open('https://www.linkedin.com/in/saleh-muamar', '_blank', 'noopener') },
    { label: 'Taskly — demo video', hint: 'YouTube ↗', icon: ICONS.external, run: () => window.open('https://www.youtube.com/watch?v=WTpwOrH1K-0', '_blank', 'noopener') },
    { label: 'Taskly — source code', hint: 'GitHub ↗', icon: ICONS.external, run: () => window.open('https://github.com/salehmuamar/taskly', '_blank', 'noopener') },
    { label: 'Download CV',       hint: 'DOCX ↓', icon: ICONS.copy, run: () => {
        const a = document.createElement('a');
        a.href = 'assets/cv/Saleh_Muamar_Developer.docx';
        a.download = 'Saleh_Muamar_Developer.docx';
        a.click();
      } },
    { label: 'GitHub profile',    hint: 'opens ↗', icon: ICONS.external, run: () => window.open('https://github.com/salehmuamar', '_blank', 'noopener') }
  ];

  const paletteOpen = () => !!palette && !palette.hidden;

  function goTo(hash) {
    closePalette();
    const target = document.querySelector(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
  }

  function renderList(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = commands.filter(c => c.label.toLowerCase().includes(q));
    items = filtered;
    index = 0;
    paletteList.innerHTML = '';

    if (!filtered.length) {
      const li = document.createElement('li');
      li.className = 'palette-item is-empty';
      li.textContent = 'Nothing matches — try “work” or “email”.';
      paletteList.appendChild(li);
      paletteInput.setAttribute('aria-activedescendant', '');
      return;
    }

    filtered.forEach((cmd, i) => {
      const li = document.createElement('li');
      li.className = 'palette-item';
      li.id = 'palette-item-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === 0));
      li.innerHTML = `<span class="pi-ico" aria-hidden="true">${cmd.icon}</span>
                      <span class="pi-label">${cmd.label}</span>
                      <span class="pi-hint">${cmd.hint}</span>`;
      li.addEventListener('click', () => runCommand(cmd));
      li.addEventListener('pointermove', () => setIndex(i, false));
      paletteList.appendChild(li);
    });
    setIndex(0, false);
  }

  function setIndex(i, scroll = true) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    $$('.palette-item', paletteList).forEach((el, n) => {
      el.setAttribute('aria-selected', String(n === index));
    });
    paletteInput.setAttribute('aria-activedescendant', 'palette-item-' + index);
    if (scroll) {
      $('.palette-item[aria-selected="true"]', paletteList)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }

  function runCommand(cmd) {
    closePalette();
    // let the palette close before acting
    setTimeout(() => cmd.run(), 40);
  }

  function openPalette() {
    if (!palette) return;
    lastFocused = document.activeElement;
    palette.hidden = false;
    document.body.style.overflow = 'hidden';
    if (mainEl) mainEl.inert = true;
    paletteInput.value = '';
    renderList('');
    requestAnimationFrame(() => paletteInput.focus());
  }

  function closePalette() {
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    document.body.style.overflow = '';
    if (mainEl) mainEl.inert = false;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  paletteBtn?.addEventListener('click', openPalette);
  paletteInput?.addEventListener('input', (e) => renderList(e.target.value));
  $$('[data-close-palette]').forEach(el => el.addEventListener('click', closePalette));

  paletteInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex(index + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex(index - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = items[index];
      if (cmd) runCommand(cmd);
    }
  });

  document.addEventListener('keydown', (e) => {
    const isMac = navigator.platform.toLowerCase().includes('mac');
    const mod = isMac ? e.metaKey : e.ctrlKey;
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');

    if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      paletteOpen() ? closePalette() : openPalette();
    }
    if (e.key === '/' && !typing && !paletteOpen()) {
      e.preventDefault();
      openPalette();
    }
    if (e.key === 'Escape') {
      closePalette();
      closeMenu();
      closeLightbox();
    }
    // keep focus inside the palette
    if (e.key === 'Tab' && paletteOpen()) {
      const focusables = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', palette)
        .filter(el => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------
     13. Local time (Amman)
  --------------------------------------------------------- */
  const timeEl = $('#localTime');
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hour12: false
  });
  function tickClock() {
    if (!timeEl) return;
    timeEl.textContent = `${timeFmt.format(new Date())} Amman`;
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------------------------------------------------------
     14. Footer year
  --------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     15. Reduced-motion live switch
  --------------------------------------------------------- */
  reduceMotion.addEventListener?.('change', () => {
    if (prefersReduced()) {
      $$('[data-reveal]').forEach(el => el.classList.add('is-in'));
      spotlight?.classList.remove('is-on');
    }
  });
})();
