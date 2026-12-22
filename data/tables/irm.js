const { t, out } = require('./dsl').collector('irm');

let area = 'GRC core';
t('sn_grc_profile', 'Entity', { area, roles: 'sn_grc.user, sn_grc.manager', what: 'Something you assess: a server, process, department, supplier. The label is Entity; the table is still called profile.', fields: `
  name | string |
  table=Source table | string | Where the real record lives.
  applies_to | document | The real record.
  owned_by | ref:sys_user |
  ~Entity class | ref:sn_grc_profile_class |
  active | bool |
  ~Compliance score | decimal | Rolled up from controls.
`, note: 'An entity is a pointer, not a copy. If the source record is retired, entity life cycle rules decide what happens to its controls and risks.' });
t('sn_grc_profile_type', 'Entity Type', { area, what: 'A rule for finding entities, for example “all production Windows servers”. Attach a control objective or risk statement to the type and every matching entity gets its own control or risk.', fields: `
  name | string |
  table | string |
  condition | conditions |
  owner_field | string | Which source field becomes the entity owner.
  active | bool |
` });
t('sn_grc_profile_class', 'Entity Class', { area, what: 'What kind of thing an entity is (business unit, application, server) and where it sits in the hierarchy used for roll-up.' });
t('sn_grc_m2m_profile_profile_type', 'Entity to Entity Type', { area, what: 'Which entities a type produced.' });
t('sn_grc_document', 'Document', { area, what: 'Base table for policies, authority documents and risk frameworks.', fields: `
  name | string |
  number | string |
  state | choice |
  valid_from | date |
  valid_to | date |
  owner | ref:sys_user |
` });
t('sn_grc_content', 'Content', { area, what: 'Base table for control objectives, citations and risk statements: the clauses inside documents.', fields: `
  name | string |
  reference | string | Clause number.
  document | ref:sn_grc_document |
  description | string |
  active | bool |
` });
t('sn_grc_item', 'Item', { area, what: 'Base table for controls and risks: a piece of content applied to one entity.', fields: `
  number | string |
  profile=Entity | ref:sn_grc_profile |
  content | ref:sn_grc_content |
  state | choice |
  owner | ref:sys_user |
  exempt | bool |
`, note: 'Three base tables explain the whole product: a document contains content, and content applied to an entity becomes an item.' });
t('sn_grc_target', 'Target', { area, what: 'A shared component for scoping assessments and authorisation boundaries across GRC products.' });
t('sn_grc_m2m_item_entity', 'Item to Entity', { area, what: 'Lets one common control serve several entities that rely on it.' });
t('sn_grc_m2m_cont_ref_citation', 'Content Reference to Citation', { area, what: 'Maps imported framework content to your citations.' });
t('sn_grc_m2m_cont_ref_ps', 'Content Reference to Control Objective', { area, what: 'Maps imported framework content to your control objectives.' });

area = 'Issues and tasks';
t('sn_grc_issue', 'Issue', { area, ext: 'sn_grc_task', what: 'A gap that needs fixing. Raised by a failed control, an audit, a person or an assessment.', fields: `
  number | string |
  short_description | string |
  state | choice | New, Analyze, Respond, Review, Closed.
  item=Control or risk | ref:sn_grc_item |
  profile=Entity | ref:sn_grc_profile |
  response | choice | Remediate or Accept.
  ~Issue rating | choice |
  ~Classification | choice |
  assigned_to=Issue owner | ref:sys_user |
  explanation | string |
  due_date | datetime |
` });
t('sn_grc_task', 'GRC Task', { area, ext: 'planned_task', what: 'Base table for work in GRC. Remediation tasks live here.' });
t('planned_task', 'Planned Task', { area, ext: 'task', what: 'A task with planned dates, effort and rolled-up progress. Audit engagements and audit tasks extend it.' });
t('sn_grc_issue_source', 'Issue Source', { area, what: 'Where an issue came from.' });
t('sn_grc_m2m_issue_item', 'Issue to Item', { area, what: 'Links an issue to several controls or risks.' });
t('sn_grc_m2m_issue_document', 'Issue to Document', { area, what: 'Links an issue to policies and authority documents.' });
t('sn_grc_m2m_issue_content', 'Issue to Content', { area, what: 'Links an issue to control objectives.' });
t('sn_grc_m2m_issue_engagement', 'Issue to Engagement', { area, what: 'Links an issue to audits.' });

