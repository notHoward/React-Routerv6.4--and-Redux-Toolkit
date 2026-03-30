# Using the Cart for New Orders

## Overview

This lesson covers integrating the Redux cart state with order creation. It demonstrates reading cart items and totals in the order form, calculating final prices with priority charges, and clearing the cart after order submission.

- **What it does:** Uses cart items to populate the order with prices and clear cart after ordering
- **Problem it solves:** Provides seamless transition from shopping to checkout
- **Who it's for:** CreateOrder component and order processing flow
- **Main goal:** Learn to combine multiple Redux selectors and dispatch actions in complex workflows

## Architecture / Pattern

### Order Creation Flow

```
CartPage
    ↓ (User proceeds to order)
CreateOrder.jsx
    ├─ Read: cart items (for order data)
    ├─ Read: cart totals (for price calculation)
    ├─ Read: user data (for delivery address)
    ├─ Form submission with cart data
    ├─ API call to create order
    └─ On success: dispatch(clearCart())
```

### State Dependencies

```
User State:
├─ username
├─ position (geolocation)
├─ address

Cart State:
├─ cart items
├─ totalPrice
└─ totalItems
```

## Application Flow

### Step 1: Navigate to Order Page

User clicks "Order Pizzas" button after cart is populated

### Step 2: Load User and Cart Data

Component reads both user and cart Redux state

### Step 3: Display Order Form

Show user details (name, address) and cart summary

### Step 4: Calculate Total

Base cart price + priority charge + delivery (if applicable)

### Step 5: User Submits Form

Includes cart items, quantities, addresses, priority preference

### Step 6: API Call with Cart Data

Send order to backend with all cart lineItems

### Step 7: Success: Clear Cart

Dispatch clearCart() to reset state for next order

## Main Components / Setup

### CreateOrder.jsx - Full Implementation

**Reading Cart in Order Form:**

```javascript
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Form, redirect, useActionData, useNavigation } from "react-router-dom";
import { createOrder } from "../../services/apiRestaurant";
import store from "../../store";
import Button from "../../ui/Button";
import { formatCurrency } from "../../utils/helpers";
import { clearCart, selectCart, totalCartPrice } from "../cart/cartSlice";
import EmptyCart from "../cart/EmptyCart";
import { fetchAddress } from "../user/userSlice";

const isValidPhone = (str) =>
  /^\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/.test(
    str,
  );

function CreateOrder() {
  const [withPriority, setWithPriority] = useState(false);

  // Read user data from Redux
  const {
    username,
    status: userStatus,
    position,
    address,
    error,
  } = useSelector((state) => state.user);

  // Read cart data from Redux
  const cart = useSelector(selectCart);
  const totalCart = useSelector(totalCartPrice);

  const isLoadingAddress = userStatus === "loading";
  const navigate = useNavigation();
  const isSubmitting = navigate.state === "submitting";

  const formErrors = useActionData();
  const dispatch = useDispatch();

  // Calculate priority charge
  const isPriority = withPriority ? totalCart * 0.2 : 0;
  const totalPrice = totalCart + isPriority;

  // Show empty cart message
  if (cart.length === 0) return <EmptyCart />;

  return (
    <div className='px-4 py-6'>
      <h2 className='mb-8 text-xl font-semibold'>Ready to order? Let's go!</h2>

      <Form method='POST'>
        {/* Form inputs for name, address, phone */}

        <div className='mb-12 space-y-8'>
          <div>
            <label className='mb-2 block text-sm font-semibold'>
              Cart Summary
            </label>
            <div className='rounded-lg border border-stone-200 bg-stone-50 p-4'>
              {cart.map((item) => (
                <div
                  key={item.pizzaId}
                  className='flex justify-between border-b border-stone-200 py-2 last:border-b-0'
                >
                  <span>
                    {item.quantity}×{item.name}
                  </span>
                  <span>{formatCurrency(item.totalPrice)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Priority checkbox */}
          <div className='flex items-center gap-5'>
            <label htmlFor='priority' className='flex items-center gap-2'>
              <input
                className='h-6 w-6 accent-yellow-400 focus:ring focus:ring-yellow-400 focus:ring-offset-2'
                type='checkbox'
                name='priority'
                id='priority'
                value={withPriority}
                onChange={(e) => setWithPriority(e.target.checked)}
              />
              <span className='text-sm font-medium text-stone-700'>
                Want to give your order priority?
              </span>
            </label>
          </div>

          {/* Price breakdown */}
          <div className='space-y-2 border-t border-stone-200 pt-6'>
            <div className='flex justify-between'>
              <span>Subtotal:</span>
              <span>{formatCurrency(totalCart)}</span>
            </div>
            {isPriority > 0 && (
              <div className='flex justify-between text-sm text-red-700'>
                <span>Priority charge:</span>
                <span>{formatCurrency(isPriority)}</span>
              </div>
            )}
            <div className='flex justify-between font-bold'>
              <span>Total to pay:</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
          </div>
        </div>

        <Button disabled={isSubmitting} type='primary'>
          {isSubmitting ? "Placing order..." : "Place order"}
        </Button>
      </Form>
    </div>
  );
}

// Router action to handle form submission
export async function action({ request }) {
  if (request.method !== "POST") return null;

  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const order = {
    ...data,
    cart: store.getState().cart.cart, // Include full cart
    totalPrice: store
      .getState()
      .cart.cart.reduce((sum, item) => sum + item.totalPrice, 0),
  };

  try {
    const newOrder = await createOrder(order);

    // Clear cart after successful order
    store.dispatch(clearCart());

    return redirect(`/order/${newOrder.id}`);
  } catch (error) {
    return { message: error.message };
  }
}

export default CreateOrder;
```

