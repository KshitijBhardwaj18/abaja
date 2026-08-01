'use client';

import { COUNTRIES, SUPPLIER_STATUS_OPTIONS } from '@repo/constants';
import type {
	FreightRfqSupplierType,
	SupplierType,
	SupplierTypeEnum,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import { Combobox } from '@repo/ui/components/combobox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import { Input } from '@repo/ui/components/input';
import { ScrollArea } from '@repo/ui/components/scroll-area';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Check, Loader2, Search, Ship, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { NewSupplierForm } from '@/components/requests/view-requisition/rfq/NewSupplierForm';
import { useAddForwardersMutation, useSuppliersQuery } from '@/queries';

interface AddForwarderModalProps {
	open: boolean;
	onClose: () => void;
	freightRequestId: string;
	existingSuppliers: FreightRfqSupplierType[];
}

export function AddForwarderModal({
	open,
	onClose,
	freightRequestId,
	existingSuppliers,
}: AddForwarderModalProps) {
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ACTIVE');
	const [countryFilter, setCountryFilter] = useState('');
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [showNewForm, setShowNewForm] = useState(false);

	const [debouncedSearch] = useDebounce(search, 350);

	const { data, isLoading } = useSuppliersQuery(
		{
			search: debouncedSearch || undefined,
			type: 'CLEARING_AND_FREIGHT_FORWARDING' as SupplierTypeEnum,
			supplierStatus:
				statusFilter !== '__all__'
					? (statusFilter as 'ACTIVE' | 'INACTIVE')
					: undefined,
			country: countryFilter || undefined,
			limit: 100,
			page: 1,
		},
		open
	);

	const existingIds = useMemo(
		() => new Set(existingSuppliers.map((s) => s.supplier.id)),
		[existingSuppliers]
	);

	const suppliers: SupplierType[] = data?.data ?? [];

	const countryOptions = useMemo(
		() => COUNTRIES.map((c) => ({ label: c.name, value: c.code })),
		[]
	);

	const addMutation = useAddForwardersMutation(freightRequestId);

	function toggleSupplier(id: string) {
		setSelected((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	async function handleAdd() {
		if (selected.size === 0) return;
		await addMutation.mutateAsync([...selected]);
		handleClose();
	}

	function handleClose() {
		setSearch('');
		setSelected(new Set());
		setStatusFilter('ACTIVE');
		setCountryFilter('');
		setShowNewForm(false);
		onClose();
	}

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-2xl gap-0 p-0'>
				<DialogHeader className='px-6 pt-6 pb-4'>
					<DialogTitle>Add forwarders to sourcing</DialogTitle>
					<DialogDescription>
						Pick forwarders from the carrier master. Each added forwarder is
						invited to quote the whole shipment - remove them with the × in the
						matrix.
					</DialogDescription>
				</DialogHeader>

				<div className='px-6 pb-3'>
					<div className='relative'>
						<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
						<Input
							placeholder='Search name, code, country...'
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className='pl-9'
						/>
					</div>
				</div>

				<div className='px-6 pb-3 flex flex-wrap items-center gap-2'>
					<Select value={statusFilter} onValueChange={setStatusFilter}>
						<SelectTrigger className='w-32 h-9'>
							<SelectValue placeholder='Any status' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='__all__'>Any status</SelectItem>
							{SUPPLIER_STATUS_OPTIONS.map((s) => (
								<SelectItem key={s.value} value={s.value}>
									{s.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Combobox
						options={countryOptions}
						value={countryFilter || undefined}
						onValueChange={(v) =>
							setCountryFilter(v === countryFilter ? '' : v)
						}
						placeholder='Any country'
						searchPlaceholder='Search country...'
						emptyText='No country found.'
						className='w-44 h-9'
					/>
				</div>

				<ScrollArea className='mx-6 mb-3 rounded-lg border border-border/60 h-64'>
					{isLoading ? (
						<div className='flex items-center justify-center h-full py-10'>
							<Loader2 className='size-5 animate-spin text-muted-foreground' />
						</div>
					) : suppliers.length === 0 ? (
						<div className='flex items-center justify-center h-full py-10 text-sm text-muted-foreground'>
							No suppliers found.
						</div>
					) : (
						<div className='divide-y divide-border/60'>
							{suppliers.map((s) => {
								const alreadyAdded = existingIds.has(s.id);
								const isSelected = selected.has(s.id);
								return (
									<div
										key={s.id}
										className={`flex items-center gap-3 px-4 py-3 transition-colors ${
											alreadyAdded
												? 'opacity-50 cursor-not-allowed'
												: 'cursor-pointer hover:bg-muted/50'
										}`}
										onClick={() => !alreadyAdded && toggleSupplier(s.id)}
									>
										<Checkbox
											checked={alreadyAdded || isSelected}
											disabled={alreadyAdded}
											className='pointer-events-none shrink-0'
										/>
										<div className='flex-1 min-w-0'>
											<div className='flex items-center gap-2 flex-wrap'>
												<span className='text-sm font-semibold'>{s.name}</span>
												<span className='text-xs text-muted-foreground font-mono'>
													{s.code}
												</span>
											</div>
											<p className='text-xs text-muted-foreground mt-0.5'>
												{s.country &&
													(COUNTRIES.find((c) => c.code === s.country)?.name ??
														s.country)}
											</p>
										</div>
										{alreadyAdded && (
											<span className='text-xs text-muted-foreground flex items-center gap-1 shrink-0'>
												<Check className='size-3.5' />
												Added
											</span>
										)}
									</div>
								);
							})}
						</div>
					)}
				</ScrollArea>

				<div className='px-6 pb-3'>
					{!showNewForm ? (
						<Button
							variant='outline'
							className='w-full gap-1.5'
							onClick={() => setShowNewForm(true)}
						>
							<Ship className='size-4' />
							Add a new forwarder
						</Button>
					) : (
						<NewSupplierForm
							defaultCategoryId={null}
							defaultTypes={['CLEARING_AND_FREIGHT_FORWARDING']}
							onCreated={(supplierId) => {
								setSelected((prev) => new Set([...prev, supplierId]));
								setShowNewForm(false);
							}}
							onCancel={() => setShowNewForm(false)}
						/>
					)}
				</div>

				<DialogFooter className='px-6 pb-6 gap-2'>
					<Button
						variant='outline'
						onClick={handleClose}
						disabled={addMutation.isPending}
					>
						Cancel
					</Button>
					<LoadingButton
						onClick={handleAdd}
						isLoading={addMutation.isPending}
						disabled={selected.size === 0 || addMutation.isPending}
						className='text-white'
					>
						{!addMutation.isPending && <UserPlus className='size-4 mr-1.5' />}
						{selected.size > 0
							? `Add ${selected.size} forwarder${selected.size > 1 ? 's' : ''}`
							: 'Add forwarders'}
					</LoadingButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
