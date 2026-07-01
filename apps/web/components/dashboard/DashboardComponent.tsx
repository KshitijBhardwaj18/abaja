'use client';

import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { useAuth } from '@/contexts/AuthContext';

export function DashboardComponent() {
	const user = useAuth();
	const [period, setPeriod] = useState('today');

	return (
		<>
			<PageHeader breadcrumbs={['Dashboard']} />
			<div className='flex-1 overflow-y-auto p-6 space-y-6'>
				<div className='flex items-start justify-between'>
					<div>
						<h1 className='text-xl font-semibold'>Welcome, {user.name}</h1>
						<p className='text-sm text-muted-foreground mt-0.5'>
							Group procurement at a glance – approvals, sourcing pipeline and
							spend.
						</p>
					</div>
					<div className='flex items-center gap-2'>
						<Select value={period} onValueChange={setPeriod}>
							<SelectTrigger className='w-40 bg-gray-100'>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value='today'>Today</SelectItem>
								<SelectItem value='weekly'>Weekly</SelectItem>
								<SelectItem value='monthly'>Monthly</SelectItem>
								<SelectItem value='quarterly'>Quarterly</SelectItem>
								<SelectItem value='annually'>Annually</SelectItem>
								<SelectItem value='custom'>Custom range</SelectItem>
							</SelectContent>
						</Select>
						{period === 'custom' && (
							<Input type='date' className='w-40 bg-gray-100' />
						)}
						<Button asChild>
							<Link href='/requests/new'>
								<Plus className='h-4 w-4' />
								New request
							</Link>
						</Button>
					</div>
				</div>
			</div>
		</>
	);
}
