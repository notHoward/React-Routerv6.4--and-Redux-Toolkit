# Redux Toolkit - Building the Cart Overview With Redux Selectors

## Overview

Create dashboard selectors and components to display cart totals. Learn how computed selectors and memoization optimize performance.

What it solves:

- Calculate derived data (totals, counts) efficiently
- Avoid recalculating on every render (memoization)
- Create reusable selectors across components
- Display cart summary in header
- Optimize component re-renders

Who it's for:

- React developers learning computed selectors
- Teams optimizing Redux performance
- E-commerce developers building cart summaries
- Anyone scaling Redux to complex state

Main Goal:

- Create performant selectors for cart totals and display in UI

---

## 1. What Are Selectors?

Selectors are functions that extract data from Redux state:

```javascript
// Simple selector - just extracts
export const selectCart = (state) => state.cart.cart;

// Computed selector - calculates derived data
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Parametrized selector - takes argument
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;
```

---

## 2. Basic Selectors

### Total Cart Price

```javascript
// src/features/cart/cartSlice.js

export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Usage:
const total = useSelector(totalCartPrice);
// Returns: 45 (for example)
```

**Calculation:**

```javascript
cart = [{ totalPrice: 20 }, { totalPrice: 12 }, { totalPrice: 13 }];

// reduce: 20 + 12 + 13 = 45
```

### Total Items Count

```javascript
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);

// Usage:
const count = useSelector(totalCartItems);
// Returns: 5 (total quantity across all items)
```

**Calculation:**

```javascript
cart = [
  { quantity: 2 }, // 2 pizzas
  { quantity: 1 }, // 1 pizza
  { quantity: 2 }, // 2 pizzas
];

// reduce: 2 + 1 + 2 = 5
```

---

## 3. CartOverview Component

Display totals in header:

```javascript
// src/features/cart/CartOverview.jsx

import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { totalCartItems, totalCartPrice } from "./cartSlice";
import { formatCurrency } from "../../utils/helpers";

function CartOverview() {
  const totalItems = useSelector(totalCartItems);
  const totalPrice = useSelector(totalCartPrice);

  if (totalItems === 0) return null;

  return (
    <div className='flex items-center gap-4 bg-orange-600 px-4 py-2 text-white'>
      <Link to='/cart' className='flex items-center gap-2'>
        <span className='text-lg font-semibold'>{totalItems}</span>
        <span>items in cart</span>
      </Link>

      <span className='text-lg font-semibold'>
        {formatCurrency(totalPrice)}
      </span>
    </div>
  );
}

export default CartOverview;
```

---

## 4. Header Integration

Add CartOverview to header:

```javascript
// src/ui/Header.jsx

import { useSelector } from "react-redux";
import SearchOrder from "../features/order/SearchOrder";
import Username from "../features/user/Username";
import CartOverview from "../features/cart/CartOverview";

function Header() {
  const username = useSelector((state) => state.user.username);

  return (
    <header className='flex items-center justify-between gap-4 border-b border-stone-200 bg-stone-100 px-4 py-3'>
      <Link to='/'>
        <h1 className='text-xl font-bold'>Fast React Pizza</h1>
      </Link>

      <SearchOrder />

      {username && <Username />}

      <CartOverview />
    </header>
  );
}

export default Header;
```

---

## 5. Performance: The Problem

Every render recalculates totals:

```javascript
const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);
// ← Runs EVERY time useSelector is called
// ← Even if cart hasn't changed!

// If cart has 1000 items, this does 1000 additions EVERY render
// Could be slow on large carts
```

---

## 6. Performance: The Solution (Reselect)

Memoized selectors with Reselect:

```bash
npm install reselect
```

```javascript
// src/features/cart/cartSlice.js

import { createSelector } from "reselect";

// Step 1: Base selector
const selectCartItems = (state) => state.cart.cart;

// Step 2: Memoized computed selector
export const totalCartPrice = createSelector([selectCartItems], (cart) =>
  cart.reduce((total, item) => total + item.totalPrice, 0),
);

export const totalCartItems = createSelector([selectCartItems], (cart) =>
  cart.reduce((total, item) => total + item.quantity, 0),
);
```

