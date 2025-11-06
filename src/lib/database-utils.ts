import { PostgrestError } from '@supabase/supabase-js';

export function isMemoryLimitError(error: PostgrestError | Error): boolean {
  const message = error.message.toLowerCase();
  return (
    message.includes('memory limit') ||
    message.includes('eof') ||
    message.includes('exceeded') ||
    message.includes('timeout')
  );
}

export function getReadableErrorMessage(error: PostgrestError | Error): string {
  if (isMemoryLimitError(error)) {
    return 'The request is too large to process. Please try with fewer items or refresh the page.';
  }

  if ('code' in error) {
    switch (error.code) {
      case 'PGRST116':
        return 'No data found matching your request.';
      case 'PGRST301':
        return 'Database connection error. Please try again.';
      case '42P01':
        return 'Database table not found. Please contact support.';
      default:
        return error.message || 'An unexpected database error occurred.';
    }
  }

  return error.message || 'An unexpected error occurred.';
}

export interface QueryOptions {
  retryCount?: number;
  retryDelay?: number;
}

export async function retryQuery<T>(
  queryFn: () => Promise<T>,
  options: QueryOptions = {}
): Promise<T> {
  const { retryCount = 2, retryDelay = 1000 } = options;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retryCount; attempt++) {
    try {
      return await queryFn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');

      if (attempt < retryCount && !isMemoryLimitError(lastError)) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
        continue;
      }

      throw lastError;
    }
  }

  throw lastError || new Error('Query failed after retries');
}
