'use client';

import { ModeOfTransportEnum } from '@repo/enums';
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
	Circle,
	ClipboardList,
	FileText,
	FolderOpen,
	Inbox,
	Lock,
	Scale,
	Send,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { DetailField } from '@/components/shared/detail-field';
import { ShipmentAuditTrail } from '@/components/shipments/flow/ShipmentAuditTrail';
import { useShipmentSummaryQuery } from '@/queries';
import { MODE_SHORT_LABELS } from '../listing/shipment-status-config';
import { ShipmentStatusChip } from '../ShipmentStatusChip';
import { ShipmentDocumentsTab } from './documents/ShipmentDocumentsTab';
import { ShipmentFreightPoTab } from './po/ShipmentFreightPoTab';
import { ShipmentQuotesTab } from './quote-comparison/ShipmentQuotesTab';
import { ShipmentRequestTab } from './request/ShipmentRequestTab';
import { ShipmentSourcingTab } from './sourcing/ShipmentSourcingTab';

const ViewShipmentComponent = () => {
	const { id } = useParams<{ id: string }>();
	const router = useRouter();
	const searchParams = useSearchParams();
	const activeTab = searchParams.get('tab') || 'request';
	const { data: summary, isLoading } = useShipmentSummaryQuery(id);

	const handleTabChange = (tab: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set('tab', tab);
		router.replace(`?${params.toString()}`, { scroll: false });
	};

	const modeLabel = summary?.modeOfTransport
		? MODE_SHORT_LABELS[summary.modeOfTransport as ModeOfTransportEnum]
		: null;

	const isSea = summary?.modeOfTransport === ModeOfTransportEnum.SEA;
	const isAir = summary?.modeOfTransport === ModeOfTransportEnum.AIR;
	const origin = isSea || isAir ? summary?.pol : summary?.originCity;
	const destination = isSea || isAir ? summary?.pod : summary?.destinationCity;
	const routeDisplay = summary
		? `${origin || '-'} → ${destination || '-'}`
		: null;

	return (
		<>
			<PageHeader breadcrumbs={['Shipments', 'View Shipment']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='flex items-center gap-2 px-6 pt-4'>
					<Button
						variant='ghost'
						size='sm'
						className='gap-1.5 text-muted-foreground'
						onClick={() => router.back()}
					>
						<ArrowLeft className='size-4' />
						Shipments
					</Button>
				</div>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : summary ? (
					<>
						<Card className='rounded-2xl mx-6 p-4 gap-0 shadow-none'>
							<div className='flex items-start justify-between mb-2'>
								<div className='flex items-center gap-3'>
									<h1 className='text-lg font-bold font-mono'>
										{summary.requestNumber ?? '–'}
									</h1>

									{summary?.status && (
										<ShipmentStatusChip status={summary.status} />
									)}
								</div>
								<div className='flex items-center gap-2'>
									<ShipmentAuditTrail
										id={summary.id}
										code={summary.requestNumber}
									/>
									<Button variant='outline' size='sm' asChild>
										<Link href='/inbox'>
											<Inbox className='size-4 mr-1.5' />
											Inbox
										</Link>
									</Button>
								</div>
							</div>

							<div className='grid grid-cols-5 gap-x-6 gap-y-4 mt-2'>
								<DetailField
									uppercase
									label='Requisition'
									value={summary.requisition?.requisitionNumber}
									onClick={() =>
										router.push(`/requests/view/${summary.requisition?.id}`)
									}
								/>
								<DetailField
									uppercase
									label='Goods PO'
									value={summary.purchaseOrder?.poNumber}
									onClick={() =>
										router.push(`/requests/view/${summary.requisition?.id}`)
									}
								/>
								<DetailField uppercase label='Mode' value={modeLabel} />
								<DetailField uppercase label='Route' value={routeDisplay} />
								<DetailField
									uppercase
									label='Incoterm'
									value={summary.incoterms}
								/>
								<DetailField
									uppercase
									label='Commodity'
									value={summary.commodity}
								/>
								<DetailField
									uppercase
									label='Cargo Ready'
									value={formatDate(summary.cargoReadyDate)}
								/>
								<DetailField
									uppercase
									label='Need-by'
									value={formatDate(summary.needByDate)}
								/>
								<DetailField
									uppercase
									label='Deliver To'
									value={summary.deliveryOrganisation}
								/>
							</div>
						</Card>

						<Tabs value={activeTab} onValueChange={handleTabChange}>
							<div className='sticky top-0 z-50 bg-background border-b border-border/60 px-6 py-2'>
								<TabsList>
									<TabsTrigger value='request'>
										<ClipboardList className='size-4 mr-1.5' />
										Request
										<Check className='size-3.5 ml-1 text-green-600' />
									</TabsTrigger>
									<TabsTrigger value='sourcing'>
										<Send className='size-4 mr-1.5' />
										Sourcing & RFQ
										{summary.awardedSupplierId ? (
											<Check className='size-3.5 ml-1 text-green-600' />
										) : summary.status !== 'NOT_SENT' ? (
											<Circle className='size-2 ml-1.5 fill-current' />
										) : null}
									</TabsTrigger>
									<TabsTrigger value='quotes'>
										<Scale className='size-4 mr-1.5' />
										Quote Comparison
										{summary.status === 'NOT_SENT' ? (
											<Lock className='size-3.5 ml-1.5 text-muted-foreground' />
										) : summary.awardedSupplierId ? (
											<Check className='size-3.5 ml-1 text-green-600' />
										) : null}
									</TabsTrigger>
									<TabsTrigger value='freight-po'>
										<FileText className='size-4 mr-1.5' />
										Freight PO
										{!summary.awardedSupplierId && (
											<Lock className='size-3.5 ml-1.5 text-muted-foreground' />
										)}
									</TabsTrigger>
									<TabsTrigger value='documents'>
										<FolderOpen className='size-4 mr-1.5' />
										Documents
									</TabsTrigger>
								</TabsList>
							</div>
							<TabsContent value='request' className='px-6'>
								<ShipmentRequestTab shipmentId={id} />
							</TabsContent>
							<TabsContent value='sourcing' className='px-6'>
								<ShipmentSourcingTab shipmentId={id} />
							</TabsContent>
							<TabsContent value='quotes' className='px-6'>
								<ShipmentQuotesTab shipmentId={id} summary={summary} />
							</TabsContent>
							<TabsContent value='freight-po' className='px-6'>
								<ShipmentFreightPoTab shipmentId={id} />
							</TabsContent>
							<TabsContent value='documents' className='px-6'>
								<ShipmentDocumentsTab shipmentId={id} />
							</TabsContent>
						</Tabs>
					</>
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Shipment not found.
					</div>
				)}
			</div>
		</>
	);
};

export { ViewShipmentComponent };
