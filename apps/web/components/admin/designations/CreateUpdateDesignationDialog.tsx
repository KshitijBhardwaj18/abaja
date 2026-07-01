'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DESIGNATION_LEVELS } from '@repo/constants';
import {
	DESIGNATION_NAME_LABELS,
	DesignationLevelEnum,
	DesignationNameEnum,
} from '@repo/enums';
import { CreateDesignationSchema } from '@repo/schemas';
import type {
	CreateDesignationInput,
	DesignationType,
	PermissionValueType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Textarea } from '@repo/ui/components/textarea';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import SearchableSelect from '@/components/general/SearchableSelect';
import { PermissionsSelector } from '@/components/PermissionsSelector';
import {
	useCreateDesignationMutation,
	useUpdateDesignationMutation,
} from '@/queries/designations.query';

interface CreateUpdateDesignationDialogProps {
	isOpen: boolean;
	onClose: () => void;
	designation?: DesignationType | null;
}

const CreateUpdateDesignationDialog = ({
	isOpen,
	onClose,
	designation,
}: CreateUpdateDesignationDialogProps) => {
	const isEditMode = !!designation;
	const { mutate: createDesignation, isPending: isCreating } =
		useCreateDesignationMutation();
	const { mutate: updateDesignation, isPending: isUpdating } =
		useUpdateDesignationMutation();

	const designationOptions = useMemo(
		() =>
			Object.values(DesignationNameEnum).map((key) => ({
				label: DESIGNATION_NAME_LABELS[key],
				value: key,
			})),
		[]
	);

	const getDefaultValues = useCallback(
		(d?: DesignationType | null) => ({
			name: (d?.name ?? '') as DesignationNameEnum,
			level: (d?.level ?? '') as DesignationLevelEnum,
			label: d?.label ?? '',
			description: d?.description ?? '',
			permissions: d?.permissions ?? [],
		}),
		[]
	);

	const form = useForm<CreateDesignationInput>({
		resolver: zodResolver(CreateDesignationSchema),
		defaultValues: getDefaultValues(designation),
	});

	const isLoading = isCreating || isUpdating;

	const handleNameChange = (value: string) => {
		form.setValue('name', value, { shouldValidate: true, shouldDirty: true });
		const enumKey = value as DesignationNameEnum;
		if (DESIGNATION_NAME_LABELS[enumKey]) {
			form.setValue('label', DESIGNATION_NAME_LABELS[enumKey], {
				shouldDirty: true,
			});
		}
	};

	const handleSubmit = (data: CreateDesignationInput) => {
		if (isEditMode && designation) {
			updateDesignation(
				{ designationId: designation.id, data },
				{ onSuccess: () => onClose() }
			);
		} else {
			createDesignation(data, { onSuccess: () => onClose() });
		}
	};

	useEffect(() => {
		if (isOpen) {
			form.reset(getDefaultValues(designation));
		}
	}, [isOpen, form, getDefaultValues, designation]);

	const title = isEditMode ? 'Edit Designation' : 'Add Designation';
	const dialogDescription = isEditMode
		? 'Update designation details below'
		: 'Add a new designation by filling the details below';

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='max-w-xl max-h-[90vh] overflow-y-auto'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{dialogDescription}</DialogDescription>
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
									<FormLabel>Designation</FormLabel>
									<FormControl>
										<SearchableSelect
											options={designationOptions}
											value={field.value}
											onChange={handleNameChange}
											placeholder='Select a designation'
											searchPlaceholder='Search designations...'
											disabled={isEditMode}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='level'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Level</FormLabel>
									<FormControl>
										<Select
											value={field.value}
											onValueChange={field.onChange}
											disabled={isEditMode}
										>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select a level' />
											</SelectTrigger>
											<SelectContent>
												{DESIGNATION_LEVELS.map((level) => (
													<SelectItem key={level} value={level}>
														{level}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='description'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Description</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											placeholder='Enter designation description'
											rows={3}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='permissions'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Permissions</FormLabel>
									<FormDescription>
										Select permissions that users with this designation will
										inherit.
									</FormDescription>
									<FormControl>
										<PermissionsSelector
											value={(field.value ?? []) as PermissionValueType[]}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter>
							<Button type='button' variant='outline' onClick={onClose}>
								Cancel
							</Button>
							<LoadingButton type='submit' isLoading={isLoading}>
								{isEditMode ? 'Update' : 'Create'}
							</LoadingButton>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default CreateUpdateDesignationDialog;
