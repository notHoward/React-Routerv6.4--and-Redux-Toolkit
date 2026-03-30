# Adding Menu Items to the Cart

## Overview

This lesson covers the practical implementation of adding items from the menu to the shopping cart. It involves handling cases where items already exist in the cart (increase quantity) vs. adding new items.

- **What it does:** Implements logic to add menu pizzas to cart, with smart handling of duplicates
- **Problem it solves:** Provides a seamless user experience when adding items (no duplicate entries)
- **Who it's for:** Menu component and MenuItem sub-components
- **Main goal:** Learn to modify Redux dispatch patterns based on existing state

## Architecture / Pattern

### Adding Item Logic

```
User clicks "Add to Pizza"
    ↓
Check if pizza already in cart
    ├─ YES: dispatch(increaseQuantity(pizzaId))
    └─ NO:  dispatch(addToCart(pizzaData))
```

### MenuItem Component Flow

```
MenuItem Component
    ├─ Reads: current quantity via useSelector
    ├─ Input: pizza object from menu API
    └─ Action: Click handler calls dispatch
```

## Application Flow

### Step 1: MenuItem Component receives Pizza Data

From parent Menu component or Redux store

### Step 2: Check Current Quantity

Use selector to see if pizza already in cart: `getCartQuantityById(pizzaId)`

### Step 3: Handle Duplicate

If quantity > 0: dispatch increaseQuantity
If quantity === 0: dispatch addToCart

### Step 4: Redux Processes Action

Either creates new cart item or increments existing

### Step 5: UI Updates

- "Add" button becomes quantity selector (+/- buttons)
- Cart overview shows updated count

## Main Components / Setup

### MenuItem.jsx - Adding New Items

**Simple Version (first time adding):**

```javascript
import { useDispatch } from "react-redux";
import { addToCart } from "../cart/cartSlice";

function MenuItem({ pizza }) {
  const dispatch = useDispatch();

  function handleAddToCart() {
    const newItem = {
      pizzaId: pizza.id,
      name: pizza.name,
      quantity: 1,
      unitPrice: pizza.unitPrice,
      totalPrice: pizza.unitPrice,
      image: pizza.image,
    };
    dispatch(addToCart(newItem));
  }

  return (
    <div>
      <h3>{pizza.name}</h3>
      <p>${pizza.unitPrice}</p>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}

export default MenuItem;
```

### Smart Addition (Handle Duplicates)

**Better Version with Duplicate Detection:**

```javascript
import { useDispatch, useSelector } from "react-redux";
import {
  addToCart,
  increaseQuantity,
  getCartQuantityById,
} from "../cart/cartSlice";

function MenuItem({ pizza }) {
  const dispatch = useDispatch();

  // Get current quantity of this pizza in cart
  const currentQuantity = useSelector(getCartQuantityById(pizza.id));

  function handleAddToCart() {
    if (currentQuantity === 0) {
      // New item
      const newItem = {
        pizzaId: pizza.id,
        name: pizza.name,
        quantity: 1,
        unitPrice: pizza.unitPrice,
        totalPrice: pizza.unitPrice,
        image: pizza.image,
      };
      dispatch(addToCart(newItem));
    } else {
      // Item already exists, just increment
      dispatch(increaseQuantity(pizza.id));
    }
  }

  return (
    <div>
      <h3>{pizza.name}</h3>
      <p>${pizza.unitPrice}</p>
      {currentQuantity === 0 ? (
        <button onClick={handleAddToCart}>Add to Cart</button>
      ) : (
        <div>
          <p>In cart: {currentQuantity}</p>
          <button onClick={handleAddToCart}>+ Add More</button>
        </div>
      )}
    </div>
  );
}

export default MenuItem;
```

### Reusable UpdateItemQuantity Component

**When you already have the item and just need +/- buttons:**

