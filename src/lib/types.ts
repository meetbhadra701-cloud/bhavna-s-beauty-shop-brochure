export interface Variant {
  size: string;
  basePrice: number | null;
  salePriceAtSource?: number;
  listPrice: number | null;
  available: boolean;
}

export interface Product {
  id: string;
  brand: string;
  category: string;
  normCategory: string;
  name: string;
  description: string;
  image: string | null;
  variants: Variant[];
}

export interface CartLine {
  id: string; // `${productId}::${size}`
  productId: string;
  name: string;
  brand: string;
  image: string | null;
  size: string;
  unitPrice: number;
  qty: number;
}
