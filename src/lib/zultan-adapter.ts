import { buildCymbalBrandProducts } from "@/lib/cymbal-adapter-utils";
import type { Product } from "@/types";
import zultanDbRaw from "@/data/zultan-database.json";

export const ZULTAN_PRODUCTS: Product[] = buildCymbalBrandProducts(
  zultanDbRaw,
  "b-zultan",
  "zultan",
);
