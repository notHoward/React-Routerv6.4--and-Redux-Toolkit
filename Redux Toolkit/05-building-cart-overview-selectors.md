# Building the Cart Overview With Redux Selectors

## Overview

This lesson covers creating reusable selectors to efficiently extract and compute cart data. Selectors are used in multiple places (header, sidebars, cart pages) to display consistent cart information like total items and total price.

- **What it does:** Demonstrates how to write computed selectors that aggregate and transform cart state
- **Problem it solves:** Avoids code duplication and ensures consistency across the app
- **Who it's for:** Any component that needs to display cart summary data
- **Main goal:** Learn to write efficient selectors for complex state calculations

## Architecture / Pattern

### Selector Hierarchy

```
Complex Component State
    ↓
Selector Reducers (compute totals)
    ↓
Components (use via useSelector)
    ├─ HeaderCart (shows count and price)
    ├─ CartOverview (shows summary)
    └─ CartItem (shows per-item info)
```

### Selector Types

- **Simple Selectors:** Return single state value
- **Computed Selectors:** Calculate from state (reduce, map, filter)
- **Memoized Selectors:** Optimize performance

## Application Flow

### Step 1: Define Selectors in cartSlice.js

Write selectors for:

- All cart items
- Total price
- Total quantity count

### Step 2: Import Selectors in Components

Get the selector functions from cartSlice

### Step 3: Call useSelector with Selector

Extract the computed data in component

### Step 4: Component Displays Data

Render total items, total price, etc.

### Step 5: Automatic Updates

When cart changes, selectors recalculate and components re-render

## Main Components / Setup

### Selector Functions in cartSlice.js

**Select Entire Cart:**

```javascript
export const selectCart = (state) => state.cart.cart;
```

**Calculate Total Price:**

```javascript
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);
```

**Calculate Total Items Count:**

```javascript
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);
```

**Get Quantity of Specific Item:**

```javascript
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;
```

### CartOverview.jsx Component

**Displays cart summary in header:**

```javascript
import { useSelector } from "react-redux";
import { totalCartItems, totalCartPrice } from "./cartSlice";
import { Link } from "react-router-dom";

function CartOverview() {
  const items = useSelector(totalCartItems);
  const price = useSelector(totalCartPrice);

  if (items === 0) return null;

  return (
    <div className='bg-stone-800 px-4 py-4 text-sm text-stone-200'>
      <Link to='/cart'>
        <span className='mr-2'>🛒</span>
        <span>{items} pizzas</span>
        <span className='ml-2 font-semibold'>${price}</span>
      </Link>
    </div>
  );
}

export default CartOverview;
```

### Using In Header

**Header.jsx:**

```javascript
import CartOverview from "../cart/CartOverview";

function Header() {
  return (
    <header className='bg-yellow-400 px-4 py-3 sm:px-6'>
      <Link to='/'>
        <h1 className='text-3xl font-bold'>🍕 Fast React Pizza</h1>
      </Link>

      {/* CartOverview automatically updates */}
      <CartOverview />
    </header>
  );
}

export default Header;
```

## Features

| Selector                | Returns            | Used For                  |
| ----------------------- | ------------------ | ------------------------- |
| **selectCart**          | Array of all items | Cart page listing         |
| **totalCartPrice**      | Number (total $)   | Header display            |
| **totalCartItems**      | Number (count)     | Header badge              |
| **getCartQuantityById** | Number or 0        | MenuItem quantity display |

## Hooks & Methods

| Method          | Purpose                      | Example                             |
| --------------- | ---------------------------- | ----------------------------------- |
| `useSelector()` | Subscribe to selector output | `useSelector(totalCartPrice)`       |
| `reduce()`      | Accumulate values from array | Sum prices or count items           |
| `find()`        | Get first matching item      | `find(item => item.id === id)`      |
| `map()`         | Transform array items        | `map(item => item.name)`            |
| `filter()`      | Get subset of items          | `filter(item => item.quantity > 0)` |

## Additional Concepts

### Understanding reduce()

**Syntax:**

```javascript
array.reduce((accumulator, currentValue) => {
  return newAccumulator;
}, initialValue);
```

**Example - Sum Total Price:**

```javascript
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Breakdown:
// Initial: total = 0
// Item 1: total = 0 + 24 = 24
// Item 2: total = 24 + 15 = 39
// Result: 39
```

**Example - Count Items:**

```javascript
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);

// Breakdown:
// Initial: total = 0
// Item 1: total = 0 + 2 = 2
// Item 2: total = 2 + 1 = 3
// Result: 3 (total pizzas ordered)
```

### Selector Memoization with Reselect

**For complex computations, use reselect library:**

```javascript
import { createSelector } from "@reduxjs/toolkit";

export const selectCartItems = (state) => state.cart.cart;

export const selectTotalPrice = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.totalPrice, 0),
);
```

**Benefits:**

- Selector only recalculates if input changes
- Prevents unnecessary component re-renders
- Built-in to Redux Toolkit

### Performance: Empty Cart Check

```javascript
export const selectCart = (state) => state.cart.cart;

// In component:
const cart = useSelector(selectCart);

if (cart.length === 0) {
  return <p>Cart is empty</p>;
}
```

### Conditional Rendering Example

```javascript
function CartOverview() {
  const items = useSelector(totalCartItems);

  if (items === 0) return null; // Don't show if empty

  return <div>{items} pizzas in cart</div>;
}
```

### Composing Selectors

**Build complex selectors from simpler ones:**

```javascript
export const selectCart = (state) => state.cart.cart;

export const selectCartWithTotal = createSelector([selectCart], (items) => ({
  items,
  total: items.reduce((sum, item) => sum + item.totalPrice, 0),
  count: items.reduce((sum, item) => sum + item.quantity, 0),
}));

// Use in component:
const { items, total, count } = useSelector(selectCartWithTotal);
```

### When NOT to Create Selector Functions

```javascript
// ❌ Don't inline complex logic
const total = useSelector((state) =>
  state.cart.cart.reduce((sum, item) => sum + item.totalPrice, 0),
);

// ✅ Extract to selector instead
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((sum, item) => sum + item.totalPrice, 0);

// Then use:
const total = useSelector(totalCartPrice);
```

### Debugging Selectors

```javascript
export const totalCartPrice = (state) => {
  console.log("Cart items:", state.cart.cart);
  const total = state.cart.cart.reduce((sum, item) => sum + item.totalPrice, 0);
  console.log("Computed total:", total);
  return total;
};
```

### Next Steps

In the next lesson, you'll build the full **Cart Page** that displays all items and allows management of quantities and deletion.
