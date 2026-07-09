'use client';

import type { UserType } from '@repo/types';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { useUsersQuery } from '@/queries';
import CreateUpdateUserDialog from './CreateUpdateUserDialog';
import { UsersHeader } from './users-header';
import { UsersTable } from './users-table';

export function UserComponent() {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
	const [showDialog, setShowDialog] = useState(false);

	const { data, isLoading } = useUsersQuery({ page, limit: pageSize });

	const users = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleAddUser = () => {
		setSelectedUser(null);
		setShowDialog(true);
	};

	const handleEditUser = (userId: string) => {
		const user = users.find((u) => u.id === userId);
		if (user) {
			setSelectedUser(user);
			setShowDialog(true);
		}
	};

	const handleCloseDialog = () => {
		setSelectedUser(null);
		setShowDialog(false);
	};

	return (
		<>
			<PageHeader breadcrumbs={['Admin', 'Users']} />
			<div className='flex-1 overflow-y-auto p-6 space-y-6'>
				<UsersHeader onAddUser={handleAddUser} />
				<UsersTable
					data={users}
					isLoading={isLoading}
					page={page}
					totalCount={totalCount}
					pageSize={pageSize}
					onPageChange={setPage}
					onPageSizeChange={setPageSize}
					onEdit={handleEditUser}
				/>
			</div>

			<CreateUpdateUserDialog
				isOpen={showDialog}
				onClose={handleCloseDialog}
				user={selectedUser}
			/>
		</>
	);
}
