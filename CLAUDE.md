# SNLearn

A ServiceNow study guide. Node, Express 5 and EJS, no build step, deployed on Vercel.

- Run it: `node server.js`, then open http://localhost:3000 (set `PORT` to change it).
- `master` is production. **Every push to `master` goes live on Vercel**, so push there only when the user asks.
- `user-prefs.json` stores visitors' display settings when running locally. Testing changes it. Restore it before committing: `git checkout -- user-prefs.json`.

## The idea behind the design

The site is a transit map. Keep to these meanings when adding anything.

| On the map | In the site |
| --- | --- |
| Line | A module. Its colour is the only accent on its pages |
| Stop | A page, numbered `BA 01`, `SM 04` and so on |
| Interchange (large circle) | A table that several modules share |
| Train | Decoration. It waits at crossings, worked out from the geometry |

## Structure

| Path | Holds |
| --- | --- |
| `data/site.js` | **The site map**: modules and pages. Navigation, hubs, sidebar, headers, previous/next, search and the home page all read it |
| `data/tables/<module>.js` | The table dictionary. `platform.js` belongs to the module `basics` |
| `data/tables/dsl.js` | The notation for dictionary entries |
| `data/tables/index.js` | Joins the files. Works out children, ancestry and incoming references |
| `data/tables/verified.json` | Table names confirmed in the ServiceNow documentation |
| `data/records/<module>.js` | The simulator story and its sample records |
| `data/records/index.js` | Joins the stories and adds field labels from the dictionary |
| `lib/map.js` | Geometry of the home map: lines, interchanges, crossings |
| `lib/content.js` | Renders a page, links table names, builds the outline and the search index |
| `views/pages/<module>/<slug>.ejs` | Page content only: no layout, header or navigation |
| `views/page.ejs`, `hub.ejs`, `home.ejs`, `table.ejs`, `tables.ejs` | Layouts |
| `views/partials/` | Top bar, sidebar, footer and dialogs, table list, simulator |
| `styles/site.css`, `home.css`, `simulator.css` | Styles. Theme colours are at the top of `site.css` |
| `scripts/` | Browser code only. Everything in this folder is public |

Routes come from the data: `/<module>`, `/<module>/<slug>`, `/tables`, `/tables/<name>`. **Do not add routes for a new module or page.**

---

## Adding a module

Work in this order. Steps 1 to 7 are all required. The examples use a possible module `hrsd`. Their field names and state values only show the format and have not been checked, so do not copy them.

### Checklist

- [ ] 1. Research: tables, states and terms confirmed in the ServiceNow docs
- [ ] 2. `data/site.js`: module and pages
- [ ] 3. `styles/site.css`: colours in every theme, and the line rule
- [ ] 4. `data/tables/hrsd.js`, registered in `data/tables/index.js`, names in `verified.json`
- [ ] 5. `views/pages/hrsd/*.ejs`: one file for each page
- [ ] 6. `data/records/hrsd.js`, registered in `data/records/index.js`
- [ ] 7. `lib/map.js` and `views/home.ejs`: the line, its label and its interchanges
- [ ] 8. Small lists that name modules (see step 8)
- [ ] 9. Tests

### 1. Research first

Never write a table name, column, state value, role, property or job name from memory. The first version of this site had about 25 invented table names.

- Check each one on `https://www.servicenow.com/docs/`. The pages need JavaScript, but the search behind them can be called directly: `POST https://www.servicenow.com/docs/api/khub/clustered-search` with `{"query":"\"sn_hr_core_case\"","contentLocale":"en-US","paging":{"perPage":5,"page":1}}`.
- The "Installed with ..." and "Components installed with ..." pages list a product's tables, roles, properties and scheduled jobs. Start there.
- If something cannot be confirmed, leave it out or mark it. See `~Label` and `verified.json` below.
- Do not invent statistics, prices or percentages. Mark example figures as examples.

### 2. The site map: `data/site.js`

```js
{
    id: 'hrsd', code: 'HR', short: 'HRSD', name: 'HR Service Delivery',
    blurb: 'One sentence on what the module is for.',
    pages: [
        ['overview', 'Overview and architecture', 'One line about the page.'],
        ['data-model', 'Data model', '...'],
        // topic pages, in the order somebody should learn them
        ['developer-patterns', 'Developer patterns', '...'],
        ['simulator', 'Record simulator', 'What the story is about.']
    ]
}
```

