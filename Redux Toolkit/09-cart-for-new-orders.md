# Redux Toolkit - Using the Cart for New Orders

## Overview

Integrate cart data into the order creation flow. Learn how to pass cart items to forms, pre-populate order data, and clear cart after ordering.

What it solves:

- Pass cart items to CreateOrder form
- Pre-populate order with cart totals
- Calculate order total from cart data
- Integrate user info (name, address) with cart
- Clear cart after successful order
- Manage order workflow

Who it's for:

- E-commerce developers implementing checkout flows
- React developers coordinating multiple Redux slices
- Teams building complete purchase workflows
- Anyone integrating cart with orders

Main Goal:

- Connect cart state to order creation seamlessly

---

## 1. Order State Structure

```javascript
// Order is different from cart
// Cart: temporary shopping list
// Order: submitted purchase record

const order = {
  id: "ABCD1234",
  customer: "Howard",
  phone: "555-1234",
  address: "123 Main St",
  priority: true, // Pay extra for priority
  estimatedDelivery: "2:30pm",
  cart: [
    // ← Items from cart
    { pizzaId: 1, name: "M", quantity: 2, totalPrice: 20 },
    { pizzaId: 3, name: "P", quantity: 1, totalPrice: 12 },
  ],
  orderPrice: 32, // ← From cart total
  priorityPrice: 2.4, // ← If priority selected
  totalPrice: 34.4, // ← Sum
  status: "pending", // pending | preparing | on the way | delivered
};
```

---

## 2. CreateOrder Form Component

Form that reads cart and user data:

```javascript
// src/features/order/CreateOrder.jsx

import { useEffect, useState } from "react";
import { Form } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../ui/Button";
import { selectCart, totalCartPrice } from "../cart/cartSlice";
import { getUsername } from "../user/userSlice";
import { fetchAddress } from "./orderSlice";

function CreateOrder() {
  const [withPriority, setWithPriority] = useState(false);
  const dispatch = useDispatch();

  // Get data from Redux
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);
  const cartTotal = useSelector(totalCartPrice);

  // Derived data
  const priorityPrice = withPriority ? cartTotal * 0.2 : 0;
  const totalPrice = cartTotal + priorityPrice;

  useEffect(() => {
    if (username) {
      // Fetch address for user (async)
      dispatch(fetchAddress());
    }
  }, [username, dispatch]);

  function handleSubmit(e) {
    e.preventDefault();

    // Create order object from cart and form data
    const orderData = {
      customer: username,
      phone: e.target.phone.value,
      address: e.target.address.value,
      cart: cart, // ← From Redux
      priority: withPriority,
      totalPrice: totalPrice,
    };

    // Send to backend
    // After success: dispatch(clearCart())
  }

  // Show error if cart is empty
  if (cart.length === 0) {
    return <p>Your cart is empty!</p>;
  }

  return (
    <div>
      <h2>Ready to order?</h2>

      <Form method='POST' onSubmit={handleSubmit}>
        {/* Customer name - pre-filled from Redux */}
        <input type='text' name='customer' required defaultValue={username} />

        {/* Phone */}
        <input type='tel' name='phone' required />

        {/* Address */}
        <textarea name='address' required />

        {/* Priority option */}
        <label>
          <input
            type='checkbox'
            name='priority'
            value={withPriority}
            onChange={(e) => setWithPriority(e.target.checked)}
          />
          Want priority treatment? (+₹{priorityPrice.toFixed(2)})
        </label>

        {/* Display totals */}
        <div>
          <p>Subtotal: ₹{cartTotal.toFixed(2)}</p>
          {withPriority && <p>Priority: +₹{priorityPrice.toFixed(2)}</p>}
          <p className='font-bold'>Total: ₹{totalPrice.toFixed(2)}</p>
        </div>

        {/* Items being ordered */}
        <p className='text-sm'>{cart.length} items in order</p>

        <Button type='primary'>Order Now</Button>
      </Form>
    </div>
  );
}

export default CreateOrder;
```

---

