import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import gibraltarDbRaw from "@/data/gibraltar-database.json";

export const GIBRALTAR_PRODUCTS: Product[] = buildBrandProducts(
  gibraltarDbRaw,
  "b-gibraltar",
  "gibraltar",
);
