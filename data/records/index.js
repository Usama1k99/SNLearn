/**
 * Sample records for the simulators. Each module file holds one connected story, so
 * every reference can be followed to a real row.
 */
const dict = require('../tables');

const sets = {
    itsm: require('./itsm'),
    ham: require('./ham'),
    sam: require('./sam'),
    irm: require('./irm'),
    secops: require('./secops')
};

/** Record set plus the field metadata the browser needs to draw forms. */
function forModule(id) {
    const set = sets[id];
    if (!set) return null;
    const meta = {};
    for (const name of Object.keys(set.records)) {
        const t = dict.byName[name];
        const chain = [name, ...t.ancestry].map(n => dict.byName[n]).filter(Boolean);
        const fields = {};
        for (const c of chain) for (const f of c.fields) if (f.column && !fields[f.column]) fields[f.column] = { label: f.label, type: f.type, target: f.target, note: f.note };
        meta[name] = { label: t.label, what: t.what, ext: t.ext, fields };
    }
    return { ...set, meta };
}

function sampleFor(name) {
    for (const [module, set] of Object.entries(sets)) if (set.records[name]) return { module, rows: set.records[name] };
    return null;
}

module.exports = { forModule, sampleFor, sets };
