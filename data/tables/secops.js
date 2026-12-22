const { t, out } = require('./dsl').collector('secops');

let area = 'Security incident response';
t('sn_si_incident', 'Security Incident', { area, ext: 'task', roles: 'sn_si.analyst, sn_si.basic, sn_si.admin', what: 'A suspected or confirmed attack. Separate from an ITSM incident on purpose, so access can be restricted.', fields: `
  number | string | SIR0010042
  short_description | string |
  state | int | 10 Draft, 16 Analysis, 18 Contain, 19 Eradicate, 20 Recover, 100 Review, 3 Closed, 7 Cancelled.
  substate | choice |
  category | choice | Phishing, Malicious code activity, Unauthorized access…
  subcategory | choice |
  priority | int |
  severity | int |
  business_impact=Business criticality | int |
  risk_score | int | 0 to 100, from calculators.
  affected_user | ref:sys_user |
  cmdb_ci=Configuration item | ref:cmdb_ci |
  attack_vector | list:sn_si_attack_vector |
  contact_type=Source | choice | SIEM, Email, Phone, IDS/IPS…
  external_url | string | Link back to the alert.
  correlation_id | string | Stops duplicates from the same source.
  parent_security_incident | ref:sn_si_incident |
  incident=Related incident | ref:incident |
  security_tags | string | TLP and handling labels.
  special_access_read | list:sys_user | Named people who may read a restricted record.
  close_code | choice |
  close_notes | string |
`, note: 'Admins cannot read security incidents by default. That is deliberate: grant sn_si roles, do not weaken the access controls.' });
t('sn_si_task', 'Security Incident Response Task', { area, ext: 'task', what: 'A step of the response, for security or for IT.', fields: `
  parent=Security incident | ref:sn_si_incident |
  short_description | string |
  state | int |
  assignment_group | ref:sys_user_group |
  ~Outcome | choice | Decides which playbook step comes next.
` });
t('sn_si_request', 'Security Request', { area, ext: 'task', what: 'A lower-urgency ask of the security team, such as a review or an access query.' });
t('sn_si_scan_request', 'Security Scan Request', { area, what: 'A request for a threat lookup or scan.' });
t('sn_si_attack_vector', 'Security Incident Attack Vector', { area, what: 'How the attacker got in.' });
t('sn_si_process_definition', 'Security Incident Process Definition', { area, what: 'The states a security incident moves through and which moves are allowed. NIST Stateful, NIST Open and SANS are supplied.' });
t('sn_si_process_definition_selector', 'Process Definition Selector', { area, what: 'Which process definition is in force.' });
t('sn_si_calculator_group', 'Security Incident Calculator Group', { area, what: 'A set of calculators. The first match in each group wins.' });
t('sn_si_calculator', 'Security Incident Calculator', { area, what: 'Sets severity, priority or risk from conditions.' });
t('sn_si_incident_import', 'Security Incident Import', { area, ext: 'sys_import_set_row', what: 'Staging table for incidents from other tools.' });
t('sn_si_incident_template', 'Security Incident Template', { area, what: 'Starting values for common incident types.' });
t('sn_si_task_template', 'Response Task Template', { area, what: 'Starting values for response tasks.' });
t('sn_si_runbook_document', 'Security Incident Runbook', { area, what: 'Links a knowledge article to incidents that match a filter.' });
t('sn_si_m2m_task_affected_user', 'Affected User', { area, what: 'Everybody affected, beyond the primary user.', fields: `
  task | ref:sn_si_incident |
  user | ref:sys_user |
` });
t('sn_si_m2m_incident_email_search', 'Email Search to Incident', { area, what: 'Email searches run for an incident.' });
t('sn_si_m2m_incident_enrichment', 'Enrichment to Incident', { area, what: 'Enrichment results tied to an incident.' });
t('sn_si_enrichment_running_processes', 'Running Process Enrichment', { area, ext: 'sn_sec_cmn_enrichment_data_base', what: 'Processes pulled from a suspect host.' });
t('sn_si_enrichment_network_statistics', 'Network Statistics Enrichment', { area, ext: 'sn_sec_cmn_enrichment_data_base', what: 'Open connections pulled from a suspect host.' });
t('sn_si_enrichment_malware', 'Malware Enrichment', { area, ext: 'sn_sec_cmn_enrichment_data_base', what: 'Results from malware analysis.' });
t('sn_si_enrichment_firewall', 'Firewall Enrichment', { area, ext: 'sn_sec_cmn_enrichment_data_base', what: 'Firewall log extracts.' });
t('sn_si_pir_condition', 'Post Incident Review Assignment Rule', { area, what: 'Who is asked to take part in a review.' });
t('sn_si_audit_log', 'Security Incident Audit Log', { area, what: 'What automated enrichment did, and when.' });

