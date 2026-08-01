import { PERMISSIONS } from '@repo/constants';
import { hasAnyPermission } from '@repo/utils';

interface InvoiceCloseFields {
	handlerClosedAt: Date | string | null;
	accountsClosedAt: Date | string | null;
}

export interface InvoiceCloseState {
	/** Whether this invoice is read-only (and reopenable) for the current viewer. */
	closedForViewer: boolean;
	label: 'Closed' | 'Handler closed' | 'Accounts closed' | null;
}

// Single source of truth for "which persona(s) does this viewer act as" -
// every component that needs to know whether a viewer represents the
// Handler side, the Accounts side, or both, should call this instead of
// re-deriving it from raw permission checks.
export function getInvoicePersona(userPermissions: string[]): {
	isHandlerPersona: boolean;
	isAccountsPersona: boolean;
} {
	return {
		isHandlerPersona: hasAnyPermission(
			userPermissions,
			PERMISSIONS.BILLING_CLOSE.value
		),
		isAccountsPersona: hasAnyPermission(
			userPermissions,
			PERMISSIONS.BILLING_ACCOUNTS_CLOSE.value
		),
	};
}

// Closing is per-persona: the Handler closing their side only locks the
// invoice (and offers Reopen) for Handler-side viewers, not for Accounts,
// and vice versa. A viewer holding both close permissions (e.g. Purchase
// Head) is locked out once whichever side(s) they represent are closed.
// A viewer with neither close permission falls back to the invoice being
// fully closed, since they aren't a defined persona in this workflow.
export function getInvoiceCloseState(
	invoice: InvoiceCloseFields,
	userPermissions: string[]
): InvoiceCloseState {
	const { isHandlerPersona, isAccountsPersona } =
		getInvoicePersona(userPermissions);

	const handlerClosed = !!invoice.handlerClosedAt;
	const accountsClosed = !!invoice.accountsClosedAt;

	if (!isHandlerPersona && !isAccountsPersona) {
		const fullyClosed = handlerClosed && accountsClosed;
		return {
			closedForViewer: fullyClosed,
			label: fullyClosed ? 'Closed' : null,
		};
	}

	const closedAsHandler = isHandlerPersona && handlerClosed;
	const closedAsAccounts = isAccountsPersona && accountsClosed;

	if (closedAsHandler && closedAsAccounts) {
		return { closedForViewer: true, label: 'Closed' };
	}
	if (closedAsHandler) {
		return { closedForViewer: true, label: 'Handler closed' };
	}
	if (closedAsAccounts) {
		return { closedForViewer: true, label: 'Accounts closed' };
	}
	return { closedForViewer: false, label: null };
}
