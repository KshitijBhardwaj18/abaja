import {
	endOfMonth,
	endOfWeek,
	endOfYear,
	format,
	isWithinInterval,
	startOfMonth,
	startOfWeek,
	startOfYear,
	subMonths,
	subWeeks,
	subYears,
} from 'date-fns';
import type { DateRange } from 'react-day-picker';

export const isLastWeek = (date: Date | string): boolean => {
	const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), {
		weekStartsOn: 1,
	});
	const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

	return isWithinInterval(new Date(date), {
		start: lastWeekStart,
		end: lastWeekEnd,
	});
};

export const isLastMonth = (date: Date | string): boolean => {
	const lastMonthStart = startOfMonth(subMonths(new Date(), 1));
	const lastMonthEnd = endOfMonth(subMonths(new Date(), 1));

	return isWithinInterval(new Date(date), {
		start: lastMonthStart,
		end: lastMonthEnd,
	});
};

export const isLastYear = (date: Date | string): boolean => {
	const lastYearStart = startOfYear(subYears(new Date(), 1));
	const lastYearEnd = endOfYear(subYears(new Date(), 1));

	return isWithinInterval(new Date(date), {
		start: lastYearStart,
		end: lastYearEnd,
	});
};

export const monthRange: DateRange = {
	from: startOfMonth(new Date()),
	to: endOfMonth(new Date()),
};

export const weekRange: DateRange = {
	from: startOfWeek(new Date()),
	to: endOfWeek(new Date()),
};

export const getCompactTimeAgo = (date: Date): string => {
	const now = Date.now();
	const diffInSeconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));

	if (diffInSeconds < 60) {
		return '1m';
	}

	const diffInMinutes = Math.floor(diffInSeconds / 60);
	if (diffInMinutes < 60) {
		return `${diffInMinutes}m`;
	}

	const diffInHours = Math.floor(diffInMinutes / 60);
	if (diffInHours < 24) {
		return `${diffInHours}h`;
	}

	const diffInDays = Math.floor(diffInHours / 24);
	if (diffInDays < 30) {
		return `${diffInDays}d`;
	}

	const diffInMonths = Math.floor(diffInDays / 30);
	if (diffInMonths < 12) {
		return `${diffInMonths}mo`;
	}

	const diffInYears = Math.floor(diffInMonths / 12);
	return `${diffInYears}y`;
};

export const formatDate = (
	date?: string | Date | null,
	pattern = 'dd MMM yyyy'
): string | null => {
	if (!date) return null;
	const parsed = typeof date === 'string' ? new Date(date) : date;
	if (Number.isNaN(parsed.getTime())) return null;
	return format(parsed, pattern);
};

export const formatDateTime = (date?: string | Date | null): string | null => {
	if (!date) return null;
	const parsed = typeof date === 'string' ? new Date(date) : date;
	if (Number.isNaN(parsed.getTime())) return null;
	return `${format(parsed, 'dd MMM yyyy')}, ${format(parsed, 'HH:mm')}`;
};

export const formatDateForDisplay = (
	dateValue?: Date | string | number | null
) => {
	if (dateValue === null || dateValue === undefined || dateValue === '')
		return '';
	const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
	if (Number.isNaN(date.getTime())) return '-';
	return format(date, 'dd-MM-yyyy');
};

export const parseDateLocal = (date: Date | string): Date => {
	if (date instanceof Date) return date;
	// Extract the YYYY-MM-DD portion (handles both "2026-02-11" and "2026-02-11T00:00:00.000Z")
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
	if (match) {
		return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
	}
	return new Date(date);
};

export const parseDatePickerValue = (value?: string): Date | undefined => {
	if (!value) return undefined;

	// yyyy-MM-dd or ISO-like strings
	if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
		const date = parseDateLocal(value);
		return Number.isNaN(date.getTime()) ? undefined : date;
	}

	// dd-MM-yyyy or dd/MM/yyyy (also allows 1-digit day/month)
	const match = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value);
	if (match) {
		const day = Number(match[1]);
		const month = Number(match[2]);
		const year = Number(match[3]);
		const date = new Date(year, month - 1, day);
		if (
			!Number.isNaN(date.getTime()) &&
			date.getFullYear() === year &&
			date.getMonth() === month - 1 &&
			date.getDate() === day
		) {
			return date;
		}
	}

	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? undefined : date;
};
