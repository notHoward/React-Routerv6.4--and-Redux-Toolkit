# Updating Cart Quantities

## Overview

This lesson covers incrementing and decrementing item quantities in the cart, recalculating prices, and auto-deletion when quantity reaches zero. These operations provide a full user experience for adjusting order amounts.

- **What it does:** Implements +/- buttons to adjust pizza quantities in the cart
- **Problem it solves:** Allows users to easily modify order amounts without re-adding or deleting items
- **Who it's for:** UpdateItemQuantity component and CartItem displays
- **Main goal:** Learn to update nested state properties in Redux reducers

## Architecture / Pattern

### Quantity Update Flow

```
User clicks +/- button
    ↓
Dispatch increaseQuantity or decreaseQuantity
    ↓
Reducer: Find item, update quantity & totalPrice
    ↓
State updated, UI shows new values
    ↓
If quantity = 0, auto-delete
```

### State Changes Required

```
Before: { quantity: 2, unitPrice: 10, totalPrice: 20 }
             ↓ (click -)
After:  { quantity: 1, unitPrice: 10, totalPrice: 10 }
```

## Application Flow

### Increasing Quantity

1. User clicks "+" button on CartItem
2. `increaseQuantity(pizzaId)` dispatched
3. Find item in cart by pizzaId
4. Increment quantity by 1
5. Recalculate totalPrice = quantity × unitPrice
6. Redux store updates
7. Component re-renders with new values

### Decreasing Quantity

1. User clicks "-" button
2. `decreaseQuantity(pizzaId)` dispatched
3. Find item in cart
4. Decrement quantity by 1
5. Recalculate totalPrice
6. Check if quantity === 0
7. If yes, auto-delete; if no, keep item updated

## Main Components / Setup

### cartSlice.js - Quantity Reducers

**Increase Quantity:**

```javascript
increaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  item.quantity++;
  item.totalPrice = item.quantity * item.unitPrice;
},
```

**Decrease Quantity with Auto-Delete:**

```javascript
decreaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  item.quantity--;
  item.totalPrice = item.quantity * item.unitPrice;

  if (item.quantity === 0) {
    cartSlice.caseReducers.deleteFromCart(state, action);
  }
},
```

### UpdateItemQuantity.jsx - UI Component

**Component with +/- buttons:**

```javascript
import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { decreaseQuantity, increaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex items-center gap-2 md:gap-3'>
      <Button type='round' onClick={() => dispatch(decreaseQuantity(pizzaId))}>
        −
      </Button>

      <span className='text-sm font-semibold'>{currentQuantity}</span>

      <Button type='round' onClick={() => dispatch(increaseQuantity(pizzaId))}>
        +
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
```

### CartItem.jsx - Using UpdateItemQuantity

**Integration in cart item:**

```javascript
import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { deleteFromCart } from "./cartSlice";
import UpdateItemQuantity from "./UpdateItemQuantity";
import { formatCurrency } from "../../utils/helpers";

function CartItem({ item }) {
  const { pizzaId, name, quantity, totalPrice } = item;
  const dispatch = useDispatch();

  return (
    <li className='py-3 sm:flex sm:items-center sm:justify-between'>
      <p className='mb-2 sm:mb-0'>
        {quantity}&times; {name}
      </p>

      <div className='flex justify-between sm:gap-6'>
        {/* Pass quantity and pizzaId to UpdateItemQuantity */}
        <UpdateItemQuantity pizzaId={pizzaId} currentQuantity={quantity} />

        <p className='font-bold'>{formatCurrency(totalPrice)}</p>

        <Button type='small' onClick={() => dispatch(deleteFromCart(pizzaId))}>
          Delete
        </Button>
      </div>
    </li>
  );
}

export default CartItem;
```

## Features

| Feature                 | Purpose                  | Reducer                             |
| ----------------------- | ------------------------ | ----------------------------------- |
| **increaseQuantity**    | Add 1 to item quantity   | Increment and recalculate           |
| **decreaseQuantity**    | Subtract 1 from quantity | Decrement, recalculate, auto-delete |
| **Quantity Display**    | Show current quantity    | UI text                             |
| **Price Recalculation** | Update totalPrice        | quantity × unitPrice                |
| **Auto-Delete**         | Remove at quantity 0     | Integrated in decrease              |

## Hooks & Methods

