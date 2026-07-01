import { SidebarInset, SidebarProvider } from '@repo/ui/components/sidebar';
import type React from 'react';
import { AppSidebar } from '@/components/app-sidebar';

const PortalLayout = ({ children }: { children: React.ReactNode }) => {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<div className='flex h-dvh min-w-0 flex-col overflow-y-auto'>
					{children}
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
};

export default PortalLayout;
