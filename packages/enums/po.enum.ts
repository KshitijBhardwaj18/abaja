export enum POStatusEnum {
	DRAFT = 'DRAFT',
	PENDING_PH = 'PENDING_PH',
	RETURNED_BY_PH = 'RETURNED_BY_PH',
	APPROVED = 'APPROVED',
	SENT = 'SENT',
	ACKNOWLEDGED = 'ACKNOWLEDGED',
	CANCELLED = 'CANCELLED',
}

export enum ModeOfTransportEnum {
	BY_AIR = 'BY_AIR',
	BY_SEA = 'BY_SEA',
	BY_ROAD = 'BY_ROAD',
	BY_COURIER = 'BY_COURIER',
}

export const MODE_OF_TRANSPORT_LABELS: Record<ModeOfTransportEnum, string> = {
	[ModeOfTransportEnum.BY_AIR]: 'By air',
	[ModeOfTransportEnum.BY_SEA]: 'By sea',
	[ModeOfTransportEnum.BY_ROAD]: 'By road',
	[ModeOfTransportEnum.BY_COURIER]: 'By courier',
};

export enum PurchaseTypeEnum {
	LOCAL = 'LOCAL',
	IMPORT = 'IMPORT',
}
