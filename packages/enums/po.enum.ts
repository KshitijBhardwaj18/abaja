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
	AIR = 'AIR',
	SEA = 'SEA',
	ROAD = 'ROAD',
	COURIER = 'COURIER',
}

export const MODE_OF_TRANSPORT_LABELS: Record<ModeOfTransportEnum, string> = {
	[ModeOfTransportEnum.AIR]: 'Air',
	[ModeOfTransportEnum.SEA]: 'Sea',
	[ModeOfTransportEnum.ROAD]: 'Road',
	[ModeOfTransportEnum.COURIER]: 'Courier',
};

export enum PurchaseTypeEnum {
	LOCAL = 'LOCAL',
	IMPORT = 'IMPORT',
}
