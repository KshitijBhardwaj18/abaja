import { PageHeader } from '@/components/page-header';

export function PortalPlaceholder({
	title,
	description = 'Coming soon.',
}: {
	title: string;
	description?: string;
}) {
	return (
		<>
			<PageHeader breadcrumbs={[title]} />
			<div className='flex flex-1 items-center justify-center p-6'>
				<p className='text-muted-foreground'>{description}</p>
			</div>
		</>
	);
}
