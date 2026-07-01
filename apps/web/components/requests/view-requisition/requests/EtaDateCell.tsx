'use client';

import { formatDateForDisplay } from '@repo/utils';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DatePicker } from '@/components/general/DatePicker';
import { useUpdateEtaDateMutation } from '@/queries';

interface EtaDateCellProps {
	canUpdateEtaDate: boolean;
	requisitionId: string;
	lineId: string;
	value?: string | Date | null;
}

function toYMD(value?: string | Date | null): string {
	if (!value) return '';
	return new Date(value).toISOString().split('T')[0] ?? '';
}

export function EtaDateCell({
	canUpdateEtaDate,
	requisitionId,
	lineId,
	value,
}: EtaDateCellProps) {
	const serverDate = toYMD(value);
	const [date, setDate] = useState(serverDate);
	const lastSyncedRef = useRef(serverDate);
	const mutation = useUpdateEtaDateMutation();

	useEffect(() => {
		if (serverDate !== lastSyncedRef.current) {
			setDate(serverDate);
			lastSyncedRef.current = serverDate;
		}
	}, [serverDate]);

	const handleChange = (newDate: string | undefined) => {
		const val = newDate ?? '';
		setDate(val);
		if (val === lastSyncedRef.current) return;
		lastSyncedRef.current = val;
		mutation.mutate({
			requisitionId,
			lineId,
			etaDate: val || undefined,
		});
	};

	if (!canUpdateEtaDate) {
		return <span>{value ? formatDateForDisplay(value) : '\u2013'}</span>;
	}

	return (
		<div className='relative w-[140px]'>
			<DatePicker
				value={date ? formatDateForDisplay(date) : undefined}
				onChange={handleChange}
				placeholder='Set ETA'
				buttonClassName='h-7 text-xs border-dashed bg-transparent px-1.5 w-full'
				disabled={mutation.isPending}
			/>
			{mutation.isPending && (
				<Loader2 className='absolute right-7 top-1.5 h-3.5 w-3.5 animate-spin text-muted-foreground' />
			)}
		</div>
	);
}