```javascript
import { useDispatch } from "react-redux";
import { increaseQuantity, decreaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex'>
      <button onClick={() => dispatch(decreaseQuantity(pizzaId))}>−</button>
      <span>{currentQuantity}</span>
      <button onClick={() => dispatch(increaseQuantity(pizzaId))}>+</button>
    </div>
  );
}

export default UpdateItemQuantity;
```

## Features

| Feature                 | Purpose                                  | When Used                                               |
| ----------------------- | ---------------------------------------- | ------------------------------------------------------- |
| **Check Quantity**      | Verify if item in cart                   | Before deciding add vs increment                        |
| **Add New Item**        | First time adding pizza                  | `currentQuantity === 0`                                 |
| **Increase Quantity**   | Item already exists                      | `currentQuantity > 0`                                   |
| **Item Data Structure** | Ensure all properties set                | `pizzaId, name, quantity, unitPrice, totalPrice, image` |
| **UI Feedback**         | Show different buttons based on quantity | Conditional rendering                                   |

## Hooks & Methods

| Method                            | Purpose                  | Example                                |
| --------------------------------- | ------------------------ | -------------------------------------- |
| `useDispatch()`                   | Get dispatch function    | `const dispatch = useDispatch()`       |
| `useSelector()`                   | Read quantity from store | `useSelector(getCartQuantityById(id))` |
| `dispatch(addToCart(...))`        | Add new item             | `dispatch(addToCart(newItem))`         |
| `dispatch(increaseQuantity(...))` | Increment quantity       | `dispatch(increaseQuantity(pizzaId))`  |

## Additional Concepts

### Why Check Before Adding?

**Problem:** Without checking, same pizza appears multiple times in cart

```javascript
// ❌ BAD: Can add same pizza multiple times
dispatch(addToCart({ pizzaId: 1, quantity: 1 }));
dispatch(addToCart({ pizzaId: 1, quantity: 1 }));
// Cart now has 2 separate entries for pizza #1
```

**Solution:** Check and increment instead

```javascript
// ✅ GOOD: Only one entry, quantity increases
const quantity = useSelector(getCartQuantityById(1));
if (quantity === 0) {
  dispatch(addToCart({ pizzaId: 1, quantity: 1 }));
} else {
  dispatch(increaseQuantity(1));
}
// Cart has 1 entry, quantity is now 2
```

### Creating Cart Item Objects

**Ensure all properties are present:**

```javascript
const newItem = {
  pizzaId: pizza.id, // For identification
  name: pizza.name, // For display
  quantity: 1, // Start with 1
  unitPrice: pizza.unitPrice, // Single unit cost
  totalPrice: pizza.unitPrice, // quantity * unitPrice
  image: pizza.image, // For cart display
};
```

### Conditional Rendering Based on Cart State

```javascript
function MenuItem({ pizza }) {
  const currentQuantity = useSelector(getCartQuantityById(pizza.id));

  return (
    <div>
      {currentQuantity === 0 ? (
        // Item NOT in cart
        <button onClick={handleAddToCart}>Add to Cart</button>
      ) : (
        // Item IS in cart
        <UpdateItemQuantity
          pizzaId={pizza.id}
          currentQuantity={currentQuantity}
        />
      )}
    </div>
  );
}
```

### Data from Menu API vs Cart

**When adding, gather data from pizza object:**

```javascript
// pizza object structure from API
{
  id: 1,
  name: "Margherita",
  unitPrice: 12,
  image: "url",
  ingredients: ["tomato", "mozzarella"],
  soldOut: false,
}

// Convert to cart item
{
  pizzaId: pizza.id,
  name: pizza.name,
  quantity: 1,
  unitPrice: pizza.unitPrice,
  totalPrice: pizza.unitPrice,
  image: pizza.image,
}
```

### Redux Immutability with Arrays

Redux Toolkit's Immer handling:

```javascript
// In cartSlice:
addToCart: (state, action) => {
  state.cart.push(action.payload); // Safe even though it looks like mutation
};
```

### Next Steps

In the next lesson, you'll learn to **display cart overview** with Redux selectors to show cart totals throughout the app.
