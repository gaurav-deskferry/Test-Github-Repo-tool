// UpWatchr website — adapted from Rssly's main.js (theme manager + mobile menu).

// ─── Mobile menu toggle ───
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const hamburger = document.querySelector('.hamburger');

    if (menuToggle && mobileMenu && hamburger) {
        // The language switcher lives in the header bar, not in the menu, so the two can be
        // open at once - and the switcher's list would then land behind the panel. One popover
        // at a time: opening either one closes the other.
        const langSwitchers = document.querySelectorAll('details.lang-switcher');

        const setMenuOpen = open => {
            mobileMenu.classList.toggle('open', open);
            hamburger.classList.toggle('active', open);
            menuToggle.setAttribute('aria-expanded', open);
            if (open) langSwitchers.forEach(d => { d.open = false; });
        };

        menuToggle.addEventListener('click', () => setMenuOpen(!mobileMenu.classList.contains('open')));

        langSwitchers.forEach(d => {
            d.addEventListener('toggle', () => { if (d.open) setMenuOpen(false); });
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
    }
});

// ─── Theme manager ───
class ThemeManager {
    constructor() {
        this.currentTheme = this.getStoredTheme() || this.getSystemTheme();
        this.init();
    }
    init() {
        this.applyTheme(this.currentTheme);
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (!this.getStoredTheme()) this.setTheme(e.matches ? 'dark' : 'light');
        });
    }
    getSystemTheme() { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
    getStoredTheme() { return localStorage.getItem('theme'); }
    setTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme(theme);
        localStorage.setItem('theme', theme);
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    }
    applyTheme(theme) {
        const root = document.documentElement;
        root.classList.remove('light-theme', 'dark-theme');
        root.classList.add(`${theme}-theme`);
        this.updateMetaThemeColor(theme);
    }
    updateMetaThemeColor(theme) {
        const colors = { dark: '#0B0D10', light: '#FFFFFF' };
        // The layout ships a light/dark meta pair scoped by media queries (for the no-JS case).
        // Once JS owns the theme, collapse them: strip media and set all to the active color.
        const metas = document.querySelectorAll('meta[name="theme-color"]');
        if (metas.length) {
            metas.forEach(meta => {
                meta.removeAttribute('media');
                meta.setAttribute('content', colors[theme]);
            });
        } else {
            const meta = document.createElement('meta');
            meta.name = 'theme-color';
            meta.content = colors[theme];
            document.head.appendChild(meta);
        }
    }
    toggle() {
        const next = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(next);
        return next;
    }
    getCurrentTheme() { return this.currentTheme; }
}

function createThemeToggle() {
    const button = document.createElement('button');
    button.className = 'theme-toggle';
    button.setAttribute('aria-label', 'Toggle theme');
    button.setAttribute('title', 'Toggle between light and dark theme');

    const update = () => {
        const dark = window.themeManager.getCurrentTheme() === 'dark';
        button.innerHTML = dark
            ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                 <circle cx="12" cy="12" r="5"/>
                 <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
               </svg>`
            : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                 <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
               </svg>`;
    };
    update();
    button.addEventListener('click', () => { window.themeManager.toggle(); update(); });
    window.addEventListener('themeChanged', update);
    return button;
}

document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
    document.getElementById('theme-toggle-container')?.appendChild(createThemeToggle());
    document.getElementById('theme-toggle-container-mobile')?.appendChild(createThemeToggle());
});

// ─── Mouse-tracked spotlight on cards ───
// Sets --mx/--my CSS variables so .card-spotlight::before can paint a soft radial glow under the cursor.
document.addEventListener('DOMContentLoaded', () => {
    const supportsHover = window.matchMedia('(hover: hover)').matches;
    if (!supportsHover) return;

    document.querySelectorAll('.card-spotlight').forEach(card => {
        card.addEventListener('pointermove', e => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
            card.style.setProperty('--my', (e.clientY - rect.top)  + 'px');
        });
        card.addEventListener('pointerleave', () => {
            card.style.setProperty('--mx', '-200px');
            card.style.setProperty('--my', '-200px');
        });
    });
});

// ─── Scroll reveal ───
// The html.js-reveal gate is set by an inline <head> script (JS + IO + motion allowed),
// which is what lets CSS hide reveal targets before first paint. Elements/groups tagged
// data-reveal / data-reveal-group animate in when scrolled into view; a value of "now"
// (the hero) reveals immediately on load. Group children stagger via --reveal-delay.
document.addEventListener('DOMContentLoaded', () => {
    if (!document.documentElement.classList.contains('js-reveal')) return;

    document.querySelectorAll('[data-reveal-group]').forEach(group => {
        Array.from(group.children).forEach((child, i) => {
            child.style.setProperty('--reveal-delay', Math.min(i * 80, 480) + 'ms');
        });
    });

    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            en.target.classList.add('is-in');
            io.unobserve(en.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('[data-reveal], [data-reveal-group]').forEach(el => {
        if (el.dataset.reveal === 'now' || el.dataset.revealGroup === 'now') {
            el.classList.add('is-in');
        } else {
            io.observe(el);
        }
    });
});

// ─── Nav scrollspy ───
// Highlights the nav link whose section currently crosses the middle of the viewport.
document.addEventListener('DOMContentLoaded', () => {
    if (!('IntersectionObserver' in window)) return;

    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const bySection = new Map();
    links.forEach(link => {
        const section = document.getElementById(link.getAttribute('href').slice(1));
        if (section) bySection.set(section, links.filter(l => l.getAttribute('href') === link.getAttribute('href')));
    });
    if (!bySection.size) return;

    const spy = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            links.forEach(l => l.classList.remove('is-active'));
            bySection.get(en.target).forEach(l => l.classList.add('is-active'));
        });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    bySection.forEach((_, section) => spy.observe(section));
});

