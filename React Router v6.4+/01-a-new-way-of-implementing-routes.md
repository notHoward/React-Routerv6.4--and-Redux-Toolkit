# A New Way Of Implementing Routes

## Overview

This guide introduces React Router v6.4+'s modern routing approach using `createBrowserRouter`. Learn how to set up declarative routing with loaders, actions, and error handling.

What it solves:

- Modern routing setup with better performance
- Declarative route configuration
- Built-in data fetching and error handling
- Type-safe routing with TypeScript support

Who it's for:

- React developers migrating from older Router versions
- Teams building SPAs with data requirements
- Developers wanting modern routing patterns
- Anyone learning React Router v6.4+ fundamentals

Main Goal:

- Set up React Router v6.4+ with createBrowserRouter

---

## 1. Installation & Setup

Install React Router v6.4+:

```bash
npm install react-router-dom@6
```

**What's new in v6.4+:**

- `createBrowserRouter` - Modern router with data APIs
- Loaders - Fetch data before rendering
- Actions - Handle form submissions
- `errorElement` - Built-in error boundaries

---

## 2. Creating the Router

Replace traditional routing with `createBrowserRouter`:

```javascript
// src/App.jsx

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

**Key differences from v5/v6.0:**

| Old Way              | New Way               |
| -------------------- | --------------------- |
| `<BrowserRouter>`    | `createBrowserRouter` |
| `<Routes><Route>`    | Routes array          |
| Manual data fetching | `loader` functions    |
| Manual form handling | `action` functions    |

---

## 3. Route Configuration

Each route object can have:

```javascript
{
  path: "/menu",           // URL path
  element: <Menu />,       // Component to render
  loader: menuLoader,      // Data fetching function
  action: someAction,      // Form handling function
  errorElement: <Error />, // Error boundary
  children: []             // Nested routes
}
```

**Route properties:**

- `path` - URL pattern (supports params like `:orderId`)
- `element` - React component to render
- `loader` - Function called before rendering
- `action` - Function called on form submission
- `errorElement` - Component shown on errors
- `children` - Nested route configuration

---

## 4. Layout Routes

Use layout routes for shared UI:

```javascript
// Layout route with children
{
  element: <AppLayout />,    // Layout component
  errorElement: <Error />,   // Error boundary for all children
  children: [
    { path: "/", element: <Home /> },
    { path: "/menu", element: <Menu />, loader: menuLoader },
    // ... more routes
  ],
}
```

**Benefits:**

- Shared navigation/header
- Consistent error handling
- Cleaner component structure
- Automatic loading states

---

## 5. Error Handling

Add `errorElement` to routes:

```javascript
{
  path: "/menu",
  element: <Menu />,
  loader: menuLoader,
  errorElement: <Error />,  // ← Shows on loader errors
}
```

**Error flow:**

1. Loader throws error → `errorElement` renders
2. Action throws error → `errorElement` renders
3. Nested route errors bubble up to parent `errorElement`

---

## 6. Migration from Older Versions

**From React Router v5:**

```javascript
// OLD (v5)
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/menu' element={<Menu />} />
      </Routes>
    </BrowserRouter>
  );
}
```

**To React Router v6.4+:**

```javascript
// NEW (v6.4+)
import { createBrowserRouter, RouterProvider } from "react-router-dom";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/menu", element: <Menu />, loader: menuLoader },
]);

function App() {
  return <RouterProvider router={router} />;
}
```

**Key changes:**

- `BrowserRouter` → `createBrowserRouter`
- `Routes`/`Route` → Routes array
- Add `loader`/`action` for data operations
- Add `errorElement` for error handling

---

## 7. Best Practices

- Use layout routes for shared UI
- Always add `errorElement` to routes with loaders/actions
- Keep route configuration in separate files for large apps
- Use TypeScript for better type safety
- Test loaders and actions independently

---

## 8. Common Patterns

**Basic route:**

```javascript
{ path: "/about", element: <About /> }
```

**Route with data:**

```javascript
{ path: "/menu", element: <Menu />, loader: menuLoader }
```

**Route with form:**

```javascript
{ path: "/order/new", element: <CreateOrder />, action: createOrderAction }
```

**Dynamic route:**

```javascript
{ path: "/order/:orderId", element: <Order />, loader: orderLoader }
```

**Layout route:**

```javascript
{
  element: <AppLayout />,
  children: [/* child routes */]
}
```

This modern routing approach provides better performance, type safety, and developer experience compared to traditional routing patterns.
