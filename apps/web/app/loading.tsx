import { cn } from '@repo/ui/lib/utils';
import { Loader2 } from 'lucide-react';

interface GlobalLoadingProps {
	isAbsolute?: boolean;
}

const GlobalLoading = ({ isAbsolute = true }: GlobalLoadingProps) => {
	return (
		<div
			className={cn(
				'top-0 left-0 z-50 h-[10vh] w-full',
				isAbsolute && 'absolute top-0 left-0 z-50 h-dvh w-full'
			)}
		>
			<div className={`flex h-full w-full items-center justify-center`}>
				<Loader2 size={50} className='animate-spin' />
			</div>
		</div>
	);
};

export default GlobalLoading;
