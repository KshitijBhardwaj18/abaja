import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType } from '@repo/types';
import { hasAnyPermission } from '@repo/utils';
import {
	BadgeDollarSignIcon,
	Banknote,
	Box,
	Boxes,
	Building2,
	Container,
	FileBadge,
	FileCheck,
	FileText,
	GaugeCircle,
	Globe,
	Inbox,
	LayoutTemplate,
	type LucideIcon,
	Package,
	Plane,
	Ruler,
	ScrollText,
	Tag,
	Truck,
	Users,
	Wrench,
} from 'lucide-react';

export interface NavItem {
	title: string;
	url: string;
	icon: LucideIcon;
	isHidden?: boolean;
}

export interface NavGroup {
	label?: string;
	items: NavItem[];
}

const APP_ROUTES = (
	user: AuthContextType
): { userRoutes: NavGroup[]; adminRoutes: NavGroup[] } => {
	const { permissions = [] } = user;

	const userRoutes: NavGroup[] = [
		{
			items: [{ title: 'Dashboard', url: '/dashboard', icon: GaugeCircle }],
		},
		{
			label: 'Procurement',
			items: [
				{
					title: 'Requests',
					url: '/requests',
					icon: ScrollText,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.REQUESTS_VIEW.value
					),
				},
				{
					title: 'Inbox',
					url: '/inbox',
					icon: Inbox,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.INBOX_VIEW.value
					),
				},
			],
		},
		{
			label: 'Master Data',
			items: [
				{
					title: 'Items',
					url: '/master-data/items',
					icon: Package,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.ITEMS_VIEW.value
					),
				},
				{
					title: 'Services',
					url: '/master-data/services',
					icon: Wrench,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.ITEMS_VIEW.value
					),
				},
				{
					title: 'Carton',
					url: '/master-data/cartons',
					icon: Box,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.CARTONS_VIEW.value
					),
				},
				{
					title: 'Box / Label',
					url: '/master-data/box-labels',
					icon: LayoutTemplate,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.BOX_LABELS_VIEW.value
					),
				},
				{
					title: 'Container Types',
					url: '/master-data/container-types',
					icon: Container,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.CONTAINER_TYPES_VIEW.value
					),
				},
				{
					title: 'Documents',
					url: '/master-data/documents-types',
					icon: FileText,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.DOCUMENT_TYPES_VIEW.value
					),
				},
				{
					title: 'Airlines',
					url: '/master-data/airlines',
					icon: Plane,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.AIRLINES_VIEW.value
					),
				},
				{
					title: 'Suppliers',
					url: '/suppliers',
					icon: Truck,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.SUPPLIERS_VIEW.value
					),
				},
				{
					title: 'Organisations',
					url: '/master-data/organisations',
					icon: Building2,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.ORGANISATIONS_VIEW.value
					),
				},
				{
					title: 'Categories',
					url: '/master-data/categories',
					icon: Tag,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.CATEGORIES_VIEW.value
					),
				},
				{
					title: 'Units of Measure',
					url: '/master-data/uom',
					icon: Ruler,
					isHidden: !hasAnyPermission(permissions, PERMISSIONS.UOM_VIEW.value),
				},
				{
					title: 'Currencies',
					url: '/master-data/currencies',
					icon: Banknote,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.CURRENCY_VIEW.value
					),
				},
				{
					title: 'Payment Terms',
					url: '/master-data/payment-terms',
					icon: BadgeDollarSignIcon,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.PAY_TERMS_VIEW.value
					),
				},
				{
					title: 'Permits',
					url: '/master-data/permits',
					icon: FileCheck,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.PERMITS_VIEW.value
					),
				},
				{
					title: 'Exemptions',
					url: '/master-data/exemptions',
					icon: FileBadge,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.EXEMPTIONS_VIEW.value
					),
				},
				{
					title: 'Ports and Airports',
					url: '/master-data/ports-and-airports',
					icon: Globe,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.PORTS_AND_AIRPORTS_VIEW.value
					),
				},
			],
		},
	];

	const adminRoutes: NavGroup[] = [
		{
			label: 'Management',
			items: [
				{
					title: 'Users',
					url: '/admin/users',
					icon: Users,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.USERS_VIEW.value
					),
				},
				{
					title: 'Designations',
					url: '/admin/designations',
					icon: Boxes,
					isHidden: !hasAnyPermission(
						permissions,
						PERMISSIONS.DESIGNATIONS_VIEW.value
					),
				},
			],
		},
	];

	return { userRoutes, adminRoutes };
};

export default APP_ROUTES;
