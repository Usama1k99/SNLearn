/* A story told in records. Each step adds or changes rows; everything on screen is
   worked out from the step number, so moving back and forth is always consistent. */
(() => {
    const { $, $$, esc } = window.SN;
    const { story, records, meta, tries = {} } = JSON.parse($('#simData').textContent);
    const steps = story.steps, last = steps.length;
    const win = $('#win');

    /* ---------- Data ---------- */
    const split = key => { const i = key.indexOf(':'); return [key.slice(0, i), key.slice(i + 1)]; };
    // '@table:id' is a reference, 'value|Label' a choice, anything else is plain.
    function read(v) {
        const s = v == null ? '' : String(v);
        if (s[0] === '@') { const [table, id] = split(s.slice(1)); return { raw: id, label: id, table, id }; }
        const i = s.indexOf('|');
        return i > 0 ? { raw: s.slice(0, i), label: s.slice(i + 1) } : { raw: s, label: s };
    }
    const cache = {};
    function world(step) {
        if (cache[step]) return cache[step];
        const db = {};
        for (const t in records) db[t] = records[t].filter(r => (r._at || 1) <= step).map(r => ({ ...r }));
        steps.slice(0, step).forEach(s => {
            for (const key in s.set || {}) {
                const [t, id] = split(key), row = db[t].find(r => r.id === id);
                if (row) Object.assign(row, s.set[key]);
            }
        });
        return (cache[step] = db);
    }
    const find = (db, t, id) => (db[t] || []).find(r => r.id === id);
    const columns = t => { const seen = []; records[t].forEach(r => Object.keys(r).forEach(k => { if (k !== 'id' && k !== '_at' && !seen.includes(k)) seen.push(k); })); return seen; };
    const labelOf = (t, k) => k[0] === '~' ? k.slice(1) : (meta[t].fields[k] || {}).label || k;

    /* ---------- Encoded queries ---------- */
    const OPS = [['ISNOTEMPTY', 'is not empty'], ['ISEMPTY', 'is empty'], ['STARTSWITH', 'starts with'], ['ENDSWITH', 'ends with'], ['NOT LIKE', 'does not contain'], ['LIKE', 'contains'], ['NOT IN', 'is none of'], ['IN', 'is one of'], ['!=', 'is not'], ['>=', 'is at least'], ['<=', 'is at most'], ['=', 'is'], ['>', 'is more than'], ['<', 'is less than']];
    const PATTERN = new RegExp('^([a-z][a-z0-9_.]*?)(' + OPS.map(o => o[0]).join('|') + ')(.*)$', 's');

    /** Follow caller_id.department one table at a time. */
    function path(table, name) {
        const parts = name.split('.'), labels = [];
        let t = table;
        for (let i = 0; i < parts.length; i++) {
            const k = parts[i];
            if (!t || !meta[t] || !(meta[t].fields[k] || records[t].some(r => k in r))) return { bad: k, table: t };
            labels.push(labelOf(t, k));
            const hop = records[t].map(r => read(r[k])).find(v => v.table);
            t = hop ? hop.table : null;
        }
        return { parts, label: labels.join(' → ') };
    }
    function valueAt(db, row, parts) {
        let r = row;
        for (let i = 0; i < parts.length - 1; i++) { const v = read(r[parts[i]]); r = v.table && find(db, v.table, v.id); if (!r) return read(''); }
        return read(r[parts[parts.length - 1]]);
    }
    function test(v, op, want) {
        const raw = v.raw.toLowerCase(), label = v.label.toLowerCase(), w = want.toLowerCase();
        const any = f => f(raw) || f(label);
        const num = raw !== '' && w !== '' && !isNaN(raw) && !isNaN(w);
        const cmp = num ? raw - w : raw < w ? -1 : raw > w ? 1 : 0;
        switch (op) {
            case '=': return any(x => x === w);
            case '!=': return !any(x => x === w);
            case 'LIKE': return any(x => x.includes(w));
            case 'NOT LIKE': return !any(x => x.includes(w));
            case 'STARTSWITH': return any(x => x.startsWith(w));
            case 'ENDSWITH': return any(x => x.endsWith(w));
            case 'IN': return w.split(',').some(p => any(x => x === p.trim()));
            case 'NOT IN': return !w.split(',').some(p => any(x => x === p.trim()));
            case 'ISEMPTY': return raw === '';
            case 'ISNOTEMPTY': return raw !== '';
            case '>': return raw !== '' && cmp > 0;
            case '>=': return raw !== '' && cmp >= 0;
            case '<': return raw !== '' && cmp < 0;
            case '<=': return raw !== '' && cmp <= 0;
        }
    }
    function parse(table, text) {
        const sorts = [], said = [];
        const sets = text.trim().split('^NQ').map(part => {
            const groups = [];
            for (const term of part.split('^').filter(Boolean)) {
                const order = term.match(/^ORDERBY(DESC)?([a-z][a-z0-9_.]*)$/);
                if (order) {
                    const p = path(table, order[2]);
                    if (p.bad) throw p;
                    sorts.push({ parts: p.parts, dir: order[1] ? -1 : 1, label: p.label });
                    continue;
                }
                const or = groups.length > 0 && /^OR[a-z]/.test(term);
                const m = (or ? term.slice(2) : term).match(PATTERN);
                if (!m) throw { term };
                const p = path(table, m[1]);
                if (p.bad) throw p;
                const cond = { parts: p.parts, op: m[2], want: m[3], text: `${p.label} ${OPS.find(o => o[0] === m[2])[1]} ${m[3]}`.trim() };
                or ? groups[groups.length - 1].push(cond) : groups.push([cond]);
            }
            said.push(groups.map(g => g.length > 1 ? `(${g.map(c => c.text).join(' or ')})` : g[0].text).join(', and '));
            return groups;
        });
        return { sets, sorts, said: said.filter(Boolean).join('; or ') + (sorts.length ? `${said[0] ? ', ' : ''}sorted by ${sorts.map(s => s.label + (s.dir < 0 ? ', highest first' : '')).join(', then ')}` : '') };
    }
    function run(db, table, q) {
        const hit = db[table].filter(row => q.sets.some(groups => groups.every(g => g.some(c => test(valueAt(db, row, c.parts), c.op, c.want)))));
        return hit.sort((a, b) => {
            for (const s of q.sorts) {
                const x = valueAt(db, a, s.parts).raw, y = valueAt(db, b, s.parts).raw;
                const c = x !== '' && y !== '' && !isNaN(x) && !isNaN(y) ? x - y : x.localeCompare(y);
                if (c) return c * s.dir;
            }
            return 0;
        });
    }

    /* ---------- View ---------- */
    let view = { step: 1, table: '', id: '', query: '' };
    const href = (t, id) => '#' + t + (id ? '/' + encodeURIComponent(id) : '');
    const link = (t, id, text = id) => `<a href="${href(t, id)}" data-go="${esc(t)}" data-id="${esc(id || '')}">${esc(text)}</a>`;
    function show(v) {
        if (v.raw === '') return '<span class="empty">empty</span>';
        if (v.table) return link(v.table, v.id);
        if (v.raw === 'true' || v.raw === 'false') return `<span class="bool ${v.raw}">${v.raw}</span>`;
        return v.raw !== v.label && v.raw.toLowerCase() !== v.label.toLowerCase().replace(/[ -]/g, '_') ? `${esc(v.label)} <small class="raw">${esc(v.raw)}</small>` : esc(v.label);
    }

    function head(title, sub) {
        const m = meta[view.table];
        return `<header class="win-head">${sub}<h3>${title}</h3><p class="tech"><a href="/tables/${view.table}" class="tbl"><code>${view.table}</code></a>${m.ext ? ` extends <code>${esc(m.ext)}</code>` : ''}</p>${view.id ? '' : `<p class="what">${esc(m.what)}</p>`}</header>`;
    }
    function form() {
        const { step, table, id } = view, db = world(step), row = find(db, table, id);
        if (!row) return list();
        const before = step > 1 ? find(world(step - 1), table, id) : null;
        const s = steps[step - 1], here = s.go === table + ':' + id;
        const mark = here ? s.mark || [] : [];
        const isNew = (row._at || 1) === step && step > 1;
        const cells = columns(table).filter(k => k in row).map(k => {
            const v = read(row[k]), old = before && read(before[k]);
            const to = v.table || (meta[table].fields[k] || {}).target;
            const changed = old && old.raw !== v.raw;
            return `<div class="cell${to ? ' ref' : ''}${changed || mark.includes(k) ? ' hot' : ''}"><dt>${esc(labelOf(table, k))}${k[0] === '~' ? '' : ` <code>${esc(k)}</code>`}${to ? ` <a class="to" href="/tables/${to}" title="Reference to ${to}">${to}</a>` : ''}</dt><dd>${show(v)}${changed ? ` <small class="was">was ${old.raw === '' ? 'empty' : esc(old.label)}</small>` : ''}</dd></div>`;
        }).join('');
        const rel = [];
        for (const t in db) for (const k of columns(t)) {
            const rows = db[t].filter(r => { const v = read(r[k]); return v.table === table && v.id === id; });
            if (rows.length) rel.push(`<li><h5>${esc(meta[t].label)} <small>where ${esc(labelOf(t, k).toLowerCase())} is this record</small></h5><ul>${rows.map(r => `<li>${link(t, r.id)}${gist(t, r)}</li>`).join('')}</ul></li>`);
        }
        return head(esc(id), `<p class="up">${link(table, '', 'All ' + meta[table].label + ' records')}${isNew ? ' <b class="new">Created in this step</b>' : ''}</p>`) +
            `<dl class="form">${cells}</dl>` +
            (rel.length ? `<div class="related"><h4>Related lists</h4><ul>${rel.join('')}</ul></div>` : '');
    }
    const gist = (t, r) => { const k = ['short_description', 'name', 'display_name', 'state', '~State', '~Status', 'status'].find(k => r[k] && read(r[k]).label !== r.id); return k ? ` <span>${esc(read(r[k]).label)}</span>` : ''; };

    function list() {
        const { step, table, query } = view, db = world(step);
        const cols = columns(table).filter(k => !['number', 'display_name'].includes(k)).slice(0, 6);
        let rows = db[table], said = '', problem = '';
        if (query.trim()) {
            try { const q = parse(table, query); rows = run(db, table, q); said = q.said; }
            catch (e) {
                if (e instanceof Error) throw e;
                rows = [];
                problem = e.bad ? `There is no field called <code>${esc(e.bad)}</code>${e.table && e.table !== table ? ` on <code>${esc(e.table)}</code>` : ' on this table'}. A real instance would drop this condition and return too many rows, which is why the property <code>glide.invalid_query.returns_no_rows</code> exists.`
                    : `<code>${esc(e.term)}</code> is not a condition. Write a column name, an operator and a value, such as <code>${esc(cols.find(k => k[0] !== '~') || 'active')}=…</code>`;
            }
        }
        const later = records[table].length - db[table].length;
        const tips = tries[table] || [];
        const code = `var gr = new GlideRecord('${table}');\n${query.trim() ? `gr.addEncodedQuery('${query.trim().replace(/'/g, "\\'")}');\n` : ''}gr.query();\nwhile (gr.next()) {\n    gs.info(gr.getDisplayValue());\n}`;
        return head(esc(meta[table].label), '') +
            `<form class="query" id="query"><label for="q">Encoded query</label><div><input id="q" value="${esc(query)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="field=value^other_field!=value"><button class="btn">Run</button></div>` +
            (tips.length ? `<p class="tries">Try ${tips.map(t => `<button type="button" data-q="${esc(t)}"><code>${esc(t)}</code></button>`).join(' ')}</p>` : '') +
            `<p class="said" role="status">${problem || (said ? `${rows.length} of ${db[table].length} where ${esc(said)}` : '')}</p></form>` +
            (rows.length ? `<div class="scroll"><table class="grid"><thead><tr><th>Record</th>${cols.map(k => `<th>${esc(labelOf(table, k))}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${link(table, r.id)}</td>${cols.map(k => `<td>${show(read(r[k]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
                : problem ? '' : `<p class="none">${query.trim() ? 'No rows match.' : 'No rows yet at this point in the story.'}</p>`) +
            (later && !query.trim() ? `<p class="hint">${later} more ${later === 1 ? 'row appears' : 'rows appear'} later in the story.</p>` : '') +
            `<details class="as-code"><summary>The same thing in a script</summary><pre><code>${esc(code)}</code></pre></details>`;
    }

    function draw() {
        const { step, table, id } = view, s = steps[step - 1], db = world(step);
        $$('#route li').forEach((li, i) => { li.className = i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''; li.firstChild.toggleAttribute('aria-current', i + 1 === step); li.firstChild.title = steps[i].title; });
        $('#legNo').textContent = `Step ${step} of ${last}`;
        if ($('#legTitle').textContent !== s.title) { $('#legTitle').textContent = s.title; $('#legText').textContent = s.text; }
        $('#stepBack').disabled = step === 1;
        $('#stepNext').textContent = step === last ? 'Start again' : 'Next step';
        $('#toRecord').hidden = s.go === table + ':' + id;
        win.innerHTML = id ? form() : list();
        $('#sets').innerHTML = Object.keys(records).map(t => {
            const n = db[t].length, fresh = step > 1 && n > world(step - 1)[t].length;
            return `<li${t === table ? ' class="on"' : ''}><a href="${href(t)}" data-go="${t}" data-id="">${esc(meta[t].label)}</a> <span>${n}${fresh ? '<b class="sr"> new in this step</b>' : ''}</span>${fresh ? '<i class="dot"></i>' : ''}</li>`;
        }).join('');
    }
    function go(patch, how = 'push') {
        const moved = patch.table !== undefined || patch.id !== undefined;
        view = { ...view, ...(moved && patch.query === undefined ? { query: '' } : {}), ...patch };
        history[how + 'State']({ sim: view }, '', href(view.table, view.id));
        draw();
    }
    function toStep(n, how) {
        const [table, id] = split(steps[n - 1].go);
        go({ step: n, table, id }, how);
    }

    /* ---------- Input ---------- */
    document.addEventListener('click', e => {
        const a = e.target.closest('[data-go]');
        if (a && !e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            go({ table: a.dataset.go, id: a.dataset.id });
            if (win.getBoundingClientRect().top < 0 || win.getBoundingClientRect().top > innerHeight * .7) win.scrollIntoView();
            win.focus({ preventScroll: true });
        }
        const q = e.target.closest('[data-q]');
        if (q) { go({ query: q.dataset.q }, 'replace'); $('#q').focus(); }
        const s = e.target.closest('[data-step]');
        if (s) toStep(+s.dataset.step);
    });
    win.addEventListener('submit', e => { e.preventDefault(); go({ query: $('#q').value }, 'replace'); $('#q').focus(); });
    $('#stepNext').onclick = () => toStep(view.step === last ? 1 : view.step + 1);
    $('#stepBack').onclick = () => toStep(Math.max(1, view.step - 1));
    $('#toRecord').onclick = () => toStep(view.step);

    function open(state) {
        if (state && state.sim) { view = state.sim; return draw(); }
        const [t, id] = location.hash.slice(1).split('/').map(decodeURIComponent);
        // A link from the table index shows the finished story, where every row exists.
        if (records[t]) return go({ step: last, table: t, id: id || '' }, 'replace');
        const [table, first] = split(steps[0].go);
        view = { step: 1, table, id: first, query: '' };
        draw();
    }
    addEventListener('popstate', e => open(e.state));
    $('#records').hidden = false;
    open(history.state);
})();
