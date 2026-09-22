import { InvokeResponse } from 'types/invoke-response';
import * as Handlers from './bridge-handlers';

/**
 * Dispatches bridge invoke to a handler.
 *
 * @param message The bridge invoke message.
 * @returns The handler result.
 */
export async function invoke(...message: any[]): Promise<InvokeResponse> {
  const [event, name] = message;
  const args = message.length > 2 ? message.slice(2) : [];
  const handlers = Handlers as Record<string, any>;

  try {
    const result = await handlers[name](...args);

    return {
      success: true,
      result,
    };
  } catch (error: any) {
    return {
      success: false,
      error: {message: error.message}
    };
  }
}