## 3. Pre-Populate User Data

Use selectors to pre-fill form:

```javascript
const username = useSelector(getUsername);
const address = useSelector(getAddress); // From order slice

return (
  <form>
    {/* Pre-filled with Redux data */}
    <input
      name='customer'
      defaultValue={username} // ← From Redux
    />

    <textarea
      name='address'
      defaultValue={address} // ← From Redux (fetched)
    />

    {/* ... rest of form ... */}
  </form>
);
```

---

## 4. Calculate Order Totals

Computed totals from cart:

```javascript
// Get cart total from selector (memoized, performant)
const cartTotal = useSelector(totalCartPrice); // ₹32

// Calculate additional fees
const priorityPrice = withPriority ? cartTotal * 0.2 : 0; // ₹6.40

// Final total
const totalPrice = cartTotal + priorityPrice; // ₹38.40

// Display in form
<div>
  <p>Cart Total: ₹{cartTotal.toFixed(2)}</p>
  <p>Priority Fee: ₹{priorityPrice.toFixed(2)}</p>
  <p className='font-bold'>Final Total: ₹{totalPrice.toFixed(2)}</p>
</div>;
```

---

## 5. Sending Order to Backend

POST order with cart data:

```javascript
async function handleSubmit(e) {
  e.preventDefault();

  // Build order payload with cart items
  const orderData = {
    customer: username,
    phone: e.target.phone.value,
    address: e.target.address.value,
    cart: cart, // ← All cart items
    priority: withPriority,
    totalPrice: totalPrice,
  };

  try {
    // Send to backend API
    const response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });

    const data = await response.json();
    const orderId = data.id;

    // Success: clear cart and navigate
    dispatch(clearCart());
    navigate(`/order/${orderId}`);
  } catch (error) {
    console.error("Order failed:", error);
    // Show error message
  }
}
```

---

## 6. Clear Cart After Order

Dispatch clearCart action after success:

```javascript
// In orderSlice or after API success
dispatch(clearCart()); // ← Clear Redux cart

// Result:
// state.cart = []

// UI updates:
// - CartOverview disappears
// - MenuItem buttons show "add to cart" again
// - Cart page shows "cart is empty"
```

---

## 7. Order Creation Flow

Complete workflow:

```
USER ON MENU PAGE
    ↓
Add items to cart
    ↓
CartOverview shows count
    ↓
Click "Order pizzas"
    ↓
Navigate to /order/new
    ↓
CREATE ORDER FORM LOADS
    ↓
Read from Redux:
- username
- cart items
- cart total
    ↓
FORM PRE-POPULATED:
- Customer name: "Howard"
- Items: "3 items"
- Subtotal: €32
    ↓
User enters:
- Phone number
- Delivery address
- Selects priority (optional)
    ↓
FORM DISPLAY UPDATES:
- Shows priority fee if selected
- Updates total
    ↓
User clicks "Order Now"
    ↓
SUBMIT:
- Create order object from Redux + form data
- Send to backend: POST /orders
    ↓
BACKEND RESPONSE:
- Order confirmed
- Order ID: "ABCD1234"
    ↓
CLEAR CART:
- dispatch(clearCart())
- state.cart = []
    ↓
NAVIGATE:
- Go to /order/ABCD1234
    ↓
ORDER CONFIRMATION PAGE:
- Show order details
- Map over cart items
- Show status
    ↓
MENU PAGE RESET:
- All items show "add to cart" button
- Cart ready for new order
```

---

## 8. From Cart to Order Mapping

Transform cart items for order:

```javascript
// Cart item
const cartItem = {
  pizzaId: 1,
  name: "Margherita",
  quantity: 2,
  unitPrice: 10,
  totalPrice: 20,
  // Plus image URL, ingredients (not needed)
};

// Same data goes to order
const orderItem = {
  pizzaId: 1, // ← Keep all fields
  name: "Margherita",
  quantity: 2,
  unitPrice: 10,
  totalPrice: 20,
};

// ✅ No transformation needed!
// Cart item structure already suitable for order
```