**How it works:**

1. Reselect compares `state.cart.cart` reference
2. If same reference → returns cached result (no recalculation)
3. If different reference → recalculates and caches new result
4. Only re-runs when actual cart data changes

---

## 7. Without vs With Memoization

### Without Reselect (not memoized)

```javascript
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Performance timeline:
// Event: user types in search box → whole app re-renders
// Search state updated → all useSelector run
// totalCartPrice selector runs → reduction calculation runs again
// Even though cart didn't change! (wasted computation)
```

### With Reselect (memoized)

```javascript
export const totalCartPrice = createSelector([selectCartItems], (cart) =>
  cart.reduce((total, item) => total + item.totalPrice, 0),
);

// Performance timeline:
// Event: user types in search box → whole app re-renders
// Search state updated → all useSelector run
// totalCartPrice selector runs → checks if selectCartItems changed
// selectCartItems reference same → return cached result (instant!)
// No calculation needed
```

---

## 8. When Selector Re-evaluates

### Triggers Recalculation (new reference)

```javascript
// 1. Item added to cart
state.cart.cart = [{...}, {...}]  // ← New array reference
// Selector detects change → recalculates

// 2. Item deleted from cart
state.cart.cart = [{...}]  // ← New array reference
// Selector detects change → recalculates

// 3. Quantity updated
item.quantity = 3
state.cart.cart = [{...}]  // ← Same array reference but item changed
// Might not detect (depends on implementation)
```

### Doesn't Trigger Recalculation (same reference)

```javascript
// 1. User name updated
state.user.username = "Howard";
// cart reference stays same → selector returns cached

// 2. Other component re-render
// No Redux state change → same reference → cached
```

---

## 9. Real-World Selector Composition

```javascript
// src/features/cart/cartSlice.js

import { createSelector } from "reselect";

// Input selectors
const selectCartState = (state) => state.cart;

// Memoized selectors
export const selectCart = createSelector(
  [selectCartState],
  (cart) => cart.cart,
);

export const totalCartPrice = createSelector([selectCart], (cart) =>
  cart.reduce((total, item) => total + item.totalPrice, 0),
);

export const totalCartItems = createSelector([selectCart], (cart) =>
  cart.reduce((total, item) => total + item.quantity, 0),
);

export const getCartItemById = (id) =>
  createSelector([selectCart], (cart) =>
    cart.find((item) => item.pizzaId === id),
  );

// Usage in component
const totalPrice = useSelector(totalCartPrice);
const cartLength = useSelector(totalCartItems);
const item = useSelector(getCartItemById(1));
```

---

## 10. Combining Multiple Selectors

Compose selectors using multiple inputs:

```javascript
// Combine user and cart data
export const orderSummary = createSelector(
  [(state) => state.user.username, totalCartPrice, totalCartItems],
  (username, price, items) => ({
    userMessage: `${username}'s order`,
    totalItems: items,
    totalPrice: price,
  }),
);

// Usage:
const summary = useSelector(orderSummary);
// Returns: { userMessage: "Howard's order", totalItems: 5, totalPrice: 45 }
```

---

## 11. Advanced Selector Pattern

```javascript
// Calculate cart with status
export const cartWithStatus = createSelector(
  [selectCart, (state) => state.cart.loading],
  (cart, loading) => ({
    items: cart,
    isEmpty: cart.length === 0,
    isLoading: loading,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    cartTotal: cart.reduce((sum, item) => sum + item.totalPrice, 0),
  }),
);

// One selector returns everything
const cartStatus = useSelector(cartWithStatus);
const { items, isEmpty, isLoading, cartCount, cartTotal } = cartStatus;
```

---

## 12. Step-by-Step Selector Execution

### Initial Load

```
Component mounts
     ↓
useSelector(totalCartPrice)
     ↓
selectCartItems extracts state.cart.cart reference
     ↓