area = 'Indicators';
t('sn_grc_indicator', 'Indicator', { area, what: 'A recurring check on one control or risk.', fields: `
  number | string |
  name | string |
  item=Control or risk | ref:sn_grc_item |
  template | ref:sn_grc_indicator_template |
  type | choice | Manual, Basic, Script, PA indicator.
  active | bool |
  collection_frequency | choice | Daily, weekly, monthly, on demand…
  next_run_date | date |
  ~Last result passed | bool |
  script | script |
` });
t('sn_grc_indicator_template', 'Indicator Template', { area, what: 'The definition indicators are stamped from. Change it here and downstream indicators follow.', fields: `
  name | string |
  type | choice |
  content | ref:sn_grc_content |
  ~Table | string | What to count.
  ~Criteria | conditions |
  ~Target type | choice | None, Percentage, Count.
  ~Target | decimal |
  ~Collect supporting data | bool |
  ~Sample size | int |
  collection_frequency | choice |
` });
t('sn_grc_indicator_result', 'Indicator Result', { area, what: 'One run of an indicator.', fields: `
  indicator | ref:sn_grc_indicator |
  passed | bool |
  value | string |
  ~Collected on | datetime |
` });
t('sn_grc_indicator_task', 'Indicator Task', { area, ext: 'sn_grc_task', what: 'Asks a person for the answer to a manual indicator.' });
t('sn_grc_indicator_supporting_data', 'Supporting Data', { area, what: 'The records behind a result, kept as evidence.' });

area = 'Policy and compliance';
t('sn_compliance_authority_document', 'Authority Document', { area, ext: 'sn_grc_document', roles: 'sn_compliance.user, sn_compliance.manager, sn_compliance.admin', what: 'An external standard or law: ISO 27001, GDPR, SOX.' });
t('sn_compliance_citation', 'Citation', { area, ext: 'sn_grc_content', what: 'One clause of an authority document.', fields: `
  document=Authority document | ref:sn_compliance_authority_document |
  reference | string | A.5.15
  name | string |
  parent | ref:sn_compliance_citation |
` });
t('sn_compliance_policy', 'Policy', { area, ext: 'sn_grc_document', what: 'Your own rule. Published as a knowledge article when approved.', fields: `
  name | string |
  state | choice | Draft, Review, Awaiting Approval, Published, Retired.
  type | choice | Policy, Procedure, Standard, Plan, Checklist, Framework, Template.
  owner | ref:sys_user |
  reviewers | list:sys_user |
  approvers | list:sys_user |
  kb_article | ref:kb_knowledge |
  valid_to | date |
  policy_text | html |
` });
t('sn_compliance_policy_statement', 'Control Objective', { area, ext: 'sn_grc_content', what: 'What must be true. The table name is a leftover from when these were called policy statements.', fields: `
  name | string |
  description | string |
  category | choice |
  type | choice |
  classification | choice | Preventive, Corrective, Detective.
  parent | ref:sn_compliance_policy_statement |
  creates_controls_automatically | bool |
  attestation | ref:asmt_metric_type |
` });
t('sn_compliance_control', 'Control', { area, ext: 'sn_grc_item', what: 'A control objective applied to one entity.', fields: `
  number | string |
  name | string |
  content=Control objective | ref:sn_compliance_policy_statement |
  profile=Entity | ref:sn_grc_profile |
  state | choice | Draft, Attest, Review, Monitor, Retired.
  status=Compliance status | choice | Compliant, Non compliant, Not applicable.
  owner | ref:sys_user |
  attestation_respondents | list:sys_user |
  weighting | int | Effect on the entity’s compliance score.
  key_control | bool |
  exempt | bool |
  frequency | choice |
`, note: 'State is where the control is in its process. Status is whether it is working. A control can be in Monitor and non-compliant at once.' });
t('sn_compliance_policy_exception', 'Policy Exception', { area, ext: 'task', what: 'Permission to be out of line with a policy or objective for a while.', fields: `
  number | string |
  policy | ref:sn_compliance_policy |
  policy_statement=Control objective | ref:sn_compliance_policy_statement |
  state | choice | New, Analyze, Review, Awaiting approval, Approved, Closed.
  valid_from | date |
  valid_to | date |
  requested_by | ref:sys_user |
  ~Risk rating | choice |
  reason | choice |
` });
t('sn_compliance_policy_acknowledgement_instance', 'Policy Acknowledgement', { area, what: 'One person’s confirmation that they have read a policy.' });
t('sn_compliance_article_template', 'Article Template', { area, what: 'How policy text is laid out when it becomes a knowledge article.' });
t('sn_compliance_control_requirement', 'Control Requirement', { area, what: 'A sub-requirement of a control.' });
t('sn_compliance_policy_stmt_requirement', 'Control Objective Requirement', { area, what: 'A sub-requirement of a control objective.' });
t('sn_compliance_m2m_policy_policy_statement', 'Policy to Control Objective', { area, what: 'Which objectives a policy includes.', fields: `
  document=Policy | ref:sn_compliance_policy |
  content=Control objective | ref:sn_compliance_policy_statement |
` });
t('sn_compliance_m2m_statement_citation', 'Control Objective to Citation', { area, what: 'Which clauses an objective satisfies. This is how one control can answer several regulations.', fields: `
  content=Control objective | ref:sn_compliance_policy_statement |
  citation | ref:sn_compliance_citation |
` });
t('sn_compliance_control_objective_item', 'Control Objective to Item', { area, what: 'Links a control objective to records elsewhere, such as the configuration tests that prove it.' });
t('sn_compliance_m2m_policy_profile_type', 'Policy to Entity Type', { area, what: 'Which entity types a policy applies to.' });
t('sn_compliance_m2m_statement_profile_type', 'Control Objective to Entity Type', { area, what: 'Which entity types get controls from an objective. Adding a row here generates controls.' });

