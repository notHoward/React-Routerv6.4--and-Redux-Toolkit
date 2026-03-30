# Handling Errors With Error Elements

## Overview

Master error boundaries in React Router using `errorElement`. Learn how to handle loader errors, display user-friendly messages, and provide recovery options.

What it solves:

- Catch and display loader/action errors
- Provide user-friendly error messages
- Enable navigation recovery from errors
- Prevent app crashes from failed data fetching
- Create consistent error handling patterns

Who it's for:

- React developers handling API failures
- Teams building robust user experiences
- Error handling and UX designers
- Anyone learning error boundaries in routing

Main Goal:

- Implement error handling with React Router errorElement

---

## 1. What is errorElement?

`errorElement` catches errors from loaders and actions:

```javascript
// src/App.jsx

const router = createBrowserRouter([
  {
    path: "/menu",
    element: <Menu />,
    loader: menuLoader,
    errorElement: <Error />, // ← Catches loader errors
  },
  {
    path: "/order/:orderId",
    element: <Order />,
    loader: orderLoader,
    action: updateOrderAction,
    errorElement: <Error />, // ← Catches loader and action errors
  },
]);
```

**When errors occur:**

- Loader throws error → `errorElement` renders
- Action throws error → `errorElement` renders
- Component errors → Bubble up to nearest `errorElement`

---

## 2. Creating an Error Component

Build a reusable error boundary:

```javascript
// src/ui/Error.jsx

import { useRouteError } from "react-router-dom";
import LinkButton from "./LinkButton";

function Error() {
  const error = useRouteError();

  return (
    <div className='error-container'>
      <h1>Something went wrong 😢</h1>
      <p>{error.data || error.message}</p>
      <LinkButton to='-1'>&larr; Go back</LinkButton>
    </div>
  );
}

export default Error;
```

**Error component features:**

- Uses `useRouteError()` to access error details
- Displays error message or data
- Provides navigation back button
- Consistent styling with app design

---

## 3. useRouteError Hook

Access error information in error elements:

```javascript
import { useRouteError } from "react-router-dom";

function Error() {
  const error = useRouteError();

  console.log(error); // For debugging

  return (
    <div>
      <h1>Error</h1>
      <p>{error.message}</p>
      {error.status && <p>Status: {error.status}</p>}
      {error.data && <p>{error.data}</p>}
    </div>
  );
}
```

**Error object properties:**

- `message` - Error message
- `status` - HTTP status code (if applicable)
- `statusText` - HTTP status text
- `data` - Additional error data
- `stack` - Stack trace (development only)

---

## 4. Error Element Placement

Strategic placement of error elements:

```javascript
// Global error boundary
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />, // ← Catches all child errors
    children: [
      { path: "/", element: <Home /> },
      {
        path: "/menu",
        element: <Menu />,
        loader: menuLoader,
        errorElement: <Error />, // ← Specific to menu route
      },
    ],
  },
]);
```

**Error hierarchy:**

1. Route-specific `errorElement` (highest priority)
2. Parent route `errorElement`
3. Root `errorElement` (catches all)

---

## 5. Loader Error Handling

Throw errors in loaders for errorElement:

```javascript
// src/features/menu/Menu.jsx

export async function loader() {
  try {
    const menu = await getMenu();
    return menu;
  } catch (error) {
    // Throw error to trigger errorElement
    throw new Error("Failed to load menu. Please try again later.");
  }
}
```

**Common loader errors:**

- Network failures
- API errors (404, 500)
- Authentication failures
- Data parsing errors

---

## 6. Action Error Handling

Actions can also trigger error elements:

```javascript
// src/features/order/CreateOrder.jsx

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  try {
    const newOrder = await createOrder(data);
    return redirect(`/order/${newOrder.id}`);
  } catch (error) {
    throw new Error("Failed to create order. Please check your information.");
  }
}
```

**Action error scenarios:**

- Form validation failures
- API submission errors
- Payment processing errors
- Server-side validation errors

---

## 7. Error Recovery Patterns

Provide ways to recover from errors:

```javascript
// src/ui/Error.jsx

import { useRouteError, Link } from "react-router-dom";

function Error() {
  const error = useRouteError();

  return (
    <div className='error-page'>
      <h1>Oops! Something went wrong</h1>
      <p>{error.message}</p>

      <div className='error-actions'>
        <Link to='/' className='btn-primary'>
          Go Home
        </Link>
        <button
          onClick={() => window.location.reload()}
          className='btn-secondary'
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
```

**Recovery options:**

- Navigate to home page
- Reload the page
- Go back to previous page
- Retry the failed operation

---

## 8. Different Error Types

Handle different error types appropriately:

```javascript
function Error() {
  const error = useRouteError();

  if (error.status === 404) {
    return (
      <div>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist.</p>
        <Link to='/'>Go Home</Link>
      </div>
    );
  }

  if (error.status === 500) {
    return (
      <div>
        <h1>Server Error</h1>
        <p>Something went wrong on our end. Please try again later.</p>
      </div>
    );
  }

  // Generic error
  return (
    <div>
      <h1>Something went wrong</h1>
      <p>{error.message}</p>
    </div>
  );
}
```

**Error type handling:**

- 404 errors - Page not found
- 500 errors - Server errors
- Network errors - Connection issues
- Validation errors - Form errors

---

## 9. Error Boundaries vs errorElement

**React Error Boundaries:**

```javascript
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

**React Router errorElement:**

```javascript
{
  path: "/menu",
  element: <Menu />,
  loader: menuLoader,
  errorElement: <Error />,  // ← Catches async errors
}
```

**Key differences:**

- Error boundaries catch component errors
- `errorElement` catches loader/action errors
- Use both for comprehensive error handling

---

## 10. Best Practices

- Always add `errorElement` to routes with loaders/actions
- Provide meaningful error messages
- Include recovery options (back, home, retry)
- Log errors for debugging
- Test error scenarios
- Use consistent error styling

---

## 11. Advanced Error Patterns

**Error with context:**

```javascript
export async function loader({ params }) {
  try {
    const order = await getOrder(params.orderId);
    return order;
  } catch (error) {
    if (error.status === 404) {
      throw new Response("Order not found", { status: 404 });
    }
    throw error;
  }
}
```

**Custom error classes:**

```javascript
class APIError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function loader() {
  try {
    const data = await apiCall();
    return data;
  } catch (error) {
    throw new APIError("API request failed", 500);
  }
}
```

**Error logging:**

```javascript
function Error() {
  const error = useRouteError();

  useEffect(() => {
    // Log error to monitoring service
    logError(error);
  }, [error]);

  return <ErrorUI error={error} />;
}
```

`errorElement` provides a powerful way to handle errors in React Router applications, ensuring users always see appropriate feedback and recovery options.
