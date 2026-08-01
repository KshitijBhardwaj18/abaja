'use client';

import type { InboxTag } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import {
	ChevronLeft,
	ChevronRight,
	Inbox as InboxIcon,
	Search,
	Send,
} from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import {
	useInboxHandlersQuery,
	useInboxListQuery,
	useSentListQuery,
	useSuppliersQuery,
} from '@/queries';
import {
	dayEndISO,
	dayStartISO,
	parseCsvParam,
	parseDateParam,
	toDateParam,
} from './filters';
import { InboxDatePicker } from './InboxDatePicker';
import { InboxRow } from './InboxRow';
import { MultiSelectCombobox } from './MultiSelectCombobox';
import { SentRow } from './SentRow';
import { INBOX_CHIP_ORDER, INBOX_TAG_CONFIG } from './tag-config';

type Box = 'inbox' | 'sent';

const LIMIT = 50;

export function InboxComponent() {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const box = (searchParams.get('box') as Box) || 'inbox';
	const tag = (searchParams.get('tag') as InboxTag) || 'ALL';
	const supplierIds = parseCsvParam(searchParams.get('supplier'));
	const handlerIds = parseCsvParam(searchParams.get('handler'));
	const dateFrom = searchParams.get('from') || undefined;
	const dateTo = searchParams.get('to') || undefined;
	const page = Math.max(1, Number(searchParams.get('page') || 1));
	const urlSearch = searchParams.get('q') || '';
	const requisitionId = searchParams.get('requisitionId') || undefined;

	const setParams = (updates: Record<string, string | undefined>) => {
		const next = new URLSearchParams(searchParams.toString());
		for (const [key, value] of Object.entries(updates)) {
			if (value === undefined || value === '') next.delete(key);
			else next.set(key, value);
		}
		if (!('page' in updates)) next.delete('page');
		router.replace(`${pathname}?${next.toString()}`);
	};

	const setMulti = (key: string, values: string[]) => {
		const next = new URLSearchParams(searchParams.toString());
		if (values.length) next.set(key, values.join(','));
		else next.delete(key);
		next.delete('page');
		router.replace(`${pathname}?${next.toString()}`);
	};

	const [searchInput, setSearchInput] = useState(urlSearch);
	const [debouncedSearch] = useDebounce(searchInput, 400);
	// biome-ignore lint/correctness/useExhaustiveDependencies: sync the URL only when the debounced search value changes
	useEffect(() => {
		if (debouncedSearch !== urlSearch) {
			setParams({ q: debouncedSearch || undefined });
		}
	}, [debouncedSearch]);

	const params = {
		page,
		limit: LIMIT,
		search: debouncedSearch.trim() || undefined,
		tag: box === 'inbox' && tag !== 'ALL' ? tag : undefined,
		requisitionId,
		supplierIds: supplierIds.length ? supplierIds : undefined,
		handlerIds: handlerIds.length ? handlerIds : undefined,
		dateFrom: dateFrom ? dayStartISO(dateFrom) : undefined,
		dateTo: dateTo ? dayEndISO(dateTo) : undefined,
	};

	const inbox = useInboxListQuery(params, box === 'inbox');
	const sent = useSentListQuery(params, box === 'sent');
	const handlers = useInboxHandlersQuery();

	const [supplierOpen, setSupplierOpen] = useState(false);
	const [supplierSearch, setSupplierSearch] = useState('');
	const [debouncedSupplierSearch] = useDebounce(supplierSearch, 300);
	const suppliers = useSuppliersQuery(
		{ search: debouncedSupplierSearch || undefined, limit: 20 },
		supplierOpen
	);

	const isLoading = box === 'inbox' ? inbox.isLoading : sent.isLoading;
	const totalCount =
		(box === 'inbox' ? inbox.data?.totalCount : sent.data?.totalCount) ?? 0;
	const counts = inbox.data?.counts;
	const pageCount = Math.max(1, Math.ceil(totalCount / LIMIT));
	const rangeFrom = totalCount === 0 ? 0 : (page - 1) * LIMIT + 1;
	const rangeTo = Math.min(page * LIMIT, totalCount);

	const handlerOptions = useMemo(
		() => (handlers.data ?? []).map((h) => ({ label: h.name, value: h.id })),
		[handlers.data]
	);

	const supplierOptions = useMemo(
		() =>
			(suppliers.data?.data ?? []).map((s) => ({ label: s.name, value: s.id })),
		[suppliers.data]
	);

	const dateValue: DateRange | undefined = dateFrom
		? {
				from: parseDateParam(dateFrom),
				to: dateTo ? parseDateParam(dateTo) : undefined,
			}
		: undefined;

	const chipCount = (t: InboxTag) => counts?.[t] ?? 0;

	return (
		<>
			<PageHeader breadcrumbs={['Inbox']} />
			<div className='flex flex-1 min-w-0 flex-col overflow-hidden'>
				{requisitionId && (
					<div className='flex items-center gap-2 px-4 pt-2.5'>
						<span className='inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground'>
							Filtered to this requisition
							<button
								type='button'
								onClick={() => setParams({ requisitionId: undefined })}
								className='text-muted-foreground hover:text-foreground'
							>
								×
							</button>
						</span>
					</div>
				)}
				<div className='flex items-center gap-3 px-4 py-2.5'>
					<div className='flex items-center rounded-lg bg-muted p-0.5'>
						<SegButton
							active={box === 'inbox'}
							onClick={() => setParams({ box: undefined, tag: undefined })}
							icon={<InboxIcon className='size-4' />}
							label='Inbox'
						/>
						<SegButton
							active={box === 'sent'}
							onClick={() => setParams({ box: 'sent', tag: undefined })}
							icon={<Send className='size-4' />}
							label='Sent'
						/>
					</div>

					<div className='relative flex-1'>
						<Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
						<Input
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
							placeholder='Search RFQ, supplier, subject, body…'
							className='h-9 rounded-md pl-9'
						/>
					</div>

					<div className='w-44'>
						<MultiSelectCombobox
							options={handlerOptions}
							selected={handlerIds}
							onChange={(ids) => setMulti('handler', ids)}
							allLabel='All handlers'
							countNoun='handler'
							searchPlaceholder='Search handlers…'
							isLoading={handlers.isLoading}
						/>
					</div>

					<div className='w-44'>
						<MultiSelectCombobox
							options={supplierOptions}
							selected={supplierIds}
							onChange={(ids) => setMulti('supplier', ids)}
							allLabel='All suppliers'
							countNoun='supplier'
							searchPlaceholder='Search suppliers…'
							isLoading={suppliers.isLoading}
							searchValue={supplierSearch}
							onSearchChange={setSupplierSearch}
							onOpenChange={setSupplierOpen}
						/>
					</div>

					<InboxDatePicker
						value={dateValue}
						onChange={(range) =>
							setParams({
								from: range?.from ? toDateParam(range.from) : undefined,
								to: range?.to ? toDateParam(range.to) : undefined,
							})
						}
					/>

					<div className='hidden shrink-0 items-center gap-1 text-sm text-muted-foreground sm:flex'>
						<span className='whitespace-nowrap'>
							{rangeFrom}
							{rangeTo > rangeFrom ? `–${rangeTo}` : ''} of {totalCount}
						</span>
						{pageCount > 1 && (
							<>
								<Button
									variant='ghost'
									size='icon'
									className='size-8'
									disabled={page <= 1}
									onClick={() => setParams({ page: String(page - 1) })}
									title='Newer'
								>
									<ChevronLeft className='size-4' />
								</Button>
								<Button
									variant='ghost'
									size='icon'
									className='size-8'
									disabled={page >= pageCount}
									onClick={() => setParams({ page: String(page + 1) })}
									title='Older'
								>
									<ChevronRight className='size-4' />
								</Button>
							</>
						)}
					</div>
				</div>

				{box === 'inbox' && (
					<div className='flex flex-wrap items-center gap-2 border-b px-4 py-2'>
						<Chip
							label='All'
							count={chipCount('ALL')}
							active={tag === 'ALL'}
							onClick={() => setParams({ tag: undefined })}
						/>
						{INBOX_CHIP_ORDER.map((t) => (
							<Chip
								key={t}
								label={INBOX_TAG_CONFIG[t].label}
								count={chipCount(t)}
								active={tag === t}
								onClick={() => setParams({ tag: t })}
							/>
						))}
					</div>
				)}

				<div className='min-h-0 flex-1 overflow-y-auto'>
					{isLoading ? (
						<div className='p-8 text-center text-sm text-muted-foreground'>
							Loading…
						</div>
					) : totalCount === 0 ? (
						<div className='p-12 text-center text-sm text-muted-foreground'>
							No emails found.
						</div>
					) : (
						<div className='divide-y divide-border/60'>
							{box === 'inbox'
								? inbox.data?.data.map((email) => (
										<InboxRow key={email.id} email={email} />
									))
								: sent.data?.data.map((email) => (
										<SentRow key={email.id} email={email} />
									))}
						</div>
					)}
				</div>
			</div>
		</>
	);
}

function SegButton({
	active,
	onClick,
	icon,
	label,
}: {
	active: boolean;
	onClick: () => void;
	icon: React.ReactNode;
	label: string;
}) {
	return (
		<button
			type='button'
			onClick={onClick}
			className={cn(
				'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
				active
					? 'bg-background text-foreground shadow-sm'
					: 'text-muted-foreground hover:text-foreground'
			)}
		>
			{icon}
			{label}
		</button>
	);
}

function Chip({
	label,
	count,
	active,
	onClick,
}: {
	label: string;
	count: number;
	active: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type='button'
			onClick={onClick}
			className={cn(
				'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
				active
					? 'border-foreground bg-foreground text-background'
					: 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
			)}
		>
			{label}
			{count > 0 && <span className='ml-1.5 opacity-70'>{count}</span>}
		</button>
	);
}
