const nonNegativeInteger = (value) => Math.max(0, Math.floor(Number(value) || 0));

const normalizeSizeStock = (entries) => Array.isArray(entries)
  ? entries.map((entry) => ({
      size: String(entry?.size || '').trim(),
      available: nonNegativeInteger(entry?.available),
      reserved: nonNegativeInteger(entry?.reserved),
    })).filter((entry) => entry.size)
  : [];

/**
 * Preserve the per-variant inventory returned by the API. Variant inventory is
 * the source of truth for footwear; the aggregate product stock can be stale on
 * older records and must never cause the admin form to replace real values with
 * zero.
 */
export function mapAdminProductInventory(product = {}) {
  const variants = (Array.isArray(product.variants) ? product.variants : []).map((variant) => ({
    ...variant,
    sizeStock: normalizeSizeStock(variant?.sizeStock),
  }));
  const hasVariantInventory = variants.some((variant) => variant.sizeStock.length > 0);
  const variantAvailable = variants.reduce(
    (total, variant) => total + variant.sizeStock.reduce((sum, entry) => sum + entry.available, 0),
    0,
  );
  const productAvailable = nonNegativeInteger(product.stock?.available);

  return {
    variants,
    stock: {
      ...(product.stock || {}),
      available: hasVariantInventory ? variantAvailable : productAvailable,
    },
    inStock: hasVariantInventory ? variantAvailable > 0 : product.inStock !== false && productAvailable > 0,
  };
}
