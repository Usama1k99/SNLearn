const { t, out } = require('./dsl').collector('sam');

let area = 'Discovery and normalization';
t('cmdb_sam_sw_install', 'Software Installation', { area, roles: 'sam_user', what: 'One piece of software found on one device. Written by Discovery, Agent Client Collector or a Service Graph connector.', fields: `
  display_name | string |
  publisher | string | Raw text from the source.
  version | string | Raw text from the source.
  installed_on | ref:cmdb_ci_computer |
  discovery_model | ref:cmdb_sam_sw_discovery_model |
  install_date | datetime |
  install_location | string |
  uninstall_string | string | Used when reclaiming the software.
  instance_key | string | Tells apart two installs of the same product on one device.
  last_scanned | datetime |
  last_used | datetime |
  active_install | bool |
  unlicensed_install | bool | Set by reconciliation.
  inferred_suite | ref:cmdb_software_product_model | Set when this is part of a bundle.
  ~Edition override | string | Fill in when discovery cannot see the edition.
  ~Omit from suites | bool | Stops it counting towards a suite.
`, note: 'This table does not extend cmdb_ci. An install is not a configuration item; it is a finding about one.' });
t('cmdb_sam_sw_discovery_model', 'Software Discovery Model', { area, what: 'One row per distinct publisher, product and version found. Thousands of installs share a model, so normalization happens once.', fields: `
  display_name | string |
  normalization_status | choice | Normalized, Partially Normalized, Publisher Normalized, Match Not Found, Manually Normalized, New.
  discovered_publisher | string |
  discovered_product | string |
  discovered_version | string |
  norm_publisher=Publisher | ref:core_company | Normalized.
  norm_product=Product | ref:samp_sw_product | Normalized.
  norm_version=Version | string | Normalized.
  norm_edition=Edition | string | Normalized.
  full_version | string |
  norm_platform=Platform | choice | Windows, macOS, UNIX.
  norm_language=Language | choice |
  product_type | choice | Licensable, Not Licensable, Child, Driver, Patch, Unknown.
  software_model | ref:cmdb_software_product_model | For reporting.
`, note: 'Only Licensable products are reconciled. If a product is missing from your results, check product_type first.' });
t('samp_sw_product', 'Software Product', { area, what: 'The content library’s catalogue of publishers and products.', fields: `
  ~Product name | string |
  ~Publisher | string |
` });
t('samp_custom_sw_product', 'Custom Software Product', { area, what: 'Products you define because the library does not have them, such as in-house applications.' });
t('samp_pattern_normalization_rule', 'Pattern Normalization Rule', { area, what: 'Your own matching rules for discovered names the library misses. They run before the library’s.' });
t('samp_sw_usage', 'Software Usage', { area, what: 'How often software is used on a device, by month. Feeds reclamation.', fields: `
  ~Discovery model | ref:cmdb_sam_sw_discovery_model |
  ~Installed on | ref:cmdb_ci_computer |
  ~User | ref:sys_user |
  ~Last used | datetime |
  ~Total usage time | duration |
` });
t('cmdb_ci_spkg', 'Software Package', { area, ext: 'cmdb_ci', what: 'The older way of recording software. With SAM active, cmdb_sam_sw_install is used instead.' });