area = 'Risk';
t('sn_risk_framework', 'Risk Framework', { area, ext: 'sn_grc_document', roles: 'sn_risk.user, sn_risk.manager, sn_risk.admin', what: 'A collection of risk statements.' });
t('sn_risk_definition', 'Risk Statement', { area, ext: 'sn_grc_content', what: 'A risk described in general, such as “loss of customer data”. The register entry is made when it meets an entity.', fields: `
  name | string |
  description | string |
  category | choice | Legal, Financial, Operational, Reputational, IT…
  parent | ref:sn_risk_definition |
  ~Risk appetite | choice |
` });
t('sn_risk_risk', 'Risk', { area, ext: 'sn_grc_item', what: 'A risk statement applied to one entity. This is your risk register.', fields: `
  number | string |
  name | string |
  statement=Risk statement | ref:sn_risk_definition |
  profile=Entity | ref:sn_grc_profile |
  state | choice | Draft, Assess, Review, Respond, Monitor, Retired.
  owner | ref:sys_user |
  inherent_sle | currency | Single loss expectancy.
  inherent_aro | decimal | Annual rate of occurrence.
  inherent_ale | currency | Annual loss expectancy: SLE × ARO.
  residual_ale | currency |
  inherent_score | ref:sn_risk_criteria |
  residual_score | ref:sn_risk_criteria |
  ~Calculated score | ref:sn_risk_criteria | Moves as controls and indicators change.
  response | choice | Accept, Avoid, Mitigate, Transfer.
` });
t('sn_risk_criteria', 'Risk Criteria', { area, what: 'The scale for impact, likelihood and score.' });
t('sn_risk_response_task', 'Risk Response Task', { area, ext: 'sn_grc_task', what: 'Base table for the four responses.' });
t('sn_risk_mitigation_task', 'Risk Mitigation', { area, ext: 'sn_risk_response_task', what: 'Reduce the risk, usually by adding controls.' });
t('sn_risk_acceptance_task', 'Risk Acceptance', { area, ext: 'sn_risk_response_task', what: 'Live with it. Goes through approval.' });
t('sn_risk_avoidance_task', 'Risk Avoidance', { area, ext: 'sn_risk_response_task', what: 'Stop doing the thing that causes it.' });
t('sn_risk_transfer_task', 'Risk Transfer', { area, ext: 'sn_risk_response_task', what: 'Pass the cost to somebody else, for example through insurance.' });
t('sn_risk_m2m_risk_control', 'Risk to Control', { area, what: 'Which controls reduce which risks.', fields: `
  sn_risk_risk=Risk | ref:sn_risk_risk |
  sn_compliance_control=Control | ref:sn_compliance_control |
` });
t('sn_risk_m2m_risk_definition_policy_statement', 'Risk Statement to Control Objective', { area, what: 'The same link one level up. Adding a row creates risk-to-control links wherever the entity matches.' });
t('sn_risk_m2m_risk_mitigation_control', 'Risk Mitigation to Control', { area, what: 'Controls added as part of a mitigation.' });
t('sn_risk_m2m_risk_risk', 'Risk Relationship', { area, what: 'Parent and child or upstream and downstream risks.' });
t('sn_risk_m2m_risk_definition_profile_type', 'Risk Statement to Entity Type', { area, ext: 'sn_grc_m2m_content_profile_type', what: 'Which entity types get risks from a statement.' });
t('sn_grc_m2m_content_profile_type', 'Content to Entity Type', { area: 'GRC core', what: 'Base link between content and entity types.' });
area = 'Advanced risk';
t('sn_risk_advanced_risk_assessment_methodology', 'Risk Assessment Methodology', { area, what: 'The RAM: which assessments run (inherent, control, residual, target), their factors, scoring and rating scales.' });
t('sn_risk_advanced_risk_assessment_instance', 'Risk Assessment Instance', { area, what: 'One assessment of one risk under a methodology.', fields: `
  ~Risk assessment methodology | ref:sn_risk_advanced_risk_assessment_methodology |
  ~Entity | ref:sn_grc_profile |
  ~Risk | ref:sn_risk_risk |
  state | choice | Ready to assess, stages for each assessment, Respond, Monitor, Closed.
  ~Inherent rating | string |
  ~Control effectiveness | string |
  ~Residual rating | string |
  ~Assessor | ref:sys_user |
` });
t('sn_risk_advanced_event', 'Risk Event', { area, what: 'Something that actually happened: a loss, a gain or a near miss.', fields: `
  number | string |
  ~Gross loss | currency |
  ~Recovery | currency |
  ~Net loss | currency |
  ~Date of occurrence | date |
  ~Date of discovery | date |
` });
t('sn_risk_advanced_event_impact', 'Event Entry', { area, what: 'Individual loss or recovery amounts on an event.' });
t('sn_risk_advanced_mitigation', 'Risk Event Task', { area, what: 'Work to fix what an event exposed.' });
t('sn_risk_advanced_m2m_event_risk', 'Risk Event to Risk', { area, what: 'Which registered risks an event relates to. Turns history into evidence for scoring.' });
t('sn_risk_advanced_m2m_event_control', 'Risk Event to Control', { area, what: 'Which controls failed or were missing.' });