## Features

| Feature                  | Purpose                | Used For                   |
| ------------------------ | ---------------------- | -------------------------- |
| **selectCart**           | Get all cart items     | Order lineItems display    |
| **totalCartPrice**       | Get subtotal           | Price calculation          |
| **clearCart Action**     | Empty cart after order | Reset state                |
| **Priority Calculation** | 20% surcharge option   | Final total                |
| **Cart Display**         | Show items in form     | Order confirmation preview |
| **Router Action**        | Handle POST submission | Form data processing       |

## Hooks & Methods

| Hook/Method                          | Purpose                       | Location                 |
| ------------------------------------ | ----------------------------- | ------------------------ |
| `useSelector()`                      | Read cart and user state      | Component                |
| `useDispatch()`                      | Dispatch clearCart            | After successful order   |
| `store.getState()`                   | Access state in router action | Server-side form handler |
| `store.dispatch()`                   | Dispatch in router action     | After API success        |
| `Form, useNavigation, useActionData` | React Router form handling    | Form submission          |

## Additional Concepts

### Reading Multiple State Slices

```javascript
// Read user state
const user = useSelector((state) => state.user);

// Read cart state separately
const cart = useSelector(selectCart);
const total = useSelector(totalCartPrice);

// Each useSelector can be optimized independently
```

### Accessing State in Router Actions

**Router actions run outside components:**

```javascript
export async function action({ request }) {
  // Can't use hooks here
  // Instead, access store directly
  const state = store.getState();
  const cart = state.cart.cart;
}
```

### Clearing Cart After Order

```javascript
try {
  const newOrder = await createOrder(order);

  // Reset cart for next customer
  store.dispatch(clearCart());

  // Navigate to order confirmation
  return redirect(`/order/${newOrder.id}`);
} catch (error) {
  // Handle error
}
```

### Order Data Structure

**What gets sent to API:**

```javascript
{
  customer: "John Doe",
  phone: "123456789",
  address: "Street address",
  priority: false,
  cart: [
    {
      pizzaId: 1,
      name: "Margherita",
      quantity: 2,
      unitPrice: 12,
      totalPrice: 24,
    },
    {
      pizzaId: 2,
      name: "Pepperoni",
      quantity: 1,
      unitPrice: 15,
      totalPrice: 15,
    },
  ],
  totalPrice: 39,
}
```

### Priority Surcharge Logic

```javascript
// User wants priority? Add 20% to total
const isPriority = withPriority ? totalCart * 0.2 : 0;
const totalPrice = totalCart + isPriority;

// If priority: true, surcharge = 20%
// If priority: false, surcharge = 0
```

### Price Calculation Methods

**Using selector (cleanest):**

```javascript
const total = useSelector(totalCartPrice);
```

**Using reduce directly:**

```javascript
const total = store
  .getState()
  .cart.cart.reduce((sum, item) => sum + item.totalPrice, 0);
```

### Form Submission with Cart

```javascript
const order = {
  customer: formData.customer,
  phone: formData.phone,
  address: formData.address,
  priority: formData.priority === "on",

  // Include cart items
  cart: store.getState().cart.cart,

  // Calculate total
  totalPrice: store
    .getState()
    .cart.cart.reduce((sum, item) => sum + item.totalPrice, 0),
};
```

### Empty Cart Check

```javascript
// Prevent order if no items
if (cart.length === 0) {
  return <EmptyCart />;
}

// Only show order form if cart has items
return <form>...</form>;
```

### Redux State in Router Actions

```javascript
// ✅ Right: Direct store access in action
export async function action() {
  const state = store.getState();
  const cart = state.cart.cart;
}

// ❌ Wrong: Can't use hooks in action
export async function action() {
  const cart = useSelector(selectCart); // Error!
}
```

### State Persistence on Order Redirect

```javascript
// After order creation and clearCart:
// Cart state is now empty []
// Navigate to confirmation page

// User can go back and start new order
// Fresh cart ready
```

### Next Steps

In the next lesson, you'll learn about **Redux Thunks with createAsyncThunk** for handling async operations like fetching order data.
