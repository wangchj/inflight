import { set as _set } from "lodash";

/**
 * Sets a property of an object.
 *
 * This function deletes the property if the value is an empty string.
 *
 * @param object The object to update.
 * @param path The path of the property to update.
 * @param value The updated value.
 */
export function set<T extends object>(object: T, path: string, value: any) {
  _set(object, path, (typeof value !== 'string' || value) ? value : undefined);
}
