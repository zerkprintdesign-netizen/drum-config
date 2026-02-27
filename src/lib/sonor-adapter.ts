import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import sonorDbRaw from "@/data/sonor-database.json";

export const SONOR_PRODUCTS: Product[] = buildBrandProducts(
  sonorDbRaw,
  "b-sonor",
  "sonor",
);
