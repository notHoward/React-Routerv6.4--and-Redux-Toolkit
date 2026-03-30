# Redux Toolkit - Deleting Cart Items

## Overview

Master item deletion from cart, cascade operations, and dynamic UI control. Learn how deleteFromCart reducer works and integrates with other features.

What it solves:

- Remove items from cart
- Handle cascade deletion (auto-delete at 0 quantity)
- Prevent duplicate add buttons
- Dynamic UI based on cart presence
- Empty cart states

Who it's for:

- E-commerce developers implementing cart features
- React developers learning complete CRUD operations
- Teams building cart management systems
- Anyone mastering Redux state synchronization

Main Goal:

- Implement robust item deletion with proper UI control

---

## 1. Delete Reducer

Core deletion logic:

```javascript
// src/features/cart/cartSlice.js

deleteFromCart: (state, action) => {
  // action.payload = pizzaId
  state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
};

// Export action
export const { deleteFromCart } = cartSlice.actions;
```

**How it works:**

1. Receives pizzaId as payload
2. Filters cart array
3. Keeps only items that DON'T match the ID
4. Creates new array without the item

---

## 2. Delete Examples

### Delete by ID

```javascript
// Before
state.cart = [
  { pizzaId: 1, name: "Margherita" },
  { pizzaId: 3, name: "Pepperoni" },
  { pizzaId: 5, name: "Hawaiian" },
];

// Dispatch
dispatch(deleteFromCart(3));

// After
state.cart = [
  { pizzaId: 1, name: "Margherita" },
  { pizzaId: 5, name: "Hawaiian" },
];
```

---

## 3. DeleteItem Component

Simple delete button:

```javascript
// src/features/cart/DeleteItem.jsx

import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { deleteFromCart } from "./cartSlice";

function DeleteItem({ pizzaId }) {
  const dispatch = useDispatch();

  function handleDelete() {
    dispatch(deleteFromCart(pizzaId));
  }

  return (
    <Button type='small' onClick={handleDelete}>
      Delete
    </Button>
  );
}

export default DeleteItem;
```

**Flow:**

1. User clicks "Delete"
2. `handleDelete()` executes
3. `dispatch(deleteFromCart(pizzaId))`
4. Reducer filters item
5. State updated
6. Component unmounts from DOM
7. CartOverview updates count

---

## 4. UI Re-render After Delete

### Before Delete

```javascript
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 2 },
    { pizzaId: 3, name: "P", quantity: 1 }
  ]
}

MenuItem for pizzaId=1:
  isInCart = true
  → Show quantity + delete button

CartOverview:
  totalItems = 3
  totalPrice = 32
```

### After Delete

```javascript
{
  cart: [
    { pizzaId: 3, name: "P", quantity: 1 }
  ]
}

MenuItem for pizzaId=1:
  isInCart = false
  → Show "add to cart" button

CartOverview:
  totalItems = 1
  totalPrice = 12
```

---

## 5. Cascade Deletion

Auto-delete when quantity reaches 0:

```javascript
// src/features/cart/cartSlice.js

decreaseQuantity: (state, action) => {
  const item = state.cart.find(
    (item) => item.pizzaId === action.payload
  );

  if (item) {
    item.quantity--;
    item.totalPrice = item.quantity * item.unitPrice;

    // ← Auto-delete if quantity becomes 0
    if (item.quantity === 0) {
      cartSlice.caseReducers.deleteFromCart(state, action);
    }
  }
},
```

**Behavior:**

```
User quantity: 1
    ↓
Click "-" button
    ↓
dispatch(decreaseQuantity(pizzaId))
    ↓
Reducer:
  item.quantity = 0
  item.quantity === 0 → true
  Call deleteFromCart internally
    ↓
Item removed automatically
    ↓
No extra click needed!
```

---

## 6. Duplicate Prevention with isInCart

Selector prevents duplicate add buttons:

```javascript
// In cartSlice
export const getCartQuantityById = (id) => (state) =>
  state.cart.cart.find((item) => item.pizzaId === id)?.quantity ?? 0;

// In MenuItem
const isInCart = useSelector(getCartQuantityById(id)) > 0;

{
  !soldOut && !isInCart && (
    <Button onClick={handleAddToCart}>add to cart</Button>
  );
}

{
  isInCart && (
    <div>
      <UpdateQuantity />
      <DeleteItem />
    </div>
  );
}
```

**Result:**

- If not in cart: "add to cart" button shown
- If in cart: delete + quantity controls shown
- User must delete to add again from menu

---

## 7. Complete Deletion Flow

```
INITIAL STATE:
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 2, ... },
    { pizzaId: 3, name: "P", quantity: 1, ... }
  ]
}

MenuItem for Pepperoni:
  isInCart = true (quantity 1)
  Shows: quantity + [DELETE] button

CartItem in cart list:
  Shows: "1× Pepperoni $12 [DELETE]"

CartOverview:
  Shows: "2 items $32"


STEP 1: User clicks delete button
    ↓
DeleteItem.onClick
    ↓
dispatch(deleteFromCart(3))


STEP 2: Reducer processes
    ↓
filter: keep items where pizzaId !== 3
    ↓
Result: [item 1 only]


STEP 3: State updated
    ↓
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 2, ... }
  ]
}


STEP 4: Components use selectors
    ↓
getCartQuantityById(3) → returns 0
    ↓
CartOverview selector recalculates
    ↓
totalCartItems → 2 (not 3)
totalCartPrice → 20 (not 32)


STEP 5: Components re-render
    ↓
MenuItem for Pepperoni:
  isInCart = false
  Shows: [add to cart] button (not delete)

CartItem component:
  Unmounts from DOM

CartOverview:
  Updates to: "2 items $20"

Cart page:
  Removes item from list


FINAL STATE:
{
  cart: [
    { pizzaId: 1, name: "M", quantity: 2, ... }
  ]
}

MenuItem for Pepperoni:
  Shows: "add to cart" button again
```

---

## 8. Deleting from Different Contexts

### From CartItem (in cart page)

```javascript
// src/features/cart/CartItem.jsx

<DeleteItem pizzaId={pizzaId} />

// Click → item removed from cart array
// → CartItem component unmounts
// → CartOverview updates
// → MenuItem "add to cart" button reappears
```

### From MenuItem (in menu page)

```javascript
// src/features/menu/MenuItem.jsx

{
  isInCart && <DeleteItem pizzaId={id} />;
}

// Click → item removed from cart array
// → MenuItem re-renders with "add to cart" button
// → CartOverview updates
// → Other MenuItems update if interested
```

---

## 9. Avoiding Double Deletion

Prevent errors if item already deleted:

```javascript
// SAFE: Filter handles missing items gracefully
deleteFromCart: (state, action) => {
  state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
  // If pizzaId not found, filter just returns same array
  // No error thrown
};

// Test:
dispatch(deleteFromCart(999)); // pizzaId doesn't exist
// Result: cart unchanged (no error)
```

---

## 10. Confirmation Before Delete

Add user confirmation:

```javascript
// src/features/cart/DeleteItem.jsx

function DeleteItem({ pizzaId }) {
  const dispatch = useDispatch();

  function handleDelete() {
    if (window.confirm("Remove this item from cart?")) {
      dispatch(deleteFromCart(pizzaId));
    }
  }

  return (
    <Button type='small' onClick={handleDelete}>
      Delete
    </Button>
  );
}
```

---

## 11. Toast Notification After Delete

Show success message:

```javascript
// Assuming toast library
import { toast } from "react-hot-toast";

function DeleteItem({ pizzaId, itemName }) {
  const dispatch = useDispatch();

  function handleDelete() {
    dispatch(deleteFromCart(pizzaId));
    toast.success(`${itemName} removed from cart`);
  }

  return <Button onClick={handleDelete}>Delete</Button>;
}
```

---

## 12. Undo Delete (Advanced Pattern)

Track deleted items for undo:

```javascript
// src/features/cart/cartSlice.js

const initialState = {
  cart: [],
  deletedHistory: [], // ← Track deleted items
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    deleteFromCart: (state, action) => {
      const deleted = state.cart.find(
        (item) => item.pizzaId === action.payload,
      );
      if (deleted) {
        state.deletedHistory.push(deleted); // ← Save for undo
        state.cart = state.cart.filter(
          (item) => item.pizzaId !== action.payload,
        );
      }
    },

    undoDelete: (state) => {
      const item = state.deletedHistory.pop();
      if (item) {
        state.cart.push(item);
      }
    },
  },
});

export const { undoDelete } = cartSlice.actions;

// Usage:
dispatch(deleteFromCart(1));
// ... user sees undo button for 3 seconds ...
dispatch(undoDelete()); // Item restored
```

---

## 13. Clear All Cart

Delete everything at once:

```javascript
// In cartSlice
clearCart: (state) => {
  state.cart = [];
};

// Usage in Cart component
<Button onClick={() => dispatch(clearCart())}>Clear cart</Button>;
```

---

## 14. State Consistency

Check cart consistency after operations:

```javascript
// Verify no duplicate IDs
const ids = state.cart.map((item) => item.pizzaId);
const uniqueIds = new Set(ids);
console.assert(ids.length === uniqueIds.size, "Duplicate IDs in cart!");

// Verify all quantities are positive
state.cart.forEach((item) => {
  console.assert(
    item.quantity > 0,
    `Item ${item.pizzaId} has invalid quantity: ${item.quantity}`,
  );
});
```

---

## 15. Delete Validation

Prevent invalid deletions:

```javascript
deleteFromCart: (state, action) => {
  const pizzaId = action.payload;

  // Validate input
  if (typeof pizzaId !== "number" || pizzaId < 0) {
    console.error("Invalid pizzaId:", pizzaId);
    return;
  }

  // Safe to delete
  state.cart = state.cart.filter((item) => item.pizzaId !== pizzaId);
};
```

---

## 16. Performance: Large Carts

Deleting from large carts is still O(n):

```javascript
// Even with 10,000 items, filter is fast
// Immer batches mutations efficiently

// ~10ms to filter 10,000 items (negligible)
// No performance concern for typical carts
```

---

## 17. Deletion in Real Scenarios

### Scenario 1: User browses menu, deletes from menu

```
Menu page open
MenuItem shows quantity
User clicks delete on Margherita
    ↓
deleteFromCart(1)
    ↓
Cart state updated
    ↓
MenuItem now shows "add to cart"
CartOverview updates
User can add again if wanted
```

### Scenario 2: User on cart page, deletes item

```
Cart page open
Shows all 3 items
User clicks delete on Pepperoni
    ↓
deleteFromCart(3)
    ↓
CartItem component unmounts
    ↓
List now shows 2 items
CartOverview updates
"Order" button still visible
```

### Scenario 3: Quantity reaches 0

```
User has 1 Margherita
User clicks "-" button
    ↓
decreaseQuantity(1)
    ↓
Quantity = 0
    ↓
Internal deleteFromCart(1)
    ↓
Item automatically removed
    ↓
"add to cart" button reappears on menu item
```

---

## 18. Recap: What You've Learned

1. ✅ `deleteFromCart` reducer implementation
2. ✅ Filtering to remove items by ID
3. ✅ Cascade deletion at 0 quantity
4. ✅ UI synchronization after delete
5. ✅ Preventing duplicate adds with `isInCart`
6. ✅ Complete deletion flow visualization
7. ✅ Advanced patterns (confirm, undo, notifications)

---

## Summary

Delete is the final CRUD operation:

- **Delete by ID** using filter()
- **Cascade delete** when quantity reaches 0
- **UI syncs** automatically with selectors
- **Prevent re-adds** by checking `isInCart`
- **Advanced UX** with confirmations and undo

You've mastered complete cart lifecycle management!

**Next:** Deep dive into quantity updates and calculations.
