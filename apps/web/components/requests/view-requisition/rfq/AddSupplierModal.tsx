'use client';

import {
	COUNTRIES,
	SUPPLIER_STATUS_OPTIONS,
	SUPPLIER_TYPE_OPTIONS,
} from '@repo/constants';
import type {
	RfqLineItemType,
	RfqSupplierType,
	SupplierType,
	SupplierTypeEnum,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Loader2, Search, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDebounce } from 'use-debounce';
import {
	useAddDraftSuppliersMutation,
	useAllCategoriesQuery,
	useSuppliersQuery,
} from '@/queries';
import { NewSupplierForm } from './NewSupplierForm';
import { SupplierList } from './SupplierList';

interface AddSupplierModalProps {
	open: boolean;
	onClose: () => void;
	rfqId: string;
	requisitionId: string;
	lineItems: RfqLineItemType[];
	existingSuppliers: RfqSupplierType[];
}

export function AddSupplierModal({
	open,
	onClose,
	rfqId,
	requisitionId,
	lineItems,
	existingSuppliers,
}: AddSupplierModalProps) {
	const rfqCategoryId = useMemo(
		() => lineItems[0]?.item.category?.id ?? null,
		[lineItems]
	);

	// Filters
	const [search, setSearch] = useState('');
	const [categoryFilter, setCategoryFilter] = useState('__all__');
	const [typeFilter, setTypeFilter] = useState('__all__');
	const [statusFilter, setStatusFilter] = useState('ACTIVE');
	const [countryFilter, setCountryFilter] = useState('');
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [showNewForm, setShowNewForm] = useState(false);

	const [debouncedSearch] = useDebounce(search, 350);

	const { data, isLoading } = useSuppliersQuery(
		{
			search: debouncedSearch || undefined,
			categoryId: categoryFilter !== '__all__' ? categoryFilter : undefined,
			type:
				typeFilter !== '__all__' ? (typeFilter as SupplierTypeEnum) : undefined,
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

	const { data: allCategories = [] } = useAllCategoriesQuery();

	const countryOptions = useMemo(
		() => COUNTRIES.map((c) => ({ label: c.name, value: c.code })),
		[]
	);

	const addMutation = useAddDraftSuppliersMutation(requisitionId);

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
		await addMutation.mutateAsync({ rfqId, supplierIds: [...selected] });
		handleClose();
	}

	function handleClose() {
		setSearch('');
		setSelected(new Set());
		setCategoryFilter('__all__');
		setTypeFilter('__all__');
		setStatusFilter('ACTIVE');
		setCountryFilter('');
		setShowNewForm(false);
		onClose();
	}

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-2xl gap-0 p-0'>
				<DialogHeader className='px-6 pt-6 pb-4'>
					<DialogTitle>Add suppliers to sourcing</DialogTitle>
					<DialogDescription>
						Pick existing suppliers from the master data. Added suppliers are
						requested for every item by default — trim or remove them in the
						matrix.
					</DialogDescription>
				</DialogHeader>

				{/* Search */}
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

				{/* Filters */}
				<div className='px-6 pb-3 flex flex-wrap items-center gap-2'>
					<Select value={categoryFilter} onValueChange={setCategoryFilter}>
						<SelectTrigger className='w-44 h-9'>
							<SelectValue placeholder='Any category' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='__all__'>Any category</SelectItem>
							{allCategories.map((c) => (
								<SelectItem key={c.id} value={c.id}>
									{c.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select value={typeFilter} onValueChange={setTypeFilter}>
						<SelectTrigger className='w-40 h-9'>
							<SelectValue placeholder='Any type' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='__all__'>Any type</SelectItem>
							{SUPPLIER_TYPE_OPTIONS.map((t) => (
								<SelectItem key={t.value} value={t.value}>
									{t.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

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

				<SupplierList
					suppliers={suppliers}
					isLoading={isLoading}
					existingIds={existingIds}
					selected={selected}
					onToggle={toggleSupplier}
				/>

				{/* Inline new supplier form */}
				<div className='mx-6 mb-4'>
					{showNewForm ? (
						<NewSupplierForm
							defaultCategoryId={rfqCategoryId}
							onCreated={(id) => {
								setSelected((prev) => new Set([...prev, id]));
								setShowNewForm(false);
							}}
							onCancel={() => setShowNewForm(false)}
						/>
					) : (
						<Button
							variant='outline'
							className='w-full gap-2'
							onClick={() => setShowNewForm(true)}
						>
							<UserPlus className='size-4' />
							Add a new supplier
						</Button>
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
					<Button
						onClick={handleAdd}
						disabled={selected.size === 0 || addMutation.isPending}
						className='gap-1.5'
					>
						{addMutation.isPending ? (
							<Loader2 className='size-4 animate-spin' />
						) : (
							<UserPlus className='size-4' />
						)}
						{addMutation.isPending
							? 'Adding…'
							: selected.size > 0
								? `Add ${selected.size} supplier${selected.size > 1 ? 's' : ''}`
								: 'Add suppliers'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
