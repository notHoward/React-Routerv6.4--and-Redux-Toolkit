# Redux Toolkit - Modeling the "Cart" State

## Overview

Design and implement a complete cart state system. Learn how cart state differs from user state and implement all core cart operations.

What it solves:

- Structure cart state for e-commerce applications
- Create reducers for adding, deleting, and updating items
- Calculate cart totals and statistics
- Design cart item objects properly
- Implement cart selectors for derived data

Who it's for:

- E-commerce developers implementing shopping carts
- Teams building cart functionality from scratch
- React developers learning complex state structures
- Anyone building inventory management systems

Main Goal:

- Create a complete cart slice with all CRUD operations

---

## 1. Cart State Structure

Unlike user state (single string), cart state is more complex:

```javascript
// User state - simple
{
  user: {
    username: "Howard"
  }
}

// Cart state - array of items
{
  cart: {
    cart: [
      {
        pizzaId: 1,
        name: "Margherita",
        quantity: 2,
        unitPrice: 10,
        totalPrice: 20
      },
      {
        pizzaId: 3,
        name: "Pepperoni",
        quantity: 1,
        unitPrice: 12,
        totalPrice: 12
      }
    ]
  }
}
```

**Cart item fields:**

| Field        | Type   | Purpose                 |
| ------------ | ------ | ----------------------- |
| `pizzaId`    | number | Unique identifier       |
| `name`       | string | Display name            |
| `quantity`   | number | How many units          |
| `unitPrice`  | number | Price per unit (static) |
| `totalPrice` | number | quantity × unitPrice    |

---

## 2. Create Cart Slice

```javascript
// src/features/cart/cartSlice.js

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Add item to cart
    addToCart: (state, action) => {
      state.cart.push(action.payload);
    },

    // Remove item from cart
    deleteFromCart: (state, action) => {
      state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
    },

    // Increase quantity
    increaseQuantity: (state, action) => {
      const item = state.cart.find((item) => item.pizzaId === action.payload);
      if (item) {
        item.quantity++;
        item.totalPrice = item.quantity * item.unitPrice;
      }
    },

    // Decrease quantity
    decreaseQuantity: (state, action) => {
      const item = state.cart.find((item) => item.pizzaId === action.payload);
      if (item) {
        item.quantity--;
        item.totalPrice = item.quantity * item.unitPrice;

        // Auto-delete if quantity becomes 0
        if (item.quantity === 0) {
          cartSlice.caseReducers.deleteFromCart(state, action);
        }
      }
    },

    // Clear entire cart
    clearCart: (state) => {
      state.cart = [];
    },
  },
});

export const {
  addToCart,
  deleteFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
```

---

## 3. Add Cart to Store

Update store configuration:

```javascript
// src/store.js

import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/user/userSlice";
import cartReducer from "./features/cart/cartSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    cart: cartReducer, // ← Add cart
  },
});
```

Now Redux state includes both:

```javascript
{
  user: { username: "" },
  cart: { cart: [] }
}
```

---

## 4. Action Examples

### Add to Cart

```javascript
const newItem = {
  pizzaId: 1,
  name: "Margherita",
  quantity: 1,
  unitPrice: 10,
  totalPrice: 10,
};

dispatch(addToCart(newItem));

// Result: item pushed to cart array
```

### Delete from Cart

```javascript
dispatch(deleteFromCart(1)); // pizzaId = 1

// Result: all items with pizzaId 1 removed
```

### Increase Quantity

```javascript
dispatch(increaseQuantity(1)); // pizzaId = 1

// Result:
// - quantity increased by 1
// - totalPrice recalculated
```

### Decrease Quantity

```javascript
dispatch(decreaseQuantity(1));

// Result:
// - quantity decreased by 1
// - totalPrice recalculated
// - if quantity reaches 0, item deleted
```

### Clear Cart

```javascript
dispatch(clearCart());

// Result: cart array becomes []
```

---

## 5. Cart Selectors - Reading Data

Create selectors to extract cart data:

