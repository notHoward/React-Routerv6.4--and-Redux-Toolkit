# Redux Toolkit - Updating Cart Quantities

## Overview

Master quantity management for cart items. Learn to increase/decrease quantities, recalculate totals, and handle edge cases.

What it solves:

- Increase item quantity in cart
- Decrease item quantity in cart
- Auto-delete at 0 quantity
- Recalculate item totals
- Validate minimum quantities
- Update UI based on quantity rules

Who it's for:

- E-commerce developers managing quantities
- React developers learning computed updates
- Teams implementing cart operations
- Anyone mastering state transformations

Main Goal:

- Implement complete quantity lifecycle from +1 to auto-delete

---

## 1. Why Quantity Management Matters

```javascript
// BAD: Always add new items (duplicates)
{
  cart: [
    { pizzaId: 1, quantity: 1 },
    { pizzaId: 1, quantity: 1 }, // ← Duplicate!
    { pizzaId: 1, quantity: 1 },
  ];
}

// GOOD: Merge by increasing quantity
{
  cart: [
    { pizzaId: 1, quantity: 3 }, // ← Merged
  ];
}
```

---

## 2. Increase Quantity Reducer

Add 1 to quantity and recalculate total:

```javascript
// src/features/cart/cartSlice.js

increaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  if (item) {
    item.quantity++;
    item.totalPrice = item.quantity * item.unitPrice;
  }
};

// Export action
export const { increaseQuantity } = cartSlice.actions;
```

**Steps:**

1. Find item by pizzaId
2. If found: increment quantity
3. Recalculate totalPrice

---

## 3. Decrease Quantity Reducer

Subtract 1 from quantity with cascade delete:

```javascript
// src/features/cart/cartSlice.js

decreaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  if (item) {
    item.quantity--;
    item.totalPrice = item.quantity * item.unitPrice;

    // Auto-delete if quantity reaches 0
    if (item.quantity === 0) {
      cartSlice.caseReducers.deleteFromCart(state, action);
    }
  }
};

// Export action
export const { decreaseQuantity } = cartSlice.actions;
```

**Steps:**

1. Find item by pizzaId
2. If found: decrement quantity
3. Recalculate totalPrice
4. If quantity === 0: call deleteFromCart internally

---

## 4. Total Price Calculation

Why recalculate on every change:

```javascript
// When user increases quantity from 1 to 2:
item.quantity = 2
item.totalPrice = 2 * 10 = 20  // ← Recalculate

// When user increases quantity from 2 to 3:
item.quantity = 3
item.totalPrice = 3 * 10 = 30  // ← Recalculate

// unitPrice never changes, totalPrice always = quantity × unitPrice
```

---

## 5. UpdateItemQuantity Component

Quantity control buttons:

```javascript
// src/features/cart/UpdateItemQuantity.jsx

import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { increaseQuantity, decreaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex items-center gap-1'>
      {/* Decrease button */}
      <Button
        type='small'
        onClick={() => dispatch(decreaseQuantity(pizzaId))}
        // Disable at quantity 1 (prevents extra click for delete)
        disabled={currentQuantity === 1}
      >
        −
      </Button>

      {/* Display quantity */}
      <span className='px-2'>{currentQuantity}</span>

      {/* Increase button */}
      <Button type='small' onClick={() => dispatch(increaseQuantity(pizzaId))}>
        +
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
```

---

## 6. Quantity Validation

Max and min quantity handling:

```javascript
// src/features/cart/UpdateItemQuantity.jsx

const MAX_QUANTITY = 10;

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  const canDecrease = currentQuantity > 1;
  const canIncrease = currentQuantity < MAX_QUANTITY;

  return (
    <div>
      <Button
        disabled={!canDecrease}
        onClick={() => dispatch(decreaseQuantity(pizzaId))}
      >
        −
      </Button>

      <span>{currentQuantity}</span>

      <Button
        disabled={!canIncrease}
        onClick={() => dispatch(increaseQuantity(pizzaId))}
      >
        +
      </Button>

      {currentQuantity >= MAX_QUANTITY && (
        <p className='text-sm text-red-500'>Maximum quantity reached</p>
      )}
    </div>
  );
}
```

