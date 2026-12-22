const { t, out } = require('./dsl').collector('itsm');

/* ---------- Incident ---------- */
let area = 'Incident';
t('incident', 'Incident', { area, ext: 'task', roles: 'itil, sn_incident_read, sn_incident_write', what: 'An unplanned interruption or loss of quality. The goal is to restore service, not to find the cause.', fields: `
  caller_id | ref:sys_user | Person affected. opened_by is whoever logged it.
  category | choice |
  subcategory | choice | Depends on category.
  contact_type=Channel | choice | Phone, Email, Self-service, Chat, Walk-in, Monitoring.
  state | int | 1 New, 2 In Progress, 3 On Hold, 6 Resolved, 7 Closed, 8 Canceled.
  incident_state | int | Older twin of state. Business rules keep the two equal.
  hold_reason=On hold reason | choice | 1 Awaiting Caller, 3 Awaiting Problem, 4 Awaiting Vendor, 5 Awaiting Change.
  impact | int |
  urgency | int |
  priority | int | Looked up from impact and urgency. Read-only by default.
  severity | int |
  parent_incident | ref:incident | Set on child incidents.
  child_incidents | int | Count, maintained by a rule.
  problem_id=Problem | ref:problem |
  rfc=Change request | ref:change_request | The change that will fix it.
  caused_by=Caused by change | ref:change_request | The change that broke it.
  major_incident_state | choice | proposed, accepted, rejected, canceled.
  reopen_count | int |
  reassignment_count | int | A good measure of bad routing.
  close_code=Resolution code | choice | Mandatory to resolve.
  close_notes=Resolution notes | string | Mandatory to resolve.
  resolved_at | datetime |
  resolved_by | ref:sys_user |
  calendar_duration=Duration | duration |
  business_duration | duration | Respects the schedule.
`, note: 'caused_by and rfc are easy to mix up and they answer opposite questions. Change failure reporting depends on caused_by being filled in.' });
t('incident_task', 'Incident Task', { area, ext: 'task', what: 'Splits investigation across teams while one group keeps ownership of the incident.', fields: `
  incident | ref:incident |
  state | int |
  assignment_group | ref:sys_user_group |
  close_notes | string |
` });
t('dl_u_priority', 'Priority Data Lookup', { area, ext: 'dl_matcher', what: 'The impact × urgency matrix. One row per combination.', fields: `
  impact | choice |
  urgency | choice |
  priority | choice | The result written to the task.
  order | int |
  active | bool |
`, note: 'To change how priority is worked out, edit these nine rows. Do not write a business rule.' });
t('dl_matcher', 'Data Lookup Matcher Rules', { area, what: 'Parent of all data-lookup tables.' });
t('sysrule_assignment', 'Assignment Rule', { area, ext: 'sysrule', what: 'Sets the group or person when a task matches a condition and nobody has been assigned yet.', fields: `
  name | string |
  table | string |
  condition | conditions |
  group | ref:sys_user_group |
  user | ref:sys_user |
  order | int | First match wins.
` });
area = 'Major incident and communications';
t('major_incident_trigger_rule', 'Major Incident Trigger Rule', { area, ext: 'sys_metadata', roles: 'sn_mim_admin', what: 'Conditions that propose an incident as a major incident candidate, or promote it straight away.', fields: `
  name | string |
  ~Condition | conditions |
  ~Execution order | int | Lowest runs first.
  active | bool | The shipped rules are inactive until you turn them on.
` });
t('incident_alert', 'Incident Communication Plan', { area, ext: 'comm_plan', what: 'Who has to be told about an incident, how, and how often.', fields: `
  source_incident | ref:incident |
  state | choice |
  short_description | string |
` });
t('incident_alert_task', 'Incident Communication Task', { area, ext: 'comm_task', what: 'One communication to send: an email to executives, a conference bridge, a portal banner.', fields: `
  incident_alert | ref:incident_alert |
  state | choice |
  assigned_to | ref:sys_user |
` });
t('comm_plan', 'Communication Plan', { area, ext: 'task', what: 'Generic communication plan used by several applications. Incident plans extend it.' });
t('comm_plan_definition', 'Communication Plan Definition', { area, what: 'The reusable template a plan is created from, with the condition that attaches it.' });
t('comm_task', 'Communication Task', { area, ext: 'task', what: 'Generic communication task. Incident communication tasks extend it.' });
t('comm_channel', 'Communication Channel', { area, what: 'One instance of a channel (email, SMS, conference) used by a communication task.' });
t('impacted_ci', 'Impacted CI', { area, what: 'CIs affected through the source CI of an incident communication plan.' });
t('cmdb_ci_outage', 'Outage', { area, what: 'A period when a CI or service was down, degraded or in planned maintenance. Availability is calculated from these.', fields: `
  cmdb_ci=Configuration item | ref:cmdb_ci |
  type | choice | outage, degradation, planned.
  begin | datetime |
  end | datetime |
  duration | duration |
  task_number=Task | ref:task |
` });
t('task_outage', 'Task Outage', { area, what: 'Links tasks to outages, many to many.', fields: `
  task | ref:task |
  outage | ref:cmdb_ci_outage |
` });
area = 'On-call';
t('cmn_rota', 'Shift', { area, what: 'An on-call shift for a group.', fields: `
  name | string |
  group | ref:sys_user_group |
  schedule | ref:cmn_schedule | Hours covered.
  active | bool |
` });
t('cmn_rota_roster', 'Roster', { area, what: 'A rotation inside a shift, for example primary or secondary.', fields: `
  name | string |
  rota | ref:cmn_rota |
  order | int | Escalation order.
  attempts | int | Contact attempts per member before moving on.
  time_between_reminders | duration |
` });
t('cmn_rota_member', 'On-Call Member', { area, what: 'Somebody taking part in a roster.', fields: `
  member | ref:sys_user |
  roster | ref:cmn_rota_roster |
  order | int |
  from | date |
  to | date |
` });
t('roster_schedule_span', 'Roster Schedule Span', { area, ext: 'cmn_schedule_span', what: 'Time off, cover and overrides on a roster.', fields: `
  user | ref:sys_user |
  roster | ref:cmn_rota_roster |
  group | ref:sys_user_group |
` });
t('cmn_rota_escalation', 'Rotation Escalation', { area, what: 'Escalation events for a rotation and when they were last updated.' });
t('on_call_escalation', 'On-Call Escalation', { area, what: 'One live escalation: what triggered it, for which group, and where it has got to.' });
t('on_call_escalation_level', 'On-Call Escalation Level', { area, what: 'Each level reached during an escalation.' });
t('on_call_escalation_con_attempt', 'On-Call Escalation Contact Attempt', { area, what: 'Each attempt to reach somebody, with the outcome.' });
t('trigger_rule', 'Trigger Rule', { area, ext: 'sysrule_assignment', what: 'Starts an on-call escalation when a record on an enabled table matches.' });

