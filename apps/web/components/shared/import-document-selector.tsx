'use client';

import type { ImportDocumentItem } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from '@repo/ui/components/command';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { cn } from '@repo/ui/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ImportDocumentSelectorProps {
	documents: ImportDocumentItem[];
	value: string | null;
	onChange: (value: string | null) => void;
	hsCode?: string | null;
	disabled?: boolean;
}

function getDocLabel(doc: ImportDocumentItem) {
	return doc.type === 'PERMIT'
		? (doc.permitNumber ?? doc.itemDescription)
		: (doc.exemptionNumber ?? doc.itemDescription);
}

function getSubLabel(doc: ImportDocumentItem) {
	const name =
		doc.type === 'PERMIT'
			? (doc.tradeName ?? doc.itemDescription)
			: (doc.category ?? doc.itemDescription);
	const qty =
		doc.availableQty !== null && doc.availableQty !== undefined
			? `${Number(doc.availableQty).toLocaleString()}/${Number(doc.originalQty ?? 0).toLocaleString()} ${doc.availableUom ?? ''} left`
			: null;
	return [name, doc.organisation.name, qty].filter(Boolean).join(' · ');
}

export function ImportDocumentSelector({
	documents,
	value,
	onChange,
	hsCode,
	disabled,
}: ImportDocumentSelectorProps) {
	const [open, setOpen] = useState(false);

	const { matched, permits, exemptions } = useMemo(() => {
		const matched = hsCode ? documents.filter((d) => d.hsCode === hsCode) : [];
		const matchedIds = new Set(matched.map((d) => d.id));
		const rest = documents.filter((d) => !matchedIds.has(d.id));
		return {
			matched,
			permits: rest.filter((d) => d.type === 'PERMIT'),
			exemptions: rest.filter((d) => d.type === 'EXEMPTION'),
		};
	}, [documents, hsCode]);

	const selected = documents.find((d) => d.id === value);

	const triggerLabel = selected
		? `HS  ${selected.hsCode} · ${selected.itemDescription}`
		: 'Link a permit / exemption...';

	const triggerSubLabel = selected
		? `${selected.type === 'PERMIT' ? 'In permit' : 'In exemption'} · ${Number(selected.availableQty ?? 0).toLocaleString()}/${Number(selected.originalQty ?? 0).toLocaleString()} ${selected.availableUom ?? ''} left`
		: null;

	function renderItem(doc: ImportDocumentItem) {
		const isSelected = doc.id === value;
		return (
			<CommandItem
				key={doc.id}
				value={`${doc.hsCode} ${getDocLabel(doc)} ${doc.organisation.name} ${doc.type === 'PERMIT' ? (doc.tradeName ?? '') : (doc.category ?? '')}`}
				onSelect={() => {
					onChange(isSelected ? null : doc.id);
					setOpen(false);
				}}
			>
				<Check
					className={cn(
						'mr-2 h-4 w-4 shrink-0',
						isSelected ? 'opacity-100' : 'opacity-0'
					)}
				/>
				<div className='flex flex-col min-w-0'>
					<div className='flex items-center gap-1.5'>
						<Badge
							variant='outline'
							className='text-[10px] px-1 py-0 h-4 font-mono shrink-0'
						>
							{doc.type === 'PERMIT' ? 'PERMIT' : 'EXEMPT'}
						</Badge>
						<span className='text-sm font-mono truncate'>
							HS {doc.hsCode} · {doc.itemDescription}
						</span>
					</div>
					<span className='text-xs text-muted-foreground truncate mt-0.5'>
						{getSubLabel(doc)}
					</span>
				</div>
			</CommandItem>
		);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<div className='w-full'>
					<Button
						type='button'
						variant='outline'
						role='combobox'
						aria-expanded={open}
						disabled={disabled}
						className={cn(
							'w-full min-w-0 justify-between overflow-hidden font-normal h-9 text-sm',
							!selected && 'text-muted-foreground'
						)}
					>
						<span className='truncate'>{triggerLabel}</span>
						<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
					</Button>
					{triggerSubLabel && (
						<p className='text-xs text-green-600 mt-0.5 px-1'>
							{triggerSubLabel}
						</p>
					)}
				</div>
			</PopoverTrigger>
			<PopoverContent className='w-[480px] p-0' align='start'>
				<Command>
					<CommandInput placeholder='Search by HS code, item or manufacturer...' />
					<CommandList className='max-h-72'>
						<CommandEmpty>No permits or exemptions found.</CommandEmpty>
						<CommandGroup>
							<CommandItem
								value='__none__'
								onSelect={() => {
									onChange(null);
									setOpen(false);
								}}
							>
								<Check
									className={cn(
										'mr-2 h-4 w-4',
										!value ? 'opacity-100' : 'opacity-0'
									)}
								/>
								<span className='text-sm'>None</span>
							</CommandItem>
						</CommandGroup>
						{matched.length > 0 && (
							<CommandGroup heading={`Matches this item · HS ${hsCode}`}>
								{matched.map(renderItem)}
							</CommandGroup>
						)}
						{permits.length > 0 && (
							<CommandGroup heading='Permits'>
								{permits.map(renderItem)}
							</CommandGroup>
						)}
						{exemptions.length > 0 && (
							<CommandGroup heading='Exemptions'>
								{exemptions.map(renderItem)}
							</CommandGroup>
						)}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