---

## 7. Complete Quantity Update Flow

### Increase Quantity

```
BEFORE:
{
  pizzaId: 1,
  name: "M",
  quantity: 2,
  unitPrice: 10,
  totalPrice: 20
}

User clicks "+" button
    ↓
dispatch(increaseQuantity(1))
    ↓
Reducer finds item
    ↓
item.quantity = 3
item.totalPrice = 3 * 10 = 30
    ↓
AFTER:
{
  pizzaId: 1,
  name: "M",
  quantity: 3,
  unitPrice: 10,
  totalPrice: 30
}

Cart totals recalculate:
  totalPrice selector: 30 + other items
  totalItems selector: 3 + other items

Components re-render with new values
```

### Decrease Quantity

```
BEFORE:
{
  pizzaId: 1,
  quantity: 2,
  totalPrice: 20
}

User clicks "-" button
    ↓
dispatch(decreaseQuantity(1))
    ↓
Reducer finds item
    ↓
item.quantity = 1
item.totalPrice = 1 * 10 = 10
    ↓
quantity !== 0, so no auto-delete
    ↓
AFTER:
{
  pizzaId: 1,
  quantity: 1,
  totalPrice: 10
}
```

### Decrease to Zero (Auto-Delete)

```
BEFORE:
{
  pizzaId: 1,
  quantity: 1,
  totalPrice: 10
}

User clicks "-" button
    ↓
dispatch(decreaseQuantity(1))
    ↓
item.quantity = 0
item.totalPrice = 0
    ↓
quantity === 0? YES
    ↓
Call deleteFromCart(1) internally
    ↓
Item removed from cart array
    ↓
AFTER:
{
  cart: []  // Item gone
}

MenuItem for that pizza:
  isInCart = false
  Show "add to cart" button again
```

---

## 8. Handling Edge Cases

### When Item Not Found

```javascript
increaseQuantity: (state, action) => {
  const item = state.cart.find(...);

  if (item) {
    // Safe to update
    item.quantity++;
    item.totalPrice = item.quantity * item.unitPrice;
  }
  // If not found, do nothing (no error)
}
```

### Prevent Negative Quantities

```javascript
decreaseQuantity: (state, action) => {
  const item = state.cart.find(...);

  if (item && item.quantity > 0) {  // ← Check before decrement
    item.quantity--;
    item.totalPrice = item.quantity * item.unitPrice;
  }
}
```

### Large Quantity Limits

```javascript
const MAX_QUANTITY = 99;

increaseQuantity: (state, action) => {
  const item = state.cart.find(...);

  if (item && item.quantity < MAX_QUANTITY) {
    item.quantity++;
    item.totalPrice = item.quantity * item.unitPrice;
  }
}
```

---

## 9. Real Project Code Example

Complete UpdateItemQuantity implementation:

```javascript
// src/features/cart/UpdateItemQuantity.jsx

import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { increaseQuantity, decreaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex items-center gap-2'>
      {/* Decrease button disabled when quantity is 1 */}
      {/* This way decreasing to 0 auto-deletes via cascade */}
      <Button
        type='small'
        onClick={() => dispatch(decreaseQuantity(pizzaId))}
        disabled={currentQuantity === 1}
      >
        −
      </Button>

      {/* Show current quantity */}
      <span className='flex w-6 items-center justify-center'>
        {currentQuantity}
      </span>

      {/* Increase button */}
      <Button type='small' onClick={() => dispatch(increaseQuantity(pizzaId))}>
        +
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
```

---

## 10. Multiple Quantity Operations

Update any quantity directly (not just +1/-1):

