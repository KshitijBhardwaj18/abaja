'use client';

import { PERMISSIONS } from '@repo/constants';
import { Button } from '@repo/ui/components/button';
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@repo/ui/components/tabs';
import { Download, Plus, Upload } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import {
	useExportOrganisations,
	useExportSites,
	useOrganisationStatsQuery,
} from '@/queries';
import LoadingButton from '../general/LoadingButton';
import RoleWrapper from '../RoleWrapper';
import { OrganisationSitesComponent } from './OrganisationSitesComponent';
import { OrganisationsComponent } from './OrganisationsComponent';
import { OrganisationMetrics } from './organisation-metrics';
import { UploadOrganisationsDialog } from './UploadOrganisationsDialog';
import { UploadSitesDialog } from './UploadSitesDialog';

export function OrganisationsAndSiteComponent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const activeTab = searchParams.get('tab') || 'orgs';
	const orgExportMutation = useExportOrganisations();
	const sitesExportMutation = useExportSites();
	const { data: stats } = useOrganisationStatsQuery();
	const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>([]);
	const [selectedSiteIds, setSelectedSiteIds] = useState<string[]>([]);
	const [showUpload, setShowUpload] = useState(false);
	const [showSitesUpload, setShowSitesUpload] = useState(false);

	const orgCount = stats?.totalOrganisations ?? 0;
	const siteCount = stats?.totalSites ?? 0;

	const isOrgsTab = activeTab === 'orgs';
	const selectedIds = isOrgsTab ? selectedOrgIds : selectedSiteIds;
	const hasSelection = selectedIds.length > 0;
	const isExporting = isOrgsTab
		? orgExportMutation.isPending
		: sitesExportMutation.isPending;

	const handleTabChange = (tab: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set('tab', tab);
		router.replace(`?${params.toString()}`, { scroll: false });
	};

	const handleAdd = () => {
		if (isOrgsTab) {
			router.push('/master-data/organisations/new');
		} else {
			router.push('/master-data/organisations/sites/new');
		}
	};

	const handleExport = () => {
		if (isOrgsTab) {
			orgExportMutation.mutate({ ids: selectedOrgIds });
		} else {
			sitesExportMutation.mutate({ ids: selectedSiteIds });
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Organisations & Sites']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Organisations & Sites'
					description='Every organisation, the categories chosen for it and the sites under it. Add or edit it all on one page.'
					actions={
						<>
							<RoleWrapper
								permissions={[PERMISSIONS.ORGANISATIONS_IMPORT.value]}
							>
								<Button
									variant='outline'
									onClick={() =>
										isOrgsTab ? setShowUpload(true) : setShowSitesUpload(true)
									}
								>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper
								permissions={[PERMISSIONS.ORGANISATIONS_EXPORT.value]}
							>
								<LoadingButton
									variant='outline'
									isLoading={isExporting}
									disabled={!hasSelection || isExporting}
									onClick={handleExport}
								>
									{!isExporting && <Download className='size-4 mr-1.5' />}
									{hasSelection ? `Export (${selectedIds.length})` : 'Export'}
								</LoadingButton>
							</RoleWrapper>
							<RoleWrapper
								permissions={[PERMISSIONS.ORGANISATIONS_CREATE.value]}
							>
								<Button onClick={handleAdd} className='text-white'>
									<Plus className='size-4 mr-1.5' />
									Add {isOrgsTab ? 'Organisation' : 'Site'}
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<OrganisationMetrics />

				<Tabs value={activeTab} onValueChange={handleTabChange}>
					<TabsList className='mb-1'>
						<TabsTrigger value='orgs'>Organisations ({orgCount})</TabsTrigger>
						<TabsTrigger value='sites'>Sites ({siteCount})</TabsTrigger>
					</TabsList>

					<TabsContent value='orgs'>
						<OrganisationsComponent onSelectedIdsChange={setSelectedOrgIds} />
					</TabsContent>

					<TabsContent value='sites'>
						<OrganisationSitesComponent
							onSelectedIdsChange={setSelectedSiteIds}
						/>
					</TabsContent>
				</Tabs>
			</div>

			<UploadOrganisationsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>
			<UploadSitesDialog
				open={showSitesUpload}
				onClose={() => setShowSitesUpload(false)}
			/>
		</>
	);
}
