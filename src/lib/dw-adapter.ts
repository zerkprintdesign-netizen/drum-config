import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import dwDbRaw from "@/data/dw-database.json";

export const DW_PRODUCTS: Product[] = buildBrandProducts(
  dwDbRaw,
  "b-dw",
  "dw",
);
