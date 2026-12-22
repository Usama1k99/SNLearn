/**
 * Compact notation for table entries.
 *
 *   t('incident', 'Incident', { ext: 'task', area: 'Incident', what: '…', fields: `
 *     caller_id | ref:sys_user | Person affected.
 *     ~Rights owned | int | Documented by label only; column name not confirmed.
 *     state=State | choice | 1 New, 2 In Progress
 *   `, note: '…' })
 *
 * Types: ref:<table>, list:<table>, choice, string, html, int, decimal, bool, date,
 * datetime, duration, currency, journal, document, script, conditions, json.
 */
const ACRONYMS = { id: 'ID', ci: 'CI', url: 'URL', ip: 'IP', po: 'PO', sla: 'SLA', cab: 'CAB', gl: 'GL', html: 'HTML', api: 'API', sys: 'Sys', kb: 'KB', rto: 'RTO', rpo: 'RPO', cve: 'CVE', cwe: 'CWE', cpu: 'CPU', sam: 'SAM', ham: 'HAM', rma: 'RMA', cmdb: 'CMDB', os: 'OS', ttr: 'TTR' };

function labelFrom(column) {
    const words = column.replace(/^u_/, '').split('_').filter(Boolean).map(w => ACRONYMS[w] || w);
    const s = words.join(' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function parseFields(src) {
    return (src || '').split('\n').map(l => l.trim()).filter(Boolean).map(line => {
        const [head, type = 'string', ...rest] = line.split('|').map(s => s.trim());
        let column = head, label;
        if (head.startsWith('~')) { column = ''; label = head.slice(1); }
        else if (head.includes('=')) { [column, label] = head.split('=').map(s => s.trim()); }
        const m = type.match(/^(ref|list):(.+)$/);
        // A reference labelled "Caller ID" on a real form reads "Caller".
        if (label === undefined) label = labelFrom(m ? head.replace(/_id$/, '') : head);
        return { column, label, type: m ? m[1] : type, target: m ? m[2] : null, note: rest.join(' | ') };
    });
}

function collector(moduleId) {
    const out = [];
    const t = (name, label, o = {}) => out.push({
        name, label, module: moduleId,
        ext: o.ext || null, area: o.area || 'General',
        what: o.what || '', note: o.note || '', roles: o.roles || '',
        fields: parseFields(o.fields)
    });
    return { t, out };
}

module.exports = { collector };
