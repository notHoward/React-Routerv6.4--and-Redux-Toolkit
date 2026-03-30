# Redux Toolkit - Fetching Data Without Navigation: useFetcher (Project-Accurate)

## Overview

Master React Router's `useFetcher` hook to load data without navigating away. Learn how to fetch background data while keeping the user on the current page.

What it solves:

- Load data without triggering route navigation
- Fetch menu while on order page
- Load additional data without page change
- Show data in real-time without interrupting user
- Handle async operations on current page
- Manage loading states for background fetches

Who it's for:

- React Router developers building interactive UIs
- E-commerce developers showing live pricing
- Teams implementing background data loading
- Anyone building responsive, non-interrupting workflows

Main Goal:

- Fetch data in background while staying on current page

---

## 1. What is useFetcher?

`useFetcher` lets you load data without navigating:

```javascript
// WITHOUT useFetcher (old way)
// Click link → Navigate to new page → Fetch data → Show page
// User sees loading state, page changes

// WITH useFetcher (new way)
// Fetch data in background → Show in current page
// User stays on same page, sees data appear
```

---

## 2. Basic useFetcher Usage

```javascript
import { useFetcher } from "react-router-dom";

function OrderForm() {
  const fetcher = useFetcher();

  // Trigger fetch
  function handleClick() {
    fetcher.load("/menu"); // ← Fetch without navigation
  }

  return (
    <div>
      {fetcher.state === "loading" && <p>Loading menu...</p>}
      {fetcher.state === "idle" && fetcher.data && (
        <ul>
          {fetcher.data.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
      <button onClick={handleClick}>Load Menu</button>
    </div>
  );
}
```

---

## 3. Fetcher States

useFetcher has multiple states during lifecycle:

```javascript
const fetcher = useFetcher();

// State values:
fetcher.state === "idle"; // ← Not loading, idle
fetcher.state === "loading"; // ← Fetching data
fetcher.state === "submitting"; // ← Submitting form

// Data available:
fetcher.data; // ← Result from loader
fetcher.formData; // ← Form data submitted
fetcher.formMethod; // ← "GET", "POST", etc.
```

---

## 4. How Loaders Work in Fast React Pizza

Data loading happens BEFORE component renders:

```javascript
// src/features/menu/Menu.jsx

import { useLoaderData } from "react-router-dom";
import { getMenu } from "../../services/apiRestaurant";

function Menu() {
  // Data already fetched by loader
  const menu = useLoaderData();

  return (
    <ul className='divide-y divide-slate-200 px-2'>
      {menu.map((pizza) => (
        <MenuItem pizza={pizza} key={pizza.id} />
      ))}
    </ul>
  );
}

// Loader: Fetch before page renders
export async function loader() {
  const menu = await getMenu();
  return menu;
}
```

---

## 5. API Service to Fetch Menu

```javascript
// src/services/apiRestaurant.js

const API_URL = "https://react-fast-pizza-api.jonas.io/api";

export async function getMenu() {
  const res = await fetch(`${API_URL}/menu`);

  if (!res.ok) throw Error("Failed getting menu");

  const { data } = await res.json();
  return data;
  // Returns array:
  // [
  //   { id: 1, name: "Pizza Margherita", unitPrice: 12 },
  //   { id: 2, name: "Pizza Pepperoni", unitPrice: 14 },
  //   ...
  // ]
}
```

---

## 6. Route Configuration With Loader

Define loaders for pages:

```javascript
// src/App.jsx

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Menu, { loader as menuLoader } from "./features/menu/Menu";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "/menu",
        element: <Menu />,
        loader: menuLoader, // ← Attach loader
        errorElement: <Error />, // ← Show error if load fails
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}
```

---

## 7. Navigation Loading State

Show loading indicator while navigating:

```javascript
// src/ui/Header.jsx

import { useNavigation } from "react-router-dom";
import Loader from "./Loader";

function Header() {
  const navigate = useNavigation();

  // React Router provides navigation state
  const isLoading = navigate.state === "loading";

  return (
    <header>
      <Logo />
      <SearchOrder />
      <Logout />

      {/* Show loader if menu is loading */}
      {isLoading && <Loader />}
    </header>
  );
}

// States:
// - "idle" - Not navigating
// - "loading" - Waiting for loader to complete
// - "submitting" - Form being submitted
```

---

## 8. Real Data Flow in Fast React Pizza

Complete flow from user action to data display:

