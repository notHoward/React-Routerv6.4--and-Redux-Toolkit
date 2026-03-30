# Redux Toolkit - Updating Data With Form Actions (Project-Accurate)

## Overview

Master form submissions and actions for updating data. Learn how React Router actions handle data mutations while integrating with Redux state.

What it solves:

- Submit forms and update data
- Update order status (mark as delivered)
- Handle form validation
- Show errors back on form
- Redirect after successful update
- Integrate mutations with Redux state

Who it's for:

- React Router developers handling data mutations
- E-commerce developers updating orders
- Teams managing form submissions
- Anyone building data-driven applications

Main Goal:

- Process form submissions and update data with React Router actions

---

## 1. Form Actions in Fast React Pizza

React Router actions process form submissions:

```javascript
// Traditional form submission
<form method='POST' action='/order/123'>
  <input type='checkbox' name='priority' />
  <button type='submit'>Update Order</button>
</form>

// When submitted:
// 1. Form data collected
// 2. action() function called
// 3. Validate and process data
// 4. If error: return error, form re-displays
// 5. If success: navigate or redirect
```

---

## 2. Update Order Pattern

Mark orders as delivered:

```javascript
// src/features/order/Order.jsx

import { Form, useFetcher, useLoaderData } from "react-router-dom";
import { updateOrder } from "../../services/apiRestaurant";

function Order() {
  const order = useLoaderData();
  const fetcher = useFetcher();

  // Check if order is already delivered
  const isDelivered = order.status === "delivered";

  return (
    <div>
      <h2>Order #{order.id}</h2>
      <p>Status: {order.status}</p>
      <p>Total Price: ${order.totalPrice}</p>

      {/* Display order items */}
      <ul>
        {order.cart.map((item) => (
          <li key={item.pizzaId}>
            {item.name} x {item.quantity}
          </li>
        ))}
      </ul>

      {/* Form to mark as delivered */}
      <fetcher.Form method='POST'>
        <button type='submit' disabled={isDelivered}>
          {isDelivered ? "Delivered" : "Mark as Delivered"}
        </button>
      </fetcher.Form>
    </div>
  );
}

// Action: Process order update
export async function action({ params, request }) {
  if (request.method === "POST") {
    await updateOrder(params.orderId, { status: "delivered" });
  }
  return null;
}

export default Order;
```

---

## 3. Form Data Processing

Extract and validate form data:

```javascript
// src/features/order/CreateOrder.jsx

export async function action({ request }) {
  // Get form data
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  // Parse nested data
  const order = {
    ...data,
    cart: JSON.parse(data.cart),
    priority: data.priority === "true",
  };

  // Validate phone
  const errors = {};
  if (!isValidPhone(order.phone)) {
    errors.phone = "Please enter a valid phone number";
  }

  // If error, return to form
  if (Object.keys(errors).length > 0) {
    return errors;
  }

  // Process valid data
  const newOrder = await createOrder(order);

  // Clear Redux cart
  store.dispatch(clearCart());

  // Redirect to success page
  return redirect(`/order/${newOrder.id}`);
}
```

**Flow:**

1. Form submits with method="POST"
2. Request sent to action()
3. Extract and validate data
4. Return errors if invalid
5. Or process and redirect if valid

---

## 4. Displaying Form Errors

Show validation errors on form:

```javascript
// src/features/order/CreateOrder.jsx

import { useActionData } from "react-router-dom";

function CreateOrder() {
  // Errors returned from action
  const formErrors = useActionData();

  return (
    <Form method='POST'>
      <div>
        <label>Phone number</label>
        <input name='phone' type='tel' required />

        {/* Display error if validation failed */}
        {formErrors?.phone && (
          <p className='mt-1 px-2 text-xs text-red-600'>{formErrors.phone}</p>
        )}
      </div>

      <button type='submit'>Order now</button>
    </Form>
  );
}
```

---

## 5. Update Order Action in Detail

```javascript
// src/features/order/UpdateOrder.jsx

import { redirect } from "react-router-dom";
import { updateOrder } from "../../services/apiRestaurant";

// Handle order status updates
export async function action({ params, request }) {
  // Only handle POST
  if (request.method !== "POST") {
    return null;
  }

  try {
    // Get form data
    const formData = await request.formData();

    // Extract priority flag
    const priority = formData.get("priority") === "true";

    // Send to API
    await updateOrder(params.orderId, { priority });

    // Stay on page (no redirect)
    return null;
  } catch (error) {
    // Handle error
    return { error: error.message };
  }
}
```

---

## 6. API Update Functions

```javascript
// src/services/apiRestaurant.js

export async function updateOrder(id, updateObj) {
  try {
    const res = await fetch(`${API_URL}/order/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updateObj),
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw Error();
    // No return needed, just confirm success
  } catch (err) {
    throw Error("Failed updating your order");
  }
}
```

---

## 7. Redux + Form Actions Integration

Combine both for complete data management:

```javascript
// src/features/order/CreateOrder.jsx

