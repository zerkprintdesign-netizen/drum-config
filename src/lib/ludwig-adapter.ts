import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import ludwigDbRaw from "@/data/ludwig-database.json";

export const LUDWIG_PRODUCTS: Product[] = buildBrandProducts(
  ludwigDbRaw,
  "b-ludwig",
  "ludwig",
);
