import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import tamaDbRaw from "@/data/tama-database.json";

export const TAMA_PRODUCTS: Product[] = buildBrandProducts(
  tamaDbRaw,
  "b-tama",
  "tama",
);