area = 'Audit';
t('sn_audit_engagement', 'Engagement', { area, ext: 'planned_task', roles: 'sn_audit.user, sn_audit.manager, sn_audit.admin', what: 'One audit, from planning to report.', fields: `
  number | string |
  name=Short description | string |
  state | choice | Scope, Validate, Fieldwork, Awaiting Approval, Follow Up, Closed.
  auditors | list:sys_user |
  approvers | list:sys_user |
  objectives | string |
  scope | string |
  ~Opinion | string |
  ~Result | choice | Satisfactory, Adequate, Inadequate.
  planned_start_date | datetime |
  planned_end_date | datetime |
` });
t('sn_audit_task', 'Audit Task', { area, ext: 'planned_task', what: 'Base table for the work inside an engagement.' });
t('sn_audit_control_test', 'Control Test', { area, ext: 'sn_audit_task', what: 'Tests whether a control is well designed and works.', fields: `
  parent=Engagement | ref:sn_audit_engagement |
  control | ref:sn_compliance_control |
  test_plan | ref:sn_audit_test_plan |
  state | choice |
  ~Design effectiveness | choice |
  ~Operation effectiveness | choice |
  ~Control effectiveness | choice | Effective, Ineffective.
` });
t('sn_audit_interview', 'Interview', { area, ext: 'sn_audit_task', what: 'A conversation recorded as evidence.' });
t('sn_audit_walkthrough', 'Walkthrough', { area, ext: 'sn_audit_task', what: 'Following a process end to end to see if it works as described.' });
t('sn_audit_activity', 'Activity', { area, ext: 'sn_audit_task', what: 'Anything else the auditors do.' });
t('sn_audit_base_test', 'Base Audit Test', { area, what: 'Parent of test templates and test plans.' });
t('sn_audit_test_template', 'Test Template', { area, ext: 'sn_audit_base_test', what: 'A reusable test for a control objective.' });
t('sn_audit_test_plan', 'Test Plan', { area, ext: 'sn_audit_base_test', what: 'The template applied to one control.' });
t('sn_audit_asmnt_procedure', 'Assessment Procedure Template', { area, what: 'The steps and expected results in a test.' });
t('sn_audit_report_template', 'Audit Report Template', { area, what: 'How the final report is generated.' });
t('sn_audit_m2m_profile_engagement', 'Entity to Engagement', { area, what: 'What the audit covers. Controls and risks in scope follow from this.' });
t('sn_audit_m2m_control_engagement', 'Control to Engagement', { area, what: 'Controls in scope.' });
t('sn_audit_m2m_risk_engagement', 'Risk to Engagement', { area, what: 'Risks in scope.' });

