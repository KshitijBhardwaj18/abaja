import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { cn } from '@repo/ui/lib/utils';
import { ReactNode } from 'react';

interface CustomTooltipProps {
	children: ReactNode;
	content?: string;
	className?: string;
	isOpen?: boolean;
}

const CustomTooltip = ({
	children,
	content,
	className,
	isOpen,
}: CustomTooltipProps) => {
	if (!content) return children;
	const renderContent = () => {
		const linkRegex = /(https?:\/\/[^\s]+)/g;

		return content.split(linkRegex).map((part) => {
			if (part.match(linkRegex)) {
				return (
					<a
						key={part}
						href={part}
						target='_blank'
						rel='noopener noreferrer'
						className='text-blue-500 underline'
						onClick={(e) => e.stopPropagation()}
					>
						{part}
					</a>
				);
			}

			return <span key={part}>{part}</span>;
		});
	};

	return (
		<Tooltip delayDuration={500} open={isOpen}>
			<TooltipTrigger asChild>
				<span>{children}</span>
			</TooltipTrigger>
			<TooltipContent
				className={cn('bg-foreground text-background max-w-xs', className)}
			>
				{renderContent()}
			</TooltipContent>
		</Tooltip>
	);
};

export default CustomTooltip;
