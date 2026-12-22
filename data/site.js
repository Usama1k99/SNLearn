/**
 * The site map. Navigation, sidebar, page headers, search and the home map are
 * all rendered from this file, so adding a page here is enough to list it.
 *
 * `code` is the two-letter line code used in station badges (e.g. SM 04).
 */
const modules = [
    {
        id: 'basics', code: 'BA', short: 'Basics', name: 'Platform Basics',
        blurb: 'Start here if ServiceNow is new to you. Tables, forms, scripts, flows, security and integrations, in the order you will need them.',
        pages: [
            ['overview', 'What ServiceNow is', 'The problem it solves, who uses it, and how instances are organised.'],
            ['pdi-setup', 'Get your own instance', 'Claim a free developer instance and find your way around the interface.'],
            ['data-architecture', 'Tables, records and sys_ids', 'Inheritance, the dictionary, reference fields and dot-walking.'],
            ['forms-and-lists', 'Forms, lists and filters', 'Views, related lists, encoded queries and list controls.'],
            ['client-scripting', 'UI policies and client scripts', 'What runs in the browser, and when to avoid writing code at all.'],
            ['server-scripting', 'Business rules and script includes', 'GlideRecord, execution order, GlideAjax and events.'],
            ['flow-designer', 'Flow Designer', 'Triggers, actions, subflows, error handling and execution data.'],
            ['data-and-integrations', 'Imports, REST and events', 'Import sets, transform maps, inbound and outbound APIs, email.'],
            ['security-and-scopes', 'Security, scopes and update sets', 'How ACLs are evaluated, application scope, and moving work to production.'],
            ['app-builder-sandbox', 'Build a small app', 'A guided lab that builds an app from table to flow.'],
            ['data-model', 'Platform table reference', 'The system tables behind everything above.'],
            ['career-roadmap', 'Where to go next', 'Choosing a module and the certification path.']
        ]
    },
    {
        id: 'itsm', code: 'SM', short: 'ITSM', name: 'IT Service Management',
        blurb: 'Incident, problem, change, request, knowledge and service levels: the processes every other module borrows from.',
        pages: [
            ['overview', 'Overview and architecture', 'How the ITSM processes fit together, and who does what.'],
            ['data-model', 'Data model', 'Every ITSM table, its fields, and what points at it.'],
            ['incident-management', 'Incident and major incident', 'States, priority lookup, major incident handling and on-call.'],
            ['problem-management', 'Problem management', 'Root cause, known errors, problem tasks and risk acceptance.'],
            ['change-management', 'Change and release', 'Change models, risk, conflicts, approval policies and CAB.'],
            ['service-catalog', 'Service catalog and requests', 'Request, item and task, variables, and fulfilment flows.'],
            ['knowledge-management', 'Knowledge management', 'Article lifecycle, templates, user criteria and feedback.'],
            ['sla-management', 'Service level management', 'SLA definitions, task SLAs, schedules, breakdowns and repair.'],
            ['service-operations-workspace', 'Service Operations Workspace', 'Interactions, work routing and agent assist.'],
            ['walkup-and-cim', 'Walk-up and improvement', 'Walk-up queues, appointments, and continual improvement.'],
            ['developer-patterns', 'Developer patterns', 'Script includes, APIs and recipes that hold up in production.'],
            ['simulator', 'Record simulator', 'Follow one outage across linked records.']
        ]
    },
    {
        id: 'ham', code: 'HA', short: 'HAM', name: 'Hardware Asset Management',
        blurb: 'Physical assets from purchase order to disposal certificate, and how they stay in step with the CMDB.',
        pages: [
            ['overview', 'Overview and architecture', 'Asset versus CI, life cycle stages and hardware normalization.'],
            ['data-model', 'Data model', 'Asset, model, stockroom, procurement and HAM Pro tables.'],
            ['procurement', 'Procurement and receiving', 'Requests, sourcing, purchase orders and receiving slips.'],
            ['inventory', 'Stockrooms, transfers and audits', 'Stock rules, transfer orders, loaners, RMA and audits.'],
            ['disposal', 'Refresh, reclamation and disposal', 'Refresh lines, reclaim tasks and disposal order stages.'],
            ['developer-patterns', 'Developer patterns', 'Asset and CI sync, imports and automation recipes.'],
            ['simulator', 'Record simulator', 'Follow a laptop from order to disposal.']
        ]
    },
    {
        id: 'sam', code: 'SA', short: 'SAM', name: 'Software Asset Management',
        blurb: 'Discovery, normalization, entitlements and reconciliation: working out whether you own what you run.',
        pages: [
            ['overview', 'Overview and architecture', 'The compliance equation and the data that feeds it.'],
            ['data-model', 'Data model', 'Install, model, entitlement, result and SaaS tables.'],
            ['normalization', 'Discovery and normalization', 'From raw installs to normalized discovery models.'],
            ['saas-and-cloud', 'SaaS and cloud subscriptions', 'Integration profiles, subscriptions, SSO and spend.'],
            ['entitlements-and-allocations', 'Entitlements and allocations', 'Licence metrics, agreement types, and who gets a right.'],
            ['reconciliation', 'Reconciliation', 'How a compliance position is calculated, step by step.'],
            ['remediation', 'Remediation and reclamation', 'Remediation options, removal candidates and savings.'],
            ['developer-patterns', 'Developer patterns', 'Queries, custom metrics and integration recipes.'],
            ['simulator', 'Record simulator', 'Follow an install through to a compliance result.']
        ]
    },
    {
        id: 'irm', code: 'RM', short: 'IRM', name: 'Integrated Risk Management',
        blurb: 'Entities, controls, risks, audits, third parties and resilience, all built on one shared GRC core.',
        pages: [
            ['overview', 'Overview and architecture', 'The GRC core and the applications built on it.'],
            ['data-model', 'Data model', 'Document, content and item tables, and what extends them.'],
            ['risk-lifecycle', 'Risk management', 'Frameworks, statements, assessment, response and risk events.'],
            ['policy-compliance', 'Policy and compliance', 'Policies, control objectives, controls, exceptions and attestation.'],
            ['audit-regulatory', 'Audit and regulatory change', 'Engagements, control tests, workpapers and regulatory tasks.'],
            ['tprm', 'Third-party risk', 'Engagements, tiering, external assessments and due diligence.'],
            ['operational-resilience', 'Resilience and continuity', 'Impact analysis, plans, exercises and impact tolerance.'],
            ['continuous-monitoring', 'Indicators and monitoring', 'Indicator types, supporting data and the nightly run.'],
            ['issues-remediation', 'Issues and remediation', 'Where issues come from and how they close.'],
            ['developer-patterns', 'Developer patterns', 'Scripting against the GRC core safely.'],
            ['simulator', 'Record simulator', 'Follow a control failure to a closed issue.']
        ]
    },
    {
        id: 'secops', code: 'SO', short: 'SecOps', name: 'Security Operations',
        blurb: 'Security incidents, vulnerabilities, configuration findings and threat intelligence, tied to business context.',
        pages: [
            ['overview', 'Overview and architecture', 'What SecOps adds to the tools you already have.'],
            ['data-model', 'Data model', 'Security incident, vulnerability, compliance and threat tables.'],
            ['sir-lifecycle', 'Security incident response', 'States, process definitions, playbooks and reviews.'],
            ['vulnerability-response', 'Vulnerability response', 'Detections, vulnerable items, risk scores and exceptions.'],
            ['configuration-compliance', 'Configuration compliance', 'Test results, policies, technologies and remediation.'],
            ['threat-intelligence', 'Threat intelligence', 'Observables, indicators, STIX objects and MITRE ATT&CK.'],
            ['developer-patterns', 'Developer patterns', 'APIs, capability framework and integration recipes.'],
            ['simulator', 'Record simulator', 'Follow a phishing report through containment.']
        ]
    }
].map(m => ({
    ...m,
    url: `/${m.id}`,
    pages: m.pages.map(([slug, title, blurb], i) => ({
        slug, title, blurb, url: `/${m.id}/${slug}`,
        no: String(i + 1).padStart(2, '0')
    }))
}));

const byId = Object.fromEntries(modules.map(m => [m.id, m]));

function locate(moduleId, slug) {
    const module = byId[moduleId];
    if (!module) return {};
    const i = module.pages.findIndex(p => p.slug === slug);
    if (i === -1) return { module };
    return { module, page: module.pages[i], prev: module.pages[i - 1] || null, next: module.pages[i + 1] || null };
}

module.exports = { modules, byId, locate };
