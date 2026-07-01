'use client';

import { PERMISSIONS } from '@repo/constants';
import { PermissionValueType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from '@repo/ui/components/command';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { Separator } from '@repo/ui/components/separator';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { cn } from '@repo/ui/lib/utils';
import { CheckIcon, ChevronDown, LockIcon, XIcon } from 'lucide-react';
import * as React from 'react';

export interface InheritedPermission {
	source: string;
	sourceType: 'vertical' | 'designation';
}

interface PermissionsSelectorProps {
	value?: PermissionValueType[];
	onChange: (value: PermissionValueType[]) => void;
	inheritedPermissions?: Record<string, InheritedPermission[]>;
	/** @deprecated Use `inheritedPermissions` instead */
	excludePermissions?: string[];
	placeholder?: string;
	searchPlaceholder?: string;
	emptyMessage?: string;
	disabled?: boolean;
	className?: string;
	disableSelectAll?: boolean;
}

export const PermissionsSelector = React.forwardRef<
	HTMLButtonElement,
	PermissionsSelectorProps
>(
	(
		{
			value = [],
			onChange,
			inheritedPermissions = {},
			excludePermissions = [],
			placeholder = 'No permissions selected',
			searchPlaceholder = 'Search permissions...',
			emptyMessage = 'No permissions found.',
			disabled = false,
			className,
			disableSelectAll = false,
		},
		ref
	) => {
		const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);

		const inheritedSet = React.useMemo(
			() => new Set(Object.keys(inheritedPermissions)),
			[inheritedPermissions]
		);

		const excludeSet = React.useMemo(
			() => new Set(excludePermissions),
			[excludePermissions]
		);

		const allOptions = React.useMemo(
			() =>
				Object.values(PERMISSIONS).filter(
					(p) => !p.isAdminOnly && !excludeSet.has(p.value)
				),
			[excludeSet]
		);

		const selectableOptions = React.useMemo(
			() => allOptions.filter((p) => !inheritedSet.has(p.value)),
			[allOptions, inheritedSet]
		);

		const handleInputKeyDown = (
			event: React.KeyboardEvent<HTMLInputElement>
		) => {
			if (event.key === 'Enter') {
				setIsPopoverOpen(true);
			} else if (event.key === 'Backspace' && !event.currentTarget.value) {
				const newSelectedValues = [...value];
				newSelectedValues.pop();
				onChange(newSelectedValues);
			}
		};

		const toggleOption = (optionValue: PermissionValueType) => {
			if (inheritedSet.has(optionValue)) return;
			const newSelectedValues = value.includes(optionValue)
				? value.filter((v) => v !== optionValue)
				: [...value, optionValue];
			onChange(newSelectedValues);
		};

		const handleClear = () => {
			onChange([]);
		};

		const handleTogglePopover = () => {
			if (!disabled) {
				setIsPopoverOpen((prev) => !prev);
			}
		};

		const toggleAll = () => {
			if (value.length === selectableOptions.length) {
				handleClear();
			} else {
				const allValues = selectableOptions.map((option) => option.value);
				onChange(allValues);
			}
		};

		const directCount = React.useMemo(
			() => value.filter((v) => !inheritedSet.has(v)).length,
			[value, inheritedSet]
		);

		const totalSelected = directCount + inheritedSet.size;
		const displayText =
			totalSelected > 0
				? `${totalSelected} permission${totalSelected > 1 ? 's' : ''} (${inheritedSet.size} inherited)`
				: placeholder;
		const displayTextNoInherited =
			value.length > 0
				? `Selected ${value.length} permission${value.length > 1 ? 's' : ''}`
				: placeholder;

		const hasInherited = inheritedSet.size > 0;

		return (
			<Popover
				open={isPopoverOpen}
				onOpenChange={setIsPopoverOpen}
				modal={true}
			>
				<PopoverTrigger asChild>
					<button
						ref={ref}
						type='button'
						onClick={handleTogglePopover}
						disabled={disabled}
						className={cn(
							'border-input bg-background flex h-9 w-full items-center justify-between rounded-md border px-3 py-2 text-sm',
							disabled && 'cursor-not-allowed opacity-50',
							!totalSelected && 'text-muted-foreground',
							className
						)}
					>
						<span className='truncate'>
							{hasInherited ? displayText : displayTextNoInherited}
						</span>
						<div className='flex items-center gap-1'>
							{value.length > 0 && (
								<>
									<XIcon
										className='text-muted-foreground h-4 w-4 cursor-pointer hover:text-foreground'
										onClick={(event) => {
											event.preventDefault();
											event.stopPropagation();
											handleClear();
										}}
									/>
									<Separator orientation='vertical' className='h-4' />
								</>
							)}
							<ChevronDown className='text-muted-foreground h-4 w-4' />
						</div>
					</button>
				</PopoverTrigger>
				<PopoverContent
					className='!w-(--radix-popover-trigger-width) p-0'
					align='start'
					sideOffset={4}
					onEscapeKeyDown={() => setIsPopoverOpen(false)}
				>
					<Command>
						<CommandInput
							placeholder={searchPlaceholder}
							onKeyDown={handleInputKeyDown}
						/>
						<CommandList>
							<CommandEmpty>{emptyMessage}</CommandEmpty>

							{hasInherited && (
								<CommandGroup heading='Inherited'>
									{allOptions
										.filter((opt) => inheritedSet.has(opt.value))
										.map((option) => {
											const sources = inheritedPermissions[option.value] ?? [];
											return (
												<InheritedPermissionItem
													key={option.value}
													option={option}
													sources={sources}
												/>
											);
										})}
								</CommandGroup>
							)}

							<CommandGroup heading={hasInherited ? 'Additional' : undefined}>
								{!disableSelectAll && (
									<CommandItem
										key='all'
										onSelect={toggleAll}
										className='cursor-pointer'
									>
										<div
											className={cn(
												'border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border',
												value.length === selectableOptions.length
													? 'bg-primary text-primary-foreground'
													: 'opacity-50 [&_svg]:invisible'
											)}
										>
											<CheckIcon className='text-primary-foreground h-4 w-4' />
										</div>
										<span>(Select All)</span>
									</CommandItem>
								)}
								{selectableOptions.map((option) => {
									const isSelected = value.includes(option.value);
									return (
										<CommandItem
											key={option.value}
											value={option.value}
											onSelect={() => toggleOption(option.value)}
											className='cursor-pointer'
										>
											<div
												className={cn(
													'border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border',
													isSelected
														? 'bg-primary text-primary-foreground'
														: 'opacity-50 [&_svg]:invisible'
												)}
											>
												<CheckIcon className='text-primary-foreground h-4 w-4' />
											</div>
											<div className='flex flex-col'>
												<span className='text-sm'>{option.description}</span>
												<span className='text-muted-foreground text-xs'>
													{option.value}
												</span>
											</div>
										</CommandItem>
									);
								})}
							</CommandGroup>
							<CommandSeparator />
							<CommandGroup>
								<div className='flex items-center justify-between'>
									{value.length > 0 && (
										<>
											<CommandItem
												onSelect={handleClear}
												className='flex-1 cursor-pointer justify-center'
											>
												Clear
											</CommandItem>
											<Separator
												orientation='vertical'
												className='flex h-full min-h-6'
											/>
										</>
									)}
									<CommandItem
										onSelect={() => setIsPopoverOpen(false)}
										className='max-w-full flex-1 cursor-pointer justify-center'
									>
										Close
									</CommandItem>
								</div>
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>
		);
	}
);

