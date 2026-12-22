const { t, out } = require('./dsl').collector('ham');

let area = 'Assets';
t('alm_asset', 'Asset', { area, roles: 'asset', what: 'Anything you own or pay for, seen as a financial record. Hardware, software entitlements and consumables all extend it.', fields: `
  display_name | string | Asset tag plus model.
  asset_tag | string |
  serial_number | string |
  model_category | ref:cmdb_model_category | Decides whether a CI is created too.
  model | ref:cmdb_model |
  ci=Configuration item | ref:cmdb_ci | The matching operational record.
  quantity | int | More than 1 means the asset is tracked as a group.
  install_status=State | int | 1 In use, 2 On order, 3 In maintenance, 6 In stock, 7 Retired, 8 Missing, 9 In transit, 10 Consumed.
  substatus=Substate | choice | Depends on state: available, reserved, defective, pending_disposal, disposed…
  life_cycle_stage | ref:life_cycle_stage |
  life_cycle_stage_status | ref:life_cycle_stage_status |
  assigned_to | ref:sys_user |
  managed_by | ref:sys_user |
  owned_by | ref:sys_user | Financial owner. Often not the person using it.
  location | ref:cmn_location |
  stockroom | ref:alm_stockroom |
  department | ref:cmn_department |
  company | ref:core_company |
  cost_center | ref:cmn_cost_center |
  parent | ref:alm_asset | A monitor can sit under a workstation.
  asset_function | choice | Primary, Secondary, Shared, Loaner, Asset bundle.
  vendor | ref:core_company |
  cost | currency |
  acquisition_method | choice | Purchase, Lease, Rental, Bring Your Own Asset, Loan.
  expenditure_type | choice | Capex or Opex.
  invoice_number | string |
  gl_account=GL account | string |
  request_line | ref:sc_req_item |
  purchase_line | ref:proc_po_item |
  purchase_date=Purchased | date |
  install_date=Installed | datetime |
  assigned | datetime |
  warranty_expiration | date |
  support_group | ref:sys_user_group |
  depreciation | ref:cmdb_depreciation |
  depreciation_date=Depreciation effective date | datetime |
  salvage_value | currency |
  residual | currency |
  residual_date | date |
  disposal_reason | choice |
  beneficiary | ref:core_company |
  resale_price | currency |
  retirement_date=Scheduled retirement | date |
  retired=Retired date | date |
  comments | string |
`, note: 'Set state and substate together. Substate choices depend on state, and many HAM flows look for the pair, not just one of them.' });
t('alm_hardware', 'Hardware', { area, ext: 'alm_asset', what: 'A physical device. Adds refresh, reservation and disposal details to the base asset.', fields: `
  eligible_for_refresh | bool | Set when the model’s useful life or warranty is up.
  reserved_for | ref:sys_user |
  ~Disposal order number | ref:sn_hamp_hardware_disposal | Added by HAM Pro.
  ~Disposal vendor | ref:core_company | Added by HAM Pro.
  ~Vendor disposal order ID | string | Added by HAM Pro.
  ~Disposal date | date | Added by HAM Pro.
  ~Asset TCO | currency | Purchase plus running costs from expense lines.
` });
t('alm_consumable', 'Consumable', { area, ext: 'alm_asset', what: 'Things tracked by quantity instead of serial number: cables, mice, toner. Matching rows are merged unless they are in transit.', fields: `
  quantity | int |
  model | ref:cmdb_consumable_product_model |
  stockroom | ref:alm_stockroom |
` });
t('alm_bundle', 'Bundle', { area, ext: 'alm_asset', what: 'A parent asset for things bought and handed out together, like a laptop, dock and headset.' });
t('alm_fixed_assets', 'Fixed Asset', { area, what: 'A finance-side container that groups several assets under one capitalised item.' });
t('m2m_fixed_asset_to_asset', 'Fixed Asset to Asset', { area, what: 'Which assets belong to which fixed asset.' });
t('rfid_asset', 'RFID Asset', { area, what: 'RFID tag details for an asset, used by bulk scanning.' });
t('fm_expense_line', 'Expense Line', { area, what: 'One cost against an asset, CI, contract or task. Total cost of ownership is the sum of these.', fields: `
  number | string |
  asset | ref:alm_asset |
  ci | ref:cmdb_ci |
  contract | ref:ast_contract |
  amount | currency |
  date | date |
  state | choice | pending or processed.
  type | choice | One-time or run-rate.
` });

