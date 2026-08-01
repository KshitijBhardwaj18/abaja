import type React from 'react';
import type {
	FieldErrors,
	FieldValues,
	SubmitHandler,
	UseFormReturn,
} from 'react-hook-form';
import { toast } from 'sonner';
import { focusFirstFormError } from '@/lib/form-error-focus';

const DEFAULT_ERROR_MESSAGE =
	'Please fill in all required fields before submitting.';

export function useSubmitWithErrorFocus<T extends FieldValues>(
	form: UseFormReturn<T>,
	onValid: SubmitHandler<T>,
	buildErrorMessage?: (errors: FieldErrors<T>) => string
) {
	return (event?: React.BaseSyntheticEvent) =>
		form.handleSubmit(onValid, (errors) => {
			toast.error(buildErrorMessage?.(errors) ?? DEFAULT_ERROR_MESSAGE);
			focusFirstFormError();
		})(event);
}
