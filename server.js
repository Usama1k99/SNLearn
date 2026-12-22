const express = require('express');
const path = require('path');
const { modules, byId } = require('./data/site');
const dict = require('./data/tables');
const records = require('./data/records');
const map = require('./lib/map');
const content = require('./lib/content');
const { getSessionPrefs, setSessionPrefs } = require('./prefs-store');

const app = express();
const port = process.env.PORT || 3000;
const live = process.env.NODE_ENV === 'production';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));

const assets = { maxAge: live ? '1h' : 0 };
app.use('/styles', express.static(path.join(__dirname, 'styles'), assets));
app.use('/scripts', express.static(path.join(__dirname, 'scripts'), assets));
app.get('/favicon.svg', (req, res) => res.sendFile(path.join(__dirname, 'favicon.svg')));

Object.assign(app.locals, { modules, byId, dict });

/* ---------- Preferences ---------- */
const THEMES = ['auto', 'zurich', 'helsinki', 'xanadu', 'london', 'vancouver', 'tokyo', 'utah'];
const DEFAULT_PREFS = { theme: 'london', textSize: 'm', tilt: true, trains: true, backdrop: false, ringCursor: false };

// Only known keys with sane values are ever stored.
function cleanPrefs(input = {}) {
    const out = {};
    if (THEMES.includes(input.theme)) out.theme = input.theme;
    if (['s', 'm', 'l', 'xl'].includes(input.textSize)) out.textSize = input.textSize;
    for (const k of ['tilt', 'trains', 'backdrop', 'ringCursor']) if (typeof input[k] === 'boolean') out[k] = input[k];
    return out;
}
const sessionOf = req => (/^[\w-]{6,64}$/.test(req.headers['x-session-id'] || '') ? req.headers['x-session-id'] : null);

app.get('/api/user-prefs', async (req, res) => {
    const id = sessionOf(req);
    const saved = id ? await getSessionPrefs(id).catch(() => null) : null;
    res.json({ ...DEFAULT_PREFS, ...cleanPrefs(saved || {}) });
});
app.post('/api/user-prefs', async (req, res) => {
    const id = sessionOf(req);
    if (!id) return res.status(400).json({ success: false });
    const saved = await getSessionPrefs(id, false).catch(() => null);
    const prefs = { ...DEFAULT_PREFS, ...cleanPrefs(saved || {}), ...cleanPrefs(req.body) };
    await setSessionPrefs(id, { ...prefs, createdAt: saved && saved.createdAt });
    res.json({ success: true, prefs });
});

/* ---------- Pages ---------- */
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

app.get('/', (req, res) => {
    // Tables that more than one module points at: the real interchanges.
    const shared = dict.tables.map(t => {
        const users = new Set(t.refsIn.map(r => dict.byName[r.table].module));
        t.children.forEach(c => users.add(dict.byName[c].module));
        users.add(t.module);
        return { t, users: modules.filter(m => users.has(m.id)), n: t.refsIn.length + t.children.length };
    }).filter(x => x.users.length >= 3).sort((a, b) => b.users.length - a.users.length || b.n - a.n).slice(0, 8);
    res.render('home', { title: 'SNLearn: ServiceNow, module by module', map, shared, active: 'home' });
});

app.get('/search-index.json', wrap(async (req, res) => {
    const { pages, tables } = await content.siteIndex();
    res.set('Cache-Control', live ? 'public, max-age=3600' : 'no-store').json({ pages, tables });
}));

app.get('/tables', (req, res) => {
    res.render('tables', { title: 'Table index', active: 'tables', description: `${dict.tables.length} ServiceNow tables with fields, references and inheritance.` });
});
app.get('/tables/:name', wrap(async (req, res, next) => {
    const t = dict.byName[req.params.name];
    if (!t) return next();
    const { usedOn } = await content.siteIndex();
    res.render('table', { title: `${t.label} (${t.name})`, active: 'tables', description: t.what, t, module: byId[t.module], usedOn: usedOn[t.name] || [], sample: records.sampleFor(t.name) });
}));

app.get('/:module', (req, res, next) => {
    const module = byId[req.params.module];
    if (!module) return next();
    res.render('hub', { title: module.name, description: module.blurb, module, active: module.id });
});
app.get('/:module/:page', wrap(async (req, res, next) => {
    const slug = req.params.page.replace(/\.html$/, '');
    if (slug === 'index' && byId[req.params.module]) return res.redirect(301, `/${req.params.module}`);
    const p = await content.page(req.params.module, slug);
    if (!p) return next();
    const extra = slug === 'simulator' ? { sim: records.forModule(p.module.id) } : {};
    res.render('page', { title: `${p.page.title} | ${p.module.short}`, description: p.page.blurb, active: p.module.id, ...p, ...extra });
}));

app.use((req, res) => res.status(404).render('missing', { title: 'Page not found', active: '' }));
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).render('missing', { title: 'Something broke', active: '', broke: true });
});

if (require.main === module || !process.env.VERCEL) app.listen(port, () => console.log(`SNLearn is running at http://localhost:${port}`));

module.exports = app;
