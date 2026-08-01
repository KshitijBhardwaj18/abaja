'use client';

import { PERMISSIONS } from '@repo/constants';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@repo/ui/components/tabs';
import { formatCurrency, formatDate } from '@repo/utils';
import { differenceInDays } from 'date-fns';
import {
	ArrowLeft,
	ClipboardList,
	Download,
	FolderOpen,
	Pencil,
	Plus,
} from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { DetailField } from '@/components/shared/detail-field';
import {
	useDailyContractSummaryQuery,
	useExportDailyContracts,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { DailyContractAuditTrail } from './DailyContractAuditTrail';
import { DailyContractDetailsTab } from './tabs/DailyContractDetailsTab';
import { DailyContractDocumentsTab } from './tabs/DailyContractDocumentsTab';

export function ViewDailyContractComponent() {
	const router = useRouter();
	const { id } = useParams<{ id: string }>();
	const searchParams = useSearchParams();
	const activeTab = searchParams.get('tab') || 'details';
	const { data: summary, isLoading } = useDailyContractSummaryQuery(id);
	const exportMutation = useExportDailyContracts();

	const handleTabChange = (tab: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set('tab', tab);
		router.replace(`?${params.toString()}`, { scroll: false });
	};

	if (isLoading) {
		return (
			<>
				<PageHeader breadcrumbs={['Procurement', 'Daily Contracts', 'View']} />
				<div className='flex items-center justify-center py-20'>
					<GlobalLoading />
				</div>
			</>
		);
	}

	if (!summary) {
		return (
			<>
				<PageHeader breadcrumbs={['Procurement', 'Daily Contracts', 'View']} />
				<div className='text-center py-20 text-muted-foreground'>
					Daily contract not found.
				</div>
			</>
		);
	}

	const contractAmount = Number(summary.contractAmount);
	const isExpired =
		differenceInDays(new Date(), new Date(summary.expiryDate)) > 0;
	const daysExpired = differenceInDays(
		new Date(),
		new Date(summary.expiryDate)
	);

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Daily Contracts', 'View']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='px-6 pt-4 mb-4'>
					<Button
						variant='ghost'
						size='sm'
						className='gap-1.5 text-muted-foreground'
						onClick={() => router.push('/daily-contracts')}
					>
						<ArrowLeft className='size-4' />
						Daily contracts
					</Button>
				</div>

				<Card className='rounded-2xl mx-6 p-4 gap-0 shadow-none'>
					<div className='flex items-start justify-between mb-2'>
						<div className='flex items-center gap-3'>
							<h1 className='text-lg font-bold font-mono'>
								{summary.dcNumber}
							</h1>
							{isExpired && (
								<span className='inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700'>
									Expired {daysExpired}d ago
								</span>
							)}
						</div>
						<div className='flex items-center gap-2'>
							<DailyContractAuditTrail id={id} dcNumber={summary.dcNumber} />
							<LoadingButton
								variant='outline'
								size='sm'
								isLoading={exportMutation.isPending}
								onClick={() => exportMutation.mutate({ ids: [id] })}
							>
								{!exportMutation.isPending && (
									<Download className='size-4 mr-1.5' />
								)}
								Export CSV
							</LoadingButton>
							<RoleWrapper
								permissions={[PERMISSIONS.DAILY_CONTRACTS_UPDATE.value]}
							>
								<Button
									variant='outline'
									size='sm'
									onClick={() => router.push(`/daily-contracts/edit/${id}`)}
								>
									<Pencil className='size-4 mr-1.5' />
									Edit order
								</Button>
							</RoleWrapper>
							<RoleWrapper
								permissions={[PERMISSIONS.DAILY_CONTRACTS_CREATE.value]}
							>
								<Button
									size='sm'
									className='text-white'
									onClick={() =>
										router.push(`/daily-contracts/log-item?contractId=${id}`)
									}
								>
									<Plus className='size-4 mr-1.5' />
									Log item
								</Button>
							</RoleWrapper>
						</div>
					</div>

					<div className='grid grid-cols-5 gap-x-6 gap-y-4 mt-2'>
						<DetailField
							uppercase
							label='Supplier'
							value={summary.supplier?.name}
						/>
						<DetailField
							uppercase
							label='Organisation'
							value={summary.organisation?.name}
						/>
						{summary.isoReference && (
							<DetailField
								uppercase
								label='ISO Reference'
								value={summary.isoReference}
							/>
						)}
						<DetailField
							uppercase
							label='Contract Amount'
							value={contractAmount > 0 ? formatCurrency(contractAmount) : '—'}
						/>
						<DetailField
							uppercase
							label='Logged So Far'
							value={
								summary.loggedSoFar > 0
									? formatCurrency(summary.loggedSoFar)
									: '—'
							}
						/>
						<DetailField
							uppercase
							label='Remaining'
							value={
								contractAmount > 0 ? formatCurrency(summary.remaining) : '—'
							}
						/>
						<DetailField
							uppercase
							label='Category'
							value={summary.category?.name}
						/>
						<DetailField uppercase label='Duration' value={summary.duration} />
						<DetailField
							uppercase
							label='Delivery Terms'
							value={summary.deliveryTerms}
						/>
						<DetailField
							uppercase
							label='Payment Terms'
							value={summary.paymentTerms}
						/>
						<DetailField
							uppercase
							label='Deliver To'
							value={summary.deliverTo}
						/>
						<DetailField
							uppercase
							label='Issued Date'
							value={formatDate(summary.issueDate)}
						/>
						<DetailField
							uppercase
							label='Expiry'
							value={formatDate(summary.expiryDate)}
						/>
						<DetailField
							uppercase
							label='Contact'
							value={summary.supplierContact}
						/>
					</div>
				</Card>

				<Tabs value={activeTab} onValueChange={handleTabChange}>
					<div className='sticky top-0 z-50 bg-background border-b border-border/60 px-6 py-2'>
						<TabsList>
							<TabsTrigger value='details'>
								<ClipboardList className='size-4 mr-1.5' />
								Details
							</TabsTrigger>
							<TabsTrigger value='documents'>
								<FolderOpen className='size-4 mr-1.5' />
								Documents
							</TabsTrigger>
						</TabsList>
					</div>
					<TabsContent value='details' className='px-6'>
						<DailyContractDetailsTab dailyContractId={id} />
					</TabsContent>
					<TabsContent value='documents' className='px-6'>
						<DailyContractDocumentsTab dailyContractId={id} />
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}
