# Fetching Orders

## Overview

Learn to fetch dynamic data using route parameters. Master parameterized loaders and URL-based data fetching in React Router.

What it solves:

- Fetch data based on URL parameters
- Handle dynamic routes like `/order/123`
- Load order details on navigation
- Manage parameter-based API calls
- Create data-driven route components

Who it's for:

- React developers building detail pages
- Teams implementing dynamic content
- API consumers with parameterized endpoints
- Anyone learning dynamic routing patterns

Main Goal:

- Implement parameterized data fetching with React Router loaders

---

## 1. Dynamic Routes with Parameters

Routes can include dynamic segments:

```javascript
// src/App.jsx

const router = createBrowserRouter([
  {
    path: "/order/:orderId", // ← Dynamic parameter
    element: <Order />,
    loader: orderLoader,
    errorElement: <Error />,
  },
]);
```

**URL examples:**

- `/order/123` → `orderId = "123"`
- `/order/abc-456` → `orderId = "abc-456"`
- `/order/new-order` → `orderId = "new-order"`

---

## 2. Accessing Route Parameters

Loader functions receive route parameters:

```javascript
// src/features/order/Order.jsx

export async function loader({ params }) {
  const order = await getOrder(params.orderId); // ← Access orderId
  return order;
}
```

**Loader parameters:**

- `params` - Route parameters object
- `request` - Request object (for query params)
- Other routing context

---

## 3. API Function for Orders

Create order fetching service:

```javascript
// src/services/apiRestaurant.js

export async function getOrder(id) {
  const res = await fetch(`${API_URL}/order/${id}`);

  if (!res.ok) {
    throw new Error(`Failed to fetch order ${id}`);
  }

  const data = await res.json();
  return data;
}
```

**Order data structure:**

```javascript
{
  id: "123",
  status: "delivered",
  priority: false,
  priorityPrice: 0,
  orderPrice: 32.50,
  estimatedDelivery: "2023-12-25T12:00:00Z",
  cart: [
    {
      pizzaId: 1,
      name: "Margherita",
      quantity: 2,
      unitPrice: 12,
      totalPrice: 24
    }
  ]
}
```

---

## 4. Using Loader Data in Components

Access order data with `useLoaderData`:

```javascript
// src/features/order/Order.jsx

import { useLoaderData } from "react-router-dom";

function Order() {
  const order = useLoaderData(); // ← Order data from loader

  return (
    <div className='order'>
      <h2>Order #{order.id}</h2>
      <p>Status: {order.status}</p>
      <p>Total: ${order.orderPrice}</p>

      <div className='order-items'>
        {order.cart.map((item) => (
          <OrderItem key={item.pizzaId} item={item} />
        ))}
      </div>
    </div>
  );
}
```

**Data availability:**

- Order data ready on component mount
- No loading states needed
- Type-safe data access

---

## 5. Order Item Component

Display individual order items:

```javascript
// src/features/order/OrderItem.jsx

function OrderItem({ item }) {
  return (
    <div className='order-item'>
      <div className='item-info'>
        <h3>{item.name}</h3>
        <p>Quantity: {item.quantity}</p>
        <p>@ ${item.unitPrice} each</p>
      </div>
      <div className='item-total'>${item.totalPrice}</div>
    </div>
  );
}
```

**Item display features:**

- Item name and quantity
- Unit price and total
- Consistent styling

---

## 6. Order Status and Priority

Display order status with styling:

```javascript
function Order() {
  const order = useLoaderData();

  return (
    <div className='order'>
      <div className='order-header'>
        <h2>Order #{order.id}</h2>

        <div className='order-status'>
          {order.priority && <span className='priority-badge'>Priority</span>}
          <span className={`status-badge status-${order.status}`}>
            {order.status} order
          </span>
        </div>
      </div>

      {/* Order details */}
    </div>
  );
}
```

**Status types:**

- `preparing` - Order being prepared
- `delivered` - Order completed
- `cancelled` - Order cancelled

---

## 7. Date Formatting

Format delivery dates:

```javascript
// src/features/order/Order.jsx

import { formatDate } from "../../utils/helpers";

function Order() {
  const order = useLoaderData();

  const deliveryDate = formatDate(order.estimatedDelivery);

  return (
    <div>
      <p>Estimated delivery: {deliveryDate}</p>
    </div>
  );
}
```

**Helper function:**

```javascript
// src/utils/helpers.js

export function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
```

---

## 8. Order Calculations

Calculate delivery time remaining:

```javascript
// src/utils/helpers.js

export function calcMinutesLeft(dateString) {
  const deliveryDate = new Date(dateString);
  const now = new Date();
  const diffMs = deliveryDate - now;
  const diffMin = Math.round(diffMs / (1000 * 60));

  return diffMin;
}
```

**Usage in component:**

```javascript
function Order() {
  const order = useLoaderData();
  const minutesLeft = calcMinutesLeft(order.estimatedDelivery);

  return (
    <div>
      {minutesLeft > 0 ? (
        <p>Arriving in {minutesLeft} minutes</p>
      ) : (
        <p>Order should have arrived</p>
      )}
    </div>
  );
}
```

---

## 9. Error Handling for Orders

Handle order not found errors:

```javascript
export async function loader({ params }) {
  try {
    const order = await getOrder(params.orderId);
    return order;
  } catch (error) {
    if (error.message.includes("404")) {
      throw new Response("Order not found", {
        status: 404,
        statusText: "Not Found",
      });
    }
    throw error;
  }
}
```

**Error scenarios:**

- Order doesn't exist (404)
- Network errors
- Server errors
- Invalid order ID format

---

## 10. Navigation to Orders

Link to order details:

```javascript
// src/features/order/CreateOrder.jsx

import { redirect } from "react-router-dom";

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const newOrder = await createOrder(data);

  // Redirect to order details
  return redirect(`/order/${newOrder.id}`);
}
```

**Navigation flow:**

1. User submits order form
2. Action creates order
3. Redirect to `/order/{id}`
4. Loader fetches order data
5. Order component renders

---

## 11. Advanced Parameter Patterns

**Multiple parameters:**

```javascript
{
  path: "/user/:userId/order/:orderId",
  element: <UserOrder />,
  loader: userOrderLoader,
}
```

**Optional parameters:**

```javascript
{
  path: "/orders/:status?",  // status is optional
  element: <OrderList />,
  loader: orderListLoader,
}
```

**Query parameters:**

```javascript
export async function loader({ request }) {
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const sort = url.searchParams.get("sort");

  return getOrders({ status, sort });
}
```

---

## 12. Testing Parameterized Routes

Test with different parameter values:

```javascript
// Test valid order ID
navigate("/order/123");

// Test invalid order ID
navigate("/order/invalid");

// Test non-existent order
navigate("/order/999999");
```

**Test scenarios:**

- Valid order IDs
- Invalid formats
- Non-existent orders
- Network failures

---

## 13. Performance Considerations

**Loader optimization:**

```javascript
export async function loader({ params }) {
  // Cache order data if needed
  const cacheKey = `order-${params.orderId}`;

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const order = await getOrder(params.orderId);
  cache.set(cacheKey, order);

  return order;
}
```

**Preloading:**

```javascript
function OrderLink({ orderId }) {
  return (
    <Link to={`/order/${orderId}`} onMouseEnter={() => preloadOrder(orderId)}>
      View Order
    </Link>
  );
}
```

Parameterized loaders enable dynamic, data-driven routing where the URL determines what data to fetch and display.
