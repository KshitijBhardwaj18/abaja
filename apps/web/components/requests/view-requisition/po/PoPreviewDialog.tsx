'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import GlobalLoading from '@/app/loading';
import { usePurchaseOrderQuery } from '@/queries';
import { PoPreview } from './form/po-preview';

interface PoPreviewDialogProps {
	poId: string | null;
	onClose: () => void;
}

// Reuses the real PoPreview document (the same component the Requisition PO
// tab renders inline) inside a properly sized, scrollable Dialog - there was
// no modal wrapper for it anywhere before this, only the full-page view.
export function PoPreviewDialog({ poId, onClose }: PoPreviewDialogProps) {
	const { data: po, isLoading } = usePurchaseOrderQuery(poId ?? undefined);

	return (
		<Dialog open={!!poId} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
				<DialogHeader>
					<DialogTitle>
						{po ? `Purchase order ${po.poNumber}` : 'Purchase order'}
					</DialogTitle>
					<DialogDescription>
						On-platform document — the same preview issued to the supplier.
					</DialogDescription>
				</DialogHeader>
				{isLoading || !po ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<PoPreview po={po} />
				)}
			</DialogContent>
		</Dialog>
	);
}