/* ---------- Problem ---------- */
area = 'Problem';
t('problem', 'Problem', { area, ext: 'task', roles: 'problem_coordinator, problem_manager, problem_admin', what: 'The cause, or possible cause, of one or more incidents.', fields: `
  first_reported_by_task | ref:task | The incident it came from.
  state | int | 101 New, 102 Assess, 103 Root Cause Analysis, 104 Fix in Progress, 106 Resolved, 107 Closed.
  problem_state | int | Kept equal to state by two business rules.
  resolution_code | choice | fix_applied, risk_accepted, duplicate, canceled.
  duplicate_of | ref:problem |
  known_error | bool |
  workaround | html |
  cause_notes | html |
  fix_notes | html |
  related_incidents | int | Count.
  rfc=Change request | ref:change_request |
  confirmed_at | datetime |
  confirmed_by | ref:sys_user |
  fix_at | datetime |
  resolved_at | datetime |
  reopen_count=Re-analysis count | int |
  major_problem | bool |
`, note: 'There is no Canceled state. Cancelling, accepting risk and marking a duplicate all close the record, and the resolution code says which happened.' });
t('problem_task', 'Problem Task', { area, ext: 'task', roles: 'problem_task_analyst', what: 'A piece of the investigation given to one team.', fields: `
  problem | ref:problem |
  problem_task_type | choice | rca (Root cause analysis) or general.
  state | int | 151 New, 152 Assess, 154 Work in Progress, 157 Closed.
  close_code | choice | completed or canceled.
  cause_notes | html | Can be copied up to the problem.
  workaround | html |
` });
t('prb_model', 'Problem Model', { area, ext: 'sttrm_model', what: 'The state model that decides which problem states exist and which moves are allowed.' });

