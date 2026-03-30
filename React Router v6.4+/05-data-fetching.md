# React Router v6 Data Fetching in Fast React Pizza

## Overview

The Fast React Pizza application demonstrates how to fetch data based on dynamic route parameters in React Router v6. The Order component fetches specific order details using an orderId from the URL, and also uses useFetcher to load menu data for re-ordering functionality.

What it solves:

- Fetch data based on URL parameters
- Load specific resources by ID
- Separate API logic from components
- Handle parametrized routes
- Display dynamic content based on route params
- Background data fetching with useFetcher

Who it's for:

- React developers building detail pages that need to load specific resources
- Teams wanting clean separation of data fetching and UI logic

Main Goal:

- Fetch and display order details based on dynamic route parameters, with background menu loading for enhanced UX

## Architecture / Pattern

Pattern Used:

- Dynamic route parameters (`:orderId`)
- Loader functions with access to route params
- Service layer for API calls
- Data extraction and formatting
- Error handling in API layer
- useFetcher for background data loading
- Redux integration for state management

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
│   │   └── Cart.jsx
│   ├── order/
│   │   ├── Order.jsx
│   │   ├── OrderItem.jsx
│   │   ├── UpdateOrder.jsx
│   │   └── CreateOrder.jsx
├── services/
│   └── apiRestaurant.js
├── utils/
│   └── helpers.js
├── store.js
├── App.jsx
```

Key Idea:

- Route parameters captured in URL (`:orderId`)
- Loader receives params object
- Service layer fetches data from API
- Component receives data via `useLoaderData()`
- useFetcher loads menu data in background for re-ordering
- Data formatting handled in component with helper functions

## Application Flow

1. User navigates to `/order/123` (dynamic route)
2. Router extracts `:orderId` parameter value (123)
3. Loader function receives params object with orderId
4. Loader calls service function `getOrder(params.orderId)`
5. Service function fetches from API endpoint
6. API returns order data
7. Loader returns data to React Router
8. Order component calls `useLoaderData()` to access data
9. Component displays formatted order information
10. useFetcher loads menu data in background for re-ordering feature

## Router Configuration

Purpose:

- Define dynamic route with parameters
- Wire loader to route with orderLoader
- Handle errors for this route
- Include action for order updates

Code:

```javascript
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./ui/Home";
import Menu, { loader as menuLoader } from "./features/menu/Menu";
import Cart from "./features/cart/Cart";
import CreateOrder from "./features/order/CreateOrder";
import Order, { loader as orderLoader } from "./features/order/Order";
import AppLayout from "./ui/AppLayout";
import Error from "./ui/Error";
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

Explanation:

- `:orderId` is a dynamic segment that captures URL parameter
- `loader: orderLoader` calls loader function before rendering
- Loader has access to params object with orderId value
- Error boundary catches failures in this route's loader
- `action: updateOrderAction` handles order updates like priority changes

## Components

### Order

Purpose:

- Display detailed order information
- Show delivery status and pricing
- Allow re-ordering with menu data
- Handle order updates (priority)

Code:

```javascript
import { useFetcher, useLoaderData } from "react-router-dom";
import { getOrder } from "../../services/apiRestaurant";
import {
  calcMinutesLeft,
  formatCurrency,
  formatDate,
} from "../../utils/helpers";

import OrderItem from "./OrderItem";
import { useEffect } from "react";
import UpdateOrder from "./UpdateOrder";

function Order() {
  const order = useLoaderData();

  const fetcher = useFetcher();

  useEffect(() => {
    if (!fetcher.data && fetcher.state === "idle") fetcher.load("/menu");
  }, [fetcher]);

  const {
    id,
    status,
    priority,
    priorityPrice,
    orderPrice,
    estimatedDelivery,
    cart,
  } = order;
  const deliveryIn = calcMinutesLeft(estimatedDelivery);

  return (
    <div className='space-y-8 px-4 py-6'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-xl font-semibold'>Order: {id}</h2>
        <div className='space-x-2'>
          {priority && (
            <span className='rounded-full bg-red-500 px-3 py-1 text-xs uppercase tracking-wide text-red-50'>
              Priority
            </span>
          )}
          <span className='rounded-full bg-green-500 px-3 py-1 text-xs uppercase tracking-wide text-green-50'>
            {status} order
          </span>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2 bg-stone-200 px-6 py-5'>
        <p className='font-medium'>
          {deliveryIn >= 0
            ? `Only ${calcMinutesLeft(estimatedDelivery)} minutes left 😃`
            : "Order should have arrived"}
        </p>
        <p className='text-xs text-stone-500'>
          (Estimated delivery: {formatDate(estimatedDelivery)})
        </p>
      </div>

      <ul className='dive-y divide-stone-200 border-b border-t'>
        {cart.map((item) => (
          <OrderItem item={item} key={item.pizzaId} />
        ))}
      </ul>

      <div className='space-y-2 bg-stone-200 px-6 py-5'>
        <p className='text-sm font-medium text-stone-600'>
          Price pizza: {formatCurrency(orderPrice)}
        </p>
        {priority && (
          <p className='text-sm font-medium text-stone-600'>
            Price priority: {formatCurrency(priorityPrice)}
          </p>
        )}
        <p className='font-bold'>
          To pay on delivery: {formatCurrency(orderPrice + priorityPrice)}
        </p>
      </div>

      {!priority && <UpdateOrder />}
    </div>
  );
}

export async function loader({ params }) {
  const order = await getOrder(params.orderId);
  return order;
}

export default Order;
```

Explanation:

- `useLoaderData()` accesses order data from loader
- `useFetcher` loads menu data in background for re-ordering
- `useEffect` triggers menu loading when component mounts
- Loader function receives `params` object with `orderId`
- Component displays order status, delivery time, and items
- `UpdateOrder` component allows priority updates

## Service Layer

### getOrder Function

Purpose:

- Encapsulate API call logic
- Handle network errors
- Return formatted data

Code:

```javascript
export async function getOrder(id) {
  const res = await fetch(`${API_URL}/order/${id}`);
  if (!res.ok) throw Error(`Couldn't find order #${id}`);

  const { data } = await res.json();
  return data;
}
```

Explanation:

- Takes order ID as parameter
- Constructs API URL with ID
- Checks response status
- Throws descriptive error if not ok (caught by error boundary)
- Extracts data from response
- Returns formatted data to loader

## Helper Functions

### Data Formatting Functions

```javascript
// Format date and time
export function formatDate(dateStr) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

// Calculate minutes until delivery
export function calcMinutesLeft(dateStr) {
  const d1 = new Date().getTime();
  const d2 = new Date(dateStr).getTime();
  return Math.round((d2 - d1) / 60000);
}

// Format number as currency
export function formatCurrency(value) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
```

Explanation:

- `formatDate()` uses Intl API for locale-aware formatting
- `calcMinutesLeft()` calculates time difference in minutes
- `formatCurrency()` formats numbers as currency
- Keeps formatting logic separate from components

## Hooks & Methods

- `useLoaderData()`: Hook to access data loaded by route loader
- `useFetcher()`: Hook for background data fetching
- `loader({ params })`: Loader function receives params object
- `params.orderId`: Extracts dynamic parameter from URL
