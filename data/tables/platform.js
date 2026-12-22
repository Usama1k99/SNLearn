const { t, out } = require('./dsl').collector('basics');

/* ---------- People and access ---------- */
let area = 'People and access';
t('sys_user', 'User', { area, what: 'One row per person or service account that can sign in or be referenced. Nearly every module points here: callers, assignees, asset owners, control owners.', fields: `
  user_name=User ID | string | Login name. Unique.
  first_name | string |
  last_name | string |
  name | string | Calculated from first and last name. This is the display value.
  email | string | Used by notifications and inbound email matching.
  manager | ref:sys_user | Self reference. Drives manager approvals.
  department | ref:cmn_department |
  location | ref:cmn_location |
  company | ref:core_company |
  cost_center | ref:cmn_cost_center |
  vip=VIP | bool | Shown as a highlight on incidents. Has no effect on priority by itself.
  active | bool | Set to false when someone leaves. Do not delete the row.
  locked_out | bool | Blocks sign-in without losing history.
  time_zone | string | Date/times are stored in UTC and shown in this zone.
  web_service_access_only | bool | For integration accounts: allows API calls, blocks interactive sign-in.
`, note: 'Usually populated from a directory through LDAP, SCIM or an identity provider. Edit people in the source system, not here, or the next sync overwrites you.' });
t('sys_user_group', 'Group', { area, what: 'A team that work is assigned to and roles are granted to.', fields: `
  name | string |
  manager | ref:sys_user |
  parent | ref:sys_user_group | Child groups inherit roles from the parent.
  type | list:sys_user_group_type | Filters which groups appear in an assignment field, for example itil.
  email=Group email | string |
  active | bool |
` });
t('sys_user_grmember', 'Group Member', { area, what: 'Join table between users and groups. Adding a row here is what grants somebody a group’s roles.', fields: `
  user | ref:sys_user |
  group | ref:sys_user_group |
` });
t('sys_user_role', 'Role', { area, what: 'A named permission such as itil or catalog_admin. Roles can contain other roles.', fields: `
  name | string | Scoped roles are prefixed with the application scope, e.g. sn_hamp.ham_user.
  description | string |
  elevated_privilege | bool | The user must elevate for the session before the role takes effect. security_admin works this way.
  assignable_by | ref:sys_user_role | Restricts who may grant it.
` });
t('sys_user_has_role', 'User Role', { area, what: 'The roles a user effectively holds, both granted directly and inherited. Query this to answer “who has admin?”.', fields: `
  user | ref:sys_user |
  role | ref:sys_user_role |
  inherited | bool | True when it came from a group or a containing role.
  granted_by | ref:sys_user_group | The group it came from, if any.
  state | choice | Active or Requested.
` });
t('sys_group_has_role', 'Group Role', { area, what: 'Roles granted to a group. The recommended place to grant access.', fields: `
  group | ref:sys_user_group |
  role | ref:sys_user_role |
  inherits | bool | Whether members receive the role.
` });
t('sys_security_acl', 'Access Control', { area, what: 'One access rule: an object, an operation, and what somebody must satisfy. Admins need to elevate to security_admin to edit it.', fields: `
  name | string | incident, incident.number, incident.* or *.
  operation | ref:sys_security_operation | read, write, create, delete, execute, query_match, query_range and more.
  type | ref:sys_security_type | record, client_callable_script_include, REST_Endpoint, ui_page…
  decision_type | choice | Allow-If or Deny-Unless. Deny-Unless rules are evaluated first.
  condition=Data condition | conditions | Evaluated against the record.
  script | script | Set answer to true or false.
  active | bool |
  admin_overrides | bool | Lets admin skip the condition and script.
` });
t('sys_security_acl_role', 'Access Role', { area, what: 'Roles required by an access control. The user needs one of them, not all.', fields: `
  sys_security_acl | ref:sys_security_acl |
  sys_user_role | ref:sys_user_role |
` });
t('sys_security_attribute', 'Security Attribute', { area, what: 'A reusable true/false fact about the session, such as “user is authenticated”, that an access control can require alongside roles.' });

