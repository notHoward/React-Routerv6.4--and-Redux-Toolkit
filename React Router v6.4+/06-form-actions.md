# React Router v6 Form Actions in Fast React Pizza

## Overview

The Fast React Pizza application demonstrates how to handle form submissions with validation in React Router v6 using actions. The CreateOrder component integrates with Redux for cart and user state management, validates user input on the server side, displays validation errors, and redirects to the order detail page on success.

What it solves:

- Handle form submissions with server-side validation
- Display validation errors without page reload
- Track form submission state (loading, submitted)
- Prevent duplicate submissions
- Redirect on successful form submission
- Integration with Redux for state management
- Geolocation for address fetching

Who it's for:

- React developers building forms that need server-side validation
- Teams wanting clean form handling with Redux integration

Main Goal:

- Validate form data on submission, display field-specific errors, integrate with Redux state, and redirect to success page

## Architecture / Pattern

Pattern Used:

- Form component with React Router Form
- Action functions to handle form submissions
- Server-side validation with error returns
- `useActionData()` hook to access validation errors
- `useNavigation()` hook to track submission state
- Redux Toolkit for cart and user state management
- Geolocation API integration
- Redirect on successful submission

Folder Structure:

```
src/
├── ui/
│   ├── AppLayout.jsx
│   ├── Error.jsx
│   ├── Loader.jsx
│   └── Home.jsx
├── features/
│   ├── menu/
│   │   ├── Menu.jsx
│   │   ├── MenuItem.jsx
│   ├── cart/
│   │   ├── Cart.jsx
│   │   ├── cartSlice.js
│   ├── order/
│   │   ├── Order.jsx
│   │   ├── CreateOrder.jsx
│   ├── user/
│   │   ├── userSlice.js
│   │   ├── CreateUser.jsx
│   │   ├── Username.jsx
├── services/
│   └── apiRestaurant.js
├── utils/
│   ├── helpers.js
├── store.js
├── App.jsx
```

Key Idea:

- `<Form>` component submits data to action function
- Action validates data and returns errors or redirects
- `useActionData()` provides errors to component
- `useNavigation()` tracks submission state
- Redux manages cart items and user data
- Geolocation fetches user's position for address
- Validation happens in action, not component

## Application Flow

1. User fills out form fields (name, phone, address)
2. User can click "Get Position" to auto-fill address
3. User clicks submit button
4. Form submission sent to action via POST
5. Action function receives request
6. Action parses formData from request
7. Action validates each field (phone format, required fields)
8. If errors exist, return errors object to component
9. If no errors, submit order to API with cart data
10. Clear cart in Redux store
11. Redirect to order detail page
12. Component displays validation errors or redirects on success

## Router Configuration

Purpose:

- Define route with action for form handling
- Wire action function to route

Code:

```javascript
import CreateOrder, {
  action as createOrderAction,
} from "./features/order/CreateOrder";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      // ... other routes
      {
        path: "/order/new",
        action: createOrderAction,
        element: <CreateOrder />,
      },
    ],
  },
]);
```

Explanation:

- `action: createOrderAction` connects form submission to action function
- Action receives request object with form data
- Validation errors returned as JSON
- Successful submission redirects to order page

## Components

### CreateOrder

Purpose:

- Display order form with customer details
- Show validation errors for each field
- Display loading state during submission
- Integrate with Redux for cart and user state
- Handle geolocation for address auto-fill

Code:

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
            className='input grow'
            type='text'
            name='customer'
            defaultValue={username}
            required
          />
        </div>

        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Phone number</label>
          <div className='grow'>
            <input className='input w-full' type='tel' name='phone' required />
            {formErrors?.phone && (
              <p className='mt-2 rounded-md bg-red-100 p-2 text-xs text-red-700'>
                {formErrors.phone}
              </p>
            )}
          </div>
        </div>

        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Address</label>
          <div className='grow'>
            <input
              className='input w-full'
              type='text'
              name='address'
              disabled={isLoadingAddress}
              defaultValue={address}
              required
            />
            {error && (
              <p className='mt-2 rounded-md bg-red-100 p-2 text-xs text-red-700'>
                {error}
              </p>
            )}
          </div>
        </div>

        <div className='mb-12 flex items-center gap-5'>
          <input
            className='h-6 w-6 accent-yellow-400 focus:outline-none focus:ring focus:ring-yellow-400 focus:ring-offset-2'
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

        <div>
          <input type='hidden' name='cart' value={JSON.stringify(cart)} />
          <Button disabled={isSubmitting || isLoadingAddress} type='primary'>
            {isSubmitting
              ? "Placing order..."
              : `Order now for ${formatCurrency(totalPrice)}`}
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
    priority: data.priority === "on",
  };

  const errors = {};
  if (!isValidPhone(order.phone))
    errors.phone =
      "Please give us your correct phone number. We might need it to contact you.";

  if (Object.keys(errors).length > 0) return errors;

  const newOrder = await createOrder(order);

  store.dispatch(clearCart());

  return redirect(`/order/${newOrder.id}`);
}

export default CreateOrder;
```

Explanation:

- Uses Redux `useSelector` and `useDispatch` for state management
- `useActionData()` accesses validation errors from action
- `useNavigation()` tracks submission state
- Geolocation integration with user slice
- Form includes hidden cart data as JSON
- Action validates phone number and returns errors
- On success, clears cart and redirects to order page

## Redux Integration

### Cart Slice

Purpose:

- Manage shopping cart state
- Calculate totals
- Clear cart after order

Code:

```javascript
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(state, action) {
      state.cart.push(action.payload);
    },
    // ... other reducers
    clearCart(state) {
      state.cart = [];
    },
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
```

### User Slice

Purpose:

- Manage user data and geolocation
- Fetch address from coordinates

Code:

```javascript
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const fetchAddress = createAsyncThunk("user/fetchAddress", async () => {
  // Geolocation logic
});

const userSlice = createSlice({
  name: "user",
  initialState,
  extraReducers: (builder) =>
    builder
      .addCase(fetchAddress.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.address = action.payload;
        state.status = "idle";
      })
      .addCase(fetchAddress.rejected, (state) => {
        state.error = "There was a problem getting your address";
        state.status = "error";
      }),
});

export default userSlice.reducer;
```

## Action Function

Purpose:

- Handle form submission and validation
- Create order via API
- Return errors or redirect

Code:

```javascript
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const order = {
    ...data,
    cart: JSON.parse(data.cart),
    priority: data.priority === "on",
  };

  const errors = {};
  if (!isValidPhone(order.phone))
    errors.phone =
      "Please give us your correct phone number. We might need it to contact you.";

  if (Object.keys(errors).length > 0) return errors;

  const newOrder = await createOrder(order);

  store.dispatch(clearCart());

  return redirect(`/order/${newOrder.id}`);
}
```

Explanation:

- Parses form data from request
- Validates phone number format
- Returns validation errors if any
- Creates order via API service
- Dispatches Redux action to clear cart
- Redirects to order detail page

## Hooks & Methods

- `useActionData()`: Hook to access validation errors from action
- `useNavigation()`: Hook to track form submission state
- `redirect()`: Function to redirect after successful submission
- `action({ request })`: Action function receives request with form data
- `request.formData()`: Parse form data from request
