import { isAxiosError } from "axios";

export const getAuthError = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(" ");
    }

    return message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
};
