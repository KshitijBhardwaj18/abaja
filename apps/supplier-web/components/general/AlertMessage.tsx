import { cn } from '@repo/ui/lib/utils';
import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';

interface AlertMessageProps {
	message: string;
	variant?: 'default' | 'destructive' | 'info' | 'success' | 'warning';
	alignment?: 'center' | 'left' | 'right';
}

const AlertMessage = ({
	message,
	variant,
	alignment = 'center',
}: AlertMessageProps) => {
	const variants = {
		default: {
			className: 'text-yellow-800 border-yellow-500/10 bg-yellow-500/10',
			icon: (
				<AlertCircle
					className='size-4 text-yellow-800 shrink-0'
					strokeWidth={2}
				/>
			),
		},
		destructive: {
			className: 'text-destructive border-destructive/10 bg-destructive/10',
			icon: (
				<AlertCircle
					className='size-4 text-destructive shrink-0'
					strokeWidth={2}
				/>
			),
		},
		info: {
			className: 'text-blue-800 border-blue-500/10 bg-blue-500/10',
			icon: (
				<AlertCircle
					className='size-4 text-blue-800 shrink-0'
					strokeWidth={2}
				/>
			),
		},
		success: {
			className: 'text-green-800 border-green-500/10 bg-green-500/10',
			icon: (
				<CheckCircle
					className='size-4 text-green-800 shrink-0'
					strokeWidth={2}
				/>
			),
		},
		warning: {
			className: 'text-yellow-800 border-yellow-500/10 bg-yellow-500/10',
			icon: (
				<AlertTriangle
					className='size-4 text-yellow-800 shrink-0'
					strokeWidth={2}
				/>
			),
		},
	};
	const variantClass = variants[variant || 'default'];
	return (
		<div
			className={cn(
				'text-primary p-2 rounded-lg text-center text-sm border-2 flex items-center gap-2 justify-center w-full',
				variantClass.className,
				alignment === 'left' && 'text-left',
				alignment === 'right' && 'text-right'
			)}
		>
			{variantClass.icon} <span>{message}</span>
		</div>
	);
};

export default AlertMessage;