area = 'Security support common';
t('sn_sec_cmn_capability', 'Capability', { area, what: 'An action in the abstract: isolate host, block request, search email. Playbooks call the capability and do not care which vendor runs it.' });
t('sn_sec_cmn_capability_implementation', 'Capability Implementation', { area, what: 'How one integration performs a capability.' });
t('sn_sec_cmn_capability_execution', 'Capability Execution', { area, what: 'Each time a capability ran, and how it went.', fields: `
  ~Capability | ref:sn_sec_cmn_capability | What was asked for, such as Isolate Host.
  ~Implementation | ref:sn_sec_cmn_capability_implementation | Which product did it.
  ~Record | document | Usually the security incident.
  ~State | choice |
  ~Result | string |
` });
t('sn_sec_cmn_integration', 'Security Data Integration', { area, ext: 'sysauto_script', what: 'A scheduled import from a security tool.' });
t('sn_sec_cmn_integration_run', 'Integration Run', { area, what: 'One execution of an integration.' });
t('sn_sec_cmn_integration_process', 'Integration Process', { area, what: 'One page or batch within a run.' });
t('sn_sec_cmn_src_ci', 'Discovered Item', { area, what: 'An asset as the scanner saw it, and the CI it was matched to.', fields: `
  source | string |
  source_id | string |
  ~Matched CI | ref:cmdb_ci |
  ~State | choice | Matched, Unmatched, Reclassified…
  ~DNS | string |
  ~IP address | string |
  ~Last scan date | datetime |
`, note: 'When findings land on the wrong server, look here first. It shows which rule made the match.' });
t('sn_sec_cmn_unmatched_ci', 'Unmatched CI', { area, ext: 'cmdb_ci_hardware', what: 'A placeholder created when no CI matches, so the finding is not lost.' });
t('sn_sec_cmn_ci_lookup_rule', 'CI Lookup Rule', { area, what: 'How to match scanner data to the CMDB, tried in order.', fields: `
  source | string |
  order | int |
  ~Search on CI field | string |
  ~Lookup type | choice | Field match or script.
` });
t('sn_sec_cmn_enrichment_data_base', 'Enrichment Data Base', { area, what: 'Parent of all enrichment results.' });
t('sn_sec_cmn_email_search', 'Email Search', { area, what: 'A search of the mail server, used to find and delete phishing.' });
t('sn_sec_cmn_email_search_result_entry', 'Email Search Result Entry', { area, what: 'One matching message.' });
t('sn_sec_cmn_email_action', 'Email Ingestion Rule', { area, what: 'What to do with reported phishing mail.' });
t('sn_sec_cmn_security_tag', 'Security Tag', { area, what: 'Labels such as TLP:AMBER that can also restrict who sees a record.' });
t('sn_sec_cmn_escalation', 'Escalation', { area, what: 'Which group a record escalates to.' });
t('sn_sec_cmn_sightings_search_config', 'Sightings Search Configuration', { area, what: 'How to search SIEM and log stores for an observable.' });
t('sn_sec_cmn_cloud_account', 'Cloud Account', { area, what: 'Accounts that cloud findings belong to.' });

