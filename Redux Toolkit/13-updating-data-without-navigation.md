# Updating Data Without Navigation

## Overview

This lesson covers various techniques for updating data on the server without navigating away from the current page. It expands on fetcher patterns and introduces different HTTP methods (POST, PUT, PATCH, DELETE) with Redux Toolkit integration.

- **What it does:** Provides comprehensive patterns for non-navigating updates using multiple HTTP methods
- **Problem it solves:** Enables rich interactions on detail pages without page reloads
- **Who it's for:** Pages with interactive data updates, forms, buttons, and state management
- **Main goal:** Understand all update patterns and when to use each

## Architecture / Pattern

### Update Methods Comparison

```
CREATE (POST)
  - New resource
  - /orders → POST
  - Creates and returns new entity

READ (GET)
  - Retrieve data
  - /orders/123 → loader
  - No update needed

UPDATE (PUT/PATCH)
  - Modify existing resource
  - PUT: Full replacement
  - PATCH: Partial update
  - /orders/123 → PUT/PATCH

DELETE (DELETE)
  - Remove resource
  - /orders/123 → DELETE
  - Resource removed from server
```

### Pattern Selection Flow

```
Need to update?
  ├─ Replace entire entity → PUT
  ├─ Update specific fields → PATCH
  ├─ Delete resource → DELETE
  └─ Create new resource → POST
```

## Application Flow

### Priority Update (PATCH Example)

1. User clicks "Make Priority"
2. `fetcher.Form` submits with method='POST'
3. Router action receives request
4. Action calls PATCH API endpoint
5. Server updates only `priority` field
6. Returns updated order
7. Component displays new state

### Order Cancellation (DELETE Example)

1. User clicks "Cancel Order"
2. `fetcher.Form` submits with method='DELETE'
3. Router action handles DELETE
4. Action calls DELETE API endpoint
5. Server removes order
6. Action either:
   - Redirects to orders list
   - Returns success message

### Bulk Actions (Multiple Updates)

1. User selects multiple items
2. Clicks "Update All"
3. Fetcher submits batch action
4. Server processes all updates
5. Returns success or detailed results

## Main Components / Setup

### Method 1: PATCH Update (Recommended for Partial Updates)

**Order.jsx with PATCH:**

```javascript
import { useFetcher, useLoaderData } from "react-router-dom";
import { formatCurrency } from "../../utils/helpers";

function Order() {
  const order = useLoaderData();
  const fetcher = useFetcher();
  const isUpdating = fetcher.state === "submitting";

  return (
    <div className='space-y-8'>
      <h2>Order #{order.id}</h2>

      {/* Current status */}
      <div className='flex justify-between'>
        <span>Status: {order.status}</span>
        <span
          className={order.priority ? "bg-red-500 px-3 py-1 text-white" : ""}
        >
          {order.priority ? "⏰ Priority" : "Regular"}
        </span>
      </div>

      {/* Priority update with PATCH */}
      {!order.priority && (
        <fetcher.Form method='POST'>
          <input type='hidden' name='_method' value='PATCH' />
          <input type='hidden' name='priority' value='true' />
          <button disabled={isUpdating}>
            {isUpdating ? "Updating..." : "Make This Order Priority"}
          </button>
        </fetcher.Form>
      )}

      {/* Display cart items */}
      <ul className='divide-y'>
        {order.cart.map((item) => (
          <li key={item.pizzaId} className='py-4'>
            <div className='flex justify-between'>
              <span>
                {item.quantity}× {item.name}
              </span>
              <span>{formatCurrency(item.totalPrice)}</span>
            </div>
          </li>
        ))}
      </ul>

      {/* Total */}
      <div className='border-t pt-4 text-lg font-bold'>
        Total: {formatCurrency(order.totalPrice)}
      </div>
    </div>
  );
}

export default Order;
```

### Method 2: DELETE Update (Cancellation)

**Order with Cancellation:**

```javascript
import { useFetcher, useLoaderData } from "react-router-dom";

function Order() {
  const order = useLoaderData();
  const fetcher = useFetcher();
  const isDeleting = fetcher.state === "submitting";

  // Show success message if deleted
  if (fetcher.data?.success) {
    return (
      <div className='bg-green-100 p-4'>
        <p>Order #{order.id} has been cancelled</p>
        <Link to='/orders'>View all orders</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Order details */}
      <h2>Order #{order.id}</h2>

      {order.status === "pending" && (
        <fetcher.Form method='DELETE'>
          <button
            disabled={isDeleting}
            className='bg-red-600 px-4 py-2 text-white'
          >
            {isDeleting ? "Cancelling..." : "Cancel This Order"}
          </button>
        </fetcher.Form>
      )}

      {fetcher.data?.error && <Error>{fetcher.data.error}</Error>}
    </div>
  );
}

export default Order;
```

