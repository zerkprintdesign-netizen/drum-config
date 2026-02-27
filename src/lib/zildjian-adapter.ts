import { buildCymbalBrandProducts } from "@/lib/cymbal-adapter-utils";
import type { Product } from "@/types";
import zildjianDbRaw from "@/data/zildjian-database.json";

export const ZILDJIAN_PRODUCTS: Product[] = buildCymbalBrandProducts(
  zildjianDbRaw,
  "b-zildjian",
  "zildjian",
);
