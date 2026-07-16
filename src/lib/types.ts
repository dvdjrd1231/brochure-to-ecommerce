// Plain, serializable product shape passed from server components to the client.
export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  category: string | null;
  stock: number;
}
