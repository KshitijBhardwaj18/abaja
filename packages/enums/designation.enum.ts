export enum DesignationNameEnum {
	PURCHASE_HEAD = 'PURCHASE_HEAD',
	PROCUREMENT_HANDLER = 'PROCUREMENT_HANDLER',
	FACTORY_MANAGER = 'FACTORY_MANAGER',
	REQUESTER = 'REQUESTER',
	SUPPLIER = 'SUPPLIER',
	QA_QC_DEPARTMENT = 'QA_QC_DEPARTMENT',
	FINANCE_ACCOUNTS = 'FINANCE_ACCOUNTS',
	OPERATIONS = 'OPERATIONS',
}

export const DESIGNATION_NAME_LABELS: Record<DesignationNameEnum, string> = {
	[DesignationNameEnum.PURCHASE_HEAD]: 'Purchase Head',
	[DesignationNameEnum.PROCUREMENT_HANDLER]: 'Procurement Handler',
	[DesignationNameEnum.FACTORY_MANAGER]: 'Factory Manager',
	[DesignationNameEnum.REQUESTER]: 'Requester',
	[DesignationNameEnum.SUPPLIER]: 'Supplier',
	[DesignationNameEnum.QA_QC_DEPARTMENT]: 'QA / QC Department',
	[DesignationNameEnum.FINANCE_ACCOUNTS]: 'Finance / Accounts',
	[DesignationNameEnum.OPERATIONS]: 'Operations',
};

export enum DesignationLevelEnum {
	L1 = 'L1',
	L2 = 'L2',
	L3 = 'L3',
	L4 = 'L4',
	L5 = 'L5',
	L6 = 'L6',
	L7 = 'L7',
	EXT = 'EXT',
}
