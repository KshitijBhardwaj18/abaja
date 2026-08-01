export const PERMISSIONS = {
	ALL: {
		value: 'all',
		description: 'All application permissions',
		isAdminOnly: true,
	},
	MASTER_DATA_VIEW_ALL: {
		value: 'master-data.viewAll',
		description:
			'View all master data for dropdowns (organisations, categories, items, suppliers, etc.)',
		isAdminOnly: false,
	},
	USERS_CREATE: {
		value: 'users.create',
		description: 'Create a new user',
		isAdminOnly: true,
	},
	USERS_UPDATE: {
		value: 'users.update',
		description: 'Update a user',
		isAdminOnly: true,
	},
	USERS_VIEW: {
		value: 'users.view',
		description: 'View users',
		isAdminOnly: false,
	},
	USERS_TOGGLE_STATUS: {
		value: 'users.toggleStatus',
		description: 'Toggle user status (activate/deactivate)',
		isAdminOnly: true,
	},

	// currency permissions
	CURRENCY_VIEW: {
		value: 'currency.view',
		description: 'View currencies',
		isAdminOnly: false,
	},
	CURRENCY_IMPORT: {
		value: 'currency.import',
		description: 'Import currencies',
		isAdminOnly: false,
	},
	CURRENCY_CREATE: {
		value: 'currency.create',
		description: 'Create a new currency',
		isAdminOnly: false,
	},
	CURRENCY_UPDATE: {
		value: 'currency.update',
		description: 'Update a currency',
		isAdminOnly: false,
	},
	CURRENCY_DELETE: {
		value: 'currency.delete',
		description: 'Delete a currency',
		isAdminOnly: false,
	},
	CURRENCY_EXPORT: {
		value: 'currency.export',
		description: 'Export currencies',
		isAdminOnly: false,
	},

	// pay-terms permissions
	PAY_TERMS_VIEW: {
		value: 'pay-terms.view',
		description: 'View payment terms',
		isAdminOnly: false,
	},
	PAY_TERMS_CREATE: {
		value: 'pay-terms.create',
		description: 'Create a payment term',
		isAdminOnly: false,
	},
	PAY_TERMS_UPDATE: {
		value: 'pay-terms.update',
		description: 'Update a payment term',
		isAdminOnly: false,
	},
	PAY_TERMS_DELETE: {
		value: 'pay-terms.delete',
		description: 'Delete a payment term',
		isAdminOnly: false,
	},
	PAY_TERMS_IMPORT: {
		value: 'pay-terms.import',
		description: 'Import payment terms',
		isAdminOnly: false,
	},
	PAY_TERMS_EXPORT: {
		value: 'pay-terms.export',
		description: 'Export payment terms',
		isAdminOnly: false,
	},

	// uom permissions
	UOM_VIEW: {
		value: 'uom.view',
		description: 'View UOMs',
		isAdminOnly: false,
	},
	UOM_IMPORT: {
		value: 'uom.import',
		description: 'Import UOMs',
		isAdminOnly: false,
	},
	UOM_CREATE: {
		value: 'uom.create',
		description: 'Create a new UOM',
		isAdminOnly: false,
	},
	UOM_UPDATE: {
		value: 'uom.update',
		description: 'Update a UOM',
		isAdminOnly: false,
	},
	UOM_DELETE: {
		value: 'uom.delete',
		description: 'Delete a UOM',
		isAdminOnly: false,
	},
	UOM_EXPORT: {
		value: 'uom.export',
		description: 'Export UOMs',
		isAdminOnly: false,
	},

	// document-types permissions
	DOCUMENT_TYPES_VIEW: {
		value: 'document-types.view',
		description: 'View document types',
		isAdminOnly: false,
	},
	DOCUMENT_TYPES_CREATE: {
		value: 'document-types.create',
		description: 'Create a new document type',
		isAdminOnly: false,
	},
	DOCUMENT_TYPES_UPDATE: {
		value: 'document-types.update',
		description: 'Update a document type',
		isAdminOnly: false,
	},
	DOCUMENT_TYPES_DELETE: {
		value: 'document-types.delete',
		description: 'Delete a document type',
		isAdminOnly: false,
	},
	DOCUMENT_TYPES_EXPORT: {
		value: 'document-types.export',
		description: 'Export document types',
		isAdminOnly: false,
	},
	DOCUMENT_TYPES_IMPORT: {
		value: 'document-types.import',
		description: 'Import document types',
		isAdminOnly: false,
	},

	// container-types permissions
	CONTAINER_TYPES_VIEW: {
		value: 'container-types.view',
		description: 'View container types',
		isAdminOnly: false,
	},
	CONTAINER_TYPES_CREATE: {
		value: 'container-types.create',
		description: 'Create a new container type',
		isAdminOnly: false,
	},
	CONTAINER_TYPES_UPDATE: {
		value: 'container-types.update',
		description: 'Update a container type',
		isAdminOnly: false,
	},
	CONTAINER_TYPES_DELETE: {
		value: 'container-types.delete',
		description: 'Delete a container type',
		isAdminOnly: false,
	},
	CONTAINER_TYPES_EXPORT: {
		value: 'container-types.export',
		description: 'Export container types',
		isAdminOnly: false,
	},
	CONTAINER_TYPES_IMPORT: {
		value: 'container-types.import',
		description: 'Import container types',
		isAdminOnly: false,
	},

	// airlines permissions
	AIRLINES_VIEW: {
		value: 'airlines.view',
		description: 'View airlines',
		isAdminOnly: false,
	},
	AIRLINES_CREATE: {
		value: 'airlines.create',
		description: 'Create a new airline',
		isAdminOnly: false,
	},
	AIRLINES_UPDATE: {
		value: 'airlines.update',
		description: 'Update an airline',
		isAdminOnly: false,
	},
	AIRLINES_DELETE: {
		value: 'airlines.delete',
		description: 'Delete an airline',
		isAdminOnly: false,
	},
	AIRLINES_EXPORT: {
		value: 'airlines.export',
		description: 'Export airlines',
		isAdminOnly: false,
	},
	AIRLINES_IMPORT: {
		value: 'airlines.import',
		description: 'Import airlines',
		isAdminOnly: false,
	},

	// box-label permissions
	BOX_LABELS_VIEW: {
		value: 'box-labels.view',
		description: 'View box / labels',
		isAdminOnly: false,
	},
	BOX_LABELS_CREATE: {
		value: 'box-labels.create',
		description: 'Create a new box / label',
		isAdminOnly: false,
	},
	BOX_LABELS_UPDATE: {
		value: 'box-labels.update',
		description: 'Update a box / label',
		isAdminOnly: false,
	},
	BOX_LABELS_DELETE: {
		value: 'box-labels.delete',
		description: 'Delete a box / label',
		isAdminOnly: false,
	},
	BOX_LABELS_IMPORT: {
		value: 'box-labels.import',
		description: 'Import box / labels from file',
		isAdminOnly: false,
	},

	// carton permissions
	CARTONS_VIEW: {
		value: 'cartons.view',
		description: 'View cartons',
		isAdminOnly: false,
	},
	CARTONS_CREATE: {
		value: 'cartons.create',
		description: 'Create a new carton',
		isAdminOnly: false,
	},
	CARTONS_UPDATE: {
		value: 'cartons.update',
		description: 'Update a carton',
		isAdminOnly: false,
	},
	CARTONS_DELETE: {
		value: 'cartons.delete',
		description: 'Delete a carton',
		isAdminOnly: false,
	},
	CARTONS_IMPORT: {
		value: 'cartons.import',
		description: 'Import cartons from file',
		isAdminOnly: false,
	},

	// permits permissions
	PERMITS_VIEW: {
		value: 'permits.view',
		description: 'View permits',
		isAdminOnly: false,
	},
	PERMITS_CREATE: {
		value: 'permits.create',
		description: 'Create a new permit',
		isAdminOnly: false,
	},
	PERMITS_UPDATE: {
		value: 'permits.update',
		description: 'Update a permit',
		isAdminOnly: false,
	},
	PERMITS_DELETE: {
		value: 'permits.delete',
		description: 'Delete a permit',
		isAdminOnly: false,
	},
	PERMITS_IMPORT: {
		value: 'permits.import',
		description: 'Import permits',
		isAdminOnly: false,
	},
	PERMITS_EXPORT: {
		value: 'permits.export',
		description: 'Export permits',
		isAdminOnly: false,
	},

	// exemptions permissions
	EXEMPTIONS_VIEW: {
		value: 'exemptions.view',
		description: 'View exemptions',
		isAdminOnly: false,
	},
	EXEMPTIONS_CREATE: {
		value: 'exemptions.create',
		description: 'Create a new exemption',
		isAdminOnly: false,
	},
	EXEMPTIONS_UPDATE: {
		value: 'exemptions.update',
		description: 'Update an exemption',
		isAdminOnly: false,
	},
	EXEMPTIONS_DELETE: {
		value: 'exemptions.delete',
		description: 'Delete an exemption',
		isAdminOnly: false,
	},
	EXEMPTIONS_IMPORT: {
		value: 'exemptions.import',
		description: 'Import exemptions',
		isAdminOnly: false,
	},
	EXEMPTIONS_EXPORT: {
		value: 'exemptions.export',
		description: 'Export exemptions',
		isAdminOnly: false,
	},

	// designation permissions
	DESIGNATIONS_VIEW: {
		value: 'designations.view',
		description: 'View designations',
		isAdminOnly: false,
	},
	DESIGNATIONS_CREATE: {
		value: 'designations.create',
		description: 'Create a new designation',
		isAdminOnly: true,
	},
	DESIGNATIONS_UPDATE: {
		value: 'designations.update',
		description: 'Update a designation',
		isAdminOnly: true,
	},

	// ports and airports permissions
	PORTS_AND_AIRPORTS_VIEW: {
		value: 'portsAndAirports.view',
		description: 'View ports and airports',
		isAdminOnly: false,
	},
	PORTS_AND_AIRPORTS_IMPORT: {
		value: 'portsAndAirports.import',
		description: 'Import ports and airports',
		isAdminOnly: false,
	},
	PORTS_AND_AIRPORTS_EXPORT: {
		value: 'portsAndAirports.export',
		description: 'Export ports and airports',
		isAdminOnly: false,
	},
	PORTS_AND_AIRPORTS_CREATE: {
		value: 'portsAndAirports.create',
		description: 'Create a new port or airport',
		isAdminOnly: false,
	},
	PORTS_AND_AIRPORTS_UPDATE: {
		value: 'portsAndAirports.update',
		description: 'Update a port or airport',
		isAdminOnly: false,
	},
	PORTS_AND_AIRPORTS_DELETE: {
		value: 'portsAndAirports.delete',
		description: 'Delete a port or airport',
		isAdminOnly: false,
	},

	// categories permissions
	CATEGORIES_VIEW: {
		value: 'categories.view',
		description: 'View categories',
		isAdminOnly: false,
	},
	CATEGORIES_EXPORT: {
		value: 'categories.export',
		description: 'Export categories',
		isAdminOnly: false,
	},
	CATEGORIES_CREATE: {
		value: 'categories.create',
		description: 'Create a new category',
		isAdminOnly: false,
	},
	CATEGORIES_UPDATE: {
		value: 'categories.update',
		description: 'Update a category',
		isAdminOnly: false,
	},
	CATEGORIES_DELETE: {
		value: 'categories.delete',
		description: 'Delete a category',
		isAdminOnly: false,
	},
	CATEGORIES_IMPORT: {
		value: 'categories.import',
		description: 'Import categories from file',
		isAdminOnly: false,
	},

	// organisations permissions
	ORGANISATIONS_VIEW: {
		value: 'organisations.view',
		description: 'View organisations',
		isAdminOnly: false,
	},
	ORGANISATIONS_EXPORT: {
		value: 'organisations.export',
		description: 'Export organisations',
		isAdminOnly: false,
	},
	ORGANISATIONS_CREATE: {
		value: 'organisations.create',
		description: 'Create a new organisation',
		isAdminOnly: false,
	},
	ORGANISATIONS_UPDATE: {
		value: 'organisations.update',
		description: 'Update an organisation',
		isAdminOnly: false,
	},
	ORGANISATIONS_DELETE: {
		value: 'organisations.delete',
		description: 'Delete an organisation',
		isAdminOnly: false,
	},
	ORGANISATIONS_IMPORT: {
		value: 'organisations.import',
		description: 'Import organisations from file',
		isAdminOnly: false,
	},

	// items permissions
	ITEMS_VIEW: {
		value: 'items-services.view',
		description: 'View items or services',
		isAdminOnly: false,
	},
	ITEMS_CREATE: {
		value: 'items-services.create',
		description: 'Create a new item or service',
		isAdminOnly: false,
	},
	ITEMS_UPDATE: {
		value: 'items-services.update',
		description: 'Update an item or service',
		isAdminOnly: false,
	},
	ITEMS_APPROVE: {
		value: 'items-services.approve',
		description: 'Approve an item or service',
		isAdminOnly: false,
	},
	ITEMS_REJECT: {
		value: 'items-services.reject',
		description: 'Reject an item or service',
		isAdminOnly: false,
	},
	ITEMS_DELETE: {
		value: 'items-services.delete',
		description: 'Delete an item or service',
		isAdminOnly: false,
	},
	ITEMS_EXPORT: {
		value: 'items-services.export',
		description: 'Export items or services',
		isAdminOnly: false,
	},
	ITEMS_IMPORT: {
		value: 'items-services.import',
		description: 'Import items or services',
		isAdminOnly: false,
	},

	// supplier permissions
	SUPPLIERS_VIEW: {
		value: 'suppliers.view',
		description: 'View suppliers',
		isAdminOnly: false,
	},
	SUPPLIERS_EXPORT: {
		value: 'suppliers.export',
		description: 'Export suppliers',
		isAdminOnly: false,
	},
	SUPPLIERS_CREATE: {
		value: 'suppliers.create',
		description: 'Create a new supplier',
		isAdminOnly: false,
	},
	SUPPLIERS_UPDATE: {
		value: 'suppliers.update',
		description: 'Update a supplier',
		isAdminOnly: false,
	},
	SUPPLIERS_IMPORT: {
		value: 'suppliers.import',
		description: 'Import suppliers from file',
		isAdminOnly: false,
	},

	// requisition permissions
	REQUESTS_VIEW: {
		value: 'requests.view',
		description: 'View requisitions',
		isAdminOnly: false,
	},
	REQUESTS_EDIT: {
		value: 'requests.edit',
		description: 'Edit a requisition',
		isAdminOnly: false,
	},
	REQUESTS_WITHDRAW: {
		value: 'requests.withdraw',
		description: 'Withdraw a requisition',
		isAdminOnly: false,
	},
	REQUESTS_CREATE: {
		value: 'requests.create',
		description: 'Create a new requisition',
		isAdminOnly: false,
	},
	REQUESTS_APPROVE: {
		value: 'requests.approve',
		description: 'Approve a requisition at its current stage',
		isAdminOnly: false,
	},
	REQUESTS_REJECT: {
		value: 'requests.reject',
		description: 'Reject a requisition at its current stage',
		isAdminOnly: false,
	},

	// rfq permissions
	RFQ_VIEW: {
		value: 'rfq.view',
		description: 'View RFQs and sourcing matrix',
		isAdminOnly: false,
	},
	RFQ_MANAGE: {
		value: 'rfq.manage',
		description: 'Create RFQ, send to suppliers, and log quotes',
		isAdminOnly: false,
	},

	// inbox permissions
	INBOX_VIEW: {
		value: 'inbox.view',
		description: 'View the supplier email inbox',
		isAdminOnly: false,
	},
	INBOX_MANAGE: {
		value: 'inbox.manage',
		description: 'Re-tag, review, and reply to supplier emails',
		isAdminOnly: false,
	},

	// po permissions
	PO_VIEW: {
		value: 'po.view',
		description: 'View POs',
		isAdminOnly: false,
	},
	PO_CREATE: {
		value: 'po.create',
		description: 'Create a new PO',
		isAdminOnly: false,
	},
	PO_UPDATE: {
		value: 'po.update',
		description: 'Update a PO',
		isAdminOnly: false,
	},
	PO_DELETE: {
		value: 'po.delete',
		description: 'Delete a PO',
		isAdminOnly: false,
	},
	PO_APPROVE: {
		value: 'po.approve',
		description: 'Approve a PO',
		isAdminOnly: false,
	},
	PO_REJECT: {
		value: 'po.reject',
		description: 'Reject a PO',
		isAdminOnly: false,
	},
	GRN_CREATE: {
		value: 'grn.create',
		description: 'Record a GRN for a PO',
		isAdminOnly: false,
	},

	// shipments permissions
	SHIPMENTS_VIEW: {
		value: 'shipments.view',
		description: 'View shipments',
		isAdminOnly: false,
	},
	SHIPMENTS_CREATE: {
		value: 'shipments.create',
		description: 'Create a new shipment',
		isAdminOnly: false,
	},
	SHIPMENTS_UPDATE: {
		value: 'shipments.update',
		description: 'Update a shipment',
		isAdminOnly: false,
	},
	SHIPMENTS_DELETE: {
		value: 'shipments.delete',
		description: 'Delete a shipment',
		isAdminOnly: false,
	},
	SHIPMENTS_EXPORT: {
		value: 'shipments.export',
		description: 'Export shipments',
		isAdminOnly: false,
	},

	// Cash Purchases
	CASH_PURCHASES_VIEW: {
		value: 'cash-purchases.view',
		description: 'View cash purchases',
		isAdminOnly: false,
	},
	CASH_PURCHASES_CREATE: {
		value: 'cash-purchases.create',
		description: 'Create a cash purchase',
		isAdminOnly: false,
	},
	CASH_PURCHASES_UPDATE: {
		value: 'cash-purchases.update',
		description: 'Update a cash purchase',
		isAdminOnly: false,
	},
	CASH_PURCHASES_DELETE: {
		value: 'cash-purchases.delete',
		description: 'Delete a cash purchase',
		isAdminOnly: false,
	},
	CASH_PURCHASES_EXPORT: {
		value: 'cash-purchases.export',
		description: 'Export cash purchases',
		isAdminOnly: false,
	},

	// Billing
	BILLING_VIEW: {
		value: 'billing.view',
		description: 'View supplier invoices',
		isAdminOnly: false,
	},
	BILLING_CREATE: {
		value: 'billing.create',
		description: 'Create a supplier invoice',
		isAdminOnly: false,
	},
	BILLING_UPDATE: {
		value: 'billing.update',
		description: 'Update a supplier invoice',
		isAdminOnly: false,
	},
	BILLING_DELETE: {
		value: 'billing.delete',
		description: 'Delete a supplier invoice',
		isAdminOnly: false,
	},
	BILLING_EXPORT: {
		value: 'billing.export',
		description: 'Export supplier invoices',
		isAdminOnly: false,
	},
	BILLING_CLOSE: {
		value: 'billing.close',
		description: 'Mark a supplier invoice as closed (handler side)',
		isAdminOnly: false,
	},
	BILLING_ACCOUNTS_CLOSE: {
		value: 'billing.accounts-close',
		description: 'Mark a supplier invoice as closed (accounts side)',
		isAdminOnly: false,
	},

	// Daily Contracts
	DAILY_CONTRACTS_VIEW: {
		value: 'daily-contracts.view',
		description: 'View daily contracts',
		isAdminOnly: false,
	},
	DAILY_CONTRACTS_CREATE: {
		value: 'daily-contracts.create',
		description: 'Create a daily contract',
		isAdminOnly: false,
	},
	DAILY_CONTRACTS_UPDATE: {
		value: 'daily-contracts.update',
		description: 'Update a daily contract',
		isAdminOnly: false,
	},
	DAILY_CONTRACTS_DELETE: {
		value: 'daily-contracts.delete',
		description: 'Delete a daily contract',
		isAdminOnly: false,
	},
	DAILY_CONTRACTS_EXPORT: {
		value: 'daily-contracts.export',
		description: 'Export daily contracts',
		isAdminOnly: false,
	},

	// Tracking
	TRACKING_VIEW: {
		value: 'tracking.view',
		description: 'View shipment tracking',
		isAdminOnly: false,
	},
	TRACKING_EXPORT: {
		value: 'tracking.export',
		description: 'Export shipment tracking',
		isAdminOnly: false,
	},
	TRACKING_DELETE: {
		value: 'tracking.delete',
		description: 'Delete shipment tracking',
		isAdminOnly: false,
	},
};
