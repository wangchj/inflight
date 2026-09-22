import { Variant } from "./variant";

/**
 * Dimension format that contains the a list of full variant objects, instead of a list of variant
 * ids.
 */
export interface DimensionFull {
  id: string;
  name: string;
  variants?: Variant[];
}
