import { SidebarInset, SidebarProvider } from '@repo/ui/components/sidebar';
import type React from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { AuthProvider } from '@/contexts/AuthContext';

const MainLayout = ({ children }: { children: React.ReactNode }) => {
	return (
		<AuthProvider>
			<SidebarProvider>
				<AppSidebar />
				<SidebarInset>
					<div className='flex h-dvh min-w-0 flex-col overflow-y-auto overflow-x-hidden'>
						{children}
					</div>
				</SidebarInset>
			</SidebarProvider>
		</AuthProvider>
	);
};

export default MainLayout;
