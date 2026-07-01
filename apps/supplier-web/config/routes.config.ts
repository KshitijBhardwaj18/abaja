import {
	ClipboardCheck,
	FileText,
	LayoutDashboard,
	type LucideIcon,
	Package,
} from 'lucide-react';

export interface NavItem {
	title: string;
	url: string;
	icon: LucideIcon;
}

export interface NavGroup {
	label?: string;
	items: NavItem[];
}

export const SUPPLIER_NAV: NavGroup[] = [
	{
		items: [
			{ title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
			{ title: 'Purchase Orders', url: '/purchase-orders', icon: Package },
			{ title: 'RFQ', url: '/rfq', icon: FileText },
			{ title: 'Onboarding', url: '/onboarding', icon: ClipboardCheck },
		],
	},
];