area = 'Vulnerability response';
t('sn_vul_entry', 'Vulnerability Entry', { area, roles: 'sn_vul.vulnerability_analyst, sn_vul.read_all, sn_vul.admin', what: 'A known vulnerability. Parent of NVD, CWE and third-party entries.', fields: `
  id=ID | string | CVE-2026-12345, or a scanner’s own ID.
  summary | string |
  v3_base_score=Vulnerability score (v3) | decimal |
  v2_base_score=Vulnerability score (v2) | decimal |
  ~Severity | choice | Normalized through the severity map.
  ~Exploit exists | bool |
  ~Exploit attack vector | choice |
  ~Exploit skill level | choice |
  date_published | datetime |
  last_modified | datetime |
  remediation_notes | string |
  threat | string |
` });
t('sn_vul_nvd_entry', 'NVD Entry', { area, ext: 'sn_vul_entry', what: 'A CVE from the US National Vulnerability Database.' });
t('sn_vul_third_party_entry', 'Third-Party Entry', { area, ext: 'sn_vul_entry', what: 'A scanner vendor’s own definition, such as a Qualys QID. Links to one or more CVEs.' });
t('sn_vul_cwe', 'CWE', { area, ext: 'sn_vul_entry', what: 'A class of weakness, such as SQL injection.' });
t('sn_vul_m2m_entry_cve', 'Vulnerability CVE', { area, what: 'Links third-party entries to the CVEs they cover.' });
t('sn_vul_software', 'Vulnerable Software', { area, what: 'Software and versions known to be affected (CPEs).' });
t('sn_vul_exploit', 'Exploit', { area, what: 'Public code that takes advantage of a vulnerability.' });
t('sn_vul_malware_kit', 'Malware Kit', { area, what: 'Kits that package an exploit.' });
t('sn_vul_vulnerable_item', 'Vulnerable Item', { area, what: 'One vulnerability on one asset. The unit of work in vulnerability response.', fields: `
  number | string | VIT0010042
  vulnerability | ref:sn_vul_entry |
  cmdb_ci=Configuration item | ref:cmdb_ci |
  state | choice | Open, Under Investigation, Awaiting Implementation, In Review, Resolved, Deferred, Closed.
  substate=Reason | choice | Why it closed: Fixed, Stale, False positive…
  risk_score | int |
  risk_rating | choice | Critical, High, Medium, Low, None.
  ~Priority rating | choice | P1 to P6.
  source | string |
  assignment_group | ref:sys_user_group |
  assigned_to | ref:sys_user |
  first_found | datetime |
  last_found | datetime |
  last_opened | datetime | Age counts from here, not from creation.
  age | duration |
  ttr_target_date=Remediation target | datetime |
  ttr_status=Remediation status | choice | No target, In flight, Approaching, Target missed, Target met.
  preferred_solution | ref:sn_vul_solution |
  ip_address=IP address | string |
  dns=DNS name | string |
  port | int |
  protocol | string |
` });
t('sn_vul_detection', 'Vulnerable Item Detection', { area, what: 'What the scanner reported, per port and protocol. Several detections can feed one vulnerable item, and their state drives it.', fields: `
  vulnerable_item | ref:sn_vul_vulnerable_item |
  status | choice | Open or Closed.
  first_found | datetime |
  last_found | datetime |
  times_found | int |
  port | int |
  protocol | string |
  proof | string | Scanner output.
  integration_run | ref:sn_vul_integration_run |
` });
t('sn_vul_vulnerability', 'Remediation Task', { area, ext: 'task', what: 'A group of vulnerable items handed to one team. The table name is historic: this is not a vulnerability.', fields: `
  number | string | VUL0010042
  state | choice | Same set as vulnerable items.
  assignment_group | ref:sys_user_group |
  risk_score | int | Rolled up from its items.
  ~Remediation target | datetime |
  ~Active vulnerable items | int |
  ~Group rule | ref:sn_vul_grouping_rule |
` });
t('sn_vul_m2m_vul_group_item', 'Vulnerable Item to Remediation Task', { area, what: 'Which items sit in which task. An item can be in more than one.' });
t('sn_vul_grouping_rule', 'Remediation Task Rule', { area, what: 'Creates remediation tasks automatically, grouped by keys such as assignment group and vulnerability.' });
t('sn_vul_assignment_rule', 'Vulnerability Assignment Rule', { area, what: 'Sets the owning group on vulnerable items. First match wins.' });
t('sn_vul_calculator_group', 'Vulnerability Calculator', { area, what: 'A set of risk rules, tried in order.' });
t('sn_vul_calculator', 'Vulnerability Calculator Rule', { area, what: 'How risk score is computed: values and weights for severity, exploit, exposure and criticality.' });
t('sn_vul_severity_map', 'Severity Map', { area, what: 'Translates each scanner’s severity to one scale.' });
t('sn_vul_ttr_rule', 'Remediation Target Rule', { area, what: 'How long you allow, by risk rating and asset.' });
t('sn_vul_auto_exception_rule', 'Exception Rule', { area, what: 'Defers matching items automatically until a date.' });
t('sn_vul_change_approval', 'State Change Approval', { area, what: 'Approvals for deferring or closing without a fix.' });
t('sn_vul_solution', 'Vulnerability Solution', { area, what: 'A patch or fix from a vendor.', fields: `
  ~Solution ID | string | KB5034441, RHSA-2026:1234
  summary | string |
  source | string |
  ~Superseded | bool |
` });
t('sn_vul_m2m_vulnerability_solution', 'Vulnerability to Solution', { area, what: 'Which solutions fix which vulnerabilities.' });
t('sn_vul_integration', 'Vulnerability Integration', { area, ext: 'sn_sec_cmn_integration', what: 'A scheduled import from a scanner or feed.' });
t('sn_vul_integration_run', 'Vulnerability Integration Run', { area, what: 'One run of an import.', fields: `
  integration | ref:sn_vul_integration |
  state | choice |
  substate | choice | Success, Failed, Partial.
  start_time | datetime |
  end_time | datetime |
` });
t('sn_vul_integration_stats', 'Vulnerability Integration Statistics', { area, what: 'Counts of created, updated and unchanged records in a run.' });
t('sn_vul_auto_close_config', 'Auto-Close Stale Detections', { area, what: 'After how many days unseen a detection is closed.' });
t('sn_vul_m2m_ci_services', 'Related Business Service', { area, what: 'CI to service links used for impact.' });
t('sn_vul_exp_by_sw', 'Exposure Assessment', { area, what: 'Finds exposure from installed software alone, before any scan has run.' });
t('sn_vul_app_vulnerable_item', 'Application Vulnerable Item', { area, what: 'A finding in code or a web application, from SAST, DAST or SCA tools.' });
t('sn_vul_container_image_vulnerable_item', 'Container Vulnerable Item', { area, what: 'A finding in a container image.' });

