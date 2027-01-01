document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const $ = s => document.querySelector(s);
    const $$ = s => [...document.querySelectorAll(s)];

    const make = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text !== undefined) el.textContent = text;
        return el;
    };

    const toastEl = $('#toast');
    let toastTimer;
    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
    }

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    // =================== SPLIT HERO HEADING LETTERS ===================
    function splitLetters(node) {
        if (!node) return;
        [...node.childNodes].forEach(n => {
            if (n.nodeType === 3) {
                const raw = n.textContent;
                const trimmed = raw.trim();
                if (!trimmed) return;
                const frag = document.createDocumentFragment();
                [...trimmed].forEach(char => {
                    const span = document.createElement('span');
                    span.className = 'ch';
                    span.textContent = char === ' ' ? '\u00A0' : char;
                    frag.appendChild(span);
                });
                if (/\s$/.test(raw)) frag.appendChild(document.createTextNode(' '));
                n.replaceWith(frag);
            } else if (n.nodeName !== 'BR') {
                splitLetters(n);
            }
        });
    }

    const heroHeading = $('.hero-heading');
    if (heroHeading) splitLetters(heroHeading);

    // =================== TERMINAL TYPING ===================
    function startTypingAnimation() {
        const phrases = [
            'stm32-flash --pwm=50hz --servo=ready',
            'python optimize_logistics.py --live',
            'esp32-telemetry --mqtt=connected',
            'git push origin main --clean-ui',
            'afra@its-surabaya:~$ build --wow'
        ];
        const el = $('#typingText');
        if (!el) return;

        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let pauseMs = 0;

        function tick() {
            const current = phrases[phraseIdx];
            if (pauseMs > 0) {
                pauseMs -= 50;
                setTimeout(tick, 50);
                return;
            }
            if (!isDeleting) {
                el.textContent = current.substring(0, charIdx + 1);
                charIdx++;
                if (charIdx >= current.length) {
                    isDeleting = true;
                    pauseMs = 1750;
                }
                setTimeout(tick, 42 + Math.random() * 32);
            } else {
                el.textContent = current.substring(0, charIdx - 1);
                charIdx--;
                if (charIdx <= 0) {
                    isDeleting = false;
                    phraseIdx = (phraseIdx + 1) % phrases.length;
                }
                setTimeout(tick, 22);
            }
        }
        setTimeout(tick, 300);
    }

    // =================== WOW ROBOT PRELOADER (NO PROGRESS BAR) ===================
    const preloader = $('#preloader');

    function runEntrance() {
        document.body.classList.remove('is-loading');

        if (typeof gsap === 'undefined' || calm) {
            if (preloader) preloader.style.display = 'none';
            startTypingAnimation();
            return;
        }

        const tl = gsap.timeline({
            onComplete: () => {
                if (preloader) preloader.style.display = 'none';
            }
        });

        // 1. Robot drops in with spring bounce & visor power-on
        tl.from('.pl-bot-wrap', {
            y: 80,
            scale: 0.55,
            rotation: -12,
            opacity: 0,
            duration: 0.85,
            ease: 'elastic.out(1, 0.58)'
        })
            // 2. Name words pop energetically
            .to('.pl-word', {
                opacity: 1,
                y: 0,
                rotation: 0,
                duration: 0.55,
                stagger: 0.09,
                ease: 'back.out(1.7)'
            }, '-=0.45')
            // 3. Boot status flashes in
            .to('.pl-status', {
                opacity: 1,
                duration: 0.35,
                ease: 'power2.out'
            }, '-=0.25')
            // 4. Quick robot anticipation squat -> rocket launch up!
            .to('.pl-bot-wrap', {
                y: 16,
                scaleY: 0.9,
                scaleX: 1.06,
                duration: 0.18,
                ease: 'power2.in'
            }, '+=0.32')
            .to('.pl-bot-wrap', {
                y: -260,
                scaleY: 1.15,
                scaleX: 0.9,
                opacity: 0,
                duration: 0.45,
                ease: 'power4.in'
            })
            .to(['.pl-name', '.pl-status', '.pl-radar', '.pl-sparks'], {
                y: -30,
                opacity: 0,
                duration: 0.3,
                ease: 'power2.in'
            }, '-=0.35')
            // 5. Dual colorful curtain wipe reveal
            .to('.pl-curtain-1', {
                y: '0%',
                duration: 0.42,
                ease: 'power4.inOut'
            }, '-=0.18')
            .to('.pl-curtain-2', {
                y: '0%',
                duration: 0.42,
                ease: 'power4.inOut'
            }, '-=0.32')
            .to(preloader, {
                yPercent: -100,
                duration: 0.6,
                ease: 'power4.inOut'
            }, '-=0.12')
            // 6. Hero energetic entrance
            .from('.nav-wrapper', {
                y: -50,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out'
            }, '-=0.35')
            .from('.hero-heading .ch', {
                yPercent: 80,
                rotationX: -75,
                opacity: 0,
                duration: 0.72,
                ease: 'back.out(1.6)',
                stagger: 0.022,
                clearProps: 'transform'
            }, '-=0.45')
            .from('.hero-sub', { y: 24, opacity: 0, duration: 0.55, ease: 'power3.out' }, '-=0.5')
            .from('.hero-cta > a', {
                y: 18,
                scale: 0.92,
                opacity: 0,
                duration: 0.48,
                stagger: 0.08,
                ease: 'back.out(1.4)',
                clearProps: 'transform'
            }, '-=0.4')
            .from('.hero-terminal', { y: 18, opacity: 0, duration: 0.48, ease: 'power3.out' }, '-=0.35')
            .from('.hero-bot-stage', {
                scale: 0.8,
                y: 40,
                opacity: 0,
                duration: 0.75,
                ease: 'back.out(1.3)'
            }, '-=0.65')
            .from('.orbit-chip', {
                scale: 0,
                opacity: 0,
                stagger: 0.07,
                duration: 0.45,
                ease: 'back.out(2)'
            }, '-=0.4');

        startTypingAnimation();
    }

    if (document.readyState === 'complete') {
        runEntrance();
    } else {
        window.addEventListener('load', runEntrance, { once: true });
    }

    // =================== INTERACTIVE HERO ROBOT ===================
    const botBtn = $('#botBtn');
    const botSay = $('#botSay');
    const botMoodTag = $('#botMoodTag');

    const botModes = [
        {
            mood: 'happy',
            tag: 'MODE: HAPPY • KLIK LAGI',
            say: 'Halo! Coba scroll ke Meja Komponen IoT di bawah ya ✨'
        },
        {
            mood: 'boost',
            tag: 'MODE: TURBO BOOST ⚡',
            say: 'THRUSTER MAX! Siap membangun IoT, AI & Web modern 🚀'
        },
        {
            mood: 'scan',
            tag: 'MODE: RADAR SCAN 📡',
            say: 'Scanning kreativitas... Hasil: 100% anti-mainstream!'
        },
        {
            mood: 'normal',
            tag: 'MODE: STANDBY • KLIK ROBOT',
            say: 'Hai! Klik aku kapan saja untuk ganti ekspresi ⚡'
        }
    ];

    let moodIndex = 0;

    if (botBtn && botSay) {
        botBtn.addEventListener('click', () => {
            const next = botModes[moodIndex % botModes.length];
            moodIndex++;

            botBtn.dataset.mood = next.mood;
            botSay.textContent = next.say;
            if (botMoodTag) botMoodTag.textContent = next.tag;

            if (typeof gsap !== 'undefined' && !calm) {
                gsap.fromTo(botBtn, { y: 0, scale: 0.92 }, {
                    y: -18,
                    scale: 1.06,
                    duration: 0.22,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.out'
                });
                gsap.fromTo(botSay, { scale: 0.85, y: 8 }, {
                    scale: 1,
                    y: 0,
                    duration: 0.35,
                    ease: 'back.out(2)'
                });
            }

            if (next.mood === 'boost' && typeof confetti === 'function' && !calm) {
                const r = botBtn.getBoundingClientRect();
                confetti({
                    particleCount: 45,
                    spread: 70,
                    origin: {
                        x: (r.left + r.width / 2) / window.innerWidth,
                        y: (r.top + r.height / 2) / window.innerHeight
                    },
                    colors: ['#2b4eff', '#ff542e', '#c8ff2e', '#ffb800', '#ff2e88'],
                    zIndex: 10000
                });
            }
        });
    }

    // =================== SCROLL REVEAL & SCRUBBED HEADLINE ===================
    if (typeof gsap !== 'undefined' && !calm) {
        $$('.reveal').forEach(el => {
            gsap.set(el, { y: 34, opacity: 0 });
            gsap.to(el, {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 87%',
                    once: true
                }
            });
        });

        const headline = $('.about-headline');
        if (headline) {
            const words = headline.textContent.trim().split(/\s+/);
            headline.replaceChildren(...words.flatMap((w, idx) =>
                idx < words.length - 1 ? [make('span', 'word', w), ' '] : [make('span', 'word', w)]
            ));
            gsap.fromTo('.about-headline .word',
                { opacity: 0.18 },
                {
                    opacity: 1,
                    stagger: 0.08,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: headline,
                        start: 'top 86%',
                        end: 'top 40%',
                        scrub: true
                    }
                }
            );
        }
    } else {
        $$('.reveal').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
    }

    $$('.stat-num[data-target]').forEach(el => {
        animateCount(el, parseInt(el.dataset.target, 10), el.dataset.suffix || '');
    });

    // =================== THEME TOGGLE (CIRCULAR VIEW TRANSITION) ===================
    const themeToggle = $('#themeToggle');
    const html = document.documentElement;
    const applyTheme = theme => {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    };

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const rect = themeToggle.getBoundingClientRect();
            const x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
            const y = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
            html.style.setProperty('--tx', `${x}%`);
            html.style.setProperty('--ty', `${y}%`);

            const next = (html.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark';
            if (!document.startViewTransition || calm) {
                applyTheme(next);
                return;
            }
            document.startViewTransition(() => applyTheme(next));
        });
    }

    // =================== NAVBAR ACTIVE SECTION & INDICATOR ===================
    const navLinks = $$('.nav-link[data-section]');
    const navNum = $('#navNum');
    const navName = $('#navName');
    const navNow = $('.nav-now');
    const sectionMap = [
        { id: 'hero', num: '01', label: 'Beranda' },
        { id: 'about', num: '02', label: 'Tentang' },
        { id: 'lab', num: '03', label: 'Lab IoT' },
        { id: 'work', num: '04', label: 'Proyek' },
        { id: 'stack', num: '05', label: 'Stack' },
        { id: 'contact', num: '06', label: 'Kontak' }
    ];

    let activeSection = 'hero';

    function updateActiveNav() {
        const y = window.scrollY;
        const pos = y + window.innerHeight * 0.36;
        let current = sectionMap[0];

        sectionMap.forEach(sec => {
            const el = document.getElementById(sec.id);
            if (el && el.offsetTop <= pos) current = sec;
        });

        navLinks.forEach(link => link.classList.toggle('active', link.dataset.section === current.id));

        if (current.id !== activeSection) {
            activeSection = current.id;
            if (navNum) navNum.textContent = current.num;
            if (navName) navName.textContent = current.label;
            if (navNow) {
                navNow.classList.remove('in');
                void navNow.offsetWidth;
                navNow.classList.add('in');
            }
        }
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    // =================== MOBILE FULLSCREEN MENU ===================
    const menuBtn = $('#menuToggle');
    const overlay = $('#mobileOverlay');
    if (menuBtn && overlay) {
        const toggleMenu = forceClose => {
            const open = forceClose === true ? false : !menuBtn.classList.contains('active');
            menuBtn.classList.toggle('active', open);
            overlay.classList.toggle('active', open);
            menuBtn.setAttribute('aria-expanded', String(open));
            overlay.setAttribute('aria-hidden', String(!open));
            document.body.style.overflow = open ? 'hidden' : '';
        };
        menuBtn.addEventListener('click', () => toggleMenu());
        overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(true)));
    }

    // =================== MULTI-LAYER PARALLAX, EYES & CURSOR ===================
    const progressBar = $('#scrollProgress');
    const toTop = $('#toTop');
    const toTopRing = $('#toTopRing');
    const cursorDot = $('#cursorDot');
    const cursorRing = $('#cursorRing');
    const ringCircumference = 2 * Math.PI * 21;

    if (toTop) {
        toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -200, py: -200, rx: -200, ry: -200, active: false };

    window.addEventListener('pointermove', e => {
        mouse.x = e.clientX / window.innerWidth - 0.5;
        mouse.y = e.clientY / window.innerHeight - 0.5;
        mouse.px = e.clientX;
        mouse.py = e.clientY;
        if (!mouse.active && fine && cursorRing && cursorDot) {
            mouse.active = true;
            cursorRing.classList.add('active');
            cursorDot.classList.add('active');
        }
    }, { passive: true });

    document.addEventListener('pointerover', e => {
        if (!cursorRing) return;
        const interactive = e.target.closest('a, button, input, textarea, select, .project-card, .focus-card, .part');
        cursorRing.classList.toggle('hovering', Boolean(interactive));
    });

    const parallaxItems = $$('[data-parallax-speed], [data-mouse-depth]');
    const bandRows = $$('.band-row');
    const botEyes = $$('.bot-v2 .bot-eyes');
    const botHeads = $$('.bot-v2 .bot-head');

    function renderLoop() {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / max));

        if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
        if (toTop) toTop.classList.toggle('show', y > 480);
        if (toTopRing) toTopRing.style.strokeDashoffset = String(ringCircumference * (1 - ratio));

        if (!calm) {
            mouse.sx += (mouse.x - mouse.sx) * 0.08;
            mouse.sy += (mouse.y - mouse.sy) * 0.08;
            mouse.rx += (mouse.px - mouse.rx) * 0.18;
            mouse.ry += (mouse.py - mouse.ry) * 0.18;

            if (fine && cursorDot && cursorRing) {
                cursorDot.style.transform = `translate3d(${mouse.px}px, ${mouse.py}px, 0)`;
                cursorRing.style.transform = `translate3d(${mouse.rx}px, ${mouse.ry}px, 0)`;
            }

            // Robot eyes & head track pointer smoothly
            botEyes.forEach(el => {
                el.style.transform = `translate(${mouse.sx * 11}px, ${mouse.sy * 8}px)`;
            });
            botHeads.forEach(el => {
                el.style.transform = `rotate(${mouse.sx * 11}deg)`;
            });

            // Scroll + mouse depth parallax
            parallaxItems.forEach(el => {
                const speed = parseFloat(el.dataset.parallaxSpeed || '0');
                const depth = parseFloat(el.dataset.mouseDepth || '0');
                const py = Math.min(120, Math.max(-120, y * speed));
                const mx = mouse.sx * depth;
                const my = mouse.sy * depth;
                el.style.transform = `translate3d(${mx}px, ${py + my}px, 0)`;
            });

            // Kinetic marquee ribbon drift on scroll
            bandRows.forEach(row => {
                const drift = parseFloat(row.dataset.drift || '0');
                const rect = row.parentElement.getBoundingClientRect();
                const offset = (rect.top - window.innerHeight / 2) * drift;
                row.style.transform = `translate3d(${offset}px, 0, 0)`;
            });
        }

        requestAnimationFrame(renderLoop);
    }
    renderLoop();

    // =================== 3D TILT & MAGNETIC BUTTONS ===================
    if (fine && !calm) {
        const tiltSel = '.tilt-card, .project-card';
        const magnetSel = '.magnetic';

        document.addEventListener('pointermove', e => {
            const card = e.target.closest(tiltSel);
            if (card) {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                card.style.setProperty('--mx', `${x * 100}%`);
                card.style.setProperty('--my', `${y * 100}%`);
                const rx = (0.5 - y) * 8;
                const ry = (x - 0.5) * 8;
                card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
            }

            const mag = e.target.closest(magnetSel);
            if (mag) {
                const r = mag.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
                mag.style.translate = `${dx}px ${dy}px`;
            }
        });

        document.addEventListener('pointerout', e => {
            const card = e.target.closest(tiltSel);
            if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
            const mag = e.target.closest(magnetSel);
            if (mag && !mag.contains(e.relatedTarget)) mag.style.translate = '';
        });
    }

    // =================== INTERACTIVE IOT WORKBENCH & SERIAL MONITOR ===================
    const parts = $$('.part');
    const allBtn = $('#allBtn');
    const allBtnText = $('#allBtnText');
    const serialLog = $('#serial');
    const clearSerialBtn = $('#clearSerial');
    const powerCountEl = $('#powerCount');
    const powerStatsEl = $('#powerStats');

    const currentDraw = [45, 15, 2, 20, 120, 25]; // mA per module

    function writeSerial(text, cls = '') {
        if (!serialLog) return;
        const li = document.createElement('li');
        if (cls) li.className = cls;
        const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
        li.textContent = `> [${time}] ${text}`;
        serialLog.append(li);
        while (serialLog.children.length > 6) serialLog.firstChild.remove();
    }

    function syncWorkbench() {
        let activeCount = 0;
        let totalMa = 0;
        parts.forEach((p, idx) => {
            if (p.getAttribute('aria-pressed') === 'true') {
                activeCount++;
                totalMa += currentDraw[idx] || 20;
            }
        });

        if (powerCountEl) powerCountEl.textContent = `${activeCount}/${parts.length}`;
        if (powerStatsEl) {
            const volts = activeCount > 0 ? '5.0V' : '0.0V';
            powerStatsEl.textContent = `${volts} • ${totalMa} mA`;
        }

        const allOn = activeCount === parts.length && parts.length > 0;
        if (allBtn) allBtn.setAttribute('aria-pressed', String(allOn));
        if (allBtnText) allBtnText.textContent = allOn ? 'Matikan Semua Modul' : 'Nyalakan Semua Modul';
    }

    parts.forEach(part => {
        part.addEventListener('click', () => {
            const isNowOn = part.getAttribute('aria-pressed') !== 'true';
            part.setAttribute('aria-pressed', String(isNowOn));

            const name = part.dataset.name || part.querySelector('strong')?.textContent || 'Modul';
            if (isNowOn) {
                writeSerial(part.dataset.log || `${name}: ONLINE`, 'log-on');
                if (botSay && part.dataset.say) botSay.textContent = part.dataset.say;
            } else {
                writeSerial(`[OFF] ${name} dinonaktifkan`, 'log-off');
            }
            syncWorkbench();
        });
    });

    if (allBtn) {
        allBtn.addEventListener('click', () => {
            const target = String(allBtn.getAttribute('aria-pressed') !== 'true');
            const toToggle = parts.filter(p => p.getAttribute('aria-pressed') !== target);
            toToggle.forEach((p, idx) => setTimeout(() => p.click(), idx * 140));
            if (target === 'true' && typeof confetti === 'function' && !calm) {
                confetti({
                    particleCount: 55,
                    spread: 75,
                    origin: { y: 0.7 },
                    colors: ['#c8ff2e', '#22d3ee', '#ff542e', '#ffb800']
                });
            }
        });
    }

    if (clearSerialBtn && serialLog) {
        clearSerialBtn.addEventListener('click', () => {
            serialLog.innerHTML = '<li class="log-sys">&gt; [CLEAR] Monitor serial dibersihkan.</li>';
        });
    }

    // =================== GITHUB PROJECTS & STATS ===================
    const COLORS = {
        Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#3178c6',
        HTML: '#e34c26', CSS: '#7e57c2', 'C++': '#f34b7d', C: '#64748b',
        Go: '#00ADD8', Rust: '#dea584', R: '#198CE7', Java: '#b07219', Shell: '#89e051'
    };

    function createArrowSvg() {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'card-arrow');
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.4');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const p1 = document.createElementNS(ns, 'path');
        p1.setAttribute('d', 'M7 17 17 7');
        const p2 = document.createElementNS(ns, 'path');
        p2.setAttribute('d', 'M7 7h10v10');
        svg.append(p1, p2);
        return svg;
    }

    function initWork(repos) {
        const grid = $('#workGrid');
        const filters = $('#workFilters');
        const search = $('#workSearch');
        const sortSelect = $('#workSort');
        const more = $('#workMore');
        const totalStarsEl = $('#github-stars');
        if (!grid || !filters || !search || !more) return;

        const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        if (totalStarsEl) animateCount(totalStarsEl, totalStars);

        const count = {};
        repos.forEach(r => { if (r.language) count[r.language] = (count[r.language] || 0) + 1; });
        const top = Object.entries(count).sort((a, b) => b[1] - a[1]);

        let lang = 'All';
        let limit = 7;

        const buildCard = (repo, i) => {
            const a = make('a', 'project-card tilt-card');
            a.href = repo.html_url;
            a.target = '_blank';
            a.rel = 'noopener';
            a.style.setProperty('--lang', COLORS[repo.language] || '#8a93a3');
            a.style.animationDelay = `${(i % 7) * 55}ms`;

            const topRow = make('div', 'card-top');
            topRow.append(make('span', 'card-badge', i === 0 ? 'Featured' : 'Repo'));
            topRow.append(createArrowSvg());

            const name = make('h3', 'project-name', (repo.name || 'Project').replace(/[-_]/g, ' '));
            a.append(topRow, name);
            if (repo.description) a.append(make('p', 'project-description', repo.description));

            const meta = make('div', 'card-meta');
            meta.append(make('span', 'card-lang', repo.language || 'Other'));
            if (repo.stargazers_count) meta.append(make('span', '', `★ ${repo.stargazers_count}`));
            if (repo.pushed_at) {
                meta.append(make('span', '', new Date(repo.pushed_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })));
            }
            a.append(meta);
            return a;
        };

        const renderWork = () => {
            const q = search.value.trim().toLowerCase();
            const sortBy = sortSelect ? sortSelect.value : 'stars';
            const filtered = repos
                .filter(r => (lang === 'All' || r.language === lang) && `${r.name} ${r.description || ''}`.toLowerCase().includes(q))
                .sort((a, b) => sortBy === 'updated'
                    ? new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0)
                    : (b.stargazers_count || 0) - (a.stargazers_count || 0)
                );

            grid.replaceChildren(...filtered.slice(0, limit).map(buildCard));
            if (!filtered.length) {
                grid.append(make('p', 'work-note', 'Tidak ada repositori yang cocok dengan filter kamu.'));
            }
            more.hidden = filtered.length <= limit;
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        };

        ['All', ...top.slice(0, 5).map(t => t[0])].forEach(name => {
            const btn = make('button', name === lang ? 'on' : '', name === 'All' ? 'Semua' : name);
            btn.type = 'button';
            btn.addEventListener('click', () => {
                lang = name;
                limit = 7;
                [...filters.children].forEach(el => el.classList.toggle('on', el === btn));
                renderWork();
            });
            filters.append(btn);
        });

        search.addEventListener('input', () => { limit = 7; renderWork(); });
        if (sortSelect) sortSelect.addEventListener('change', () => { limit = 7; renderWork(); });
        more.addEventListener('click', () => { limit += 6; renderWork(); });
        renderWork();

        const langBar = $('#langBar');
        const langLegend = $('#langLegend');
        const total = top.reduce((sum, t) => sum + t[1], 0);
        if (langBar && langLegend && total > 0) {
            top.slice(0, 6).forEach(([name, n]) => {
                const seg = make('span');
                seg.style.cssText = `flex:${n};background:${COLORS[name] || '#8a93a3'}`;
                langBar.append(seg);
                const item = make('span', '', `${name} ${Math.round((n / total) * 100)}%`);
                item.style.setProperty('--lang', COLORS[name] || '#8a93a3');
                langLegend.append(item);
            });
        }
    }

    (async () => {
        const all = [];
        try {
            for (let page = 1; page <= 3; page++) {
                const res = await fetch(`https://api.github.com/users/afrafdhma/repos?sort=pushed&per_page=100&page=${page}`);
                if (!res.ok) break;
                const data = await res.json();
                all.push(...data);
                if (data.length < 100) break;
            }
        } catch (err) {
            console.error('Gagal memuat repositori:', err);
        }
        const repos = all
            .filter(r => !r.fork && r.name !== 'afrafdhma' && !r.name.includes('.github.io'))
            .sort((a, b) => b.stargazers_count - a.stargazers_count);

        initWork(repos.length ? repos : [{
            name: 'Lihat Profil GitHub',
            description: 'Jelajahi semua repositori publik langsung di GitHub @afrafdhma.',
            html_url: 'https://github.com/afrafdhma'
        }]);
    })();

    (async () => {
        try {
            const res = await fetch('https://api.github.com/users/afrafdhma');
            if (res.ok) {
                const data = await res.json();
                animateCount($('#github-repos'), data.public_repos ?? 0);
                animateCount($('#github-followers'), data.followers ?? 0);
            }
        } catch (err) {
            console.error('Gagal memuat statistik GitHub:', err);
        }
    })();

    // =================== CONTRIBUTION HEATMAP ===================
    (async () => {
        const heat = $('#heat');
        const info = $('#heatInfo');
        if (!heat || !info) return;
        try {
            const res = await fetch('https://github-contributions-api.jogruber.de/v4/afrafdhma?y=last');
            if (!res.ok) throw new Error(res.status);
            const days = (await res.json()).contributions;
            let total = 0, run = 0, best = 0;
            const pad = new Date(days[0].date).getUTCDay();
            for (let i = 0; i < pad; i++) heat.append(make('i', 'blank'));
            days.forEach((d, i) => {
                total += d.count;
                run = d.count ? run + 1 : 0;
                best = Math.max(best, run);
                const cell = make('i', `lv${d.level}`);
                cell.style.transitionDelay = `${Math.floor((i + pad) / 7) * 12}ms`;
                cell.dataset.tip = `${d.count} kontribusi pada ${d.date}`;
                heat.append(cell);
            });
            const summary = `${total} kontribusi dalam setahun terakhir — streak terpanjang ${best} hari`;
            info.textContent = summary;
            heat.addEventListener('pointerover', e => {
                if (e.target.dataset.tip) info.textContent = e.target.dataset.tip;
            });
            heat.addEventListener('pointerleave', () => { info.textContent = summary; });

            if (typeof ScrollTrigger !== 'undefined' && !calm) {
                ScrollTrigger.create({
                    trigger: heat,
                    start: 'top 90%',
                    once: true,
                    onEnter: () => heat.classList.add('in')
                });
            } else {
                heat.classList.add('in');
            }
        } catch {
            info.textContent = 'Grafik kontribusi sementara belum tersedia.';
        }
    })();

    // =================== COPY EMAIL ===================
    const copyEmailBtn = $('#copyEmail');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || 'afrafadmadinata@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast('Email berhasil disalin!');
            } catch {
                showToast(email);
            }
        });
    }

    // =================== CONTACT FORM (EMAILJS) ===================
    if (typeof emailjs !== 'undefined') emailjs.init('CWMC8v90lTidiLI6O');
    const contactForm = $('#contactForm');
    const submitBtn = $('#submitBtn');
    const feedback = $('#formFeedback');

    if (contactForm && submitBtn && feedback) {
        contactForm.addEventListener('submit', async e => {
            e.preventDefault();
            const name = $('#cf-name')?.value.trim();
            const email = $('#cf-email')?.value.trim();
            const message = $('#cf-message')?.value.trim();
            if (!name || !email || !message) return;

            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';
            const label = submitBtn.querySelector('span');
            if (label) label.textContent = 'Mengirim...';

            try {
                await emailjs.sendForm('service_laqjruc', 'template_36bqmac', contactForm);
                contactForm.reset();
                feedback.className = 'form-feedback success';
                feedback.textContent = 'Pesan berhasil terkirim! Terima kasih, saya akan segera membalas.';
                showToast('Pesan terkirim!');

                if (typeof confetti === 'function' && !calm) {
                    confetti({
                        particleCount: 110,
                        spread: 75,
                        origin: { y: 0.65 },
                        colors: ['#2b4eff', '#ff542e', '#c8ff2e', '#ffb800', '#ff2e88'],
                        zIndex: 100000
                    });
                }
            } catch {
                feedback.className = 'form-feedback error';
                feedback.textContent = 'Gagal mengirim pesan. Silakan kirim email langsung ya.';
            }

            feedback.style.display = 'block';
            setTimeout(() => { feedback.style.display = 'none'; }, 5500);
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
            if (label) label.textContent = 'Kirim Pesan';
        });
    }

    // =================== COMMAND PALETTE (CTRL+K) ===================
    const palette = $('#palette');
    const paletteInput = $('#paletteInput');
    const paletteList = $('#paletteList');
    const paletteOpen = $('#paletteOpen');

    if (palette && paletteInput && paletteList) {
        const go = id => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        const commands = [
            { label: 'Lompat ke Beranda', hint: 'Section', run: go('hero') },
            { label: 'Lompat ke Tentang Saya', hint: 'Section', run: go('about') },
            { label: 'Lompat ke Meja Lab IoT', hint: 'Interaktif', run: go('lab') },
            { label: 'Lompat ke Proyek GitHub', hint: 'Section', run: go('work') },
            { label: 'Lompat ke Tech Stack', hint: 'Section', run: go('stack') },
            { label: 'Lompat ke Kontak', hint: 'Section', run: go('contact') },
            { label: 'Nyalakan / Matikan Semua Modul IoT', hint: 'Aksi', run: () => { go('lab')(); allBtn?.click(); } },
            { label: 'Ganti Tema Terang / Gelap', hint: 'Tampilan', run: () => themeToggle?.click() },
            { label: 'Salin Alamat Email', hint: 'Clipboard', run: () => copyEmailBtn?.click() },
            { label: 'Buka Profil GitHub', hint: 'Eksternal', run: () => window.open('https://github.com/afrafdhma', '_blank', 'noopener') },
            { label: 'Buka LinkedIn', hint: 'Eksternal', run: () => window.open('https://id.linkedin.com/in/afra-fadhma-dinata-58a371314', '_blank', 'noopener') }
        ];

        let selectedIdx = 0;
        let visibleCommands = [...commands];

        const closePalette = () => {
            palette.hidden = true;
            document.body.style.overflow = '';
        };

        const renderPalette = () => {
            const q = paletteInput.value.trim().toLowerCase();
            visibleCommands = commands.filter(c => `${c.label} ${c.hint}`.toLowerCase().includes(q));
            selectedIdx = 0;
            paletteList.replaceChildren(...visibleCommands.map((cmd, idx) => {
                const btn = make('button', idx === selectedIdx ? 'selected' : '');
                btn.type = 'button';
                btn.append(make('span', '', cmd.label), make('span', 'hint', cmd.hint));
                btn.addEventListener('click', () => { closePalette(); cmd.run(); });
                btn.addEventListener('pointerenter', () => {
                    selectedIdx = idx;
                    [...paletteList.children].forEach((el, i) => el.classList.toggle('selected', i === idx));
                });
                return btn;
            }));
        };

        const openPalette = () => {
            palette.hidden = false;
            paletteInput.value = '';
            renderPalette();
            paletteInput.focus();
            document.body.style.overflow = 'hidden';
        };

        if (paletteOpen) paletteOpen.addEventListener('click', openPalette);
        paletteInput.addEventListener('input', renderPalette);
        paletteInput.addEventListener('keydown', e => {
            if (!visibleCommands.length) return;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                selectedIdx = (selectedIdx + 1) % visibleCommands.length;
                [...paletteList.children].forEach((el, i) => el.classList.toggle('selected', i === selectedIdx));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selectedIdx = (selectedIdx - 1 + visibleCommands.length) % visibleCommands.length;
                [...paletteList.children].forEach((el, i) => el.classList.toggle('selected', i === selectedIdx));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const cmd = visibleCommands[selectedIdx];
                if (cmd) { closePalette(); cmd.run(); }
            }
        });

        palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
        document.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                palette.hidden ? openPalette() : closePalette();
            }
            if (e.key === 'Escape' && !palette.hidden) closePalette();
        });
    }
});