area = 'Models';
t('cmdb_model', 'Product Model', { area, what: 'A make and model, independent of any particular unit. Parent of hardware, software, consumable and contract models.', fields: `
  display_name | string | Manufacturer, name and version.
  name | string |
  manufacturer | ref:core_company |
  model_number | string |
  short_description | string |
  cmdb_model_category=Model categories | list:cmdb_model_category |
  asset_tracking_strategy | choice | Leave to category, create consumable asset, or do not create assets.
  status | choice | In Production, Retired, Sold.
  cost | currency |
  salvage_value | currency |
  depreciation | ref:cmdb_depreciation |
  product_catalog_item=Catalog item | ref:pc_product_cat_item |
  certified | bool |
` });
t('cmdb_hardware_product_model', 'Hardware Model', { area, ext: 'cmdb_model', what: 'Technical detail for a hardware model, plus its normalized match and life cycle dates in HAM Pro.', fields: `
  ~Normalization status | choice | Normalized, Partially Normalized, Manufacturer Normalized, Match Not Found, Manually Normalized, New.
  ~Normalized product | ref:sn_hamp_hw_product |
  ~Normalized model | ref:sn_hamp_hw_product_model |
  ~Useful life (months) | int |
  power_consumption | int | Watts.
  heat_generation | int | BTU per hour.
  rack_units | int |
  end_of_life | date |
` });
t('cmdb_consumable_product_model', 'Consumable Model', { area, ext: 'cmdb_model', what: 'A model tracked by quantity.' });
t('cmdb_model_category', 'Model Category', { area, what: 'The bridge between asset and CI. It names the class to create on each side.', fields: `
  name | string | Computer, Server, Consumable…
  asset_class | string | e.g. alm_hardware. Empty means no asset.
  cmdb_ci_class=CI class | string | e.g. cmdb_ci_computer. Empty means no CI.
  allow_pre_allocated | bool | Allows pre-allocated assets for goods you know are coming.
  allow_in_bundle | bool |
  allow_as_master | bool | Can be the main item in a bundle.
  enforce_verification=Enforce CI verification | bool | Stops new CIs from becoming assets until somebody has reviewed them.
`, note: 'Choose the classes before you create any assets. The platform makes them read-only once assets or CIs exist for the category.' });
t('cmdb_depreciation', 'Depreciation', { area, what: 'A depreciation schedule: straight line or declining balance.', fields: `
  name | string |
  depreciation_method | choice | Straight Line, Declining Balance.
  depreciation_time | duration |
` });
t('cmdb_m2m_model_component', 'Model Component', { area, what: 'Models that make up a bundle model.' });
t('cmdb_m2m_model_compatibility', 'Model Compatibility', { area, what: 'Which models work together, such as docks and laptops.' });
t('pc_product_cat_item', 'Product Catalog Item', { area, ext: 'sc_cat_item', what: 'A catalog item published from a model.' });
t('pc_hardware_cat_item', 'Hardware Catalog', { area, ext: 'pc_product_cat_item', what: 'Hardware models published for ordering.' });
t('pc_vendor_cat_item', 'Vendor Catalog Item', { area, what: 'A vendor’s price and part number for a model.' });

