# Fetching Data Without Navigation: useFetcher

## Overview

This lesson covers using React Router's `useFetcher` hook to fetch data and trigger actions without navigating to a new page. This enables seamless data loading, priority order updates, and order status checks without disrupting the user's current view.

- **What it does:** Allows async data fetching and actions while staying on the current page
- **Problem it solves:** Enables reactive features like priority ordering without page navigation
- **Who it's for:** Components that need to load data or trigger actions non-intrusively
- **Main goal:** Master React Router's data fetching API for better UX

## Architecture / Pattern

### useFetcher vs useNavigation

```
useNavigation (full navigation):
  Click link → React Router navigates → New page loads → User sees new page

useFetcher (no navigation):
  Click button → Action fires → Data updates → Same page stays visible
```

### Fetcher Lifecycle

```
idle → submitting → idle (success)
    → actionReload (if needed)
    → error

Component stays visible throughout
```

### When to Use Each

| Use             | When                 | Example                  |
| --------------- | -------------------- | ------------------------ |
| `useNavigation` | Need to change pages | Navigate to order detail |
| `useFetcher`    | Stay on current page | Update priority flag     |

## Application Flow

### Step 1: Component Renders

Order page displays with current priority setting

### Step 2: User Changes Priority

Clicks "Make Priority" button

### Step 3: Dispatch via Fetcher

`fetcher.Form` submits without navigation

### Step 4: Router Action Fires

Updates order on backend

### Step 5: Fetcher Updates State

Form displays loading state during request

### Step 6: User Stays on Page

No navigation occurs, seamless experience

## Main Components / Setup

### Order.jsx - Using useFetcher

**Complete implementation:**

```javascript
import { useLoaderData } from "react-router-dom";
import { useFetcher } from "react-router-dom";
import { formatCurrency } from "../../utils/helpers";
import OrderItem from "./OrderItem";
import { useEffect } from "react";

function Order() {
  // Get order data from loader
  const order = useLoaderData();

  // Create fetcher for priority updates
  const fetcher = useFetcher();
  const isLoadingPriority = fetcher.state === "submitting";

  // Auto-revalidate data after successful submission
  useEffect(() => {
    if (!fetcher.data && fetcher.state === "idle") return;
    // Data has been updated
  }, [fetcher, order]);

  return (
    <div>
      <div className='space-y-8'>
        {/* Order Header */}
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h2 className='text-xl font-semibold'>Order #{order.id}</h2>

          {/* Priority Status */}
          <span
            className={
              order.priority
                ? "rounded-full bg-red-500 px-3 py-1 text-sm font-semibold text-red-50"
                : "rounded-full bg-stone-100 px-3 py-1 text-sm font-semibold"
            }
          >
            {order.priority ? "Priority" : "Regular"}
          </span>
        </div>

        {/* Order Contents */}
        <ul className='divide-y divide-stone-200 border-y'>
          {order.cart.map((item) => (
            <OrderItem
              key={item.pizzaId}
              item={item}
              isLoadingIngredients={false}
            />
          ))}
        </ul>

        {/* Order Summary */}
        <div className='space-y-2 border-t border-stone-200 bg-stone-50 p-6'>
          <p className='text-sm text-stone-600'>
            Estimated delivery:{" "}
            <span className='font-bold'>{order.estimatedDelivery}</span>
          </p>
          <p className='text-lg font-bold'>
            Total: {formatCurrency(order.totalPrice)}
          </p>
        </div>

        {/* Priority Update Form Using Fetcher */}
        {!order.priority && (
          <fetcher.Form method='POST'>
            <button
              disabled={isLoadingPriority}
              className='bg-yellow-400 px-4 py-2 disabled:bg-gray-300'
            >
              {isLoadingPriority ? "Making Priority..." : "Make Priority"}
            </button>
          </fetcher.Form>
        )}
      </div>
    </div>
  );
}

export default Order;
```

### Router Action - Updating Order Priority

**Server-side action handler:**

```javascript
// Inside route configuration
import { updateOrder } from "../../services/apiRestaurant";

export async function action({ request, params }) {
  // Only handle POST for priority updates
  if (request.method === "POST") {
    const { orderId } = params;

    // Update order to priority
    const updatedOrder = await updateOrder(orderId, { priority: true });

    // Return updated data
    return updatedOrder;
  }

  return null;
}
```

### Fetcher in Different States

**Complete example with all states:**

```javascript
function OrderPage() {
  const order = useLoaderData();
  const fetcher = useFetcher();

  // Fetcher provides:
  fetcher.state; // 'idle' | 'submitting' | 'loading'
  fetcher.data; // Returned from action
  fetcher.formData; // Form data being submitted
  fetcher.Form; // Component to use instead of <form>

  return (
    <div>
      {fetcher.state === "submitting" && <Loader />}
      {fetcher.state === "idle" && fetcher.data && <p>Priority updated!</p>}

      <fetcher.Form method='POST'>
        <button disabled={fetcher.state === "submitting"}>Make Priority</button>
      </fetcher.Form>
    </div>
  );
}
```

## Features

| Feature           | Purpose                          | Provided By           |
| ----------------- | -------------------------------- | --------------------- |
| **useFetcher**    | Hook for non-navigating requests | React Router v6.4+    |
| **fetcher.Form**  | Form component for fetcher       | useFetcher            |
| **fetcher.state** | Current submission state         | useFetcher            |
| **fetcher.data**  | Response from action             | useFetcher            |
| **method='POST'** | Trigger action on submission     | Router framework      |
| **No Navigation** | Stay on current page             | React Router behavior |

