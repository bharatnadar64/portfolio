/**
 * Bharat Nadar - Developer Portfolio (Vanilla JS, ES6+)
 * Features:
 * - Bright / Dark mode theme toggle with localStorage persistence
 * - Mobile navigation drawer with ARIA accessibility
 * - Scroll spy for active navigation highlighting
 * - IntersectionObserver reveal animations on scroll
 * - Accessible category tabs & project filtering
 * - Scroll progress bar & sticky header states
 * - Mobile sticky action bar
 * - Animated numerical counter on scroll
 * - One-click clipboard email copy with visual toast confirmation
 * - Smooth back-to-top scrolling
 */
document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    root.classList.add('js-loaded');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasIO = 'IntersectionObserver' in window;

    // Dynamic year in footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // -------------------------------------------------------------------------
    // Theme Toggle (Bright Mode Default, Dark Mode Supported)
    // -------------------------------------------------------------------------
    const themeToggles = document.querySelectorAll('#theme-toggle, #mobile-theme-btn');
    const metaThemeColor = document.getElementById('meta-theme-color');

    const updateThemeUI = (isDark) => {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', isDark ? '#090D16' : '#F8FAFC');
        }
        themeToggles.forEach(btn => {
            const nextMode = isDark ? 'bright' : 'dark';
            btn.setAttribute('aria-label', `Switch to ${nextMode} theme`);
            btn.setAttribute('title', `Switch to ${nextMode} theme`);
            const label = btn.querySelector('.theme-btn-label');
            if (label) {
                label.textContent = isDark ? 'Switch to Bright Mode' : 'Switch to Dark Mode';
            }
        });
    };

    // Read initial theme (from inline head script or attribute, default light)
    const initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
    updateThemeUI(initialTheme === 'dark');

    themeToggles.forEach(btn => {
        btn.addEventListener('click', () => {
            const isCurrentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const nextDark = !isCurrentlyDark;
            try {
                localStorage.setItem('theme', nextDark ? 'dark' : 'light');
            } catch (_) {}
            updateThemeUI(nextDark);
        });
    });

    // -------------------------------------------------------------------------
    // Mobile Drawer Navigation
    // -------------------------------------------------------------------------
    const toggle = document.getElementById('mobile-toggle');
    const drawer = document.getElementById('mobile-drawer');

    const setDrawer = (open) => {
        if (!drawer || !toggle) return;
        drawer.classList.toggle('is-active', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        const menu = toggle.querySelector('.icon-menu');
        const close = toggle.querySelector('.icon-close');
        if (menu && close) {
            menu.style.display = open ? 'none' : 'block';
            close.style.display = open ? 'block' : 'none';
        }
        document.body.style.overflow = open ? 'hidden' : '';
    };

    if (toggle && drawer) {
        toggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-active')));
        drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawer.classList.contains('is-active')) {
                setDrawer(false);
                toggle.focus();
            }
        });
        window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
            if (e.matches) setDrawer(false);
        });
    }

    // -------------------------------------------------------------------------
    // Scroll Spy (Desktop Navigation & Mobile Links)
    // -------------------------------------------------------------------------
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    const sections = document.querySelectorAll('main section[id]');

    if (hasIO && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            });
        }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
        sections.forEach(s => spy.observe(s));
    }

    // -------------------------------------------------------------------------
    // Scroll Reveal Animations
    // -------------------------------------------------------------------------
    const reveals = document.querySelectorAll('.reveal-on-scroll');

    if (hasIO && reveals.length) {
        const revealIO = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    obs.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -20px 0px', threshold: 0.05 });

        reveals.forEach(el => {
            // If already in viewport on load, reveal immediately
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('is-revealed');
            } else {
                revealIO.observe(el);
            }
        });
    } else {
        reveals.forEach(el => el.classList.add('is-revealed'));
    }

    // -------------------------------------------------------------------------
    // Project Category Filtering
    // -------------------------------------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card[data-category]');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => {
                const on = b === btn;
                b.classList.toggle('active', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            const value = btn.dataset.filter;
            cards.forEach(card => {
                const show = value === 'all' || card.dataset.category.split(' ').includes(value);
                card.hidden = !show;
                if (show) card.classList.add('is-revealed');
            });
        });
    });

    // -------------------------------------------------------------------------
    // Header Scroll State, Progress Bar & Mobile Sticky Action Bar
    // -------------------------------------------------------------------------
    const header = document.getElementById('site-header');
    const progress = document.getElementById('progress');
    const actionBar = document.getElementById('action-bar');
    const hero = document.getElementById('about');
    const contact = document.getElementById('contact');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (header) {
            header.classList.toggle('is-scrolled', y > 8);
        }
        if (progress && max > 0) {
            progress.style.transform = `scaleX(${Math.min(y / max, 1)})`;
        }
        if (actionBar && hero && contact) {
            const heroBottom = hero.offsetTop + hero.offsetHeight * 0.6;
            const contactTop = contact.offsetTop - window.innerHeight * 0.4;
            actionBar.classList.toggle('is-visible', y > heroBottom && y < contactTop);
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    // -------------------------------------------------------------------------
    // Stat Counters Animation
    // -------------------------------------------------------------------------
    const counters = document.querySelectorAll('[data-count]');

    const format = (el, value) => {
        const dec = parseInt(el.dataset.dec || '0', 10);
        el.textContent = (el.dataset.prefix || '') + value.toFixed(dec) + (el.dataset.suffix || '');
    };

    const runCounter = (el) => {
        const target = parseFloat(el.dataset.count);
        if (isNaN(target)) return;
        if (reduceMotion) return format(el, target);
        const duration = 1200;
        const start = performance.now();
        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            format(el, target * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    if (hasIO && counters.length) {
        const countIO = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        counters.forEach(el => countIO.observe(el));
    } else {
        counters.forEach(el => runCounter(el));
    }

    // -------------------------------------------------------------------------
    // Clipboard Email Copy + Toast
    // -------------------------------------------------------------------------
    const copyBtn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('toast-alert');
    const email = 'bharatnadar64@gmail.com';
    let toastTimer;

    const showToast = (message) => {
        if (!toast) return;
        const msg = toast.querySelector('.toast-message');
        if (msg) msg.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
    };

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            let ok = false;
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(email);
                    ok = true;
                } catch (_) {
                    ok = false;
                }
            }
            if (!ok) {
                try {
                    const ta = document.createElement('textarea');
                    ta.value = email;
                    ta.setAttribute('readonly', '');
                    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
                    document.body.appendChild(ta);
                    ta.select();
                    ok = document.execCommand('copy');
                    document.body.removeChild(ta);
                } catch (_) {
                    ok = false;
                }
            }
            showToast(ok ? 'Email address copied to clipboard!' : `Email: ${email}`);
        });
    }

    // -------------------------------------------------------------------------
    // Interactive Cursor Spotlight (Linear / Vercel style)
    // -------------------------------------------------------------------------
    const spotlightCards = document.querySelectorAll('.card, .project-card, .stat, .contact-card, .skill-card');
    spotlightCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // -------------------------------------------------------------------------
    // Back to Top Button
    // -------------------------------------------------------------------------
    const topBtn = document.getElementById('back-to-top');
    if (topBtn) {
        topBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }
});