/* ---------- Change ---------- */
area = 'Change';
t('change_request', 'Change Request', { area, ext: 'task', roles: 'itil, change_manager, sn_change_read, sn_change_write', what: 'A proposal to add, change or remove something that could affect a service.', fields: `
  type | choice | normal, standard, emergency. Lower case in script.
  chg_model=Model | ref:chg_model | Decides states and transitions.
  state | int | -5 New, -4 Assess, -3 Authorize, -2 Scheduled, -1 Implement, 0 Review, 3 Closed, 4 Canceled.
  phase | choice | Legacy.
  risk | int | 2 High, 3 Moderate, 4 Low.
  impact | int |
  start_date=Planned start date | datetime |
  end_date=Planned end date | datetime |
  work_start=Actual start date | datetime |
  work_end=Actual end date | datetime |
  requested_by | ref:sys_user |
  std_change_producer_version=Standard change template version | ref:std_change_producer_version |
  cab_required | bool |
  cab_date | date |
  cab_recommendation | string |
  conflict_status | choice | Not Run, No Conflict, Conflict.
  conflict_last_run | datetime |
  unauthorized | bool |
  on_hold | bool |
  on_hold_reason | string |
  justification | string |
  implementation_plan | string |
  risk_impact_analysis=Risk and impact analysis | string |
  backout_plan | string |
  test_plan | string |
  close_code | choice | successful, successful_issues, unsuccessful.
  close_notes | string |
` });
t('change_task', 'Change Task', { area, ext: 'task', what: 'A step in carrying out a change.', fields: `
  change_request | ref:change_request |
  change_task_type=Type | choice | planning, implementation, testing, review.
  planned_start_date | datetime |
  planned_end_date | datetime |
  close_code | choice |
  on_hold | bool |
  created_from | choice | workflow or manual.
` });
t('chg_model', 'Change Model', { area, ext: 'sttrm_model', what: 'A named way of doing change: its states, transitions, required fields and approvals.', fields: `
  name | string |
  ~Table name | string | change_request.
  ~Default change type | choice |
  ~Available in “Create new” | bool |
  active | bool |
`, note: 'Prefer a new model to customising the old type-based state handlers. Models survive upgrades far better.' });
t('sttrm_model', 'State Model', { area, ext: 'sys_metadata', what: 'Base table for state models. Change models and problem models extend it.' });
t('sttrm_state', 'Model State', { area, ext: 'sys_metadata', what: 'One state inside a model, with its field policies.' });
t('sttrm_state_transition', 'Model State Transition', { area, ext: 'sys_metadata', what: 'An allowed move from one state to another. Can be manual or automatic.' });
t('sttrm_transition_condition', 'Transition Condition', { area, ext: 'sys_metadata', what: 'What must be true before a transition is available.' });
t('std_change_proposal', 'Standard Change Proposal', { area, ext: 'task', what: 'A request to add, modify or retire a standard change template. The change manager approves it.' });
t('std_change_record_producer', 'Standard Change Record Producer', { area, ext: 'sc_cat_item_producer', what: 'The catalog entry people use to raise an approved standard change.' });
t('std_change_producer_version', 'Standard Change Producer Version', { area, what: 'Versions of a standard change template, so an old change still shows the template it was raised from.' });
t('std_change_template', 'Standard Change Template', { area, ext: 'sys_template', what: 'The field values a standard change template sets.' });
t('risk_conditions', 'Risk Conditions', { area, ext: 'sys_metadata', what: 'Rules that set risk and impact from facts about the change, such as short lead time or a critical service.', fields: `
  name | string |
  condition | conditions |
  risk | choice |
  impact | choice |
  order | int |
  active | bool |
` });
t('change_risk_asmt', 'Change Risk Assessment', { area, ext: 'assessment_main', what: 'A questionnaire that scores a change. The higher of the assessment and the risk conditions is used.' });
t('conflict', 'Conflict', { area, what: 'One clash found by conflict detection.', fields: `
  change | ref:change_request |
  configuration_item | ref:cmdb_ci |
  type | choice | Blackout, not in maintenance window, CI already scheduled, parent or child scheduled…
  schedule | ref:cmn_schedule |
  conflicting_change | ref:change_request |
  impacted_service | ref:cmdb_ci |
` });
t('cmn_schedule_blackout', 'Blackout Schedule', { area, ext: 'cmn_schedule_condition', what: 'Periods when changes should not happen, such as year-end close.' });
t('cmn_schedule_maintenance', 'Maintenance Schedule', { area, ext: 'cmn_schedule_condition', what: 'Windows when changes to matching CIs are expected.' });
t('cmn_schedule_condition', 'Condition Schedule', { area, ext: 'cmn_schedule', what: 'A schedule that applies only to records matching a condition. Parent of blackout and maintenance schedules.' });
t('chg_policy_approval', 'Change Approval Policy', { area, ext: 'sys_decision', what: 'A decision table that picks which approvals a change needs, from its risk, model, group and so on.' });
t('chg_approval_def', 'Change Approval Definition', { area, ext: 'sys_metadata', what: 'Who approves and how many must agree. Policies point to these.' });
t('cab_definition', 'CAB Definition', { area, ext: 'mtg_definition', what: 'A recurring change advisory board: manager, schedule, members, and the filter that builds its agenda.' });
t('cab_meeting', 'CAB Meeting', { area, ext: 'mtg_meeting', what: 'One sitting of the board.' });
t('cab_agenda_item', 'CAB Agenda Item', { area, ext: 'mtg_agenda_item', what: 'One change up for discussion, with its time slot and decision.' });
t('cab_attendee', 'CAB Attendee', { area, what: 'Who is invited, and why (member, approver, requester).' });
t('task_ci', 'Affected CI', { area, what: 'The CIs a task touches. The single cmdb_ci field on the task is only the primary one.', fields: `
  task | ref:task |
  ci_item=Configuration item | ref:cmdb_ci |
  applied | bool | Whether a proposed change to the CI has been applied.
  manual_proposed_change | bool |
` });
t('task_cmdb_ci_service', 'Impacted Service', { area, what: 'Services affected by a task, usually worked out from relationships.', fields: `
  task | ref:task |
  cmdb_ci_service=Service | ref:cmdb_ci_service |
  manually_added | bool |
` });
t('task_service_offering', 'Impacted Service Offering', { area, what: 'Offerings affected by a task.', fields: `
  task | ref:task |
  service_offering | ref:service_offering |
` });
area = 'Release';
t('rm_product', 'Product', { area, what: 'The thing being released. Optional.' });
t('rm_release', 'Release', { area, ext: 'task', what: 'One release of a product, grouping the changes that go out together.', fields: `
  number | string |
  product | ref:rm_product |
  start_date=Planned start | datetime |
  end_date=Planned end | datetime |
  state | int |
` });
t('rm_release_phase', 'Release Phase', { area, ext: 'task', what: 'A stage of the release: plan, build, test, deploy.', fields: `
  parent=Release | ref:rm_release |
` });
t('rm_task', 'Release Task', { area, ext: 'task', what: 'Work inside a phase.' });
t('rm_m2m_release_task', 'Release Item', { area, what: 'Links changes and other work to a release.' });