import { useDispatch, useSelector } from "react-redux";
import { Form, redirect, useActionData } from "react-router-dom";
import { selectCart, clearCart } from "../cart/cartSlice";

function CreateOrder() {
  const dispatch = useDispatch();

  // Redux state
  const cart = useSelector(selectCart);
  const { username } = useSelector((state) => state.user);

  // Form validation errors from action
  const formErrors = useActionData();

  return (
    <Form method='POST'>
      {/* Pre-fill with Redux data */}
      <input name='customer' defaultValue={username} />

      {/* Use Redux data in hidden input */}
      <input type='hidden' name='cart' value={JSON.stringify(cart)} />

      {/* Show action errors */}
      {formErrors?.phone && <p className='text-red-600'>{formErrors.phone}</p>}

      <button type='submit'>Order now</button>
    </Form>
  );
}

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const order = {
    ...data,
    cart: JSON.parse(data.cart),
    priority: data.priority === "true",
  };

  // Validate
  const errors = {};
  if (!isValidPhone(order.phone)) {
    errors.phone = "Invalid phone";
  }

  if (Object.keys(errors).length > 0) {
    return errors;
  }

  // Create via API
  const newOrder = await createOrder(order);

  // Dispatch Redux action
  store.dispatch(clearCart());

  // Navigate
  return redirect(`/order/${newOrder.id}`);
}
```

**Integration:**

- Form data comes from form fields
- Pre-populated with Redux state
- Action processes and validates
- Redux state cleared after success
- Navigate to confirmation

---

## 8. Form Navigation States

```javascript
// src/ui/Header.jsx

import { useNavigation } from "react-router-dom";

function Header() {
  const navigation = useNavigation();

  // Check if form is being submitted
  const isSubmitting = navigation.state === "submitting";

  return (
    <div>
      {isSubmitting && <p>Processing your order...</p>}

      {/* Rest of header */}
    </div>
  );
}

// Navigation states:
// - "idle" - No navigation happening
// - "loading" - Waiting for loader
// - "submitting" - Form being submitted
```

---

## 9. Complete Order Creation Flow

```
USER FILLS FORM
├─ Customer: "John Doe"
├─ Phone: "+1234567890"
├─ Address: "123 Main St"
├─ Cart: [pizzas from Redux]
└─ Priority: false

↓
USER CLICKS "ORDER NOW"

↓
<Form method="POST"> submits

↓
createOrderAction() called

↓
Extract form data:
{
  customer: "John Doe",
  phone: "+1234567890",
  address: "123 Main St",
  cart: "[...]",
  priority: "false"
}

↓
Validate phone:
✓ isValidPhone("+1234567890") = true

↓
Parse and create order object:
{
  customer: "John Doe",
  phone: "+1234567890",
  address: "123 Main St",
  cart: [{pizzaId: 1, quantity: 2}, ...],
  priority: false
}

↓
API call: POST /api/order

↓
Server creates order:
{
  id: "ABC123",
  status: "taken",
  totalPrice: 45.50
}

↓
store.dispatch(clearCart())
└─ Redux cart cleared

↓
return redirect("/order/ABC123")

↓
ORDER LOADER (loader()) called

↓
getOrder("ABC123") API call

↓
Order component renders
with order details

↓
USER SEES ORDER CONFIRMATION PAGE
```

---

## 10. Error Handling in Actions

```javascript
export async function action({ request }) {
  try {
    const formData = await request.formData();
    const data = Object.fromEntries(formData);

    // Validate phone
    const errors = {};
    if (!isValidPhone(data.phone)) {
      errors.phone = "Please enter a valid phone number";
    }

    // Return errors
    if (Object.keys(errors).length > 0) {
      return errors;
    }

    // Try to create order
    const order = await createOrder(data);

    // Success - redirect
    store.dispatch(clearCart());
    return redirect(`/order/${order.id}`);
  } catch (error) {
    // Network or server error
    return { error: error.message };
  }
}

// In component:
const actionResult = useActionData();

{
  actionResult?.error && <p className='text-red-600'>{actionResult.error}</p>;
}
```

---

## 11. Router Configuration With Actions

```javascript
// src/App.jsx

