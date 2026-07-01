'use client';

import { ROLES } from '@repo/constants';
import { Avatar, AvatarFallback } from '@repo/ui/components/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
	useSidebar,
} from '@repo/ui/components/sidebar';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import {
	ChevronsLeft,
	ChevronsRight,
	ChevronsUpDown,
	LayoutDashboard,
	LogOut,
	Moon,
	ShieldCheck,
	Sun,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import APP_ROUTES, { type NavGroup } from '@/config/routes.config';
import { useAuth } from '@/contexts/AuthContext';
import { useRedirect } from '@/hooks/useRedirect';

function getInitials(name: string) {
	return name
		.split(' ')
		.map((n) => n[0])
		.join('')
		.toUpperCase()
		.slice(0, 2);
}

function SidebarLogoHeader() {
	const { state, toggleSidebar } = useSidebar();
	const isCollapsed = state === 'collapsed';

	const toggleButton = (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					type='button'
					onClick={toggleSidebar}
					aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
					className='grid h-7 w-7 shrink-0 place-items-center rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-foreground transition-colors'
				>
					{isCollapsed ? (
						<ChevronsRight className='h-4 w-4' />
					) : (
						<ChevronsLeft className='h-4 w-4' />
					)}
				</button>
			</TooltipTrigger>
			<TooltipContent side='right'>
				{isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
			</TooltipContent>
		</Tooltip>
	);

	return (
		<SidebarHeader className='border-b border-sidebar-border p-0'>
			<div className='flex items-center h-[49px] px-2'>
				{isCollapsed ? (
					<div className='flex w-full justify-center'>{toggleButton}</div>
				) : (
					<>
						<Link
							href='/dashboard'
							className='flex flex-1 items-center hover:opacity-90 transition-opacity overflow-hidden'
						>
							<Image
								src='/albahja-logo.webp'
								alt='Al Bahja Group'
								width={560}
								height={190}
								className='h-8 w-auto max-w-[150px] object-contain'
								unoptimized
								priority
							/>
						</Link>
						{toggleButton}
					</>
				)}
			</div>
		</SidebarHeader>
	);
}

function SidebarNavGroups({
	groups,
	pathname,
}: {
	groups: NavGroup[];
	pathname: string;
}) {
	return (
		<>
			{groups.map((group) => {
				const visibleItems = group.items.filter((item) => !item.isHidden);
				if (visibleItems.length === 0) return null;

				return (
					<SidebarGroup key={group.label ?? 'main'}>
						{group.label && (
							<SidebarGroupLabel>{group.label}</SidebarGroupLabel>
						)}
						<SidebarGroupContent>
							<SidebarMenu>
								{visibleItems.map((item) => (
									<SidebarMenuItem key={item.url}>
										<SidebarMenuButton
											asChild
											isActive={pathname.startsWith(item.url)}
											tooltip={item.title}
										>
											<Link href={item.url}>
												<item.icon />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				);
			})}
		</>
	);
}

export function AppSidebar() {
	const user = useAuth();
	const pathname = usePathname();
	const router = useRouter();
	const { handleLogout } = useRedirect();
	const { theme, setTheme } = useTheme();

	const isAdmin = user.role === ROLES.SYSTEM_ADMIN;
	const isOnAdminRoute = pathname.startsWith('/admin');

	const { userRoutes, adminRoutes } = APP_ROUTES(user);
	const activeRoutes = isOnAdminRoute ? adminRoutes : userRoutes;

	return (
		<Sidebar collapsible='icon'>
			<SidebarLogoHeader />

			<SidebarContent>
				<SidebarNavGroups groups={activeRoutes} pathname={pathname} />
			</SidebarContent>

			<SidebarFooter>
				<SidebarMenu>
					<SidebarMenuItem>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<SidebarMenuButton
									size='lg'
									className='data-[state=open]:bg-sidebar-accent'
								>
									<Avatar className='size-8'>
										<AvatarFallback className='bg-primary text-primary-foreground text-xs'>
											{getInitials(user.name)}
										</AvatarFallback>
									</Avatar>
									<div className='grid flex-1 text-left text-sm leading-tight'>
										<span className='truncate font-medium'>{user.name}</span>
										<span className='truncate text-xs text-muted-foreground'>
											{user.email}
										</span>
									</div>
									<ChevronsUpDown className='ml-auto size-4' />
								</SidebarMenuButton>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className='w-[--radix-dropdown-menu-trigger-width] min-w-56'
								side='top'
								align='start'
								sideOffset={4}
							>
								<DropdownMenuLabel className='font-normal'>
									<div className='flex flex-col gap-1'>
										<p className='text-sm font-medium'>{user.name}</p>
										<p className='text-xs text-muted-foreground'>
											{user.email}
										</p>
									</div>
								</DropdownMenuLabel>
								<DropdownMenuSeparator />
								{isAdmin && (
									<DropdownMenuItem
										onSelect={() =>
											router.push(isOnAdminRoute ? '/' : '/admin')
										}
									>
										{isOnAdminRoute ? (
											<LayoutDashboard className='mr-2 size-4' />
										) : (
											<ShieldCheck className='mr-2 size-4' />
										)}
										{isOnAdminRoute ? 'User Dashboard' : 'Admin Dashboard'}
									</DropdownMenuItem>
								)}
								<DropdownMenuItem
									onSelect={(e) => {
										e.preventDefault();
										setTheme(theme === 'dark' ? 'light' : 'dark');
									}}
								>
									{theme === 'dark' ? (
										<Sun className='mr-2 size-4' />
									) : (
										<Moon className='mr-2 size-4' />
									)}
									{theme === 'dark' ? 'Light mode' : 'Dark mode'}
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onSelect={() => handleLogout()}
									className='text-destructive focus:text-destructive'
								>
									<LogOut className='mr-2 size-4' />
									Sign out
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>

			<SidebarRail />
		</Sidebar>
	);
}
