'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'pinned-requests';

function readPinnedIds(): string[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as string[]) : [];
	} catch {
		return [];
	}
}

// Pinned requests are a personal, per-browser convenience (not shared team
// state), so this is plain localStorage rather than a backend field/table -
// no migration, no cross-device sync.
export function usePinnedRequests() {
	const [pinnedIds, setPinnedIds] = useState<string[]>([]);

	useEffect(() => {
		setPinnedIds(readPinnedIds());
	}, []);

	const togglePin = useCallback((id: string) => {
		setPinnedIds((prev) => {
			const next = prev.includes(id)
				? prev.filter((pinnedId) => pinnedId !== id)
				: [...prev, id];
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			return next;
		});
	}, []);

	const isPinned = useCallback(
		(id: string) => pinnedIds.includes(id),
		[pinnedIds]
	);

	return { pinnedIds, isPinned, togglePin };
}
