'use client';

import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { FormLabel } from '@repo/ui/components/form';
import { FileText } from 'lucide-react';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface LogItemContractSectionProps {
	contractOptions: SearchableSelectOption[];
	dailyContractId: string;
	onContractChange: (value: string) => void;
}

export function LogItemContractSection({
	contractOptions,
	dailyContractId,
	onContractChange,
}: LogItemContractSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<FileText className='size-5 text-primary' />
					Daily contract (PO)
				</CardTitle>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='space-y-1.5'>
					<FormLabel className='text-sm font-medium'>
						Contract <RequiredStar />
					</FormLabel>
					<SearchableSelect
						options={contractOptions}
						value={dailyContractId}
						onChange={onContractChange}
						placeholder='Select a daily contract'
						searchPlaceholder='Search contracts...'
					/>
				</div>
			</CardContent>
		</Card>
	);
}
