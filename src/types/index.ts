// ─── Core data types ──────────────────────────────────────────────────────────

export type CategoryGroup = "drum" | "cymbal" | "hardware" | "latin";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  website_url: string | null;
  country: string | null;
  is_sponsored: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: CategoryGroup;
  icon_name: string | null;
  sort_order: number;
}

export interface ProductSize {
  diameter: number;
  depth: number;
  label?: string; // e.g. "22×18"
}

export interface Product {
  id: string;
  brand_id: string;
  category_id: string;
  name: string;
  model_code: string | null;
  description: string | null;
  image_url: string | null;
  sizes: ProductSize[];
  finishes: string[];
  material: string | null;
  msrp_gbp: number | null;
  msrp_usd: number | null;
  affiliate_url_thomann: string | null;
  affiliate_url_sweetwater: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  // Joined fields
  brand?: Brand;
  category?: Category;
}

// ─── Kit builder types ────────────────────────────────────────────────────────

export interface KitItem {
  id: string;             // local UUID
  product: Product;
  quantity: number;
  selected_size: ProductSize | null;
  selected_finish: string | null;
  notes: string;
  canvas_x: number;
  canvas_y: number;
  canvas_rotation: number;
  sort_order: number;
}

export interface Kit {
  id: string | null;       // null = unsaved
  title: string;
  description: string;
  share_slug: string | null;
  is_public: boolean;
  drummer_name: string;
  canvas_data: CanvasData | null;
  items: KitItem[];
  created_at: string | null;
  updated_at: string | null;
}

export interface CanvasData {
  stageWidth: number;
  stageHeight: number;
  items: CanvasItemState[];
}

export interface CanvasItemState {
  kit_item_id: string;
  x: number;
  y: number;
  rotation: number;
}

// ─── Export / PDF types ───────────────────────────────────────────────────────

export interface ExportFields {
  drummer_name: string;
  band_name: string;
  event_name: string;
  venue: string;
  date: string;
  contact_email: string;
  contact_phone: string;
  notes: string;
}

// ─── Ad placement types ───────────────────────────────────────────────────────

export type AdPlacement = "sidebar" | "category_banner" | "builder_footer";

export interface AdBanner {
  id: string;
  brand_id: string;
  placement: AdPlacement;
  image_url: string;
  link_url: string;
  category_id: string | null;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  brand?: Brand;
}