```javascript
// src/features/cart/cartSlice.js

// Get entire cart
export const selectCart = (state) => state.cart.cart;

// Get total price of all items
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Get total quantity (sum of all quantity fields)
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);

// Get quantity of specific pizza by ID
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;

// Get item by ID
export const getCartItemById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id);
```

---

## 6. How Selectors Work

### Simple Selector

```javascript
const cartItems = useSelector(selectCart);
// Returns: [{ pizzaId: 1, ... }, { pizzaId: 2, ... }]
```

### Computed Selector

```javascript
const total = useSelector(totalCartPrice);
// Runs reduce() to calculate total
// Returns: 32 (for example)
```

### Parametrized Selector

```javascript
const quantity = useSelector(getCartQuantityById(1));
// Returns quantity of pizza with id 1
// Returns 0 if not in cart
```

---

## 7. Complete Cart Operations Flow

```
Initial state:
{
  cart: []
}

ADD Margherita (id:1, price:10)
↓
{
  cart: [
    { pizzaId: 1, name: "Margherita", quantity: 1, unitPrice: 10, totalPrice: 10 }
  ]
}

ADD Pepperoni (id:3, price:12)
↓
{
  cart: [
    { pizzaId: 1, name: "Margherita", quantity: 1, unitPrice: 10, totalPrice: 10 },
    { pizzaId: 3, name: "Pepperoni", quantity: 1, unitPrice: 12, totalPrice: 12 }
  ]
}

INCREASE Margherita quantity
↓
{
  cart: [
    { pizzaId: 1, name: "Margherita", quantity: 2, unitPrice: 10, totalPrice: 20 },
    { pizzaId: 3, name: "Pepperoni", quantity: 1, unitPrice: 12, totalPrice: 12 }
  ]
}

DELETE Pepperoni
↓
{
  cart: [
    { pizzaId: 1, name: "Margherita", quantity: 2, unitPrice: 10, totalPrice: 20 }
  ]
}

CLEAR CART
↓
{
  cart: []
}
```

---

## 8. State Calculations

### Total Cart Price

```javascript
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// Example calculation:
// Item 1: totalPrice = 20
// Item 2: totalPrice = 12
// Sum: 20 + 12 = 32

const total = useSelector(totalCartPrice);
// total = 32
```

### Total Items Count

```javascript
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);

// Example:
// Item 1: quantity = 2
// Item 2: quantity = 1
// Sum: 2 + 1 = 3

const count = useSelector(totalCartItems);
// count = 3
```

---

## 9. Quantity Management

Why separate unitPrice from totalPrice:

```javascript
const item = {
  pizzaId: 1,
  name: "Margherita",
  quantity: 2,
  unitPrice: 10,      // ← Never changes
  totalPrice: 20      // ← quantity × unitPrice
};

// User increases quantity to 3
dispatch(increaseQuantity(1));

// Reducer:
item.quantity = 3;
item.totalPrice = 3 * 10 = 30;

// unitPrice stays 10 (original price)
// totalPrice updates based on quantity
```

**Why this matters:**

- Price might change on backend, but keep original unit price
- Can show original vs current price
- Makes calculations correct even if prices change

---

## 10. Finding Items in Cart

### Check if Item Exists

```javascript
const quantity = useSelector(getCartQuantityById(1));
const isInCart = quantity > 0;

if (isInCart) {
  // Show delete and quantity controls
} else {
  // Show "Add to cart" button
}
```

### Get Item Details

```javascript
const item = useSelector(getCartItemById(1));

if (item) {
  console.log(item.name); // "Margherita"
  console.log(item.quantity); // 2
  console.log(item.totalPrice); // 20
} else {
  console.log("Item not in cart");
}
```

---

## 11. Cascade Deletion Example

Auto-delete when quantity reaches 0:

```javascript
decreaseQuantity: ((state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  if (item) {
    item.quantity--;
    item.totalPrice = item.quantity * item.unitPrice;

    // If quantity becomes 0, delete it
    if (item.quantity === 0) {
      cartSlice.caseReducers.deleteFromCart(state, action);
    }
  }
},
  // User decreases Margherita from 1 to 0
  dispatch(decreaseQuantity(1)));
// Result: item automatically deleted from cart
```