```
USER NAVIGATES TO /order/new
  ↓
Router prepares navigation
  ↓
CreateOrder loader NOT called (this route has no loader)
  ↓
CreateOrder component renders immediately
  ↓
Component displays form fields for:
  - Customer name (from Redux user.username)
  - Phone number (empty)
  - Address (from Redux user.address if available)
  - Priority checkbox
  ↓
User fills form and clicks "Order now"
  ↓
Form submits (method="POST")
  ↓
createOrderAction() called
  ↓
Validate phone number
  ↓
Create order via API
  ↓
Clear Redux cart
  ↓
Redirect to /order/{orderId}
  ↓
orderLoader() called
  ↓
getOrder(orderId) API call
  ↓
Order component renders with loaded data
```

---

## 9. Order Details Loader

Loading specific order by ID:

```javascript
// src/features/order/Order.jsx

import { useLoaderData } from "react-router-dom";
import { getOrder } from "../../services/apiRestaurant";

function Order() {
  // Get order from loader (data fetched before render)
  const order = useLoaderData();

  return (
    <div>
      <h2>Order #{order.id}</h2>
      <p>Status: {order.status}</p>
      <p>Total Price: ${order.totalPrice}</p>

      <ul>
        {order.cart.map((item) => (
          <li key={item.pizzaId}>
            {item.name} x {item.quantity}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Loader: Fetch order by ID before page renders
export async function loader({ params }) {
  const order = await getOrder(params.orderId);
  return order;
}

export default Order;
```

**Route config:**

```javascript
{
  path: "/order/:orderId",
  element: <Order />,
  loader: orderLoader, // Fetch before showing
  errorElement: <Error />,
  action: updateOrderAction,
}
```

---

## 10. Form Actions for Data Mutations

Process form submissions and update data:

```javascript
// src/features/order/CreateOrder.jsx

import { Form, redirect, useActionData } from "react-router-dom";
import { createOrder } from "../../services/apiRestaurant";
import store from "../../store";
import { clearCart } from "../cart/cartSlice";

function CreateOrder() {
  // Form validation errors from action
  const formErrors = useActionData();

  return (
    <Form method='POST'>
      <input name='customer' required />
      <input name='phone' required />
      <input type='hidden' name='cart' value={JSON.stringify(cart)} />

      {formErrors?.phone && <p className='text-red-600'>{formErrors.phone}</p>}

      <button type='submit'>Order now</button>
    </Form>
  );
}

// Action: Processes form submission
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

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

  if (Object.keys(errors).length > 0) {
    return errors; // Return to form with errors
  }

  // Send order to API
  const newOrder = await createOrder(order);

  // Clear cart from Redux
  store.dispatch(clearCart());

  // Redirect to order confirmation page
  return redirect(`/order/${newOrder.id}`);
}

export default CreateOrder;
```

**Flow:**

1. User fills form on `/order/new`
2. Clicks submit button
3. `action()` function called with form data
4. Validates phone number
5. If error: return errors → form re-displays with errors
6. If valid: send to API → clear cart → redirect to `/order/{id}`

---

## 11. Loaders vs Actions

```javascript
// LOADERS (fetch data, GET)
// Used when: Entering a page
// Data: Available when component renders
// Pattern: useLoaderData()
// Example: Menu.jsx loads menu

const menu = useLoaderData();
// Menu data already fetched, available immediately

// ACTIONS (send data, POST/PUT/DELETE)
// Used when: Form submitted
// Data: From form fields
// Pattern: useActionData() for errors
// Example: CreateOrder.jsx submits form

const formErrors = useActionData();
// Errors returned from action validation
```

---

## 12. Combining Multiple Data Sources

Redux + Loaders + Forms in one component:

```javascript
// src/features/order/CreateOrder.jsx

function CreateOrder() {
  // From Redux (global state - user info)
  const { username, address } = useSelector((state) => state.user);
  const cart = useSelector(selectCart);

  // From Form action (if errors)
  const formErrors = useActionData();

  return (
    <Form method='POST'>
      {/* Pre-fill with Redux data */}
      <input defaultValue={username} name='customer' />
      <input defaultValue={address} name='address' />

      {/* Hidden cart data */}
      <input type='hidden' name='cart' value={JSON.stringify(cart)} />

      {/* Show action errors */}
      {formErrors?.phone && <p className='text-red-600'>{formErrors.phone}</p>}

      <button>Order now</button>
    </Form>
  );
}
```

**Pattern:**