/* ---------- Schema ---------- */
area = 'Schema and dictionary';
t('sys_db_object', 'Table', { area, ext: 'sys_metadata', what: 'Every table in the instance, including custom ones. Its Extends table field is how you read the class hierarchy.', fields: `
  name | string | The technical name, e.g. incident.
  label | string |
  super_class=Extends table | ref:sys_db_object | Parent table.
  is_extendable=Extensible | bool | Must be true before another table can extend it.
  access=Accessible from | choice | This scope only, or all scopes.
  number_ref=Auto number | ref:sys_number |
  sys_scope=Application | ref:sys_scope |
` });
t('sys_dictionary', 'Dictionary Entry', { area, ext: 'sys_metadata', what: 'One row per column (plus one “collection” row per table). Defines type, length, default, reference target and attributes.', fields: `
  name=Table | string | Table the column lives on.
  element=Column name | string |
  internal_type=Type | ref:sys_glide_object | string, reference, choice, glide_date_time…
  reference | ref:sys_db_object | Target table for reference fields.
  reference_qual | conditions | Filters what a user can pick.
  max_length | int |
  mandatory | bool |
  read_only | bool |
  default_value | string | May be javascript: for a computed default.
  virtual=Calculated | bool | Value is computed on read. Expensive in lists.
  attributes | string | Comma-separated switches such as tree_picker=true.
  unique | bool | Adds a unique index.
` });
t('sys_dictionary_override', 'Dictionary Override', { area, ext: 'sys_metadata', what: 'Lets a child table change how an inherited column behaves without touching the parent. incident uses these to alter task fields.', fields: `
  name=Table | string | The child table.
  base_table | string | Where the column is defined.
  element=Column name | string |
  default_value_override | bool | Paired with default_value.
  mandatory_override | bool |
  read_only_override | bool |
  reference_qual_override | bool |
` });
t('sys_choice', 'Choice', { area, what: 'The options behind every dropdown. Values are stored on records, labels are only for display.', fields: `
  name=Table | string |
  element | string | Column the choice belongs to.
  value | string | What is stored.
  label | string | What is shown.
  sequence | int | Order in the list.
  dependent_value | string | Shows the choice only when a parent field matches, e.g. subcategory by category.
  inactive | bool | Hides it for new records, keeps it valid on old ones.
  language | string |
` });
t('sys_documentation', 'Field Label', { area, ext: 'sys_metadata', what: 'Labels, plurals and hints for columns, one row per language.', fields: `
  name=Table | string |
  element | string |
  label | string |
  plural | string |
  hint | string | Tooltip on the form.
  language | string |
` });
t('sys_number', 'Number Maintenance', { area, ext: 'sys_metadata', what: 'Prefix and next value for auto-numbered tables: INC, CHG, RITM.', fields: `
  category=Table | ref:sys_db_object |
  prefix | string |
  number | int | Next number to issue.
  maximum_digits=Number of digits | int |
` });
t('sys_metadata', 'Application File', { area, what: 'Parent of everything that counts as configuration. If a table extends sys_metadata, its rows belong to an application and are captured in update sets.', fields: `
  sys_scope=Application | ref:sys_scope |
  sys_package=Package | ref:sys_package |
  sys_update_name=Update name | string | Identifies the row across instances.
  sys_class_name=Class | string |
  sys_policy=Protection policy | choice | None, read-only, or protected.
`, note: 'A quick test for “will an update set move this?”: check whether the table extends sys_metadata or has the update_synch attribute.' });
t('task', 'Task', { area, what: 'The parent of all assigned work. incident, problem, change_request, sc_req_item and hundreds more extend it, which is why one list can show everything on your plate.', fields: `
  number | string | From sys_number.
  short_description | string |
  description | string |
  state | int | Base values: -5 Pending, 1 Open, 2 Work in Progress, 3 Closed Complete, 4 Closed Incomplete, 7 Closed Skipped. Children redefine them.
  priority | int | 1 Critical to 5 Planning.
  impact | int |
  urgency | int |
  assignment_group | ref:sys_user_group |
  assigned_to | ref:sys_user |
  cmdb_ci=Configuration item | ref:cmdb_ci |
  business_service=Service | ref:cmdb_ci_service |
  service_offering | ref:service_offering |
  parent | ref:task |
  opened_at | datetime |
  opened_by | ref:sys_user |
  closed_at | datetime |
  due_date | datetime |
  approval | choice | Rolls up from approver records.
  work_notes | journal | Internal.
  comments=Additional comments | journal | Visible to the requester.
  active | bool | Goes false when the record closes.
  sys_class_name=Task type | string | Which child table the row really belongs to.
`, note: 'All extensions share storage, so a careless business rule on task runs for every kind of work. Put logic on the child table unless you truly mean all tasks.' });

