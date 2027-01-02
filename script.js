document.documentElement.classList.add('js');
(() => {
    'use strict';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(pointer: fine)').matches;
    const $ = s => document.querySelector(s);
    const $$ = s => [...document.querySelectorAll(s)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const make = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text !== undefined) el.textContent = text;
        return el;
    };
    let toastTimer;
    function showToast(msg) {
        const t = $('#toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
    }
    function onSeen(el, fn) {
        if (!el) return;
        if (!('IntersectionObserver' in window)) return fn();
        const io = new IntersectionObserver(es => {
            if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); }
        }, { threshold: 0.12 });
        io.observe(el);
    }
    function animateCount(el, end, suffix = '') {
        if (!el || isNaN(end)) return;
        onSeen(el, () => {
            if (calm) { el.textContent = end + suffix; return; }
            const t0 = performance.now();
            const step = t => {
                const p = clamp((t - t0) / 1400, 0, 1);
                el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
                if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        });
    }

    // =================== PARTIKEL ===================
    const fx = $('#fx'), fctx = fx.getContext('2d');
    const COL = ['#ffc61a', '#ff5b2e', '#17c98b', '#ff4f9a', '#3ee8ff', '#a66bff'];
    let sparks = [], running = false;
    const sizeFx = () => {
        const d = Math.min(devicePixelRatio || 1, 2);
        fx.width = innerWidth * d; fx.height = innerHeight * d;
        fctx.setTransform(d, 0, 0, d, 0, 0);
    };
    addEventListener('resize', sizeFx); sizeFx();
    function addSpark(x, y, speed, size) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: size * (0.5 + Math.random()), life: 1, r: Math.random() * 6, c: COL[Math.random() * COL.length | 0] });
        if (!running) { running = true; requestAnimationFrame(drawSparks); }
    }
    function burst(x, y, n = 40) { if (!calm) for (let i = 0; i < n; i++) addSpark(x, y, 9, 9); }
    function drawSparks() {
        fctx.clearRect(0, 0, innerWidth, innerHeight);
        sparks = sparks.filter(p => p.life > 0);
        sparks.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.vx *= 0.98; p.life -= 0.022; p.r += 0.15;
            fctx.save();
            fctx.translate(p.x, p.y); fctx.rotate(p.r);
            fctx.globalAlpha = clamp(p.life, 0, 1); fctx.fillStyle = p.c;
            fctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
            fctx.restore();
        });
        running = sparks.length > 0;
        if (running) requestAnimationFrame(drawSparks);
    }

    // =================== ROBOT: rig berbasis pegas ===================
    let uid = 0;
    const HEART = 'M0 8C-16-3-11-15-4-13Q0-12 0-7Q0-12 4-13C11-15 16-3 0 8Z';
    function robotSVG(viewBox) {
        const u = 'r' + (++uid);
        const leg = k => `<path class="hose" data-r="leg${k}"/><path class="hose2" data-r="leg${k}2"/>`;
        const arm = k => `<path class="hose" data-r="arm${k}"/><path class="hose2" data-r="arm${k}2"/>`;
        const boot = k => `<g data-r="boot${k}"><path data-r="flame${k}" d="M-13 0Q0 52 13 0Z" fill="url(#${u}f)" opacity="0"/><path class="o" d="M-22 18Q-22-4 0-4T22 18Z" fill="url(#${u}o)"/><path d="M-13 9Q-10 2-2 1" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/></g>`;
        const hand = k => `<g data-r="hand${k}"><path class="o" d="M-7 9Q-13 19-5 23M7 9Q13 19 5 23" fill="none"/><circle class="o" r="13" fill="url(#${u}o)"/><circle cx="-4" cy="-4" r="3" fill="#fff" opacity=".55"/></g>`;
        return `<svg class="bot" viewBox="${viewBox}" aria-hidden="true">
<defs>
<linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eef0ff"/><stop offset="1" stop-color="#b9c0f2"/></linearGradient>
<linearGradient id="${u}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a4c"/><stop offset="1" stop-color="#f0431c"/></linearGradient>
<linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0826"/><stop offset="1" stop-color="#2a2370"/></linearGradient>
<linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffc61a"/><stop offset="1" stop-color="#ff5b2e" stop-opacity="0"/></linearGradient>
</defs>
<ellipse class="shadow" data-r="shadow" cx="120" cy="290" rx="60" ry="8"/>
<g data-r="all">
 ${leg('L')}${leg('R')}${boot('L')}${boot('R')}${arm('L')}${arm('R')}
 <g data-r="body">
  <rect class="o" x="104" y="138" width="32" height="22" rx="8" fill="#8f97d6"/>
  <rect class="o" x="66" y="154" width="108" height="76" rx="34" fill="url(#${u}w)"/>
  <path d="M80 212q40 17 80 0" fill="none" stroke="#9ea6e0" stroke-width="3" stroke-linecap="round"/>
  <circle class="o" cx="120" cy="189" r="23" fill="#14123a"/>
  <circle class="spin" cx="120" cy="189" r="16" fill="none" stroke="#ffc61a" stroke-width="3" stroke-dasharray="17 8"/>
  <circle class="core" cx="120" cy="189" r="8"/>
 </g>
 <g data-r="head">
  <path data-r="stalk" d="M120 46V20" stroke="#14123a" stroke-width="5" stroke-linecap="round" fill="none"/><circle class="tip" data-r="tip" cx="120" cy="18" r="9"/>
  <path class="o" d="M108 47q12-13 24 0z" fill="#ffc61a"/>
  <rect class="o" x="36" y="74" width="24" height="44" rx="12" fill="url(#${u}o)"/><rect class="o" x="180" y="74" width="24" height="44" rx="12" fill="url(#${u}o)"/>
  <rect class="o" x="50" y="44" width="140" height="104" rx="48" fill="url(#${u}w)"/>
  <rect class="o" x="66" y="62" width="108" height="68" rx="31" fill="url(#${u}v)"/>
  <path d="M79 82q8-13 25-13" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".3"/>
  <g data-r="face">
   <g data-r="eyesN"><rect class="eye" data-r="eyeL" x="88" y="81" width="17" height="25" rx="8.5"/><rect class="eye" data-r="eyeR" x="135" y="81" width="17" height="25" rx="8.5"/></g>
   <g data-r="eyesH" opacity="0" fill="none" stroke="#6ef9ff" stroke-width="7" stroke-linecap="round"><path d="M86 99q10-17 21 0M133 99q10-17 21 0"/></g>
   <g data-r="eyesL" opacity="0" fill="#ff6fa8"><path transform="translate(96 96)" d="${HEART}"/><path transform="translate(144 96)" d="${HEART}"/></g>
   <path d="M111 114q9 8 18 0" stroke="#6ef9ff" stroke-width="4" stroke-linecap="round" fill="none"/>
  </g>
  <ellipse cx="79" cy="136" rx="8" ry="4" fill="#ff4f9a" opacity=".45"/><ellipse cx="161" cy="136" rx="8" ry="4" fill="#ff4f9a" opacity=".45"/>
 </g>
 ${hand('L')}${hand('R')}
</g></svg>`;
    }

    // tiap kanal: [posisi awal, kekakuan, redaman]
    const CHANNELS = {
        x: [0, 90, 15], y: [0, 120, 16], rot: [0, 90, 14], sq: [0, 260, 14],
        hx: [0, 110, 15], hy: [0, 150, 15], hr: [0, 80, 12],
        lx: [42, 95, 13], ly: [220, 95, 13], rx: [198, 95, 13], ry: [220, 95, 13],
        fl: [0, 70, 9], fr: [0, 70, 9], fly: [0, 120, 14],
        ex: [0, 170, 22], ey: [0, 170, 22], open: [1, 500, 38],
        happy: [0, 200, 26], love: [0, 200, 26], flame: [0, 140, 20], ant: [0, 130, 5]
    };
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const between = (t, a, b, f = 0.25) => smooth((t - a) / f) * smooth((b - t) / f);
    const mix = (a, b, w) => a + (b - a) * w;

    function createRig(host, viewBox = '0 0 240 300') {
        host.innerHTML = robotSVG(viewBox);
        const svg = host.firstElementChild;
        const el = {};
        svg.querySelectorAll('[data-r]').forEach(n => { el[n.dataset.r] = n; });
        const S = {};
        Object.entries(CHANNELS).forEach(([k, [v, s, d]]) => { S[k] = { p: v, v: 0, t: v, k: s, d }; });
        const rig = { svg, S, action: null, actionStart: 0, look: [0, 0], nextBlink: 1.5, blinkAt: -9, nextIdle: 5, idleAt: -9, idleKind: 0, time: 0 };
        const set = (n, a, v) => el[n].setAttribute(a, v);
        const f = n => n.toFixed(2);

        rig.play = (fn, dur) => { rig.action = { fn, dur }; rig.actionStart = rig.time; };
        rig.kick = (k, v) => { S[k].v += v; };
        rig.snap = (k, v) => { S[k].p = S[k].t = v; S[k].v = 0; };

        function targets(T) {
            const t = rig.time;
            const breathe = Math.sin(t * 1.9);
            T.y = -5 + breathe * 5; T.x = Math.sin(t * 0.8) * 2; T.rot = Math.sin(t * 0.8) * 1.2;
            T.sq = breathe * 0.008; T.hy = Math.sin(t * 1.9 - 0.9) * 2.5;
            T.lx = 42 - breathe * 3; T.rx = 198 + breathe * 3;
            T.ly = T.ry = 219 + Math.sin(t * 1.9 - 1.3) * 5;
            T.fl = Math.sin(t * 1.9 - 1.6) * 3; T.fr = Math.sin(t * 1.9 - 2.1) * 3;
            T.ex = rig.look[0] * 9; T.ey = rig.look[1] * 6;
            T.hr = rig.look[0] * 6; T.hx = rig.look[0] * 4; T.hy += rig.look[1] * 4;
            T.open = 1; T.happy = 0; T.love = 0; T.flame = 0; T.fly = 0; T.ant = 0;
            // gerakan iseng saat diam
            if (!rig.action) {
                if (t > rig.nextIdle) { rig.idleAt = t; rig.idleKind = (rig.idleKind + 1) % 3; rig.nextIdle = t + 5 + Math.random() * 4; }
                const q = t - rig.idleAt;
                if (q < 2) {
                    const w = between(q, 0, 2, 0.5);
                    if (rig.idleKind === 0) { T.ex += Math.sin(q * 3.1) * 9 * w; T.hr += Math.sin(q * 3.1 - 0.4) * 5 * w; }
                    else if (rig.idleKind === 1) { T.hr += 9 * w; T.ey -= 4 * w; }
                    else { T.lx -= 14 * w; T.rx += 14 * w; T.ly -= 24 * w; T.ry -= 24 * w; T.sq += 0.035 * w; T.happy = w > 0.5 ? 1 : 0; }
                }
            }
            if (t > rig.nextBlink) { rig.blinkAt = t; rig.nextBlink = t + (Math.random() < 0.18 ? 0.28 : 2.2 + Math.random() * 3); }
            if (t - rig.blinkAt < 0.12) T.open = 0.06;
            if (rig.action) {
                const a = t - rig.actionStart;
                if (a > rig.action.dur) rig.action = null;
                else rig.action.fn(a, T, rig.action.dur);
            }
        }

        function render() {
            const v = k => S[k].p;
            const sy = 1 + v('sq'), sx = 1 - v('sq') * 0.75, lift = -v('y');
            set('all', 'transform', `translate(${f(v('x'))} ${f(v('y'))}) rotate(${f(v('rot'))} 120 200) translate(120 274) scale(${f(sx)} ${f(sy)}) translate(-120 -274)`);
            const shrink = clamp(1 - lift / 260, 0.35, 1.08);
            set('shadow', 'rx', f(60 * shrink)); set('shadow', 'ry', f(8 * shrink));
            el.shadow.style.opacity = f(0.28 * shrink);
            set('shadow', 'cx', f(120 + v('x') * 0.8));
            // kepala menyusul badan, antena menyusul kepala
            const head = `translate(${f(v('hx'))} ${f(v('hy'))}) rotate(${f(v('hr'))} 120 146)`;
            set('head', 'transform', head);
            const bend = clamp(v('ant'), -20, 20);
            set('stalk', 'd', `M120 46Q120 32 ${f(120 + bend)} ${f(20 + Math.abs(bend) * 0.25)}`);
            set('tip', 'cx', f(120 + bend)); set('tip', 'cy', f(18 + Math.abs(bend) * 0.3));
            set('face', 'transform', `translate(${f(v('ex'))} ${f(v('ey'))})`);
            const open = clamp(v('open'), 0.05, 1.1);
            ['eyeL', 'eyeR'].forEach(n => { set(n, 'height', f(25 * open)); set(n, 'y', f(93.5 - 12.5 * open)); set(n, 'rx', f(Math.min(8.5, 12.5 * open))); });
            const happy = clamp(v('happy'), 0, 1), love = clamp(v('love'), 0, 1);
            set('eyesN', 'opacity', f(clamp(1 - happy - love, 0, 1))); set('eyesH', 'opacity', f(happy)); set('eyesL', 'opacity', f(love));
            // lengan selang melengkung
            [['L', 74, -1, v('lx'), v('ly')], ['R', 166, 1, v('rx'), v('ry')]].forEach(([k, shx, side, hx, hy]) => {
                const shy = 174, dy = hy - shy;
                const c1x = shx + side * 30, c1y = shy + dy * 0.08;
                const c2x = hx + side * 7, c2y = hy - dy * 0.55;
                const d = `M${shx} ${shy}C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(hx)} ${f(hy)}`;
                set('arm' + k, 'd', d); set('arm' + k + '2', 'd', d);
                const ang = Math.atan2(hy - c2y, hx - c2x) * 180 / Math.PI - 90;
                set('hand' + k, 'transform', `translate(${f(hx)} ${f(hy)}) rotate(${f(ang)})`);
            });
            // kaki menggantung dengan jeda
            const tuck = v('fly');
            [['L', 99, -1, v('fl')], ['R', 141, 1, v('fr')]].forEach(([k, hip, side, sway]) => {
                const bx = hip + sway + side * tuck * 7, by = 256 - tuck * 9 + Math.abs(sway) * -0.2;
                const d = `M${hip} 222Q${f(hip + side * (4 + tuck * 12) - sway * 0.4)} 240 ${f(bx)} ${f(by)}`;
                set('leg' + k, 'd', d); set('leg' + k + '2', 'd', d);
                set('boot' + k, 'transform', `translate(${f(bx)} ${f(by)}) rotate(${f(-sway * 0.9)})`);
                const fire = clamp(v('flame'), 0, 1);
                set('flame' + k, 'transform', `translate(0 16) scale(${f(0.7 + fire * 0.3)} ${f(fire * (1 + Math.sin(rig.time * 38 + side) * 0.14))})`);
                set('flame' + k, 'opacity', f(fire));
            });
        }

        const T = {};
        let lastHeadX = 0;
        rig.update = dt => {
            rig.time += dt;
            targets(T);
            for (let n = 0, h = dt / 4; n < 4; n++) {
                for (const k in S) {
                    const c = S[k];
                    c.t = T[k];
                    c.v += ((c.t - c.p) * c.k - c.v * c.d) * h;
                    c.p += c.v * h;
                }
            }
            const headX = S.x.p + S.hx.p + S.rot.p * 2.4 + S.hr.p * 1.6;
            S.ant.v -= (headX - lastHeadX) * 9 + S.y.v * 0.012;
            lastHeadX = headX;
            render();
        };
        rig.update(0);
        return rig;
    }

    const heroBot = $('#heroBot'), plBot = $('#plBot');
    createRig($('#miniBot'), '34 0 172 158');
    const rig = createRig(plBot);
    const bot = rig.svg;

    let lastT = performance.now(), seen = true;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(heroBot);
    function animateRig(now) {
        const dt = Math.min(0.033, Math.max(0, (now - lastT) / 1000));
        lastT = now;
        if (seen || !done) rig.update(dt);
        requestAnimationFrame(animateRig);
    }

    const say = $('#botSay');
    function speak(text) {
        say.textContent = text;
        say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop');
    }

    const MOVES = {
        wave: { text: 'Halo! Senang kamu mampir.', dur: 2.6, fn(t, T) {
            const w = between(t, 0.1, 2.5, 0.35), s = Math.sin((t - 0.35) * 11) * between(t, 0.35, 2.1, 0.3);
            T.rx = mix(T.rx, 222 + s * 15, w); T.ry = mix(T.ry, 98 + Math.abs(s) * 7, w);
            T.lx -= 5 * w; T.ly += 4 * w;
            T.hr = mix(T.hr, -8 + s * 2, w); T.rot += -3 * w; T.x -= 5 * w; T.happy = w > 0.4 ? 1 : 0;
        } },
        dance: { text: 'Bip bop, waktunya joget.', dur: 4, fn(t, T) {
            const w = between(t, 0.1, 3.9, 0.5), beat = t * Math.PI * 2.3;
            const s = Math.sin(beat), hop = Math.abs(Math.cos(beat));
            T.x += s * 17 * w; T.y -= hop * 13 * w; T.rot += s * 6 * w; T.sq += (hop - 0.65) * 0.07 * w;
            T.hr += Math.sin(beat - 0.9) * 10 * w; T.hx += Math.sin(beat - 0.6) * 4 * w;
            T.lx = mix(T.lx, 30 + Math.sin(beat - 0.5) * 14, w); T.ly = mix(T.ly, 160 - s * 58, w);
            T.rx = mix(T.rx, 210 + Math.sin(beat - 0.5) * 14, w); T.ry = mix(T.ry, 160 + s * 58, w);
            T.fl += Math.sin(beat - 1.2) * 11 * w; T.fr += Math.sin(beat - 1.6) * 11 * w;
            T.happy = w > 0.4 ? 1 : 0;
        } },
        fly: { text: 'Jetpack aktif. Wuuush!', dur: 3.3, fn(t, T) {
            const crouch = between(t, 0, 0.42, 0.18), air = between(t, 0.38, 2.75, 0.55);
            T.sq += -0.11 * crouch + 0.04 * between(t, 0.38, 0.85, 0.15);
            T.y += 12 * crouch - 78 * air;
            const loop = (t - 0.4) * 2.7;
            T.x += Math.sin(loop) * 30 * air; T.rot += Math.cos(loop) * 11 * air; T.hr -= Math.cos(loop) * 5 * air;
            T.lx = mix(T.lx, 22, air); T.ly = mix(T.ly, 196, air); T.rx = mix(T.rx, 218, air); T.ry = mix(T.ry, 196, air);
            T.fly = air; T.flame = between(t, 0.36, 2.6, 0.2);
            T.happy = t > 0.6 && t < 3 ? 1 : 0;
        } },
        love: { text: 'Kamu keren, deh.', dur: 2.8, fn(t, T) {
            const w = between(t, 0.05, 2.7, 0.45);
            T.lx = mix(T.lx, 100, w); T.ly = mix(T.ly, 214, w); T.rx = mix(T.rx, 140, w); T.ry = mix(T.ry, 214, w);
            T.hr = mix(T.hr, 10 + Math.sin(t * 4) * 3, w); T.rot += Math.sin(t * 4 - 0.5) * 3.5 * w; T.y -= 5 * w;
            T.love = w > 0.35 ? 1 : 0;
        } }
    };
    function move(name) {
        const m = MOVES[name];
        speak(m.text);
        if (!calm) rig.play(m.fn, m.dur);
    }
    // pantulan saat mendarat
    const landing = power => { rig.kick('sq', -2.2 * power); rig.kick('ly', 190 * power); rig.kick('ry', 190 * power); rig.kick('hy', 110 * power); };

    let turn = 0;
    const botBtn = $('#botBtn');
    botBtn.addEventListener('click', () => { landing(0.5); move(Object.keys(MOVES)[turn++ % 4]); });
    botBtn.addEventListener('pointerenter', () => { rig.kick('sq', 0.7); rig.kick('hr', 45); });
    $$('[data-move]').forEach(b => b.addEventListener('click', () => move(b.dataset.move)));
    addEventListener('pointermove', e => {
        const r = bot.getBoundingClientRect();
        if (!r.width) return;
        rig.look = [clamp((e.clientX - r.left - r.width / 2) / 420, -1, 1), clamp((e.clientY - r.top - r.height * 0.32) / 380, -1, 1)];
    }, { passive: true });

    // =================== LOADING ===================
    const pre = $('#preloader');
    let done = false, flying = false, intro = 0;
    const timers = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    function dock() {
        heroBot.append(bot);
        pre.remove();
    }
    function finish(skip) {
        if (done) return;
        if (skip) {
            done = true;
            timers.forEach(clearTimeout);
            cancelAnimationFrame(intro);
            rig.action = null;
            Object.keys(CHANNELS).forEach(k => rig.snap(k, CHANNELS[k][0]));
            document.body.classList.remove('is-loading');
            document.body.classList.add('ready');
            dock();
            return;
        }
        if (flying) return;
        flying = true;
        // ancang-ancang dulu, lalu meluncur ke tempatnya di hero
        rig.play((t, T) => {
            const air = smooth((t - 0.28) / 0.3) * smooth((1.35 - t) / 0.35);
            T.sq -= 0.13 * between(t, 0, 0.34, 0.15);
            T.flame = between(t, 0.26, 1.15, 0.15); T.fly = air;
            T.lx = mix(T.lx, 24, air); T.ly = mix(T.ly, 244, air); T.rx = mix(T.rx, 216, air); T.ry = mix(T.ry, 244, air);
            T.happy = t > 0.2 ? 1 : 0;
        }, 1.5);
        later(280, () => {
            document.body.classList.remove('is-loading');
            document.body.classList.add('ready');
            const from = plBot.getBoundingClientRect(), to = heroBot.getBoundingClientRect();
            const dx = to.left + to.width / 2 - (from.left + from.width / 2);
            const dy = to.top + to.height / 2 - (from.top + from.height / 2);
            const s = to.width / from.width;
            const side = Math.abs(dx) > 40;
            const t0 = performance.now(), DUR = 1000;
            pre.classList.add('leaving');
            const step = now => {
                if (done) return;
                const p = clamp((now - t0) / DUR, 0, 1), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
                const arc = Math.sin(Math.PI * e), tilt = (side ? Math.sign(dx) * 15 : 0) * Math.sin(Math.PI * 2 * e) * 0.8 + (side ? Math.sign(dx) * 7 * arc : 0);
                plBot.style.transform = `translate(${dx * e}px, ${dy * e - arc * 110}px) scale(${1 + (s - 1) * e}) rotate(${tilt}deg)`;
                if (p < 1) { intro = requestAnimationFrame(step); return; }
                done = true;
                dock();
                landing(1);
                later(550, () => move('wave'));
            };
            intro = requestAnimationFrame(step);
        });
    }
    function startIntro() {
        document.body.classList.add('is-loading');
        scrollTo(0, 0);
        rig.snap('y', -520); rig.snap('open', 0.05); rig.snap('flame', 1); rig.snap('fly', 1);
        rig.nextBlink = 99;
        // turun melayang, lalu mendarat
        rig.play((t, T) => {
            const p = clamp(t / 1.25, 0, 1), left = Math.pow(1 - p, 3);
            T.y = -520 * left;
            T.x = Math.sin(p * Math.PI * 2) * 34 * (1 - p);
            T.rot = Math.cos(p * Math.PI * 2) * 12 * (1 - p);
            T.flame = p < 0.9 ? 1 : 0; T.fly = p < 0.85 ? 1 : 0;
            if (p < 1) { T.ly -= 30 * (1 - p); T.ry -= 30 * (1 - p); T.lx -= 12; T.rx += 12; }
            T.open = t < 1.55 ? 0.05 : T.open;
            const look = between(t, 1.85, 2.35, 0.2) * -1 + between(t, 2.35, 2.85, 0.2);
            T.ex += look * 12; T.hr += look * 8; T.hx += look * 5;
            if (t > 2.95) MOVES.wave.fn((t - 2.95) * 1.15, T);
        }, 5.6);
        later(1150, () => { landing(1.1); pre.classList.add('landed'); });
        later(1750, () => { rig.nextBlink = rig.time + 0.05; });
        later(2700, () => pre.classList.add('named'));
        later(4700, () => finish(false));
    }
    $$('.hero-heading .ch').forEach((c, i) => c.style.setProperty('--n', i));
    $$('.pl-name .ch').forEach((c, i) => { c.style.transitionDelay = i * 35 + 'ms'; });
    $('#plSkip').addEventListener('click', () => finish(true));
    addEventListener('keydown', e => { if (e.key === 'Escape') finish(true); });
    if (calm || (location.hash && location.hash !== '#hero')) finish(true);
    else startIntro();
    requestAnimationFrame(animateRig);

    // =================== TEMA ===================
    const themeToggle = $('#themeToggle');
    const html = document.documentElement;
    themeToggle.addEventListener('click', () => {
        const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
        const apply = () => {
            html.dataset.theme = next;
            try { localStorage.setItem('theme', next); } catch (e) { /* abaikan */ }
        };
        if (document.startViewTransition && !calm) document.startViewTransition(apply);
        else apply();
    });

    // =================== MENU MOBILE ===================
    const menuBtn = $('#menuToggle'), overlay = $('#mobileOverlay');
    const setMenu = open => {
        menuBtn.classList.toggle('active', open);
        overlay.classList.toggle('active', open);
        menuBtn.setAttribute('aria-expanded', open);
        overlay.setAttribute('aria-hidden', !open);
        document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', () => setMenu(!menuBtn.classList.contains('active')));
    overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

    // =================== SCROLL & PARALLAX ===================
    const manifesto = $('#manifesto');
    manifesto.replaceChildren(...manifesto.textContent.trim().split(/\s+/).flatMap(w => [make('span', 'word', w), ' ']));
    const words = $$('.manifesto .word');
    $$('.reveal').forEach(el => onSeen(el, () => el.classList.add('in')));
    $$('.stat-num[data-target]').forEach(el => animateCount(el, +el.dataset.target, el.dataset.suffix || ''));

    const toTop = make('button', 'to-top', '↑');
    toTop.type = 'button';
    toTop.setAttribute('aria-label', 'Kembali ke atas');
    toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
    $('#toTop').replaceWith(toTop);

    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    addEventListener('pointermove', e => {
        mouse.x = e.clientX / innerWidth - 0.5;
        mouse.y = e.clientY / innerHeight - 0.5;
    }, { passive: true });

    const heroLayers = $$('[data-px]');
    const deck = $$('.deck-card');
    const tracks = $$('.tape-track').map(el => ({ el, dir: +el.dataset.speed, x: 0 }));
    const navWrap = $('.nav-wrapper');
    const sections = ['hero', 'about', 'lab', 'work', 'stack', 'contact'].map(id => document.getElementById(id));
    const navLinks = $$('.nav-link');
    let lastY = scrollY, velocity = 0;

    function frame() {
        const y = scrollY, h = innerHeight;
        const dy = y - lastY; lastY = y;
        velocity += (Math.abs(dy) - velocity) * 0.1;
        $('#scrollProgress').style.transform = `scaleX(${y / Math.max(1, html.scrollHeight - h)})`;
        toTop.classList.toggle('show', y > 600);
        if (Math.abs(dy) > 3) navWrap.classList.toggle('hide', dy > 0 && y > 200);
        let cur = 'hero';
        sections.forEach(s => { if (s.getBoundingClientRect().top < h * 0.4) cur = s.id; });
        navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === cur));
        const mr = manifesto.getBoundingClientRect();
        const lit = Math.round(clamp((h * 0.92 - mr.top) / (h * 0.55), 0, 1) * words.length);
        words.forEach((w, i) => w.classList.toggle('lit', i < lit));

        if (!calm) {
            mouse.sx += (mouse.x - mouse.sx) * 0.07;
            mouse.sy += (mouse.y - mouse.sy) * 0.07;
            if (y < h * 1.3) heroLayers.forEach(el => {
                const d = +el.dataset.depth || 0;
                el.style.transform = `translate3d(${mouse.sx * d}px, ${y * +el.dataset.px + mouse.sy * d}px, 0)`;
            });
            tracks.forEach(t => {
                const third = t.el.scrollWidth / 3;
                t.x = (t.x + (0.6 + velocity * 0.35)) % third;
                t.el.style.transform = `translateX(${t.dir > 0 ? -t.x : t.x - third}px)`;
            });
            $$('[data-float]').forEach(el => {
                const r = el.parentElement.getBoundingClientRect();
                el.style.transform = `translateY(${(r.top + r.height / 2 - h / 2) * +el.dataset.float}px)`;
            });
            // kartu bertumpuk mengecil saat tertutup kartu berikutnya
            deck.forEach((c, i) => {
                const next = deck[i + 1];
                if (!next) return;
                const p = clamp(1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top - 26) / 400, 0, 1);
                c.style.transform = `scale(${1 - p * 0.07}) rotate(${p * (i % 2 ? 2 : -2)}deg)`;
            });
        }
        requestAnimationFrame(frame);
    }
    frame();

    // =================== TILT & MAGNET ===================
    if (fine && !calm) {
        document.addEventListener('pointermove', e => {
            const card = e.target.closest('.tilt');
            if (card) {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg)`;
            }
            const m = e.target.closest('.magnetic');
            if (m) {
                const r = m.getBoundingClientRect();
                m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
            }
        });
        document.addEventListener('pointerout', e => {
            const card = e.target.closest('.tilt');
            if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
            const m = e.target.closest('.magnetic');
            if (m && !m.contains(e.relatedTarget)) m.style.translate = '';
        });
    }

    // =================== LAB IOT ===================
    const parts = Object.fromEntries($$('.part').map(p => [p.dataset.part, p]));
    const names = Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, p.querySelector('h3').textContent]));
    const allBtn = $('#allBtn'), log = $('#serial'), bench = $('#bench'), wires = $('#wires');
    const isOn = k => parts[k].dataset.on === 'true';
    const val = k => +$('#in-' + k).value;
    function write(text) {
        log.append(make('li', '', `> ${new Date().toLocaleTimeString('id-ID')}  ${text}`));
        while (log.children.length > 5) log.firstElementChild.remove();
    }
    function refresh() {
        const d = val('ultra'), t = val('dht'), a = val('servo');
        ['ultra', 'dht', 'servo'].forEach(k => { $('#out-' + k).textContent = val(k) + $('#in-' + k).dataset.unit; });
        parts.ultra.querySelector('.obj').style.translate = `${(d - 200) * 0.35}px 0`;
        parts.ultra.style.setProperty('--rate', (0.35 + d / 300).toFixed(2) + 's');
        parts.dht.querySelector('.mercury').style.transform = `scaleY(${0.15 + (t - 10) / 35 * 1.35})`;
        parts.servo.querySelector('.horn').style.rotate = (isOn('servo') ? a : 0) + 'deg';
        $('#o2').textContent = `jarak  ${isOn('ultra') ? d : '--'} cm`;
        $('#o3').textContent = `suhu   ${isOn('dht') ? t : '--'} C`;
        $('#o4').textContent = `servo  ${isOn('servo') ? a : '--'} deg`;
        wires.querySelectorAll('.flow').forEach(w => w.classList.toggle('on', isOn(w.dataset.k) && isOn('arduino')));
        const full = Object.keys(parts).every(isOn);
        allBtn.setAttribute('aria-pressed', full);
        allBtn.textContent = full ? 'Matikan semua' : 'Nyalakan semua';
    }
    function setPart(k, on) {
        if (isOn(k) === on) return;
        parts[k].dataset.on = on;
        parts[k].querySelector('.part-art').setAttribute('aria-pressed', on);
        write(`${names[k]}: ${on ? 'AKTIF' : 'MATI'}`);
        if (on && k !== 'arduino') setPart('arduino', true);
        if (!on && k === 'arduino') Object.keys(parts).forEach(other => setPart(other, false));
        refresh();
    }
    $$('.part-art').forEach(btn => btn.addEventListener('click', () => {
        const k = btn.parentElement.dataset.part;
        setPart(k, !isOn(k));
        if (isOn(k)) { const r = btn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 22); }
    }));
    $$('.part input').forEach(input => {
        input.addEventListener('input', () => { setPart(input.id.slice(3), true); refresh(); });
        input.addEventListener('change', () => write(`${names[input.id.slice(3)]}: ${input.value}${input.dataset.unit}`));
    });
    $$('.sw').forEach(s => s.addEventListener('click', () => {
        parts.led.style.setProperty('--led', s.dataset.c);
        bot.style.setProperty('--core', s.dataset.c);
        $$('.sw').forEach(o => o.classList.toggle('on', o === s));
        setPart('led', true);
        write(`Warna LED: ${s.getAttribute('aria-label').replace('Warna ', '')}`);
    }));
    allBtn.addEventListener('click', () => {
        const on = allBtn.getAttribute('aria-pressed') !== 'true';
        if (!on) { setPart('arduino', false); return; }
        ['arduino', 'ultra', 'dht', 'led', 'oled', 'servo'].forEach((k, i) => setTimeout(() => setPart(k, true), i * 180));
    });
    function drawWires() {
        const base = bench.getBoundingClientRect();
        const center = el => {
            // offset* tidak terpengaruh efek hover
            return [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight * 0.32];
        };
        if (!base.width) return;
        const [ax, ay] = center(parts.arduino);
        const colors = { ultra: '#ffc61a', dht: '#ff5c83', led: '#b05bff', oled: '#5cf2b0', servo: '#52a8ff' };
        wires.innerHTML = Object.keys(colors).map(k => {
            const [x, y] = center(parts[k]);
            const d = Math.abs(y - ay) < 40
                ? `M${ax} ${ay}C${(ax + x) / 2} ${ay + 90} ${(ax + x) / 2} ${y + 90} ${x} ${y}`
                : `M${ax} ${ay}C${ax} ${(ay + y) / 2 + 60} ${x} ${(ay + y) / 2 - 60} ${x} ${y}`;
            return `<path d="${d}"/><path class="flow" data-k="${k}" style="--wire:${colors[k]}" d="${d}"/>`;
        }).join('');
        refresh();
    }
    new ResizeObserver(drawWires).observe(bench);

    // =================== BOLA TEKNOLOGI (FISIKA) ===================
    const pit = $('#pit');
    if (calm) { pit.classList.add('static'); $('#shake').hidden = true; }
    else {
        let W = 0, H = 0, balls = [], visible = false, drag = null, started = false;
        const els = [...pit.children];
        const measure = () => {
            W = pit.clientWidth; H = pit.clientHeight;
            const d = clamp(Math.sqrt(W * H * 0.4 / els.length) * 1.1, 66, 112);
            pit.style.setProperty('--d', d + 'px');
            balls.forEach(b => { b.r = d / 2; });
            return d / 2;
        };
        const start = () => {
            const r = measure();
            balls = els.map((el, i) => ({ el, r, x: r + Math.random() * (W - 2 * r), y: -r - i * r * 0.9, vx: (Math.random() - 0.5) * 6, vy: 0, a: 0 }));
            started = true;
        };
        const step = () => {
            balls.forEach(b => {
                if (b === drag) return;
                b.vy += 0.45; b.vx *= 0.995;
                b.x += b.vx; b.y += b.vy; b.a += b.vx * 0.6;
            });
            for (let n = 0; n < 4; n++) {
                for (let i = 0; i < balls.length; i++) {
                    const a = balls[i];
                    for (let j = i + 1; j < balls.length; j++) {
                        const b = balls[j];
                        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - dist;
                        if (over <= 0) continue;
                        const nx = dx / dist, ny = dy / dist;
                        const wa = a === drag ? 0 : b === drag ? 1 : 0.5;
                        a.x -= nx * over * wa; a.y -= ny * over * wa;
                        b.x += nx * over * (1 - wa); b.y += ny * over * (1 - wa);
                        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                        if (rel < 0) {
                            const k = rel * 0.75;
                            a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k;
                        }
                    }
                    if (a.x < a.r) { a.x = a.r; a.vx *= -0.6; }
                    if (a.x > W - a.r) { a.x = W - a.r; a.vx *= -0.6; }
                    if (a.y > H - a.r) { a.y = H - a.r; a.vy *= -0.45; a.vx *= 0.96; if (Math.abs(a.vy) < 0.8) a.vy = 0; }
                }
            }
            balls.forEach(b => { b.el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${clamp(b.a, -30, 30)}deg)`; b.a *= 0.94; });
        };
        const loop = () => { if (visible && started) step(); requestAnimationFrame(loop); };
        els.forEach(el => { el.style.transform = 'translate3d(-200px,-200px,0)'; });
        new IntersectionObserver(es => {
            visible = es[0].isIntersecting;
            if (visible && !started) start();
        }, { threshold: 0.25 }).observe(pit);
        loop();
        const at = e => { const r = pit.getBoundingClientRect(); return [e.clientX - r.left - pit.clientLeft, e.clientY - r.top - pit.clientTop]; };
        pit.addEventListener('pointerdown', e => {
            const el = e.target.closest('.ball');
            if (!el) return;
            drag = balls.find(b => b.el === el);
            if (!drag) return;
            pit.setPointerCapture(e.pointerId);
        });
        pit.addEventListener('pointermove', e => {
            if (!drag) return;
            const [x, y] = at(e);
            drag.vx = clamp(x - drag.x, -25, 25); drag.vy = clamp(y - drag.y, -25, 25);
            drag.x = x; drag.y = y;
        });
        ['pointerup', 'pointercancel'].forEach(t => pit.addEventListener(t, () => { drag = null; }));
        $('#shake').addEventListener('click', () => balls.forEach(b => { b.vy = -12 - Math.random() * 14; b.vx = (Math.random() - 0.5) * 24; }));
        addEventListener('resize', () => { if (started) measure(); });
    }

    // =================== GITHUB PROJECTS & STATS ===================
    const COLORS = {
        Python: '#4b8bd6', JavaScript: '#e8c547', TypeScript: '#3178c6',
        HTML: '#e4673f', CSS: '#8b6cc4', 'C++': '#f06292', C: '#90a4ae',
        Go: '#2bc4d8', Rust: '#d99a6c', R: '#5a9bd5', Java: '#c98a2e', Shell: '#7ccf5f'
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
        svg.setAttribute('stroke-width', '2');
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
            const a = make('a', 'project-card tilt');
            a.href = repo.html_url;
            a.target = '_blank';
            a.rel = 'noopener';
            a.style.setProperty('--lang', COLORS[repo.language] || '#8a93a3');
            a.dataset.lang = repo.language || '';
            a.style.animationDelay = `${(i % 7) * 55}ms`;

            const topRow = make('div', 'card-top');
            topRow.append(make('span', 'card-badge', i === 0 ? 'Unggulan' : 'Repositori'));
            topRow.append(createArrowSvg());

            const name = make('h3', 'project-name', (repo.name || 'Project').replace(/[-_]/g, ' '));
            a.append(topRow, name);
            if (repo.description) a.append(make('p', 'project-description', repo.description));

            const meta = make('div', 'card-meta');
            meta.append(make('span', 'card-lang', repo.language || 'Other'));
            if (repo.stargazers_count) meta.append(make('span', '', `${repo.stargazers_count} bintang`));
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
                grid.append(make('p', 'work-note', 'Tidak ada repositori yang cocok. Coba kata kunci atau bahasa lain.'));
            }
            more.hidden = filtered.length <= limit;
            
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
            console.error('Failed to fetch repositories:', err);
        }
        const repos = all
            .filter(r => !r.fork && r.name !== 'afrafdhma' && !r.name.includes('.github.io'))
            .sort((a, b) => b.stargazers_count - a.stargazers_count);
        initWork(repos.length ? repos : [{
            name: 'Buka profil GitHub',
            description: 'Lihat semua repositori publik langsung di GitHub.',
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
            console.error('Failed to fetch GitHub stats:', err);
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
                cell.style.transitionDelay = `${Math.floor((i + pad) / 7) * 14}ms`;
                cell.dataset.tip = `${d.count} kontribusi pada ${d.date}`;
                heat.append(cell);
            });
            const summary = `${total} kontribusi setahun terakhir, rentetan terpanjang ${best} hari`;
            info.textContent = summary;
            heat.addEventListener('pointerover', e => {
                if (e.target.dataset.tip) info.textContent = e.target.dataset.tip;
            });
            heat.addEventListener('pointerleave', () => { info.textContent = summary; });

            onSeen(heat, () => heat.classList.add('in'));
        } catch {
            info.textContent = 'Grafik kontribusi belum bisa dimuat. Coba muat ulang halaman.';
        }
    })();

    // =================== COPY EMAIL ===================
    const copyEmailBtn = $('#copyEmail');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || 'afrafadmadinata@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast('Email disalin');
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
                feedback.textContent = 'Pesan terkirim. Saya akan segera membalas.';
                showToast('Pesan terkirim');

                burst(innerWidth / 2, innerHeight * 0.65, 140);
            } catch {
                feedback.className = 'form-feedback error';
                feedback.textContent = 'Pesan gagal terkirim. Kirim langsung ke afrafadmadinata@gmail.com.';
            }

            feedback.style.display = 'block';
            setTimeout(() => { feedback.style.display = 'none'; }, 5500);
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
            if (label) label.textContent = 'Kirim pesan';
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
            { label: 'Ke Tentang', hint: 'Bagian', run: go('about') },
            { label: 'Ke Lab IoT', hint: 'Bagian', run: go('lab') },
            { label: 'Ke Proyek', hint: 'Bagian', run: go('work') },
            { label: 'Ke Teknologi', hint: 'Bagian', run: go('stack') },
            { label: 'Ke Kontak', hint: 'Bagian', run: go('contact') },
            { label: 'Ganti tema', hint: 'Tampilan', run: () => themeToggle?.click() },
            { label: 'Salin email', hint: 'Clipboard', run: () => copyEmailBtn?.click() },
            { label: 'Buka GitHub', hint: 'Tautan', run: () => window.open('https://github.com/afrafdhma', '_blank', 'noopener') },
            { label: 'Buka LinkedIn', hint: 'Tautan', run: () => window.open('https://id.linkedin.com/in/afra-fadhma-dinata-58a371314', '_blank', 'noopener') }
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
})();
