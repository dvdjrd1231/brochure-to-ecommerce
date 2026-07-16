import { prisma } from "./prisma";
import type { ProductDTO } from "./types";
import type { Product } from "@prisma/client";

export function toProductDTO(p: Product): ProductDTO {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    priceCents: p.priceCents,
    currency: p.currency,
    imageUrl: p.imageUrl,
    category: p.category,
    stock: p.stock,
  };
}

/** All active products, newest first — used for the storefront catalogue. */
export async function getActiveProducts(): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
  return products.map(toProductDTO);
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const p = await prisma.product.findUnique({ where: { slug } });
  return p && p.active ? toProductDTO(p) : null;
}

/**
 * Server-side partial-match search (case-insensitive) across name, description
 * and category. Powers /api/search for larger catalogues.
 */
export async function searchProducts(query: string): Promise<ProductDTO[]> {
  const q = query.trim();
  if (!q) return getActiveProducts();

  const products = await prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return products.map(toProductDTO);
}
