/* Mermaid diagrams: drawn when they come into view, in the current theme's colours. */
(() => {
    const { $, $$ } = window.SN;
    const boxes = $$('.mermaid');
    if (!boxes.length) return;
    const SRC = 'https://cdn.jsdelivr.net/npm/mermaid@10.9.3/dist/mermaid.esm.min.mjs';
    const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
    let lib, n = 0;

    function config() {
        const [ground, panel, sunk, rule, ink, ink2, line] = ['--ground', '--panel', '--sunk', '--rule', '--ink', '--ink-2', '--line'].map(css);
        return {
            startOnLoad: false, securityLevel: 'loose', theme: 'base',
            themeVariables: {
                fontFamily: css('--sans'), fontSize: '15px', background: panel,
                primaryColor: ground, primaryTextColor: ink, primaryBorderColor: ink, secondaryColor: sunk, tertiaryColor: panel,
                lineColor: ink2, textColor: ink, mainBkg: ground, nodeBorder: ink, clusterBkg: 'transparent', clusterBorder: rule, titleColor: ink,
                edgeLabelBackground: panel, actorBkg: ground, actorBorder: ink, actorTextColor: ink, actorLineColor: rule, signalColor: ink2, signalTextColor: ink,
                labelBoxBkgColor: sunk, labelBoxBorderColor: ink, labelTextColor: ink, loopTextColor: ink, noteBkgColor: sunk, noteTextColor: ink, noteBorderColor: rule,
                activationBkgColor: sunk, activationBorderColor: ink, sequenceNumberColor: ground, altBackground: panel, attributeBackgroundColorOdd: ground, attributeBackgroundColorEven: panel,
                stateBkg: ground, stateLabelColor: ink, compositeBackground: panel, compositeTitleBackground: sunk, compositeBorder: ink, transitionColor: ink2, specialStateColor: ink, innerEndBackground: ground, classText: ink
            },
            themeCSS: `.node rect,.node polygon,.node path,.node circle{stroke-width:2px} .key rect,.key polygon,.key path{stroke:${line}!important;stroke-width:4px!important} .edgePath .path,.flowchart-link{stroke-width:2.5px} .cluster rect{rx:6px;ry:6px} .edgeLabel{font-size:14px} .edgeLabel rect,.edgeLabel .label rect{opacity:1!important;fill:${panel}!important} .flowchart-link.hot{stroke:${line}!important;stroke-width:4.5px}`,
            flowchart: { useMaxWidth: false, htmlLabels: true, curve: 'linear', nodeSpacing: 34, rankSpacing: 44, padding: 12 },
            sequence: { useMaxWidth: false, mirrorActors: false, actorFontSize: 15, messageFontSize: 14, noteFontSize: 14 },
            er: { useMaxWidth: false, fontSize: 14 }, state: { useMaxWidth: false }, class: { useMaxWidth: false }
        };
    }

    function frame(box) {
        if (box.view) return;
        const block = box.closest('.diagram-block') || (() => { const d = document.createElement('div'); d.className = 'diagram-block'; box.before(d); d.append(box); return d; })();
        const title = $('.diagram-title', block);
        const head = document.createElement('div');
        head.className = 'diagram-header-row';
        if (title) head.append(title);
        head.insertAdjacentHTML('beforeend', `<div class="diagram-toolbar"><button type="button" class="diagram-btn" data-z="-" aria-label="Zoom out">−</button><button type="button" class="diagram-btn" data-z="0" aria-label="Fit the whole diagram">Fit</button><button type="button" class="diagram-btn" data-z="+" aria-label="Zoom in">+</button><button type="button" class="diagram-btn" data-z="full">Full screen</button></div>`);
        block.prepend(head);
        const v = box.view = { scale: 1, w: 0, h: 0 };
        v.set = s => {
            const svg = $('svg', box);
            if (!svg) return;
            v.scale = Math.max(.15, Math.min(4, s));
            svg.style.width = v.w * v.scale + 'px';
            svg.style.height = v.h * v.scale + 'px';
        };
        // Width and height both count, so the whole diagram is visible at once.
        v.whole = () => {
            const big = !!block.closest('dialog');
            const h = big ? box.offsetHeight : Math.min(parseFloat(getComputedStyle(box).maxHeight) || Infinity, innerHeight - 170);
            v.set(Math.min(big ? 2 : 1.15, (box.offsetWidth - 8) / v.w, (h - 8) / v.h));
        };
        // On the page a diagram opens no smaller than you can read; past that it scrolls until you press Fit.
        v.fit = () => { v.whole(); if (!block.closest('dialog') && v.scale < .7) v.set(.7); };
        head.addEventListener('click', e => {
            const z = e.target.closest('[data-z]')?.dataset.z;
            if (!z) return;
            if (z === '+') v.set(v.scale * 1.25);
            else if (z === '-') v.set(v.scale / 1.25);
            else if (z === '0') { v.whole(); if (!block.closest('dialog')) block.scrollIntoView({ block: 'nearest' }); }
            else full(block, box);
        });
        box.addEventListener('wheel', e => {
            if (e.ctrlKey || e.metaKey) { e.preventDefault(); v.set(v.scale * (e.deltaY < 0 ? 1.1 : .9)); }
        }, { passive: false });
        let from;
        box.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.target.closest('a')) from = [e.clientX + box.scrollLeft, e.clientY + box.scrollTop]; });
        addEventListener('pointermove', e => { if (from) { box.scrollLeft = from[0] - e.clientX; box.scrollTop = from[1] - e.clientY; } });
        addEventListener('pointerup', () => { from = null; });
    }

    let sheet;
    function full(block, box) {
        if (block.closest('dialog')) return sheet.close();
        const holder = document.createElement('div');
        holder.style.height = block.offsetHeight + 'px';
        block.before(holder);
        const mine = sheet = document.createElement('dialog');
        mine.className = 'diagram-full';
        document.body.append(mine);
        mine.append(block);
        mine.showModal();
        const btn = $('[data-z="full"]', block);
        btn.textContent = 'Close';
        box.view.fit();
        mine.addEventListener('close', () => { holder.replaceWith(block); mine.remove(); btn.textContent = 'Full screen'; box.view.fit(); });
        mine.addEventListener('click', e => { if (e.target === mine) mine.close(); });
    }

    // Pointing at a box lights the connections in and out of it.
    function trace(box) {
        const links = $$('.flowchart-link', box);
        $$('.node', box).forEach(node => {
            const id = (node.id.match(/^flowchart-(.+)-\d+$/) || [])[1];
            if (!id) return;
            const mine = links.filter(l => l.classList.contains('LS-' + id) || l.classList.contains('LE-' + id));
            node.addEventListener('pointerenter', () => mine.forEach(l => l.classList.add('hot')));
            node.addEventListener('pointerleave', () => mine.forEach(l => l.classList.remove('hot')));
        });
    }

    async function draw(box) {
        frame(box);
        try {
            lib = lib || (await import(SRC)).default;
            lib.initialize(config());
            await document.fonts.ready;
            const { svg, bindFunctions } = await lib.render('dgm' + (++n), box.source);
            box.innerHTML = svg;
            bindFunctions?.(box);
            const el = $('svg', box), vb = el.viewBox.baseVal, size = el.getBoundingClientRect();
            box.view.w = vb.width || size.width;
            box.view.h = vb.height || size.height;
            el.removeAttribute('height');
            el.style.maxWidth = 'none';
            box.dataset.processed = '1';
            box.view.fit();
            trace(box);
        } catch (err) {
            console.warn('Diagram not drawn:', err);
            document.getElementById('ddgm' + n)?.remove();
            box.classList.add('failed');
            box.dataset.processed = '1';
            box.textContent = box.source.trim();
        }
    }

    let chain = Promise.resolve();
    const eye = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { eye.unobserve(e.target); chain = chain.then(() => draw(e.target)); }
    }), { rootMargin: '500px' });
    const watch = b => { if (b.offsetParent) eye.observe(b); };
    boxes.forEach(b => { b.source = b.textContent; watch(b); });

    // Diagrams inside a hidden tab are drawn when the tab opens.
    document.addEventListener('click', e => {
        if (e.target.closest('.tab-btn, .accordion-trigger')) boxes.filter(b => !b.dataset.processed).forEach(watch);
    });
    let theme = document.documentElement.dataset.theme;
    document.addEventListener('sn:prefs', () => {
        if (theme === document.documentElement.dataset.theme) return;
        theme = document.documentElement.dataset.theme;
        boxes.filter(b => b.dataset.processed).forEach(b => { chain = chain.then(() => draw(b)); });
    });
    addEventListener('resize', () => boxes.forEach(b => { if (b.view?.w) b.view.fit(); }));
})();