- `id` is used in URLs, file names, CSS variables and `data-line`. Lower case, no spaces. It must not be `tables`, `api`, `styles` or `scripts`.
- `code` is two letters and unique. `short` has to fit in the navigation bar.
- **Three slugs are fixed.** `overview` comes first, because search lists it. `data-model` gets the full table list added. `simulator` comes last and loads the simulator. The hub page links to the last two.
- The order of `pages` is the reading order and sets the page numbers.
- After adding a module, check the navigation bar between 900 and 1200 px. A seventh item may need less padding.

### 3. Colours: `styles/site.css`

Every module needs three colours in light and dark, plus one rule.

| Variable | Used for | Rule |
| --- | --- | --- |
| `--line-hrsd` | Lines, dots, borders | Clearly different from the other lines |
| `--text-hrsd` | Links and text | Contrast of at least 4.5:1 on `--ground` and `--panel` |
| `--plate-hrsd` | Solid cards on the home page, same in every theme | At least 4.5:1 with the text on it |

Add them in **all** of these blocks:

1. `:root, [data-theme="zurich"]`: `--line-` and `--text-`
2. `[data-theme="helsinki"]`: `--text-`
3. `[data-theme="xanadu"]`: `--text-`
4. `[data-theme="helsinki"], [data-theme="xanadu"]`: `--line-`. Without it, the theme previews show the wrong colour
5. The shared dark block (`london`, `vancouver`, `tokyo`, `utah`): `--line-` and `--text-`
6. The plates block: `--plate-`
7. A new rule beside the others: `[data-line="hrsd"] { --line: var(--line-hrsd); --line-text: var(--text-hrsd); --plate: var(--plate-hrsd); --plate-on: #fff; }`

Taken already: yellow (Basics), blue (ITSM), orange (HAM), green (SAM), purple (IRM), red (SecOps). Teal, pink and brown are free.

### 4. The table dictionary: `data/tables/hrsd.js`

List **every table the module uses**, not only the famous ones: link tables, tasks, configuration, results. Existing modules have about 65 to 150.

```js
const { t, out } = require('./dsl').collector('hrsd');

let area = 'Cases';
t('sn_hr_core_case', 'HR Case', { area, ext: 'task', roles: 'sn_hr_core.case_reader', what: 'One question or request from an employee.', fields: `
  number | string | HRC0001234
  subject_person | ref:sys_user | The employee it is about.
  state | int | 10 Ready, 18 Work in Progress, 3 Closed Complete.
  assignment_group=Team | ref:sys_user_group |
  ~Case score | int | Only the label is documented.
`, note: 'Anything surprising that a reader should know.' });

module.exports = out;
```

| Part | Meaning |
| --- | --- |
| `area` | Heading in the table list. Change it as you move through the module |
| `ext` | The parent table. Do not repeat fields inherited from it |
| `column \| type \| note` | One field. The label is made from the column name |
| `column=Label` | Sets the label when the made one is wrong |
| `~Label` | The label is documented and the column name is not |
| Types | `ref:<table>`, `list:<table>`, `choice`, `string`, `html`, `int`, `decimal`, `bool`, `date`, `datetime`, `duration`, `currency`, `journal`, `document`, `script`, `conditions`, `json` |

- Write **every** reference as `ref:`. Relationships, "points here" lists and the interchanges are worked out from them.
- A table may exist only once in the whole dictionary. A duplicate stops the server from starting. If another module already has it, refer to it and do not copy it.
- Shared platform tables, such as `sys_user` or `cmdb_ci`, belong in `platform.js`.
- Register the file: add `'hrsd'` to `modules` in `data/tables/index.js`.
- Add each confirmed name to `verified.json` as `"name": 1`. Any name that is not there is shown on the site as unconfirmed, so never add one you have not checked.

### 5. The pages: `views/pages/hrsd/<slug>.ejs`

Each page in `site.js` needs a file, or it returns a 404. A page is a list of sections and nothing else:

```html
<section class="content-section" id="what-a-case-is">
<h2>What a case is</h2>
<p>A case is a row in <code>sn_hr_core_case</code>.</p>
</section>
```

