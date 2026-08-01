export function focusFirstFormError() {
	requestAnimationFrame(() => {
		const el = document.querySelector<HTMLElement>(
			'[data-slot="form-control"][aria-invalid="true"]'
		);
		if (!el) return;
		el.scrollIntoView({ behavior: 'smooth', block: 'center' });
		el.focus?.({ preventScroll: true });
	});
}