/* ---------- Catalog ---------- */
area = 'Request';
t('sc_request', 'Request', { area, ext: 'task', what: 'One checkout. Holds who it is for, delivery details and the total.', fields: `
  requested_for | ref:sys_user |
  request_state | choice | requested, in_process, closed_complete, closed_incomplete, closed_cancelled, closed_rejected.
  approval | choice | Request-level approval.
  price | currency | Total of its items.
  delivery_address | string |
  special_instructions | string |
  parent_interaction | ref:interaction |
` });
t('sc_req_item', 'Requested Item', { area, ext: 'task', what: 'One line of the order. The fulfilment flow runs here, and this is where variables live.', fields: `
  request | ref:sc_request |
  cat_item=Item | ref:sc_cat_item |
  requested_for | ref:sys_user |
  quantity | int |
  price | currency |
  stage | choice | Driven by the flow. This is what requesters see.
  state | int | -5 Pending, 1 Open, 2 Work in Progress, 3 Closed Complete, 4 Closed Incomplete, 7 Closed Skipped.
  flow_context | ref:sys_flow_context |
  context=Workflow context | ref:wf_context | Legacy workflow.
  variable_pool=Variables | string | Read in script as current.variables.<name>.
  backordered | bool |
  estimated_delivery | datetime |
` });
t('sc_task', 'Catalog Task', { area, ext: 'task', what: 'A piece of fulfilment for one team. A requested item can have many, in sequence or parallel.', fields: `
  request_item | ref:sc_req_item |
  request | ref:sc_request |
  sc_catalog=Catalog | ref:sc_catalog |
  state | int | Base task values.
` });
t('sc_cart', 'Shopping Cart', { area, what: 'An open cart. Items sit in sc_cart_item until checkout.', fields: `
  user | ref:sys_user |
  requested_for | ref:sys_user |
` });
t('sc_cart_item', 'Cart Item', { area, what: 'An item waiting in a cart.', fields: `
  cart | ref:sc_cart |
  cat_item | ref:sc_cat_item |
  quantity | int |
` });
area = 'Catalog design';
t('sc_catalog', 'Catalog', { area, ext: 'sys_metadata', what: 'A top-level catalog, such as IT or Facilities.', fields: `
  title | string |
  manager | ref:sys_user |
  editors | list:sys_user |
  active | bool |
` });
t('sc_category', 'Category', { area, ext: 'sys_metadata', what: 'Groups items inside a catalog.', fields: `
  title | string |
  sc_catalog=Catalog | ref:sc_catalog |
  parent | ref:sc_category |
  active | bool |
` });
t('sc_cat_item', 'Catalog Item', { area, ext: 'sys_metadata', what: 'Something that can be ordered.', fields: `
  name | string |
  short_description | string |
  sc_catalogs=Catalogs | list:sc_catalog |
  category | ref:sc_category |
  flow_designer_flow=Flow | ref:sys_hub_flow |
  workflow | ref:wf_workflow | Legacy.
  delivery_plan=Execution plan | ref:sc_cat_item_delivery_plan | Legacy.
  price | currency |
  recurring_price | currency |
  model | ref:cmdb_model | Set when the item is published from a product model, which is what makes it sourceable in HAM.
  availability | choice | Desktop, mobile or both.
  active | bool |
` });
t('sc_cat_item_category', 'Catalog Item Category', { area, what: 'The categories an item appears in. An item can be in several.' });
t('question_answer', 'Question Answer', { area, what: 'Answers given to a record producer, linked to the record it made.' });
t('sc_cat_item_producer', 'Record Producer', { area, ext: 'sc_cat_item', what: 'A catalog form that creates a record on any table instead of a request.', fields: `
  table_name | string | Where the record is created.
  script | script | Has producer.<variable> and current.
  template | string |
  redirect_url | choice |
` });
t('sc_cat_item_guide', 'Order Guide', { area, ext: 'sc_cat_item', what: 'Asks a few questions, then orders several items at once.', fields: `
  cascade=Cascade variables | bool | Copies answers to items with matching variable names.
  two_step | bool |
  script | script |
` });
t('sc_cat_item_guide_items', 'Order Guide Rule', { area, ext: 'sys_metadata', what: 'Adds an item to the guide when a condition on the answers is met.' });
t('sc_cat_item_content', 'Content Item', { area, ext: 'sc_cat_item', what: 'A catalog tile that opens an article, a URL or another catalog page.' });
t('item_option_new', 'Variable', { area, ext: 'question', what: 'A question on a catalog form.', fields: `
  name | string | Used in script.
  question_text | string |
  type | choice | Select Box, Reference, Multi Row Variable Set, Date, Check Box…
  cat_item | ref:sc_cat_item |
  variable_set | ref:item_option_new_set |
  mandatory | bool |
  order | int |
  reference=Reference table | string |
  map_to_field | bool | For record producers.
  field | string |
` });
t('question', 'Question', { area, ext: 'sys_metadata', what: 'Parent table of catalog variables and survey-style questions.' });
t('item_option_new_set', 'Variable Set', { area, ext: 'sys_metadata', what: 'Reusable variables. A multi-row set shows them as a table.', fields: `
  title | string |
  internal_name | string |
  type | choice | Single Row or Multi Row.
` });
t('io_set_item', 'Catalog Variable Set', { area, ext: 'sys_metadata', what: 'Attaches a variable set to an item.', fields: `
  sc_cat_item | ref:sc_cat_item |
  variable_set | ref:item_option_new_set |
  order | int |
` });
t('question_choice', 'Question Choice', { area, ext: 'sys_metadata', what: 'Options for a select-box or multiple-choice variable.', fields: `
  question | ref:question |
  value | string |
  text | string |
  misc=Price | currency | Adds to the item price.
  order | int |
` });
t('sc_item_option', 'Variable Answer', { area, what: 'A submitted value for one variable.', fields: `
  item_option_new=Question | ref:item_option_new |
  value | string | Always the stored value, such as a sys_id for references.
  order | int |
` });
t('sc_item_option_mtom', 'Variable Ownership', { area, what: 'Links answers to the requested item that owns them.', fields: `
  request_item | ref:sc_req_item |
  sc_item_option=Dependent item | ref:sc_item_option |
` });
t('sc_multi_row_question_answer', 'Multi-Row Question Answer', { area, what: 'Answers from a multi-row variable set, one row per cell.', fields: `
  parent_id | string | Requested item or cart item.
  variable_set | ref:item_option_new_set |
  item_option_new=Question | ref:item_option_new |
  row_index | string |
  value | string |
` });
t('catalog_script_client', 'Catalog Client Script', { area, ext: 'sys_script_client', what: 'Client script for a catalog item or variable set.', fields: `
  cat_item | ref:sc_cat_item |
  variable_set | ref:item_option_new_set |
  applies_catalog | bool | Run on the order form.
  applies_req_item | bool | Run on the requested item form.
  applies_sc_task | bool | Run on the catalog task form.
` });
t('catalog_ui_policy', 'Catalog UI Policy', { area, ext: 'sys_ui_policy', what: 'UI policy whose conditions and actions work on variables.' });
t('user_criteria', 'User Criteria', { area, ext: 'sys_metadata', what: 'A reusable audience: users, groups, roles, companies, departments, locations or a script.', fields: `
  name | string |
  user | list:sys_user |
  group | list:sys_user_group |
  role | list:sys_user_role |
  company | list:core_company |
  department | list:cmn_department |
  location | list:cmn_location |
  match_all | bool | Every filled-in field must match, rather than any.
  advanced | bool |
  script | script | Use user_id, not gs.getUserID().
` });
t('sc_cat_item_user_criteria_mtom', 'Item Available For', { area, what: 'Who can see an item.', fields: `
  sc_cat_item | ref:sc_cat_item |
  user_criteria | ref:user_criteria |
` });
t('sc_cat_item_user_criteria_no_mtom', 'Item Not Available For', { area, what: 'Who cannot see an item. This wins over Available For.', fields: `
  sc_cat_item | ref:sc_cat_item |
  user_criteria | ref:user_criteria |
` });

