import { Module } from '@nestjs/common';
import { OrganisationsController } from './organisations.controller';
import { OrganisationSitesService } from './services/organisation-sites.service';
import { OrganisationsService } from './services/organisations.service';
import { OrganisationsExportService } from './services/organisations-export.service';
import { SitesExportService } from './services/sites-export.service';

@Module({
	providers: [
		OrganisationsService,
		OrganisationsExportService,
		SitesExportService,
		OrganisationSitesService,
	],
	controllers: [OrganisationsController],
})
export class OrganisationsModule {}
