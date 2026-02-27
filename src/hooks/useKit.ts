import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Kit, KitItem, Product, ProductSize } from "@/types";
import { defaultPosition, computeAutoLayout } from "@/lib/layout-engine";

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function generateSlug(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const MAX_HISTORY = 20;

interface KitStore {
  kit: Kit;
  selectedItemId: string | null;

  // History
  _past: KitItem[][];
  _future: KitItem[][];
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;

  // Actions
  setTitle: (title: string) => void;
  addItem: (product: Product, size?: ProductSize) => void;
  removeItem: (id: string) => void;
  updateItemQuantity: (id: string, quantity: number) => void;
  updateItemSize: (id: string, size: ProductSize | null) => void;
  updateItemFinish: (id: string, finish: string) => void;
  updateItemNotes: (id: string, notes: string) => void;
  updateItemPosition: (id: string, x: number, y: number, rotation?: number) => void;
  selectItem: (id: string | null) => void;
  clearKit: () => void;
  autoLayout: () => void;
  saveKit: () => string;
  loadKit: (kit: Kit) => void;
}

const DEFAULT_KIT: Kit = {
  id: null,
  title: "My Kit",
  description: "",
  share_slug: null,
  is_public: false,
  drummer_name: "",
  canvas_data: null,
  items: [],
  created_at: null,
  updated_at: null,
};

export const useKit = create<KitStore>()(
  persist(
    (set, get) => ({
      kit: DEFAULT_KIT,
      selectedItemId: null,
      _past: [],
      _future: [],
      canUndo: false,
      canRedo: false,

      undo: () => {
        const { _past, _future, kit } = get();
        if (_past.length === 0) return;
        const prev = _past[_past.length - 1];
        const newPast = _past.slice(0, -1);
        set({
          kit: { ...kit, items: prev },
          _past: newPast,
          _future: [kit.items, ..._future],
          canUndo: newPast.length > 0,
          canRedo: true,
        });
      },

      redo: () => {
        const { _past, _future, kit } = get();
        if (_future.length === 0) return;
        const next = _future[0];
        const newFuture = _future.slice(1);
        set({
          kit: { ...kit, items: next },
          _past: [..._past, kit.items],
          _future: newFuture,
          canUndo: true,
          canRedo: newFuture.length > 0,
        });
      },

      setTitle: (title) =>
        set((s) => ({ kit: { ...s.kit, title } })),

      addItem: (product, size) => {
        const { kit, _past } = get();
        const newItem: KitItem = {
          id: generateId(),
          product,
          quantity: 1,
          selected_size: size ?? product.sizes[0] ?? null,
          selected_finish: product.finishes[0] ?? null,
          notes: "",
          canvas_x: 0,
          canvas_y: 0,
          canvas_rotation: 0,
          sort_order: Date.now(),
        };
        // Compute smart position using layout engine
        const pos = defaultPosition(newItem, kit.items);
        newItem.canvas_x = pos.x;
        newItem.canvas_y = pos.y;

        const newItems = [...kit.items, newItem];
        const newPast = [..._past, kit.items].slice(-MAX_HISTORY);
        set({
          kit: { ...kit, items: newItems },
          selectedItemId: newItem.id,
          _past: newPast,
          _future: [],
          canUndo: true,
          canRedo: false,
        });
      },

      removeItem: (id) => {
        const { kit, _past } = get();
        const newPast = [..._past, kit.items].slice(-MAX_HISTORY);
        set((s) => ({
          kit: { ...s.kit, items: s.kit.items.filter((i) => i.id !== id) },
          selectedItemId: s.selectedItemId === id ? null : s.selectedItemId,
          _past: newPast,
          _future: [],
          canUndo: true,
          canRedo: false,
        }));
      },

      updateItemQuantity: (id, quantity) =>
        set((s) => ({
          kit: {
            ...s.kit,
            items: s.kit.items.map((i) =>
              i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i
            ),
          },
        })),

      updateItemSize: (id, size) =>
        set((s) => ({
          kit: {
            ...s.kit,
            items: s.kit.items.map((i) =>
              i.id === id ? { ...i, selected_size: size } : i
            ),
          },
        })),

      updateItemFinish: (id, finish) =>
        set((s) => ({
          kit: {
            ...s.kit,
            items: s.kit.items.map((i) =>
              i.id === id ? { ...i, selected_finish: finish } : i
            ),
          },
        })),

      updateItemNotes: (id, notes) =>
        set((s) => ({
          kit: {
            ...s.kit,
            items: s.kit.items.map((i) =>
              i.id === id ? { ...i, notes } : i
            ),
          },
        })),

      updateItemPosition: (id, x, y, rotation) =>
        set((s) => ({
          kit: {
            ...s.kit,
            items: s.kit.items.map((i) =>
              i.id === id
                ? { ...i, canvas_x: x, canvas_y: y, canvas_rotation: rotation ?? i.canvas_rotation }
                : i
            ),
          },
        })),

      selectItem: (id) => set({ selectedItemId: id }),

      clearKit: () =>
        set({
          kit: DEFAULT_KIT,
          selectedItemId: null,
          _past: [],
          _future: [],
          canUndo: false,
          canRedo: false,
        }),

      autoLayout: () => {
        const { kit, _past } = get();
        const positions = computeAutoLayout(kit.items);
        const newItems = kit.items.map((item) => {
          const pos = positions.get(item.id);
          return pos ? { ...item, canvas_x: pos.x, canvas_y: pos.y } : item;
        });
        const newPast = [..._past, kit.items].slice(-MAX_HISTORY);
        set({
          kit: { ...kit, items: newItems },
          _past: newPast,
          _future: [],
          canUndo: true,
          canRedo: false,
        });
      },

      loadKit: (kit) => {
        set({
          kit,
          selectedItemId: null,
          _past: [],
          _future: [],
          canUndo: false,
          canRedo: false,
        });
      },

      saveKit: () => {
        const { kit } = get();
        const slug = kit.share_slug ?? generateSlug();
        const payload = { ...kit, share_slug: slug, updated_at: new Date().toISOString() };
        try {
          localStorage.setItem(`kitplanner:kit:${slug}`, JSON.stringify(payload));
        } catch {
          // localStorage unavailable — skip
        }
        set((s) => ({ kit: { ...s.kit, share_slug: slug } }));
        return slug;
      },
    }),
    {
      name: "kitplanner-kit",
      partialize: (s) => ({ kit: s.kit }),
    }
  )
);