area = 'Configuration compliance';
t('sn_vulc_result', 'Test Result', { area, roles: 'sn_vulc.read, sn_vulc.admin', what: 'One configuration test on one asset: did it pass?', fields: `
  number | string | TRX0010042
  ~Configuration test | ref:sn_vulc_test |
  cmdb_ci=Configuration item | ref:cmdb_ci |
  ~Status | choice | Passed or Failed.
  state | choice |
  risk_score | int |
  ~Expected value | string |
  ~Actual value | string |
  assignment_group | ref:sys_user_group |
` });
t('sn_vulc_calculator_group', 'Risk Calculators', { area, what: 'How the risk score of a test result is worked out.' });
t('sn_vulc_state_change_approval', 'State Change Approval', { area, what: 'An approval to defer or close a test result.' });
t('sn_vulc_test', 'Configuration Test', { area, what: 'A check, such as “password length is at least 14”.', fields: `
  ~Name | string |
  ~Technology | ref:sn_vulc_technology |
` });
t('sn_vulc_policy', 'Test Group', { area, what: 'A set of tests, usually one benchmark such as CIS Windows Server 2022.' });
t('sn_vulc_policy_test', 'Test Group Test', { area, what: 'Which tests are in which group.' });
t('sn_vulc_technology', 'Technology', { area, what: 'The operating system or product a test applies to.' });
t('sn_vulc_auth_src', 'Authoritative Source', { area, what: 'The standard behind a test: CIS, NIST, PCI DSS.' });
t('sn_vulc_citation', 'Citation', { area, what: 'The clause of the standard.' });
t('sn_vulc_result_group', 'Remediation Task', { area, ext: 'task', what: 'Failed results grouped for one team.' });
t('sn_vulc_grouping_rule', 'Remediation Task Rule', { area, what: 'How failed results are grouped.' });
t('sn_vulc_assignment_rule', 'Assignment Rule', { area, what: 'Who owns a failed result.' });
t('sn_vulc_ttr_rule', 'Remediation Target Rule', { area, what: 'How long you allow for a fix.' });
t('sn_vulc_result_history', 'Test Result History', { area, what: 'Past outcomes, for showing drift over time.' });

