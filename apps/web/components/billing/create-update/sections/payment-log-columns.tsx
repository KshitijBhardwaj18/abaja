'use client';

import type { CreateSupplierInvoiceInput } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import type { CellContext, ColumnDef } from '@tanstack/react-table';
import { CircleCheck, Loader2, Paperclip, Trash2, X } from 'lucide-react';
import { useRef } from 'react';

type PaymentRow = NonNullable<
	CreateSupplierInvoiceInput['payments']
>[number] & {
	id: string;
};
type PaymentRowField =
	| 'currency'
	| 'amount'
	| 'dueDate'
	| 'paidDate'
	| 'status';

interface PaymentLogColumnOptions {
	onUpdate: (
		index: number,
		field: PaymentRowField,
		value: string | number | null
	) => void;
	onRemove: (index: number) => void;
	currencyOptions: { value: string; label: string }[];
	// The handler logs the expected schedule (currency, amount, due date)
	// when raising the invoice - read-only for everyone else. Only Accounts
	// (who actually receives/reconciles the payment) and the Purchase Head
	// can confirm when it was actually paid.
	canEditPaidDate: boolean;
	canEditScheduleFields: boolean;
	// A payment row only has a real database id once the invoice has been
	// saved at least once - attaching a file needs a real row to attach it
	// to. Keyed by row index, not id: react-hook-form's useFieldArray always
	// overwrites each row's `id` with its own internally-generated key for
	// React's benefit, even when the underlying data already has a real one,
	// so `row.original.id` here is never the actual database id - the caller
	// resolves that itself from the form's raw values.
	canAttach: (index: number) => boolean;
	isAttaching: (index: number) => boolean;
	onAttach: (index: number, file: File) => void;
	onRemoveAttachment: (index: number) => void;
}

function AttachmentCell({
	row,
	canAttach,
	isAttaching,
	onAttach,
	onRemoveAttachment,
}: CellContext<PaymentRow, unknown> & {
	canAttach: (index: number) => boolean;
	isAttaching: (index: number) => boolean;
	onAttach: (index: number, file: File) => void;
	onRemoveAttachment: (index: number) => void;
}) {
	const inputRef = useRef<HTMLInputElement>(null);
	const attachmentUrl = row.original.attachmentUrl;
	const attachmentName = row.original.attachmentMeta?.name ?? 'Attachment';
	const uploading = isAttaching(row.index);

	if (attachmentUrl) {
		return (
			<div className='flex items-center gap-1'>
				<a
					href={attachmentUrl}
					target='_blank'
					rel='noopener noreferrer'
					className='flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground'
				>
					<Paperclip className='size-3.5 shrink-0' />
					<span className='truncate max-w-[100px]'>{attachmentName}</span>
				</a>
				{canAttach(row.index) && (
					<Button
						type='button'
						variant='ghost'
						size='icon'
						className='size-6 text-muted-foreground hover:text-destructive'
						onClick={() => onRemoveAttachment(row.index)}
					>
						<X className='size-3.5' />
					</Button>
				)}
			</div>
		);
	}

	const disabled = !canAttach(row.index) || uploading;
	const button = (
		<Button
			type='button'
			variant='ghost'
			size='sm'
			disabled={disabled}
			className='text-muted-foreground'
			onClick={() => inputRef.current?.click()}
		>
			{uploading ? (
				<Loader2 className='size-3.5 mr-1.5 animate-spin' />
			) : (
				<Paperclip className='size-3.5 mr-1.5' />
			)}
			Attach
		</Button>
	);

	return (
		<>
			<input
				ref={inputRef}
				type='file'
				accept='image/*,.pdf'
				className='hidden'
				onChange={(e) => {
					const file = e.target.files?.[0];
					if (file) onAttach(row.index, file);
					e.target.value = '';
				}}
			/>
			{!canAttach(row.index) ? (
				<Tooltip>
					<TooltipTrigger asChild>
						<span>{button}</span>
					</TooltipTrigger>
					<TooltipContent side='top'>
						Only Accounts or Purchase Head can attach a receipt, once this
						payment has been saved
					</TooltipContent>
				</Tooltip>
			) : (
				button
			)}
		</>
	);
}

