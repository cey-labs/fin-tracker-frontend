import { isAxiosError } from 'axios';

/** A message for the user about a failed request, using the backend's reason when it gives one. */
export function errorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return "Couldn't reach the server. Check your connection and try again.";
    if (error.response.status === 400) {
      // Rejected requests have a message; invalid fields have a message each
      const { message, errors } = error.response.data ?? {};
      const reason = message ?? Object.values(errors ?? {})[0];
      if (typeof reason === 'string') return reason;
    }
  }
  return 'Something went wrong. Please try again.';
}
