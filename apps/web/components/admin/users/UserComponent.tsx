'use client';

import type { UserType } from '@repo/types';
import { useCallback, useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { useToggleUserStatusMutation, useUsersQuery } from '@/queries';
import CreateUpdateUserDialog from './CreateUpdateUserDialog';
import { UsersHeader } from './users-header';
import { UsersTable } from './users-table';

const PAGE_SIZE = 10;

export function UserComponent() {
	const [page, setPage] = useState(1);
	const [togglingUserId, setTogglingUserId] = useState<string | null>(null);
	const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
	const [showDialog, setShowDialog] = useState(false);

	const { data, isLoading } = useUsersQuery({ page, limit: PAGE_SIZE });
	const toggleStatus = useToggleUserStatusMutation();

	const users = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleToggleStatus = useCallback(
		(userId: string) => {
			setTogglingUserId(userId);
			toggleStatus.mutate(userId, {
				onSettled: () => setTogglingUserId(null),
			});
		},
		[toggleStatus]
	);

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
					pageSize={PAGE_SIZE}
					onPageChange={setPage}
					onToggleStatus={handleToggleStatus}
					onEdit={handleEditUser}
					togglingUserId={togglingUserId}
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
