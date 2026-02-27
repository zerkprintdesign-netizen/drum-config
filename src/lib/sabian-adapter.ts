import { buildCymbalBrandProducts } from "@/lib/cymbal-adapter-utils";
import type { Product } from "@/types";
import sabianDbRaw from "@/data/sabian-database.json";

export const SABIAN_PRODUCTS: Product[] = buildCymbalBrandProducts(
  sabianDbRaw,
  "b-sabian",
  "sabian",
);