area = 'Models and content';
t('cmdb_software_product_model', 'Software Model', { area, ext: 'cmdb_model', roles: 'model_manager', what: 'The point where what you run meets what you own. Discovery models map to it, and entitlements are bought against it.', fields: `
  display_name | string |
  manufacturer=Publisher | ref:core_company |
  product | ref:samp_sw_product |
  version_operator=Version condition | choice | is, starts with, is anything.
  version | string |
  edition_operator=Edition condition | choice |
  edition | string |
  platform | choice |
  language | choice |
  discovery_map | ref:samp_sw_entitlement_definition |
  product_type | choice |
  ~License under management | bool | Clear it and the model is left out of reconciliation.
  ~Restricted software | bool | Software people should not have.
  next_version | ref:cmdb_software_product_model | Used for downgrade and upgrade rights.
  owner | ref:sys_user |
  ~Database option | string | Oracle options and packs need their own model.
`, note: 'Matching is by condition, not by hand. A model with version “is anything” will absorb installs of every version, including ones you did not buy.' });
t('samp_sw_downgrade_model', 'Downgrade Rights', { area, what: 'Older versions that a software model’s licence also covers.' });
t('samp_dmap_downgrade_model', 'Discovery Map Downgrade Rights', { area, what: 'The same list as it arrives from the content library, before it is applied to your models.' });
t('samp_sw_entitlement_definition', 'Discovery Map', { area, what: 'Known as a DMAP. Content-library definitions, matched by publisher part number, that tell a software model which discovery models it covers and which metric applies.', fields: `
  ~Publisher part number | string |
  ~Publisher | ref:core_company |
  ~Product | ref:samp_sw_product |
  ~License metric | ref:samp_license_metric |
` });
t('sam_sw_product_lifecycle', 'Software Product Lifecycle', { area, what: 'Dates and risk for each phase of a product version.', fields: `
  publisher | ref:core_company |
  product | ref:samp_sw_product |
  version | string |
  edition | string |
  full_version | string |
  ~Lifecycle phase | choice | Pre Release, General Availability, End of Support, End of Extended Support, End of Life…
  ~Lifecycle type | choice | Publisher or Internal.
  ~Phase start date | date |
  risk | choice |
  source | choice | ServiceNow content, or Internal if you typed it.
  active | bool |
` });
t('sam_sw_product_lifecycle_report', 'Software Lifecycle Report', { area, what: 'Life cycle phases joined to your own installs, for reporting.' });
t('cmdb_software_component_model', 'Software Component Model', { area, what: 'Component records for software models.' });
t('cmdb_m2m_suite_model', 'Suite Component', { area, what: 'Which products make up a suite, and how many must be present before the suite is inferred.', fields: `
  suite_parent | ref:cmdb_software_product_model |
  suite_child | ref:cmdb_software_product_model |
  mandatory | choice | Optional, Always Mandatory, Mandatory Group.
` });
t('cmdb_m2m_downgrade_model', 'Software Upgrade and Downgrade', { area, what: 'Which older or newer versions a licence may be used for.' });
t('cmdb_application_product_model', 'Application Model', { area, ext: 'cmdb_model', what: 'A model for applications as products, used outside licensing too.' });
t('samp_license_metric', 'License Metric', { area, what: 'How a licence is counted: per user, per device, per core, PVU…' });
t('samp_sw_resource_value', 'Resource Value', { area, what: 'Units consumed of something that is not in the CMDB, for custom licence metrics.', fields: `
  ~Units consumed | decimal |
` });
t('samp_oracle_option_set', 'Licensable Oracle Options', { area, what: 'Oracle Database options and management packs that need their own licence.' });
t('samp_sw_eol_request', 'Software EOL Request', { area, what: 'A request to plan the removal or upgrade of software reaching end of life.' });

area = 'Entitlements and allocations';
t('alm_license', 'Software Entitlement', { area, ext: 'alm_asset', roles: 'sam_user, asset', what: 'What you bought: a number of rights to a software model under a metric.', fields: `
  software_model | ref:cmdb_software_product_model |
  ~Publisher part number | ref:samp_sw_entitlement_definition | Fills in model, metric and licence type.
  ~Agreement type | choice | Generates downgrade rights where the agreement allows them.
  ~License type | choice | Perpetual, Subscription, Upgrade…
  metric_group | choice | A family of metrics, usually one per publisher.
  license_metric | ref:samp_license_metric |
  ~Purchased rights | int |
  rights=Active rights | int | What counts today.
  allocations_available | int |
  ~Unlimited license | bool |
  ~Rights per license pack | int | For Microsoft per-core packs.
  ~Number of packs | int |
  start_date | date |
  end_date | date |
  ~Active maintenance | bool |
  cost=Unit cost | currency |
  purchase_date | date |
  po_number=PO number | string |
  invoice_number | string |
  vendor | ref:core_company |
` });
t('alm_entitlement', 'License Entitlement', { area, what: 'Parent table of user and device allocations. Stops you allocating more rights than exist.' });
t('alm_entitlement_user', 'User Allocation', { area, ext: 'alm_entitlement', what: 'Rights set aside for a named person.', fields: `
  licensed_by=Software entitlement | ref:alm_license |
  assigned_to | ref:sys_user |
  quantity | int |
  license_key | string |
  ~Group | ref:sys_user_group | Set when it came from a group allocation.
` });
t('alm_entitlement_asset', 'Device Allocation', { area, ext: 'alm_entitlement', what: 'Rights set aside for a device.', fields: `
  licensed_by=Software entitlement | ref:alm_license |
  allocated_to | ref:cmdb_ci_computer |
  quantity | int |
  license_key | string |
` });
t('alm_entitlement_group', 'Group Allocation', { area, what: 'Allocates rights to everybody in a user group and keeps up with membership.', fields: `
  ~Assignment group | ref:sys_user_group |
  ~Status | choice | New, then processed by a job.
  ~Allocated quantity | int |
  ~License metric | ref:samp_license_metric | User-based metrics only.
` });
t('samp_sw_client_access', 'Client Access', { area, what: 'Which users or devices reach a server product. Needed for user and device CALs, Citrix and SAP engines.', fields: `
  ~Name | string |
  ~Type | choice | User CAL or Device CAL.
  ~Count | int |
  ~Software model | ref:cmdb_software_product_model |
` });

