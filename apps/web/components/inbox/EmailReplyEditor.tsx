'use client';

import type { ReplyMode } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { Input } from '@repo/ui/components/input';
import { Separator } from '@repo/ui/components/separator';
import { Toggle } from '@repo/ui/components/toggle';
import { cn } from '@repo/ui/lib/utils';
import { Placeholder } from '@tiptap/extension-placeholder';
import type { Editor } from '@tiptap/react';
import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import './inbox.css';
import {
	Bold,
	Check,
	ChevronDown,
	CornerUpLeft,
	Italic,
	Link2,
	List,
	ListOrdered,
	Send,
	Sparkles,
	Trash2,
	Underline as UnderlineIcon,
} from 'lucide-react';
import { useState } from 'react';

type SendPayload = {
	mode: ReplyMode;
	to: string[];
	cc: string[];
	subject: string;
	body: string;
	markReviewed: boolean;
};

type Props = {
	mode: ReplyMode;
	defaultTo: string[];
	defaultCc: string[];
	defaultSubject: string;
	/** HTML to seed the editor with (forwarded message quote, or an AI draft). */
	initialBody?: string;
	/** When set, shows the "agent drafted this" banner and an Approve & send action. */
	draftNotice?: boolean;
	isSending: boolean;
	onSend: (payload: SendPayload) => void;
	onClose: () => void;
};

const FONTS = [
	{ label: 'Sans serif', value: 'font-sans' },
	{ label: 'Serif', value: 'font-serif' },
	{ label: 'Fixed width', value: 'font-mono' },
] as const;

const parseAddresses = (value: string) =>
	value
		.split(/[,;\s]+/)
		.map((a) => a.trim())
		.filter(Boolean);

