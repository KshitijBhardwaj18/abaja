'use client';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@repo/ui/components/alert-dialog';
import { useRef, useState } from 'react';

// One-shot escape hatch: call this right before a router.push/replace that's
// the direct result of a successful save, so UnsavedChangesGuard doesn't
// mistake "redirecting after saving" for "leaving without saving" - form
// dirty state is still true at that point since nothing resets it before the
// redirect fires.
let bypassNextNavigationGuard = false;

export function allowNextNavigation() {
	bypassNextNavigationGuard = true;
}

export function consumeNavigationGuardBypass(): boolean {
	if (bypassNextNavigationGuard) {
		bypassNextNavigationGuard = false;
		return true;
	}
	return false;
}

/**
 * Shared "Leave without saving?" confirmation - used both by
 * UnsavedChangesGuard (for router.push/replace, which the
 * next-navigation-guard library can intercept) and by FormPageHeader's back
 * button (router.back() is NOT intercepted by that library, so it needs its
 * own manual gate calling confirmLeave() before navigating).
 */
export function useUnsavedChangesConfirm() {
	const [open, setOpen] = useState(false);
	const resolveRef = useRef<((allow: boolean) => void) | null>(null);

	const confirmLeave = () =>
		new Promise<boolean>((resolve) => {
			resolveRef.current = resolve;
			setOpen(true);
		});

	const resolve = (allow: boolean) => {
		resolveRef.current?.(allow);
		resolveRef.current = null;
		setOpen(false);
	};

	const dialog = (
		<AlertDialog open={open} onOpenChange={(val) => !val && resolve(false)}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Leave without saving?</AlertDialogTitle>
					<AlertDialogDescription>
						Your progress on this form hasn't been saved and will be lost if you
						leave now.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel onClick={() => resolve(false)}>
						Keep editing
					</AlertDialogCancel>
					<AlertDialogAction
						onClick={() => resolve(true)}
						className='bg-destructive text-white hover:bg-destructive/90'
					>
						Leave & discard
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);

	return { confirmLeave, dialog };
}