**Done for you, so do not write it by hand:** page title, previous and next, sidebar outline (from `id` and `h2`), links on table names, "Tables on this page", heading links, copy buttons, code colours and the search index.

- The `id` must be unique on the page, and `<h2>` must be the first thing in the section. Other pages link to ids, so do not rename them without searching for links.
- Put table names in `<code>`. They link by themselves, except in headings, code blocks and diagrams.
- Tables that appear only in a diagram: list them in a comment, `<!-- tables: sn_hr_core_case sn_hr_core_task -->`.

Blocks to use. Copy one from an existing page:

| Block | Markup |
| --- | --- |
| Table | `div.data-table-wrapper > table.data-table` with `thead` and `tbody` |
| Note | `div.info-card.info-card--tip` (or `--warning`, `--important`, `--danger`) `> div.info-card-title` and `p` |
| Points side by side | `div.feature-grid > div.feature-card > h4` and `p` |
| Short process | `div.flow-container > div.flow-step > div.flow-step-label` and `div.flow-step-desc` |
| Formula | `div.formula-block > div.formula-content` and `div.formula-caption` |
| Code | `div.code-block > div.code-header > span.code-lang`, then `pre > code.language-javascript` |
| Diagram | `div.diagram-block > div.diagram-title` and `div.mermaid` |

In diagrams, escape HTML: `--&gt;` for arrows and `&lt;br/&gt;` for a line break. Mark the one or two most important boxes with `class CASE key`. Do not set colours. They come from the theme. Do not use `subgraph`: its boxes add a second background and lines run through their titles. Show a group in the labels of the boxes or arrows.

**What each page has to cover**

| Page | Must contain |
| --- | --- |
| `overview` | What it is for, the main idea, how the parts connect (diagram), roles, one example from start to finish, and **where it meets other modules** |
| `data-model` | The shape of the module (diagram), relationship diagrams, which table to use when, common joins and queries. The full table list is added below it |
| Topic pages | Purpose, tables, states with their values, how it is configured, what goes wrong and why |
| `developer-patterns` | Script includes, APIs, queries, flows, common mistakes |
| `simulator` | An empty file is enough. The story is in `data/records` |

**Writing style**

- Plain words and short sentences, for a reader who is new to it. British spelling (licence, colour).
- Say what something does and when to use it. No marketing words such as seamless, robust, leverage, empower or unlock.
- Sentence case headings. No em dashes, emoji, ALL-CAPS labels or "Label: explanation" headings.
- Prefer a table to a long list, and one good example to three weak ones.
- Give the reason behind a rule, and the trap that people fall into.

### 6. The simulator: `data/records/hrsd.js`

One connected story of about 12 to 14 steps, told through records. Read `data/records/itsm.js` first.

```js
module.exports = {
    story: {
        title: '...', intro: '...',
        steps: [
            { go: 'sn_hr_core_case:HRC0001234', mark: ['state', 'subject_person'], title: '...', text: '...',
              set: { 'sn_hr_core_case:HRC0001234': { state: '18|Work in Progress' } } }
        ]
    },
    tries: { sn_hr_core_case: ['state!=3^subject_person.department=Finance'] },
    records: {
        sn_hr_core_case: [
            { id: 'HRC0001234', number: 'HRC0001234', state: '10|Ready', subject_person: '@sys_user:Beth Anglin' },
            { _at: 4, id: 'HRC0001240', number: 'HRC0001240', state: '10|Ready' }
        ],
        sys_user: [{ id: 'Beth Anglin', name: 'Beth Anglin', department: 'Finance' }]
    }
};
```

| Part | Meaning |
| --- | --- |
| `go` | The record a step opens, `table:id` |
| `mark` | Fields to highlight. They must exist on that record |
| `set` | Changes made in this step. They stay for later steps, and the old value is shown |
| `_at` | The step a record first appears in. Leave out for step 1 |
| `'@table:id'` | A reference. The target must be in `records` too |
| `'value\|Label'` | A choice |
| `'~Label'` | A field known only by its label, the same as in the dictionary |
| `tries` | Example encoded queries shown above a list |

