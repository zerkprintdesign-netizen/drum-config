import { buildPercussionBrandProducts } from "@/lib/percussion-adapter-utils";
import type { Product } from "@/types";
import lpDbRaw from "@/data/lp-database.json";

export const LP_PRODUCTS: Product[] = buildPercussionBrandProducts(
  lpDbRaw,
  "b-lp",
  "lp",
);
