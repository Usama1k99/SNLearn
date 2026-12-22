module.exports = {
    story: {
        title: 'A phishing email, and the flaw it wanted',
        intro: 'Somebody clicked. Follow the response through containment, and see how an old vulnerability on the same laptop made it worse.',
        steps: [
            { go: 'sn_si_incident:SIR0010204', mark: ['contact_type', 'category', 'state', 'affected_user', 'cmdb_ci'], title: 'A person reports it', text: 'Abel forwards a strange email to the phishing address. An ingestion rule creates a security incident in Draft, and fills in the person and their laptop.' },
            { go: 'sn_ti_m2m_task_observable:SIR0010204, payslip-portal.example', mark: ['observable', 'context_type'], title: 'Pull out the facts', text: 'The parser extracts a sender, a link and a file hash. Each becomes an observable, linked to this incident. They are facts and not yet verdicts.' },
            { go: 'sn_ti_observable:payslip-portal.example', mark: ['finding', 'sighting_count'], title: 'Is it bad?', text: 'A lookup returns malicious, and a sightings search of the proxy logs finds three more devices that visited the same address.', set: { 'sn_ti_observable:payslip-portal.example': { finding: 'malicious|Malicious', sighting_count: '4' }, 'sn_si_incident:SIR0010204': { state: '16|Analysis', assigned_to: '@sys_user:Fred Luddy' } } },
            { go: 'sn_si_incident:SIR0010204', mark: ['priority', 'risk_score', 'state', 'severity'], title: 'How serious is this?', text: 'Abel entered his password and opened the attachment. Calculators raise the score, and the incident becomes priority 2.', set: { 'sn_si_incident:SIR0010204': { priority: '2|High', severity: '1|High', risk_score: '78' } } },
            { go: 'sn_sec_cmn_capability_execution:Isolate host, LT-ATUTER', mark: ['~Capability', '~State'], title: 'Stop the spread', text: 'The playbook asks for the capability “Isolate Host”. Whichever endpoint product is installed carries it out, and the result is stored here.', set: { 'sn_si_incident:SIR0010204': { state: '18|Contain' } } },
            { go: 'sn_si_task:SIT0010877', mark: ['parent', 'assignment_group', 'short_description'], title: 'Ask IT for help, quietly', text: 'The service desk must reset the password. They get a response task with only what they need, and cannot open the incident above it.' },
            { go: 'sn_vul_vulnerable_item:VIT0088120', mark: ['cmdb_ci', 'vulnerability', 'state', 'ttr_status'], title: 'Why did it work?', text: 'The analyst looks at the same CI and finds this. The attachment used a flaw that has had a patch for six weeks. The remediation target was missed.' },
            { go: 'sn_vul_entry:CVE-2026-20417', mark: ['v3_base_score', '~Exploit exists'], title: 'One definition, many findings', text: 'The vulnerability is defined once. It has been found on 212 laptops, and each has its own vulnerable item. An exploit exists, which raises every one of their scores.' },
            { go: 'sn_vul_vulnerability:VUL0004410', mark: ['assignment_group', 'state', '~Active vulnerable items', 'risk_score'], title: 'Fix it everywhere', text: 'The remediation task groups all 212 for the desktop team. After this incident its priority is no longer up for debate.', set: { 'sn_vul_vulnerability:VUL0004410': { state: 'awaiting_implementation|Awaiting Implementation' }, 'sn_si_incident:SIR0010204': { state: '19|Eradicate' } } },
            { go: 'change_request:CHG0031022', mark: ['type', 'state'], title: 'Patch through change', text: 'Security does not patch laptops. Desktop Engineering raises an emergency change from the remediation task and rolls the patch out.' },
            { go: 'sn_vul_detection:Scan of LT-ATUTER', mark: ['status', 'last_found'], title: 'The scanner confirms it', text: 'The next scan no longer sees the flaw. The detection closes, and that closes the vulnerable item as fixed. Nobody marks it by hand.', set: { 'sn_vul_detection:Scan of LT-ATUTER': { status: 'closed|Closed' }, 'sn_vul_vulnerable_item:VIT0088120': { state: 'closed|Closed', substate: 'Fixed', ttr_status: 'Target missed' }, 'sn_vul_vulnerability:VUL0004410': { state: 'closed|Closed', '~Active vulnerable items': '0' }, 'change_request:CHG0031022': { state: '3|Closed', close_code: 'successful|Successful' }, 'sn_si_task:SIT0010877': { state: '3|Closed Complete' }, 'sn_si_incident:SIR0010204': { state: '20|Recover' } } },
            { go: 'sn_vulc_result:TRX0044021', mark: ['~Configuration test', '~Status', '~Actual value'], title: 'One more loose end', text: 'The review turns up a setting as well: macros were allowed to run on this laptop. That is a configuration finding and not a vulnerability, so it has its own table and owner.' },
            { go: 'sn_si_incident:SIR0010204', mark: ['state', 'close_code', 'close_notes'], title: 'Closed, with something learned', text: 'The review recommends blocking macros by policy and shortening the target for exploited flaws from 30 days to 7. The incident closes with both on record.', set: { 'sn_si_incident:SIR0010204': { state: '3|Closed', close_code: 'Investigation completed', close_notes: 'Credentials reset, host rebuilt, 212 laptops patched. Macro policy and remediation targets changed.' } } }
        ]
    },
    // Encoded queries offered above each list.
    tries: {
        sn_vul_vulnerable_item: ['state!=closed^risk_score>=80', 'vulnerability.v3_base_score>7^ORDERBYttr_target_date'],
        sn_si_incident: ['stateIN10,16,18', 'affected_user.department=Sales'],
        sn_ti_observable: ['finding=malicious^sighting_count>1'],
        sn_vul_detection: ['portISNOTEMPTY^status=open']
    },
    records: {
        sn_si_incident: [
            { id: 'SIR0010204', number: 'SIR0010204', short_description: 'Phishing: “Your payslip is ready”', category: 'Phishing', state: '10|Draft', priority: '3|Moderate', severity: '2|Medium', risk_score: '41', contact_type: 'Email', affected_user: '@sys_user:Abel Tuter', cmdb_ci: '@cmdb_ci:LT-ATUTER', assignment_group: 'Security Operations', assigned_to: '', opened_at: '2026-11-24 10:02', close_code: '', close_notes: '' },
            { id: 'SIR0010198', number: 'SIR0010198', short_description: 'Repeated failed sign-ins for a service account', category: 'Unauthorized access', state: '16|Analysis', priority: '3|Moderate', severity: '2|Medium', risk_score: '38', contact_type: 'SIEM', assignment_group: 'Security Operations', opened_at: '2026-11-23 23:41' }
        ],
        sn_si_task: [
            { _at: 6, id: 'SIT0010877', number: 'SIT0010877', short_description: 'Reset password and end sessions for abel.tuter', parent: '@sn_si_incident:SIR0010204', state: '2|Work in Progress', assignment_group: 'Service Desk' }
        ],
        sn_ti_observable: [
            { _at: 2, id: 'payslip-portal.example', value: 'payslip-portal.example', type: 'Domain name', finding: 'unknown|Unknown', sighting_count: '1' },
            { _at: 2, id: '9f2c…e41a', value: '9f2c…e41a', type: 'SHA256 hash', finding: 'malicious|Malicious', sighting_count: '1' }
        ],
        sn_ti_m2m_task_observable: [
            { _at: 2, id: 'SIR0010204, payslip-portal.example', task: '@sn_si_incident:SIR0010204', observable: '@sn_ti_observable:payslip-portal.example', context_type: 'Destination' },
            { _at: 2, id: 'SIR0010204, file hash', task: '@sn_si_incident:SIR0010204', observable: '@sn_ti_observable:9f2c…e41a', context_type: 'Attachment' }
        ],
        sn_sec_cmn_capability_execution: [
            { _at: 5, id: 'Isolate host, LT-ATUTER', '~Capability': 'Isolate Host', '~Implementation': 'Endpoint protection', '~Record': '@sn_si_incident:SIR0010204', '~State': 'Completed', '~Result': 'Host isolated at 10:19' }
        ],
        cmdb_ci: [
            { id: 'LT-ATUTER', name: 'LT-ATUTER', sys_class_name: 'cmdb_ci_computer', operational_status: '1|Operational', support_group: 'Desktop Engineering', serial_number: 'PF4XK9T2', assigned_to: '@sys_user:Abel Tuter' },
            { id: 'web-01', name: 'web-01', sys_class_name: 'cmdb_ci_linux_server', operational_status: '1|Operational', support_group: 'Web Operations', ip_address: '10.2.0.11' }
        ],
        sn_vul_entry: [
            { id: 'CVE-2026-20417', v3_base_score: '7.8', '~Severity': 'High', '~Exploit exists': 'true', summary: 'Opening a crafted document can run code as the signed-in user.', date_published: '2026-10-13' },
            { id: 'CVE-2026-11873', v3_base_score: '5.3', '~Severity': 'Medium', '~Exploit exists': 'false', summary: 'A slow request can hold web server connections open.', date_published: '2026-09-02' }
        ],
        sn_vul_vulnerable_item: [
            { id: 'VIT0088120', number: 'VIT0088120', vulnerability: '@sn_vul_entry:CVE-2026-20417', cmdb_ci: '@cmdb_ci:LT-ATUTER', state: 'open|Open', substate: '', risk_score: '86', risk_rating: 'Critical', source: 'Endpoint scanner', assignment_group: 'Desktop Engineering', first_found: '2026-10-16', last_found: '2026-11-23', ttr_target_date: '2026-11-15', ttr_status: 'Target missed' },
            { id: 'VIT0081554', number: 'VIT0081554', vulnerability: '@sn_vul_entry:CVE-2026-11873', cmdb_ci: '@cmdb_ci:web-01', state: 'deferred|Deferred', risk_score: '44', risk_rating: 'Medium', source: 'Network scanner', assignment_group: 'Web Operations', first_found: '2026-09-05', last_found: '2026-11-23', ttr_target_date: '2027-01-31', ttr_status: 'In flight' }
        ],
        sn_vul_detection: [
            { id: 'Scan of LT-ATUTER', vulnerable_item: '@sn_vul_vulnerable_item:VIT0088120', status: 'open|Open', first_found: '2026-10-16', last_found: '2026-11-23', times_found: '6' },
            { id: 'Scan of web-01, port 443', vulnerable_item: '@sn_vul_vulnerable_item:VIT0081554', status: 'open|Open', port: '443', protocol: 'tcp', first_found: '2026-09-05', last_found: '2026-11-23', times_found: '12' }
        ],
        sn_vul_vulnerability: [
            { id: 'VUL0004410', number: 'VUL0004410', short_description: 'CVE-2026-20417 on managed laptops', state: 'under_investigation|Under Investigation', assignment_group: 'Desktop Engineering', risk_score: '86', '~Active vulnerable items': '212', '~Remediation target': '2026-11-15' }
        ],
        change_request: [
            { _at: 10, id: 'CHG0031022', number: 'CHG0031022', short_description: 'Deploy the October office patch to all laptops', type: 'emergency|Emergency', state: '-1|Implement', risk: '3|Moderate', assignment_group: 'Desktop Engineering', close_code: '' }
        ],
        sn_vulc_test: [
            { id: 'Office macros are blocked', '~Name': 'Office macros from the internet are blocked', '~Technology': 'Windows 11' }
        ],
        sn_vulc_result: [
            { id: 'TRX0044021', number: 'TRX0044021', '~Configuration test': '@sn_vulc_test:Office macros are blocked', cmdb_ci: '@cmdb_ci:LT-ATUTER', '~Status': 'Failed', '~Expected value': 'Blocked', '~Actual value': 'Allowed', risk_score: '61', assignment_group: 'Desktop Engineering' }
        ],
        sys_user: [
            { id: 'Abel Tuter', name: 'Abel Tuter', user_name: 'abel.tuter', department: 'Sales', active: 'true' },
            { id: 'Fred Luddy', name: 'Fred Luddy', user_name: 'fred.luddy', department: 'Security', active: 'true' }
        ]
    }
};
