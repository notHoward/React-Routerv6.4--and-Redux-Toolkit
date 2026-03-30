# React Router v6 Error Handling Documentation

## Overview

This project demonstrates how to handle errors in React Router v6 using error boundaries. When loaders fail or components throw errors, a centralized Error component catches and displays them gracefully.

What it solves:

- Catch errors from loaders (data fetching failures)
- Display user-friendly error messages
- Prevent app crashes
- Allow users to recover from errors
- Distinguish between different error types

Who it's for:

- React developers building robust SPAs that need comprehensive error handling
- Teams wanting centralized error management across routes

Main Goal:

- Display error pages when loaders fail or routes encounter errors, allowing users to navigate back safely

## Architecture / Pattern

Pattern Used:

- Error boundaries using `errorElement`
- Centralized Error component
- `useRouteError()` hook for accessing error information
- `useNavigate()` hook for error recovery
- Error handling at multiple levels (global and route-specific)

Folder Structure Idea:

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
│   │   └── MenuItem.jsx
│   ├── cart/
│   │   └── Cart.jsx
│   ├── order/
│   │   ├── CreateOrder.jsx
│   │   └── Order.jsx
├── services/
│   └── apiRestaurant.js
├── App.jsx
```

Key Idea:

- `errorElement` specifies which component to render when errors occur
- Error boundaries can be placed at different levels (global or per-route)
- `useRouteError()` provides access to error details
- Errors bubble up to closest error boundary

## Application Flow

1. User navigates to a route
2. Route loader attempts to fetch data
3. If loader fails, error is caught
4. Closest `errorElement` boundary renders Error component
5. Error component retrieves error details with `useRouteError()`
6. User sees error message and can navigate back
7. User clicks back button or navigates to working route
8. App recovers from error state

## Router Configuration

Purpose:

- Define error boundaries at global and route levels
- Specify Error component for each boundary

Code:

```javascript
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./ui/Home";
import Menu, { loader as menuLoader } from "./features/menu/Menu";
import Cart from "./features/cart/Cart";
import CreateOrder from "./features/order/CreateOrder";
import Order from "./features/order/Order";
import AppLayout from "./ui/AppLayout";
import Error from "./ui/Error";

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
        element: <Order />,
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

- Global `errorElement` on root route catches all unhandled errors
- Route-specific `errorElement` catches errors in that route's loader
- If specific route has no `errorElement`, error bubbles to parent
- Error boundaries prevent white screen of death

## Components

### Error

Purpose:

- Display error message to user
- Provide recovery option to navigate back
- Show error details for debugging

Code:

```javascript
import { useNavigate, useRouteError } from "react-router-dom";

function Error() {
  const navigate = useNavigate();
  const error = useRouteError();

  return (
    <div>
      <h1>Something went wrong 😢</h1>
      <p>{error.data || error.message}</p>
      <button onClick={() => navigate(-1)}>&larr; Go back</button>
    </div>
  );
}

export default Error;
```

Explanation:

- `useRouteError()` retrieves error object thrown by loader or component
- `error.data` contains custom error messages from loaders
- `error.message` contains browser error message
- `useNavigate()` allows navigation back to previous page
- `navigate(-1)` goes back one page in history

## Hooks & Methods

- `useRouteError()`: Hook to access error details from error boundary
- `useNavigate()`: Hook to navigate programmatically
- `navigate(-1)`: Navigate back one page in browser history
- `errorElement`: Router config property specifying error component

## Error Types and Handling

```
Loader Throws Error:
├─ Custom error with data property
└─ Error boundary catches and renders errorElement

Component Throws Error:
├─ JavaScript error or exception
└─ Error boundary catches and renders errorElement

Network Request Fails:
├─ API call in loader rejects Promise
└─ Error caught by error boundary

Route Not Found:
├─ No matching path in router
└─ Can handle with wildcard route
```

## Loader Error Handling Example

```javascript
export async function loader({ params }) {
  try {
    const order = await getOrder(params.orderId);
    return order;
  } catch (err) {
    throw new Error("Order not found");
  }
}
```

Explanation:

- Loader can throw errors which error boundary catches
- Custom Error objects with message are displayed
- Prevents component from rendering with bad data

## Data Flow

```
Loader attempts data fetch
          ↓
   Success: Returns data → Component renders normally
          ↓
   Failure: Throws error
          ↓
   Error boundary catches
          ↓
   useRouteError() retrieves error details
          ↓
   Error component displays message
          ↓
   User sees error and can navigate back
```

## CSS Example

```css
.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f8f9fa;
}

.error-message {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  text-align: center;
}

.error-message h1 {
  color: #e74c3c;
  font-size: 2rem;
  margin-bottom: 1rem;
}

.error-message p {
  color: #666;
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.error-message button {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.error-message button:hover {
  background: #2980b9;
}
```

## Best Practices Used

- Place error boundaries at appropriate levels
- Provide both global and specific error handling
- Display user-friendly error messages
- Log errors to console for debugging
- Allow recovery with navigation options
- Handle different error types differently
- Don't expose sensitive error details to users
- Test error scenarios in development

## Possible Improvements

- Show error codes for different failure types
- Implement automatic error recovery with retry
- Add sentry-like error tracking
- Display different messages for different error types
- Add timeout handling
- Implement fallback data or cached data
- Add error reporting to backend
- Show specific error for 404 vs network errors
- Add breadcrumbs for error navigation
- Implement graceful degradation

## Error Recovery Strategies

### Retry Mechanism

```javascript
const [retryCount, setRetryCount] = useState(0);
const handleRetry = () => {
  setRetryCount((prev) => prev + 1);
  // Trigger loader again
};
```

### Fallback Data

```javascript
const error = useRouteError();
if (error.status === 404) {
  return <div>Page not found. Try another menu item.</div>;
}
```

### Network Error Handling

```javascript
export async function loader() {
  try {
    return await fetchData();
  } catch (err) {
    if (!navigator.onLine) {
      throw new Error("No internet connection");
    }
    throw err;
  }
}
```

## Summary

- `errorElement` catches errors from loaders and components
- `useRouteError()` accesses error details in Error component
- `useNavigate()` allows users to recover from errors
- Multiple error boundaries for granular control
- Display user-friendly messages while logging details
- Prevent app crashes with proper error boundaries

## Relationship to Previous Files

- **01-react-router-setup.md**: Basic routing structure
- **02-loader.md**: Fetches data before rendering
- **03-loading-indicator.md**: Shows feedback during loading
- **04-error-handling.md**: Handles failures when loading fails

Together these form a complete pattern: setup routes → load data → show loading state → handle errors gracefully.