import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "/order/new",
        element: <CreateOrder />,
        action: createOrderAction, // ← Form goes here
      },
      {
        path: "/order/:orderId",
        element: <Order />,
        loader: orderLoader, // ← Data fetch
        action: updateOrderAction, // ← Form goes here
        errorElement: <Error />,
      },
    ],
  },
]);
```

---

## 12. Real Project Implementation

```javascript
// src/features/order/CreateOrder.jsx (ACTUAL)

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
  const {
    username,
    status: userStatus,
    position,
    address,
    error,
  } = useSelector((state) => state.user);
  const isLoadingAddress = userStatus === "loading";

  const navigate = useNavigation();
  const isSubmitting = navigate.state === "submitting";

  const formErrors = useActionData();
  const dispatch = useDispatch();

  const totalCart = useSelector(totalCartPrice);
  const isPriority = withPriority ? totalCart * 0.2 : 0;

  const totalPrice = totalCart + isPriority;

  const cart = useSelector(selectCart);

  if (cart.length === 0) return <EmptyCart />;

  return (
    <div className='px-4 py-6'>
      <h2 className='mb-8 text-xl font-semibold'>Ready to order? Lets go!</h2>

      <Form method='POST'>
        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>First Name</label>
          <input
            type='text'
            name='customer'
            required
            className='input grow'
            defaultValue={username}
          />
        </div>

        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Phone number</label>
          <div className='grow'>
            <input type='tel' name='phone' required className='input w-full' />
            {formErrors?.phone && (
              <p className='mt-1 px-2 text-xs text-red-600 sm:px-3'>
                {formErrors.phone}
              </p>
            )}
          </div>
        </div>

        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Address</label>

          <div className='grow'>
            <div className='relative grow'>
              <input
                type='text'
                name='address'
                disabled={isLoadingAddress}
                defaultValue={address}
                required
                className='input w-full pr-32'
              />

              {!position.longitude && !position.latitude && (
                <span className='absolute right-2 top-1/2 -translate-y-1/2'>
                  <Button
                    type='small'
                    disabled={isLoadingAddress}
                    onClick={(e) => {
                      e.preventDefault();
                      dispatch(fetchAddress());
                    }}
                  >
                    Get Location
                  </Button>
                </span>
              )}
            </div>
            {userStatus === "error" && (
              <p className='mt-1 px-2 text-xs text-red-600 sm:px-3'>{error}</p>
            )}
          </div>
        </div>

        <div className='mb-12 flex items-center gap-3'>
          <input
            className='h-6 w-6 accent-yellow-300 focus:outline-none focus:ring focus:ring-yellow-400 focus:ring-offset-2'
            type='checkbox'
            name='priority'
            id='priority'
            value={withPriority}
            onChange={(e) => setWithPriority(e.target.checked)}
          />
          <label htmlFor='priority' className='font-medium'>
            Want to give your order priority?
          </label>
        </div>

        <div className='flex justify-end'>
          <input type='hidden' name='cart' value={JSON.stringify(cart)} />
          <input
            type='hidden'
            name='position'
            value={
              position.longitude && position.latitude
                ? `${position.latitude},${position.longitude}`
                : ""
            }
          />
          <Button disabled={isSubmitting || isLoadingAddress} type='primary'>
            {isSubmitting
              ? "Placing order..."
              : `Order now - ${formatCurrency(totalPrice)}`}
          </Button>
        </div>
      </Form>
    </div>
  );
}

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const order = {
    ...data,
    cart: JSON.parse(data.cart),
    priority: data.priority === "true",
  };

  const errors = {};
  if (!isValidPhone(order.phone)) {
    errors.phone = "Please enter a valid phone number";
  }
  if (Object.keys(errors).length > 0) {
    return errors;
  }

  const newOrder = await createOrder(order);

  store.dispatch(clearCart());

  return redirect(`/order/${newOrder.id}`);
}

export default CreateOrder;
```

---

## 13. Testing Form Actions

```javascript
it("creates order and clears cart", async () => {
  const result = await action({
    params: {},
    request: new Request("http://localhost/order/new", {
      method: "POST",
      body: new FormData(myForm),
    }),
  });

  // Should redirect
  expect(result.status).toBe(302);
  expect(result.headers.get("Location")).toContain("/order/");
});

it("returns validation errors", async () => {
  const form = new FormData();
  form.append("customer", "John");
  form.append("phone", "invalid");

  const result = await action({
    params: {},
    request: new Request("http://localhost/order/new", {
      method: "POST",
      body: form,
    }),
  });

  expect(result.phone).toBe("Please enter a valid phone number");
});
```

---

## 14. Recap: What You've Learned

1. ✅ Form submissions with React Router
2. ✅ Processing form data in actions
3. ✅ Validation and error handling
4. ✅ useActionData() for errors
5. ✅ Redux + Form Actions integration
6. ✅ Redirects after success
7. ✅ Navigation submission states
8. ✅ Real Fast React Pizza patterns
9. ✅ Order creation flow
10. ✅ Order update flow

---

## Summary

Form-Based Data Mutations in Fast React Pizza:

- **Form submission**: method="POST" on Form component
- **Action function**: Receives form data, validates, processes
- **Errors**: Return error object, form re-displays
- **Success**: Process data, dispatch Redux, redirect
- **useActionData()**: Display validation errors
- **useNavigation()**: Check submission state
- **Integration**: Redux + Forms + React Router working together

You've mastered form-based data mutations!

**Complete Redux Toolkit Series Summary:**
✅ 01-02: User state management
✅ 03-08: Cart state and operations
✅ 09: Order integration
✅ 10: Async thunks
✅ 11: Geolocation integration
✅ 12: Loaders and data fetching
✅ 13: Form actions and mutations

**Congratulations:** You've completed the full Redux Toolkit mastery series!
Now you're ready to build sophisticated React applications with Redux, React Router, and modern state management patterns!