area = 'Threat intelligence';
t('sn_ti_observable', 'Observable', { area, roles: 'sn_ti.read, sn_ti.admin', what: 'A raw fact: an IP, domain, URL, hash or email address. Neither good nor bad until something says so.', fields: `
  value | string |
  type | ref:sn_ti_observable_type |
  finding | choice | Unknown, Clean, Malicious, Suspicious.
  sighting_count | int |
  security_tags | string |
  notes | string |
` });
t('sn_ti_observable_type', 'Observable Type', { area, what: 'IPv4 address, SHA256 hash, URL and so on, with the pattern used to recognise each.' });
t('sn_ti_m2m_task_observable', 'Task Observable', { area, what: 'Which observables were seen in which security incident.', fields: `
  task | ref:task |
  observable | ref:sn_ti_observable |
  context_type | choice | Source, Destination, Referrer…
` });
t('sn_ti_indicator', 'Indicator of Compromise', { area, what: 'An observable plus context: what it means and what to look for.', fields: `
  title | string |
  confidence | choice |
  ~Valid from | datetime |
  ~Valid to | datetime |
  ~Indicator types | string |
` });
t('sn_ti_m2m_observable_indicator', 'Observable to Indicator', { area, what: 'Observables that make up an indicator.' });
t('sn_ti_attack_mode', 'Attack Mode or Method', { area, what: 'How an attacker behaves: tactics, techniques and procedures.' });
t('sn_ti_sighting', 'Sighting', { area, what: 'An observable found in your own environment.' });
t('sn_ti_source', 'Threat Source', { area, what: 'A feed and its schedule.' });
t('sn_ti_taxii_profile', 'TAXII Profile', { area, what: 'Connection to a TAXII server.' });
t('sn_ti_taxii_collection', 'TAXII Collection', { area, what: 'One feed on a TAXII server.' });
t('sn_ti_case', 'Security Case', { area, what: 'Ties together incidents, observables and people that look like one campaign.' });
t('sn_ti_stix2_attack_pattern', 'Attack Pattern', { area, what: 'STIX 2 object. In MITRE ATT&CK terms, a technique.', fields: `
  name | string |
  ~Technique ID | string | T1566.001
  description | string |
` });
t('sn_ti_stix2_course_of_action', 'Course of Action', { area, what: 'STIX 2 object. In MITRE terms, a mitigation.' });
t('sn_ti_stix2_intrusion_set', 'Intrusion Set', { area, what: 'STIX 2 object. In MITRE terms, a group.' });
t('sn_ti_stix2_malware', 'Malware', { area, what: 'STIX 2 object for malware families.' });
t('sn_ti_stix2_tool', 'Tool', { area, what: 'STIX 2 object for legitimate tools used in attacks.' });
t('sn_ti_stix2_threat_actor', 'Threat Actor', { area, what: 'STIX 2 object for people or groups behind attacks.' });
t('sn_sec_tisc_case', 'TISC Case', { area, what: 'An investigation in the newer Threat Intelligence Security Center.' });

module.exports = out;
