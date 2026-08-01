'use client';

import { DesignationNameEnum } from '@repo/enums';
import type { CreateRequisitionInput } from '@repo/types';
import { Combobox } from '@repo/ui/components/combobox';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { useEffect, useRef } from 'react';
import { type UseFormReturn, useWatch } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { useAllOrganisationsQuery, useAllUsersQuery } from '@/queries';

interface DepartmentScopeSectionProps {
	form: UseFormReturn<CreateRequisitionInput>;
}

export function DepartmentScopeSection({ form }: DepartmentScopeSectionProps) {
	const { control, setValue } = form;
	const { data: organisations = [] } = useAllOrganisationsQuery();

	const departmentId = useWatch({ control, name: 'departmentId' });
	const requesterId = useWatch({ control, name: 'requesterId' });

	const { data: usersData } = useAllUsersQuery({
		designation: DesignationNameEnum.REQUESTER,
		organisationId: departmentId || undefined,
	});
	const users = usersData ?? [];
	const currentUser = useAuth();

	useEffect(() => {
		if (organisations.length > 0 && !departmentId && organisations[0]) {
			setValue('departmentId', organisations[0].id);
		}
	}, [organisations, departmentId, setValue]);

	// Requester options are scoped to the selected organisation - a picked
	// requester who doesn't belong to the newly selected org is no longer a
	// valid choice, so clear it and let the user re-pick from the new list.
	const prevDepartmentId = useRef(departmentId);
	useEffect(() => {
		if (prevDepartmentId.current !== departmentId) {
			prevDepartmentId.current = departmentId;
			setValue('requesterId', '');
		}
	}, [departmentId, setValue]);

	// Only auto-pick the current user as requester when they're actually a
	// valid Requester option for this org - otherwise (e.g. a Purchase Head
	// raising on behalf of someone) leave it blank so the required-field
	// validation can do its job instead of silently defaulting to someone
	// who was never actually chosen.
	useEffect(() => {
		if (
			currentUser?.id &&
			!requesterId &&
			users.some((u) => u.id === currentUser.id)
		) {
			setValue('requesterId', currentUser.id);
		}
	}, [currentUser?.id, requesterId, users, setValue]);

	return (
		<div className='bg-card rounded-lg border p-4 space-y-4'>
			<p className='text-base font-semibold'>Request details</p>

			<div className='grid grid-cols-2 gap-6 items-start'>
				<FormField
					control={control}
					name='departmentId'
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-sm font-medium'>
								Organisation <span className='text-destructive'>*</span>
							</FormLabel>
							<FormControl>
								<Combobox
									options={organisations.map((org) => ({
										value: org.id,
										label: org.name,
									}))}
									value={field.value}
									onValueChange={field.onChange}
									placeholder='Select organisation'
									searchPlaceholder='Search organisations...'
									emptyText='No organisations found.'
									className='h-9 w-full'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name='requesterId'
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-sm font-medium'>
								Requester <span className='text-destructive'>*</span>
							</FormLabel>
							<FormControl>
								<Combobox
									options={users.map((u) => ({ value: u.id, label: u.name }))}
									value={field.value}
									onValueChange={field.onChange}
									placeholder='Select requester'
									searchPlaceholder='Search users...'
									emptyText='No users found.'
									className='h-9 w-full'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
		</div>
	);
}