area = 'Reconciliation';
t('samp_reconciliation_result', 'Reconciliation Result', { area, what: 'One run: when, for which publishers, grouped by what, and whether it finished.', fields: `
  number | string |
  ~Last reconciled | datetime |
  ~Ran for | choice | All publishers, or specific ones.
  ~Group | choice | None, Country, Department, Company, Region, Cost Center.
  ~Subgroup | choice |
  ~Status | choice | Completed, In Progress, Failed.
  ~Progress | int |
` });
t('samp_product_result', 'Product Result', { area, what: 'Compliance for one product across all its models. This is the number on the publisher card.', fields: `
  number | string |
  publisher | ref:core_company |
  product | ref:samp_sw_product |
  reconciliation_result | ref:samp_reconciliation_result |
  ~Latest | bool | Filter on this, or you will count history.
  ~Status | choice | Compliant, Not Compliant.
  true_up_cost | currency | Cheapest way back to compliance.
  over_licensed_amount | currency | Money tied up in unused rights.
  potential_savings | currency | From removal candidates.
  licensed_installs | int |
  unlicensed_installs | int |
`, note: 'A licensable product gets a result even if you have never created a software model for it. That is how unlicensed products surface.' });
t('samp_software_model_result', 'Software Model Result', { area, what: 'The same, for one software model.', fields: `
  software_model | ref:cmdb_software_product_model |
  product_result | ref:samp_product_result |
  ~Status | choice |
  ~Unlicensed installs | int |
  true_up_cost | currency |
  over_licensed_amount | currency |
  potential_savings | currency |
` });
t('samp_license_metric_result', 'License Metric Result', { area, what: 'The arithmetic: owned, used, allocated and available for one metric.', fields: `
  license_metric | ref:samp_license_metric |
  software_model_result | ref:samp_software_model_result |
  rights_owned | int |
  rights_used | int | Allocated and installed, plus not allocated but installed.
  ~Rights available | int |
  ~Over-licensed amount | currency |
  ~Allocated in use | int |
  ~Not allocated in use | int | Above zero creates “create allocations” and “remove unallocated installs” options.
  ~Allocated not in use | int | Above zero creates a “remove allocations” option.
  ~Not allocated | int |
  ~Allocations needed | int | Named-user and named-device metrics only.
` });
t('samp_remediation_option', 'Remediation Option', { area, what: 'A suggested way to fix a compliance gap or stop wasting rights, with its cost or saving.', fields: `
  ~Type | choice | Purchase rights, create allocations, remove allocations, remove unallocated installs, remove unlicensed installs.
  ~Software model result | ref:samp_software_model_result |
  ~Assigned to | ref:sys_user |
  ~State | choice |
` });

t('samp_license_position_report', 'License Position Report', { area, what: 'An effective licence position laid out for a publisher or auditor.' });

area = 'Reclamation';
t('samp_sw_reclamation_rule', 'Reclamation Rule', { area, roles: 'sam_admin', what: 'When software counts as unused, and what happens then.', fields: `
  software_model | ref:cmdb_software_product_model |
  last_activity_threshold | int | Days without use.
  ~Total usage threshold | duration |
  ~Justification | choice |
  ~Notify user | bool |
  ~Approval required | bool |
  active | bool |
` });
t('samp_sw_reclamation_candidate', 'Removal Candidate', { area, what: 'One install or subscription proposed for removal, tracked until it is gone.', fields: `
  number | string |
  ~Justification | choice | Low Usage, Unallocated, Unlicensed, Restricted Software.
  state | choice | Attention Required, Ready, Awaiting User, Awaiting Approval, Awaiting Revocation, Closed Complete, Closed Skipped.
  product | ref:samp_sw_product |
  publisher | ref:core_company |
  potential_savings | currency |
  user | ref:sys_user |
  ~Reclamation rule | ref:samp_sw_reclamation_rule |
` });