area = 'Hardware normalization';
t('sn_hamp_hw_manufacturer', 'Hardware Manufacturer', { area, what: 'Normalized manufacturers from the content library.' });
t('sn_hamp_hw_product', 'Hardware Product', { area, what: 'Normalized product names and the device type of each.' });
t('sn_hamp_hw_product_model', 'Hardware Model Library', { area, what: 'The library of known models, filled by the HAM Content Service. Read-only to you.' });
t('sn_hamp_hw_device_type', 'Device Type', { area, what: 'Normalized device types such as Laptop or Switch. Do not edit these.' });
t('sn_hamp_hw_normalization_map', 'Hardware Normalization Map', { area, what: 'Rules that match raw manufacturer and model text to the library.' });
t('sn_hamp_lifecycle_definition', 'Hardware Lifecycle Definition', { area, what: 'Life cycle phases and dates for a model: general availability, end of sale, end of support, end of life.' });
t('cmdb_hardware_model_lifecycle', 'Hardware Model Lifecycle', { area, what: 'One phase of a hardware model’s life with its dates, loaded from the content library.', fields: `
  ~Hardware model | ref:cmdb_hardware_product_model |
  ~Lifecycle phase | choice | General availability, end of sale, end of support and so on.
  ~Phase start date | date |
  current_lifecycle_phase | bool | True for the phase the model is in today. Updated by HAM - Daily Job.
  ~Lifecycle code | string | Filled in when the date is approximate or missing.
` });
t('cmdb_consumable_model_lifecycle', 'Consumable Model Lifecycle', { area, what: 'The same for consumable models.' });
t('sn_hamp_custom_hw_manufacturer', 'Custom Hardware Manufacturer', { area, what: 'Manufacturers you add because the library does not know them.' });
t('sn_hamp_custom_hw_product', 'Custom Hardware Product', { area, what: 'Products you add yourself.' });
t('sn_hamp_custom_hw_prod_model', 'Custom Hardware Model Library', { area, what: 'Models you add yourself.' });
t('sn_hamp_custom_hw_device_type', 'Custom Device Type', { area, what: 'Device types you add yourself.' });
t('sn_hamp_model_ctg_norm_summary', 'Model Category Normalization Summary', { area, what: 'Normalization rate per model category, shown on the dashboard.' });
t('sn_hamp_content_audit', 'HAM Content Audit', { area, what: 'What changed when a content update was applied.' });

t('alm_asset_ci_state_mapping', 'Asset-CI State Mapping', { area: 'Assets', what: 'Which asset state goes with which CI install status, so that changing one changes the other.' });
t('alm_hardware_state_mapping', 'Asset-CI Hardware Status Mapping', { area: 'Assets', what: 'The same for the older Hardware status field on hardware CIs.' });

area = 'Stockrooms and logistics';
t('alm_stockroom', 'Stockroom', { area, roles: 'inventory_user, inventory_admin', what: 'Any place assets wait: a warehouse, a cupboard, a van.', fields: `
  name | string |
  type | ref:alm_stockroom_type |
  location | ref:cmn_location |
  manager | ref:sys_user |
  assignment_group | ref:sys_user_group |
  external | bool | Held by a supplier or partner.
` });
t('alm_stockroom_type', 'Stockroom Type', { area, what: 'Warehouse, Field Agent, Disposal and so on.' });
t('alm_user_stockroom', 'Default Stockroom', { area, what: 'The stockroom each person uses by default.' });
t('alm_m2m_stockroom_model', 'Stockroom Model', { area, what: 'Every model a stockroom has ever held. Filled automatically.' });
t('alm_stock_rule', 'Stock Rule', { area, what: 'Keeps a model above a minimum quantity in a stockroom.', fields: `
  stockroom=Applies to | ref:alm_stockroom |
  model | ref:cmdb_model |
  restocking_option | choice | Stockroom or Vendor.
  parent_stockroom | ref:alm_stockroom | Where stock comes from when restocking by transfer.
  threshold | int |
  order_size | int |
  max_level | int |
  active | bool |
` });
t('alm_transfer_order', 'Transfer Order', { area, what: 'A move between two stockrooms.', fields: `
  number | string |
  from_stockroom | ref:alm_stockroom |
  to_stockroom | ref:alm_stockroom |
  stage | choice | draft, requested, shipment_preparation, in_transit, received, delivered, cancelled.
  delivery_by_date | datetime |
  assigned_to | ref:sys_user |
` });
t('alm_transfer_order_line', 'Transfer Order Line', { area, what: 'One model or asset on a transfer order. Add lines while the order is still a draft.', fields: `
  transfer_order | ref:alm_transfer_order |
  model | ref:cmdb_model |
  asset | ref:alm_asset | Must be in stock and available, or pending disposal.
  request_line | ref:sc_req_item |
  quantity_requested | int |
  quantity_received | int |
  quantity_remaining | int |
  quantity_returned | int |
  stage | choice |
` });
t('alm_transfer_order_line_task', 'Transfer Order Line Task', { area, ext: 'task', what: 'The task for one stage of a transfer order line. Closing it moves the line on.' });

