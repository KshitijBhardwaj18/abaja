'use client';

import { PERMISSIONS } from '@repo/constants';
import { DesignationNameEnum } from '@repo/enums';
import type { CreateSupplierInvoiceInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { FormControl, FormField, FormItem } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { hasAnyPermission } from '@repo/utils';
import { CreditCard, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import { toast } from 'sonner';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { StatusPill } from '@/components/shared/status-pill';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCurrenciesQuery,
	useDeletePaymentAttachmentMutation,
	useUploadPaymentAttachmentMutation,
} from '@/queries';
import { BILLING_STATUS_CONFIG } from '../../billing-status-config';
import { getPaymentLogColumns } from './payment-log-columns';

interface PaymentSectionProps {
	form: UseFormReturn<CreateSupplierInvoiceInput>;
	totalWithVatRo: number;
}

// OMR is the default currency for every new payment row (see
// handleAddPayment below) - keep it resolvable even before the real currency
// list has loaded, so the Select never renders blank for the default value.
const FALLBACK_CURRENCY_OPTIONS = [{ value: 'OMR', label: 'OMR' }];

function round2(value: number) {
	return Math.round(value * 100) / 100;
}

export function PaymentSection({ form, totalWithVatRo }: PaymentSectionProps) {
	const user = useAuth();
	const { data: currencies } = useCurrenciesQuery();
	const currencyOptions = useMemo(() => {
		const opts = (currencies ?? []).map((c) => ({
			value: c.isoCode,
			label: c.isoCode,
		}));
		return opts.length > 0 ? opts : FALLBACK_CURRENCY_OPTIONS;
	}, [currencies]);
	const isPurchaseHead =
		user?.designation?.name === DesignationNameEnum.PURCHASE_HEAD;
	// The handler logs the expected schedule (currency, amount, due date)
	// when raising the invoice; only Accounts (who actually receives/
	// reconciles the payment) confirms when it was actually paid. Purchase
	// Head oversees both sides and can edit everything.
	const canEditScheduleFields =
		hasAnyPermission(user.permissions, PERMISSIONS.BILLING_CLOSE.value) ||
		isPurchaseHead;
	const canEditPaidDate =
		hasAnyPermission(
			user.permissions,
			PERMISSIONS.BILLING_ACCOUNTS_CLOSE.value
		) || isPurchaseHead;

	const { fields, append, remove, update } = useFieldArray({
		control: form.control,
		name: 'payments',
	});
	const [removeIndex, setRemoveIndex] = useState<number | null>(null);

	const finalPayableRo = form.watch('finalPayableRo') ?? totalWithVatRo;
	const dueDate = form.watch('dueDate');
	const exchangeRate = form.watch('exchangeRate') ?? 1;
	const payments = form.watch('payments') ?? [];

	// In edit mode, finalPayableRo starts pre-filled with the invoice's
	// stored value (so a manual override survives across edits) rather than
	// undefined, which means the field's own `?? totalWithVatRo` fallback
	// below never kicks in. Without this, changing the amount/exchange
	// rate/VAT rate recomputes totalWithVatRo but leaves Final Payable - and
	// therefore the persisted payment status - silently pinned to the old
	// total. This re-syncs it to the live total on every recompute, unless
	// the user has directly edited the field themselves.
	const userEditedFinalPayable = useRef(false);
	const isFirstTotalSync = useRef(true);
	useEffect(() => {
		if (isFirstTotalSync.current) {
			isFirstTotalSync.current = false;
			return;
		}
		if (!userEditedFinalPayable.current) {
			form.setValue('finalPayableRo', totalWithVatRo, { shouldDirty: true });
		}
	}, [totalWithVatRo, form]);

	// Every logged row counts against the final payable as soon as it's
	// entered - "Open" vs "Paid" tracks whether it's been settled, not
	// whether it's been committed against the balance. Payments don't carry
	// their own exchange rate: OMR is the same currency as RO (1:1), any
	// other currency (USD) uses the invoice's own exchange rate - matching
	// the backend's computeStatus so this preview doesn't disagree with what
	// gets saved.
	const paidSoFarRo = useMemo(
		() =>
			round2(
				payments.reduce((sum, p) => {
					const rate = p.currency === 'OMR' ? 1 : exchangeRate;
					return sum + (p.amount || 0) * rate;
				}, 0)
			),
		[payments, exchangeRate]
	);
	const pendingRo = Math.max(finalPayableRo - paidSoFarRo, 0);
	const isOverdue = !!dueDate && new Date(dueDate) < new Date();

	const status =
		paidSoFarRo <= 0
			? isOverdue
				? 'OVERDUE'
				: 'PAYMENT_PENDING'
			: pendingRo <= 0
				? 'FULLY_PAID'
				: isOverdue
					? 'OVERDUE'
					: 'PARTIALLY_PAID';
	const statusCfg = BILLING_STATUS_CONFIG[status];

	const handleAddPayment = () => {
		append({
			currency: 'OMR',
			amount: 0,
			dueDate: dueDate || '',
			paidDate: null,
			status: 'OPEN',
		});
	};

	const updateRow = useCallback(
		(
			index: number,
			field: 'currency' | 'amount' | 'dueDate' | 'paidDate' | 'status',
			value: string | number | null
		) => {
			const current = form.getValues('payments') ?? [];
			const row = current[index];
			if (!row) return;

			update(index, { ...row, [field]: value });
		},
		[form, update]
	);

	// A payment row only gets a real database id (see invoice-form-defaults.ts)
	// once it's been saved on the invoice at least once. useFieldArray's own
	// `id` (what shows up as row.original.id in the table) is always its own
	// internally-generated key, never the real one, even for rows that already
	// have a database id - so the real id has to be read off the form's raw
	// values by index instead.
	// Attaching a receipt is restricted to the same persona as confirming
	// paid date - Accounts (who actually handles the payment) or Purchase
	// Head, not the Handler who only logs the expected schedule.
	const canAttach = useCallback(
		(index: number) =>
			canEditPaidDate && !!form.getValues(`payments.${index}.id`),
		[form, canEditPaidDate]
	);

	const [attachingIndex, setAttachingIndex] = useState<number | null>(null);
	const uploadAttachmentMutation = useUploadPaymentAttachmentMutation();
	const deleteAttachmentMutation = useDeletePaymentAttachmentMutation();

	const handleAttach = useCallback(
		async (index: number, file: File) => {
			const current = form.getValues('payments') ?? [];
			const row = current[index];
			const paymentId = row?.id;
			if (!paymentId) return;

			setAttachingIndex(index);
			try {
				const { url, meta } = await uploadAttachmentMutation.mutateAsync({
					paymentId,
					file,
				});
				update(index, { ...row, attachmentUrl: url, attachmentMeta: meta });
			} catch {
				// toast already shown by the mutation's onError
			} finally {
				setAttachingIndex(null);
			}
		},
		[uploadAttachmentMutation, form, update]
	);

	const handleRemoveAttachment = useCallback(
		async (index: number) => {
			const current = form.getValues('payments') ?? [];
			const row = current[index];
			const paymentId = row?.id;
			if (!paymentId) return;

			setAttachingIndex(index);
			try {
				await deleteAttachmentMutation.mutateAsync({ paymentId });
				update(index, {
					...row,
					attachmentUrl: null,
					attachmentMeta: null,
				});
			} catch {
				// toast already shown by the mutation's onError
			} finally {
				setAttachingIndex(null);
			}
		},
		[deleteAttachmentMutation, form, update]
	);

	const columns = useMemo(
		() =>
			getPaymentLogColumns({
				onUpdate: updateRow,
				onRemove: setRemoveIndex,
				currencyOptions,
				canEditPaidDate,
				canEditScheduleFields,
				canAttach,
				isAttaching: (index) => attachingIndex === index,
				onAttach: handleAttach,
				onRemoveAttachment: handleRemoveAttachment,
			}),
		[
			updateRow,
			canEditPaidDate,
			canEditScheduleFields,
			currencyOptions,
			canAttach,
			attachingIndex,
			handleAttach,
			handleRemoveAttachment,
		]
	);

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3! flex flex-row items-center justify-between'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<CreditCard className='size-5 text-primary' />
					Payment
					<StatusPill
						label={statusCfg.label}
						dot={statusCfg.color}
						bg={statusCfg.bg}
						border={statusCfg.border}
					/>
				</CardTitle>
				<Button
					type='button'
					variant='outline'
					size='sm'
					onClick={handleAddPayment}
				>
					<Plus className='size-4 mr-1.5' />
					Add payment
				</Button>
			</CardHeader>
			<CardContent className='p-5 space-y-5'>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					<div>
						<p className='text-sm font-medium mb-1.5'>Paid so far (RO)</p>
						<Input value={`RO ${paidSoFarRo.toFixed(3)}`} disabled />
					</div>
					<div>
						<p className='text-sm font-medium mb-1.5'>Pending (RO)</p>
						<Input
							value={`RO ${pendingRo.toFixed(3)}`}
							disabled
							className={pendingRo > 0 ? 'text-red-600 dark:text-red-400' : ''}
						/>
					</div>
					<FormField
						control={form.control}
						name='finalPayableRo'
						render={({ field }) => (
							<FormItem>
								<Label>Final payable (RO)</Label>
								<FormControl>
									<Input
										type='number'
										step='0.01'
										min='0'
										value={field.value ?? totalWithVatRo}
										onChange={(e) => {
											userEditedFinalPayable.current = true;
											const requested = Math.max(
												0,
												round2(Number(e.target.value) || 0)
											);
											if (requested < paidSoFarRo) {
												toast.error(
													`Final payable can't be less than the RO ${paidSoFarRo.toFixed(3)} already logged.`
												);
												field.onChange(paidSoFarRo);
												return;
											}
											field.onChange(requested);
										}}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				</div>

				<FormField
					control={form.control}
					name='remark'
					render={({ field }) => (
						<FormItem>
							<Label>Remark / notes</Label>
							<FormControl>
								<Input
									placeholder='Optional note about this payment / adjustment'
									{...field}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<div>
					<p className='text-sm font-medium mb-1.5'>Payment log</p>
					{fields.length === 0 ? (
						<div className='rounded-md border border-dashed px-4 py-6 text-center text-sm text-muted-foreground'>
							No payments logged yet. Add advances or part-payments as they
							happen.
						</div>
					) : (
						<PaginatedTable
							data={fields}
							columns={columns}
							isLoading={false}
							page={1}
							totalCount={fields.length}
							pageSize={fields.length || 10}
							onPageChange={() => {}}
							emptyMessage='No payments logged.'
							stickyLastColumn={false}
							hidePagination
							getRowId={(row) => row.id}
						/>
					)}
				</div>
			</CardContent>

			<ConfirmDialog
				open={removeIndex !== null}
				onOpenChange={(open) => {
					if (!open) setRemoveIndex(null);
				}}
				title='Delete payment'
				description='Are you sure you want to delete this logged payment? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={false}
				onConfirm={() => {
					if (removeIndex !== null) {
						remove(removeIndex);
					}
					setRemoveIndex(null);
				}}
			/>
		</Card>
	);
}