### Method 3: POST for Complex Operations

**Creating related resources:**

```javascript
import { useFetcher } from "react-router-dom";

function OrderReview() {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  return (
    <fetcher.Form method='POST' action='?/review'>
      <textarea name='comment' placeholder='Share your feedback...' required />

      <select name='rating' required>
        <option value=''>Select rating</option>
        <option value='5'>⭐ Excellent</option>
        <option value='4'>⭐ Good</option>
        <option value='3'>⭐ Average</option>
        <option value='2'>⭐ Poor</option>
      </select>

      <button disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Review"}
      </button>
    </fetcher.Form>
  );
}

export default OrderReview;
```

### Router Actions for Each Method

**Complete router configuration:**

```javascript
// routes.jsx
import {
  updateOrder,
  cancelOrder,
  rateOrder,
} from "../../services/apiRestaurant";

// PATCH - Update priority
export async function orderAction({ request, params }) {
  if (request.method === "POST") {
    const data = Object.fromEntries(await request.formData());

    const updates = {
      priority: data.priority === "true",
    };

    try {
      const updated = await updateOrder(params.orderId, updates);
      return updated;
    } catch (error) {
      return { error: error.message };
    }
  }

  // DELETE - Cancel order
  if (request.method === "DELETE") {
    try {
      await cancelOrder(params.orderId);
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  return null;
}

// Review submission
export async function reviewAction({ request, params }) {
  if (request.method === "POST") {
    const data = Object.fromEntries(await request.formData());

    try {
      const review = await rateOrder(params.orderId, {
        rating: data.rating,
        comment: data.comment,
      });
      return { success: true, review };
    } catch (error) {
      return { error: error.message };
    }
  }

  return null;
}
```

### API Service Functions

**Handling different HTTP methods:**

```javascript
// services/apiRestaurant.js

const API_URL = "https://react-fast-pizza-api.onrender.com/api";

// PATCH - Update specific fields
export async function updateOrder(orderId, updateData) {
  const response = await fetch(`${API_URL}/orders/${orderId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updateData),
  });

  if (!response.ok) {
    throw new Error("Failed to update order");
  }

  return response.json();
}

// DELETE - Cancel order
export async function cancelOrder(orderId) {
  const response = await fetch(`${API_URL}/orders/${orderId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Could not cancel order");
  }

  return response.json();
}

// POST - Add review/rating
export async function rateOrder(orderId, ratingData) {
  const response = await fetch(`${API_URL}/orders/${orderId}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ratingData),
  });

  if (!response.ok) {
    throw new Error("Failed to submit review");
  }

  return response.json();
}
```

## Features

| Feature                | HTTP Method | Typical Action         |
| ---------------------- | ----------- | ---------------------- |
| **Partial Update**     | PATCH       | Update priority status |
| **Full Replacement**   | PUT         | Replace entire order   |
| **Resource Deletion**  | DELETE      | Cancel order           |
| **Data Creation**      | POST        | Submit review/rating   |
| **Fetcher Submission** | Various     | Non-navigating request |
| **Error Handling**     | All         | Return error state     |

## Hooks & Methods

| Method                            | Purpose                   | Example                |
| --------------------------------- | ------------------------- | ---------------------- |
| `fetcher.Form`                    | Submit without navigation | Wraps form element     |
| `method='POST'`                   | Trigger action            | In fetcher.Form        |
| `method='DELETE'`                 | Delete request            | Router action receives |
| `request.formData()`              | Get form data             | Object.fromEntries()   |
| `fetch(..., { method: 'PATCH' })` | Make PATCH request        | In service function    |

## Additional Concepts

### HTTP Methods Explained

**POST - Create or complex action**

```javascript
// Creates new resource or complex operation
POST /api/orders
Body: { pizza1, pizza2, ... }
Returns: { id, createdAt, ... }
```

**PATCH - Partial update**

```javascript
// Update only specified fields
PATCH /api/orders/123
Body: { priority: true }
Returns: { ...order, priority: true }
```

**PUT - Full replacement**

```javascript
// Replace entire resource
PUT /api/orders/123
Body: { customer, phone, address, cart, priority, ... }
Returns: { ...order, ...updates }
```

**DELETE - Remove resource**

```javascript
// Delete resource
DELETE /api/orders/123
Returns: { success: true } or nothing
```

### Form Data Conversion

```javascript
// From fetcher.Form
<input name='priority' value='true' />
<input name='rating' value='5' />

