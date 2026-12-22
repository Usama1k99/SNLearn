module.exports = {
    story: {
        title: 'One laptop, from order to certificate',
        intro: 'A new starter needs a laptop, and nothing is in stock. Follow the same device for four years, across every record that mentions it.',
        steps: [
            { go: 'sc_req_item:RITM0011204', mark: ['cat_item', 'requested_for', 'stage'], title: 'Somebody asks', text: 'The catalog item was published from a hardware model. That is what lets the platform treat this as a request for a real asset and not only a ticket.' },
            { go: 'cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', mark: ['cmdb_model_category', 'manufacturer'], title: 'What exactly is it?', text: 'The model describes every unit of this kind. Its category, Computer, says that receiving one should create a hardware asset and a computer CI.' },
            { go: 'alm_stock_rule:T14 at London', mark: ['threshold', 'order_size', 'restocking_option'], title: 'Nothing on the shelf', text: 'Stock in London is zero, and the rule says keep at least five. So the order is for ten, not one.' },
            { go: 'proc_po_item:POL0001388', mark: ['purchase_order', 'ordered_quantity', 'request_line'], title: 'A purchase order', text: 'The line names the model, the quantity and the price. It also keeps a link to the request that started it.' },
            { go: 'proc_rec_slip_item:RSL0001207', mark: ['quantity', 'purchase_line'], title: 'The delivery', text: 'Six of the ten arrive. The receiving line records six, and the order stays open for the other four.', set: { 'proc_po_item:POL0001388': { received_quantity: '6', remaining_quantity: '4' }, 'proc_po:PO0001102': { status: 'ordered|Ordered' } } },
            { go: 'alm_hardware:P1000241', mark: ['install_status', 'substatus', 'purchase_line', 'ci', 'stockroom'], title: 'The asset is born', text: 'Receiving created this record, copied the cost from the order line and set it to In stock, Reserved, because somebody is waiting for it.' },
            { go: 'cmdb_ci_computer:LT-P1000241', mark: ['asset', 'model_id'], title: 'And its other half', text: 'The model category also created a CI. The two point at each other, and shared fields stay in step.' },
            { go: 'alm_hardware:P1000241', mark: ['install_status', 'assigned_to', 'location', 'stockroom'], title: 'Handed over', text: 'State changes to In use. The stockroom is cleared, the user is filled in, and the same user appears on the CI without anybody typing it twice.', set: { 'alm_hardware:P1000241': { install_status: '1|In use', substatus: '', assigned_to: '@sys_user:Abel Tuter', stockroom: '', location: 'Leeds', install_date: '2026-02-09' }, 'cmdb_ci_computer:LT-P1000241': { assigned_to: '@sys_user:Abel Tuter', install_status: '1|Installed', name: 'LT-ATUTER' }, 'sc_req_item:RITM0011204': { stage: 'complete|Completed', state: '3|Closed Complete' } } },
            { go: 'sn_hamp_rma_request_line:RMAL0000093', mark: ['~Outcome', '~Asset'], title: 'A repair in year two', text: 'The keyboard fails under warranty. The RMA line sends it to the vendor and back. Abel borrows a loaner for nine days.', set: { 'alm_hardware:P1000241': { comments: 'Keyboard replaced under warranty, March 2028.' } } },
            { go: 'sn_hamp_hw_refresh_line:RFL0002210', mark: ['~Asset', '~Replacement asset', '~Stage'], title: 'Time to replace it', text: 'At four years the model’s useful life is over, and a job marks the asset as eligible for refresh. The refresh line ties the old device to its replacement.', set: { 'alm_hardware:P1000241': { eligible_for_refresh: 'true' } } },
            { go: 'alm_hardware:P1000241', mark: ['install_status', 'substatus', 'assigned_to', 'stockroom'], title: 'Back on the shelf', text: 'The reclaim task is done. The laptop is In stock, Pending disposal, in the locked cage. It no longer belongs to Abel, and the CI follows.', set: { 'alm_hardware:P1000241': { install_status: '6|In stock', substatus: 'pending_disposal|Pending disposal', assigned_to: '', stockroom: '@alm_stockroom:Disposal cage, London', location: 'London' }, 'cmdb_ci_computer:LT-P1000241': { assigned_to: '', install_status: '6|In stock', operational_status: '2|Non-Operational' } } },
            { go: 'sn_hamp_hardware_disposal:HWDSP0000411', mark: ['~Stage', '~Disposal vendor'], title: 'Leaving for good', text: 'Forty assets go on one disposal order. Once Asset Departure is closed the order cannot be cancelled, because the devices are no longer yours to un-send.' },
            { go: 'alm_hardware:P1000241', mark: ['install_status', 'substatus', 'retired', 'disposal_reason'], title: 'Proof', text: 'The certificate is attached and the order completes. The asset is Retired, Disposed. Keep the record: in three years an auditor may ask where P1000241 went.', set: { 'alm_hardware:P1000241': { install_status: '7|Retired', substatus: 'disposed|Disposed', stockroom: '', retired: '2030-03-14', disposal_reason: 'End of life' }, 'cmdb_ci_computer:LT-P1000241': { install_status: '7|Retired', operational_status: '6|Retired' }, 'sn_hamp_hardware_disposal:HWDSP0000411': { '~Stage': 'Completed' } } }
        ]
    },
    // Encoded queries offered above each list.
    tries: {
        alm_hardware: ['install_status=1', 'assigned_toISNOTEMPTY']
    },
    records: {
        alm_hardware: [
            { _at: 6, id: 'P1000241', asset_tag: 'P1000241', serial_number: 'PF4XK9T2', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', model_category: '@cmdb_model_category:Computer', ci: '@cmdb_ci_computer:LT-P1000241', install_status: '6|In stock', substatus: 'reserved|Reserved', stockroom: '@alm_stockroom:London', assigned_to: '', location: 'London', cost: '£1,140.00', vendor: 'Example Resellers Ltd', purchase_line: '@proc_po_item:POL0001388', request_line: '@sc_req_item:RITM0011204', purchase_date: '2026-01-28', install_date: '', warranty_expiration: '2029-01-28', eligible_for_refresh: 'false', retired: '', disposal_reason: '', resale_price: '', comments: '' },
            { id: 'P1000198', asset_tag: 'P1000198', serial_number: 'PF3QQ71A', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', model_category: '@cmdb_model_category:Computer', install_status: '1|In use', substatus: '', assigned_to: '@sys_user:Beth Anglin', location: 'London', cost: '£1,140.00', asset_function: 'primary|Primary', purchase_date: '2025-06-03', eligible_for_refresh: 'false' },
            { id: 'P1000077', asset_tag: 'P1000077', serial_number: 'PF2LM10C', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', model_category: '@cmdb_model_category:Computer', install_status: '6|In stock', substatus: 'available|Available', stockroom: '@alm_stockroom:Leeds', asset_function: 'loaner|Loaner', location: 'Leeds', cost: '£1,140.00', purchase_date: '2025-02-11', eligible_for_refresh: 'false' }
        ],
        alm_consumable: [
            { id: 'USB-C dock cables, London', model: 'USB-C cable 1 m', quantity: '64', stockroom: '@alm_stockroom:London', install_status: '6|In stock', substatus: 'available|Available', cost: '£4.20' }
        ],
        cmdb_ci_computer: [
            { _at: 6, id: 'LT-P1000241', name: 'LT-P1000241', asset: '@alm_hardware:P1000241', model_id: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', assigned_to: '', install_status: '6|In stock', operational_status: '1|Operational', serial_number: 'PF4XK9T2', os: 'Windows 11 Enterprise' }
        ],
        cmdb_hardware_product_model: [
            { id: 'Lenovo ThinkPad T14 Gen 5', display_name: 'Lenovo ThinkPad T14 Gen 5', manufacturer: 'Lenovo', model_number: '21ML', cmdb_model_category: '@cmdb_model_category:Computer', '~Normalization status': 'Normalized', '~Useful life (months)': '48', cost: '£1,140.00', status: 'In Production' }
        ],
        cmdb_model_category: [
            { id: 'Computer', name: 'Computer', asset_class: 'alm_hardware', cmdb_ci_class: 'cmdb_ci_computer', enforce_verification: 'false' },
            { id: 'Consumable', name: 'Consumable', asset_class: 'alm_consumable', cmdb_ci_class: '', enforce_verification: 'false' }
        ],
        alm_stockroom: [
            { id: 'London', name: 'London', type: 'Warehouse', location: 'London', manager: '@sys_user:Fred Luddy' },
            { id: 'Leeds', name: 'Leeds', type: 'Office cupboard', location: 'Leeds', manager: '@sys_user:Fred Luddy' },
            { id: 'Disposal cage, London', name: 'Disposal cage, London', type: 'Disposal', location: 'London', manager: '@sys_user:Fred Luddy' }
        ],
        alm_stock_rule: [
            { id: 'T14 at London', stockroom: '@alm_stockroom:London', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', restocking_option: 'vendor|Vendor', threshold: '5', order_size: '10', active: 'true' }
        ],
        alm_transfer_order: [
            { id: 'TO0001044', number: 'TO0001044', from_stockroom: '@alm_stockroom:London', to_stockroom: '@alm_stockroom:Leeds', stage: 'in_transit|In Transit', delivery_by_date: '2026-02-12', assigned_to: '@sys_user:Fred Luddy' }
        ],
        alm_transfer_order_line: [
            { id: 'TOL0001109', transfer_order: '@alm_transfer_order:TO0001044', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', quantity_requested: '2', quantity_received: '0', stage: 'in_transit|In Transit' }
        ],
        proc_po: [
            { _at: 4, id: 'PO0001102', number: 'PO0001102', vendor: 'Example Resellers Ltd', status: 'ordered|Ordered', ship_to: '@alm_stockroom:London', po_date: '2026-01-20', expected_delivery: '2026-01-28', total_cost: '£11,400.00', contract: '@ast_contract:CNTR0002018' }
        ],
        proc_po_item: [
            { _at: 4, id: 'POL0001388', purchase_order: '@proc_po:PO0001102', model: '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', ordered_quantity: '10', received_quantity: '0', remaining_quantity: '10', cost: '£1,140.00', request_line: '@sc_req_item:RITM0011204' }
        ],
        proc_rec_slip: [
            { _at: 5, id: 'RS0001093', number: 'RS0001093', purchase_order: '@proc_po:PO0001102', stockroom: '@alm_stockroom:London', received: '2026-01-28 11:40', received_by: '@sys_user:Fred Luddy' }
        ],
        proc_rec_slip_item: [
            { _at: 5, id: 'RSL0001207', receiving_slip: '@proc_rec_slip:RS0001093', purchase_line: '@proc_po_item:POL0001388', quantity: '6', received: '2026-01-28 11:40' }
        ],
        ast_contract: [
            { id: 'CNTR0002018', number: 'CNTR0002018', vendor: 'Example Resellers Ltd', state: 'active|Active', starts: '2025-04-01', ends: '2028-03-31', short_description: 'Laptop framework agreement' }
        ],
        sc_req_item: [
            { id: 'RITM0011204', number: 'RITM0011204', cat_item: 'Standard laptop', requested_for: '@sys_user:Abel Tuter', quantity: '1', stage: 'awaiting_delivery|Awaiting Delivery', state: '2|Work in Progress', price: '£1,140.00' }
        ],
        sn_hamp_loaner_asset_order: [
            { _at: 9, id: 'LAO0000318', '~Requested for': '@sys_user:Abel Tuter', '~Model': '@cmdb_hardware_product_model:Lenovo ThinkPad T14 Gen 5', '~Start date': '2028-03-02', '~End date': '2028-03-11', '~Stage': 'Completed' }
        ],
        sn_hamp_rma_request_line: [
            { _at: 9, id: 'RMAL0000093', '~Asset': '@alm_hardware:P1000241', '~Action': 'Off-site', '~Vendor RMA number': 'V-552109', '~Outcome': 'Repaired' }
        ],
        sn_hamp_hw_refresh_line: [
            { _at: 10, id: 'RFL0002210', '~Asset': '@alm_hardware:P1000241', '~Requested item': 'RITM0019920', '~Replacement model': 'Lenovo ThinkPad T14 Gen 9', '~Replacement asset': 'P1002906', '~Stage': 'Deploy' }
        ],
        sn_hamp_hardware_disposal: [
            { _at: 12, id: 'HWDSP0000411', number: 'HWDSP0000411', '~Stage': 'Transit', '~Disposal vendor': 'Example Recycling Ltd', '~Stockroom': '@alm_stockroom:Disposal cage, London', '~Scheduled pickup': '2030-03-05 09:00', '~Assets': '40' }
        ],
        sys_user: [
            { id: 'Abel Tuter', name: 'Abel Tuter', user_name: 'abel.tuter', department: 'Sales', location: 'Leeds', active: 'true' },
            { id: 'Beth Anglin', name: 'Beth Anglin', user_name: 'beth.anglin', department: 'Finance', location: 'London', active: 'true' },
            { id: 'Fred Luddy', name: 'Fred Luddy', user_name: 'fred.luddy', department: 'IT', location: 'London', active: 'true' }
        ]
    }
};
