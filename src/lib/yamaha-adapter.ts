import { buildBrandProducts } from "@/lib/brand-adapter-utils";
import type { Product } from "@/types";
import yamahaDbRaw from "@/data/yamaha-database.json";

export const YAMAHA_PRODUCTS: Product[] = buildBrandProducts(
  yamahaDbRaw,
  "b-yamaha",
  "yamaha",
);
