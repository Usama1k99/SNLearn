/* Shared behaviour: preferences, search, navigation, tabs, code blocks, tilt. */
(() => {
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const { prefs, defaults, paint } = window.SN;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const store = {
        get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
    };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    Object.assign(window.SN, { $, $$, store, esc, calm });

    /* ---------- Preferences ---------- */
    let session = null;
    try {
        session = localStorage.getItem('sessionId');
        if (!session) localStorage.setItem('sessionId', session = 'session_' + crypto.getRandomValues(new Uint32Array(2)).join('').slice(0, 16));
    } catch { /* preferences just will not follow the visitor */ }
    const headers = { 'Content-Type': 'application/json', 'x-session-id': session || '' };

    function apply() {
        paint();
        syncSettings();
        document.dispatchEvent(new CustomEvent('sn:prefs'));
    }
    let timer;
    function change(patch) {
        Object.assign(prefs, patch);
        store.set('prefs', prefs);
        apply();
        clearTimeout(timer);
        if (session) timer = setTimeout(() => fetch('/api/user-prefs', { method: 'POST', headers, body: JSON.stringify(prefs) }).catch(() => {}), 400);
    }
    // A browser that has lost its local copy picks the saved one up from the server.
    if (session && !store.get('prefs')) {
        fetch('/api/user-prefs', { headers }).then(r => r.json()).then(p => { Object.assign(prefs, p); store.set('prefs', prefs); apply(); }).catch(() => {});
    }

    /* ---------- Settings ---------- */
    const THEMES = [
        ['london', 'London', 'Night'], ['vancouver', 'Vancouver', 'Pine'], ['tokyo', 'Tokyo', 'Indigo'], ['utah', 'Utah', 'Canyon'],
        ['zurich', 'Zurich', 'White'], ['helsinki', 'Helsinki', 'Ice blue'], ['xanadu', 'Xanadu', 'Lilac'], ['auto', 'Automatic', 'Follows your device']
    ];
    const settings = $('#settings');
    const mini = '<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M-4 34H22L42 14H84" stroke="var(--line-itsm)"/><path d="M-4 14H22L42 34H84" stroke="var(--line-secops)"/><path d="M58 -4V54" stroke="var(--line-sam)"/><circle cx="32" cy="24" r="6" fill="var(--ground)" stroke="var(--ink)" stroke-width="4"/></svg>';
    $('#themeGrid').innerHTML = THEMES.map(([id, name, note]) =>
        `<button type="button" class="theme" role="radio" data-t="${id}">${id === 'auto' ? `<span class="mini split"><i data-theme="zurich">${mini}</i><i data-theme="london">${mini}</i></span>` : `<span class="mini" data-theme="${id}">${mini}</span>`}<span class="name">${name}</span><small>${note}</small></button>`).join('');
    $('#themeGrid').setAttribute('role', 'radiogroup');
    $('#themeGrid').setAttribute('aria-label', 'Theme');

    function syncSettings() {
        $$('.theme', settings).forEach(b => { const on = b.dataset.t === prefs.theme; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
        $$('#textSize button').forEach(b => { const on = b.dataset.v === prefs.textSize; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
        $$('[data-pref]', settings).forEach(i => { i.checked = !!prefs[i.dataset.pref]; });
        $('#motionNote').hidden = !calm.matches;
    }
    $('#themeGrid').addEventListener('click', e => { const b = e.target.closest('.theme'); if (b) change({ theme: b.dataset.t }); });
    $('#textSize').addEventListener('click', e => { if (e.target.dataset.v) change({ textSize: e.target.dataset.v }); });
    settings.addEventListener('change', e => { if (e.target.dataset.pref) change({ [e.target.dataset.pref]: e.target.checked }); });
    $('#resetPrefs').addEventListener('click', () => change({ ...defaults }));
    $$('[role="radiogroup"]', settings).forEach(g => g.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const all = $$('[role="radio"]', g), next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
        next.focus(); next.click();
    }));
    syncSettings();

    /* ---------- Dialogs ---------- */
    const search = $('#search');
    const open = { settings: () => settings.showModal(), search: openSearch };
    document.addEventListener('click', e => {
        const o = e.target.closest('[data-open]');
        if (o) open[o.dataset.open]();
        if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
        if (e.target.matches('dialog.sheet')) e.target.close();   // backdrop
    });

    /* ---------- Search ---------- */
    let data, hits = [], at = 0;
    const box = $('#searchBox'), list = $('#searchList');
    async function openSearch() {
        if (search.open) return;
        search.showModal(); box.value = ''; box.focus();
        if (!data) { list.innerHTML = '<p>Loading the index…</p>'; data = await fetch('/search-index.json').then(r => r.json()).catch(() => null); }
        find();
    }
    const nameOf = m => (window.SN.names = window.SN.names || Object.fromEntries($$('.bar-nav a[data-line]').map(a => [a.dataset.line, a.textContent.trim()])))[m];
    function score(text, words) {
        const t = text.toLowerCase(); let s = 0;
        for (const w of words) { const i = t.indexOf(w); if (i < 0) return 0; s += i === 0 ? 6 : /[\s_(]/.test(t[i - 1]) ? 4 : 1; }
        return s + 8 * (t === words.join(' ')) - t.length / 200;
    }
    // Weaker than a heading: every word occurs in the section, and more of them in its title is better.
    function inBody(title, body, words) {
        const t = title.toLowerCase(), all = ' ' + t + ' ' + body;
        return words.every(w => w.length > 1 && all.includes(' ' + w)) ? .5 + words.filter(w => t.includes(w)).length : 0;
    }
    function find() {
        if (!data) { list.innerHTML = '<p>The search index did not load. Check your connection and reopen search.</p>'; return; }
        const q = box.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
        let groups;
        if (!q) {
            const seen = store.get('recent', []);
            groups = [['Recently opened', data.pages.filter(p => seen.includes(p.u)).sort((a, b) => seen.indexOf(a.u) - seen.indexOf(b.u)).slice(0, 5).map(page)],
                ['Start of each line', data.pages.filter(p => p.u.endsWith('/overview')).map(page)]];
        } else {
            const top = (arr, n) => arr.filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.h);
            const tables = top(data.tables.map(([n, l, m]) => ({ s: Math.max(score(n, [q.replace(/\s+/g, '_')]), score(n + ' ' + l, words)), h: { u: '/tables/' + n, m, a: `<code>${n}</code> ${esc(l)}`, b: 'Table' } })), 8);
            const pages = top(data.pages.map(p => ({ s: Math.max(score(p.t, words) * 1.5, score(p.t + ' ' + p.k + ' ' + nameOf(p.m), words) * .7), h: page(p) })), 6);
            const topics = top(data.pages.flatMap(p => p.s.map(([l, id, body]) => ({ s: score(l, words) || inBody(p.t + ' ' + l, body, words), h: { u: p.u + '#' + id, m: p.m, a: esc(l), b: p.t } }))), 8);
            groups = /_/.test(q) ? [['Tables', tables], ['Topics', topics], ['Pages', pages]] : [['Pages', pages], ['Tables', tables], ['Topics', topics]];
        }
        groups = groups.filter(g => g[1].length);
        hits = groups.flatMap(g => g[1]); at = 0;
        list.innerHTML = hits.length ? groups.map(([t, items]) => `<h3>${t}</h3>` + items.map(h =>
            `<a href="${h.u}" role="option" data-line="${h.m}"><i class="dot"></i><span>${h.a}</span><small>${esc(h.b)}</small></a>`).join('')).join('')
            : `<p>Nothing matches “${esc(box.value)}”. Try a table name such as <code>change_request</code>, or a single word.</p>`;
        mark();
    }
    const page = p => ({ u: p.u, m: p.m, a: esc(p.t), b: nameOf(p.m) || '' });
    function mark() { $$('a', list).forEach((a, i) => { a.setAttribute('aria-selected', i === at); if (i === at) a.scrollIntoView({ block: 'nearest' }); }); }
    box.addEventListener('input', find);
    box.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; mark(); } }
        if (e.key === 'Enter') { e.preventDefault(); if (hits[at]) go(hits[at].u); }
    });
    list.addEventListener('click', () => search.close());
    function go(u) { search.close(); location.href = u; }

    /* ---------- Keyboard ---------- */
    document.addEventListener('keydown', e => {
        const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); return search.open ? search.close() : openSearch(); }
        if (e.altKey && !e.ctrlKey) {
            if (e.code === 'KeyT') { e.preventDefault(); return settings.open ? settings.close() : settings.showModal(); }
            if (e.code === 'KeyZ') { e.preventDefault(); return document.body.classList.toggle('quiet-mode'); }
            if (e.code === 'KeyI') { e.preventDefault(); return change({ theme: getComputedStyle(document.documentElement).colorScheme.includes('dark') ? 'zurich' : 'london' }); }
        }
        if (typing || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return;
        if (e.key === '/') { e.preventDefault(); openSearch(); }
        if (e.key === '[') $('#prevPage')?.click();
        if (e.key === ']') $('#nextPage')?.click();
        if (e.key === 'Escape') document.body.classList.remove('quiet-mode');
    });

    /* ---------- Bar, menu, sidebar ---------- */
    const nav = $('#barNav'), menu = $('#menuBtn');
    menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
    document.addEventListener('click', e => { if (!e.target.closest('.bar')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
    $('.side-toggle')?.addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); });

    if ($('.doc')) store.set('recent', [location.pathname, ...store.get('recent', []).filter(p => p !== location.pathname)].slice(0, 8));

    const bar = $('#progress'), toc = $$('#toc a'), marks = toc.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    let queued = false;
    function onScroll() {
        queued = false;
        document.body.classList.toggle('scrolled', scrollY > 140);
        const max = document.documentElement.scrollHeight - innerHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        if (toc.length) {
            let i = 0; marks.forEach((m, n) => { if (m && m.getBoundingClientRect().top < 160) i = n; });
            if (max - scrollY < 4) i = toc.length - 1;
            toc.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        }
    }
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    const on = $('.stops > li.on'), side = $('#side');
    if (on && side && on.offsetTop > side.clientHeight * .6) side.scrollTop = on.offsetTop - 120;

    // Copyable links on section headings
    $$('.prose .content-section[id] > h2').forEach(h => {
        h.insertAdjacentHTML('beforeend', `<a class="anchor" href="#${h.parentElement.id}" aria-label="Link to this section">#</a>`);
    });

    /* ---------- Tabs ---------- */
    let uid = 0;
    $$('.tabs-container').forEach(box => {
        const tabs = $$('.tab-btn', box).filter(t => t.closest('.tabs-container') === box);
        const panels = $$('.tab-panel', box).filter(t => t.closest('.tabs-container') === box);
        tabs[0]?.parentElement.setAttribute('role', 'tablist');
        const pick = (i, focus) => tabs.forEach((t, n) => {
            t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; if (panels[n]) panels[n].hidden = n !== i;
            if (n === i && focus) t.focus();
        });
        tabs.forEach((t, i) => {
            t.setAttribute('role', 'tab'); t.type = 'button';
            if (panels[i]) { panels[i].id = panels[i].id || 'panel-' + (++uid); panels[i].setAttribute('role', 'tabpanel'); t.setAttribute('aria-controls', panels[i].id); }
            t.addEventListener('click', () => pick(i));
            t.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((i + s + tabs.length) % tabs.length, true); } });
        });
        pick(0);
    });

    /* ---------- Accordions ---------- */
    $$('.accordion-trigger').forEach(t => {
        t.type = 'button'; t.setAttribute('aria-expanded', t.closest('.accordion-item').classList.contains('open'));
        t.addEventListener('click', () => t.setAttribute('aria-expanded', t.closest('.accordion-item').classList.toggle('open')));
    });

    /* ---------- Code ---------- */
    const KEY = /\b(var|let|const|function|return|if|else|while|for|new|this|true|false|null|undefined|try|catch|typeof|in|of|class|extends)\b/;
    function colour(code) {
        const re = new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)|('(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"|\`[^\`]*\`)|${KEY.source}|\\b(\\d+(?:\\.\\d+)?)\\b`, 'g');
        const src = code.textContent; let out = '', last = 0;
        for (const m of src.matchAll(re)) {
            const c = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n';
            out += esc(src.slice(last, m.index)) + `<span class="tk-${c}">${esc(m[0])}</span>`; last = m.index + m[0].length;
        }
        code.innerHTML = out + esc(src.slice(last));
    }
    $$('.code-block').forEach(b => {
        const code = $('pre code', b) || $('pre', b);
        if (!code) return;
        let head = $('.code-header', b);
        if (!head) { head = document.createElement('div'); head.className = 'code-header'; head.innerHTML = '<span class="code-lang">Code</span>'; b.prepend(head); }
        $('.code-copy', head)?.remove();
        head.insertAdjacentHTML('beforeend', '<button type="button" class="code-copy">Copy</button>');
        if (/script|java|json|rest/i.test(head.textContent + code.className)) colour(code);
    });
    async function copy(text, btn, back) {
        try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Copy failed'; }
        setTimeout(() => { btn.textContent = back; }, 1600);
    }
    document.addEventListener('click', e => {
        const c = e.target.closest('.code-copy'); if (c) copy($('pre', c.closest('.code-block')).textContent, c, 'Copy');
        const n = e.target.closest('[data-copy]'); if (n) copy($(n.dataset.copy).textContent, n, 'Copy name');
    });

    /* ---------- Table filters ---------- */
    $$('[data-filter]').forEach(input => {
        const root = $(input.dataset.filter), rows = $$('.trow', root), count = $('.tcount', input.parentElement), none = $('.none', root);
        const chips = $$('.chips button', input.parentElement); let mod = '';
        const run = () => {
            const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
            rows.forEach(r => { const ok = (!mod || r.dataset.mod === mod) && words.every(w => r.dataset.find.includes(w)); r.hidden = !ok; n += ok; });
            $$('.tgroup', root).forEach(g => { g.hidden = !$('.trow:not([hidden])', g); });
            none.hidden = n > 0; count.textContent = `${n} ${n === 1 ? 'table' : 'tables'}`;
        };
        input.addEventListener('input', run);
        chips.forEach(c => c.addEventListener('click', () => { mod = c.dataset.mod; chips.forEach(x => x.setAttribute('aria-pressed', x === c)); run(); }));
        const want = new URLSearchParams(location.search).get('q'); if (want) input.value = want;
        run();
        const target = location.hash && $(CSS.escape ? '#' + CSS.escape(location.hash.slice(1)) : location.hash);
        if (target?.matches?.('details.trow')) { target.open = true; target.scrollIntoView(); }
    });

    /* ---------- 3D tilt ---------- */
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    $$('[data-tilt]').forEach(card => {
        const sheen = document.createElement('span'); sheen.className = 'sheen'; sheen.setAttribute('aria-hidden', 'true'); card.append(sheen);
        let box;
        card.addEventListener('pointerenter', () => { if (prefs.tilt && fine.matches && !calm.matches) { box = card.getBoundingClientRect(); card.classList.add('tilting'); } });
        card.addEventListener('pointermove', e => {
            if (!card.classList.contains('tilting')) return;
            const x = (e.clientX - box.left) / box.width - .5, y = (e.clientY - box.top) / box.height - .5;
            const ry = x * 11, rx = -y * 11;
            card.style.setProperty('--rx', rx.toFixed(2) + 'deg'); card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
            card.style.setProperty('--rx-n', rx.toFixed(2)); card.style.setProperty('--ry-n', ry.toFixed(2));
            card.style.setProperty('--sx', ((x + .5) * 100).toFixed(1) + '%');
        });
        card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); ['--rx', '--ry', '--rx-n', '--ry-n'].forEach(p => card.style.removeProperty(p)); });
    });

    /* ---------- Ring cursor ---------- */
    // The ring takes the place of the normal cursor. It is a popover so that it can sit above open dialogs.
    let ring, layer = null;
    const root = document.documentElement;
    function lift() { if (!ring.showPopover) return; if (ring.matches(':popover-open')) ring.hidePopover(); ring.showPopover(); }
    function move(e) {
        if (e.pointerType !== 'mouse') return;
        const top = $$('dialog[open]').pop() || null;
        if (top !== layer) { layer = top; lift(); }
        root.classList.add('ring-on'); ring.classList.remove('away');
        ring.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        ring.classList.toggle('over', !!e.target.closest?.('a, button, input, select, summary, label'));
    }
    const away = () => ring?.classList.add('away');
    function ringState() {
        const want = prefs.ringCursor && fine.matches;
        if (want && !ring) {
            ring = document.createElement('div'); ring.className = 'ring away'; ring.setAttribute('popover', 'manual'); ring.setAttribute('aria-hidden', 'true');
            document.body.append(ring); layer = $$('dialog[open]').pop() || null; lift();
            addEventListener('pointermove', move, { passive: true }); root.addEventListener('pointerleave', away);
        }
        if (!want && ring) { removeEventListener('pointermove', move); root.removeEventListener('pointerleave', away); root.classList.remove('ring-on'); ring.remove(); ring = null; }
    }

    /* ---------- Backdrop: routes that draw themselves ---------- */
    let canvas, ctx, routes = [], raf = 0;
    const LINES = ['itsm', 'ham', 'sam', 'irm', 'secops', 'basics'];
    const DIRS = [[1, 0], [.7071, .7071], [0, 1], [-.7071, .7071], [-1, 0], [-.7071, -.7071], [0, -1], [.7071, -.7071]];
    function lay() {
        const left = Math.random() < .5, d = left ? 0 : 4;
        return { colour: getComputedStyle(document.documentElement).getPropertyValue('--line-' + LINES[Math.random() * 6 | 0]).trim(), pts: [[left ? -20 : innerWidth + 20, Math.random() * innerHeight]], d, home: d, left: 120 + Math.random() * 200, stops: [], since: 0, fade: 1, done: false };
    }
    function step(r) {
        const speed = 1.5, [x, y] = r.pts[r.pts.length - 1], [dx, dy] = DIRS[r.d];
        if (r.moving) r.pts[r.pts.length - 1] = [x + dx * speed, y + dy * speed]; else { r.pts.push([x, y]); r.moving = true; }
        r.left -= speed; r.since += speed;
        if (r.since > 110) { r.since = 0; r.stops.push([x, y]); }
        if (r.left <= 0) {   // turn 45°, always tending back towards the first heading
            const off = ((r.d - r.home + 12) % 8) - 4;
            r.d = (r.d + (off === 0 ? (Math.random() < .5 ? 1 : 7) : off > 0 ? 7 : 1)) % 8;
            r.pts.push([x, y]); r.left = 90 + Math.random() * 220;
        }
        if (x < -60 || x > innerWidth + 60 || y < -60 || y > innerHeight + 60) r.done = true;
    }
    function draw() {
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        const ground = getComputedStyle(document.body).backgroundColor;
        routes.forEach((r, i) => {
            if (!r.done) step(r); else if ((r.fade -= .004) <= 0) { routes[i] = lay(); return; }
            ctx.globalAlpha = r.fade; ctx.strokeStyle = r.colour; ctx.lineWidth = 7; ctx.lineJoin = ctx.lineCap = 'round';
            ctx.beginPath(); r.pts.forEach((p, n) => ctx[n ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke();
            ctx.lineWidth = 2.5; ctx.fillStyle = ground;
            r.stops.forEach(s => { ctx.beginPath(); ctx.arc(s[0], s[1], 5.5, 0, 7); ctx.fill(); ctx.stroke(); });
        });
        raf = requestAnimationFrame(draw);
    }
    const fit = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; };
    function backdropState() {
        const want = prefs.backdrop && !calm.matches && !document.hidden;
        cancelAnimationFrame(raf);
        if (!want) { if (!document.hidden) { canvas?.remove(); canvas = null; } return; }
        if (!canvas) {
            canvas = document.createElement('canvas'); canvas.id = 'backdrop'; document.body.prepend(canvas); ctx = canvas.getContext('2d');
            fit(); addEventListener('resize', () => canvas && fit());
        }
        routes = Array.from({ length: innerWidth < 700 ? 2 : 4 }, lay); draw();
    }
    const effects = () => { ringState(); backdropState(); };
    document.addEventListener('sn:prefs', effects);
    document.addEventListener('visibilitychange', backdropState);
    effects();
})();
