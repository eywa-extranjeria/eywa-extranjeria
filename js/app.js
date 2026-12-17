/* ==========================================================================
   EYWA EXTRANJERÍA · Interacciones 2026
   Un único script compartido por todas las páginas.
   - Menú móvil accesible
   - Cabecera con estado de scroll + barra de progreso
   - Animaciones de aparición (IntersectionObserver)
   - Contadores animados
   - Acordeón FAQ
   - Carrusel de testimonios (scroll-snap + controles)
   - Newsletter con toast de confirmación
   - Copiar enlace, volver arriba, enlaces activos
   ========================================================================== */
(function () {
    'use strict';

    const doc = document;
    const root = doc.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const on = (el, evt, fn, opts) => { if (el) el.addEventListener(evt, fn, opts || false); };
    const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));
    const $ = (sel, ctx) => (ctx || doc).querySelector(sel);

    root.classList.add('js');

    /* ----------------------------------------------------------------------
       1. Toast / notificaciones
       ---------------------------------------------------------------------- */
    let toastTimer = null;
    function showNotification(message) {
        let toast = $('#toast');
        if (!toast) {
            toast = doc.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            doc.body.appendChild(toast);
        }
        toast.textContent = message;
        // Forzar reinicio de la transición
        toast.classList.remove('show');
        void toast.offsetWidth;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    }
    window.showNotification = showNotification;

    /* ----------------------------------------------------------------------
       2. Menú móvil
       ---------------------------------------------------------------------- */
    const menuBtn = $('#menu-btn');
    const mobileMenu = $('#mobile-menu');
    const closeBtn = $('#close-menu');

    function setMenu(open) {
        if (!mobileMenu) return;
        mobileMenu.classList.toggle('active', open);
        mobileMenu.setAttribute('aria-hidden', String(!open));
        doc.body.classList.toggle('menu-open', open);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
        if (open) {
            const firstLink = $('.mobile-menu-link', mobileMenu);
            if (firstLink) setTimeout(() => firstLink.focus({ preventScroll: true }), 260);
        } else if (menuBtn && mobileMenu.contains(doc.activeElement)) {
            menuBtn.focus({ preventScroll: true });
        }
    }

    on(menuBtn, 'click', () => setMenu(!mobileMenu.classList.contains('active')));
    on(closeBtn, 'click', () => setMenu(false));

    if (mobileMenu) {
        on(mobileMenu, 'click', (e) => {
            if (e.target === mobileMenu) setMenu(false);
        });
        $$('a', mobileMenu).forEach((link) => on(link, 'click', () => setMenu(false)));
    }

    on(doc, 'keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('active')) {
            setMenu(false);
        }
    });

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const handleDesktop = (e) => { if (e.matches) setMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', handleDesktop);
    else if (desktopQuery.addListener) desktopQuery.addListener(handleDesktop);
    on(window, 'orientationchange', () => setMenu(false));

    /* ----------------------------------------------------------------------
       3. Cabecera, barra de progreso y botón "volver arriba"
       ---------------------------------------------------------------------- */
    const header = $('#navbar') || $('.site-header');
    const progress = $('#scrollProgress');
    const backToTop = $('#backToTop');
    let lastY = window.scrollY;
    let ticking = false;

    function onScrollFrame() {
        const y = window.scrollY;
        const menuOpen = mobileMenu && mobileMenu.classList.contains('active');

        if (header) {
            header.classList.toggle('scrolled', y > 12);

            // Ocultar cabecera al bajar en móvil, mostrar al subir
            if (!desktopQuery.matches && !menuOpen) {
                if (y > lastY && y > 140) header.classList.add('nav-hidden');
                else header.classList.remove('nav-hidden');
            } else {
                header.classList.remove('nav-hidden');
            }
        }

        if (backToTop) backToTop.classList.toggle('visible', y > 480);

        if (progress) {
            const max = doc.documentElement.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? Math.min(y / max, 1) : 0;
            progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        }

        lastY = y;
        ticking = false;
    }

    on(window, 'scroll', () => {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(onScrollFrame);
        }
    }, { passive: true });
    onScrollFrame();

    on(backToTop, 'click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* ----------------------------------------------------------------------
       4. Animaciones de aparición
       ---------------------------------------------------------------------- */
    const revealEls = $$('.reveal, .reveal-left, .reveal-right');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach((el) => {
            // Lo que ya está en pantalla al cargar se muestra de inmediato
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) {
                el.classList.add('active');
            } else {
                revealObserver.observe(el);
            }
        });
    } else {
        revealEls.forEach((el) => el.classList.add('active'));
    }

    /* ----------------------------------------------------------------------
       5. Contadores animados
       ---------------------------------------------------------------------- */
    const counters = $$('.counter[data-target]');
    function runCounter(el) {
        const target = parseFloat(el.getAttribute('data-target')) || 0;
        const suffix = el.getAttribute('data-suffix') || '';
        const prefix = el.getAttribute('data-prefix') || '';
        const duration = 1900;
        const startTime = performance.now();

        function tick(now) {
            const t = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = prefix + Math.round(target * eased).toLocaleString('es-ES') + suffix;
            if (t < 1) window.requestAnimationFrame(tick);
        }

        if (reduceMotion) {
            el.textContent = prefix + target.toLocaleString('es-ES') + suffix;
        } else {
            window.requestAnimationFrame(tick);
        }
    }

    if (counters.length) {
        if ('IntersectionObserver' in window) {
            const counterObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        runCounter(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.4 });
            counters.forEach((c) => counterObserver.observe(c));
        } else {
            counters.forEach(runCounter);
        }
    }

    /* ----------------------------------------------------------------------
       6. Acordeón FAQ (delegación de eventos, sin onclick en el HTML)
       ---------------------------------------------------------------------- */
    function setFaq(item, open) {
        const btn = $('.faq-question', item);
        const answer = $('.faq-answer', item);
        if (!btn || !answer) return;

        item.classList.toggle('active', open);
        item.dataset.open = String(open);
        btn.setAttribute('aria-expanded', String(open));
        answer.style.maxHeight = open ? answer.scrollHeight + 'px' : '0px';
    }

    const faqItems = $$('.faq-item');
    faqItems.forEach((item, index) => {
        const btn = $('.faq-question', item);
        const answer = $('.faq-answer', item);
        if (!btn || !answer) return;

        const answerId = answer.id || 'faq-answer-' + (index + 1);
        answer.id = answerId;
        btn.setAttribute('aria-controls', answerId);
        const open = item.classList.contains('active');
        item.dataset.open = String(open);
        btn.setAttribute('aria-expanded', String(open));
        if (open) answer.style.maxHeight = answer.scrollHeight + 'px';

        on(btn, 'click', () => {
            const isOpen = item.dataset.open === 'true';
            faqItems.forEach((other) => { if (other !== item) setFaq(other, false); });
            setFaq(item, !isOpen);
        });
    });

    // Recalcular alturas abiertas si cambia el tamaño de la ventana
    let resizeTimer = null;
    on(window, 'resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            faqItems.forEach((item) => {
                if (item.dataset.open === 'true') setFaq(item, true);
            });
        }, 150);
    });

    /* ----------------------------------------------------------------------
       7. Carrusel de testimonios
       ---------------------------------------------------------------------- */
    $$('[data-slider]').forEach((slider) => {
        const track = $('.testimonial-slider', slider) || slider.querySelector('.testimonial-slider');
        if (!track) return;

        const prev = $('[data-slider-prev]', slider);
        const next = $('[data-slider-next]', slider);
        const dotsWrap = $('[data-slider-dots]', slider);
        const cards = $$('.testimonial-card', track);
        if (!cards.length) return;

        let dots = [];

        function step() {
            const card = cards[0];
            const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 18;
            return card.getBoundingClientRect().width + gap;
        }

        function perView() {
            return Math.max(1, Math.round(track.clientWidth / Math.max(step(), 1)));
        }

        function pageCount() {
            return Math.max(1, Math.ceil(cards.length / perView()));
        }

        function buildDots() {
            if (!dotsWrap) return;
            dotsWrap.innerHTML = '';
            dots = [];
            const total = pageCount();
            for (let i = 0; i < total; i++) {
                const dot = doc.createElement('button');
                dot.type = 'button';
                dot.className = 'slider-dot';
                dot.setAttribute('aria-label', 'Ir a la página ' + (i + 1) + ' de testimonios');
                on(dot, 'click', () => {
                    track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
                });
                dotsWrap.appendChild(dot);
                dots.push(dot);
            }
        }

        function update() {
            const max = track.scrollWidth - track.clientWidth;
            const x = track.scrollLeft;
            if (prev) prev.disabled = x <= 4;
            if (next) next.disabled = x >= max - 4;

            const total = dots.length;
            if (total) {
                const idx = max > 0 ? Math.min(total - 1, Math.round((x / max) * (total - 1))) : 0;
                dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
            }
        }

        function scrollByPage(dir) {
            track.scrollBy({ left: dir * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
        }

        on(prev, 'click', () => scrollByPage(-1));
        on(next, 'click', () => scrollByPage(1));

        let scrollRaf = null;
        on(track, 'scroll', () => {
            if (scrollRaf) return;
            scrollRaf = window.requestAnimationFrame(() => {
                update();
                scrollRaf = null;
            });
        }, { passive: true });

        // Arrastrar con el ratón en escritorio
        let dragging = false, startX = 0, startScroll = 0, moved = false;
        on(track, 'pointerdown', (e) => {
            if (e.pointerType !== 'mouse') return;
            dragging = true;
            moved = false;
            startX = e.clientX;
            startScroll = track.scrollLeft;
            track.style.scrollBehavior = 'auto';
            track.style.cursor = 'grabbing';
        });
        on(window, 'pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 4) moved = true;
            track.scrollLeft = startScroll - dx;
        });
        on(window, 'pointerup', () => {
            if (!dragging) return;
            dragging = false;
            track.style.scrollBehavior = '';
            track.style.cursor = '';
            if (moved) {
                // Evitar que un arrastre dispare clics en enlaces
                const prevent = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
                track.addEventListener('click', prevent, { capture: true, once: true });
                setTimeout(() => track.removeEventListener('click', prevent, { capture: true }), 60);
            }
        });

        // Navegación con teclado
        on(track, 'keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); scrollByPage(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByPage(-1); }
        });

        let rebuildTimer = null;
        on(window, 'resize', () => {
            clearTimeout(rebuildTimer);
            rebuildTimer = setTimeout(() => { buildDots(); update(); }, 180);
        });

        buildDots();
        update();
    });

    /* ----------------------------------------------------------------------
       8. Newsletter y formularios con toast
       ---------------------------------------------------------------------- */
    $$('form[data-newsletter]').forEach((form) => {
        on(form, 'submit', (e) => {
            e.preventDefault();
            const input = $('input[type="email"]', form);
            if (!input || !input.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
                showNotification('Introduce un email válido para suscribirte.');
                if (input) input.focus();
                return;
            }
            showNotification('¡Gracias por suscribirte! Te mantendremos informado.');
            form.reset();
        });
    });

    $$('form[data-contact-form]').forEach((form) => {
        on(form, 'submit', (e) => {
            e.preventDefault();
            const name = ($('[name="nombre"]', form) || {}).value || '';
            showNotification('¡Gracias' + (name ? ', ' + name.trim().split(' ')[0] : '') + '! Hemos recibido tu mensaje. Te responderemos muy pronto.');
            form.reset();
        });
    });

    /* ----------------------------------------------------------------------
       9. Copiar enlace para compartir
       ---------------------------------------------------------------------- */
    $$('[data-copy-link]').forEach((btn) => {
        on(btn, 'click', async () => {
            const url = window.location.href;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(url);
                } else {
                    const tmp = doc.createElement('textarea');
                    tmp.value = url;
                    tmp.setAttribute('readonly', '');
                    tmp.style.position = 'fixed';
                    tmp.style.opacity = '0';
                    doc.body.appendChild(tmp);
                    tmp.select();
                    doc.execCommand('copy');
                    doc.body.removeChild(tmp);
                }
                showNotification('Enlace copiado al portapapeles');
            } catch (err) {
                showNotification('No se pudo copiar el enlace. Cópialo desde la barra de direcciones.');
            }
        });
    });

    /* ----------------------------------------------------------------------
       10. Enlaces ancla y enlaces vacíos
       ---------------------------------------------------------------------- */
    $$('a[href^="#"]').forEach((anchor) => {
        on(anchor, 'click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') {
                // Enlaces de marcador (p. ej. artículos aún no publicados)
                if (anchor.hasAttribute('data-soon')) {
                    e.preventDefault();
                    showNotification('Este contenido estará disponible muy pronto.');
                } else {
                    e.preventDefault();
                }
                return;
            }
            const target = doc.getElementById(href.slice(1));
            if (!target) return;
            e.preventDefault();
            const headerH = header ? header.offsetHeight : 0;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH - 22;
            window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? 'auto' : 'smooth' });
            history.replaceState(null, '', href);
            setMenu(false);
        });
    });

    /* ----------------------------------------------------------------------
       11. Enlace activo según la página actual (refuerzo)
       ---------------------------------------------------------------------- */
    const path = window.location.pathname.replace(/\\/g, '/');
    $$('.nav-link').forEach((link) => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http')) return;
        const clean = href.replace(/^\.\.\//, '').replace(/^\.\//, '');
        const file = path.split('/').pop() || 'index.html';
        if (clean.split('/').pop() === file) link.classList.add('active');
    });

    /* ----------------------------------------------------------------------
       12. Año dinámico en el pie
       ---------------------------------------------------------------------- */
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
