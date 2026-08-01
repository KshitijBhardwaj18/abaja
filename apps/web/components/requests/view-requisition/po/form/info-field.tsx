export function InfoField({
	label,
	value,
	valueClassName = '',
}: {
	label: string;
	value: React.ReactNode;
	valueClassName?: string;
}) {
	return (
		<div>
			<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium'>
				{label}
			</p>
			<p className={`text-sm font-semibold mt-0.5 ${valueClassName}`}>
				{value}
			</p>
		</div>
	);
}
