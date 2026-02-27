import { buildCymbalBrandProducts } from "@/lib/cymbal-adapter-utils";
import type { Product } from "@/types";
import paisteDbRaw from "@/data/paiste-database.json";

export const PAISTE_PRODUCTS: Product[] = buildCymbalBrandProducts(
  paisteDbRaw,
  "b-paiste",
  "paiste",
);
