/* The home map: captions for stops, and trains that run between them. */
(() => {
    const { $, $$, prefs, calm, esc } = window.SN;
    const map = $('#map'), says = $('#mapSays'), idle = says.innerHTML;
    const show = el => {
        const stop = el?.closest('.stop'), change = el?.closest('.change'), end = el?.closest('.terminus');
        if (stop) { says.dataset.line = stop.closest('.route').dataset.line; says.innerHTML = `<b>${stop.dataset.no}</b>${esc(stop.dataset.name)}`; }
        else if (change || end) { delete says.dataset.line; says.textContent = (change || end).getAttribute('aria-label'); }
        else { delete says.dataset.line; says.innerHTML = idle; }
    };
    map.addEventListener('pointerover', e => show(e.target));
    map.addEventListener('pointerleave', () => show(null));
    map.addEventListener('focusin', e => show(e.target));
    if (map.scrollWidth > map.clientWidth) map.scrollLeft = 150;

    /* Trains. Each line has two, and each keeps to its own half, so they never meet head-on.
       Where lines cross there is a signal: first come, first through, and the others wait. */
    const STOP = 34, SLOW = 30;          // where a train waits, and how far before that it brakes
    const layer = $('.trains', map);
    const lines = $$('.route', map).map(route => {
        const path = $('.track', route), len = path.getTotalLength(), pts = [];
        for (let d = 0; d <= len; d += 3) { const p = path.getPointAtLength(d); pts.push([p.x, p.y, d]); }
        return { path, len, pts, signals: [] };
    });
    const signals = [];
    lines.forEach((a, i) => lines.slice(i + 1).forEach(b => {
        let best = null;
        const close = () => {
            if (!best) return;
            let s = signals.find(s => Math.hypot(s.x - best.x, s.y - best.y) < 24);
            if (!s) signals.push(s = { x: best.x, y: best.y, queue: [] });
            [[a, best.da], [b, best.db]].forEach(([line, at]) => { if (!line.signals.some(k => k.s === s)) line.signals.push({ s, at }); });
            best = null;
        };
        for (const [x, y, da] of a.pts) {
            let near = null;
            for (const [u, v, db] of b.pts) { const g = Math.hypot(x - u, y - v); if (g < 12 && (!near || g < near.g)) near = { g, x, y, da, db }; }
            if (!near) close(); else if (!best || near.g < best.g) best = near;
        }
        close();
    }));
    const trains = lines.flatMap((line, i) => {
        const clear = (d, gap) => line.signals.every(k => Math.abs(k.at - d) > gap);
        let split = line.len / 2;
        for (let o = 0; o < line.len / 2 && !clear(split, STOP + SLOW + 20); o += 4) split = line.len / 2 + (o % 8 ? o : -o);
        return [0, 1].map(n => {
            const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            Object.entries({ class: 'train', width: 26, height: 11, x: -13, y: -5.5, rx: 3 }).forEach(([k, v]) => el.setAttribute(k, v));
            layer.append(el);
            const lo = n ? split + 18 : 0, hi = n ? line.len : split - 18;
            let at = lo + (hi - lo) * ((i * .29 + n * .4 + .15) % 1);
            while (at < hi && !clear(at, STOP + SLOW + 2)) at += 4;
            return { el, line, lo, hi, at: Math.min(at, hi), dir: n ? 1 : -1, v: 34 + i * 3, now: 0 };
        });
    });
    function drive(t, dt) {
        let want = t.v, limit = Infinity;
        for (const { s, at } of t.line.signals) {
            const ahead = (at - t.at) * t.dir, waiting = s.queue.includes(t);
            if (waiting && ahead < -STOP) s.queue.splice(s.queue.indexOf(t), 1);
            else if (!waiting && ahead > 0 && ahead < STOP + SLOW && at > t.lo && at < t.hi) s.queue.push(t);
            if (ahead > 0 && s.queue.includes(t) && s.queue[0] !== t) {
                limit = Math.max(0, ahead - STOP);
                want = Math.min(want, t.v * Math.min(1, limit / SLOW));
            }
        }
        t.now += (want - t.now) * Math.min(1, dt * 5);
        t.at += t.dir * Math.min(t.now * dt, limit);
        if (t.at <= t.lo || t.at >= t.hi) { t.at = Math.max(t.lo, Math.min(t.hi, t.at)); t.dir = t.at === t.lo ? 1 : -1; t.now = 0; }
    }
    let last = 0, raf = 0, seen = false;
    function tick(now) {
        const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
        for (const t of trains) {
            drive(t, dt);
            const { path, len } = t.line, p = path.getPointAtLength(t.at), a = path.getPointAtLength(Math.max(0, t.at - 2)), b = path.getPointAtLength(Math.min(len, t.at + 2));
            t.el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
        }
        raf = requestAnimationFrame(tick);
    }
    function state() {
        const run = prefs.trains && !calm.matches;
        layer.style.display = run ? '' : 'none';
        cancelAnimationFrame(raf);
        if (run && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; state(); }).observe(map);
    document.addEventListener('sn:prefs', state);
    document.addEventListener('visibilitychange', state);
})();