// ─── Live demo card ───
// The "Real-time status, no refresh" card demonstrates itself: latencies jitter on each
// check cycle, Staging periodically recovers and drops again (ring flash in the new status
// color), and every cycle pushes a tick into each site's history strip — a miniature of
// the app's uptime heatmap. Runs only while visible. Runs under reduced motion too —
// these are content updates, not motion; CSS disables the flash/pulse animations there.
document.addEventListener('DOMContentLoaded', () => {
    const demo = document.querySelector('.b-hero-visual');
    if (!demo || !('IntersectionObserver' in window)) return;

    const TICKS = 24;
    const rows = Array.from(demo.querySelectorAll('.demo-row')).map(el => ({
        el,
        dot:   el.querySelector('.js-dot'),
        pill:  el.querySelector('.js-pill'),
        code:  el.querySelector('.js-code'),
        ticks: el.querySelector('.js-ticks'),
        base:  parseInt(el.dataset.lat, 10) || 100,
        online: el.dataset.status === 'online',
    }));
    if (!rows.length) return;

    const makeTick = ok => {
        const i = document.createElement('i');
        if (!ok) i.className = 't-off';
        return i;
    };

    // Seed plausible 24-bucket histories: row 1 had one blip, row 2 is clean,
    // the offline row went down a few buckets ago.
    rows.forEach((r, idx) => {
        const blip = r.online && idx === 0 ? 6 + Math.floor(Math.random() * 12) : -1;
        for (let i = 0; i < TICKS; i++) {
            const ok = r.online ? i !== blip : i < TICKS - 4;
            r.ticks.appendChild(makeTick(ok));
        }
    });

    const latency = r => 'HTTP 200 · ' + Math.round(r.base * (0.86 + Math.random() * 0.3)) + ' ms';

    const setStatus = (r, online) => {
        r.online = online;
        r.dot.classList.toggle('dot-online', online);
        r.dot.classList.toggle('dot-offline', !online);
        r.pill.classList.toggle('pill-online', online);
        r.pill.classList.toggle('pill-offline', !online);
        r.pill.textContent = online ? r.pill.dataset.on : r.pill.dataset.off;
        r.el.classList.remove('row-flash-on', 'row-flash-off');
        void r.el.offsetWidth; // restart the flash animation
        r.el.classList.add(online ? 'row-flash-on' : 'row-flash-off');
    };

    const flappy = rows.find(r => !r.online);
    let cycle = 0;

    const step = () => {
        if (document.hidden) return;
        cycle++;
        // Staging narrative: down 5 cycles, recovers for 4, drops again.
        if (flappy) {
            const shouldBeOnline = cycle % 9 >= 5;
            if (shouldBeOnline !== flappy.online) setStatus(flappy, shouldBeOnline);
        }
        rows.forEach(r => {
            r.code.textContent = r.online ? latency(r) : 'HTTP 503 · —';
            r.ticks.appendChild(makeTick(r.online));
            while (r.ticks.children.length > TICKS) r.ticks.removeChild(r.ticks.firstChild);
        });
    };

    let timer = null;
    new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting && !timer) timer = setInterval(step, 2400);
            else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
        });
    }, { threshold: 0.3 }).observe(demo);
});

// ─── Lightbox for .hero-shot screenshots ───
// Clicking a screenshot opens the currently-visible (theme-matched) image in a fullscreen overlay.
// Close on click anywhere, Esc, or the X button.
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.hero-shot').forEach(shot => {
        shot.setAttribute('role', 'button');
        shot.setAttribute('tabindex', '0');
        shot.setAttribute('aria-label', 'View screenshot full size');

        const open = () => openLightbox(shot);
        shot.addEventListener('click', open);
        shot.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
    });
});

function openLightbox(shot) {
    // Pick the visible <img> — the other is display:none via theme-img-* rules.
    const imgs = shot.querySelectorAll('img');
    const visible = Array.from(imgs).find(i => i.offsetParent !== null) || imgs[0];
    if (!visible) return;

    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
        '<button class="lightbox-close" type="button" aria-label="Close (Esc)">' +
        '  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '    <path stroke-linecap="round" stroke-linejoin="round" d="M18 6L6 18M6 6l12 12"/>' +
        '  </svg>' +
        '</button>' +
        '<img class="lightbox-img" alt="">';
    const lbImg = overlay.querySelector('.lightbox-img');
    // currentSrc reflects what <picture>/srcset actually chose; fall back to src
    lbImg.src = visible.currentSrc || visible.src;
    lbImg.alt = visible.alt || '';

    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => overlay.classList.add('open'));

    const onKey = e => { if (e.key === 'Escape') close(); };
    function close() {
        overlay.classList.remove('open');
        document.removeEventListener('keydown', onKey);
        setTimeout(() => {
            overlay.remove();
            document.body.style.overflow = prevOverflow;
            shot.focus();
        }, 200);
    }

    overlay.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.lightbox-close').focus();
}
