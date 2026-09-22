import { Draft, produce } from "immer";

/**
 * Calls a mutator function with immer produce().
 *
 * @param object The object to mutate.
 * @param mutator The mutator function.
 * @param params Params to the mutator function.
 * @returns The mutated object.
 */
export function pure<T>(
  object: T,
  mutator: (draft: Draft<T>, ...params: any[]) => void,
  ...params: any[]
): T {
  if (!object || typeof object !== 'object') {
    return object;
  }

  return produce(object, draft => {
    mutator(draft, ...params)
  });
}
