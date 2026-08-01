'use client';

import { Card } from '@repo/ui/components/card';
import { Skeleton } from '@repo/ui/components/skeleton';
import {
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from '@repo/ui/components/table';
import { cn } from '@repo/ui/lib/utils';
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	type OnChangeFn,
	type Row,
	type RowSelectionState,
	useReactTable,
} from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import PaginationControls from './general/PaginationControls';

// Table cells don't inherit the wrapping Card's rounded corners, so a sticky
// cell's opaque background gets visually clipped short by the Card's curve
// unless the corner cells carry a matching radius.
function stickyHead(
	idx: number,
	stickyColumnCount: number,
	stickyLast: boolean,
	columnId?: string
) {
	if (idx < stickyColumnCount) return 'sticky z-20 sticky-head';
	if (stickyLast && columnId === 'actions')
		return 'sticky right-0 z-20 sticky-head ';
	return '';
}

function stickyBody(
	idx: number,
	stickyColumnCount: number,
	stickyLast: boolean,
	isLastRow: boolean,
	columnId?: string
) {
	if (idx < stickyColumnCount)
		return `sticky z-10 sticky-cell${isLastRow ? '' : ''}`;
	if (stickyLast && columnId === 'actions')
		return `sticky right-0 z-10 sticky-cell${isLastRow ? '' : ''}`;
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
	footer?: ReactNode;
	onRowClick?: (row: T) => void;
	stickyLastColumn?: boolean;
	// Number of leading columns to pin while scrolling horizontally (e.g. 2
	// keeps the select checkbox and the row's primary identifier visible).
	stickyColumnCount?: number;
	hidePagination?: boolean;
	cellClassName?: string;
	headerCellClassName?: string;
	headerBgClassName?: string;
	// Overrides the sticky first column's header background (a plain CSS
	// class, not a Tailwind utility, so headerBgClassName alone can't win
	// against it) - pass a CSS color value, e.g. 'var(--background)'.
	stickyHeaderBgVar?: string;
	// Per-(row, column) className - lets a caller tint a specific cell's
	// actual <td> (e.g. highlighting the awarded supplier's price cell)
	// without guessing padding offsets from a child div.
	getCellClassName?: (row: T, columnId: string) => string;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
	getRowId?: (row: T) => string;
	enableRowSelection?: boolean | ((row: Row<T>) => boolean);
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
	footer,
	onRowClick,
	stickyLastColumn = true,
	stickyColumnCount = 1,
	hidePagination = false,
	cellClassName = '',
	headerCellClassName = '',
	headerBgClassName = 'bg-muted hover:bg-muted',
	stickyHeaderBgVar,
	getCellClassName,
	rowSelection,
	onRowSelectionChange,
	getRowId,
	enableRowSelection = true,
}: PaginatedTableProps<T>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		...(rowSelection !== undefined && {
			state: { rowSelection },
			onRowSelectionChange,
			getRowId,
			enableRowSelection,
		}),
	});

	const totalPages = Math.ceil(totalCount / pageSize);

	const tableMinWidth = useMemo(
		() =>
			columns.reduce(
				(sum, col) => sum + ('size' in col && col.size ? col.size : 150),
				0
			),
		[columns]
	);

	// Left offset (px) each sticky leading column needs, so a second/third
	// pinned column sits right after the ones before it instead of stacking
	// at left:0 and overlapping.
	const stickyLeftOffsets = useMemo(() => {
		const offsets: number[] = [];
		let acc = 0;
		columns.forEach((col, i) => {
			offsets[i] = acc;
			if (i < stickyColumnCount) {
				acc += 'size' in col && col.size ? col.size : 150;
			}
		});
		return offsets;
	}, [columns, stickyColumnCount]);

	const handlePageSizeChange = useCallback(
		(newSize: number) => {
			onPageSizeChange?.(newSize);
			onPageChange(1);
		},
		[onPageSizeChange, onPageChange]
	);

	return (
		<div>
			<Card className='flex flex-col min-w-0 overflow-hidden  py-0 gap-0 shadow-none'>
				{toolbar}
				<div className='overflow-auto min-w-0 no-scrollbar'>
					<table
						className='w-full caption-bottom text-[13px]'
						style={{ minWidth: tableMinWidth }}
					>
						<TableHeader className={headerBgClassName}>
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow
									key={headerGroup.id}
									className={cn('border-b', headerBgClassName)}
								>
									{headerGroup.headers.map((header, idx) => {
										const isStickyCol =
											idx < stickyColumnCount ||
											(stickyLastColumn && header.column.id === 'actions');
										return (
											<TableHead
												key={header.id}
												className={cn(
													'h-12 px-3 text-[13px] font-medium tracking-wide text-muted-foreground overflow-hidden',
													headerCellClassName,
													header.column.id === 'actions' && 'text-right',
													stickyHead(
														idx,
														stickyColumnCount,
														stickyLastColumn,
														header.column.id
													)
												)}
												style={{
													...(header.column.id === 'select' ||
													header.column.id === 'actions'
														? {
																width: header.getSize(),
																minWidth: header.getSize(),
																maxWidth: header.getSize(),
															}
														: { minWidth: header.getSize() }),
													...(idx < stickyColumnCount
														? { left: stickyLeftOffsets[idx] }
														: {}),
													// .sticky-head's background-color is a plain CSS
													// declaration, so a Tailwind class assembled at
													// runtime (e.g. `bg-[${stickyHeaderBgVar}]`) can't
													// override it: Tailwind's JIT scanner only sees
													// classes as literal strings in source, so a
													// dynamically-interpolated class name never gets
													// generated in the compiled CSS. Set it as an
													// inline style instead, which always wins.
													...(isStickyCol && stickyHeaderBgVar
														? { backgroundColor: stickyHeaderBgVar }
														: {}),
												}}
											>
												{header.isPlaceholder
													? null
													: flexRender(
															header.column.columnDef.header,
															header.getContext()
														)}
											</TableHead>
										);
									})}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({
									length: Math.min(pageSize, 10),
								}).map((_, i, skeletonRows) => (
									<TableRow
										key={`skeleton-${i}`}
										className='border-b border-border/60 hover:bg-transparent'
										style={{ height: 48 }}
									>
										{columns.map((col, j) => (
											<TableCell
												key={`skeleton-cell-${j}`}
												className={`pl-3 ${'id' in col && col.id === 'actions' ? 'text-right' : ''} ${stickyBody(j, stickyColumnCount, stickyLastColumn, i === skeletonRows.length - 1, 'id' in col ? (col.id as string) : undefined)}`}
												style={
													j < stickyColumnCount
														? { left: stickyLeftOffsets[j] }
														: undefined
												}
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
													className={cn(
														'overflow-hidden text-ellipsis px-3',
														cellClassName,
														getCellClassName?.(row.original, cell.column.id),
														cell.column.id === 'actions' && 'text-right',
														stickyBody(
															idx,
															stickyColumnCount,
															stickyLastColumn,
															i === arr.length - 1,
															cell.column.id
														)
													)}
													style={{
														...(cell.column.id === 'select' ||
														cell.column.id === 'actions'
															? {
																	width: cell.column.getSize(),
																	minWidth: cell.column.getSize(),
																	maxWidth: cell.column.getSize(),
																}
															: { minWidth: cell.column.getSize() }),
														...(idx < stickyColumnCount
															? { left: stickyLeftOffsets[idx] }
															: {}),
													}}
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
						{columns.some((col) => 'footer' in col && col.footer) && (
							<TableFooter className='bg-transparent'>
								{table.getFooterGroups().map((footerGroup) => (
									<TableRow
										key={footerGroup.id}
										className='hover:bg-transparent'
									>
										{footerGroup.headers.map((header, idx) => (
											<TableCell
												key={header.id}
												className={cn(
													'px-3 py-3',
													cellClassName,
													stickyBody(
														idx,
														stickyColumnCount,
														stickyLastColumn,
														true,
														header.column.id
													)
												)}
												style={{
													minWidth: header.getSize(),
													...(idx < stickyColumnCount
														? { left: stickyLeftOffsets[idx] }
														: {}),
												}}
											>
												{header.isPlaceholder
													? null
													: flexRender(
															header.column.columnDef.footer,
															header.getContext()
														)}
											</TableCell>
										))}
									</TableRow>
								))}
							</TableFooter>
						)}
					</table>
				</div>
				{footer}
			</Card>

			{!hidePagination && totalCount > 0 && (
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
