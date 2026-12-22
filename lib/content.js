/**
 * Turns a page fragment into finished HTML: links table names to their reference
 * page, builds the "on this page" list and records which tables a page mentions.
 */
const path = require('path');
const ejs = require('ejs');
const { modules, byId, locate } = require('../data/site');
const dict = require('../data/tables');

const VIEWS = path.join(__dirname, '..', 'views');
const strip = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();

// Elements whose text must be left alone when linking table names.
const SKIP = /<(a|pre|button|h1|h2|h3|summary|script|style|svg|textarea|select)\b[^>]*>[\s\S]*?<\/\1>|<div class="mermaid"[^>]*>[\s\S]*?<\/div>/g;

function linkTables(html) {
    let out = '', last = 0;
    const swap = s => s.replace(/<code>([a-z][a-z0-9_]*)<\/code>/g, (m, n) =>
        dict.byName[n] ? `<a class="tbl" href="/tables/${n}"><code>${n}</code></a>` : m);
    for (const m of html.matchAll(SKIP)) {
        out += swap(html.slice(last, m.index)) + m[0];
        last = m.index + m[0].length;
    }
    return out + swap(html.slice(last));
}

function mentioned(html) {
    const seen = new Set();
    const extra = html.match(/<!--\s*tables:\s*([\s\S]*?)-->/);
    for (const m of html.matchAll(/<code>([a-z][a-z0-9_]*)(?:\.[a-z0-9_]+)?<\/code>/g)) if (dict.byName[m[1]]) seen.add(m[1]);
    if (extra) extra[1].split(/\s+/).filter(n => dict.byName[n]).forEach(n => seen.add(n));
    return [...seen];
}

function outline(html) {
    return [...html.matchAll(/<section[^>]*\bid="([^"]+)"[^>]*>\s*(?:<!--[\s\S]*?-->\s*)?<h2[^>]*>([\s\S]*?)<\/h2>/g)]
        .map(m => ({ id: m[1], label: strip(m[2]) }));
}

const cache = new Map();
const live = process.env.NODE_ENV === 'production';

async function page(moduleId, slug) {
    const key = `${moduleId}/${slug}`;
    if (live && cache.has(key)) return cache.get(key);
    const where = locate(moduleId, slug);
    if (!where.page) return null;
    const raw = await ejs.renderFile(path.join(VIEWS, 'pages', moduleId, slug + '.ejs'), { ...where, dict, modules }, { root: VIEWS });
    const result = { ...where, body: linkTables(raw), toc: outline(raw), tables: mentioned(raw), words: sectionWords(raw) };
    if (live) cache.set(key, result);
    return result;
}

const COMMON = new Set('the and for that this with from are you your have has not but can one two its they them their when what which who how why was were will would than then there here into out over under more most less only also same such each other another any all some may must should does did done make made use used using see per via etc has had been being about after before between because while where'.split(' '));

/** The distinct words of each section, so search can match body text and not only headings. */
function sectionWords(html) {
    const out = {};
    for (const m of html.matchAll(/<section[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
        const text = strip(m[2].replace(/<div class="mermaid"[\s\S]*?<\/div>/g, ' ').replace(/<\/?(td|th|li|p|h\d|div|code|pre)[^>]*>/g, ' ')).toLowerCase();
        out[m[1]] = [...new Set(text.match(/[a-z0-9][a-z0-9_.-]*[a-z0-9]/g) || [])].filter(w => w.length > 2 && !COMMON.has(w)).join(' ');
    }
    return out;
}

let index;
/** Everything searchable, plus the reverse lookup from table to pages. */
async function siteIndex() {
    if (index && live) return index;
    const pages = [], usedOn = {};
    for (const m of modules) for (const p of m.pages) {
        const r = await page(m.id, p.slug);
        pages.push({ t: p.title, m: m.id, u: p.url, k: p.blurb, s: r.toc.map(x => [x.label, x.id, r.words[x.id] || '']) });
        r.tables.forEach(n => (usedOn[n] = usedOn[n] || []).push({ url: p.url, title: p.title, module: m }));
    }
    const tables = dict.tables.map(t => [t.name, t.label, t.module]);
    return (index = { pages, tables, usedOn });
}

module.exports = { page, siteIndex, byId, strip };
