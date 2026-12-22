// '@table:id' is a reference, 'value|Label' is a choice, _at is the step a record appears in.
module.exports = {
    story: {
        title: 'Payroll goes down after a firewall change',
        intro: 'It is Monday, two days before payday. Follow the records from the first call to the improvement that stops it happening again.',
        steps: [
            { go: 'incident:INC0010482', mark: ['caller_id', 'cmdb_ci', 'impact', 'urgency', 'priority'], title: 'The first call', text: 'Beth in Finance cannot open Payroll. The agent sets impact 2 and urgency 2, and the data lookup works out priority 3. The caller is the person affected, not the person who logged it.' },
            { go: 'task_sla:Priority 3 resolution (INC0010482)', mark: ['sla', 'stage', 'planned_end_time'], title: 'A clock starts', text: 'The record matches the start condition of a priority 3 SLA definition, so the engine attaches a task SLA. Its breach time comes from the schedule: business hours only.' },
            { go: 'incident:INC0010490', mark: ['parent_incident'], title: 'More calls arrive', text: 'Two more people report the same thing. The agent links them as children, so everyone can be updated at once.', set: { 'incident:INC0010482': { child_incidents: '2' } } },
            { go: 'incident:INC0010482', mark: ['impact', 'urgency', 'priority', 'major_incident_state', 'state', 'assignment_group'], title: 'It becomes a major incident', text: 'Impact and urgency go to 1, so priority becomes 1. A trigger rule proposes a major incident, and the manager accepts it. The priority 3 SLA cancels and a priority 1 SLA attaches, counting from when the first call came in.', set: { 'incident:INC0010482': { impact: '1|High', urgency: '1|High', priority: '1|Critical', major_incident_state: 'accepted|Accepted', state: '2|In Progress', incident_state: '2|In Progress', assignment_group: '@sys_user_group:Network Operations', assigned_to: '@sys_user:Fred Luddy' }, 'task_sla:Priority 3 resolution (INC0010482)': { stage: 'cancelled|Cancelled', active: 'false' } } },
            { go: 'cmdb_ci_outage:Payroll outage', mark: ['cmdb_ci', 'type', 'begin'], title: 'The outage is recorded', text: 'An outage record marks the service as down. Availability reports use this and not the incident, because an incident can stay open long after service is back.' },
            { go: 'change_request:CHG0030911', mark: ['cmdb_ci', 'end_date', 'close_code', 'std_change_producer_version'], title: 'What changed?', text: 'Fred filters changes on the same CI over the last three days and finds this one: a standard change that tidied old firewall rules on Sunday night. It was closed as successful.', set: { 'incident:INC0010482': { caused_by: '@change_request:CHG0030911' } } },
            { go: 'change_request:CHG0030915', mark: ['type', 'state', 'risk', 'justification'], title: 'An emergency change', text: 'Putting the rule back is itself a change. An emergency change skips Assess but still needs authorising, so it goes to the emergency approvers.' },
            { go: 'sysapproval_approver:CHG0030915, Beth Anglin', mark: ['state', 'comments'], title: 'Approved in four minutes', text: 'One approver record per person. Beth approves from her phone, and the change moves to Implement.', set: { 'change_request:CHG0030915': { state: '-1|Implement', work_start: '2026-11-23 10:21' } } },
            { go: 'incident:INC0010482', mark: ['state', 'close_code', 'close_notes', 'resolved_at'], title: 'Service is back', text: 'The rule is restored and Payroll opens. Resolving the parent resolves its children, stops the SLA inside its target, and closes the outage.', set: { 'incident:INC0010482': { state: '6|Resolved', incident_state: '6|Resolved', close_code: 'Resolved by change', close_notes: 'Firewall rule 4471 restored under CHG0030915. Payroll reachable from all sites.', resolved_at: '2026-11-23 10:34', resolved_by: '@sys_user:Fred Luddy', problem_id: '@problem:PRB0040077' }, 'incident:INC0010487': { state: '6|Resolved' }, 'incident:INC0010490': { state: '6|Resolved' }, 'cmdb_ci_outage:Payroll outage': { end: '2026-11-23 10:34', duration: '1 h 22 min' }, 'task_sla:Priority 1 resolution (INC0010482)': { stage: 'completed|Completed', active: 'false', business_percentage: '34', end_time: '2026-11-23 10:34' }, 'change_request:CHG0030915': { state: '3|Closed', close_code: 'successful|Successful', work_end: '2026-11-23 10:33' } } },
            { go: 'problem:PRB0040077', mark: ['first_reported_by_task', 'state', 'cause_notes'], title: 'Why did it happen?', text: 'The incident is over, and the question is not. A problem asks why a routine tidy-up could take down payroll. The rule looked unused because payroll runs only twice a month.' },
            { go: 'problem_task:PTASK0050012', mark: ['problem_task_type', 'cause_notes'], title: 'Work out the cause', text: 'The network team takes a root cause task. Their finding: the template checks 7 days of traffic, and payroll traffic appears every 14.' },
            { go: 'kb_knowledge:KB0012088', mark: ['workflow_state', 'source'], title: 'Publish the known error', text: 'Until the fix is in, agents need to recognise this quickly. The known error article is written from the problem and links back to it.', set: { 'problem:PRB0040077': { state: '104|Fix in Progress', known_error: 'true', workaround: 'Restore the removed rule from last week’s firewall backup.', rfc: '@change_request:CHG0030940' } } },
            { go: 'change_request:CHG0030940', mark: ['type', 'cab_required', 'description'], title: 'The permanent fix', text: 'A normal change alters the clean-up script to look back 45 days and to skip rules tagged with a critical service. This one goes through CAB.' },
            { go: 'sn_cim_register:CIM0001023', mark: ['short_description', 'state'], title: 'Make the lesson stick', text: 'One script is fixed. The improvement asks the bigger question: how many other standard changes assume that a week is long enough? The problem closes as Fix Applied, and the change that caused the outage is corrected to “Successful with issues”.', set: { 'problem:PRB0040077': { state: '107|Closed', resolution_code: 'fix_applied|Fix Applied' }, 'change_request:CHG0030940': { state: '3|Closed', close_code: 'successful|Successful' }, 'change_request:CHG0030911': { close_code: 'successful_issues|Successful with issues' }, 'incident:INC0010482': { state: '7|Closed', incident_state: '7|Closed' } } }
        ]
    },
    // Encoded queries offered above each list.
    tries: {
        incident: ['priority=1', 'caller_id.department=Finance', 'parent_incidentISNOTEMPTY^priority>=4'],
        change_request: ['type=emergency^ORtype=normal', 'close_code!=successful^ORDERBYDESCstart_date'],
        task_sla: ['stage=in_progress^has_breached=false', 'task.priority=1'],
        sys_user: ['vip=true^ORlocation=Leeds']
    },
    records: {
        incident: [
            { id: 'INC0010482', number: 'INC0010482', short_description: 'Payroll will not open for Finance', caller_id: '@sys_user:Beth Anglin', category: 'network|Network', contact_type: 'phone|Phone', state: '1|New', incident_state: '1|New', impact: '2|Medium', urgency: '2|Medium', priority: '3|Moderate', business_service: '@cmdb_ci_service:Payroll', cmdb_ci: '@cmdb_ci:fw-core-02', assignment_group: '@sys_user_group:Service Desk', assigned_to: '', major_incident_state: '', caused_by: '', problem_id: '', child_incidents: '0', opened_at: '2026-11-23 09:12', close_code: '', close_notes: '', resolved_at: '', resolved_by: '' },
            { _at: 3, id: 'INC0010487', number: 'INC0010487', short_description: 'Cannot reach payroll from Leeds', caller_id: '@sys_user:Abel Tuter', category: 'network|Network', contact_type: 'self-service|Self-service', state: '2|In Progress', impact: '3|Low', urgency: '2|Medium', priority: '4|Low', parent_incident: '@incident:INC0010482', assignment_group: '@sys_user_group:Service Desk', opened_at: '2026-11-23 09:25' },
            { _at: 3, id: 'INC0010490', number: 'INC0010490', short_description: 'Payroll page times out', caller_id: '@sys_user:David Loo', category: 'software|Software', contact_type: 'chat|Chat', state: '2|In Progress', impact: '3|Low', urgency: '2|Medium', priority: '4|Low', parent_incident: '@incident:INC0010482', assignment_group: '@sys_user_group:Service Desk', opened_at: '2026-11-23 09:31' }
        ],
        problem: [
            { _at: 10, id: 'PRB0040077', number: 'PRB0040077', short_description: 'Firewall clean-up removes rules that are used rarely', first_reported_by_task: '@incident:INC0010482', state: '103|Root Cause Analysis', assignment_group: '@sys_user_group:Network Operations', assigned_to: '@sys_user:Fred Luddy', cmdb_ci: '@cmdb_ci:fw-core-02', known_error: 'false', workaround: '', cause_notes: 'Rule 4471 was removed because it had no traffic in 7 days. Payroll runs every 14.', rfc: '', resolution_code: '' }
        ],
        problem_task: [
            { _at: 11, id: 'PTASK0050012', number: 'PTASK0050012', short_description: 'Find out why the rule was judged unused', problem: '@problem:PRB0040077', problem_task_type: 'rca|Root cause analysis', state: '157|Closed', assignment_group: '@sys_user_group:Network Operations', cause_notes: 'The script reads 7 days of flow logs. There is no exception list for critical services.' }
        ],
        change_request: [
            { id: 'CHG0030911', number: 'CHG0030911', short_description: 'Remove unused firewall rules', type: 'standard|Standard', state: '3|Closed', risk: '4|Low', cmdb_ci: '@cmdb_ci:fw-core-02', std_change_producer_version: 'Firewall rule clean-up, v3', start_date: '2026-11-22 22:00', end_date: '2026-11-22 23:00', assignment_group: '@sys_user_group:Network Operations', close_code: 'successful|Successful', close_notes: '38 rules removed.' },
            { _at: 7, id: 'CHG0030915', number: 'CHG0030915', short_description: 'Restore firewall rule 4471', type: 'emergency|Emergency', state: '-3|Authorize', risk: '3|Moderate', cmdb_ci: '@cmdb_ci:fw-core-02', justification: 'Payroll has been unreachable since 09:12 (INC0010482).', assignment_group: '@sys_user_group:Network Operations', assigned_to: '@sys_user:Fred Luddy', start_date: '2026-11-23 10:15', end_date: '2026-11-23 10:45', work_start: '', work_end: '', close_code: '' },
            { _at: 13, id: 'CHG0030940', number: 'CHG0030940', short_description: 'Correct the firewall clean-up script', type: 'normal|Normal', state: '-2|Scheduled', risk: '3|Moderate', cmdb_ci: '@cmdb_ci:fw-core-02', cab_required: 'true', cab_date: '2026-12-01', description: 'Look back 45 days instead of 7. Skip any rule tagged with a critical service.', assignment_group: '@sys_user_group:Network Operations', start_date: '2026-12-06 22:00', end_date: '2026-12-06 23:30', close_code: '' }
        ],
        sysapproval_approver: [
            { _at: 8, id: 'CHG0030915, Beth Anglin', sysapproval: '@change_request:CHG0030915', approver: '@sys_user:Beth Anglin', state: 'approved|Approved', comments: 'Go ahead. Please confirm once Finance can log in.' }
        ],
        task_sla: [
            { _at: 2, id: 'Priority 3 resolution (INC0010482)', task: '@incident:INC0010482', sla: '@contract_sla:Priority 3 resolution', stage: 'in_progress|In progress', active: 'true', has_breached: 'false', start_time: '2026-11-23 09:12', planned_end_time: '2026-11-25 09:12', business_percentage: '2' },
            { _at: 4, id: 'Priority 1 resolution (INC0010482)', task: '@incident:INC0010482', sla: '@contract_sla:Priority 1 resolution', stage: 'in_progress|In progress', active: 'true', has_breached: 'false', start_time: '2026-11-23 09:12', planned_end_time: '2026-11-23 13:12', business_percentage: '11', end_time: '' }
        ],
        contract_sla: [
            { id: 'Priority 1 resolution', name: 'Priority 1 resolution', type: 'SLA|SLA', target: 'resolution|Resolution', collection: 'incident', duration: '4 hours', schedule: '24 x 7', start_condition: 'priority=1^active=true', stop_condition: 'state=6^ORstate=7', retroactive: 'true', set_start_to: 'opened_at' },
            { id: 'Priority 3 resolution', name: 'Priority 3 resolution', type: 'SLA|SLA', target: 'resolution|Resolution', collection: 'incident', duration: '2 business days', schedule: '8-5 weekdays', start_condition: 'priority=3^active=true', pause_condition: 'state=3^hold_reason=1', stop_condition: 'state=6^ORstate=7', retroactive: 'true', set_start_to: 'opened_at' }
        ],
        cmdb_ci_outage: [
            { _at: 5, id: 'Payroll outage', cmdb_ci: '@cmdb_ci_service:Payroll', type: 'outage|Outage', task_number: '@incident:INC0010482', begin: '2026-11-23 09:12', end: '', duration: '' }
        ],
        kb_knowledge: [
            { _at: 12, id: 'KB0012088', number: 'KB0012088', short_description: 'Payroll or another monthly service is unreachable after firewall clean-up', kb_knowledge_base: 'IT', workflow_state: 'published|Published', source: '@problem:PRB0040077', author: '@sys_user:Fred Luddy', text: 'Issue: the service times out from every site. Cause: its firewall rule was removed as unused. Workaround: ask Network Operations to restore the rule under an emergency change.' }
        ],
        sn_cim_register: [
            { _at: 14, id: 'CIM0001023', number: 'CIM0001023', short_description: 'Review every standard change that decides something is “unused”', state: 'Work in progress', assigned_to: '@sys_user:Beth Anglin', description: 'Target: no standard change relies on less than 45 days of history. Started from PRB0040077.' }
        ],
        sc_req_item: [
            { id: 'RITM0010877', number: 'RITM0010877', request: '@sc_request:REQ0010541', cat_item: 'Second monitor', requested_for: '@sys_user:David Loo', stage: 'fulfillment|Fulfillment', state: '2|Work in Progress', quantity: '1', price: '£180.00', opened_at: '2026-11-20 14:02' }
        ],
        sc_request: [
            { id: 'REQ0010541', number: 'REQ0010541', requested_for: '@sys_user:David Loo', request_state: 'in_process|In Process', approval: 'approved|Approved', price: '£180.00', opened_at: '2026-11-20 14:02' }
        ],
        sc_task: [
            { id: 'SCTASK0010962', number: 'SCTASK0010962', short_description: 'Deliver monitor to desk L3-114', request_item: '@sc_req_item:RITM0010877', request: '@sc_request:REQ0010541', state: '1|Open', assignment_group: '@sys_user_group:Service Desk' }
        ],
        cmdb_ci: [
            { id: 'fw-core-02', name: 'fw-core-02', sys_class_name: 'cmdb_ci_ip_firewall', operational_status: '1|Operational', support_group: '@sys_user_group:Network Operations', ip_address: '10.0.0.2', location: 'London data centre' }
        ],
        cmdb_ci_service: [
            { id: 'Payroll', name: 'Payroll', service_classification: 'Business Service', busines_criticality: '1 - most critical', owned_by: '@sys_user:Beth Anglin', operational_status: '1|Operational' }
        ],
        sys_user_group: [
            { id: 'Network Operations', name: 'Network Operations', manager: '@sys_user:Fred Luddy', type: 'itil', active: 'true' },
            { id: 'Service Desk', name: 'Service Desk', manager: '@sys_user:Beth Anglin', type: 'itil', active: 'true' }
        ],
        sys_user: [
            { id: 'Abel Tuter', name: 'Abel Tuter', user_name: 'abel.tuter', email: 'abel.tuter@example.com', department: 'Sales', location: 'Leeds', vip: 'false', active: 'true' },
            { id: 'Beth Anglin', name: 'Beth Anglin', user_name: 'beth.anglin', email: 'beth.anglin@example.com', department: 'Finance', location: 'London', vip: 'true', active: 'true' },
            { id: 'David Loo', name: 'David Loo', user_name: 'david.loo', email: 'david.loo@example.com', department: 'Finance', manager: '@sys_user:Beth Anglin', location: 'London', vip: 'false', active: 'true' },
            { id: 'Fred Luddy', name: 'Fred Luddy', user_name: 'fred.luddy', email: 'fred.luddy@example.com', department: 'IT', location: 'London', vip: 'false', active: 'true' }
        ]
    }
};
