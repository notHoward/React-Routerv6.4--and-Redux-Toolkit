# React Router v6 Basic Setup in Fast React Pizza

## Overview

The Fast React Pizza application demonstrates React Router v6 setup with nested routing, data loading, form actions, and error handling. The router is configured with a main layout wrapper (AppLayout) and child routes for different pages of the pizza ordering system.

What it solves:

- Client-side routing without page reloads
- Nested route layouts with shared UI components
- Data prefetching with loaders
- Form handling with actions
- Error boundaries for robust error handling

Who it's for:

- React developers building single-page applications with complex routing needs

Main Goal:

- Set up a complete router structure with nested routes, data loading, form actions, and error handling

## Architecture / Pattern

Pattern Used:

- Component-based architecture (React)
- Nested routing with AppLayout wrapper
- Data loading with route loaders
- Form actions for server interactions
- Error boundaries at multiple levels
- Redux Toolkit for global state management

Folder Structure:

```
src/
├── ui/
│   ├── AppLayout.jsx
│   ├── Header.jsx
│   ├── Home.jsx
│   ├── Error.jsx
│   ├── Loader.jsx
│   └── ...
├── features/
│   ├── menu/
│   │   ├── Menu.jsx
│   │   └── MenuItem.jsx
│   ├── cart/
│   │   ├── Cart.jsx
│   │   └── CartOverview.jsx
│   ├── order/
│   │   ├── CreateOrder.jsx
│   │   ├── Order.jsx
│   │   ├── UpdateOrder.jsx
│   │   └── SearchOrder.jsx
│   └── user/
│       ├── CreateUser.jsx
│       └── Username.jsx
├── services/
│   └── apiRestaurant.js
├── store.js
├── App.jsx
```

Key Idea:

- AppLayout wraps all pages via the `element` property
- Nested routes in `children` array inherit the parent layout
- Loaders prefetch data before rendering
- Actions handle form submissions
- Error boundaries catch and display errors
- Redux manages cart, user, and order state

## Application Flow

1. User navigates to a route
2. React Router matches the route path
3. If route has a loader, it executes to fetch data
4. If route has an action (for forms), it handles submissions
5. Parent layout renders first, then child routes via Outlet
6. Components render with pre-loaded data
7. Errors are caught by error boundaries if they occur

## App Component (Main Entry Point)

Purpose:

- Configure the router with all routes
- Apply RouterProvider to provide routing context
- Define routes with loaders, actions, and error boundaries

Code:

```javascript
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import AppLayout from "./ui/AppLayout";
import Home from "./ui/Home";
import Menu, { loader as menuLoader } from "./features/menu/Menu";
import Cart from "./features/cart/Cart";
import CreateOrder, {
  action as createOrderAction,
} from "./features/order/CreateOrder";
import Order, { loader as orderLoader } from "./features/order/Order";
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

Explanation:

- `createBrowserRouter()` creates router instance with all routes
- `RouterProvider` wraps app and provides routing context
- Top-level route has `AppLayout` element with no path and global `errorElement`
- Child routes nested in `children` array inherit parent layout
- Routes include loaders for data fetching (`menuLoader`, `orderLoader`)
- Routes include actions for form handling (`createOrderAction`, `updateOrderAction`)
- Route-specific `errorElement` for granular error handling
- `:orderId` parameter allows dynamic order lookup by ID

## AppLayout Component

Purpose:

- Wrap all pages with consistent layout
- Provide Header and CartOverview on all pages
- Render child routes via Outlet

Code:

```javascript
import Header from "./Header";
import CartOverview from "../features/cart/CartOverview";
import { Outlet } from "react-router-dom";

function AppLayout() {
  return (
    <div>
      <Header />
      <main>
        <Outlet />
      </main>
      <CartOverview />
    </div>
  );
}

export default AppLayout;
```

Explanation:

- `Outlet` renders the current child route component
- Header displays navigation and is visible on all pages
- CartOverview shows cart info and is visible on all pages
- Main element contains the page content via Outlet
- AppLayout provides consistent UI layout across the entire app

## Routes Overview

| Path              | Component   | Purpose                        |
| ----------------- | ----------- | ------------------------------ |
| `/`               | Home        | Landing page / homepage        |
| `/menu`           | Menu        | Display available pizza menu   |
| `/cart`           | Cart        | Show and manage shopping cart  |
| `/order/new`      | CreateOrder | Create new order form          |
| `/order/:orderId` | Order       | Display specific order details |

### Dynamic Routes

- `path: "/order/:orderId"` - Captures order ID from URL
- Example URLs: `/order/123`, `/order/456`
- Order component receives ID via route params

## Hooks & Methods

- `createBrowserRouter()`: Create router with route configuration
- `RouterProvider`: Component that provides routing context to app
- `<Outlet />`: Placeholder for child route components
- `useNavigate()`: Programmatic navigation (available in components)
- Dynamic segments (`:paramName`): Capture values from URL
