import { CheckCircle2 } from 'lucide-react';

interface SectionBadgeProps {
	n: number;
	done: boolean;
}

export function SectionBadge({ n, done }: SectionBadgeProps) {
	if (done) {
		return <CheckCircle2 className='h-6 w-6 shrink-0 text-green-600' />;
	}
	return (
		<span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground'>
			{n}
		</span>
	);
}
