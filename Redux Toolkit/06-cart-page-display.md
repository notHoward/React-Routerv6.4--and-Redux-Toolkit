# Redux Toolkit - Building the Cart Page

## Overview

Create a complete cart page displaying all items, totals, and action buttons. Learn component composition and state-based rendering.

What it solves:

- Display all cart items in a dedicated page
- Show empty cart state with helpful messaging
- Provide order and clear cart buttons
- Handle navigation with React Router
- Manage cart from detail view

Who it's for:

- E-commerce developers building cart UI
- React developers learning component composition
- Teams implementing shopping cart workflows
- Anyone mastering Redux integration with routing

Main Goal:

- Create a full-featured cart display page

---

## 1. Cart Page Structure

```
/cart
├── Header (with back button)
├── Welcome message
├── Cart items list
│   ├── CartItem 1
│   ├── CartItem 2
│   └── CartItem N
├── Totals
└── Action buttons
    ├── Order button
    └── Clear cart button

OR if empty:
/cart
├── Header
├── Empty message (with link to menu)
└── No items
```

---

## 2. Cart Component

Main cart page component:

```javascript
// src/features/cart/Cart.jsx

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Button from "../../ui/Button";
import LinkButton from "../../ui/LinkButton";
import CartItem from "./CartItem";
import EmptyCart from "./EmptyCart";
import { getUsername } from "../user/userSlice";
import { clearCart, selectCart } from "./cartSlice";

function Cart() {
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Show empty state if no items
  if (cart.length === 0) return <EmptyCart />;

  function handleClearCart() {
    dispatch(clearCart());
  }

  function handleOrder() {
    navigate("/order/new");
  }

  return (
    <div className='px-4 py-2'>
      {/* Back button */}
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      {/* Header */}
      <h2 className='mt-8 text-xl font-semibold'>Your cart, {username}</h2>

      {/* Cart items */}
      <ul className='mt-3 divide-y divide-stone-200 border-b'>
        {cart.map((item) => (
          <CartItem key={item.pizzaId} item={item} />
        ))}
      </ul>

      {/* Action buttons */}
      <div className='mt-6 space-x-2'>
        <Button type='primary' onClick={handleOrder}>
          Order pizzas
        </Button>

        <Button type='secondary' onClick={handleClearCart}>
          Clear cart
        </Button>
      </div>
    </div>
  );
}

export default Cart;
```

---

## 3. CartItem Component

Display single cart item:

```javascript
// src/features/cart/CartItem.jsx

import { useSelector } from "react-redux";
import UpdateItemQuantity from "./UpdateItemQuantity";
import DeleteItem from "./DeleteItem";
import { formatCurrency } from "../../utils/helpers";
import { getCartQuantityById } from "./cartSlice";

function CartItem({ item }) {
  const { pizzaId, name, quantity, totalPrice } = item;

  // Get current quantity from Redux (for quantity controls)
  const currentQuantity = useSelector(getCartQuantityById(pizzaId));

  return (
    <li className='py-3 sm:flex sm:items-center sm:justify-between'>
      {/* Item name & quantity */}
      <p className='mb-1 sm:mb-0'>
        {quantity}&times; {name}
      </p>

      {/* Price & controls */}
      <div className='flex items-center justify-between gap-5'>
        <p className='text-sm font-bold'>{formatCurrency(totalPrice)}</p>

        <div className='flex items-center justify-end gap-2'>
          {/* Quantity controls */}
          <UpdateItemQuantity
            pizzaId={pizzaId}
            currentQuantity={currentQuantity}
          />

          {/* Delete button */}
          <DeleteItem pizzaId={pizzaId} />
        </div>
      </div>
    </li>
  );
}

export default CartItem;
```

---

## 4. Empty Cart Component

Show when cart is empty:

```javascript
// src/features/cart/EmptyCart.jsx

import LinkButton from "../../ui/LinkButton";

function EmptyCart() {
  return (
    <div className='px-4 py-2'>
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      <p className='mt-8 space-y-4 text-center'>
        <p className='text-lg font-semibold'>Your cart is still empty</p>
        <p className='text-stone-600'>Start adding some pizzas 🍕</p>
        <LinkButton to='/menu' type='primary'>
          Continue shopping
        </LinkButton>
      </p>
    </div>
  );
}

export default EmptyCart;
```

---

## 5. Cart Routes

Add cart route to router:

```javascript
// src/App.jsx (or router configuration)

import Cart from "./features/cart/Cart";

// In router config:
{
  path: "/cart",
  element: <Cart />,
}
```

---

## 6. Route Navigation

Link to cart from menu:

```javascript
// CartOverview component links to /cart
<Link to='/cart' className='flex items-center gap-2'>
  <span>{totalItems}</span>
  <span>items in cart</span>
</Link>;

// MenuItem might also have link
{
  isInCart && (
    <Link to='/cart' className='text-blue-500'>
      View in cart
    </Link>
  );
}
```

---

## 7. Cart Page Flow

### User Journey:

```
1. Browse menu
   ↓
2. Add items ← useSelector checks isInCart
   ↓
3. See CartOverview (header badge)
   ↓
4. Click cart link
   ↓
5. Navigate to /cart
   ↓
6. Cart component mounts
   ↓
7. Read selectCart → render CartItems
   ↓
8. Adjust quantities, delete items
   ↓
9. Click "Order" → navigate to /order/new
   OR
10. Click "Clear" → dispatch clearCart() → cart becomes []
    ↓
11. Empty cart shows EmptyCart component
    ↓
12. Click "Continue shopping" → back to menu
```

---

## 8. State-Based Rendering

Conditional rendering based on cart state:

