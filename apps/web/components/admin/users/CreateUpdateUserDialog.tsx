'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ROLES } from '@repo/constants';
import { DesignationNameEnum } from '@repo/enums';
import { CreateUserSchema } from '@repo/schemas';
import type {
	CreateUserInput,
	PermissionValueType,
	UserType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import {
	type InheritedPermission,
	PermissionsSelector,
} from '@/components/PermissionsSelector';
import { useAllOrganisationsQuery, useDesignationsQuery } from '@/queries';
import {
	useCreateUserMutation,
	useUpdateUserMutation,
} from '@/queries/users.query';

interface CreateUpdateUserDialogProps {
	isOpen: boolean;
	onClose: () => void;
	user?: UserType | null;
}

const CreateUpdateUserDialog = ({
	isOpen,
	onClose,
	user,
}: CreateUpdateUserDialogProps) => {
	const isEditMode = !!user;
	const { mutate: createUser, isPending: isCreating } = useCreateUserMutation();
	const { mutate: updateUser, isPending: isUpdating } = useUpdateUserMutation();
	const { data: designations = [] } = useDesignationsQuery();
	const { data: organisations = [] } = useAllOrganisationsQuery();

	const getDefaultValues = useCallback(
		(u?: UserType | null): CreateUserInput => ({
			name: u?.name ?? '',
			email: u?.email ?? '',
			designationId: u?.designationId ?? '',
			isSystemAdmin: u ? u.userRole?.role?.name === ROLES.SYSTEM_ADMIN : false,
			permissions: u?.userRole?.permissions ?? [],
			organisationIds:
				u?.userOrganisations?.map((uo) => uo.organisationId) ?? [],
		}),
		[]
	);

	const form = useForm<CreateUserInput>({
		resolver: zodResolver(CreateUserSchema),
		defaultValues: getDefaultValues(user),
	});

	const isLoading = isCreating || isUpdating;
	const isSystemAdmin = form.watch('isSystemAdmin');

	const selectedDesignation = designations.find(
		(d) => d.id === form.watch('designationId')
	);
	const isRequester =
		selectedDesignation?.name === DesignationNameEnum.REQUESTER;

	const orgOptions = useMemo(
		() =>
			organisations.map((o) => ({
				value: o.id,
				label: `${o.code} - ${o.name}`,
			})),
		[organisations]
	);

	const inheritedPermissionsMap = useMemo(() => {
		const map: Record<string, InheritedPermission[]> = {};
		for (const perm of selectedDesignation?.permissions ?? []) {
			map[perm] ??= [];
			map[perm].push({
				source: selectedDesignation?.name ?? '',
				sourceType: 'designation',
			});
		}
		return map;
	}, [selectedDesignation]);

	const handleSubmit = (data: CreateUserInput) => {
		if (isEditMode && user) {
			updateUser({ userId: user.id, data }, { onSuccess: () => onClose() });
		} else {
			createUser(data, { onSuccess: () => onClose() });
		}
	};

	useEffect(() => {
		if (!isRequester) {
			form.setValue('organisationIds', []);
		}
	}, [isRequester, form]);

	useEffect(() => {
		const inheritedSet = new Set(Object.keys(inheritedPermissionsMap));
		const currentPerms = form.getValues('permissions');
		const filtered = currentPerms?.filter((p) => !inheritedSet.has(p)) ?? [];
		if (filtered.length !== (currentPerms?.length ?? 0)) {
			form.setValue('permissions', filtered);
		}
	}, [inheritedPermissionsMap, form]);

	useEffect(() => {
		if (isOpen) {
			form.reset(getDefaultValues(user));
		}
	}, [isOpen, form, getDefaultValues, user]);

	const title = isEditMode ? 'Edit User' : 'Add User';
	const description = isEditMode
		? 'Update user details below'
		: 'Add a new user by filling the details below';

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='max-w-xl max-h-[90vh] overflow-y-auto'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className='space-y-6'
					>
						<FormField
							control={form.control}
							name='name'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Full Name</FormLabel>
									<FormControl>
										<Input {...field} placeholder='Enter full name' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='email'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email</FormLabel>
									<FormControl>
										<Input
											{...field}
											type='email'
											placeholder='Enter email address'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='designationId'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Designation</FormLabel>
									<FormControl>
										<Select value={field.value} onValueChange={field.onChange}>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select a designation' />
											</SelectTrigger>
											<SelectContent>
												{designations.map((designation) => (
													<SelectItem
														key={designation.id}
														value={designation.id}
													>
														{designation.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						{isRequester && (
							<FormField
								control={form.control}
								name='organisationIds'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Organisations</FormLabel>
										<FormDescription>
											Select the organisations this requester belongs to.
										</FormDescription>
										<FormControl>
											<MultiSelect
												options={orgOptions}
												onValueChange={field.onChange}
												defaultValue={field.value ?? []}
												placeholder='Select organisations'
												maxCount={2}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}
						<FormField
							control={form.control}
							name='permissions'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Permissions</FormLabel>
									<FormDescription>
										Select permissions in addition to the inherited permissions.
									</FormDescription>
									<FormControl>
										<PermissionsSelector
											value={field.value as PermissionValueType[]}
											onChange={field.onChange}
											inheritedPermissions={inheritedPermissionsMap}
											disabled={isSystemAdmin}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='isSystemAdmin'
							render={({ field }) => (
								<FormItem className='flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4'>
									<FormControl>
										<Checkbox
											checked={field.value}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
									<div className='space-y-1 leading-none'>
										<FormLabel>System Administrator</FormLabel>
										<FormDescription>
											Grants access to all permissions and administrative
											functions
										</FormDescription>
									</div>
								</FormItem>
							)}
						/>
						<DialogFooter>
							<Button type='button' variant='outline' onClick={onClose}>
								Cancel
							</Button>
							<LoadingButton
								type='submit'
								className='text-white'
								isLoading={isLoading}
							>
								{isEditMode ? 'Update' : 'Create'}
							</LoadingButton>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default CreateUpdateUserDialog;