/* ---------- Knowledge ---------- */
area = 'Knowledge';
t('kb_knowledge_base', 'Knowledge Base', { area, ext: 'sys_metadata', what: 'A container with its own owners, workflows, categories and audience.', fields: `
  title | string |
  owner | ref:sys_user |
  kb_managers=Managers | list:sys_user |
  workflow=Publish workflow | ref:wf_workflow |
  retire_workflow | ref:wf_workflow |
  kb_version=Version | choice |
  active | bool |
` });
t('kb_article_template', 'Article Template', { area, what: 'A kind of article: its name, the table behind it, and whether it is active.' });
t('kb_article_template_definition', 'Article Template Definition', { area, what: 'The headings of a template, in order.' });
t('kb_social_qa_question', 'Social Q&A Question', { area, what: 'A question somebody asked in a knowledge base that allows questions and answers.' });
t('kb_category', 'Knowledge Category', { area, what: 'Tree of categories inside a base.', fields: `
  label | string |
  value | string |
  parent_id | document | A category or a knowledge base.
  parent_table | string |
  active | bool |
` });
t('kb_knowledge', 'Knowledge Article', { area, roles: 'knowledge, knowledge_manager, knowledge_admin', what: 'The article. With versioning on, each version is its own row sharing one number.', fields: `
  number | string | KB0010042
  short_description | string | The title people search for.
  text=Article body | html |
  kb_knowledge_base=Knowledge base | ref:kb_knowledge_base |
  kb_category=Category | ref:kb_category |
  article_type | choice | HTML or Wiki.
  workflow_state | choice | draft, review, scheduled_publish, published, pending_retirement, retired, outdated.
  author | ref:sys_user |
  ownership_group | string | The group that approves and looks after the article.
  valid_to | date | Hidden from search afterwards.
  published | date |
  can_read_user_criteria | list:user_criteria | Can only narrow what the base allows.
  cannot_read_user_criteria | list:user_criteria |
  version | ref:kb_version |
  latest | bool |
  source=Source task | ref:task |
  sys_view_count=View count | int |
  meta | string | Extra search keywords.
` });
t('kb_version', 'Article Version', { area, what: 'Major and minor version numbers for articles.' });
t('kb_template_kcs_article', 'KCS Article', { area, ext: 'kb_knowledge', what: 'Article template with Issue, Environment, Cause and Resolution.' });
t('kb_template_how_to', 'How To Article', { area, ext: 'kb_knowledge', what: 'Article template with an introduction and numbered instructions.' });
t('kb_template_faq', 'FAQ Article', { area, ext: 'kb_knowledge', what: 'Article template with one question and its answer.' });
t('kb_template_what_is', 'What Is Article', { area, ext: 'kb_knowledge', what: 'Article template that explains one thing: introduction and explanation.' });
t('kb_template_known_error_article', 'Known Error Article', { area, ext: 'kb_knowledge', what: 'Article template used when a problem publishes a known error.' });
t('kb_use', 'Knowledge Use', { area, what: 'One row per view or use of an article.', fields: `
  article | ref:kb_knowledge |
  user | ref:sys_user |
  viewed | bool |
  used | bool |
  task | ref:task |
` });
t('kb_feedback', 'Knowledge Feedback', { area, what: 'Ratings, helpful votes, comments and flags.', fields: `
  article | ref:kb_knowledge |
  user | ref:sys_user |
  rating | int |
  useful | choice | yes or no.
  comments | string |
  flagged | bool |
` });
t('kb_feedback_task', 'Knowledge Feedback Task', { area, ext: 'task', what: 'Work created from flagged or unhelpful feedback.', fields: `
  feedback | ref:kb_feedback |
  reason | choice |
` });
t('m2m_kb_task', 'Knowledge Applied to Task', { area, what: 'Articles attached to incidents, problems and cases. This is the real measure of reuse.', fields: `
  kb_knowledge | ref:kb_knowledge |
  task | ref:task |
` });
t('kb_uc_can_read_mtom', 'Can Read Knowledge Base', { area, what: 'User criteria allowed to read a base.', fields: `
  kb_knowledge_base | ref:kb_knowledge_base |
  user_criteria | ref:user_criteria |
` });
t('kb_uc_cannot_read_mtom', 'Cannot Read Knowledge Base', { area, what: 'User criteria blocked from a base. Wins over Can Read.' });
t('kb_uc_can_contribute_mtom', 'Can Contribute to Knowledge Base', { area, what: 'User criteria allowed to write. Contributors can also read.' });

