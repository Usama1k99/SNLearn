/**
 * Geometry for the home-page line map. Lines are drawn on 45° angles; stations are
 * spread along each line by distance, and interchanges sit where lines really cross.
 */
const { modules, byId } = require('../data/site');

const W = 1200, H = 540;
const LINES = {
    basics: [[60, 490], [130, 490], [300, 320], [300, 110], [370, 40], [620, 40]],
    itsm: [[60, 180], [140, 260], [1140, 260]],
    ham: [[780, 50], [780, 260], [940, 420], [1140, 420]],
    sam: [[60, 360], [120, 420], [940, 420], [1020, 500], [1140, 500]],
    irm: [[230, 500], [320, 500], [700, 120], [1140, 120]],
    secops: [[440, 140], [620, 320], [720, 320], [860, 180], [1140, 180]]
};
const INTERCHANGES = [
    { table: 'sys_user', at: [300, 260], lines: ['basics', 'itsm'], label: [-14, -20, 'end'] },
    { table: 'task', at: [560, 260], lines: ['itsm', 'irm', 'secops'], label: [0, -30, 'middle'] },
    { table: 'cmdb_ci', at: [780, 260], lines: ['itsm', 'ham', 'secops'], label: [-16, -20, 'end'] },
    { table: 'core_company', at: [400, 420], lines: ['sam', 'irm'], label: [16, 30, 'start'] },
    { table: 'alm_asset', at: [940, 420], lines: ['ham', 'sam'], label: [22, -16, 'start'] }
];

// Lines that cross here without sharing a table, so no station may sit on them.
const CROSSINGS = [[780, 120], [200, 420]];

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function pointAt(points, d) {
    for (let i = 1; i < points.length; i++) {
        const seg = dist(points[i - 1], points[i]);
        if (d <= seg || i === points.length - 1) {
            const k = Math.min(1, d / seg);
            return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * k, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * k];
        }
        d -= seg;
    }
}

/** SVG path with softened corners. */
function pathOf(points, r = 18) {
    let s = `M${points[0]}`;
    for (let i = 1; i < points.length - 1; i++) {
        const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
        const a = Math.min(r, dist(p, c) / 2), b = Math.min(r, dist(c, n) / 2);
        const from = [c[0] + (p[0] - c[0]) * a / dist(p, c), c[1] + (p[1] - c[1]) * a / dist(p, c)];
        const to = [c[0] + (n[0] - c[0]) * b / dist(c, n), c[1] + (n[1] - c[1]) * b / dist(c, n)];
        s += ` L${from.map(v => v.toFixed(1))} Q${c} ${to.map(v => v.toFixed(1))}`;
    }
    return s + ` L${points[points.length - 1]}`;
}

function build() {
    const lines = modules.map(m => {
        const pts = LINES[m.id];
        const total = pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
        const mine = INTERCHANGES.filter(x => x.lines.includes(m.id));
        // Candidate positions that keep clear of interchanges, then spread evenly.
        const free = [];
        for (let d = 0; d <= total; d += 4) {
            const p = pointAt(pts, d);
            if (INTERCHANGES.every(x => dist(x.at, p) > 38) && CROSSINGS.every(c => dist(c, p) > 24)) free.push(p);
        }
        const n = m.pages.length;
        const stations = m.pages.map((page, i) => {
            const p = free[Math.round(i * (free.length - 1) / (n - 1))];
            return { ...page, x: +p[0].toFixed(1), y: +p[1].toFixed(1) };
        });
        return { id: m.id, code: m.code, short: m.short, name: m.name, url: m.url, d: pathOf(pts), start: pts[0], stations, meets: mine.map(x => x.table) };
    });
    return { W, H, lines, interchanges: INTERCHANGES.map(x => ({ ...x, names: x.lines.map(l => byId[l].short) })) };
}

module.exports = build();
