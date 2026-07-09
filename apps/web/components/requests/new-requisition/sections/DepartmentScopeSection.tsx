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
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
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

	// Requester options are scoped to the selected organisation — a picked
	// requester who doesn't belong to the newly selected org is no longer a
	// valid choice, so clear it and let the user re-pick from the new list.
	const prevDepartmentId = useRef(departmentId);
	useEffect(() => {
		if (prevDepartmentId.current !== departmentId) {
			prevDepartmentId.current = departmentId;
			setValue('requesterId', '');
		}
	}, [departmentId, setValue]);

	useEffect(() => {
		if (currentUser?.id && !requesterId) {
			setValue('requesterId', currentUser.id);
		}
	}, [currentUser?.id, requesterId, setValue]);

	const selectedOrg =
		organisations.find((o) => o.id === departmentId) ?? organisations[0];
	const isoFormNo =
		(selectedOrg as { isoFormNumber?: string | null } | undefined)
			?.isoFormNumber ?? '';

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
							<p className='text-xs text-muted-foreground'>
								The legal entity raising the request.
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormItem>
					<FormLabel className='text-sm font-medium'>ISO form no.</FormLabel>
					<FormControl>
						<Input
							value={isoFormNo}
							readOnly
							disabled
							placeholder='Auto-filled from the organisation.'
							className='h-9 bg-muted'
						/>
					</FormControl>
					<p className='text-xs text-muted-foreground'>
						Auto-filled from the organisation.
					</p>
				</FormItem>
			</div>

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
						<p className='text-xs text-muted-foreground'>
							Raising on behalf of someone? Update the requester.
						</p>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={control}
				name='remarks'
				render={({ field }) => (
					<FormItem>
						<FormLabel className='text-sm font-medium'>Notes</FormLabel>
						<FormControl>
							<Textarea
								{...field}
								placeholder='Purpose, justification or any extra context.'
								className='resize-none text-sm'
								rows={3}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