/* ---------- SLA ---------- */
area = 'Service levels';
t('contract_sla', 'SLA Definition', { area, roles: 'sla_manager, sla_admin', what: 'The rule: which tasks, how long, on what schedule, and when the clock starts, pauses and stops.', fields: `
  name | string |
  type | choice | SLA, OLA, Underpinning contract.
  target | choice | Response, Resolution. For reporting only.
  collection=Table | string |
  duration_type | ref:cmn_relative_duration | User-specified, or relative such as “next business day by 4pm”.
  duration | duration |
  schedule | ref:cmn_schedule |
  schedule_source | choice | SLA definition, a field on the task, or none.
  timezone_source | choice | Caller, SLA definition, task location…
  start_condition | conditions |
  pause_condition | conditions |
  stop_condition | conditions |
  reset_condition | conditions |
  when_to_cancel | choice | Start conditions no longer met, cancel conditions met, or never.
  when_to_resume | choice | Pause conditions no longer met, or resume conditions met.
  retroactive=Retroactive start | bool |
  set_start_to | string | Date field to count from.
  retroactive_pause | bool | Credits earlier time on hold.
  condition_class=Condition type | ref:sla_condition_class |
  flow | ref:sys_hub_flow | Sends warnings at 50, 75 and 100 percent.
  enable_logging | bool |
` });
t('cmn_relative_duration', 'Relative Duration', { area, what: 'A duration worked out by script, such as “end of next business day”. Used by SLA definitions and flows.' });
t('sla_async_queue', 'SLA Async Queue', { area, what: 'Tasks waiting for SLA processing when it runs in the background.' });
t('task_sla', 'Task SLA', { area, what: 'One clock on one task.', fields: `
  task | ref:task |
  sla=SLA definition | ref:contract_sla |
  stage | choice | in_progress, paused, completed, cancelled (plus breached in legacy mode).
  has_breached | bool | The reliable way to test for a breach.
  start_time | datetime |
  end_time=Stop time | datetime |
  planned_end_time=Breach time | datetime | Moves later each time the clock pauses.
  original_breach_time | datetime |
  percentage=Actual elapsed percentage | decimal |
  business_percentage=Business elapsed percentage | decimal |
  duration=Actual elapsed time | duration |
  business_duration=Business elapsed time | duration |
  business_time_left | duration |
  pause_duration | duration |
  business_pause_duration | duration |
  schedule | ref:cmn_schedule |
  active | bool |
`, note: 'percentage ignores the schedule. Report on business_percentage, or an SLA will look breached over a weekend.' });
t('cmn_schedule', 'Schedule', { area, what: 'Working hours. Shared by SLAs, on-call, change windows and work routing.', fields: `
  name | string |
  time_zone | string |
  type | choice |
  parent | ref:cmn_schedule | Child schedules such as holidays exclude time from the parent.
` });
t('cmn_schedule_span', 'Schedule Entry', { area, what: 'A block of time inside a schedule, once or repeating.', fields: `
  schedule | ref:cmn_schedule |
  name | string |
  type | choice | blank (include), exclude, time_off, on_call…
  start_date_time=When | string |
  end_date_time=To | string |
  repeat_type | choice | daily, weekly, weekdays, monthly, yearly.
  days_of_week | string | 12345 is Monday to Friday.
` });
t('sla_condition_class', 'SLA Condition Rule', { area, ext: 'sys_metadata', what: 'The script that decides when a task SLA attaches, pauses, completes or resets. The default suits almost everyone.' });
t('sla_repair_log', 'SLA Repair Log', { area, what: 'What was recalculated by SLA repair, by whom and why.' });
t('sla_repair_log_entry', 'SLA Repair Log Entry', { area, ext: 'syslog', what: 'Before and after values for each repaired task SLA.' });
t('sla_breakdown_definition', 'SLA Breakdown Definition', { area, ext: 'sys_metadata', what: 'Splits an SLA’s elapsed time by something, such as who held the ticket.' });
t('sla_breakdown_core', 'SLA Breakdown Core', { area, what: 'Common columns for all breakdown data tables.' });
t('sla_breakdown_by_assignment', 'SLA Breakdown by Assignment', { area, ext: 'sla_breakdown_core', what: 'Time each group and person held a task while its SLA ran.', fields: `
  task_sla | ref:task_sla |
  assignment_group | ref:sys_user_group |
  assigned_to | ref:sys_user |
  business_duration | duration |
  breached | bool |
` });
t('sla_timer_config', 'SLA Timer Configuration', { area, ext: 'sys_metadata', what: 'How the SLA countdown looks and which SLA it shows on a form.' });

