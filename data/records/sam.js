module.exports = {
    story: {
        title: 'Are we compliant on SQL Server?',
        intro: 'Microsoft has asked for a licence review. Follow the evidence from a file found on a server to a decision that costs nothing.',
        steps: [
            { go: 'cmdb_sam_sw_install:SQL Server on db-prod-01', mark: ['display_name', 'publisher', 'version', 'installed_on'], title: 'Discovery finds something', text: 'A scan reports software on a server. The text is whatever the installer wrote, so three servers can spell the same product three ways.' },
            { go: 'cmdb_sam_sw_discovery_model:Microsoft SQL Server 2022 Standard', mark: ['discovered_product', 'norm_publisher', 'norm_product', 'norm_version', 'norm_edition', 'normalization_status'], title: 'Clean it once', text: 'Installs with the same text share one discovery model. The content library recognises it and fills in the normalized publisher, product, version and edition. Its product type is Licensable, so it will be counted.' },
            { go: 'cmdb_software_product_model:Microsoft SQL Server 2022 Standard', mark: ['version_operator', 'version', 'edition_operator', 'edition'], title: 'The model in the middle', text: 'The software model’s conditions, version is 2022 and edition is Standard, decide which discovery models it covers. Entitlements are bought against this same record.' },
            { go: 'cmdb_ci_server:db-prod-01', mark: ['cpu_core_count', 'virtual'], title: 'Count the cores', text: 'The metric is per core, so the server matters more than the install. This virtual machine has 8 cores. The test server has 2, but the publisher’s minimum per machine is 4.' },
            { go: 'alm_license:SQL Server 2022 Standard, 12 cores', mark: ['license_metric', 'rights', 'end_date'], title: 'What was bought', text: 'Procurement recorded six packs of two cores: 12 rights, with active Software Assurance.' },
            { go: 'samp_reconciliation_result:RECON0000871', mark: ['~Ran for', '~Status', '~Last reconciled'], title: 'Run the numbers', text: 'Reconciliation runs for Microsoft only. It needs every install, every entitlement and every server’s core count to be right.' },
            { go: 'samp_license_metric_result:LMR0004410', mark: ['rights_owned', 'rights_used', '~Allocations needed'], title: 'The arithmetic', text: 'Needed: 8 for db-prod-01, 4 for db-test-01 and 8 for db-old-07. That is 20 cores against 12 owned.' },
            { go: 'samp_product_result:PRES0002201', mark: ['~Status', 'true_up_cost', 'unlicensed_installs'], title: 'Not compliant', text: 'Eight cores short. The product result shows the cheapest way to fix it by buying. Now look at what else could be done.' },
            { go: 'samp_remediation_option:Remove unlicensed installs', mark: ['~Type', '~State'], title: 'Two ways out', text: 'The engine offers two options: buy eight cores, or remove an install. One of these servers has not been used since August.' },
            { go: 'samp_sw_reclamation_candidate:RMVC0001932', mark: ['~Justification', 'state', 'potential_savings'], title: 'Remove what nobody uses', text: 'db-old-07 was replaced in the summer and never switched off. The owner agrees, so the candidate moves to Awaiting Revocation.', set: { 'samp_sw_reclamation_candidate:RMVC0001932': { state: 'awaiting_revocation|Awaiting Revocation' } } },
            { go: 'cmdb_sam_sw_install:SQL Server on db-old-07', mark: ['active_install', 'unlicensed_install'], title: 'Gone, and proved gone', text: 'SQL Server is uninstalled and the next discovery no longer finds it. Only then does the count change. Closing the task is not enough.', set: { 'cmdb_sam_sw_install:SQL Server on db-old-07': { active_install: 'false', unlicensed_install: 'false' }, 'samp_sw_reclamation_candidate:RMVC0001932': { state: 'closed_complete|Closed Complete' }, 'samp_remediation_option:Remove unlicensed installs': { '~State': 'Closed' }, 'samp_remediation_option:Purchase 8 core rights': { '~State': 'Closed, not needed' } } },
            { go: 'samp_product_result:PRES0002219', mark: ['~Status', 'true_up_cost', '~Latest'], title: 'Compliant', text: 'The next run needs 12 cores and finds 12. The earlier result is still there with Latest set to false, so you can show the reviewer both the gap and the fix.', set: { 'samp_product_result:PRES0002201': { '~Latest': 'false' } } }
        ]
    },
    // Encoded queries offered above each list.
    tries: {
        cmdb_sam_sw_install: ['active_install=true^installed_on.virtual=true', 'last_used<2026-09-01^last_usedISNOTEMPTY', 'discovery_model.norm_product=SQL Server'],
        cmdb_sam_sw_discovery_model: ['normalization_status!=Normalized'],
        samp_sw_reclamation_candidate: ['stateINattention_required,awaiting_user'],
        cmdb_ci_server: ['cpu_core_count<4']
    },
    records: {
        cmdb_sam_sw_install: [
            { id: 'SQL Server on db-prod-01', display_name: 'Microsoft SQL Server 2022 (64-bit)', publisher: 'Microsoft Corporation', version: '16.0.1000.6', installed_on: '@cmdb_ci_server:db-prod-01', discovery_model: '@cmdb_sam_sw_discovery_model:Microsoft SQL Server 2022 Standard', install_date: '2024-02-10', last_scanned: '2026-11-20', active_install: 'true', unlicensed_install: 'false' },
            { id: 'SQL Server on db-test-01', display_name: 'Microsoft SQL Server 2022 (64-bit)', publisher: 'Microsoft Corporation', version: '16.0.1000.6', installed_on: '@cmdb_ci_server:db-test-01', discovery_model: '@cmdb_sam_sw_discovery_model:Microsoft SQL Server 2022 Standard', install_date: '2024-03-02', last_scanned: '2026-11-20', active_install: 'true', unlicensed_install: 'false' },
            { id: 'SQL Server on db-old-07', display_name: 'SQL Server 2022 x64', publisher: 'Microsoft Corp.', version: '16.0.1000.6', installed_on: '@cmdb_ci_server:db-old-07', discovery_model: '@cmdb_sam_sw_discovery_model:Microsoft SQL Server 2022 Standard', install_date: '2023-01-19', last_scanned: '2026-11-20', last_used: '2026-08-02', active_install: 'true', unlicensed_install: 'true' },
            { id: 'Visio on LT-DLOO', display_name: 'Microsoft Visio - en-us', publisher: 'Microsoft Corporation', version: '16.0.17928', installed_on: 'LT-DLOO', discovery_model: '@cmdb_sam_sw_discovery_model:Microsoft Visio Professional 2021', last_used: '2026-05-11', active_install: 'true', unlicensed_install: 'false' }
        ],
        cmdb_sam_sw_discovery_model: [
            { id: 'Microsoft SQL Server 2022 Standard', display_name: 'Microsoft SQL Server 2022 Standard', normalization_status: 'Normalized', discovered_publisher: 'Microsoft Corporation', discovered_product: 'Microsoft SQL Server 2022 (64-bit)', discovered_version: '16.0.1000.6', norm_publisher: 'Microsoft', norm_product: '@samp_sw_product:SQL Server', norm_version: '2022', norm_edition: 'Standard', product_type: 'Licensable', software_model: '@cmdb_software_product_model:Microsoft SQL Server 2022 Standard' },
            { id: 'Microsoft Visio Professional 2021', display_name: 'Microsoft Visio Professional 2021', normalization_status: 'Normalized', discovered_product: 'Microsoft Visio - en-us', norm_publisher: 'Microsoft', norm_product: '@samp_sw_product:Visio', norm_version: '2021', norm_edition: 'Professional', product_type: 'Licensable' },
            { id: 'acme-labelprint 3', display_name: 'acme-labelprint 3', normalization_status: 'Match Not Found', discovered_publisher: 'Acme IT', discovered_product: 'acme-labelprint', discovered_version: '3.1', product_type: 'Unknown' }
        ],
        samp_sw_product: [
            { id: 'SQL Server', '~Product name': 'SQL Server', '~Publisher': 'Microsoft' },
            { id: 'Visio', '~Product name': 'Visio', '~Publisher': 'Microsoft' }
        ],
        cmdb_software_product_model: [
            { id: 'Microsoft SQL Server 2022 Standard', display_name: 'Microsoft SQL Server 2022 Standard', manufacturer: 'Microsoft', product: '@samp_sw_product:SQL Server', version_operator: 'is', version: '2022', edition_operator: 'is', edition: 'Standard', product_type: 'Licensable', '~License under management': 'true' }
        ],
        sam_sw_product_lifecycle: [
            { id: 'SQL Server 2022, end of support', publisher: 'Microsoft', product: '@samp_sw_product:SQL Server', version: '2022', '~Lifecycle phase': 'End of Support', '~Phase start date': '2028-01-11', source: 'ServiceNow', risk: 'Moderate', active: 'true' }
        ],
        cmdb_ci_server: [
            { id: 'db-prod-01', name: 'db-prod-01', virtual: 'true', cpu_core_count: '8', operational_status: '1|Operational', used_for: 'Production', os: 'Windows Server 2022' },
            { id: 'db-test-01', name: 'db-test-01', virtual: 'true', cpu_core_count: '2', operational_status: '1|Operational', used_for: 'Test', os: 'Windows Server 2022' },
            { id: 'db-old-07', name: 'db-old-07', virtual: 'true', cpu_core_count: '8', operational_status: '1|Operational', used_for: 'Production', os: 'Windows Server 2019' }
        ],
        alm_license: [
            { id: 'SQL Server 2022 Standard, 12 cores', display_name: 'Microsoft SQL Server 2022 Standard', software_model: '@cmdb_software_product_model:Microsoft SQL Server 2022 Standard', license_metric: 'Per Core', '~Agreement type': 'Generic', '~Purchased rights': '12', rights: '12', '~Number of packs': '6', '~Rights per license pack': '2', '~Active maintenance': 'true', start_date: '2024-01-01', end_date: '2026-12-31', cost: '£1,520.00', po_number: 'PO0000733' }
        ],
        samp_reconciliation_result: [
            { _at: 6, id: 'RECON0000871', number: 'RECON0000871', '~Ran for': 'Microsoft', '~Group': 'None', '~Status': 'Completed', '~Last reconciled': '2026-11-21 02:00', '~Progress': '100' },
            { _at: 12, id: 'RECON0000874', number: 'RECON0000874', '~Ran for': 'Microsoft', '~Group': 'None', '~Status': 'Completed', '~Last reconciled': '2026-12-05 02:00', '~Progress': '100' }
        ],
        samp_product_result: [
            { _at: 8, id: 'PRES0002201', number: 'PRES0002201', publisher: 'Microsoft', product: '@samp_sw_product:SQL Server', reconciliation_result: '@samp_reconciliation_result:RECON0000871', '~Latest': 'true', '~Status': 'Not Compliant', true_up_cost: '£12,160.00', over_licensed_amount: '£0.00', potential_savings: '£12,160.00', licensed_installs: '2', unlicensed_installs: '1' },
            { _at: 12, id: 'PRES0002219', number: 'PRES0002219', publisher: 'Microsoft', product: '@samp_sw_product:SQL Server', reconciliation_result: '@samp_reconciliation_result:RECON0000874', '~Latest': 'true', '~Status': 'Compliant', true_up_cost: '£0.00', over_licensed_amount: '£0.00', potential_savings: '£0.00', licensed_installs: '2', unlicensed_installs: '0' }
        ],
        samp_software_model_result: [
            { _at: 7, id: 'SMR0003307', software_model: '@cmdb_software_product_model:Microsoft SQL Server 2022 Standard', '~Status': 'Not Compliant', '~Unlicensed installs': '1', true_up_cost: '£12,160.00', over_licensed_amount: '£0.00' }
        ],
        samp_license_metric_result: [
            { _at: 7, id: 'LMR0004410', license_metric: 'Per Core', software_model_result: '@samp_software_model_result:SMR0003307', rights_owned: '12', rights_used: '12', '~Rights available': '0', '~Allocations needed': '8', '~Over-licensed amount': '£0.00' }
        ],
        samp_remediation_option: [
            { _at: 8, id: 'Purchase 8 core rights', '~Type': 'Purchase rights', '~Software model result': '@samp_software_model_result:SMR0003307', '~State': 'Open' },
            { _at: 8, id: 'Remove unlicensed installs', '~Type': 'Remove unlicensed installs', '~Software model result': '@samp_software_model_result:SMR0003307', '~State': 'Open', '~Assigned to': 'David Loo' }
        ],
        samp_sw_reclamation_rule: [
            { id: 'Visio, 90 days', software_model: 'Microsoft Visio Professional 2021', last_activity_threshold: '90', '~Notify user': 'true', '~Approval required': 'false', active: 'true' }
        ],
        samp_sw_reclamation_candidate: [
            { _at: 9, id: 'RMVC0001932', number: 'RMVC0001932', '~Justification': 'Unlicensed', state: 'attention_required|Attention Required', product: '@samp_sw_product:SQL Server', publisher: 'Microsoft', potential_savings: '£12,160.00' },
            { id: 'RMVC0001871', number: 'RMVC0001871', '~Justification': 'Low Usage', state: 'awaiting_user|Awaiting User', product: '@samp_sw_product:Visio', publisher: 'Microsoft', user: 'David Loo', potential_savings: '£180.00', '~Reclamation rule': '@samp_sw_reclamation_rule:Visio, 90 days' }
        ],
        samp_sw_subscription: [
            { id: 'David Loo, Microsoft 365 E3', display_name: 'Microsoft 365 E3', user: 'David Loo', user_principal_name: 'david.loo@example.com', last_activity: '2026-11-19', '~Inactive days': '4', subscription_identifier: 'SPE_E3' },
            { id: 'Old contractor, Microsoft 365 E3', display_name: 'Microsoft 365 E3', user: '', user_principal_name: 'c.rowe.ext@example.com', last_activity: '2026-03-02', '~Inactive days': '266', subscription_identifier: 'SPE_E3' }
        ]
    }
};
