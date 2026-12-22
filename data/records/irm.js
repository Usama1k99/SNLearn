module.exports = {
    story: {
        title: 'An access review nobody did',
        intro: 'ISO 27001 says access rights must be reviewed. Follow that single sentence until it becomes a failed control on one system, and then a fixed one.',
        steps: [
            { go: 'sn_compliance_citation:A.5.18', mark: ['document', 'reference'], title: 'It starts with a clause', text: 'The standard is an authority document, and this is one of its citations. It says what must be true. It does not say how.' },
            { go: 'sn_compliance_policy_statement:Access rights are reviewed every quarter', mark: ['name', 'classification'], title: 'Say it in your own words', text: 'The control objective turns the clause into something you can check. Linked to other citations, it would answer SOC 2 and PCI DSS as well.' },
            { go: 'sn_grc_profile_type:Business critical applications', mark: ['table', 'condition'], title: 'Where does it apply?', text: 'An entity type is a query. Every record that matches becomes an entity. Here it finds business applications marked most critical.' },
            { go: 'sn_grc_profile:Payroll application', mark: ['table', 'applies_to', 'owned_by'], title: 'A real thing', text: 'Payroll matched, so it has an entity. The entity points at the application record, and the owner came from a field on it.' },
            { go: 'sn_compliance_control:CTRL0004120', mark: ['content', 'profile', 'state', 'status'], title: 'Objective plus entity', text: 'Because the objective is linked to the entity type, a control was generated for Payroll. It is one of eleven, one for each critical application.' },
            { go: 'sn_grc_indicator:IND0002077', mark: ['type', 'collection_frequency', 'item'], title: 'Let the platform check', text: 'A basic indicator looks for a completed access review in the last 90 days. No review means it fails.' },
            { go: 'sn_grc_indicator_result:Payroll, 11 September', mark: ['passed', 'value'], title: 'It fails', text: 'The nightly run finds the last review was 91 days ago, one day too many. It stores the value and evidence, not only a red light.', set: { 'sn_compliance_control:CTRL0004120': { status: 'non_compliant|Non compliant' }, 'sn_grc_indicator:IND0002077': { '~Last result passed': 'false' } } },
            { go: 'sn_risk_risk:RSK0001318', mark: ['~Calculated score', 'statement'], title: 'The risk moves too', text: 'This control reduces the risk of payroll fraud. When the control fails, the calculated score rises above the residual score, and nobody had to reassess anything.', set: { 'sn_risk_risk:RSK0001318': { '~Calculated score': 'High' } } },
            { go: 'sn_grc_issue:ISS0005006', mark: ['state', 'item', 'assigned_to', 'due_date'], title: 'Somebody has to act', text: 'An issue is raised against the control and goes to its owner with a due date.' },
            { go: 'sn_grc_task:GRCTASK0009034', mark: ['parent', 'state', 'short_description'], title: 'Remediate', text: 'The owner chooses to remediate and creates two tasks: do the review now, and schedule it so it happens without being asked.', set: { 'sn_grc_issue:ISS0005006': { state: 'respond|Respond', response: 'Remediate' } } },
            { go: 'sn_grc_indicator_result:Payroll, 16 October', mark: ['passed', 'value'], title: 'Proof, not a promise', text: 'The review is done. The next run finds it and passes. This is what closes the loop, not the task being ticked off.', set: { 'sn_grc_task:GRCTASK0009034': { state: '3|Closed Complete' }, 'sn_grc_task:GRCTASK0009035': { state: '3|Closed Complete' }, 'sn_grc_issue:ISS0005006': { state: 'closed|Closed' }, 'sn_compliance_control:CTRL0004120': { status: 'compliant|Compliant' }, 'sn_grc_indicator:IND0002077': { '~Last result passed': 'true' }, 'sn_risk_risk:RSK0001318': { '~Calculated score': 'Moderate' } } },
            { go: 'sn_audit_control_test:CTST0000640', mark: ['control', '~Design effectiveness', '~Operation effectiveness'], title: 'The auditor arrives', text: 'In November, internal audit tests the same control. They find the results, the issue and the fix already on record. Design is effective. Operation was not for the full period, and they say so.' }
        ]
    },
    // Encoded queries offered above each list.
    tries: {
        sn_compliance_control: ['status=non_compliant', 'owner.department=Finance^key_control=true'],
        sn_grc_indicator_result: ['passed=false', 'indicator.item.profile=Payroll application'],
        sn_grc_issue: ['state!=closed^due_date<2026-11-01'],
        sn_compliance_m2m_statement_citation: ['citation.document=SOC 2']
    },
    records: {
        sn_compliance_authority_document: [
            { id: 'ISO/IEC 27001:2022', name: 'ISO/IEC 27001:2022', state: 'published|Published' },
            { id: 'SOC 2', name: 'SOC 2 Trust Services Criteria', state: 'published|Published' }
        ],
        sn_compliance_citation: [
            { id: 'A.5.18', reference: 'A.5.18', name: 'Access rights', document: '@sn_compliance_authority_document:ISO/IEC 27001:2022', description: 'Access rights are to be provisioned, reviewed, modified and removed in line with policy.', active: 'true' },
            { id: 'CC6.3', reference: 'CC6.3', name: 'Access is modified or removed', document: '@sn_compliance_authority_document:SOC 2', active: 'true' }
        ],
        sn_compliance_policy: [
            { id: 'Access control policy', name: 'Access control policy', state: 'published|Published', type: 'Policy', owner: '@sys_user:Beth Anglin', valid_to: '2027-03-31', kb_article: 'KB0011870' }
        ],
        sn_compliance_policy_statement: [
            { id: 'Access rights are reviewed every quarter', name: 'Access rights are reviewed every quarter', classification: 'Detective', category: 'Access control', description: 'The application owner confirms each account and role is still needed, at least once every 90 days.', active: 'true' }
        ],
        sn_compliance_m2m_statement_citation: [
            { id: 'Quarterly review, A.5.18', content: '@sn_compliance_policy_statement:Access rights are reviewed every quarter', citation: '@sn_compliance_citation:A.5.18' },
            { id: 'Quarterly review, CC6.3', content: '@sn_compliance_policy_statement:Access rights are reviewed every quarter', citation: '@sn_compliance_citation:CC6.3' }
        ],
        sn_grc_profile_type: [
            { id: 'Business critical applications', name: 'Business critical applications', table: 'cmdb_ci_business_app', condition: 'business_criticality=1^operational_status=1', owner_field: 'it_application_owner', active: 'true' }
        ],
        sn_grc_profile: [
            { id: 'Payroll application', name: 'Payroll application', table: 'cmdb_ci_business_app', applies_to: 'Payroll', owned_by: '@sys_user:David Loo', active: 'true', '~Compliance score': '82' },
            { id: 'Customer portal', name: 'Customer portal', table: 'cmdb_ci_business_app', applies_to: 'Customer portal', owned_by: '@sys_user:Beth Anglin', active: 'true', '~Compliance score': '96' }
        ],
        sn_compliance_control: [
            { id: 'CTRL0004120', number: 'CTRL0004120', name: 'Access rights are reviewed every quarter', content: '@sn_compliance_policy_statement:Access rights are reviewed every quarter', profile: '@sn_grc_profile:Payroll application', state: 'monitor|Monitor', status: 'compliant|Compliant', owner: '@sys_user:David Loo', key_control: 'true', frequency: 'Quarterly', weighting: '10' },
            { id: 'CTRL0004121', number: 'CTRL0004121', name: 'Access rights are reviewed every quarter', content: '@sn_compliance_policy_statement:Access rights are reviewed every quarter', profile: '@sn_grc_profile:Customer portal', state: 'monitor|Monitor', status: 'compliant|Compliant', owner: '@sys_user:Beth Anglin', key_control: 'false', frequency: 'Quarterly', weighting: '10' }
        ],
        sn_grc_indicator: [
            { id: 'IND0002077', number: 'IND0002077', name: 'Access review in the last 90 days', item: '@sn_compliance_control:CTRL0004120', type: 'Basic', collection_frequency: 'Daily', active: 'true', '~Last result passed': 'true' }
        ],
        sn_grc_indicator_result: [
            { id: 'Payroll, 20 June', indicator: '@sn_grc_indicator:IND0002077', passed: 'true', value: 'Last review 8 days ago', '~Collected on': '2026-06-20 02:00' },
            { _at: 7, id: 'Payroll, 11 September', indicator: '@sn_grc_indicator:IND0002077', passed: 'false', value: 'Last review 91 days ago', '~Collected on': '2026-09-11 02:00' },
            { _at: 11, id: 'Payroll, 16 October', indicator: '@sn_grc_indicator:IND0002077', passed: 'true', value: 'Last review 1 day ago', '~Collected on': '2026-10-16 02:00' }
        ],
        sn_risk_definition: [
            { id: 'Payments made to people who should not receive them', name: 'Payments made to people who should not receive them', category: 'Financial', active: 'true' }
        ],
        sn_risk_risk: [
            { id: 'RSK0001318', number: 'RSK0001318', name: 'Payroll fraud through leftover accounts', statement: '@sn_risk_definition:Payments made to people who should not receive them', profile: '@sn_grc_profile:Payroll application', state: 'monitor|Monitor', owner: '@sys_user:Beth Anglin', inherent_score: 'High', residual_score: 'Moderate', '~Calculated score': 'Moderate', response: 'Mitigate' }
        ],
        sn_risk_m2m_risk_control: [
            { id: 'RSK0001318 and CTRL0004120', sn_risk_risk: '@sn_risk_risk:RSK0001318', sn_compliance_control: '@sn_compliance_control:CTRL0004120' }
        ],
        sn_grc_issue: [
            { _at: 9, id: 'ISS0005006', number: 'ISS0005006', short_description: 'Quarterly access review for Payroll is overdue', state: 'analyze|Analyze', item: '@sn_compliance_control:CTRL0004120', profile: '@sn_grc_profile:Payroll application', assigned_to: '@sys_user:David Loo', response: '', due_date: '2026-10-20', '~Issue rating': 'High' }
        ],
        sn_grc_task: [
            { _at: 10, id: 'GRCTASK0009034', number: 'GRCTASK0009034', short_description: 'Review all Payroll accounts and roles', parent: '@sn_grc_issue:ISS0005006', state: '2|Work in Progress', assigned_to: '@sys_user:David Loo', due_date: '2026-10-15' },
            { _at: 10, id: 'GRCTASK0009035', number: 'GRCTASK0009035', short_description: 'Schedule the review so it starts by itself each quarter', parent: '@sn_grc_issue:ISS0005006', state: '1|Open', assigned_to: '@sys_user:Fred Luddy', due_date: '2026-10-20' }
        ],
        sn_audit_engagement: [
            { _at: 12, id: 'ENG0000212', number: 'ENG0000212', name: 'Payroll and payments audit 2026', state: 'fieldwork|Fieldwork', planned_start_date: '2026-11-02', planned_end_date: '2026-11-27', auditors: 'Internal Audit' }
        ],
        sn_audit_control_test: [
            { _at: 12, id: 'CTST0000640', number: 'CTST0000640', parent: '@sn_audit_engagement:ENG0000212', control: '@sn_compliance_control:CTRL0004120', state: '3|Closed Complete', '~Design effectiveness': 'Effective', '~Operation effectiveness': 'Ineffective from 11 September to 15 October', '~Control effectiveness': 'Ineffective' }
        ],
        sys_user: [
            { id: 'Beth Anglin', name: 'Beth Anglin', user_name: 'beth.anglin', department: 'Finance', active: 'true' },
            { id: 'David Loo', name: 'David Loo', user_name: 'david.loo', department: 'Finance', active: 'true' },
            { id: 'Fred Luddy', name: 'Fred Luddy', user_name: 'fred.luddy', department: 'IT', active: 'true' }
        ]
    }
};
