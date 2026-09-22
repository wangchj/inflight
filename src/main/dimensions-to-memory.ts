import { Dimension } from "types/dimension";
import { DimensionFull } from "types/dimension-full";
import { Variant } from "types/variant";

type DimensionRecords = Record<string, Dimension>;
type VariantRecords = Record<string, Variant>;

/**
 * Recursively converts a list of dimensions (and variants) from list format to in-memory map
 * format.
 *
 * @param dimensions The list of dimensions to convert.
 * @returns An object containing 3 fields {dimensions, variants, dimOrder}.
 */
export function dimensionsToMemory(dimensions?: DimensionFull[]) {
  if (!Array.isArray(dimensions) || dimensions.length == 0) {
    return;
  }

  const dimensionRecords: DimensionRecords = {};
  const variantRecords: VariantRecords = {};

  const dimOrder = dimensions
    .filter(dimension => !!dimension && !!dimension.name && !!dimension.id)
    .map(dimension => {
      const dimensionId = dimension.id;
      const variants = dimension.variants;
      const variantIds = (Array.isArray(variants) && variants.length > 0) ? variants
        .filter(variant => !!variant && !!variant.name && !!variant.id)
        .map(variant => {
          const variantId = variant.id as string;
          variantRecords[variantId] = variant;
          return variantId;
        }) : undefined;
      dimensionRecords[dimensionId] = {
        ...dimension,
        variants: variantIds
      };

      return dimensionId;
    });

  return {
    dimensions: dimensionRecords,
    variants: variantRecords,
    dimOrder,
  };
}