area = 'Procurement and contracts';
t('proc_po', 'Purchase Order', { area, roles: 'procurement_user, procurement_admin', what: 'An order sent to a vendor.', fields: `
  number | string |
  vendor | ref:core_company |
  status | choice | requested, ordered, received, canceled.
  ship_to | ref:alm_stockroom |
  bill_to_address | string |
  po_date | datetime |
  due_by | datetime |
  expected_delivery | datetime |
  contract | ref:ast_contract |
  total_cost | currency |
  requested_by | ref:sys_user |
` });
t('proc_po_item', 'Purchase Order Line Item', { area, what: 'One product on a purchase order.', fields: `
  purchase_order | ref:proc_po |
  model | ref:cmdb_model |
  part_number | string |
  ordered_quantity | int |
  received_quantity | int |
  remaining_quantity | int |
  list_price | currency |
  cost=Unit cost | currency |
  request_line | ref:sc_req_item |
  status | choice |
` });
t('proc_rec_slip', 'Receiving Slip', { area, what: 'One delivery arriving. A purchase order may take several.', fields: `
  number | string |
  purchase_order | ref:proc_po |
  stockroom | ref:alm_stockroom |
  received | datetime |
  received_by | ref:sys_user |
` });
t('proc_rec_slip_item', 'Receiving Slip Line', { area, what: 'What arrived against one order line. Saving it is what creates the assets.', fields: `
  receiving_slip | ref:proc_rec_slip |
  purchase_line | ref:proc_po_item |
  quantity | int |
  received | datetime |
` });
t('ast_contract', 'Contract', { area, roles: 'contract_manager', what: 'Leases, warranties, maintenance and software agreements.', fields: `
  number | string |
  short_description | string |
  vendor_contract=Contract number | string |
  vendor | ref:core_company |
  contract_model | ref:cmdb_contract_product_model |
  state | choice | draft, active, expired, cancelled.
  substate | choice |
  starts | date |
  ends | date |
  payment_amount | currency |
  total_cost | currency |
  renewable | bool |
  renewal_date | date |
` });
t('cmdb_contract_product_model', 'Contract Model', { area, ext: 'cmdb_model', what: 'A kind of contract.' });
t('clm_m2m_contract_asset', 'Asset Covered', { area, what: 'Which assets a contract covers.', fields: `
  contract | ref:ast_contract |
  asset | ref:alm_asset |
  added | date |
  removed | date |
` });
t('clm_m2m_contract_user', 'User Covered', { area, what: 'Which people a contract covers.' });
t('clm_contract_history', 'Contract History', { area, what: 'A copy of the contract each time its dates or terms change.' });
t('clm_terms_and_conditions', 'Terms and Conditions', { area, what: 'Reusable clauses.' });
t('sn_contract_renewal_request', 'Contract Renewal Request', { area, what: 'A renewal being worked through the renewal workflow.' });
t('sn_contract_renewal_request_line', 'Contract Renewal Request Line', { area, what: 'One contract on a renewal request.' });
t('sn_contract_renewal_task', 'Contract Renewal Task', { area, what: 'Tasks raised by the renewal workflow.' });

area = 'Loaners, repair and audits';
t('sn_hamp_loaner_asset_order', 'Loaner Asset Order', { area, what: 'A booking for a loaner: who, which model, from when, until when.', fields: `
  ~Requested for | ref:sys_user |
  ~Model | ref:cmdb_model |
  ~Start date | date |
  ~End date | date |
  ~Stage | choice |
` });
t('sn_hamp_loaner_asset_task', 'Loaner Asset Task', { area, ext: 'task', what: 'Prepare, deploy and reclaim tasks for a loaner order.' });
t('sn_hamp_rma_request', 'RMA Request', { area, what: 'A return to the manufacturer or repair partner.' });
t('sn_hamp_rma_request_line', 'RMA Request Line', { area, what: 'One asset on an RMA, with its outcome: repaired, replaced or credited.', fields: `
  ~Asset | ref:alm_hardware |
  ~Action | choice | On-site or Off-site. Chosen in the assessment task.
  ~Vendor RMA number | string |
  ~Outcome | choice |
` });
t('sn_hamp_asset_rma_task', 'Asset RMA Task', { area, ext: 'task', what: 'Ship, track and receive tasks for an RMA.' });
t('sn_itam_common_asset_audit', 'Asset Audit', { area, what: 'A physical count of a stockroom or location. Used once audit enhancements are switched on; before that, audits are kept in sn_hamp_asset_audit.' });
t('sn_hamp_asset_audit', 'Asset Audit (earlier)', { area, what: 'Where audits were stored before the enhancements. Existing records stay here for reference.' });
t('sn_hamp_m2m_audit_asset', 'Audit to Scanned Asset', { area, what: 'Each asset scanned in an audit and what the scan showed.' });

