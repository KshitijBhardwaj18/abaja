'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { GRN_REASONS } from '@repo/constants';
import { type CreateGrnInput, CreateGrnSchema } from '@repo/schemas';
import type { PurchaseOrderType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Textarea } from '@repo/ui/components/textarea';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useCreateGrnMutation } from '@/queries';

interface AmendGrnModalProps {
	open: boolean;
	onClose: () => void;
	po: PurchaseOrderType;
}

export function AmendGrnModal({ open, onClose, po }: AmendGrnModalProps) {
	const mutation = useCreateGrnMutation(po.id, po.requisitionId);

	const form = useForm<CreateGrnInput>({
		resolver: zodResolver(CreateGrnSchema),
		defaultValues: {
			reason: undefined,
			otherReason: '',
			note: '',
			lines: (po.polines ?? []).map((l) => ({
				poLineItemId: l.id,
				receivedQty: Number(l.quantity),
			})),
		},
	});

	const { fields } = useFieldArray({ control: form.control, name: 'lines' });
	const watchedReason = form.watch('reason');

	// Sync quantities from latest po data whenever modal opens
	useEffect(() => {
		if (open) {
			form.reset({
				reason: undefined,
				otherReason: '',
				note: '',
				lines: (po.polines ?? []).map((l) => ({
					poLineItemId: l.id,
					receivedQty: Number(l.quantity),
				})),
			});
		}
	}, [open, po.polines, form]);

	function handleClose() {
		form.reset();
		onClose();
	}

	async function handleSubmit(data: CreateGrnInput) {
		await mutation.mutateAsync({
			reason: data.reason,
			otherReason: data.reason === 'OTHER' ? data.otherReason : undefined,
			note: data.note || undefined,
			lines: data.lines,
		});
		handleClose();
	}

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-lg'>
				<DialogHeader>
					<DialogTitle>Record amendment (per GRN)</DialogTitle>
					<DialogDescription>
						Adjust received quantities; the change is saved as a new timestamped
						revision of the PO.
					</DialogDescription>
				</DialogHeader>

				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className='space-y-4 py-2'
					>
						{/* Line items */}
						<div className='space-y-3'>
							{fields.map((field, index) => {
								const line = po.polines?.[index];
								return (
									<div
										key={field.id}
										className='flex items-center justify-between gap-4'
									>
										<span className='text-sm flex-1'>
											{line?.productName ?? ''}
										</span>
										<div className='flex items-center gap-2 shrink-0'>
											<FormField
												control={form.control}
												name={`lines.${index}.receivedQty`}
												render={({ field: f }) => (
													<FormItem>
														<FormControl>
															<Input
																type='number'
																min={0}
																className='w-24 text-right'
																{...f}
																onChange={(e) =>
																	f.onChange(Number(e.target.value))
																}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											<span className='text-sm text-muted-foreground w-10'>
												{line?.requisitionLine?.uom ?? ''}
											</span>
										</div>
									</div>
								);
							})}
						</div>

						{/* Reason */}
						<FormField
							control={form.control}
							name='reason'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Reason</FormLabel>
									<Select
										value={field.value ?? ''}
										onValueChange={(v) => {
											field.onChange(v);
											if (v !== 'OTHER') form.setValue('otherReason', '');
										}}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder='Select reason' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{GRN_REASONS.map((r) => (
												<SelectItem key={r.value} value={r.value}>
													{r.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Other reason */}
						{watchedReason === 'OTHER' && (
							<FormField
								control={form.control}
								name='otherReason'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											Please specify <span className='text-destructive'>*</span>
										</FormLabel>
										<FormControl>
											<Input placeholder='Describe the reason...' {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						{/* Note */}
						<FormField
							control={form.control}
							name='note'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Note</FormLabel>
									<FormControl>
										<Textarea
											placeholder='e.g. GRN-25-0012 - received 80 of 100'
											rows={3}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<DialogFooter>
							<Button
								type='button'
								variant='outline'
								onClick={handleClose}
								disabled={mutation.isPending}
							>
								Cancel
							</Button>
							<Button type='submit' disabled={mutation.isPending}>
								{mutation.isPending ? (
									<Loader2 className='size-4 animate-spin mr-1' />
								) : null}
								Save amendment
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
