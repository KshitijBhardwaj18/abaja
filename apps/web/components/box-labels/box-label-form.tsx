'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { BoxLabelFormSchema, type BoxLabelFormValues } from '@repo/schemas';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { Layers } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { FormSection } from '@/components/shared/form-section';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';

interface BoxLabelFormProps {
	onSubmit: (data: BoxLabelFormValues) => void;
	defaultValues?: Partial<BoxLabelFormValues>;
	onDirtyChange?: (isDirty: boolean) => void;
}

const FORM_DEFAULTS: Partial<BoxLabelFormValues> = {
	code: '',
	refNumber: '',
	description: '',
	sizeL: undefined,
	sizeB: undefined,
	sizeH: undefined,
	colour: '',
	board: '',
	isActive: true,
};

export function BoxLabelForm({
	onSubmit,
	defaultValues,
	onDirtyChange,
}: BoxLabelFormProps) {
	const form = useForm<BoxLabelFormValues>({
		resolver: zodResolver(BoxLabelFormSchema),
		defaultValues: { ...FORM_DEFAULTS, ...defaultValues },
	});

	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='box-label-form' onSubmit={handleSubmit} className='space-y-6'>
				<FormSection icon={Layers} title='Box / Label Details'>
					<div className='grid grid-cols-6 gap-4 items-start'>
						{/* Code */}
						<FormField
							control={form.control}
							name='code'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Code <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='e.g. BL-001'
											className='font-mono'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Ref Number */}
						<FormField
							control={form.control}
							name='refNumber'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Ref Number <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input {...field} placeholder='e.g. REF-2024-001' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Description */}
						<FormField
							control={form.control}
							name='description'
							render={({ field }) => (
								<FormItem className='col-span-6'>
									<FormLabel>
										Description <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='e.g. Ketchup 1kg retail box, 4-colour print'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Size L */}
						<FormField
							control={form.control}
							name='sizeL'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>Size (L)</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 200'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Size B */}
						<FormField
							control={form.control}
							name='sizeB'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>Size (B)</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 150'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Size H */}
						<FormField
							control={form.control}
							name='sizeH'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>Size (H)</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 100'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Colour */}
						<FormField
							control={form.control}
							name='colour'
							render={({ field }) => (
								<FormItem className='col-span-3'>
									<FormLabel>Colour</FormLabel>
									<FormControl>
										<Input {...field} placeholder='e.g. Full colour' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Board */}
						<FormField
							control={form.control}
							name='board'
							render={({ field }) => (
								<FormItem className='col-span-3'>
									<FormLabel>Board</FormLabel>
									<FormControl>
										<Input {...field} placeholder='e.g. GD2 300gsm' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Active toggle */}
						<FormField
							control={form.control}
							name='isActive'
							render={({ field }) => (
								<FormItem className='col-span-6 flex items-center justify-between mt-1'>
									<div>
										<FormLabel>Active</FormLabel>
										<p className='text-sm text-muted-foreground'>
											Inactive box/labels won&apos;t appear in selections.
										</p>
									</div>
									<FormControl>
										<Switch
											checked={field.value ?? true}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>
				</FormSection>
			</form>
		</Form>
	);
}