/* ---------- Client and UI ---------- */
area = 'Forms and browser logic';
t('sys_script_client', 'Client Script', { area, ext: 'sys_metadata', what: 'JavaScript that runs in the browser on a form or list.', fields: `
  name | string |
  table | string |
  type | choice | onLoad, onChange, onSubmit, onCellEdit.
  field=Field name | string | For onChange and onCellEdit.
  ui_type | choice | Desktop, Mobile / Service Portal, or All.
  script | script |
  isolate_script | bool | When true, blocks direct DOM and jQuery access.
  applies_extended=Inherited | bool | Also run on child tables.
  global | bool | Off means it only runs on a named view.
  active | bool |
` });
t('sys_ui_policy', 'UI Policy', { area, ext: 'sys_metadata', what: 'A no-code rule that makes fields mandatory, visible or read-only while a condition holds.', fields: `
  table | string |
  conditions | conditions |
  short_description | string |
  reverse_if_false | bool | Undo the actions when the condition stops matching.
  on_load | bool | Also apply when the form opens.
  inherit | bool | Apply to child tables.
  order | int | Lower runs first, so the last one wins a conflict.
  run_scripts | bool | Enables script_true and script_false.
` });
t('sys_ui_policy_action', 'UI Policy Action', { area, ext: 'sys_metadata', what: 'One field changed by a UI policy.', fields: `
  ui_policy | ref:sys_ui_policy |
  field=Field name | string |
  mandatory | choice | True, False, or Leave alone.
  visible | choice |
  disabled=Read only | choice |
` });
t('sys_data_policy2', 'Data Policy', { area, ext: 'sys_metadata', what: 'Like a UI policy, but enforced on the server for every source: forms, imports and APIs.', fields: `
  model_table=Table | string |
  conditions | conditions |
  enforce_ui=Use as UI policy on client | bool |
  apply_import_set | bool |
  apply_soap | bool |
  reverse_if_false | bool |
` });
t('sys_ui_action', 'UI Action', { area, ext: 'sys_metadata', what: 'Buttons, context-menu items and related links. Can run on the client, the server, or both.', fields: `
  name | string |
  table | string |
  action_name | string | Used by gsftSubmit to hand over from client to server.
  condition | string | Server-side expression that decides if it shows.
  client | bool |
  onclick | string | Client function to call.
  script | script |
  form_button | bool |
  list_banner_button | bool |
` });
t('sys_ui_section', 'Form Section', { area, ext: 'sys_metadata', what: 'A section of a form for one table and view. Its rows in sys_ui_element are the fields.', fields: `
  name=Table | string |
  view | ref:sys_ui_view |
  caption | string |
` });
t('sys_ui_view', 'View', { area, ext: 'sys_metadata', what: 'A named layout. The same table can have a Default, Mobile and Self-Service view.', fields: `
  name | string |
  title | string |
` });
t('sys_ui_list', 'List Layout', { area, ext: 'sys_metadata', what: 'Which columns a list shows, per table, view and optionally user.', fields: `
  name=Table | string |
  view | ref:sys_ui_view |
  parent | string | Set for related lists.
  sys_user=User | ref:sys_user | Populated for a personalised list.
` });
t('sys_template', 'Template', { area, what: 'A saved set of field values that can be applied to a new record.', fields: `
  name | string |
  table | string |
  template | string | Encoded field=value pairs.
  user | ref:sys_user |
  global | bool |
` });