/* ---------- Agent workspace ---------- */
area = 'Interactions and work routing';
t('interaction', 'Interaction', { area, what: 'One contact with a person: a chat, a call or a visit. It may or may not become an incident or request.', fields: `
  number | string | IMS0000123
  type | choice | chat, phone, walkup, messaging, video.
  opened_for | ref:sys_user |
  assigned_to | ref:sys_user |
  assignment_group | ref:sys_user_group |
  state | choice | new, work_in_progress, on_hold, closed_complete, closed_abandoned…
  short_description | string |
  channel_metadata_table | string |
  channel_metadata_document | document | The conversation or call record behind it.
  opened_at | datetime |
  closed_at | datetime |
` });
t('interaction_related_record', 'Interaction Related Record', { area, what: 'What came out of an interaction: tasks raised and articles used.', fields: `
  interaction | ref:interaction |
  document_table | string |
  document_id | document |
  type | choice |
` });
t('awa_service_channel', 'AWA Service Channel', { area, ext: 'sys_metadata', roles: 'awa_admin, awa_manager', what: 'A kind of work that can be pushed to agents.', fields: `
  name | string |
  document_table=Table | string |
  default_capacity | int | Units an agent can hold on this channel.
  utilization_condition | conditions | What counts as using capacity.
  active | bool |
` });
t('awa_queue', 'AWA Queue', { area, ext: 'sys_metadata', what: 'A filtered line of work within a channel.', fields: `
  name | string |
  service_channel | ref:awa_service_channel |
  condition | conditions |
  order | int |
  schedule | ref:cmn_schedule | Opening hours.
  max_wait_time | duration |
` });
t('awa_eligibility_pool', 'AWA Eligibility Pool', { area, ext: 'sys_metadata', what: 'Which groups can take work from a queue, and after how long. Several pools give you overflow.' });
t('awa_assignment_rule', 'AWA Assignment Rule', { area, ext: 'sys_metadata', what: 'How an agent is chosen: most capacity, last assigned, with or without skills.' });
t('awa_work_item', 'AWA Work Item', { area, what: 'One piece of work moving from queue to agent.', fields: `
  document_table | string |
  document_id | document |
  queue | ref:awa_queue |
  service_channel | ref:awa_service_channel |
  state | choice | queued, pending_accept, accepted, rejected, cancelled, closed_complete.
  assigned_to | ref:sys_user |
  offered_on | datetime |
  accepted_on | datetime |
  size | int | Capacity it uses.
` });
t('awa_presence_state', 'AWA Presence State', { area, ext: 'sys_metadata', what: 'Available, Away, Offline and any you add, with the channels each allows.' });
t('awa_agent_presence', 'AWA Agent Presence', { area, what: 'Each agent’s current presence.', fields: `
  agent | ref:sys_user |
  current_presence_state | ref:awa_presence_state |
` });
t('awa_agent_capacity', 'AWA Agent Capacity', { area, what: 'Per-agent overrides of channel capacity.' });
t('awa_work_item_rejection', 'AWA Work Item Rejection', { area, what: 'Every rejection and its reason. A rising count means routing is wrong.' });

