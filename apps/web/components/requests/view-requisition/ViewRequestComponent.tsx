'use client';

import { DesignationNameEnum, RequisitionStatusEnum } from '@repo/enums';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@repo/ui/components/tabs';
import { formatDate } from '@repo/utils';
import {
	ArrowLeft,
	Check,
	ClipboardList,
	FileText,
	FolderOpen,
	Scale,
	Send,
} from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { DetailField } from '@/components/shared/detail-field';
import { StatusPill } from '@/components/shared/status-pill';
import { useAuth } from '@/contexts/AuthContext';
import { useRequisitionByIdQuery } from '@/queries';
import {
	REQUISITION_BADGE_CONFIG,
	REQUISITION_STATUS_CONFIG,
} from '../requisition-status-config';
import { RequisitionDocumentsTab } from './documents/RequisitionDocumentsTab';
import { PurchaseOrderComponent } from './po/PurchaseOrderComponent';
import { QuoteComparisonComponent } from './quote-comparison/QuoteComparisonComponent';
import { HeaderActions } from './requests/header-actions';
import { RequestComponent } from './requests/RequestComponent';
import { SourcingRfqComponent } from './rfq/SourcingRfqComponent';

const ViewRequestComponent = () => {
	const { id } = useParams<{ id: string }>();
	const router = useRouter();
	const searchParams = useSearchParams();
	const { data: requisition, isLoading, error } = useRequisitionByIdQuery(id);
	const user = useAuth();
	const designation = user?.designation?.name;
	const isRequester =
		designation === DesignationNameEnum.REQUESTER ||
		designation === DesignationNameEnum.FACTORY_MANAGER;

	// Lifted here (rather than local state inside PurchaseOrderComponent) since
	// Radix's TabsContent unmounts inactive tabs by default - local state there
	// would reset to null (closing the open PO card) every time the user
	// switched away and back to this tab.
	const [selectedPoId, setSelectedPoId] = useState<string | null>(null);

	const VALID_TABS = ['request', 'sourcing', 'quotes', 'po', 'documents'];
	const tabFromUrl = searchParams.get('tab');
	const activeTab =
		tabFromUrl && VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'request';

	const handleTabChange = (value: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set('tab', value);
		router.replace(`?${params.toString()}`, { scroll: false });
	};

	useEffect(() => {
		if (error?.message === 'You no longer have access to this requisition') {
			toast.error(error.message);
			router.replace('/requests');
		}
	}, [error, router]);

	const status = requisition
		? REQUISITION_STATUS_CONFIG[requisition.status as RequisitionStatusEnum]
		: null;
	const statusBadge = requisition
		? REQUISITION_BADGE_CONFIG[requisition.status as RequisitionStatusEnum]
		: null;

	// Which of the 4 tabs the requisition is currently sitting at - tabs
	// before it are done (checkmark), this one is in progress (dot), tabs
	// after it haven't started yet (no indicator). Terminal negative statuses
	// (rejected/withdrawn/cancelled/needs revision) are treated as still on
	// the Request stage, since they never made it past approval.
	const STAGE_ORDER: RequisitionStatusEnum[] = [
		RequisitionStatusEnum.SOURCING,
		RequisitionStatusEnum.COMPARISON,
		RequisitionStatusEnum.ORDERED,
	];
	const currentStageIndex = requisition
		? (() => {
				const idx = STAGE_ORDER.indexOf(
					requisition.status as RequisitionStatusEnum
				);
				if (idx !== -1) return idx + 1;
				return requisition.status === RequisitionStatusEnum.CLOSED ? 3 : 0;
			})()
		: 0;

	const tabIndicator = (tabIndex: number) => {
		if (tabIndex < currentStageIndex) {
			return <Check className='size-3.5 text-green-600' />;
		}
		if (tabIndex === currentStageIndex) {
			return <span className='inline-block size-1.5 rounded-full bg-current' />;
		}
		return null;
	};

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Requests', 'View Request']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='flex items-center gap-2 px-6 pt-4'>
					<Button
						variant='ghost'
						size='sm'
						className='gap-1.5 text-muted-foreground'
						onClick={() => router.back()}
					>
						<ArrowLeft className='size-4' />
						Requests
					</Button>
				</div>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : requisition ? (
					<>
						<Card className='rounded-2xl mx-6 p-4 gap-0 shadow-none'>
							<div className='flex items-start justify-between mb-2'>
								<div>
									<div className='flex items-center gap-3'>
										<h1 className='text-lg font-bold font-mono'>
											{requisition.requisitionNumber ?? '–'}
										</h1>
										{status && (
											<StatusPill
												label={status.label}
												dot={status.color}
												bg={statusBadge?.bg ?? 'bg-muted'}
												border={statusBadge?.border ?? 'border-border'}
											/>
										)}
									</div>
								</div>
								<HeaderActions requisition={requisition} />
							</div>

							<div className='grid grid-cols-4 gap-x-6 gap-y-4 mt-2'>
								<DetailField
									uppercase
									label='Requester'
									value={requisition.requestedBy?.name}
								/>
								<DetailField
									uppercase
									label='Organisation'
									value={requisition.organisation?.name}
								/>
								<DetailField
									uppercase
									label='ISO Form No.'
									value={requisition.isoFormNo}
								/>
								<DetailField
									uppercase
									label='Site / Request for product group'
									value={requisition.lines?.[0]?.site?.name}
								/>
								<DetailField
									uppercase
									label='Category'
									value={requisition.lines?.[0]?.category?.name}
								/>
								<DetailField
									uppercase
									label='Handler'
									value={requisition.procurementHandler?.name}
								/>
								<DetailField
									uppercase
									label='Raised'
									value={formatDate(
										requisition.dateOfRequest ?? requisition.createdAt
									)}
								/>
							</div>
						</Card>

						{!isRequester ? (
							<Tabs value={activeTab} onValueChange={handleTabChange}>
								<div className='sticky top-0 z-50 bg-background border-b border-border/60  px-6 py-2'>
									<TabsList>
										<TabsTrigger value='request' className='gap-1.5'>
											<ClipboardList className='size-4' />
											Request
											{tabIndicator(0)}
										</TabsTrigger>
										<TabsTrigger value='sourcing' className='gap-1.5'>
											<Send className='size-4' />
											Sourcing & RFQ
											{tabIndicator(1)}
										</TabsTrigger>
										<TabsTrigger value='quotes' className='gap-1.5'>
											<Scale className='size-4' />
											Quote Comparison
											{tabIndicator(2)}
										</TabsTrigger>
										<TabsTrigger value='po' className='gap-1.5'>
											<FileText className='size-4' />
											Purchase Order
											{tabIndicator(3)}
										</TabsTrigger>
										<TabsTrigger value='documents' className='gap-1.5'>
											<FolderOpen className='size-4' />
											Documents
										</TabsTrigger>
									</TabsList>
								</div>
								<TabsContent value='request' className='px-6'>
									<RequestComponent requisition={requisition} />
								</TabsContent>
								<TabsContent value='sourcing' className='px-6'>
									<SourcingRfqComponent requisition={requisition} />
								</TabsContent>
								<TabsContent value='quotes' className='px-6'>
									<QuoteComparisonComponent requisition={requisition} />
								</TabsContent>
								<TabsContent value='po' className='px-6'>
									<PurchaseOrderComponent
										requisition={requisition}
										selectedPoId={selectedPoId}
										onSelectedPoIdChange={setSelectedPoId}
									/>
								</TabsContent>
								<TabsContent value='documents' className='px-6'>
									<RequisitionDocumentsTab requisitionId={id} />
								</TabsContent>
							</Tabs>
						) : (
							<div className='mx-6'>
								<RequestComponent requisition={requisition} />
							</div>
						)}
					</>
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Request not found.
					</div>
				)}
			</div>
		</>
	);
};

export { ViewRequestComponent };