area = 'Refresh, reclamation and disposal';
t('sn_hamp_hw_refresh_line', 'Hardware Asset Refresh Line', { area, what: 'One asset being replaced, tied to its requested item, replacement model and replacement asset.', fields: `
  ~Asset | ref:alm_hardware | The device being replaced.
  ~Stage | choice |
  ~Requested item | ref:sc_req_item |
  ~Replacement model | ref:cmdb_hardware_product_model |
  ~Replacement asset | ref:alm_hardware |
` });
t('sn_hamp_hw_refresh_line_task', 'Refresh Line Task', { area, ext: 'task', what: 'Tasks for one refresh line: source, prepare, deploy, reclaim.' });
t('sn_hamp_ztr_request', 'Zero Touch Refresh Request', { area, what: 'A refresh campaign that runs with little manual handling.' });
t('sn_hamp_ztr_refresh_model', 'Zero Touch Refresh Model', { area, what: 'Models being refreshed in a campaign.' });
t('sn_hamp_m2m_ztr_replacement_model', 'Replacement Model', { area, what: 'What each refreshed model may be replaced with.' });
t('sn_hamp_ztr_task', 'Zero Touch Refresh Task', { area, ext: 'task', what: 'Tasks for a zero touch refresh.' });
t('sn_hamp_asset_reclaim_line', 'Hardware Asset Reclamation Line', { area, what: 'One asset to be collected, for example from someone leaving.' });
t('sn_hamp_asset_reclaim_task', 'Hardware Asset Reclamation Task', { area, ext: 'task', what: 'Tasks for collecting one asset.' });
t('sn_hamp_hardware_disposal', 'Hardware Disposal Order', { area, what: 'A batch of assets leaving for good.', fields: `
  number | string |
  ~Stage | choice | Draft, Scheduling, Transit, Confirmation, Documentation, Completed, Cancelled.
  ~Disposal vendor | ref:core_company |
  ~Stockroom | ref:alm_stockroom |
  ~Scheduled pickup | datetime |
  ~Vendor disposal order ID | string |
  ~Assets | int | Counted from the planned assets list.
`, note: 'An order can be cancelled only up to the Transit stage.' });
t('sn_hamp_hw_asset_disposal_task', 'Hardware Disposal Task', { area, ext: 'task', what: 'One step of a disposal order. Closing it creates the next.' });
t('sn_hamp_m2m_hw_asset_disposal', 'Planned Asset', { area, what: 'Which assets are on which disposal order.' });

area = 'HAM administration';
t('sn_hamp_configuration', 'Hardware Asset Configuration', { area, what: 'Settings for the application.' });
t('sn_hamp_import_template', 'Import Staging', { area, what: 'Staging table for bulk asset and model imports.' });
t('sn_hamp_success_goal', 'HAM Success Goal', { area, what: 'Program goals shown in the workspace’s success portal.' });
t('sn_hamp_success_activity', 'HAM Success Activity', { area, what: 'Activities under a goal.' });
t('sn_hamp_resource_category', 'HAM Resource Category', { area, what: 'How assets count towards your subscription.' });
t('amg_asset_evidence', 'Asset Evidence', { area, what: 'Evidence collected to answer an external asset audit.' });
t('amg_asset_evidence_task', 'Asset Evidence Task', { area, what: 'Tasks asking owners for evidence.' });
t('amg_evidence_remediation_task', 'Evidence Remediation Task', { area, what: 'Follow-up where evidence was missing or wrong.' });

module.exports = out;