| Method          | Purpose                | Location                   |
| --------------- | ---------------------- | -------------------------- |
| `find()`        | Locate item by pizzaId | Both reducers              |
| `quantity++`    | Increment by 1         | increaseQuantity           |
| `quantity--`    | Decrement by 1         | decreaseQuantity           |
| `useDispatch()` | Send actions           | UpdateItemQuantity.jsx     |
| `onClick`       | Button handler         | UpdateItemQuantity buttons |

## Additional Concepts

### Direct State Mutation with Immer

**Appears to mutate but is actually immutable:**

```javascript
// This looks like mutation:
item.quantity++;
item.totalPrice = item.quantity * item.unitPrice;

// But Redux Toolkit's Immer wrapper ensures immutability:
// 1. Creates draft of state
// 2. Allows "mutations" on draft
// 3. Finalizes as immutable update
// 4. Detects changes and updates store
```

### Finding and Updating Same Item

```javascript
// Don't destructure if you plan to modify:
const item = state.cart.find((item) => item.pizzaId === action.payload);

// Now you can modify the item reference:
item.quantity++; // Updates the actual item in cart array

// ✅ Works because Redux Toolkit allows direct mutations in reducers
```

### Price Consistency

**Always recalculate totalPrice when quantity changes:**

```javascript
increaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  item.quantity++;
  item.totalPrice = item.quantity * item.unitPrice;  // Don't forget!
},
```

**Why recalculate?**

- Ensures totalPrice always matches quantity × unitPrice
- Prevents stale/incorrect totals
- Makes cart totals accurate

### Preventing Negative Quantities

**Option 1: Don't allow (current implementation):**

```javascript
decreaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  item.quantity--;
  if (item.quantity === 0) {
    cartSlice.caseReducers.deleteFromCart(state, action);
  }
};

// If quantity reaches -1, it won't delete
// Quantity can go negative
```

**Option 2: Prevent with guard:**

```javascript
// Alternative: Don't allow below 1
if (item.quantity > 1) {
  item.quantity--;
  item.totalPrice = item.quantity * item.unitPrice;
} else {
  // Automatically delete instead
  cartSlice.caseReducers.deleteFromCart(state, action);
}
```

### Use Case: MenuItem Quantity Display

**Show current quantity even on menu:**

```javascript
function MenuItem({ pizza }) {
  const currentQuantity = useSelector(getCartQuantityById(pizza.id));

  if (currentQuantity > 0) {
    return (
      <div>
        <p>{pizza.name}</p>
        <UpdateItemQuantity
          pizzaId={pizza.id}
          currentQuantity={currentQuantity}
        />
      </div>
    );
  }

  return <div>Add to Cart button...</div>;
}
```

### Reusable Component Benefits

**UpdateItemQuantity is reusable:**

- Used in CartItem (cart page)
- Can be used in MenuItem (menu page)
- Can be used in Order summary
- Self-contained with all +/- logic

### Performance: Individual Updates

```javascript
// When you update ONE item:
const item = state.cart.find(...);
item.quantity++;

// Redux batches updates efficiently
// Only components reading that specific item re-render
// Others don't re-render unnecessarily
```

### Real-time Cart Total Updates

**When quantity changes, cart total automatically updates:**

```javascript
// In component:
const totalPrice = useSelector(totalCartPrice);

// totalCartPrice selector:
export const totalCartPrice = (state) =>
  state.cart.cart.reduce((total, item) => total + item.totalPrice, 0);

// When ANY item's totalPrice changes, this recalculates
// Components using totalCartPrice re-render
```

### Testing Quantity Update Flows

**Manual test scenarios:**

1. Add pizza to cart → quantity = 1
2. Click "+" button → quantity = 2
3. Verify totalPrice updated to 2 × unitPrice
4. Verify cart total header updated
5. Click "-" button → quantity = 1
6. Click "-" again → quantity = 0
7. Verify item deleted
8. Verify cart updates empty message if needed

### Keyboard Shortcut Enhancement

**Advanced: Allow keyboard shortcuts**

```javascript
function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  const handleKeyPress = (e) => {
    if (e.key === "+") dispatch(increaseQuantity(pizzaId));
    if (e.key === "-") dispatch(decreaseQuantity(pizzaId));
  };

  return <div onKeyPress={handleKeyPress}>{/* ... buttons ... */}</div>;
}
```

### Next Steps

In the next lesson, you'll learn how to **use the cart data when creating new orders** and clearing the cart after submission.