/* ---------- Server logic ---------- */
area = 'Server logic';
t('sys_script', 'Business Rule', { area, ext: 'sys_metadata', what: 'Server JavaScript triggered by a database operation on a table.', fields: `
  name | string |
  collection=Table | string |
  when | choice | before, after, async, display.
  order | int | Default 100. Lower runs first.
  action_insert=Insert | bool |
  action_update=Update | bool |
  action_delete=Delete | bool |
  action_query=Query | bool | Runs before a query to restrict rows.
  filter_condition | conditions |
  condition | string | Scripted condition.
  abort_action | bool |
  advanced | bool | Shows the script tab.
  script | script | Wrapped in executeRule(current, previous).
  active | bool |
` });
t('sys_script_include', 'Script Include', { area, ext: 'sys_metadata', what: 'Reusable server code. Loaded only when called.', fields: `
  name | string | Must match the class or function name exactly.
  api_name | string | Scope prefix plus name.
  client_callable=Glide AJAX enabled | bool | Exposes it to the browser. Needs its own access control.
  access=Accessible from | choice | This scope, or all scopes.
  script | script |
  active | bool |
` });
t('sysevent_register', 'Event Registration', { area, ext: 'sys_metadata', what: 'Declares an event name so it can be queued and listened for.', fields: `
  event_name | string | e.g. incident.assigned.
  table | string |
  description | string |
  fired_by | string | A note to the next developer.
  queue | string | Optional dedicated queue.
` });
t('sysevent', 'Event', { area, what: 'The queue itself. gs.eventQueue() writes a row, and notifications and script actions react to it.', fields: `
  name | string |
  state | choice | Ready, Processed, Error.
  instance | document | The record the event is about.
  parm1 | string |
  parm2 | string |
  processed | datetime |
`, note: 'First place to look when a notification did not send: was the event queued, and was it processed?' });
t('sysevent_script_action', 'Script Action', { area, ext: 'sys_metadata', what: 'Server script that runs when an event is processed.', fields: `
  event_name | string |
  script | script | Has event and current.
  order | int |
  active | bool |
` });
t('sysauto_script', 'Scheduled Script Execution', { area, ext: 'sysauto', what: 'A script on a timetable.', fields: `
  name | string |
  run_type=Run | choice | Daily, Weekly, Monthly, Periodically, Once, On Demand.
  run_as | ref:sys_user | Determines access while it runs.
  conditional | bool |
  script | script |
` });
t('sys_trigger', 'Schedule Item', { area, what: 'The scheduler’s working queue. Async business rules, scheduled jobs and flow timers all pass through it.', fields: `
  name | string |
  next_action | datetime |
  state | choice | Ready, Running, Queued, Error.
  trigger_type | choice |
  system_id | string | Node that claimed the job.
` });
t('sys_properties', 'System Property', { area, ext: 'sys_metadata', what: 'Named settings read with gs.getProperty(). Use them instead of hard-coding values.', fields: `
  name | string | e.g. glide.ui.autoclose.time.
  value | string |
  type | choice |
  ignore_cache | bool | Avoids a cache flush when the value changes.
  is_private=Private | bool | Keeps the row out of update sets.
  read_roles | list:sys_user_role |
` });

/* ---------- Automation ---------- */
area = 'Flows and approvals';
t('sys_hub_flow', 'Flow', { area, ext: 'sys_metadata', what: 'A flow or subflow designed in Workflow Studio.', fields: `
  name | string |
  internal_name | string | Used when calling it from script.
  type | choice | Flow or Subflow.
  status | choice | Draft or Published.
  run_as | choice | System user, or the user who triggered it.
  active | bool |
` });
t('sys_hub_action_type_definition', 'Action Type', { area, ext: 'sys_metadata', what: 'A reusable action: inputs, steps (script, REST, lookup…) and outputs.', fields: `
  name | string |
  internal_name | string |
  state | choice |
` });
t('sys_flow_context', 'Flow Context', { area, what: 'One execution of a flow. Open it to see each step, its inputs, outputs and any error.', fields: `
  name | string |
  state | choice | Queued, In Progress, Waiting, Complete, Error, Cancelled.
  source_table | string |
  source_record | document | The record that triggered it.
  run_time | int | Milliseconds.
` });
t('sys_decision', 'Decision Table', { area, ext: 'sys_metadata', what: 'Rows of conditions with an answer each. Use one instead of a stack of nested ifs in a flow or script.' });
t('wf_workflow', 'Workflow (legacy)', { area, ext: 'sys_metadata', what: 'The old graphical workflow engine. Still runs, but build new automation as flows.' });
t('sysapproval_approver', 'Approval', { area, what: 'One person’s decision on one record. Changes, requests and knowledge articles all use it.', fields: `
  sysapproval=Approval for | ref:task |
  document_id=Approving | document | Used when the target is not a task.
  approver | ref:sys_user |
  state | choice | Not Yet Requested, Requested, Approved, Rejected, Cancelled, No Longer Required.
  comments | journal | Required on rejection by default.
  group | ref:sysapproval_group |
` });
t('sysapproval_group', 'Group Approval', { area, ext: 'task', what: 'Tracks an approval asked of a whole group, and how many yeses are needed.', fields: `
  parent=Approval for | ref:task |
  wait_for | choice | Any, everyone, percentage or number.
` });

