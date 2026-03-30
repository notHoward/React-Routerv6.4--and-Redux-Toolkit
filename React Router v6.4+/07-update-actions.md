# React Router v6 Update Actions in Fast React Pizza

## Overview

The Fast React Pizza application demonstrates how to handle order updates using React Router v6 actions. The UpdateOrder component allows users to add priority to their existing orders, using useFetcher for background updates without navigation.

What it solves:

- Handle PATCH requests for updating resources
- Background updates without page navigation
- Optimistic UI updates
- Error handling for update operations
- Separate update logic from component state

Who it's for:

- React developers building CRUD applications with update functionality
- Teams wanting background operations with proper error handling

Main Goal:

- Allow users to update order priority with background form submission

## Architecture / Pattern

Pattern Used:

- useFetcher hook for background updates
- Action functions for PATCH operations
- Form component for update submissions
- Error handling and loading states
- Redux integration for state management

Folder Structure:

```
src/
├── features/
│   ├── order/
│   │   ├── Order.jsx
│   │   ├── UpdateOrder.jsx
├── services/
│   └── apiRestaurant.js
├── App.jsx
```

Key Idea:

- `useFetcher` enables background form submissions
- Action handles PATCH request to update order
- No navigation occurs during update
- Errors are handled gracefully
- UI updates optimistically

## Application Flow

1. User views order details
2. User clicks "Make Priority" button
3. Form submission sent via useFetcher (background)
4. Action function receives request
5. Action calls updateOrder API with orderId and priority
6. API updates order and returns new data
7. Action returns updated order data
8. Component re-renders with updated order
9. User sees priority status change

## Router Configuration

Purpose:

- Define action for order updates on the order route

Code:

```javascript
import { action as updateOrderAction } from "./features/order/UpdateOrder";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      // ... other routes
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
```

Explanation:

- `action: updateOrderAction` handles updates to existing orders
- Action receives request with form data
- Updates order via API and returns new data

## Components

### UpdateOrder

Purpose:

- Display priority update button
- Handle background form submission
- Show loading state during update

Code:

```javascript
import { useFetcher } from "react-router-dom";
import Button from "../../ui/Button";
import { updateOrder } from "../../services/apiRestaurant";

function UpdateOrder() {
  const fetcher = useFetcher();

  return (
    <fetcher.Form method='PATCH' className='text-right'>
      <Button type='primary'>Make Priority</Button>
    </fetcher.Form>
  );
}

export async function action({ params }) {
  const data = { priority: true };
  await updateOrder(params.orderId, data);
  return null;
}

export default UpdateOrder;
```

Explanation:

- `useFetcher` provides background submission capability
- `fetcher.Form` submits without navigation
- Action receives params with orderId
- Updates order priority via API
- Returns null (no redirect needed)

## Service Layer

### updateOrder Function

Purpose:

- Handle PATCH requests to update orders
- Send partial data for updates

Code:

```javascript
export async function updateOrder(id, updateObj) {
  const res = await fetch(`${API_URL}/order/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updateObj),
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) throw Error("Failed updating your order");

  const { data } = await res.json();
  return data;
}
```

Explanation:

- Uses PATCH method for partial updates
- Sends updateObj with priority: true
- Throws error if request fails
- Returns updated order data

## Hooks & Methods

- `useFetcher()`: Hook for background data fetching and form submission
- `fetcher.Form`: Form component that submits via fetcher
- `action({ params })`: Action function receives route params
- `params.orderId`: Extracts order ID from URL for update
