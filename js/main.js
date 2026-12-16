
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  const progress = document.querySelector('.scroll-progress');
  const backTop = document.querySelector('.back-top');
  const menuBtn = document.querySelector('.menu-toggle');
  const panel = document.querySelector('.mobile-panel');
  const closePanel = document.querySelector('.close-panel');
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    nav && nav.classList.toggle('scrolled', y > 20);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${h > 0 ? (y / h) * 100 : 0}%`;
    }
    backTop && backTop.classList.toggle('show', y > 520);
    const mcta = document.querySelector('.mobile-cta');
    mcta && mcta.classList.toggle('show', y > 280);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive:true });

  const setMenu = (open) => {
    if (!panel) return;
    panel.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    document.body.classList.toggle('menu-open', open);
    menuBtn && menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn && menuBtn.addEventListener('click', () => setMenu(true));
  closePanel && closePanel.addEventListener('click', () => setMenu(false));
  panel && panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 1024) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
  }), { threshold:.12, rootMargin:'0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target; cio.unobserve(el);
    const target = parseFloat(el.dataset.count || '0'); const suffix = el.dataset.suffix || '';
    const duration = 1400; const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / duration, 1); const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold:.55 });
  counters.forEach(el => cio.observe(el));

  document.querySelectorAll('.faq-q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item'); const was = item.classList.contains('active');
    document.querySelectorAll('.faq-item.active').forEach(i => i.classList.remove('active'));
    if (!was) item.classList.add('active');
  }));

  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5; const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  document.querySelectorAll('form[data-demo]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.innerHTML = 'Enviado'; btn.disabled = true; }
    form.classList.add('sent');
    setTimeout(() => { if (btn) { btn.innerHTML = old; btn.disabled = false; } form.reset(); form.classList.remove('sent'); }, 1800);
  }));

  backTop && backTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
});

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    const old = btn.innerHTML;
    btn.innerHTML = 'Copiado';
    setTimeout(() => btn.innerHTML = old, 1400);
  } catch (err) {
    window.prompt('Copia el enlace:', btn.dataset.copy);
  }
});
