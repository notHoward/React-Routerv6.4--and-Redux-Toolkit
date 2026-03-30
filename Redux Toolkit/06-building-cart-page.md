# Building the Cart Page

## Overview

This lesson covers creating a full cart page that displays all items with the ability to update quantities and remove items. It ties together Redux state reading and dispatching from a comprehensive single-page component.

- **What it does:** Builds a complete cart management interface
- **Problem it solves:** Provides users with full control over their orders before checkout
- **Who it's for:** The `/cart` route page component
- **Main goal:** Integrate all Redux cart operations into a cohesive UI

## Architecture / Pattern

### Cart Page Structure

```
Cart Page
├─ Read: username (from userSlice)
├─ Read: cart items (from cartSlice)
├─ Read: total price (selector)
├─ Contains: CartItem components (for each item)
├─ Actions: Clear cart, go back
└─ Buttons: Proceed to order
```

### Component Hierarchy

```
Cart.jsx (main page)
├─ User greeting (name from Redux)
├─ CartItem.jsx (repeated for each item)
│  ├─ Item name and price
│  ├─ UpdateItemQuantity.jsx
│  │  ├─ Decrease button
│  │  ├─ Quantity display
│  │  └─ Increase button
│  └─ Delete button
├─ Cart summary
│  ├─ Total items
│  └─ Total price
└─ Action buttons
   ├─ Back to menu
   ├─ Clear cart
   └─ Order now
```

## Application Flow

### Step 1: User Navigates to /cart

Route loads Cart.jsx component

### Step 2: Component Reads Redux State

- Username from user slice
- All items from cart slice
- Computed totals from selectors

### Step 3: Render Cart Items

Loop through items array, render CartItem for each

### Step 4: User Interacts

- Click +/- to change quantities
- Click delete to remove item
- Click "Clear Cart" to empty completely

### Step 5: Dispatch Actions

Each button dispatches appropriate action

### Step 6: State Updates and UI Reflects Changes

Instant visual feedback

## Main Components / Setup

### Cart.jsx - Main Component

**Full Implementation:**

```javascript
import { useDispatch, useSelector } from "react-redux";
import Button from "../../ui/Button";
import LinkButton from "../../ui/LinkButton";
import CartItem from "./CartItem";
import { getUsername } from "../user/userSlice";
import { clearCart, selectCart, totalCartPrice } from "./cartSlice";
import EmptyCart from "./EmptyCart";

function Cart() {
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);
  const total = useSelector(totalCartPrice);

  const dispatch = useDispatch();

  // Show empty state if no items
  if (cart.length === 0) return <EmptyCart />;

  function handleClearCart() {
    dispatch(clearCart());
  }

  return (
    <div className='px-4 py-2'>
      {/* Back to menu link */}
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      {/* User greeting */}
      <h2 className='mt-8 text-xl font-semibold'>Your cart, {username}</h2>

      {/* Cart items list */}
      <ul className='mt-3 divide-y divide-stone-200 border-b'>
        {cart.map((item) => (
          <CartItem key={item.pizzaId} item={item} />
        ))}
      </ul>

      {/* Cart summary */}
      <div className='my-6 space-y-2 border-t border-stone-200 pt-6 text-sm'>
        <div className='flex justify-between'>
          <span>Subtotal</span>
          <span>${total}</span>
        </div>
        <div className='flex justify-between'>
          <span>Total Price</span>
          <span className='font-bold'>${total}</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className='space-y-2'>
        <Button to='/order/new' type='primary'>
          Order Pizzas
        </Button>
        <Button onClick={handleClearCart} type='secondary'>
          Clear Cart
        </Button>
      </div>
    </div>
  );
}

export default Cart;
```

### CartItem.jsx - Individual Item

**Component for each cart item:**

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

### UpdateItemQuantity.jsx - Quantity Controls

**Reusable component for +/- buttons:**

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

### EmptyCart.jsx - Empty State

**Show when cart is empty:**

```javascript
import LinkButton from "../../ui/LinkButton";

function EmptyCart() {
  return (
    <div>
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      <p className='mt-7 text-center text-lg'>
        Your cart is still empty. Start adding some pizzas :)
      </p>
    </div>
  );
}

export default EmptyCart;
```

## Features

| Feature               | Component              | Purpose                   |
| --------------------- | ---------------------- | ------------------------- |
| **User Greeting**     | Cart.jsx               | Shows username from Redux |
| **Items List**        | CartItem.jsx           | Displays each item        |
| **Quantity Controls** | UpdateItemQuantity.jsx | +/- buttons               |
| **Delete Item**       | CartItem.jsx           | Remove from cart          |
| **Clear All**         | Cart.jsx               | Empty entire cart         |
| **Cart Summary**      | Cart.jsx               | Shows total price         |
| **Empty State**       | EmptyCart.jsx          | Message when no items     |
| **Navigation**        | Cart.jsx               | Links to menu and order   |

## Hooks & Methods

| Hook/Method          | Purpose        | Used In                    |
| -------------------- | -------------- | -------------------------- |
| `useSelector()`      | Read state     | All components             |
| `useDispatch()`      | Send actions   | Cart.jsx, CartItem.jsx     |
| `map()`              | Render list    | Loop through cart items    |
| `formatCurrency()`   | Format price   | Display totals and prices  |
| `key={item.pizzaId}` | React list key | Unique identifier per item |

## Additional Concepts

### Conditional Routing in Cart Page

```javascript
// Don't show cart items if empty
if (cart.length === 0) return <EmptyCart />;

// Show full page otherwise
return <div>...</div>;
```

### Unique Keys in Lists

**Always use unique identifier, not index:**

```javascript
// ❌ BAD: Using index as key
{
  cart.map((item, index) => <CartItem key={index} item={item} />);
}

// ✅ GOOD: Using pizzaId
{
  cart.map((item) => <CartItem key={item.pizzaId} item={item} />);
}
```

### Destructuring from Items

```javascript
const CartItem = ({ item }) => {
  // Destructure once for cleaner code
  const { pizzaId, name, quantity, totalPrice } = item;

  return (
    <div>
      {name}: {quantity}
    </div>
  );
};
```

### Separating Display and Logic

**Good practice: Create small focused components**

```javascript
// UpdateItemQuantity handles all quantity logic
// CartItem focuses on displaying item info
// Cart focuses on page layout
```

### Re-rendering Optimization

```javascript
// Only CartItem re-renders when that specific item changes
// Because each CartItem has unique key and separate Redux selector
```

### Composing Button Types

```javascript
<Button type='primary'>  {/* Full width button */}
<Button type='secondary'>{/* Secondary action */}
<Button type='round'>    {/* Small round button */}
<Button type='small'>    {/* Small button */}
```

### Navigation with React Router

```javascript
import { Link } from 'react-router-dom';
import LinkButton from '../../ui/LinkButton';

// Navigate back to menu
<LinkButton to='/menu'>Back to Menu</LinkButton>

// Navigate to new order
<Button to='/order/new' type='primary'>Order Pizzas</Button>
```

### Formatting Currency

```javascript
import { formatCurrency } from "../../utils/helpers";

const price = 45.99;
<span>{formatCurrency(price)}</span>; // "$45.99"
```

### State Persistence Notes

By default, Redux state is cleared on page refresh. Next lesson will cover handling order creation with this cart data.

### Next Steps

In the next lesson, you'll learn to **delete and manage cart items** with more sophisticated deletion logic.
