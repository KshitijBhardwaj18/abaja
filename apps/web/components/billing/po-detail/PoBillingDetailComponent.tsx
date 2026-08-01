'use client';

import { PERMISSIONS } from '@repo/constants';
import { DocumentCategoryEnum } from '@repo/enums';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@repo/ui/components/tabs';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { hasAnyPermission } from '@repo/utils';
import {
	ArrowLeft,
	CheckCircle2,
	FolderOpen,
	Inbox,
	Receipt,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { DocumentsPanel } from '@/components/documents/DocumentsPanel';
import { PageHeader } from '@/components/page-header';
import { DetailField } from '@/components/shared/detail-field';
import { useAuth } from '@/contexts/AuthContext';
import {
	useAllPayTermsQuery,
	useInvoicesQuery,
	usePurchaseOrderQuery,
} from '@/queries';
import { BillingAuditTrail } from '../BillingAuditTrail';
import { getInvoiceCloseState } from '../billing-close-state';
import { InvoiceCloseButton } from './InvoiceCloseButton';
import { PoGoodsReceiptCard } from './PoGoodsReceiptCard';
import { PoInvoicesTab } from './PoInvoicesTab';
import { ReopenInvoiceButton } from './ReopenInvoiceButton';

const VALID_TABS = ['invoices', 'documents'];

export function PoBillingDetailComponent() {
	const { id } = useParams<{ id: string }>();
	const router = useRouter();
	const searchParams = useSearchParams();
	const user = useAuth();
	const { data: purchaseOrder, isLoading } = usePurchaseOrderQuery(id);
	// purchaseOrder.paymentTerms only stores the PayTerm's code (e.g.
	// "NET30") - resolve it against the master list to show the full
	// description alongside it, same as the PO form does.
	const { data: allPayTerms = [] } = useAllPayTermsQuery();
	const paymentTerm = allPayTerms.find(
		(p) => p.code === purchaseOrder?.paymentTerms
	);
	const paymentTermsDisplay = paymentTerm
		? `${paymentTerm.code} — ${paymentTerm.description}`
		: purchaseOrder?.paymentTerms;

	// These params must exactly match PoInvoicesTab's/InvoiceCloseButton's
	// initial-state query (page 1, limit 10) so React Query dedupes this into
	// the same request instead of firing a second one - just enough here to
	// know whether this PO's one invoice is closed *for the current viewer*.
	// Closing is per-persona: Handler closing their side only locks/offers
	// Reopen for Handler-side viewers, Accounts closing only for
	// Accounts-side viewers (see billing-close-state.ts and
	// billing.service.ts's assertNotClosedForActor).
	const { data: invoicesData } = useInvoicesQuery({
		purchaseOrderId: id,
		page: 1,
		limit: 10,
	});
	const invoices = invoicesData?.data ?? [];
	const singleInvoice =
		invoicesData?.totalCount === 1 ? invoices[0] : undefined;
	const closeState = singleInvoice
		? getInvoiceCloseState(singleInvoice, user.permissions)
		: { closedForViewer: false, label: null };
	const isClosedForMe = closeState.closedForViewer;

	const canViewInbox = hasAnyPermission(
		user.permissions,
		PERMISSIONS.INBOX_VIEW.value
	);

	const tabFromUrl = searchParams.get('tab');
	const activeTab =
		tabFromUrl && VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'invoices';

	const handleTabChange = (value: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set('tab', value);
		router.replace(`?${params.toString()}`, { scroll: false });
	};

	return (
		<>
			<PageHeader breadcrumbs={['Billing', purchaseOrder?.poNumber ?? '']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='flex items-center gap-2 px-6 pt-4'>
					<Button
						variant='ghost'
						size='sm'
						className='gap-1.5 text-muted-foreground'
						onClick={() => router.push('/billing')}
					>
						<ArrowLeft className='size-4' />
						Billing
					</Button>
				</div>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : purchaseOrder ? (
					<>
						<Card className='rounded-2xl mx-6 p-4 gap-0 shadow-none'>
							<div className='flex items-start justify-between mb-2'>
								<div className='flex items-center gap-2'>
									<h1 className='text-lg font-bold font-mono'>
										{purchaseOrder.poNumber}
									</h1>
									{closeState.label && (
										<Badge
											variant='outline'
											className={
												closeState.label === 'Closed'
													? 'gap-1.5 rounded-full px-3 text-[13px] font-medium bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700'
													: 'gap-1.5 rounded-full px-3 text-[13px] font-medium bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700'
											}
										>
											<span
												className={`inline-block size-2 rounded-full ${closeState.label === 'Closed' ? 'bg-green-500' : 'bg-amber-500'}`}
											/>
											{closeState.label}
										</Badge>
									)}
								</div>
								<div className='flex items-center gap-2'>
									{singleInvoice && (
										<BillingAuditTrail
											id={singleInvoice.id}
											invoiceNumber={singleInvoice.invoiceNumber}
										/>
									)}
									{canViewInbox && (
										<Button variant='outline' size='sm' asChild>
											<Link
												href={`/inbox?requisitionId=${purchaseOrder.requisitionId}`}
											>
												<Inbox className='size-4 mr-1.5' />
												Inbox
											</Link>
										</Button>
									)}
									{isClosedForMe && singleInvoice && (
										<ReopenInvoiceButton invoiceId={singleInvoice.id} />
									)}
									<InvoiceCloseButton
										purchaseOrderId={purchaseOrder.id}
										closeRole='handler'
									/>
									<InvoiceCloseButton
										purchaseOrderId={purchaseOrder.id}
										closeRole='accounts'
									/>
								</div>
							</div>
							{isClosedForMe && (
								<div
									className={
										closeState.label === 'Closed'
											? 'mb-3 flex items-center gap-2 rounded-md bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 px-3 py-2 text-sm text-green-800 dark:text-green-400'
											: 'mb-3 flex items-center gap-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-sm text-amber-800 dark:text-amber-400'
									}
								>
									<CheckCircle2 className='size-4 shrink-0' />
									{closeState.label === 'Closed' ? (
										<>
											This invoice is{' '}
											<span className='font-semibold'>closed</span> - read only.
											Reopen it first to make changes.
										</>
									) : (
										<>
											This invoice is{' '}
											<span className='font-semibold'>
												closed by{' '}
												{closeState.label === 'Accounts closed'
													? 'Accounts'
													: 'the Handler'}
											</span>{' '}
											- read only for you. Reopen it first to make changes.
										</>
									)}
								</div>
							)}
							<div className='grid grid-cols-4 gap-x-6 gap-y-4'>
								<DetailField
									uppercase
									label='Supplier'
									value={purchaseOrder.toSupplier}
								/>
								<DetailField
									uppercase
									label='Requisition'
									value={purchaseOrder.requisitionNumber}
								/>
								<DetailField
									uppercase
									label='Organisation'
									value={purchaseOrder.requisition?.organisation?.name}
								/>
								<DetailField
									uppercase
									label='Payment terms'
									value={
										paymentTermsDisplay ? (
											<Tooltip>
												<TooltipTrigger asChild>
													<span className='block truncate cursor-default'>
														{paymentTermsDisplay}
													</span>
												</TooltipTrigger>
												<TooltipContent side='top' className='max-w-xs'>
													{paymentTermsDisplay}
												</TooltipContent>
											</Tooltip>
										) : undefined
									}
								/>
							</div>
						</Card>

						<PoGoodsReceiptCard purchaseOrder={purchaseOrder} />

						<Tabs value={activeTab} onValueChange={handleTabChange}>
							<div className='sticky top-0 z-50 bg-background border-b border-border/60 px-6 py-2'>
								<TabsList>
									<TabsTrigger value='invoices' className='gap-1.5'>
										<Receipt className='size-4' />
										Supplier invoices
									</TabsTrigger>
									<TabsTrigger value='documents' className='gap-1.5'>
										<FolderOpen className='size-4' />
										Documents
									</TabsTrigger>
								</TabsList>
							</div>
							<TabsContent value='invoices' className='px-6'>
								<PoInvoicesTab purchaseOrderId={purchaseOrder.id} />
							</TabsContent>
							<TabsContent value='documents' className='px-6'>
								<div className='pt-2'>
									<DocumentsPanel
										category={DocumentCategoryEnum.REQUEST}
										referenceId={purchaseOrder.requisitionId}
									/>
								</div>
							</TabsContent>
						</Tabs>
					</>
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Purchase order not found.
					</div>
				)}
			</div>
		</>
	);
}