- Redux: Global state persisting across navigation
- Loaders: Page-specific data fetched before render
- Actions: Form data processing and mutation
- useActionData(): Display validation errors

---

## 13. Complete Router Configuration

Full routing setup for Fast React Pizza:

```javascript
// src/App.jsx

import { createBrowserRouter, RouterProvider } from "react-router-dom";

// UI
import AppLayout from "./ui/AppLayout";
import Home from "./ui/Home";
import Error from "./ui/Error";

// Menu
import Menu, { loader as menuLoader } from "./features/menu/Menu";

// Cart
import Cart from "./features/cart/Cart";

// Order
import CreateOrder, {
  action as createOrderAction,
} from "./features/order/CreateOrder";
import Order, { loader as orderLoader } from "./features/order/Order";
import { action as updateOrderAction } from "./features/order/UpdateOrder";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/menu",
        element: <Menu />,
        loader: menuLoader,
        errorElement: <Error />,
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/order/new",
        action: createOrderAction,
        element: <CreateOrder />,
      },
      {
        path: "/order/:orderId",
        loader: orderLoader,
        element: <Order />,
        errorElement: <Error />,
        action: updateOrderAction,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
```

---

## 14. Error Boundaries With Loaders

Gracefully handle loader errors:

```javascript
// In router config
{
  path: "/menu",
  element: <Menu />,
  loader: menuLoader,
  errorElement: <Error />, // ← Shows if loader throws
}

// If getMenu() throws error:
// ✗ Menu component NOT rendered
// ✓ <Error /> component renders instead
// Shows error message to user

// Error.jsx example:
import { useRouteError } from "react-router-dom";

function Error() {
  const error = useRouteError();

  return (
    <div className="error-container">
      <h1>Oops! Something went wrong</h1>
      <p>{error.message}</p>
      <button onClick={() => window.location.href = "/"}>
        Go back home
      </button>
    </div>
  );
}
```

---

## 15. API Service Summary

```javascript
// src/services/apiRestaurant.js

const API_URL = "https://react-fast-pizza-api.jonas.io/api";

export async function getMenu() {
  const res = await fetch(`${API_URL}/menu`);
  if (!res.ok) throw Error("Failed getting menu");
  const { data } = await res.json();
  return data;
}

export async function getOrder(id) {
  const res = await fetch(`${API_URL}/order/${id}`);
  if (!res.ok) throw Error(`Couldn't find order #${id}`);
  const { data } = await res.json();
  return data;
}

export async function createOrder(newOrder) {
  try {
    const res = await fetch(`${API_URL}/order`, {
      method: "POST",
      body: JSON.stringify(newOrder),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw Error();
    const { data } = await res.json();
    return data;
  } catch {
    throw Error("Failed creating your order");
  }
}

export async function updateOrder(id, updateObj) {
  try {
    const res = await fetch(`${API_URL}/order/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updateObj),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw Error();
  } catch (err) {
    throw Error("Failed updating your order");
  }
}
```

---

## 16. Recap: What You've Learned

1. ✅ React Router 6.4+ loaders and actions
2. ✅ Loading data before page renders
3. ✅ useLoaderData() hook
4. ✅ Form actions for mutations
5. ✅ Error boundaries with loaders
6. ✅ Navigation states
7. ✅ Combining loaders with Redux
8. ✅ Practical Fast React Pizza examples
9. ✅ Menu loading pattern
10. ✅ Order creation and detail patterns

---

## Summary

React Router 6.4+ Data Patterns in Fast React Pizza:

- **Loaders** (GET): Fetch data before showing page (`/menu`, `/order/:id`)
- **Actions** (POST/PUT/DELETE): Process form submissions (`/order/new`)
- **Loading State**: Show indicator during navigation
- **Error Boundaries**: Handle loader failures gracefully
- **Redux**: Store global state, persist across navigation
- **API Services**: Handle all API calls with error handling
- **useActionData()**: Display validation errors from actions

You've mastered React Router data loading patterns!

**You've Now Learned:**
✅ 01-02: User state (Redux Toolkit)
✅ 03-08: Cart operations (Redux Toolkit + Selectors)
✅ 09: Order integration (Redux + React Router)
✅ 10: Async thunks (Redux)
✅ 11: Geolocation (Redux Thunk + Browser API)
✅ 12: Data loading (React Router Loaders + Actions)
✅ 13: Form mutations (React Router Actions + Forms)

**Congratulations:** You've completed the full Redux Toolkit mastery series!
