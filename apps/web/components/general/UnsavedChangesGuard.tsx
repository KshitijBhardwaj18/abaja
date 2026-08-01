'use client';

import { useNavigationGuard } from 'next-navigation-guard';
import {
	consumeNavigationGuardBypass,
	useUnsavedChangesConfirm,
} from '@/hooks/useUnsavedChangesConfirm';

interface UnsavedChangesGuardProps {
	// Typically `form.formState.isDirty` - guard only kicks in while true.
	when: boolean;
}

/**
 * Drop this anywhere inside a form page/component to block in-app navigation
 * (sidebar links, router.push/replace) while the form has unsaved changes,
 * prompting the user to confirm before discarding.
 *
 * Note: this only covers push/replace/refresh - router.back() (e.g. a form
 * page's "back" arrow) isn't intercepted by next-navigation-guard, so that
 * needs FormPageHeader's separate `isDirty` prop instead.
 */
export function UnsavedChangesGuard({ when }: UnsavedChangesGuardProps) {
	const { confirmLeave, dialog } = useUnsavedChangesConfirm();

	useNavigationGuard({
		enabled: when,
		confirm: () => {
			if (consumeNavigationGuardBypass()) return true;
			return confirmLeave();
		},
	});

	return dialog;
}