t('cmn_skill', 'Skill', { area, what: 'A skill that work can require and agents can hold.' });

/* ---------- Walk-up and improvement ---------- */
area = 'Walk-up';
t('wu_location_queue', 'Walk-up Location Queue', { area, ext: 'awa_queue', roles: 'sn_walkup.walkup_manager', what: 'A walk-up desk: where it is, when it is open and how visitors check in.' });
t('wu_reason', 'Walk-up Reason for Visit', { area, what: 'Common reasons a visitor can pick.' });
t('wu_m2m_location_queue_reason', 'Walk-up Location Reason', { area, what: 'Which reasons a location offers, and in what order.' });
t('wu_context', 'Walk-up Context', { area, what: 'Online check-in settings so people can join the queue before they arrive.' });
t('wu_appointment', 'Walk-up Appointment', { area, ext: 'task', what: 'A booked slot at a walk-up desk.' });
t('sn_badge_user_badge', 'User Badge', { area, what: 'Links a badge number to a person, for check-in with a badge reader.' });
area = 'Continual improvement';
t('sn_cim_register', 'Improvement Initiative', { area, ext: 'task', what: 'One improvement, from idea through to measured benefit.' });
t('sn_cim_task', 'CIM Task', { area, ext: 'task', what: 'Work done for an initiative.' });
t('sn_cim_related_kpi', 'Impacted KPI', { area, what: 'The indicators an initiative is supposed to move, with baseline and target.' });
t('sn_cim_inbound_m2m', 'Inbound CIM Integration', { area, what: 'Links records from other applications, such as a problem or survey, to the initiative they inspired.' });
t('sn_cim_outbound_m2m', 'Outbound CIM Integration', { area, what: 'Links an initiative to the changes, projects or stories that deliver it.' });

/* ---------- Services ---------- */
area = 'Services (CSDM)';
t('cmdb_ci_service', 'Service', { area, ext: 'cmdb_ci', what: 'Parent of all service classes.', fields: `
  service_classification | choice | Business Service, Technical Service, Application Service…
  busines_criticality=Business criticality | choice | 1 most critical to 4. The column name really is misspelled.
  owned_by | ref:sys_user |
  version | string |
` });
t('cmdb_ci_service_business', 'Business Service', { area, ext: 'cmdb_ci_service', what: 'Something the business consumes, such as Payroll or Email.' });
t('cmdb_ci_service_technical', 'Technology Management Service', { area, ext: 'cmdb_ci_service', what: 'A service one technical team provides to another, such as Linux hosting. Formerly labelled Technical Service.' });
t('service_offering', 'Service Offering', { area, ext: 'cmdb_ci_service', what: 'A variation of a service: a region, environment or support level. Incidents and SLAs should point here.', fields: `
  parent=Service | ref:cmdb_ci_service |
  ~Service commitments | string | Availability and SLA promises.
` });
t('cmdb_ci_service_auto', 'Service Instance', { area, ext: 'cmdb_ci_service', what: 'A running deployment of an application, formerly Application Service. Connects services to infrastructure.' });
t('cmdb_ci_service_discovered', 'Mapped Application Service', { area, ext: 'cmdb_ci_service_auto', what: 'A service instance whose components are mapped by Service Mapping.' });
t('cmdb_ci_query_based_service', 'Dynamic CI Group', { area, ext: 'cmdb_ci_service_auto', what: 'A set of CIs defined by a query, so membership keeps itself current.' });
t('cmdb_ci_business_app', 'Business Application', { area, ext: 'cmdb_ci', what: 'The application as a portfolio item: owner, cost, life cycle. Not the running copy.' });

module.exports = out;