## Hooks & Methods

| Hook/Method        | Purpose                       | Returns                             |
| ------------------ | ----------------------------- | ----------------------------------- |
| `useFetcher()`     | Create fetcher instance       | Object with Form, state, data       |
| `fetcher.state`    | Track submission progress     | 'idle' \| 'submitting' \| 'loading' |
| `fetcher.Form`     | Component to replace form tag | React element                       |
| `fetcher.submit()` | Programmatic submission       | void                                |
| `useActionData()`  | Get last action result        | action return value                 |

## Additional Concepts

### Fetcher States Explained

```javascript
const fetcher = useFetcher();

// State: 'idle'
// - Initial state, action not submitted
// - Or after submission completed
if (fetcher.state === "idle") {
  console.log("Ready to submit");
}

// State: 'submitting'
// - Form submitted, waiting for action response
// - Optimistic UI updates can happen here
if (fetcher.state === "submitting") {
  console.log("Waiting for server...");
}

// State: 'loading'
// - Data is loading (less common)
if (fetcher.state === "loading") {
  console.log("Loading data...");
}
```

### Form Replacement Pattern

```javascript
// ❌ Use regular HTML form with full page navigation
<form method='POST'>
  <button>Update</button>
</form>

// ✅ Use fetcher.Form for seamless update
<fetcher.Form method='POST'>
  <button disabled={fetcher.state === "submitting"}>
    {fetcher.state === "submitting" ? "Updating..." : "Update"}
  </button>
</fetcher.Form>
```

### Optimistic UI Updates

```javascript
// Immediate UI feedback while awaiting server
const isPriority = order.priority || fetcher.formData?.get("priority");

if (isPriority) {
  <span>Priority (updating...)</span>;
}
```

### Handling Form Data in Action

```javascript
export async function action({ request, params }) {
  if (request.method === "POST") {
    const formData = await request.formData();
    const priority = formData.get("priority") === "on";

    const updated = await updateOrder(params.orderId, { priority });
    return updated;
  }
}
```

### No Page Reload

**Key difference from standard forms:**

```javascript
// Traditional form
<form method='POST' action='/update-order'>
  {/* Page reloads after submission */}
</form>

// Fetcher form
<fetcher.Form method='POST'>
  {/* Page stays same, data updates */}
</fetcher.Form>
```

### Using fetcher.submit()

**Programmatic submission without form:**

```javascript
function OrderPage() {
  const fetcher = useFetcher();

  function handlePriority() {
    // Submit without form
    fetcher.submit({ priority: true }, { method: "POST" });
  }

  return <button onClick={handlePriority}>Make Priority</button>;
}
```

### Multiple Fetchers

**Multiple independent requests:**

```javascript
function OrderPage() {
  const orderFetcher = useFetcher();
  const ratingFetcher = useFetcher();

  return (
    <div>
      {/* Update priority */}
      <orderFetcher.Form method='POST'>
        <button>Make Priority</button>
      </orderFetcher.Form>

      {/* Submit rating */}
      <ratingFetcher.Form method='POST' action='?/rate'>
        <select name='rating'>
          <option>Rate this order...</option>
        </select>
      </ratingFetcher.Form>
    </div>
  );
}
```

### Error Handling with Fetcher

```javascript
function OrderPage() {
  const fetcher = useFetcher();

  return (
    <div>
      {fetcher.state === "submitting" && <Loader />}

      {fetcher.data?.error && <Error>{fetcher.data.error}</Error>}

      <fetcher.Form method='POST'>
        <button>Update</button>
      </fetcher.Form>
    </div>
  );
}
```

### Return Data from Action

```javascript
export async function action({ request, params }) {
  try {
    const updated = await updateOrder(params.orderId, { priority: true });
    return updated; // Returned to fetcher.data
  } catch (error) {
    return { error: error.message };
  }
}
```

### Fetcher vs Dispatch

```javascript
// Redux approach: dispatch(updateOrderThunk(id))
// - Clear separation of concerns
// - Good for complex state

// Fetcher approach: fetcher.submit()
// - Direct action invocation
// - Simpler for one-off updates
// - Always up-to-date with server
```

### Real-World Use Cases

```javascript
// 1. Priority flag toggle
<fetcher.Form method='POST'>
  <button>Make Priority</button>
</fetcher.Form>

// 2. Order cancellation
<fetcher.Form method='DELETE'>
  <button>Cancel Order</button>
</fetcher.Form>

// 3. Rate order
<fetcher.Form method='POST' action='?/rate'>
  <select name='rating'>
    <option value='5'>⭐⭐⭐⭐⭐</option>
    <option value='4'>⭐⭐⭐⭐</option>
  </select>
</fetcher.Form>
```

### Loading Indicator Pattern

```javascript
const isLoading = fetcher.state === "submitting";

<button disabled={isLoading}>
  {isLoading ? (
    <>
      <Loader /> Updating...
    </>
  ) : (
    "Make Priority"
  )}
</button>;
```

### Next Steps

In the next and final lesson, you'll learn to **update data without navigation** more comprehensively with various HTTP methods and patterns.
