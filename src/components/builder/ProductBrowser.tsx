"use client";

import { useState, useMemo, useEffect } from "react";
import { getBrands, getCategories, getProducts } from "@/lib/data";
import { useKit } from "@/hooks/useKit";
import type { Brand, Category, CategoryGroup, Product } from "@/types";

const TABS: { label: string; value: CategoryGroup }[] = [
  { label: "Drums", value: "drum" },
  { label: "Cymbals", value: "cymbal" },
  { label: "Hardware", value: "hardware" },
  { label: "Latin", value: "latin" },
];

export function ProductBrowser() {
  const { addItem } = useKit();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CategoryGroup>("drum");
  const [search, setSearch] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getProducts(), getBrands(), getCategories()]).then(
      ([p, b, c]) => {
        setProducts(p);
        setBrands(b);
        setAllCategories(c);
        setLoading(false);
      }
    );
  }, []);

  const categories = useMemo(
    () => allCategories.filter((c) => c.type === activeTab),
    [allCategories, activeTab]
  );

  const brandsInTab = useMemo(() => {
    const ids = new Set(
      products.filter((p) => p.category?.type === activeTab).map(
        (p) => p.brand_id
      )
    );
    return brands.filter((b) => ids.has(b.id));
  }, [products, brands, activeTab]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (p.category?.type !== activeTab) return false;
      if (selectedCategory && p.category_id !== selectedCategory) return false;
      if (selectedBrands.size > 0 && !selectedBrands.has(p.brand_id)) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand?.name.toLowerCase().includes(q) ||
          p.model_code?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeTab, selectedCategory, selectedBrands, search]);

  function toggleBrand(id: string) {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleTabChange(tab: CategoryGroup) {
    setActiveTab(tab);
    setSelectedCategory(null);
    setSelectedBrands(new Set());
    setSearch("");
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-[#1a1a1a] flex-shrink-0">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => handleTabChange(t.value)}
            className={`flex-1 py-2.5 text-xs font-medium tracking-wide transition-colors ${
              activeTab === t.value
                ? "text-gold border-b-2 border-gold"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-[#1a1a1a] flex-shrink-0">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface-2 text-text-primary text-xs px-3 py-1.5 outline-none placeholder:text-text-muted border border-transparent focus:border-gold transition-colors"
        />
      </div>

      {/* Brand pills */}
      {brandsInTab.length > 0 && (
        <div className="px-3 py-2 border-b border-[#1a1a1a] flex-shrink-0 flex flex-wrap gap-1.5">
          {brandsInTab.map((b) => (
            <button
              key={b.id}
              onClick={() => toggleBrand(b.id)}
              className={`text-[10px] px-2 py-0.5 border transition-colors ${
                selectedBrands.has(b.id)
                  ? "border-gold text-gold bg-gold/10"
                  : "border-[#2a2a2a] text-text-muted hover:border-[#3a3a3a]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}

      {/* Category sub-nav */}
      <div className="px-3 py-2 border-b border-[#1a1a1a] flex-shrink-0 flex flex-wrap gap-1.5">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`text-[10px] px-2 py-0.5 border transition-colors ${
            !selectedCategory
              ? "border-gold/50 text-gold/80"
              : "border-[#222] text-text-muted hover:border-[#2a2a2a]"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(selectedCategory === c.id ? null : c.id)}
            className={`text-[10px] px-2 py-0.5 border transition-colors ${
              selectedCategory === c.id
                ? "border-gold/50 text-gold/80"
                : "border-[#222] text-text-muted hover:border-[#2a2a2a]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Product list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {loading ? (
          <p className="text-text-muted text-xs text-center py-10">Loading products…</p>
        ) : filtered.length === 0 ? (
          <p className="text-text-muted text-xs text-center py-10">No products found.</p>
        ) : (
          filtered.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={() => addItem(product)} />
          ))
        )}
      </div>
    </div>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: () => void;
}) {
  return (
    <div className="bg-surface-2 border border-[#1a1a1a] hover:border-[#2a2a2a] p-3 group transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">
            {product.brand?.name}
          </p>
          <p className="text-xs text-text-primary font-medium leading-snug">
            {product.name}
          </p>
          {product.sizes.length > 0 && (
            <p className="text-[10px] text-text-muted mt-1">
              {product.sizes.map((s) => s.label || `${s.diameter}"`).join(" · ")}
            </p>
          )}
          {product.finishes.length > 0 && (
            <p className="text-[10px] text-text-muted">
              {product.finishes.slice(0, 3).join(", ")}
              {product.finishes.length > 3 && ` +${product.finishes.length - 3}`}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5">
            {product.msrp_gbp && (
              <span className="text-[10px] text-text-secondary">£{product.msrp_gbp.toLocaleString()}</span>
            )}
            {product.is_featured && (
              <span className="text-[9px] bg-gold/10 text-gold px-1.5 py-0.5">Featured</span>
            )}
          </div>
        </div>

        {/* Thumbnail placeholder */}
        <div className="w-12 h-12 bg-surface-3 border border-[#2a2a2a] flex-shrink-0 flex items-center justify-center">
          <DrumIcon category={product.category?.slug ?? ""} />
        </div>
      </div>

      <button
        onClick={onAdd}
        className="mt-2 w-full text-[10px] tracking-widest uppercase py-1.5 border border-[#2a2a2a] text-text-muted hover:border-gold hover:text-gold transition-colors"
      >
        + Add to Kit
      </button>
    </div>
  );
}

function DrumIcon({ category }: { category: string }) {
  // Simple SVG placeholder icons per category
  const cat = category.toLowerCase();
  if (cat.includes("kick")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <circle cx="14" cy="14" r="12" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="7" stroke="#c9922a" strokeWidth="0.75" />
      </svg>
    );
  }
  if (cat.includes("snare")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <circle cx="14" cy="14" r="11" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="6" stroke="#c9922a" strokeWidth="0.75" />
        <line x1="3" y1="17" x2="25" y2="17" stroke="#c9922a" strokeWidth="0.5" />
        <line x1="3" y1="18.5" x2="25" y2="18.5" stroke="#c9922a" strokeWidth="0.5" />
      </svg>
    );
  }
  if (cat.includes("tom-rack") || cat.includes("rack")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <circle cx="14" cy="14" r="9" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="4" stroke="#c9922a" strokeWidth="0.75" />
      </svg>
    );
  }
  if (cat.includes("tom-floor") || cat.includes("floor")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <circle cx="14" cy="14" r="10" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="5" stroke="#c9922a" strokeWidth="0.75" />
        <line x1="7" y1="23" x2="7" y2="27" stroke="#c9922a" strokeWidth="1" />
        <line x1="14" y1="23" x2="14" y2="27" stroke="#c9922a" strokeWidth="1" />
        <line x1="21" y1="23" x2="21" y2="27" stroke="#c9922a" strokeWidth="1" />
      </svg>
    );
  }
  if (cat.includes("hi-hat") || cat.includes("hihat")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <ellipse cx="14" cy="11" rx="10" ry="3" stroke="#c9922a" strokeWidth="1.5" />
        <ellipse cx="14" cy="15" rx="10" ry="3" stroke="#c9922a" strokeWidth="1" />
        <line x1="14" y1="18" x2="14" y2="27" stroke="#c9922a" strokeWidth="1" />
      </svg>
    );
  }
  if (cat.includes("ride")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <ellipse cx="14" cy="14" rx="12" ry="3.5" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="14" cy="13" r="2.5" stroke="#c9922a" strokeWidth="0.75" />
      </svg>
    );
  }
  if (cat.includes("crash") || cat.includes("splash") || cat.includes("china")) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-40">
        <ellipse cx="14" cy="15" rx="11" ry="3" stroke="#c9922a" strokeWidth="1.5" />
      </svg>
    );
  }
  // Hardware / generic
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-30">
      <rect x="3" y="10" width="22" height="8" rx="1" stroke="#c9922a" strokeWidth="1.5" />
    </svg>
  );
}
