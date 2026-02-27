import { buildCymbalBrandProducts } from "@/lib/cymbal-adapter-utils";
import { buildPercussionBrandProducts } from "@/lib/percussion-adapter-utils";
import type { Product } from "@/types";
import meinlDbRaw from "@/data/meinl-database.json";

export const MEINL_PRODUCTS: Product[] = [
  ...buildCymbalBrandProducts(meinlDbRaw, "b-meinl", "meinl"),
  ...buildPercussionBrandProducts(meinlDbRaw, "b-meinl", "meinl"),
];