- **Every table in `records` must be in the dictionary**, or the server fails when the page opens.
- Keep dates, counts and sums consistent. If the text says "91 days ago", the dates must agree.
- Use the sample people from ServiceNow demo data (Abel Tuter, Beth Anglin, David Loo, Fred Luddy) and `example.com`.
- Register the file in `sets` in `data/records/index.js`.

### 7. The map and its interchanges: `lib/map.js`

**The server does not start if a module in `site.js` has no line here.**

1. **`LINES.hrsd`**: the corner points, on a canvas of 1200 × 540.
   - Only horizontal, vertical and 45° segments.
   - Make it long enough for its stops, about 60 units for each page.
   - Keep parallel lines at least 60 units apart. Never let two lines share a stretch of track.
   - Keep the start free, because the label sits about 46 units above it.
2. **`INTERCHANGES`**: go through a real shared table.
   - Which tables are shared is decided by the dictionary, not by taste. A module shares a table if one of its tables references it (`ref:`) or extends it.
   - If the line passes through an existing interchange, add `'hrsd'` to its `lines`. The coordinates in `at` must lie exactly on every line listed.
   - For a new one: `{ table, at, lines, label: [dx, dy, 'start' | 'middle' | 'end'] }`. Choose a corner for the label where no line runs through it.
   - Aim for at least two interchanges. HR, for example, meets the others at `task` and `sys_user`.
3. **`CROSSINGS`**: add every point where the line crosses another **without** sharing a table. It keeps stops off the crossing.
4. Leave at least 90 units between two crossings on the same line, so that trains have room to wait.

Trains need no setup. `scripts/home.js` finds the crossings and adds signals by itself.

In `views/home.ejs`:
- Labels are drawn above the start of a line. Look at the `terminus` block if the new one overlaps something.
- The list "Where the lines meet" is generated. It shows tables used by three or more modules.

**Say it in the content too.** An interchange on the map is only useful if the pages explain it:
- On the new module's `overview`, add a section on where it meets the others, with links. For example, an HR offboarding case starts a laptop reclaim in [HAM](/ham) and takes back licences in [SAM](/sam).
- Go to the modules on the other side and link back from the page where a reader would need it.

### 8. Places that name modules by hand

Search the project for `secops` to find them all. At the time of writing:

| File | What to change |
| --- | --- |
| `scripts/site.js`, `LINES` in the backdrop | Add the id, and change `Math.random() * 6` to the new count |
| `scripts/chooser.js` and `views/pages/basics/career-roadmap.ejs` | Offer the module as an answer |
| `views/home.ejs`, `views/tables.ejs` | The words "six modules" |
| `views/home.ejs` tickets | Check the grid when the number of modules changes |

### 9. Test before committing

There is no test suite, so do these by hand or with Playwright.

1. The server starts. This catches duplicate tables and a missing map line.
2. Every new page, the hub and a few `/tables/<name>` pages return 200. All internal links and `#anchors` work.
3. Every diagram draws. A broken one shows its source text.
4. The simulator: click through all steps, open every table, run every query in `tries`.
5. The home map: labels are readable, stops do not touch, interchanges sit on their lines, trains do not overlap.
6. Widths of 360, 390, 768, 1024, 1440 and 1920 px: nothing scrolls sideways.
7. At least London (the default), Zurich and one more dark theme: text contrast of 4.5:1.
8. Search finds a word from the body of a new page.
9. No console errors.
10. `user-prefs.json` is restored.

---

## Adding one page to an existing module

1. Add it to `pages` in `data/site.js`. Page numbers after it move up by one.
2. Create `views/pages/<module>/<slug>.ejs`.
3. Add any new tables to the dictionary and to `verified.json`.
4. Look at the home map. The stops spread themselves out again.

## Design rules

- London is the default theme. All seven themes must work.
- Use the CSS variables (`--ground`, `--panel`, `--sunk`, `--rule`, `--ink`, `--ink-2`, `--line`, `--line-text`). Never write a colour into a page or component.
- Keep: 3D tilt on cards, the sidebar at the left edge with filled stops, and content that fills the space beside it.
- Do not bring back: reading trackers, particle effects, gradients, glow, or a different accent colour within a module.
- Everything works with a keyboard, on touch, and with reduced motion.
- Effects are optional, and are switched in the Display settings. A new setting needs a default in `scripts/boot.js` **and** `server.js`, and its key in `cleanPrefs` in `server.js`.
