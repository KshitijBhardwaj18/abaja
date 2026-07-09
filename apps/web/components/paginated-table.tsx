'use client';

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
import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import PaginationControls from './general/PaginationControls';

function stickyHead(
	idx: number,
	lastIdx: number,
	stickyLast: boolean,
	columnId?: string
) {
	if (idx === 0) return 'sticky left-0 z-20 sticky-head';
	if (stickyLast && idx === lastIdx && columnId === 'actions')
		return 'sticky right-0 z-20 sticky-head';
	return '';
}

function stickyBody(
	idx: number,
	lastIdx: number,
	stickyLast: boolean,
	columnId?: string
) {
	if (idx === 0) return 'sticky left-0 z-10 sticky-cell';
	if (stickyLast && idx === lastIdx && columnId === 'actions')
		return 'sticky right-0 z-10 sticky-cell';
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
	onPageSizeChange?: (pageSize: number) => void;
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
	onPageSizeChange,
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
	const lastColIdx = columns.length - 1;

	const tableMinWidth = useMemo(
		() =>
			columns.reduce(
				(sum, col) => sum + ('size' in col && col.size ? col.size : 150),
				0
			),
		[columns]
	);

	const handlePageSizeChange = useCallback(
		(newSize: number) => {
			onPageSizeChange?.(newSize);
			onPageChange(1);
		},
		[onPageSizeChange, onPageChange]
	);

	return (
		<div>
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
											className={`h-12 px-3 text-[13px] font-medium tracking-wide ${header.column.id === 'actions' ? 'text-right' : ''} ${stickyHead(idx, lastColIdx, stickyLastColumn, header.column.id)}`}
											style={
												header.column.id === 'select' ||
												header.column.id === 'actions'
													? {
															width: header.getSize(),
															minWidth: header.getSize(),
															maxWidth: header.getSize(),
														}
													: { minWidth: header.getSize() }
											}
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
										{columns.map((col, j) => (
											<TableCell
												key={`skeleton-cell-${j}`}
												className={`pl-3 ${'id' in col && col.id === 'actions' ? 'text-right' : ''} ${stickyBody(j, lastColIdx, stickyLastColumn, 'id' in col ? (col.id as string) : undefined)}`}
											>
												<Skeleton
													className={
														'id' in col && col.id === 'actions'
															? 'ml-auto h-4 w-8'
															: 'id' in col && col.id === 'select'
																? 'h-4 w-full'
																: 'h-4 w-3/4'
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
													className={`overflow-hidden text-ellipsis px-3 ${cellClassName} ${cell.column.id === 'actions' ? 'text-right' : ''} ${stickyBody(idx, lastColIdx, stickyLastColumn, cell.column.id)}`}
													style={
														cell.column.id === 'select' ||
														cell.column.id === 'actions'
															? {
																	width: cell.column.getSize(),
																	minWidth: cell.column.getSize(),
																	maxWidth: cell.column.getSize(),
																}
															: { minWidth: cell.column.getSize() }
													}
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
			</Card>

			{!hidePagination && totalPages > 1 && (
				<PaginationControls
					currentPage={page}
					pageCount={totalPages}
					goToPage={onPageChange}
					limit={pageSize}
					setLimit={handlePageSizeChange}
					totalCount={totalCount}
				/>
			)}
		</div>
	);
}
