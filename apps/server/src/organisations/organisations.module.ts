import { Module } from '@nestjs/common';
import { OrganisationsController } from './organisations.controller';
import { OrganisationSitesService } from './services/organisation-sites.service';
import { OrganisationsService } from './services/organisations.service';
import { OrganisationsExportService } from './services/organisations-export.service';
import { OrganisationsImportService } from './services/organisations-import.service';
import { OrganisationsParseService } from './services/organisations-parse.service';
import { SitesExportService } from './services/sites-export.service';

@Module({
	providers: [
		OrganisationsService,
		OrganisationsExportService,
		OrganisationsImportService,
		OrganisationsParseService,
		SitesExportService,
		OrganisationSitesService,
	],
	controllers: [OrganisationsController],
})
export class OrganisationsModule {}