```javascript
// Extended cart slice
setQuantity: (state, action) => {
  const { pizzaId, quantity } = action.payload;
  const item = state.cart.find((item) => item.pizzaId === pizzaId);

  if (item && quantity > 0) {
    item.quantity = quantity;
    item.totalPrice = quantity * item.unitPrice;
  } else if (quantity === 0) {
    cartSlice.caseReducers.deleteFromCart(state, { payload: pizzaId });
  }
};

// Usage: Set to specific quantity
dispatch(setQuantity({ pizzaId: 1, quantity: 5 }));
```

---

## 11. Quantity Input Field

Alternative to +/- buttons (direct input):

```javascript
function QuantityInput({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  function handleChange(e) {
    const newQuantity = parseInt(e.target.value) || 0;

    if (newQuantity === 0) {
      dispatch(deleteFromCart(pizzaId));
    } else if (newQuantity > 0 && newQuantity < 100) {
      // Set to specific quantity (requires setQuantity action)
      // OR manually dispatch individual inc/dec
      const diff = newQuantity - currentQuantity;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          dispatch(increaseQuantity(pizzaId));
        }
      } else {
        for (let i = 0; i < Math.abs(diff); i++) {
          dispatch(decreaseQuantity(pizzaId));
        }
      }
    }
  }

  return (
    <input
      type='number'
      min='0'
      max='99'
      value={currentQuantity}
      onChange={handleChange}
    />
  );
}
```

---

## 12. Quantity Limits and Business Rules

```javascript
const QUANTITY_RULES = {
  MIN: 1,
  MAX: 10,
  INCREMENT: 1,
};

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  const canDecrease = currentQuantity > QUANTITY_RULES.MIN;
  const canIncrease = currentQuantity < QUANTITY_RULES.MAX;

  return (
    <div>
      <Button
        disabled={!canDecrease}
        onClick={() => dispatch(decreaseQuantity(pizzaId))}
      >
        −
      </Button>
      <span>{currentQuantity}</span>
      <Button
        disabled={!canIncrease}
        onClick={() => dispatch(increaseQuantity(pizzaId))}
      >
        +
      </Button>
    </div>
  );
}
```

---

## 13. Performance Considerations

Updating millions of items efficiently:

```javascript
// Redux with Immer handles this well
// Even updating 1000 items takes ~1ms

// Immer produces optimized updates
decreaseQuantity: (state, action) => {
  const item = state.cart.find(...);
  if (item) {
    item.quantity--;
    item.totalPrice = item.quantity * item.unitPrice;
    // Immer only creates new object for this item
    // Not entire cart array!
  }
}
```

---

## 14. Testing Quantity Operations

Manual test scenarios:

```
Scenario 1: Add item, increase quantity
- Add Margherita (qty: 1)
- Click "+" → qty: 2
- Click "+" → qty: 3
- CartOverview shows 3 items

Scenario 2: Decrease to delete
- Has Pepperoni (qty: 1)
- "-" button disabled
- Delete button visible instead
- Click delete → removed

Scenario 3: Decrease with qty > 1
- Has Pepperoni (qty: 3)
- Click "-" → qty: 2
- Click "-" → qty: 1
- "-" button now disabled
- Delete button visible

Scenario 4: Add same item twice
- Add Margherita (qty: 1)
- Go to menu
- Try to add Margherita again
- Can't add (button hidden)
- Expects quantity + buttons shown
```

---

## 15. Recap: What You've Learned

1. ✅ `increaseQuantity` reducer
2. ✅ `decreaseQuantity` reducer with cascade delete
3. ✅ Total price recalculation
4. ✅ UpdateItemQuantity component
5. ✅ Quantity validation (min/max)
6. ✅ Auto-delete at 0 quantity
7. ✅ Multiple quantity inputs
8. ✅ Edge case handling

---

## Summary

Quantity updates are central to cart management:

- **Increase/decrease** by 1 with reducers
- **Recalculate** totals automatically
- **Cascade delete** when qty reaches 0
- **Validate** min/max limits
- **Disable** buttons appropriately

You've mastered the complete lifecycle of cart item quantities!

**Next:** Integrate cart data into order creation.
