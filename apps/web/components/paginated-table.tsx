'use client';

import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Skeleton } from '@repo/ui/components/skeleton';
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@repo/ui/components/table';
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	type OnChangeFn,
	type RowSelectionState,
	useReactTable,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

function stickyHead(idx: number, lastIdx: number, stickyLast: boolean) {
	if (idx === 0) return 'sticky left-0 z-20 sticky-head';
	if (stickyLast && idx === lastIdx) return 'sticky right-0 z-20 sticky-head';
	return '';
}

function stickyBody(idx: number, lastIdx: number, stickyLast: boolean) {
	if (idx === 0) return 'sticky left-0 z-10 sticky-cell';
	if (stickyLast && idx === lastIdx) return 'sticky right-0 z-10 sticky-cell';
	return '';
}

interface PaginatedTableProps<T> {
	data: T[];
	// biome-ignore lint/suspicious/noExplicitAny: ColumnDef generic requires any for flexible column types
	columns: ColumnDef<T, any>[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	emptyMessage: string;
	toolbar?: ReactNode;
	onRowClick?: (row: T) => void;
	stickyLastColumn?: boolean;
	hidePagination?: boolean;
	cellClassName?: string;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
	getRowId?: (row: T) => string;
}

export function PaginatedTable<T>({
	data,
	columns,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	emptyMessage,
	toolbar,
	onRowClick,
	stickyLastColumn = true,
	hidePagination = false,
	cellClassName = '',
	rowSelection,
	onRowSelectionChange,
	getRowId,
}: PaginatedTableProps<T>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		...(rowSelection !== undefined && {
			state: { rowSelection },
			onRowSelectionChange,
			getRowId,
			enableRowSelection: true,
		}),
	});

	const totalPages = Math.ceil(totalCount / pageSize);
	const from = totalCount > 0 ? (page - 1) * pageSize + 1 : 0;
	const to = Math.min(page * pageSize, totalCount);
	const lastColIdx = columns.length - 1;

	const tableMinWidth = useMemo(
		() =>
			columns.reduce(
				(sum, col) => sum + ('size' in col && col.size ? col.size : 150),
				0
			),
		[columns]
	);

	return (
		<Card className='flex flex-col min-w-0 overflow-hidden rounded-2xl py-0 gap-0 shadow-none'>
			{toolbar}

			<div className='overflow-auto min-w-0'>
				<table
					className='w-full caption-bottom text-[13px]'
					style={{ minWidth: tableMinWidth }}
				>
					<TableHeader className='bg-muted'>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow
								key={headerGroup.id}
								className='border-b bg-muted hover:bg-muted'
							>
								{headerGroup.headers.map((header, idx) => (
									<TableHead
										key={header.id}
										className={`h-12 px-3 text-[13px] font-medium tracking-wide ${stickyLastColumn && idx === lastColIdx ? 'text-right' : ''} ${stickyHead(idx, lastColIdx, stickyLastColumn)}`}
										style={{ minWidth: header.getSize() }}
									>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: Math.min(pageSize, 10) }).map((_, i) => (
								<TableRow
									key={`skeleton-${i}`}
									className='border-b border-border/60 hover:bg-transparent'
									style={{ height: 48 }}
								>
									{columns.map((_, j) => (
										<TableCell
											key={`skeleton-cell-${j}`}
											className={`px-3 ${stickyLastColumn && j === lastColIdx ? 'text-right' : ''} ${stickyBody(j, lastColIdx, stickyLastColumn)}`}
										>
											<Skeleton
												className={
													j === lastColIdx ? 'ml-auto h-4 w-8' : 'h-4 w-3/4'
												}
											/>
										</TableCell>
									))}
								</TableRow>
							))
						) : data.length === 0 ? (
							<TableRow className='hover:bg-transparent'>
								<TableCell
									colSpan={columns.length}
									className='h-[100px] px-3 text-center'
								>
									<span className='text-sm text-muted-foreground'>
										{emptyMessage}
									</span>
								</TableCell>
							</TableRow>
						) : (
							table.getRowModel().rows.map((row, i, arr) => {
								const cells = row.getVisibleCells();
								return (
									<TableRow
										key={row.id}
										className={`${i < arr.length - 1 ? 'border-b border-border/60' : 'border-0'} hover:bg-secondary/30 ${onRowClick ? 'cursor-pointer' : ''}`}
										style={{ height: 48 }}
										onClick={
											onRowClick ? () => onRowClick(row.original) : undefined
										}
									>
										{cells.map((cell, idx) => (
											<TableCell
												key={cell.id}
												onClick={
													onRowClick &&
													(cell.column.id === 'select' ||
														cell.column.id === 'actions')
														? (e) => e.stopPropagation()
														: undefined
												}
												className={`overflow-hidden text-ellipsis px-3 ${cellClassName} ${stickyLastColumn && idx === lastColIdx ? 'text-right' : ''} ${stickyBody(idx, lastColIdx, stickyLastColumn)}`}
											>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext()
												)}
											</TableCell>
										))}
									</TableRow>
								);
							})
						)}
					</TableBody>
				</table>
			</div>

			{!hidePagination && (
				<div className='flex shrink-0 items-center justify-between border-t border-border/60 px-4 py-2'>
					<span className='text-[12px] text-muted-foreground tabular-nums'>
						{totalCount > 0
							? totalPages > 1
								? `${from}\u2013${to} of ${totalCount}`
								: `${totalCount} of ${totalCount}`
							: '0 of 0'}
					</span>
					<div className='flex items-center gap-1'>
						<Button
							variant='ghost'
							size='sm'
							className='h-7 w-7 p-0'
							disabled={page <= 1}
							onClick={() => onPageChange(Math.max(1, page - 1))}
						>
							<ChevronLeft className='h-4 w-4' />
						</Button>
						<span className='px-1 text-[12px] text-muted-foreground tabular-nums'>
							Page {page} of {Math.max(1, totalPages)}
						</span>
						<Button
							variant='ghost'
							size='sm'
							className='h-7 w-7 p-0'
							disabled={page >= totalPages}
							onClick={() => onPageChange(Math.min(totalPages, page + 1))}
						>
							<ChevronRight className='h-4 w-4' />
						</Button>
					</div>
				</div>
			)}
		</Card>
	);
}
