'use client';

import type { PurchaseOrderType } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@repo/ui/components/table';
import { Package } from 'lucide-react';
import { StatusPill } from '@/components/shared/status-pill';

interface PoGoodsReceiptCardProps {
	purchaseOrder: PurchaseOrderType;
}

// Received/Accepted/GRN no./GRN status are static placeholders for now - no
// GRN data is fetched here. Only Item and Ordered are real, from the PO's
// own line items.
export function PoGoodsReceiptCard({ purchaseOrder }: PoGoodsReceiptCardProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0 mx-6'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Package className='size-5 text-primary' />
					Goods receipt
				</CardTitle>
			</CardHeader>
			<CardContent className='p-0'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Item</TableHead>
							<TableHead className='text-right'>Ordered</TableHead>
							<TableHead className='text-right'>Received</TableHead>
							<TableHead className='text-right'>Accepted</TableHead>
							<TableHead>GRN no.</TableHead>
							<TableHead>GRN status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{purchaseOrder.polines.map((line) => (
							<TableRow key={line.id}>
								<TableCell>{line.productName}</TableCell>
								<TableCell className='text-right'>
									{Number(line.quantity)} {line.requisitionLine?.uom ?? ''}
								</TableCell>
								<TableCell className='text-right text-muted-foreground'>
									-
								</TableCell>
								<TableCell className='text-right text-muted-foreground'>
									-
								</TableCell>
								<TableCell className='text-muted-foreground'>-</TableCell>
								<TableCell>
									<StatusPill
										label='Awaiting receipt'
										dot='bg-gray-400'
										bg='bg-muted'
										border='border-border'
									/>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