Calculate: reduce runs →  sum = 45
     ↓
Reselect caches: { inputRef: [...], output: 45 }
     ↓
Component renders with total: 45
```

### Second Render (no cart change)

```
Another event triggers render
     ↓
useSelector(totalCartPrice)
     ↓
selectCartItems extracts state.cart.cart reference
     ↓
Same reference as before? YES
     ↓
Return cached result: 45 (NO recalculation!)
     ↓
Component renders with total: 45
```

### Item Added

```
User adds item to cart
     ↓
Reducer: state.cart = state.cart.push(newItem)
     ↓
New array reference created: [...old items..., newItem]
     ↓
useSelector(totalCartPrice)
     ↓
selectCartItems extracts state.cart.cart → NEW reference
     ↓
Different from cached? YES
     ↓
Recalculate: reduce runs → sum = 55
     ↓
Cache new result: { inputRef: [...], output: 55 }
     ↓
Component renders with total: 55
```

---

## 13. Selector Hook Pattern

Create custom hooks for common selectors:

```javascript
// src/features/cart/useCart.js

import { useSelector } from "react-redux";
import { selectCart, totalCartPrice, totalCartItems } from "./cartSlice";

export function useCart() {
  return {
    items: useSelector(selectCart),
    totalPrice: useSelector(totalCartPrice),
    totalItems: useSelector(totalCartItems),
  };
}

// Usage in component:
function CartOverview() {
  const { items, totalPrice, totalItems } = useCart();

  return (
    <div>
      <p>{totalItems} items</p>
      <p>Total: {totalPrice}</p>
    </div>
  );
}
```

---

## 14. Common Selector Patterns

### Simple Extract

```javascript
export const selectUsername = (state) => state.user.username;

const username = useSelector(selectUsername);
```

### Computed (Basic)

```javascript
export const getCartTotal = (state) =>
  state.cart.cart.reduce((sum, item) => sum + item.totalPrice, 0);

const total = useSelector(getCartTotal);
```

### Computed (Memoized with Reselect)

```javascript
import { createSelector } from "reselect";

export const getCartTotal = createSelector(
  [(state) => state.cart.cart],
  (cart) => cart.reduce((sum, item) => sum + item.totalPrice, 0),
);

const total = useSelector(getCartTotal);
```

### Parametrized

```javascript
export const getItemById = (id) =>
  createSelector([(state) => state.cart.cart], (cart) =>
    cart.find((item) => item.pizzaId === id),
  );

const item = useSelector(getItemById(1));
```

---

## 15. Redux DevTools Selector Observation

With Redux DevTools:

```
Action fired: cart/addToCart
    ↓
Watches totalCartPrice selector
    ↓
Sees: selectCartItems reference changed
    ↓
Recalculates: 45 → 65
    ↓
Updates view with new value
    ↓
You can see each selector's calculation
```

---

## 16. Performance Benefits Summary

| Scenario                    | Without Reselect | With Reselect               |
| --------------------------- | ---------------- | --------------------------- |
| Cart unchanged, other event | Recalculates     | Returns cached ✅           |
| Item added/removed          | Recalculates     | Recalculates                |
| 1000 items in cart          | 1000 additions   | 1000 additions (but cached) |
| Many subscribers            | All recalculate  | Only changed ones           |

---

## 17. Recap: What You've Learned

1. ✅ What selectors are (data extractors)
2. ✅ Simple selectors for totals
3. ✅ Why memoization matters (performance)
4. ✅ Reselect for memoized selectors
5. ✅ Selector composition (combining selectors)
6. ✅ CartOverview component displaying totals
7. ✅ Custom hooks for selectors
8. ✅ How Redux detects selector input changes

---

## Summary

Selectors are powerful tools:

- **Extract data** from Redux state
- **Compute derived** data efficiently
- **Memoize** with Reselect for performance
- **Compose** complex logic from simple selectors
- **Decouple** components from state structure

With Reselect memoization, your app stays performant even with large carts and frequent renders!

**Next:** Display full cart page with all items and controls.