export function getPaymentLogColumns({
	onUpdate,
	onRemove,
	currencyOptions,
	canEditPaidDate,
	canEditScheduleFields,
	canAttach,
	isAttaching,
	onAttach,
	onRemoveAttachment,
}: PaymentLogColumnOptions): ColumnDef<PaymentRow>[] {
	return [
		{
			id: 'index',
			header: '#',
			size: 40,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>{row.index + 1}</span>
			),
		},
		{
			id: 'currency',
			header: 'Currency',
			size: 100,
			cell: ({ row }) => (
				<Select
					value={row.original.currency}
					onValueChange={(v) => onUpdate(row.index, 'currency', v)}
					disabled={!canEditScheduleFields}
				>
					<SelectTrigger className='w-full'>
						<SelectValue placeholder='Currency' />
					</SelectTrigger>
					<SelectContent>
						{currencyOptions.map((opt) => (
							<SelectItem key={opt.value} value={opt.value}>
								{opt.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			),
		},
		{
			id: 'amount',
			header: 'Amount',
			size: 110,
			cell: ({ row }) => (
				<Input
					type='number'
					step='0.001'
					min='0'
					value={row.original.amount || ''}
					disabled={!canEditScheduleFields}
					onChange={(e) =>
						onUpdate(
							row.index,
							'amount',
							Math.max(0, Number(e.target.value) || 0)
						)
					}
				/>
			),
		},
		{
			id: 'dueDate',
			header: 'Due date',
			size: 150,
			cell: ({ row }) => (
				<Input
					type='date'
					value={row.original.dueDate}
					disabled={!canEditScheduleFields}
					onChange={(e) => onUpdate(row.index, 'dueDate', e.target.value)}
				/>
			),
		},
		{
			id: 'paidDate',
			header: 'Paid date',
			size: 150,
			cell: ({ row }) => (
				<Input
					type='date'
					value={row.original.paidDate ?? ''}
					disabled={!canEditPaidDate}
					onChange={(e) =>
						onUpdate(row.index, 'paidDate', e.target.value || null)
					}
				/>
			),
		},
		{
			id: 'attachment',
			header: 'Attachment',
			size: 150,
			cell: (props) => (
				<AttachmentCell
					{...props}
					canAttach={canAttach}
					isAttaching={isAttaching}
					onAttach={onAttach}
					onRemoveAttachment={onRemoveAttachment}
				/>
			),
		},
		{
			id: 'status',
			header: 'Status',
			size: 140,
			cell: ({ row }) => {
				if (row.original.status === 'PAID') {
					return (
						<Badge
							variant='outline'
							className='gap-1.5 rounded-full px-3 text-[13px] font-medium bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700'
						>
							<span className='inline-block size-2 rounded-full bg-green-500' />
							Paid
						</Badge>
					);
				}
				// Once Accounts (or the Purchase Head) has logged when this
				// payment was actually paid, offer to mark the row closed - once
				// closed, the "Paid" badge above is visible to everyone viewing
				// the invoice (Handler, Accounts, Purchase Head alike).
				if (row.original.paidDate && canEditPaidDate) {
					return (
						<Button
							type='button'
							variant='outline'
							size='sm'
							onClick={() => onUpdate(row.index, 'status', 'PAID')}
						>
							<CircleCheck className='size-3.5 mr-1.5' />
							Mark as closed
						</Button>
					);
				}
				return (
					<Badge
						variant='outline'
						className='gap-1.5 rounded-full px-3 text-[13px] font-medium bg-muted border-border'
					>
						<span className='inline-block size-2 rounded-full bg-gray-400' />
						Open
					</Badge>
				);
			},
		},
		{
			id: 'remove',
			header: '',
			size: 50,
			cell: ({ row }) => (
				<Button
					type='button'
					variant='ghost'
					size='icon'
					className='size-8 text-muted-foreground hover:text-destructive'
					onClick={() => onRemove(row.index)}
				>
					<Trash2 className='size-4' />
				</Button>
			),
		},
	];
}
