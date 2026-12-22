/**
 * Joins the per-module dictionaries and works out, for every table, what extends it
 * and what references it. Pages never hand-write those lists.
 */
const modules = ['platform', 'itsm', 'ham', 'sam', 'irm', 'secops'];
const tables = modules.flatMap(m => require(`./${m}`));

let verified = {};
try { verified = require('./verified.json'); } catch (e) { /* optional */ }

const byName = {};
for (const t of tables) {
    if (byName[t.name]) throw new Error(`Duplicate table entry: ${t.name}`);
    byName[t.name] = t;
}

for (const t of tables) { t.children = []; t.refsIn = []; t.confirmed = !!verified[t.name]; }
for (const t of tables) {
    if (t.ext && byName[t.ext]) byName[t.ext].children.push(t.name);
    for (const f of t.fields) {
        if (f.target && byName[f.target]) byName[f.target].refsIn.push({ table: t.name, column: f.column, label: f.label });
    }
}

/** ['sn_risk_mitigation_task', 'sn_risk_response_task', …, 'task'] */
function ancestry(name) {
    const chain = [];
    let cur = byName[name] ? byName[name].ext : null;
    while (cur && chain.length < 12) { chain.push(cur); cur = byName[cur] ? byName[cur].ext : null; }
    return chain;
}
for (const t of tables) t.ancestry = ancestry(t.name);

function forModule(id) { return tables.filter(t => t.module === id); }

function areas(list) {
    const m = new Map();
    for (const t of list) { if (!m.has(t.area)) m.set(t.area, []); m.get(t.area).push(t); }
    return [...m].map(([name, items]) => ({ name, items, id: 'area-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
}

module.exports = { tables, byName, forModule, areas, ancestry };
