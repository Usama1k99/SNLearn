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

    const layer = $('.trains', map);
    const trains = $$('.route', map).flatMap((route, i) => {
        const path = $('.track', route), len = path.getTotalLength();
        return [0, 1].map(n => {
            const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            Object.entries({ class: 'train', width: 26, height: 11, x: -13, y: -5.5, rx: 3 }).forEach(([k, v]) => el.setAttribute(k, v));
            layer.append(el);
            return { el, path, len, at: len * ((i * .17 + n * .5) % 1), dir: n ? 1 : -1, v: 34 + i * 3 };
        });
    });
    let last = 0, raf = 0, seen = false;
    function tick(now) {
        const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
        for (const t of trains) {
            t.at += t.dir * t.v * dt;
            if (t.at < 0 || t.at > t.len) { t.dir *= -1; t.at = Math.max(0, Math.min(t.len, t.at)); }
            const p = t.path.getPointAtLength(t.at), q = t.path.getPointAtLength(Math.min(t.len, t.at + 1)), o = t.at + 1 > t.len ? t.path.getPointAtLength(t.at - 1) : p;
            t.el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI})`);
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
