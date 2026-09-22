import { customAlphabet } from 'nanoid'

const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 24)

/**
 * Makes a new unique id.
 *
 * @returns A unique id.
 */
export function newId() {
  return nanoid();
}