// In action handler
const data = Object.fromEntries(await request.formData());
// { priority: "true", rating: "5" }

// Convert as needed
const updates = {
  priority: data.priority === "true",  // string to boolean
  rating: parseInt(data.rating),      // string to number
};
```

### Optimistic UI

```javascript
// Show change immediately
const isPriority =
  order.priority || fetcher.formData?.get("priority") === "true";

<span className={isPriority ? "bg-red-500" : ""}>
  {isPriority ? "Priority" : "Regular"}
</span>;
```

### Error Boundaries in Actions

```javascript
export async function orderAction({ request, params }) {
  try {
    // API call
    const data = await updateOrder(params.orderId, updates);
    return data;
  } catch (error) {
    // Return error to component
    return { error: error.message };
  }
}

// In component
if (fetcher.data?.error) {
  return <Error>{fetcher.data.error}</Error>;
}
```

### Combining with Redux State

```javascript
function Order() {
  // Redux state
  const user = useSelector(getUsername);

  // Router data
  const order = useLoaderData();

  // Non-navigating update
  const fetcher = useFetcher();

  // Combine all three sources
  return (
    <div>
      <p>Placed by: {user}</p>
      <p>Order #{order.id}</p>

      <fetcher.Form method='POST'>
        <button>Update</button>
      </fetcher.Form>
    </div>
  );
}
```

### Validation on Client

```javascript
function OrderForm() {
  const fetcher = useFetcher();
  const [rating, setRating] = useState("");

  const isValid = rating !== "";

  return (
    <fetcher.Form method='POST'>
      <select
        name='rating'
        value={rating}
        onChange={(e) => setRating(e.target.value)}
        required
      >
        <option value=''>Select rating</option>
        <option value='5'>Excellent</option>
      </select>

      <button disabled={!isValid || fetcher.state === "submitting"}>
        Submit
      </button>
    </fetcher.Form>
  );
}
```

### Success Messaging

```javascript
// Show feedback after update
{
  fetcher.data?.success && (
    <div className='rounded bg-green-100 p-4'>
      ✓ Order updated successfully!
    </div>
  );
}

// Auto-dismiss after 3 seconds
useEffect(() => {
  if (!fetcher.data?.success) return;

  const timer = setTimeout(() => {
    setSuccess(false);
  }, 3000);

  return () => clearTimeout(timer);
}, [fetcher.data?.success]);
```

### Conditional Rendering Based on State

```javascript
function Order() {
  const order = useLoaderData();
  const fetcher = useFetcher();

  // Show different UI based on order state
  if (order.status === "completed") {
    return (
      <div>
        <p>✓ Your order has been completed</p>
        <RatingForm />
      </div>
    );
  }

  if (order.status === "cancelled") {
    return <p>This order has been cancelled</p>;
  }

  // Pending order
  return (
    <div>
      <p>Order is being prepared...</p>
      {order.status === "pending" && (
        <fetcher.Form method='DELETE'>
          <button>Cancel Order</button>
        </fetcher.Form>
      )}
    </div>
  );
}
```

### Multiple Fetchers in One Component

```javascript
function ComplexOrderPage() {
  const priorityFetcher = useFetcher();
  const reviewFetcher = useFetcher();
  const deleteFetcher = useFetcher();

  return (
    <div>
      {/* Three independent operations */}
      <priorityFetcher.Form method='POST'>
        <button>Make Priority</button>
      </priorityFetcher.Form>

      <reviewFetcher.Form method='POST' action='?/review'>
        <input name='rating' type='number' />
        <button>Submit Review</button>
      </reviewFetcher.Form>

      <deleteFetcher.Form method='DELETE'>
        <button>Cancel</button>
      </deleteFetcher.Form>
    </div>
  );
}
```

### Testing Update Flows

**Manual testing checklist:**

1. Update priority → verify server change
2. Cancel order → verify removal
3. Submit review → verify data saved
4. Error handling → simulate API failure
5. Optimistic UI → verify instant feedback
6. Loading states → verify disabled buttons

## Summary

This lesson covered:

- Different HTTP methods (POST, PATCH, PUT, DELETE)
- Using fetcher for non-navigating updates
- Router action handlers for each method
- Error handling and validation
- Optimistic UI and feedback
- Multiple fetchers in complex components

## Final Project Concepts Mastered

✓ Redux state management with Redux Toolkit
✓ Async operations with createAsyncThunk
✓ Cart and user state management
✓ React Router data fetching
✓ Non-navigating updates with useFetcher
✓ API integration and error handling
✓ Modern React patterns and best practices

You now have a complete understanding of managing state and data in a modern React application!
