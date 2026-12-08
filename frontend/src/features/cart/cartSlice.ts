import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../../pages/Shop";

export interface CartItem {
  productId: string;
  name: string;
  group: Product["group"];
  category: string;
  price: number;
  unit: string;
  image: string;
  stock: number;
  quantity: number;
}

interface CartState {
  userKey: string;
  items: CartItem[];
}

const normalizeUserKey = (userId?: string | null): string => {
  const clean = (userId ?? "").trim();
  return clean ? encodeURIComponent(clean) : "guest";
};

const getStorageKey = (userKey: string) => `fitwit_cart_v1_${userKey}`;

const loadCartFromStorage = (userKey: string): CartItem[] => {
  try {
    const raw = localStorage.getItem(getStorageKey(userKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.productId === "string")
      .map((item) => {
        const maxQty = Math.max(0, Number(item.stock ?? 5));
        const qty = Math.min(
          Math.max(1, Number(item.quantity ?? 1)),
          maxQty || 5
        );
        return {
          ...item,
          stock: maxQty || 5,
          quantity: qty,
        };
      });
  } catch {
    return [];
  }
};

const saveCartToStorage = (userKey: string, items: CartItem[]) => {
  try {
    localStorage.setItem(getStorageKey(userKey), JSON.stringify(items));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const getInitialUserKey = (): string => {
  try {
    const rawAuth = localStorage.getItem("fitwit_auth_v1"); // apne auth storage key ke hisaab se check karo
    if (!rawAuth) return "guest";
    const parsed = JSON.parse(rawAuth);
    const id = parsed?.user?.id ?? parsed?.user?._id ?? parsed?.user?.email;
    return normalizeUserKey(id);
  } catch {
    return "guest";
  }
};

const initialUserKey = getInitialUserKey();

const initialState: CartState = {
  userKey: initialUserKey,
  items: loadCartFromStorage(initialUserKey),
};

export interface AddToCartPayload {
  product: Product;
  quantity?: number;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    switchCartUser: (state, action: PayloadAction<string | null | undefined>) => {
      const nextKey = normalizeUserKey(action.payload);
      if (state.userKey === nextKey) return;
      state.userKey = nextKey;
      state.items = loadCartFromStorage(nextKey);
    },

    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const { product, quantity = 1 } = action.payload;
      const maxStock = Math.max(0, product.stock ?? 5);
      if (!product.inStock || maxStock <= 0) return;

      const addQty = Math.max(1, Math.floor(quantity));
      const existing = state.items.find(
        (item) => item.productId === product.id
      );

      if (existing) {
        const cap = Math.max(0, existing.stock ?? maxStock);
        existing.stock = cap;
        existing.quantity = Math.min(cap, existing.quantity + addQty);
      } else {
        state.items.push({
          productId: product.id,
          name: product.name,
          group: product.group,
          category: product.category,
          price: product.price,
          unit: product.unit,
          image: product.image,
          stock: maxStock,
          quantity: Math.min(maxStock, addQty),
        });
      }

      saveCartToStorage(state.userKey, state.items);
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const { productId, quantity } = action.payload;
      const target = state.items.find((item) => item.productId === productId);
      if (!target) return;

      if (quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.productId !== productId
        );
      } else {
        const maxStock = Math.max(1, target.stock ?? 5);
        target.quantity = Math.min(maxStock, Math.floor(quantity));
      }

      saveCartToStorage(state.userKey, state.items);
    },

    incrementItem: (state, action: PayloadAction<string>) => {
      const target = state.items.find(
        (item) => item.productId === action.payload
      );
      if (!target) return;
      const maxStock = Math.max(1, target.stock ?? 5);
      if (target.quantity < maxStock) {
        target.quantity += 1;
        saveCartToStorage(state.userKey, state.items);
      }
    },

    decrementItem: (state, action: PayloadAction<string>) => {
      const target = state.items.find(
        (item) => item.productId === action.payload
      );
      if (!target) return;
      if (target.quantity > 1) {
        target.quantity -= 1;
      } else {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload
        );
      }
      saveCartToStorage(state.userKey, state.items);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload
      );
      saveCartToStorage(state.userKey, state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCartToStorage(state.userKey, state.items);
    },
  },
});

export const {
  switchCartUser,
  addToCart,
  updateQuantity,
  incrementItem,
  decrementItem,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;