export interface SerializedProduct {
  id: string;
  name: unknown;
  slug: unknown;
  sku: unknown;
  description: unknown;
  category: {
    id: string;
    name: unknown;
    slug: unknown;
    active: unknown;
  } | null;
  categoryId: string;
  images: Array<Record<string, unknown>>;
  price: unknown;
  colors: unknown;
  sizes: unknown;
  fabric: unknown;
  availability: unknown;
  featured: boolean;
  newArrival: boolean;
  popular: boolean;
  displayOrder: number;
  active: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

/**
 * Normalize a Mongoose product document into the public/admin API contract.
 * Enforces server-side price redaction whenever `redactPrice` is true.
 */
export function serializeProduct(
  doc: Record<string, unknown>,
  redactPrice: boolean
): SerializedProduct {
  const categoryRaw = doc.categoryId as Record<string, unknown> | undefined;
  const images = Array.isArray(doc.images)
    ? [...(doc.images as Array<Record<string, unknown>>)].sort(
        (a, b) => Number(a.order ?? 0) - Number(b.order ?? 0)
      )
    : [];

  return {
    id: String(doc._id ?? doc.id),
    name: doc.name,
    slug: doc.slug,
    sku: doc.sku,
    description: doc.description ?? '',
    category:
      categoryRaw && typeof categoryRaw === 'object' && '_id' in categoryRaw
        ? {
            id: String(categoryRaw._id),
            name: categoryRaw.name,
            slug: categoryRaw.slug,
            active: categoryRaw.active,
          }
        : null,
    categoryId:
      categoryRaw && typeof categoryRaw === 'object' && '_id' in categoryRaw
        ? String(categoryRaw._id)
        : String(doc.categoryId),
    images,
    // Security rule: never leak prices in public API responses when showPrices is false
    price: redactPrice ? null : (doc.price ?? null),
    colors: doc.colors ?? [],
    sizes: doc.sizes ?? [],
    fabric: doc.fabric ?? '',
    availability: doc.availability,
    featured: Boolean(doc.featured),
    newArrival: Boolean(doc.newArrival),
    popular: Boolean(doc.popular),
    displayOrder: Number(doc.displayOrder ?? 0),
    active: Boolean(doc.active),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