PermissionsSelector.displayName = 'PermissionsSelector';

interface InheritedPermissionItemProps {
	readonly option: {
		readonly value: string;
		readonly description: string;
	};
	readonly sources: readonly InheritedPermission[];
}

const sourceTypeLabels: Record<InheritedPermission['sourceType'], string> = {
	vertical: 'Vertical',
	designation: 'Designation',
};

function InheritedPermissionItem({
	option,
	sources,
}: InheritedPermissionItemProps) {
	const sourceLabel = sources
		.map((s) => `${sourceTypeLabels[s.sourceType]}: ${s.source}`)
		.join(', ');

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<CommandItem
					value={option.value}
					disabled
					className='cursor-default opacity-70'
				>
					<div className='bg-primary p-2.5 border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border'>
						<LockIcon className='text-primary-foreground size-4' />
					</div>
					<div className='flex min-w-0 flex-1 flex-col'>
						<div className='flex items-center gap-2'>
							<span className='text-sm'>{option.description}</span>
							{sources.map((s) => (
								<Badge
									key={`${s.sourceType}-${s.source}`}
									variant='secondary'
									className='h-4 shrink-0 px-1.5 text-[10px]'
								>
									{s.source}
								</Badge>
							))}
						</div>
						<span className='text-muted-foreground text-xs'>
							{option.value}
						</span>
					</div>
				</CommandItem>
			</TooltipTrigger>
			<TooltipContent side='right'>
				<p>Inherited from {sourceLabel}</p>
			</TooltipContent>
		</Tooltip>
	);
}
