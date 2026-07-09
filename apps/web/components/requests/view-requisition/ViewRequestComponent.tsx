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
import { ArrowLeft, ClipboardList } from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { DetailField } from '@/components/shared/detail-field';
import { useAuth } from '@/contexts/AuthContext';
import { useRequisitionByIdQuery } from '@/queries';
import { REQUISITION_STATUS_CONFIG } from '../requisition-status-config';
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
	const isRequester = designation === DesignationNameEnum.REQUESTER;

	const VALID_TABS = ['request', 'sourcing', 'quotes', 'po'];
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

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Requests', 'View Request']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='flex items-center gap-2 px-6 pt-6'>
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
											<div className='flex items-center gap-1.5'>
												<span
													className={`inline-block size-2 rounded-full ${status.color}`}
												/>
												<span className='text-sm'>{status.label}</span>
											</div>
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
									label='Delivery Site'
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
										<TabsTrigger value='request'>
											<ClipboardList className='size-4 mr-1.5' />
											Request
										</TabsTrigger>
										<TabsTrigger value='sourcing'>Sourcing & RFQ</TabsTrigger>
										<TabsTrigger value='quotes'>Quote Comparison</TabsTrigger>
										<TabsTrigger value='po'>Purchase Order</TabsTrigger>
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
									<PurchaseOrderComponent requisition={requisition} />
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
