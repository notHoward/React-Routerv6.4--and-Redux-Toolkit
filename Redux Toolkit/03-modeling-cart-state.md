# Modeling the "Cart" State

## Overview

This lesson covers creating the Cart slice to manage shopping cart data. The Cart state tracks all items added by the user, including quantities and prices, enabling the app to display cart summaries and process orders.

- **What it does:** Creates a Redux slice to store and manage cart items
- **Problem it solves:** Provides global state for cart operations without prop drilling
- **Who it's for:** Cart components, Menu components, and any page that displays cart info
- **Main goal:** Understand how to model complex state with array data structures

## Architecture / Pattern

### Cart State Structure

```javascript
{
  cart: [
    {
      pizzaId: 1,
      name: "Margherita",
      quantity: 2,
      unitPrice: 12,
      totalPrice: 24,
      image: "url",
    },
    {
      pizzaId: 2,
      name: "Pepperoni",
      quantity: 1,
      unitPrice: 15,
      totalPrice: 15,
      image: "url",
    },
  ];
}
```

### File Structure

```
src/
├── features/
│   └── cart/
│       ├── cartSlice.js    (Cart slice)
│       ├── Cart.jsx        (Cart page)
│       ├── CartItem.jsx    (Individual item)
│       └── MenuItem.jsx    (Menu item with add button)
```

### Data Flow

```
MenuItem (has "Add to Cart" button)
    ↓ dispatch(addToCart(pizzaData))
cartSlice Reducer (addToCart handler)
    ↓
Redux Store (cart array updated)
    ↓
Cart.jsx (displays all items)
```

## Application Flow

### Step 1: Define Initial State

Cart starts empty as an empty array

### Step 2: Create Reducers

Implement reducers to:

- Add items to cart
- Remove items from cart
- Update quantities

### Step 3: Create Selectors

Write functions to extract:

- Entire cart array
- Total price
- Total items count

### Step 4: Menu Components Dispatch Add Action

When user clicks "Add to Pizza" on a menu item

### Step 5: Cart Stores Item

New item added to cart array with quantity and price calculated

### Step 6: Cart Display Updates

Cart page and cart overview components show updated cart

## Main Components / Setup

### cartSlice.js Structure

**Initial State:**

```javascript
const initialState = {
  cart: [],
};
```

**Reducers:**

```javascript
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      state.cart.push(action.payload);
    },
    deleteFromCart: (state, action) => {
      state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
    },
    increaseQuantity: (state, action) => {
      const item = state.cart.find((item) => item.pizzaId === action.payload);
      item.quantity++;
      item.totalPrice = item.quantity * item.unitPrice;
    },
    decreaseQuantity: (state, action) => {
      const item = state.cart.find((item) => item.pizzaId === action.payload);
      item.quantity--;
      item.totalPrice = item.quantity * item.unitPrice;
      if (item.quantity === 0) {
        cartSlice.caseReducers.deleteFromCart(state, action);
      }
    },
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
```

### Selectors

**Get entire cart:**

```javascript
export const selectCart = (state) => state.cart.cart;
```

**Calculate total price:**

```javascript
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);
```

**Calculate total items:**

```javascript
export const totalCartItems = (state) =>
  state.cart.cart.reduce((total, item) => total + item.quantity, 0);
```

**Get quantity of specific item:**

```javascript
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;
```

### Using in Components

**Add to Cart (MenuItem.jsx):**

```javascript
import { useDispatch } from "react-redux";
import { addToCart } from "./cartSlice";

function MenuItem({ pizza }) {
  const dispatch = useDispatch();

  function handleAddToCart() {
    const cartItem = {
      pizzaId: pizza.id,
      name: pizza.name,
      quantity: 1,
      unitPrice: pizza.unitPrice,
      totalPrice: pizza.unitPrice,
    };
    dispatch(addToCart(cartItem));
  }

  return <button onClick={handleAddToCart}>Add to Cart</button>;
}
```

## Features

| Feature                 | Purpose                 | Reducer/Selector            |
| ----------------------- | ----------------------- | --------------------------- |
| **addToCart**           | Add new item to cart    | `addToCart(pizzaData)`      |
| **deleteFromCart**      | Remove item by ID       | `deleteFromCart(pizzaId)`   |
| **increaseQuantity**    | Increment item quantity | `increaseQuantity(pizzaId)` |
| **decreaseQuantity**    | Decrement item quantity | `decreaseQuantity(pizzaId)` |
| **clearCart**           | Empty entire cart       | `clearCart()`               |
| **selectCart**          | Get all items           | `selectCart`                |
| **totalCartPrice**      | Sum of all items        | `totalCartPrice`            |
| **totalCartItems**      | Total quantity count    | `totalCartItems`            |
| **getCartQuantityById** | Quantity of one item    | `getCartQuantityById(id)`   |

## Hooks & Methods

| Method          | Purpose                               |
| --------------- | ------------------------------------- |
| `createSlice()` | Define cart slice with reducers       |
| `useDispatch()` | Dispatch cart actions from components |
| `useSelector()` | Read cart data in components          |
| `reduce()`      | Calculate totals from cart array      |
| `find()`        | Locate specific item in cart          |
| `filter()`      | Remove items from cart                |
| `push()`        | Add items to cart array               |

## Additional Concepts

### Updating Nested State

**Immer allows "mutating" array items:**

```javascript
increaseQuantity: (state, action) => {
  // This looks like mutation but Immer handles it immutably
  const item = state.cart.find((item) => item.pizzaId === action.payload);
  item.quantity++;
  item.totalPrice = item.quantity * item.unitPrice;
};
```

**Without Immer (would need manual object spread):**

```javascript
// ❌ Would be tedious without Immer:
state.cart = state.cart.map((item) =>
  item.pizzaId === action.payload
    ? { ...item, quantity: item.quantity + 1 }
    : item,
);
```

### Optional Chaining with Nullish Coalescing

```javascript
// Get quantity or default to 0 if item not found
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;

// ?. - optional chaining (won't error if undefined)
// ?? - nullish coalescing (use 0 if undefined)
```

### Calling Case Reducers in Other Reducers

```javascript
decreaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);
  item.quantity--;
  item.totalPrice = item.quantity * item.unitPrice;

  // Call another reducer directly
  if (item.quantity === 0) {
    cartSlice.caseReducers.deleteFromCart(state, action);
  }
};
```

### Array Calculation Methods

**Using reduce() for totals:**

```javascript
const total = state.cart.cart.reduce(
  (accumulator, currentItem) => accumulator + currentItem.totalPrice,
  0, // initial value
);
```

**Using map() to transform:**

```javascript
const justNames = state.cart.cart.map((item) => item.name);
```

**Using filter() to remove:**

```javascript
const withoutItem = state.cart.cart.filter((item) => item.pizzaId !== id);
```

### Performance: Selector Memoization

When selecting data, Redux only re-renders if the exact value changes:

```javascript
// Good: Selects primitive, precise re-render
const quantity = useSelector(getCartQuantityById(5));

// Less efficient: Returns new object every time
const cart = useSelector((state) =>
  state.cart.cart.map((item) => ({ ...item })),
);
```

### Next Steps

In the next lesson, you'll learn how to **add items to the cart** from menu items and handle duplicate item scenarios.
