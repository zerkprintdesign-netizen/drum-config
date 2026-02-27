import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import gretschDbRaw from "@/data/gretsch-database.json";

export const GRETSCH_PRODUCTS: Product[] = buildBrandProducts(
  gretschDbRaw,
  "b-gretsch",
  "gretsch",
);