area = 'Third-party risk';
t('sn_vdr_risk_asmt_vendor_engagement', 'Third-Party Engagement', { area, roles: 'sn_vdr_risk_asmt.vendor_risk_manager, sn_vdr_risk_asmt.vendor_assessor', what: 'One thing a third party does for you. Risk is rated per engagement, because the same supplier can be harmless in one role and critical in another.', fields: `
  name | string |
  ~Third party | ref:core_company |
  ~Tier | choice |
  ~Risk rating | choice |
  ~Owner | ref:sys_user |
  ~State | choice |
` });
t('sn_vdr_risk_asmt_internal_assessment', 'Internal Assessment', { area, ext: 'sn_vdr_risk_asmt_vdr_tiering_assessment', what: 'The inherent risk questionnaire your own staff answer.' });
t('sn_vdr_risk_asmt_vdr_tiering_assessment', 'Tiering Assessment', { area, what: 'Works out how closely a third party should be looked at.' });
t('sn_vdr_risk_asmt_assessment', 'Third-Party Risk Assessment', { area, what: 'The external assessment sent to the third party: questionnaires and document requests.', fields: `
  number | string |
  ~Third party | ref:core_company |
  ~Engagement | ref:sn_vdr_risk_asmt_vendor_engagement |
  state | choice | Draft, Submitted to third party, Responses received, Generating observations, Finalizing with third party, Closed.
  ~Risk rating | choice |
  ~Due date | date |
  ~Assessment template | ref:sn_vdr_risk_asmt_assessment_template |
` });
t('sn_vdr_risk_asmt_assessment_template', 'Assessment Template', { area, what: 'Which questionnaires and documents to ask for.' });
t('sn_vdr_risk_asmt_issue', 'Third-Party Risk Issue', { area, what: 'A finding the third party has to answer.' });
t('sn_vdr_risk_asmt_task', 'Third-Party Risk Task', { area, what: 'Follow-up work, internal or external.' });
t('sn_tprm_dd_request', 'Due Diligence Request', { area, what: 'The front door: a request to use or keep using a third party. Everything else hangs off it.' });
t('sn_tprm_dd_generation_rule', 'Event-Driven Management Rule', { area, what: 'Starts new due diligence when something changes, such as a falling security score.' });
t('sn_tprm_dd_rule_execution_history', 'Event-Driven Management History', { area, what: 'When those rules fired, and why.' });
t('sn_vdr_risk_asmt_vendor_risk_scoring_rule', 'Third-Party Risk Scoring Rule', { area, what: 'How the overall rating of a third party is worked out.' });
t('sn_vdr_risk_asmt_engagement_risk_scoring_rule', 'Engagement Risk Scoring Rule', { area, what: 'How an engagement’s rating is worked out.' });
t('sn_vdr_risk_asmt_component', 'Scoring Component', { area, what: 'An input to a scoring rule: assessments, intelligence scores, open issues.' });
t('sn_vdr_risk_asmt_component_criteria', 'Scoring Component Criteria', { area, what: 'The weight and conditions for a component.' });
t('sn_vdr_risk_asmt_security_score', 'Risk Intelligence Score', { area, what: 'Outside-in ratings from providers such as security-score vendors.' });
t('sn_vdr_risk_asmt_issue_generation_rule', 'Issue Generation Rule', { area, what: 'Raises issues automatically from certain answers.' });
t('vm_vdr_contact', 'Third-Party Contact', { area, ext: 'sys_user', what: 'People at the third party who can sign in to the third-party portal.' });
t('asmt_metric_type', 'Assessment Metric Type', { area: 'Assessments', what: 'A questionnaire definition in the classic assessment engine. Attestations, surveys and vendor questionnaires all use it.' });
t('asmt_metric_category', 'Assessment Metric Category', { area: 'Assessments', what: 'A section of a questionnaire.' });
t('asmt_metric', 'Assessment Metric', { area: 'Assessments', what: 'A question.' });
t('asmt_assessment_instance', 'Assessment Instance', { area: 'Assessments', what: 'A questionnaire sent to one person.' });
t('sn_smart_asmt_template', 'Smart Assessment Template', { area: 'Assessments', what: 'The definition of a questionnaire in the newer Smart Assessment Engine.' });
t('sn_smart_asmt_instance', 'Smart Assessment Instance', { area: 'Assessments', what: 'One smart assessment, with sections, questions and responses beneath it.' });
t('sn_smart_asmt_question', 'Smart Assessment Question', { area: 'Assessments', what: 'A question, with its type and conditions.' });
t('sn_smart_asmt_question_instance', 'Smart Assessment Question Instance', { area: 'Assessments', what: 'The answer somebody gave.' });