/* ---------- Data in and out ---------- */
area = 'Imports, APIs and email';
t('sys_data_source', 'Data Source', { area, ext: 'sys_metadata', what: 'Where an import gets its rows: file, JDBC, LDAP, REST or a script.', fields: `
  name | string |
  type | choice | File, JDBC, LDAP, OIDC, Custom (Load by Script), REST (IntegrationHub).
  import_set_table_name | string | Staging table to fill.
  format | choice | CSV, Excel, JSON, XML, Custom.
` });
t('sys_import_set', 'Import Set', { area, what: 'One load. Groups the staged rows and records how it went.', fields: `
  number | string |
  data_source | ref:sys_data_source |
  state | choice | Loading, Loaded, Processed…
  table_name | string |
` });
t('sys_import_set_row', 'Import Set Row', { area, what: 'Parent of every staging table. Rows are transformed from here into real tables.', fields: `
  sys_import_set=Set | ref:sys_import_set |
  sys_import_state=State | choice | Pending, Inserted, Updated, Ignored, Skipped, Error.
  sys_target_sys_id=Target record | document |
  sys_import_state_comment=Comment | string | Why a row failed.
` });
t('sys_transform_map', 'Table Transform Map', { area, ext: 'sys_metadata', what: 'Maps a staging table to a target table.', fields: `
  source_table | string |
  target_table | string |
  run_business_rules | bool | Off is faster but skips auditing, notifications and defaults set by rules.
  enforce_mandatory_fields | choice |
  order | int |
  run_script | bool |
` });
t('sys_transform_entry', 'Field Map', { area, ext: 'sys_metadata', what: 'One source column to one target column.', fields: `
  map | ref:sys_transform_map |
  source_field | string |
  target_field | string |
  coalesce | bool | Match key. A row that matches updates; otherwise it inserts.
  choice_action | choice | What to do with an unknown reference or choice: create, ignore, reject.
  use_source_script | bool |
`, note: 'No coalesce field means every run inserts everything again. This is the usual cause of duplicates.' });
t('sys_rest_message', 'REST Message', { area, ext: 'sys_metadata', what: 'An outbound endpoint definition, called with sn_ws.RESTMessageV2.', fields: `
  name | string |
  rest_endpoint=Endpoint | url |
  authentication_type | choice | No authentication, Basic, OAuth 2.0, mutual auth.
` });
t('sys_ws_definition', 'Scripted REST Service', { area, ext: 'sys_metadata', what: 'An API you publish from the instance.', fields: `
  name | string |
  service_id=API ID | string |
  base_uri=Base API path | string | /api/<namespace>/<id>
  is_versioned | bool |
` });
t('sys_ws_operation', 'Scripted REST Resource', { area, ext: 'sys_metadata', what: 'One method and path inside a scripted REST service.', fields: `
  web_service_definition=API definition | ref:sys_ws_definition |
  http_method | choice | GET, POST, PUT, PATCH, DELETE.
  relative_path | string | May contain {path} parameters.
  requires_authentication | bool |
  requires_acl_authorization | bool |
  operation_script=Script | script | process(request, response)
` });
t('sysevent_email_action', 'Notification', { area, ext: 'sys_metadata', what: 'When to send an email, to whom, and what it says.', fields: `
  name | string |
  collection=Table | string |
  generation_type=Send when | choice | Record inserted or updated, event fired, or triggered.
  event_name | string |
  condition | conditions |
  recipient_users | list:sys_user |
  recipient_groups | list:sys_user_group |
  recipient_fields=Users/groups in fields | string |
  subject | string |
  message_html | html |
` });
t('sys_email', 'Email', { area, what: 'Every message sent or received.', fields: `
  type | choice | send-ready, sent, received, send-failed…
  recipients | string |
  subject | string |
  instance=Target | document |
  notification_type | choice |
  error_string | string |
` });
t('sysevent_in_email_action', 'Inbound Email Action', { area, ext: 'sys_metadata', what: 'What to do with a received email: create, update or ignore.', fields: `
  name | string |
  table=Target table | string |
  type | choice | New, Reply, Forward.
  condition_script=Condition | string |
  script | script | Has email and current.
  order | int |
` });