```javascript
// If empty
if (cart.length === 0) {
  return <EmptyCart />; // Show empty message
}

// If items
return (
  <div>
    <h2>Your cart, {username}</h2>
    <ul>
      {cart.map((item) => (
        <CartItem key={item.pizzaId} item={item} />
      ))}
    </ul>
  </div>
);
```

---

## 9. Update Quantity Controls

UpdateItemQuantity component (brief):

```javascript
// src/features/cart/UpdateItemQuantity.jsx

import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { increaseQuantity, decreaseQuantity } from "./cartSlice";

function UpdateItemQuantity({ pizzaId, currentQuantity }) {
  const dispatch = useDispatch();

  return (
    <div className='flex items-center gap-1'>
      <Button
        type='small'
        onClick={() => dispatch(decreaseQuantity(pizzaId))}
        disabled={currentQuantity === 1}
      >
        −
      </Button>

      <span>{currentQuantity}</span>

      <Button type='small' onClick={() => dispatch(increaseQuantity(pizzaId))}>
        +
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
```

---

## 10. Delete Item Controls

DeleteItem component (brief):

```javascript
// src/features/cart/DeleteItem.jsx

import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { deleteFromCart } from "./cartSlice";

function DeleteItem({ pizzaId }) {
  const dispatch = useDispatch();

  return (
    <Button type='small' onClick={() => dispatch(deleteFromCart(pizzaId))}>
      Delete
    </Button>
  );
}

export default DeleteItem;
```

---

## 11. Complete Cart Page Example

Full working example:

```javascript
// src/features/cart/Cart.jsx

import { useDispatch, useSelector } from "react-redux";
import Button from "../../ui/Button";
import LinkButton from "../../ui/LinkButton";
import CartItem from "./CartItem";
import EmptyCart from "./EmptyCart";
import { getUsername } from "../user/userSlice";
import { clearCart, selectCart } from "./cartSlice";

function Cart() {
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);
  const dispatch = useDispatch();

  if (cart.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className='px-4 py-2'>
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      <h2 className='mt-8 text-xl font-semibold'>Your cart, {username}</h2>

      <ul className='mt-3 divide-y divide-stone-200 border-b'>
        {cart.map((item) => (
          <CartItem key={item.pizzaId} item={item} />
        ))}
      </ul>

      <div className='mt-6 space-x-2'>
        <Button to='/order/new' type='primary'>
          Order pizzas
        </Button>

        <Button type='secondary' onClick={() => dispatch(clearCart())}>
          Clear cart
        </Button>
      </div>
    </div>
  );
}

export default Cart;
```

---

## 12. Total Display Options

### Option 1: In Component

```javascript
function Cart() {
  const cart = useSelector(selectCart);
  const total = useSelector(totalCartPrice);

  return (
    <div>
      {/* ... items ... */}
      <div className='border-t pt-4'>
        <p className='font-semibold'>Total: ${total.toFixed(2)}</p>
      </div>
    </div>
  );
}
```

### Option 2: Separate Card Component

```javascript
function CartTotal() {
  const total = useSelector(totalCartPrice);
  const items = useSelector(totalCartItems);

  return (
    <div className='rounded bg-stone-100 p-4'>
      <p>{items} items</p>
      <p className='font-bold'>${total.toFixed(2)}</p>
    </div>
  );
}

// In Cart component:
<CartTotal />;
```

---

## 13. Cart Actions Matrix

```
ACTION              DISPATCH                  RESULT
─────────────────────────────────────────────────────
Add Margherita      addToCart(item)           Pushed to array
Delete Margherita   deleteFromCart(1)        Filtered out
+1 Quantity         increaseQuantity(1)      Quantity++, totalPrice++
-1 Quantity         decreaseQuantity(1)      Quantity--, totalPrice--
                                              (auto-delete if 0)
Clear all           clearCart()               cart = []
```

---

## 14. User Experience Flow

```
Empty cart
    ↓
[Continue shopping button]
    ↓
Navigate to /menu
    ↓
Add items
    ↓
CartOverview shows count
    ↓
Click cart
    ↓
Navigate to /cart
    ↓
See items with controls
    ↓
Adjust quantities
    ↓
Click "Order pizzas"
    ↓
Navigate to /order/new
    ↓
CreateOrder form auto-populated with cart
```

---

## 15. Accessibility Considerations

```javascript
// Use semantic HTML
<ul className="divide-y"></ul>

// Use accessible buttons
<button
  aria-label="Delete this item"
  onClick={...}
>
  Delete
</button>

// Use link for navigation
<Link to="/menu">Back to menu</Link>

// Use proper heading hierarchy
<h2>Your cart</h2>
```

---

## 16. Responsive Design

```javascript
// Mobile-first styling
<div className='px-4 py-2'>
  {" "}
  {/* Mobile padding */}
  <h2 className='text-xl font-semibold'>
    {" "}
    {/* Mobile heading */}
    Your cart, {username}
  </h2>
  <ul className='divide-y divide-stone-200'>
    {cart.map((item) => (
      <li className='py-3 sm:flex ...'>
        {" "}
        {/* Stack on mobile, flex on SM+ */}
        {/* ... */}
      </li>
    ))}
  </ul>
</div>
```

---

## 17. Recap: What You've Learned

1. ✅ Cart page component structure
2. ✅ CartItem component for each item
3. ✅ Empty cart state display
4. ✅ State-based rendering logic
5. ✅ Quantity and delete controls
6. ✅ Order and clear buttons
7. ✅ Navigation integration with React Router
8. ✅ Complete user flow

---

## Summary

Cart page brings everything together:

- **Read Redux state** with useSelector
- **Dispatch actions** for quantity/delete
- **Show/hide UI** based on state
- **Navigate** to other routes
- **Display totals** with selectors

You've built a complete, functional shopping cart experience!

**Next:** Master delete functionality and cascade operations.