---

## 12. Cart State Comparison

### Wrong Way (Duplicate Items)

```javascript
// If user adds same pizza twice
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 1, ... },
    { pizzaId: 1, name: "M", quantity: 1, ... }  // ← Duplicate!
  ]
}

// Fixed by using increaseQuantity instead
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 2, ... }  // ← Merged
  ]
}
```

---

## 13. Redux State at Different Points

```javascript
// 1. App starts - empty cart
state = {
  cart: {
    cart: [],
  },
};

// 2. User adds Margherita
state = {
  cart: {
    cart: [
      {
        pizzaId: 1,
        name: "Margherita",
        quantity: 1,
        unitPrice: 10,
        totalPrice: 10,
      },
    ],
  },
};

// 3. User adds same pizza (should increase, not duplicate)
// Using increaseQuantity instead of addToCart:
state = {
  cart: {
    cart: [
      {
        pizzaId: 1,
        name: "Margherita",
        quantity: 2,
        unitPrice: 10,
        totalPrice: 20,
      },
    ],
  },
};

// 4. User adds different pizza
state = {
  cart: {
    cart: [
      {
        pizzaId: 1,
        name: "Margherita",
        quantity: 2,
        unitPrice: 10,
        totalPrice: 20,
      },
      {
        pizzaId: 3,
        name: "Pepperoni",
        quantity: 1,
        unitPrice: 12,
        totalPrice: 12,
      },
    ],
  },
};
```

---

## 14. Common Cart Operations Pattern

```javascript
// Check if item in cart
const isInCart = useSelector(getCartQuantityById(pizzaId)) > 0;

if (isInCart) {
  // Item already in cart
  // Show quantity +/- buttons and delete button

  dispatch(increaseQuantity(pizzaId)); // +1
  dispatch(decreaseQuantity(pizzaId)); // -1
  dispatch(deleteFromCart(pizzaId)); // remove
} else {
  // Item not in cart
  // Show "add to cart" button

  const cartItem = {
    pizzaId,
    name,
    quantity: 1,
    unitPrice,
    totalPrice: unitPrice,
  };
  dispatch(addToCart(cartItem));
}
```

---

## 15. Key Concepts Summary

| Concept         | Meaning                | Example                            |
| --------------- | ---------------------- | ---------------------------------- |
| **Cart Item**   | Single product in cart | `{ pizzaId: 1, quantity: 2, ... }` |
| **Cart Array**  | All items              | `[item1, item2, item3]`            |
| **Quantity**    | How many of that item  | `2` (user has 2 pizzas)            |
| **Unit Price**  | Price per item         | `10` (each pizza costs $10)        |
| **Total Price** | quantity × unitPrice   | `20` (2 pizzas × $10)              |
| **Cart Total**  | Sum of all totalPrices | `$50` (all items combined)         |

---

## 16. Recap: What You've Learned

1. ✅ Cart state structure (array of items)
2. ✅ Cart slice with 5 reducers (add, delete, increase, decrease, clear)
3. ✅ Cart item object design (5 fields)
4. ✅ Selectors for reading cart data
5. ✅ Computed selectors (totals, counts)
6. ✅ Parametrized selectors (by ID)
7. ✅ Cascade deletion pattern
8. ✅ Preventing duplicate items

---

## 17. Next Steps

After mastering cart state:

1. **Display menu** with add buttons (Part 04)
2. **Show cart overview** in header (Part 05)
3. **Build cart page** (Part 06)
4. **Implement delete** functionality (Part 07)
5. **Update quantities** from UI (Part 08)

---

## Summary

Cart state is more complex than user state, but follows the same Redux pattern:

- **Slice** with reducers for all operations
- **Actions** exported from slice
- **Selectors** for reading data
- **Immutability** handled by Immer

You've created a flexible, reusable cart system that can handle any e-commerce business logic!