---

## 9. Empty Cart Handling

Prevent orders if cart is empty:

```javascript
function CreateOrder() {
  const cart = useSelector(selectCart);

  if (cart.length === 0) {
    return (
      <div>
        <p>Your cart is empty</p>
        <p>Add items before ordering</p>
        <LinkButton to='/menu'>Back to menu</LinkButton>
      </div>
    );
  }

  // Show order form
  return <form>...</form>;
}
```

---

## 10. Order Confirmation Page

Display submitted order:

```javascript
// src/features/order/Order.jsx

import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import OrderItem from "./OrderItem";

function Order() {
  const { id } = useParams(); // From URL: /order/ABCD1234
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Fetch order from backend
    fetch(`${API_URL}/orders/${id}`)
      .then((res) => res.json())
      .then((data) => setOrder(data));
  }, [id]);

  if (!order) return <p>Loading...</p>;

  return (
    <div>
      <h2>Order #{order.id}</h2>

      {/* Order items (from cart) */}
      <ul>
        {order.cart.map((item) => (
          <OrderItem key={item.pizzaId} item={item} />
        ))}
      </ul>

      {/* Totals */}
      <div>
        <p>Subtotal: ₹{order.orderPrice}</p>
        {order.priority && <p>Priority: +₹{order.priorityPrice}</p>}
        <p className='font-bold'>Total: ₹{order.totalPrice}</p>
      </div>

      {/* Status */}
      <p>Status: {order.status}</p>
      <p>Estimated: {order.estimatedDelivery}</p>
    </div>
  );
}

export default Order;
```

---

## 11. Real Project Integration

Fast React Pizza order creation:

```javascript
// src/features/order/CreateOrder.jsx

function CreateOrder() {
  const [withPriority, setWithPriority] = useState(false);
  const dispatch = useDispatch();

  // Read from Redux
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);
  const cartTotal = useSelector(totalCartPrice);

  const priorityPrice = withPriority ? cartTotal * 0.2 : 0;
  const totalPrice = cartTotal + priorityPrice;

  if (cart.length === 0) {
    return (
      <div className='px-4 py-2'>
        <h2>Cart is empty</h2>
        <LinkButton to='/menu'>Back to menu</LinkButton>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const order = {
      customer: username,
      phone: e.target.phone.value,
      address: e.target.address.value,
      cart: cart,
      priority: withPriority,
      totalPrice: totalPrice,
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const newOrder = await res.json();

      // Clear cart and navigate
      dispatch(clearCart());
      navigate(`/order/${newOrder.id}`);
    } catch (err) {
      console.error("Order error:", err);
    }
  }

  return (
    <div className='px-4 py-2'>
      <Form method='POST' onSubmit={handleSubmit}>
        <input type='text' name='customer' defaultValue={username} required />

        <input type='tel' name='phone' required />

        <textarea name='address' required />

        <label>
          <input
            type='checkbox'
            name='priority'
            value={withPriority}
            onChange={(e) => setWithPriority(e.target.checked)}
          />
          Priority delivery? (+₹{priorityPrice.toFixed(2)})
        </label>

        <div className='text-lg font-bold'>Total: ₹{totalPrice.toFixed(2)}</div>

        <Button type='primary'>Place Order</Button>
      </Form>
    </div>
  );
}
```

---

## 12. Recap: What You've Learned

1. ✅ Integrate cart into order form
2. ✅ Pre-populate with Redux data
3. ✅ Calculate order totals
4. ✅ Pass cart to backend
5. ✅ Clear cart after success
6. ✅ Handle empty cart
7. ✅ Display order confirmation
8. ✅ Complete order workflow

---

## Summary

Cart-to-order integration ties everything together:

- **Read cart** from Redux with selectors
- **Pre-fill** forms with user data
- **Calculate** totals with additional fees
- **Send** complete order to backend
- **Clear** cart after success
- **Navigate** to confirmation

You've connected Redux cart state to real-world business logic!

**Next:** Async operations with Redux Thunks for fetching data.