area = 'SaaS and SSO';
t('samp_sw_subscription', 'Software Subscription', { area, roles: 'sam_integrator', what: 'One person’s seat in one SaaS product, pulled from the vendor.', fields: `
  display_name | string |
  user | ref:sys_user |
  user_principal_name | string | How the seat is matched to a person.
  software_model | ref:cmdb_software_product_model | Created automatically.
  last_activity | date |
  ~Inactive days | int |
  subscription_identifier | string | The vendor’s SKU.
  ~Subscription profile | ref:samp_sw_subscription_profile |
` });
t('samp_sw_subscription_profile', 'Integration Profile', { area, what: 'The connection to one SaaS tenant: vendor, credentials, and which jobs run.' });
t('samp_sw_subscription_product_definition', 'Subscription Product Definition', { area, what: 'Maps vendor SKUs to software models so models can be created for you.' });
t('samp_sw_custom_subscription_product_definition', 'Custom Subscription Product Definition', { area, what: 'The same, for products you add.' });
t('samp_sw_subscription_integration', 'Subscription Integration', { area, what: 'Supported SaaS and SSO vendors.' });
t('samp_sw_product_profile_type', 'Product Profile Type', { area, what: 'Maps integration types to products.' });
t('samp_sw_unrecognized_subscription_identifier', 'Unrecognized Subscription Identifier', { area, what: 'SKUs with no matching software model. Seats behind these are invisible to compliance, so work this list down.' });
t('samp_subscription_usage_summary', 'Subscription Usage Summary', { area, what: 'Rights owned, assigned, stale and available per product.' });
t('sam_saas_consumption_summary', 'Subscription Consumption Summary', { area, what: 'Usage for consumption-priced services, with contract dates.' });
t('samp_sso_integration_profile', 'SSO Integration Profile', { area, what: 'The connection to an identity provider such as Okta or Entra ID.' });
t('samp_sso_application', 'SSO Application', { area, what: 'Applications found through the identity provider. A quick way to find SaaS nobody told you about.' });
t('samp_sso_application_role', 'SSO Application Role', { area, what: 'Users and groups with access to each application.' });
t('samp_sso_subscription', 'SSO Subscription', { area, what: 'Seats inferred from single sign-on.' });
t('m2m_sso_user_application', 'SSO Application User', { area, what: 'Links directory users to applications.' });
t('m2m_sso_group_application', 'SSO Application Group', { area, what: 'Links directory groups to applications.' });
t('sam_saas_script_route', 'SAM Subscription Script Route', { area, what: 'Which script includes implement an integration type.' });

area = 'Spend detection';
t('sam_spend_transaction', 'Software Spend Transaction', { area, roles: 'sam_spend_import', what: 'A line from finance, normalized to a publisher and product.' });
t('sam_spend_transaction_import', 'Spend Transaction Import', { area, what: 'Summary of each import: rows in, rows failed.' });
t('imp_sam_spend_transaction', 'Spend Transaction Staging', { area, what: 'Staging table for spend files.' });
t('sam_sw_overlap_configuration', 'Overlapping Software Configuration', { area, what: 'Which product categories to check for overlap.' });
t('sam_sw_overlap_summary', 'Overlapping Software Summary', { area, what: 'Products that do the same job, side by side with cost.' });

area = 'SAP publisher pack';
t('samp_sap_connection', 'SAP Connection', { area, what: 'Connection to an SAP system.' });
t('samp_sap_client', 'SAP Client', { area, what: 'An SAP client reached through a remote function call.' });
t('samp_sap_system_user', 'SAP System User', { area, what: 'Users found in SAP, with licence type and named user type.' });
t('samp_named_user_type', 'Named User Type', { area, what: 'Normalized SAP user types with their price and rank.' });
t('samp_sap_role', 'SAP Role', { area, what: 'Roles pulled from SAP.' });
t('samp_sap_user_has_role', 'SAP User Role', { area, what: 'Which roles each SAP user holds.' });
t('samp_sap_user_activity', 'SAP User Activity', { area, what: 'How much each user does in SAP. Used to suggest a cheaper user type.' });
t('samp_sap_license_metric', 'SAP License Metric', { area, what: 'Engine metrics from the content service.' });
t('samp_sap_license_metric_measurement', 'SAP License Metric Measurement', { area, what: 'Monthly engine measurements.' });
t('samp_sap_digital_access', 'SAP Digital Access', { area, what: 'Document counts for indirect access licensing.' });

module.exports = out;
