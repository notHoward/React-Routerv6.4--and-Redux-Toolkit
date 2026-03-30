# Deleting Cart Items

## Overview

This lesson covers implementing item deletion from the cart, including the delete reducer and integrating deletion into the CartItem component. It also explores cascading deletion when quantity reaches zero.

- **What it does:** Removes items from the cart array when user clicks delete
- **Problem it solves:** Allows users to change their mind about items they've added
- **Who it's for:** CartItem component delete button handler
- **Main goal:** Understand array filtering in Redux reducers and managing item removal

## Architecture / Pattern

### Deletion Logic

```
User clicks Delete button on item
    ↓
Dispatch deleteFromCart(pizzaId)
    ↓
Reducer: filter out item from cart array
    ↓
State updated, UI re-renders without item
```

### Two Deletion Scenarios

```
Manual Deletion:
  deleteFromCart(pizzaId)
    ↓
  Removes item completely

Auto Deletion (via decreaseQuantity):
  decreaseQuantity() finds item
    ↓
  Quantity becomes 0
    ↓
  Automatically calls deleteFromCart
```

## Application Flow

### Manual Deletion Flow

1. User clicks "Delete" button on CartItem
2. Component dispatches `deleteFromCart(pizzaId)`
3. Reducer filters cart array, removing matching pizzaId
4. Redux store updated
5. CartItem component removed from display

### Auto Deletion Flow (when quantity = 0)

1. User clicks "-" button repeatedly to decrease
2. Quantity becomes 1, then user clicks "-" again
3. Reducer catches quantity === 0 condition
4. Automatically calls internal `deleteFromCart` reducer
5. Item removed without explicit delete dispatch

## Main Components / Setup

### cartSlice.js - Delete Reducer

**Simple Deletion:**

```javascript
deleteFromCart: (state, action) => {
  state.cart = state.cart.filter(
    (item) => item.pizzaId !== action.payload
  );
},
```

**How it works:**

- Receives `pizzaId` as payload
- `filter()` keeps only items that DON'T match pizzaId
- Creates new array without the item

### Decrease with Auto-Delete

**Smart Deletion When Quantity Reaches 0:**

```javascript
decreaseQuantity: (state, action) => {
  const item = state.cart.find((item) => item.pizzaId === action.payload);

  item.quantity--;
  item.totalPrice = item.quantity * item.unitPrice;

  // Auto-delete when quantity hits zero
  if (item.quantity === 0) {
    cartSlice.caseReducers.deleteFromCart(state, action);
  }
},
```

**Key Points:**

- Find the specific item
- Subtract 1 from quantity
- Recalculate total price
- Check if quantity is 0
- If yes, call internal `deleteFromCart` reducer directly

### CartItem.jsx - Delete Button

**Component with delete functionality:**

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
        {/* Quantity +/- buttons */}
        <UpdateItemQuantity pizzaId={pizzaId} currentQuantity={quantity} />

        {/* Display price */}
        <p className='font-bold'>{formatCurrency(totalPrice)}</p>

        {/* Delete button */}
        <Button type='small' onClick={() => dispatch(deleteFromCart(pizzaId))}>
          Delete
        </Button>
      </div>
    </li>
  );
}

