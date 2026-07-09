'use client';

import { SidebarTrigger } from '@repo/ui/components/sidebar';
import { Fragment } from 'react';

interface PageHeaderProps {
	breadcrumbs: string[];
}

export function PageHeader({ breadcrumbs }: PageHeaderProps) {
	return (
		<header className='flex h-[50px] shrink-0 items-center gap-2 border-b px-6'>
			<SidebarTrigger className='md:hidden' />
			<nav className='flex min-w-0 items-center gap-1.5 text-sm'>
				{breadcrumbs.map((crumb, i) => (
					<Fragment key={crumb}>
						{i > 0 && <span className='text-muted-foreground'>/</span>}
						<span
							className={
								i === breadcrumbs.length - 1
									? 'font-medium text-foreground'
									: 'text-muted-foreground'
							}
						>
							{crumb}
						</span>
					</Fragment>
				))}
			</nav>
		</header>
	);
}