export function EmailReplyEditor({
	mode,
	defaultTo,
	defaultCc,
	defaultSubject,
	initialBody,
	draftNotice,
	isSending,
	onSend,
	onClose,
}: Props) {
	const [to, setTo] = useState(defaultTo.join(', '));
	const [cc, setCc] = useState(defaultCc.join(', '));
	const [showCc, setShowCc] = useState(defaultCc.length > 0);
	const [font, setFont] = useState<(typeof FONTS)[number]>(FONTS[0]);

	const editor = useEditor({
		immediatelyRender: false,
		shouldRerenderOnTransaction: true,
		extensions: [
			StarterKit.configure({
				heading: { levels: [1, 2, 3] },
				link: { openOnClick: false },
			}),
			Placeholder.configure({ placeholder: 'Press to write your reply…' }),
		],
		content: initialBody ?? '',
		editorProps: {
			attributes: {
				class:
					'email-compose-content min-h-[120px] px-4 py-3 text-[15px] leading-6 focus:outline-none',
			},
		},
	});

	const handleSend = (markReviewed: boolean) => {
		if (!editor) return;
		if (editor.getText().trim().length === 0) return;
		onSend({
			mode,
			to: parseAddresses(to),
			cc: parseAddresses(cc),
			subject: defaultSubject.trim(),
			body: editor.getHTML(),
			markReviewed,
		});
	};

	if (!editor) {
		return null;
	}

	const toPrefix = mode === 'forward' ? 'Fwd to:' : 'To:';

	return (
		<div className='mx-4 mb-4 overflow-hidden rounded-xl border bg-background shadow-sm'>
			{draftNotice && (
				<div className='flex items-center gap-2 border-b bg-black/5 px-4 py-2 text-xs text-black'>
					<Sparkles className='size-3.5 shrink-0' />
					<span>Agent drafted this reply</span>
				</div>
			)}
			{/* Recipient row - one line, styled like the design */}
			<div className='flex items-center gap-2 border-b px-4 py-2.5 text-sm'>
				<CornerUpLeft className='size-4 shrink-0 text-muted-foreground' />
				<span className='shrink-0 text-foreground'>{toPrefix}</span>
				<Input
					value={to}
					onChange={(e) => setTo(e.target.value)}
					placeholder='Recipients'
					className='h-6 border-0 bg-transparent px-0 text-muted-foreground shadow-none focus-visible:ring-0'
				/>
				{!showCc && (
					<button
						type='button'
						onClick={() => setShowCc(true)}
						className='shrink-0 text-xs text-muted-foreground hover:text-foreground'
					>
						Cc
					</button>
				)}
			</div>

			{showCc && (
				<div className='flex items-center gap-2 border-b px-4 py-2 text-sm'>
					<span className='w-[52px] shrink-0 text-muted-foreground'>Cc:</span>
					<Input
						value={cc}
						onChange={(e) => setCc(e.target.value)}
						placeholder='Cc recipients'
						className='h-6 border-0 bg-transparent px-0 text-muted-foreground shadow-none focus-visible:ring-0'
					/>
				</div>
			)}

			{/* Body */}
			<div className='max-h-[280px] overflow-y-auto'>
				<div className={font.value}>
					<EditorContent editor={editor} />
				</div>
			</div>

			{/* Footer: send + formatting on the left, delete on the right */}
			<div className='flex items-center justify-between gap-2 border-t px-3 py-2'>
				<div className='flex flex-wrap items-center gap-1.5'>
					<Button
						type='button'
						onClick={() => handleSend(false)}
						disabled={isSending}
						className='rounded-full text-white'
					>
						<Send className='mr-1.5 size-4' />
						{isSending ? 'Sending…' : draftNotice ? 'Approve & send' : 'Send'}
					</Button>
					{!draftNotice && (
						<Button
							type='button'
							variant='outline'
							onClick={() => handleSend(true)}
							disabled={isSending}
							className='rounded-full'
						>
							<Check className='mr-1.5 size-4' />
							Send &amp; mark reviewed
						</Button>
					)}

					<Separator orientation='vertical' className='mx-1 h-5' />

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								type='button'
								variant='ghost'
								size='sm'
								className='h-8 gap-1 px-2 text-xs font-normal text-muted-foreground'
							>
								{font.label}
								<ChevronDown className='size-3' />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align='start'>
							{FONTS.map((f) => (
								<DropdownMenuItem
									key={f.value}
									onClick={() => setFont(f)}
									className={f.value}
								>
									{f.label}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>

					<Separator orientation='vertical' className='mx-1 h-5' />

					<ToolbarToggle
						pressed={editor.isActive('bold')}
						onClick={() => editor.chain().focus().toggleBold().run()}
						label='Bold'
					>
						<Bold className='size-4' />
					</ToolbarToggle>
					<ToolbarToggle
						pressed={editor.isActive('italic')}
						onClick={() => editor.chain().focus().toggleItalic().run()}
						label='Italic'
					>
						<Italic className='size-4' />
					</ToolbarToggle>
					<ToolbarToggle
						pressed={editor.isActive('underline')}
						onClick={() => editor.chain().focus().toggleUnderline().run()}
						label='Underline'
					>
						<UnderlineIcon className='size-4' />
					</ToolbarToggle>

					<Separator orientation='vertical' className='mx-1 h-5' />

					<ToolbarToggle
						pressed={editor.isActive('orderedList')}
						onClick={() => editor.chain().focus().toggleOrderedList().run()}
						label='Numbered list'
					>
						<ListOrdered className='size-4' />
					</ToolbarToggle>
					<ToolbarToggle
						pressed={editor.isActive('bulletList')}
						onClick={() => editor.chain().focus().toggleBulletList().run()}
						label='Bullet list'
					>
						<List className='size-4' />
					</ToolbarToggle>
					<ToolbarToggle
						pressed={editor.isActive('link')}
						onClick={() => setLink(editor)}
						label='Link'
					>
						<Link2 className='size-4' />
					</ToolbarToggle>
				</div>

				<Button
					type='button'
					variant='ghost'
					size='icon'
					className='size-8 shrink-0 text-muted-foreground hover:text-foreground'
					onClick={onClose}
					disabled={isSending}
					title='Discard'
				>
					<Trash2 className='size-4' />
				</Button>
			</div>
		</div>
	);
}

function setLink(editor: Editor) {
	const previous = editor.getAttributes('link').href as string | undefined;
	const url = window.prompt('Link URL', previous ?? 'https://');
	if (url === null) return;
	if (url === '') {
		editor.chain().focus().unsetLink().run();
		return;
	}
	editor.chain().focus().setLink({ href: url }).run();
}

function ToolbarToggle({
	pressed,
	onClick,
	disabled,
	label,
	children,
}: {
	pressed: boolean;
	onClick: () => void;
	disabled?: boolean;
	label: string;
	children: React.ReactNode;
}) {
	return (
		<Toggle
			size='sm'
			pressed={pressed}
			onPressedChange={onClick}
			disabled={disabled}
			aria-label={label}
			title={label}
			className={cn('h-8 w-8 p-0 text-muted-foreground')}
		>
			{children}
		</Toggle>
	);
}
