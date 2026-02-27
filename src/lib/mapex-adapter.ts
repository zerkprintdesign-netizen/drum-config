import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import mapexDbRaw from "@/data/mapex-database.json";

export const MAPEX_PRODUCTS: Product[] = buildBrandProducts(
  mapexDbRaw,
  "b-mapex",
  "mapex",
);