area = 'Business continuity';
t('sn_bia_analysis', 'Impact Analysis', { area, roles: 'sn_bcm.user, sn_bcm.admin', what: 'A business impact analysis for one process, service or asset.', fields: `
  number | string |
  name | string |
  ~Template | ref:sn_bia_template |
  ~State | choice |
  ~RTO | choice | How soon it must be back.
  ~RPO | choice | How much data loss is bearable.
  ~Recovery tier | ref:sn_bcm_recovery_tier |
` });
t('sn_bia_template', 'BIA Template', { area, what: 'Impact categories and dependency groups to ask about.' });
t('sn_bia_category_result', 'Impact Category Result', { area, what: 'The answer for one category, such as financial or regulatory.' });
t('sn_bia_result', 'BIA Result', { area, what: 'The rating at each point in time.' });
t('sn_bia_dependency', 'Dependency', { area, what: 'People, sites, systems and suppliers a process cannot run without.' });
t('sn_bcm_impact_category', 'Impact Category', { area, what: 'A way to be hurt: financial, legal, reputational, safety.' });
t('sn_bcm_timeframe', 'Recovery Timeframe', { area, what: 'The time points used in analyses: 1 hour, 4 hours, 1 day…' });
t('sn_bcm_recovery_tier', 'Recovery Tier', { area, what: 'Named bands of recovery time.' });
t('sn_bcm_loss_scenario', 'Loss Scenario', { area, what: 'What you plan for: loss of site, people, technology or supplier.' });
t('sn_bcp_plan', 'Plan', { area, what: 'A business continuity or disaster recovery plan.', fields: `
  number | string |
  name | string |
  ~State | choice |
  ~Template | ref:sn_bcp_template |
  ~Owner | ref:sys_user |
  ~Next review | date |
` });
t('sn_bcp_template', 'Plan Template', { area, what: 'Sections, elements and scenarios a plan starts from.' });
t('sn_bcp_plan_asset', 'Plan Asset', { area, what: 'What the plan recovers, with required and actual recovery times and the gap between them.' });
t('sn_bcp_recovery_strategy', 'Recovery Strategy', { area, what: 'How each asset is recovered in each scenario.' });
t('sn_bcp_recovery_task', 'Recovery Task', { area, what: 'Steps in the plan.' });
t('sn_bcm_recovery_team', 'Recovery Team', { area, what: 'Who does the recovering.' });
t('sn_recovery_event', 'Recovery Event', { area, what: 'An exercise or a real crisis.', fields: `
  number | string |
  ~Type | choice | Exercise or actual event.
  ~State | choice |
  ~Owner | ref:sys_user |
` });
t('sn_recovery_activated_plan', 'Activated Plan', { area, what: 'Plans switched on during an event.' });
t('sn_recovery_event_task', 'Event Task', { area, what: 'Recovery tasks copied from the plans, with real start and finish times.' });
t('sn_recovery_event_asset', 'Event Asset', { area, what: 'Whether each impacted asset is back yet.' });

area = 'Operational resilience';
t('sn_oper_res_service_impact_analysis', 'Service Impact Analysis', { area, what: 'How hard a disruption to a service would hit customers, the market and you.' });
t('sn_oper_res_scenario', 'Scenario', { area, what: 'A severe but plausible disruption.' });
t('sn_oper_res_scenario_analysis', 'Scenario Analysis', { area, what: 'Testing a service against a scenario to see whether it stays within tolerance.' });
t('sn_oper_res_vulnerability_profile', 'Operational Vulnerability', { area, what: 'Services with weaknesses that could breach tolerance.' });
t('sn_oper_res_task', 'Resilience Task', { area, what: 'Work raised by resilience activity.' });

module.exports = out;
