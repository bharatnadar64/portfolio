/**
 * Bharat Nadar - Executive Data & Analytics Portfolio Script
 * Features: Theme toggle, Hiring Lens switcher, Skills filter,
 * Workflow Pattern Explorer + copy, Resume modal, Ctrl+K Command Palette,
 * Mailto inquiry composer, Scroll spy, Progress bar, and Stat counters.
 */
document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js-loaded');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasIO = 'IntersectionObserver' in window;
    const email = 'bharatnadar64@gmail.com';

    // Dynamic year
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Theme toggle (Bright default, Dark mode supported)
    const themeToggles = document.querySelectorAll('#theme-toggle, #mobile-theme-btn');
    const metaThemeColor = document.getElementById('meta-theme-color');

    const updateThemeUI = (isDark) => {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (metaThemeColor) metaThemeColor.setAttribute('content', isDark ? '#0B131E' : '#F4F6F9');
        themeToggles.forEach(btn => {
            const nextMode = isDark ? 'bright' : 'dark';
            btn.setAttribute('aria-label', `Switch to ${nextMode} theme`);
            btn.setAttribute('title', `Switch to ${nextMode} theme`);
            const label = btn.querySelector('.theme-btn-label');
            if (label) label.textContent = isDark ? 'Switch to Bright Mode' : 'Switch to Dark Mode';
        });
    };

    const toggleTheme = () => {
        const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
        try { localStorage.setItem('theme', nextDark ? 'dark' : 'light'); } catch (_) {}
        updateThemeUI(nextDark);
    };

    updateThemeUI((document.documentElement.getAttribute('data-theme') || 'light') === 'dark');
    themeToggles.forEach(btn => btn.addEventListener('click', toggleTheme));

    // Toast notification
    const toast = document.getElementById('toast-alert');
    let toastTimer;
    const showToast = (message) => {
        if (!toast) return;
        const msg = toast.querySelector('.toast-message');
        if (msg) msg.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3000);
    };

    // Clipboard helper
    const copyText = async (text, successMsg) => {
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
            try { await navigator.clipboard.writeText(text); ok = true; } catch (_) { ok = false; }
        }
        if (!ok) {
            try {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
                document.body.appendChild(ta);
                ta.select();
                ok = document.execCommand('copy');
                document.body.removeChild(ta);
            } catch (_) { ok = false; }
        }
        showToast(ok ? successMsg : text);
    };

    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(email, 'Email address copied to clipboard!'));

    // Mobile drawer
    const toggle = document.getElementById('mobile-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const setDrawer = (open) => {
        if (!drawer || !toggle) return;
        drawer.classList.toggle('is-active', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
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
        window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
            if (e.matches) setDrawer(false);
        });
    }

    // Hiring Lens Switcher
    const lensData = {
        analyst: {
            title: 'Data Analyst Focus',
            desc: 'Turning raw operational tables into clean datasets, statistical summaries, and clear answers to business questions using SQL, Python (Pandas/NumPy), and Excel.',
            tags: ['SQL Querying', 'Exploratory Data Analysis', 'Data Cleaning', 'Excel & Python']
        },
        bi: {
            title: 'Business Intelligence & Reporting',
            desc: 'Designing structured star-schema data models, DAX measures, and executive Power BI dashboards that highlight KPIs and variance without visual clutter.',
            tags: ['Microsoft Power BI', 'KPI Design', 'Dashboard Modeling', 'Stakeholder Reporting']
        },
        engineering: {
            title: 'Data Engineering Foundations',
            desc: 'Building reliable data extraction and transformation steps, schema validation checks, and clean relational database structures for downstream analytics.',
            tags: ['ETL Concepts', 'Data Pipelines', 'Database Management', 'Data Warehousing']
        },
        consulting: {
            title: 'Technology Consulting',
            desc: 'Translating stakeholder requirements into measurable analytical objectives, communicating findings clearly, and bridging technical and business teams.',
            tags: ['Business Analysis', 'Problem Decomposition', 'Executive Communication', 'AI-Assisted Analytics']
        }
    };

    const lensTabs = document.querySelectorAll('[data-lens]');
    const lensTitle = document.getElementById('lens-title');
    const lensDesc = document.getElementById('lens-desc');
    const lensTags = document.getElementById('lens-tags');

    lensTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const data = lensData[tab.dataset.lens];
            if (!data) return;
            lensTabs.forEach(t => {
                const on = t === tab;
                t.classList.toggle('active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            if (lensTitle) lensTitle.textContent = data.title;
            if (lensDesc) lensDesc.textContent = data.desc;
            if (lensTags) lensTags.innerHTML = data.tags.map(tag => `<span>${tag}</span>`).join('');
        });
    });

    // Skills category filter
    const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
    const skillCards = document.querySelectorAll('.skill-card[data-skill-cat]');
    skillFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            skillFilterBtns.forEach(b => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            const cat = btn.dataset.skillFilter;
            skillCards.forEach(card => {
                const show = cat === 'all' || card.dataset.skillCat === cat;
                card.hidden = !show;
                if (show) card.classList.add('is-revealed');
            });
        });
    });

    // Analytical Workflow Patterns Switcher
    const workflows = {
        sql: {
            caption: 'Cohort revenue & retention ranking using SQL window functions',
            code: `SELECT\n  region,\n  DATE_TRUNC('month', order_date) AS billing_month,\n  SUM(net_revenue) AS monthly_revenue,\n  RANK() OVER (\n    PARTITION BY DATE_TRUNC('month', order_date)\n    ORDER BY SUM(net_revenue) DESC\n  ) AS region_rank\nFROM fact_orders\nWHERE status = 'completed'\nGROUP BY 1, 2;`
        },
        python: {
            caption: 'Automated data cleaning & deduplication pipeline in Pandas',
            code: `import pandas as pd\n\ndef clean_orders(df: pd.DataFrame) -> pd.DataFrame:\n    return (\n        df.drop_duplicates(subset=["order_id"])\n          .assign(order_date=lambda d: pd.to_datetime(d["order_date"]))\n          .dropna(subset=["customer_id", "net_revenue"])\n          .query("net_revenue > 0")\n    )`
        },
        dax: {
            caption: 'Year-over-Year Revenue Growth % measure in Power BI DAX',
            code: `YoY Revenue Growth % =\nVAR CurrentRev = [Total Net Revenue]\nVAR PriorRev = CALCULATE(\n    [Total Net Revenue],\n    SAMEPERIODLASTYEAR('Calendar'[Date])\n)\nRETURN\nDIVIDE(CurrentRev - PriorRev, PriorRev, BLANK())`
        }
    };

    const wfTabs = document.querySelectorAll('[data-wf]');
    const wfCaption = document.getElementById('wf-caption');
    const wfCode = document.getElementById('wf-code');
    const wfCopyBtn = document.getElementById('wf-copy-btn');

    wfTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const wf = workflows[tab.dataset.wf];
            if (!wf) return;
            wfTabs.forEach(t => {
                const on = t === tab;
                t.classList.toggle('active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            if (wfCaption) wfCaption.textContent = wf.caption;
            if (wfCode) wfCode.textContent = wf.code;
        });
    });

    if (wfCopyBtn && wfCode) {
        wfCopyBtn.addEventListener('click', () => copyText(wfCode.textContent, 'Snippet copied to clipboard!'));
    }

    // Scroll spy
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    const sections = document.querySelectorAll('main section[id]');
    if (hasIO && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
            });
        }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
        sections.forEach(s => spy.observe(s));
    }

    // Scroll reveal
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
            if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-revealed');
            else revealIO.observe(el);
        });
    } else {
        reveals.forEach(el => el.classList.add('is-revealed'));
    }

    // Header scroll, progress bar, and mobile action bar
    const header = document.getElementById('site-header');
    const progress = document.getElementById('progress');
    const actionBar = document.getElementById('action-bar');
    const hero = document.getElementById('top');
    const contact = document.getElementById('contact');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (header) header.classList.toggle('is-scrolled', y > 8);
        if (progress && max > 0) progress.style.transform = `scaleX(${Math.min(y / max, 1)})`;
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

    // Stat counters
    const counters = document.querySelectorAll('[data-count]');
    const format = (el, value) => {
        const dec = parseInt(el.dataset.dec || '0', 10);
        el.textContent = (el.dataset.prefix || '') + value.toFixed(dec) + (el.dataset.suffix || '');
    };
    const runCounter = (el) => {
        const target = parseFloat(el.dataset.count);
        if (isNaN(target)) return;
        if (reduceMotion) return format(el, target);
        const duration = 900;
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

    // Resume Modal & Command Palette
    const resumeModal = document.getElementById('resume-modal');
    const closeResumeBtn = document.getElementById('close-resume-modal');
    const openResumeBtns = document.querySelectorAll('#hero-resume-btn, #nav-resume-btn');

    const cmdModal = document.getElementById('cmd-modal');
    const cmdTrigger = document.getElementById('cmd-trigger');
    const closeCmdBtn = document.getElementById('close-cmd-modal');

    const setModal = (modal, open, focusTarget) => {
        if (!modal) return;
        modal.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
        if (open && focusTarget) focusTarget.focus();
    };

    openResumeBtns.forEach(btn => btn.addEventListener('click', () => setModal(resumeModal, true, closeResumeBtn)));
    if (closeResumeBtn) closeResumeBtn.addEventListener('click', () => setModal(resumeModal, false));
    if (resumeModal) {
        resumeModal.addEventListener('click', (e) => { if (e.target === resumeModal) setModal(resumeModal, false); });
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', () => setModal(cmdModal, true, closeCmdBtn));
    if (closeCmdBtn) closeCmdBtn.addEventListener('click', () => setModal(cmdModal, false));
    if (cmdModal) {
        cmdModal.addEventListener('click', (e) => { if (e.target === cmdModal) setModal(cmdModal, false); });
        cmdModal.querySelectorAll('.cmd-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.cmd;
                setModal(cmdModal, false);
                if (action === 'resume') setModal(resumeModal, true, closeResumeBtn);
                else if (action === 'copy-email') copyText(email, 'Email address copied to clipboard!');
                else if (action === 'theme') toggleTheme();
            });
        });
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (cmdModal) setModal(cmdModal, cmdModal.hidden, closeCmdBtn);
        } else if (e.key === 'Escape') {
            if (drawer && drawer.classList.contains('is-active')) setDrawer(false);
            if (resumeModal && !resumeModal.hidden) setModal(resumeModal, false);
            if (cmdModal && !cmdModal.hidden) setModal(cmdModal, false);
        }
    });

    // Static quick-inquiry mailto composer
    const inquiryForm = document.getElementById('inquiry-form');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = (document.getElementById('inq-name')?.value || '').trim();
            const subject = (document.getElementById('inq-subject')?.value || '').trim();
            const msg = (document.getElementById('inq-message')?.value || '').trim();
            const fullSubject = encodeURIComponent(subject ? `${subject} — ${name}` : `Portfolio Inquiry from ${name}`);
            const fullBody = encodeURIComponent(`Hi Bharat,\n\n${msg}\n\nBest,\n${name}`);
            window.location.href = `mailto:${email}?subject=${fullSubject}&body=${fullBody}`;
        });
    }

    // Back to top
    const topBtn = document.getElementById('back-to-top');
    if (topBtn) {
        topBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }
});