/* ---------- Delivery ---------- */
area = 'Applications and deployment';
t('sys_scope', 'Application Scope', { area, what: 'The namespace an application lives in, such as global, sn_hamp or x_acme_app.', fields: `
  name | string |
  scope | string | The prefix. At most 18 characters.
  version | string |
` });
t('sys_app', 'Custom Application', { area, ext: 'sys_scope', what: 'An application you are building on this instance.', fields: `
  scope | string |
  version | string |
  js_level=JavaScript mode | choice | ES12, ES5 or compatibility.
  runtime_access_tracking | choice | None, Tracking or Enforcing.
` });
t('sys_scope_privilege', 'Cross-Scope Privilege', { area, what: 'Records an application asking for something in another scope, and whether that is allowed.', fields: `
  source_scope | ref:sys_scope |
  target_scope | ref:sys_scope |
  target_name | string | Table, script include or API.
  operation | choice | Read, Write, Create, Delete, Execute API.
  status | choice | Requested, Allowed, Denied.
` });
t('sys_update_set', 'Local Update Set', { area, what: 'A container for the configuration changes you make while it is current.', fields: `
  name | string |
  state | choice | In progress, Complete, Ignore.
  application | ref:sys_scope | One scope per set.
  parent | ref:sys_update_set | Batches several sets together.
  is_default | bool | Work captured in a default set is not meant to be moved.
` });
t('sys_update_xml', 'Customer Update', { area, what: 'One changed configuration record, stored as XML inside an update set.', fields: `
  update_set | ref:sys_update_set |
  name | string |
  type | string |
  target_name | string |
  action | choice | INSERT_OR_UPDATE or DELETE.
  payload | string |
` });
t('sys_remote_update_set', 'Retrieved Update Set', { area, what: 'An update set pulled from another instance or uploaded as XML, waiting to be previewed and committed.', fields: `
  name | string |
  state | choice | Loaded, Previewed, Committed, Backed out.
  remote_sys_id | string |
  commit_date | datetime |
` });
t('sys_atf_test', 'Automated Test', { area, ext: 'sys_metadata', what: 'An Automated Test Framework test. Its steps are in sys_atf_step.', fields: `
  name | string |
  description | string |
  active | bool |
  parameterized | bool |
` });

/* ---------- History ---------- */
area = 'History and logging';
t('sys_audit', 'Audit', { area, what: 'Field-by-field change history for audited tables.', fields: `
  tablename | string |
  documentkey | string | sys_id of the changed record.
  fieldname | string |
  oldvalue | string |
  newvalue | string |
  user | string |
`, note: 'One of the largest tables in any instance. Never report on it directly or query it without a table and document key.' });
t('sys_journal_field', 'Journal Entry', { area, what: 'The individual work notes and comments. The journal column on the record itself is only a view over these.', fields: `
  name=Table | string |
  element | string | work_notes or comments.
  element_id | string | sys_id of the parent record.
  value | string |
  sys_created_by | string |
` });
t('sys_attachment', 'Attachment', { area, what: 'File metadata. The bytes sit in sys_attachment_doc.', fields: `
  file_name | string |
  table_name | string |
  table_sys_id | string | The record it is attached to.
  content_type | string |
  size_bytes | int |
` });
t('syslog', 'System Log', { area, what: 'Output of gs.info, gs.warn and gs.error, plus platform messages.', fields: `
  level | choice | Information, Warning, Error, Debug.
  message | string |
  source | string |
  sys_created_on=Created | datetime |
` });
t('syslog_transaction', 'Transaction Log', { area, what: 'One row per request to the instance, with timings. Start here for “why was that slow?”.', fields: `
  url | string |
  response_time | int | Milliseconds, end to end.
  sql_time=SQL time | int |
  business_rule_time | int |
  sys_created_by | string |
` });