export default CartItem;
```

### UpdateItemQuantity.jsx - Decrease Handler

**Handles auto-delete when quantity = 0:**

```javascript
import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { decreaseQuantity, increaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex items-center gap-2 md:gap-3'>
      {/* Decrease button - may auto-delete */}
      <Button type='round' onClick={() => dispatch(decreaseQuantity(pizzaId))}>
        −
      </Button>

      <span className='text-sm font-semibold'>{currentQuantity}</span>

      {/* Increase button */}
      <Button type='round' onClick={() => dispatch(increaseQuantity(pizzaId))}>
        +
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
```

## Features

| Feature                    | Purpose                        | File                     |
| -------------------------- | ------------------------------ | ------------------------ |
| **deleteFromCart Reducer** | Remove item from cart array    | cartSlice.js             |
| **filter() Method**        | Keep items that don't match ID | cartSlice.js             |
| **Auto-Delete Trigger**    | Remove when quantity hits 0    | decreaseQuantity reducer |
| **caseReducers**           | Call other reducers internally | cartSlice.js             |
| **Delete Button**          | Trigger deletion in UI         | CartItem.jsx             |

## Hooks & Methods

| Method         | Purpose                          | Example                                   |
| -------------- | -------------------------------- | ----------------------------------------- |
| `filter()`     | Create new array without item    | `array.filter(item => item.id !== id)`    |
| `find()`       | Locate single item               | `array.find(item => item.id === id)`      |
| `dispatch()`   | Send delete action               | `dispatch(deleteFromCart(pizzaId))`       |
| `caseReducers` | Access other reducers internally | `cartSlice.caseReducers.deleteFromCart()` |

## Additional Concepts

### Understanding filter()

**Syntax:**

```javascript
const newArray = array.filter((element) => condition);
```

**Returns:** New array with only elements where condition is true

**Example - Delete Pizza #3:**

```javascript
const cart = [
  { pizzaId: 1, name: "Margherita" },
  { pizzaId: 2, name: "Pepperoni" },
  { pizzaId: 3, name: "Veggie" },
];

const updated = cart.filter((item) => item.pizzaId !== 3);
// Result: [{ pizzaId: 1 }, { pizzaId: 2 }]
```

**In Redux:**

```javascript
deleteFromCart: (state, action) => {
  state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
};

// Example:
// dispatch(deleteFromCart(3))
// Payload = 3
// Keep items where pizzaId !== 3
```

### Why filter() Instead of splice()?

```javascript
// ❌ Don't use splice in Redux (mutates original array)
const index = state.cart.findIndex((item) => item.pizzaId === id);
state.cart.splice(index, 1); // Modifies original!

// ✅ Use filter (immutable approach)
state.cart = state.cart.filter((item) => item.pizzaId !== id);
```

**With Redux Toolkit + Immer:**

```javascript
// Redux Toolkit wraps with Immer, so this is actually safe:
state.cart.splice(
  state.cart.findIndex((item) => item.pizzaId === id),
  1,
);
// But filter() is clearer and more functional
```

### Calling Another Reducer from Within a Reducer

**Accessing other reducers:**

```javascript
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    deleteFromCart: (state, action) => {
      state.cart = state.cart.filter((item) => item.pizzaId !== action.payload);
    },
    decreaseQuantity: (state, action) => {
      const item = state.cart.find((item) => item.pizzaId === action.payload);
      item.quantity--;

      if (item.quantity === 0) {
        // Call deleteFromCart reducer directly
        cartSlice.caseReducers.deleteFromCart(state, action);
      }
    },
  },
});
```

### Immutability in Action

```javascript
// Looks like mutation but Redux Toolkit handles it:
state.cart = state.cart.filter(...);  // Creates new array

// Under the hood with Immer:
// 1. Original state is not modified
// 2. A draft is created
// 3. Draft is modified
// 4. Immutable update is finalized
```

### Cascading Deletion Example

**User workflow:**

1. Add pizza to cart → quantity = 1
2. Click "-" button → quantity = 0
3. Reducer detects quantity === 0
4. Auto-calls deleteFromCart
5. Item completely removed
6. No extra click needed

**Alternative: Explicit Delete**

1. Add pizza to cart
2. Click "Delete" button directly
3. deleteFromCart reducer fires immediately

### Handling Empty Cart After Deletion

**In Cart.jsx:**

```javascript
function Cart() {
  const cart = useSelector(selectCart);

  if (cart.length === 0) return <EmptyCart />;

  return <div>{/* Display cart items */}</div>;
}
```

**EmptyCart message encourages user to continue shopping**

### Payment/Order Considerations

**Before allowing order, check cart isn't empty:**

```javascript
if (cart.length === 0) {
  return <EmptyCart />;
}
// Only show order form if cart has items
```

### Testing Deletion

**Manual test flow:**

1. Add items to cart
2. Click delete on one item
3. Verify it's removed
4. Verify total price updated
5. Verify cart header badge updated
6. Test "Clear All" to delete multiple at once

### Next Steps

In the next lesson, you'll learn to **update cart item quantities** with the `+` and `-` buttons and the associated reducers.
