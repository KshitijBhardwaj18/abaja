export enum FreightRequestStatusEnum {
	NOT_SENT = 'NOT_SENT',
	RFQ_SENT = 'RFQ_SENT',
	PO_ISSUED = 'PO_ISSUED',
	IN_TRANSIT = 'IN_TRANSIT',
	DELIVERED = 'DELIVERED',
	CANCELLED = 'CANCELLED',
}

export enum FreightRequestSupplierStatusEnum {
	DRAFT = 'DRAFT',
	INVITED = 'INVITED',
	QUOTE_DRAFTED = 'QUOTE_DRAFTED',
	RESPONDED = 'RESPONDED',
	DECLINED = 'DECLINED',
}

export enum FreightPurchaseOrderStatusEnum {
	DRAFT = 'DRAFT',
	PENDING_PH = 'PENDING_PH',
	RETURNED_BY_PH = 'RETURNED_BY_PH',
	APPROVED = 'APPROVED',
	SENT = 'SENT',
	ACKNOWLEDGED = 'ACKNOWLEDGED',
	CANCELLED = 'CANCELLED',
}

export enum FreightPoActionEnum {
	SUBMIT = 'submit',
	RESUBMIT = 'resubmit',
	APPROVE = 'approve',
	RETURN = 'return',
	SEND = 'send',
	ACKNOWLEDGE = 'acknowledge',
}