/* ---------- CMDB and foundation ---------- */
area = 'CMDB and foundation data';
t('cmdb', 'Base Configuration Item', { area, what: 'Root of the CMDB. Physical hosts, services and applications descend from it.', fields: `
  name | string |
  asset | ref:alm_asset | The matching financial record.
  model_id=Model | ref:cmdb_model |
  assigned_to | ref:sys_user |
  company | ref:core_company |
  location | ref:cmn_location |
` });
t('cmdb_ci', 'Configuration Item', { area, ext: 'cmdb', what: 'Anything you manage in order to deliver a service: servers, databases, applications, services.', fields: `
  name | string |
  sys_class_name=Class | string | cmdb_ci_linux_server, cmdb_ci_db_instance…
  operational_status | int | 1 Operational, 2 Non-Operational, 3 Repair in Progress, 6 Retired…
  install_status=Status | int | Legacy status. Prefer the life cycle fields.
  life_cycle_stage | ref:life_cycle_stage |
  life_cycle_stage_status | ref:life_cycle_stage_status |
  support_group | ref:sys_user_group |
  managed_by_group | ref:sys_user_group |
  change_control=Approval group | ref:sys_user_group |
  serial_number | string |
  ip_address=IP address | string |
  discovery_source | choice | Who last reported it.
  first_discovered | datetime |
  last_discovered=Most recent discovery | datetime |
  correlation_id | string |
` });
t('cmdb_ci_computer', 'Computer', { area, ext: 'cmdb_ci_hardware', what: 'Laptops, desktops and the parent class of servers.', fields: `
  os=Operating system | string |
  os_version | string |
  cpu_count | int |
  cpu_core_count | int | Drives per-core licensing in SAM.
  ram=RAM (MB) | int |
  disk_space | decimal |
  virtual=Is virtual | bool |
` });
t('cmdb_ci_hardware', 'Hardware', { area, ext: 'cmdb_ci', what: 'Any physical or virtual device class: computers, network gear, printers.' });
t('cmdb_ci_server', 'Server', { area, ext: 'cmdb_ci_computer', what: 'Servers of any operating system. Specific classes such as Linux Server and Windows Server extend it.', fields: `
  classification | choice | Production, Development, Test…
  used_for | choice |
` });
t('cmdb_ci_win_server', 'Windows Server', { area, ext: 'cmdb_ci_server', what: 'Servers running Windows.' });
t('cmdb_ci_cluster', 'Cluster', { area, ext: 'cmdb_ci', what: 'Servers or hosts working as one. Matters for failover and for Oracle and Microsoft licensing.' });
t('cmdb_ci_esx_server', 'ESX Server', { area, ext: 'cmdb_ci_server', what: 'A VMware host. Per-core licences are often counted on the host, not on the virtual machines it runs.' });
t('cmdb_rel_ci', 'CI Relationship', { area, what: 'A directed link between two CIs. Impact analysis walks these.', fields: `
  parent | ref:cmdb_ci |
  child | ref:cmdb_ci |
  type | ref:cmdb_rel_type | e.g. Runs on::Runs, Depends on::Used by.
` });
t('cmdb_rel_type', 'CI Relationship Type', { area, what: 'The vocabulary for relationships, with a descriptor for each direction.', fields: `
  name | string |
  parent_descriptor | string |
  child_descriptor | string |
` });
t('core_company', 'Company', { area, what: 'Customers, vendors, manufacturers and your own legal entities. One table, distinguished by flags.', fields: `
  name | string |
  vendor | bool |
  manufacturer | bool |
  customer | bool |
  parent | ref:core_company |
  stock_symbol | string |
  canonical=Normalized | bool | Marks a normalized manufacturer or publisher.
` });
t('cmn_location', 'Location', { area, what: 'Sites, buildings, floors and rooms, as a tree.', fields: `
  name | string |
  parent | ref:cmn_location |
  city | string |
  country | string |
  latitude | decimal |
  longitude | decimal |
` });
t('cmn_department', 'Department', { area, what: 'Organisational unit used for reporting, cost allocation and user criteria.', fields: `
  name | string |
  dept_head=Department head | ref:sys_user |
  parent | ref:cmn_department |
  cost_center | ref:cmn_cost_center |
` });
t('cmn_cost_center', 'Cost Center', { area, what: 'Who pays. Referenced by assets, purchase orders and catalog requests.', fields: `
  name | string |
  code | string |
  manager | ref:sys_user |
` });
t('life_cycle_stage', 'Life Cycle Stage', { area, what: 'The shared CSDM vocabulary for where something is in its life: Purchase, Inventory, Deploy, Operational, End of Life…', fields: `
  name | string |
  active | bool |
` });
t('life_cycle_stage_status', 'Life Cycle Stage Status', { area, what: 'The finer status inside a stage, for example Operational / In Use.', fields: `
  name | string |
  life_cycle_stage | ref:life_cycle_stage |
` });
t('life_cycle_mapping', 'Life Cycle Mapping', { area, what: 'Translates legacy status fields on CIs and assets to stage and status, so old and new values stay aligned.' });

module.exports = out;
