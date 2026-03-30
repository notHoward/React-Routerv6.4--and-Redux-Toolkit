# Writing Data With React Router "Actions"

## Overview

Master form submissions and data mutations using React Router actions. Learn to handle form data, perform API calls, and manage navigation after successful operations.

What it solves:

- Handle form submissions at route level
- Perform data mutations (create, update, delete)
- Manage form state and validation
- Navigate after successful operations
- Integrate with Redux for optimistic updates

Who it's for:

- React developers handling form submissions
- Teams building data-driven applications
- API consumers implementing CRUD operations
- Anyone learning modern form handling patterns

Main Goal:

- Implement data mutations with React Router actions

---

## 1. What Are Actions?

Actions handle form submissions and data mutations:

```javascript
// src/App.jsx

const router = createBrowserRouter([
  {
    path: "/order/new",
    element: <CreateOrder />,
    action: createOrderAction, // ← Handles form submission
  },
  {
    path: "/order/:orderId",
    element: <Order />,
    action: updateOrderAction, // ← Handles order updates
  },
]);
```

**Action responsibilities:**

- Process form data
- Validate input
- Make API calls
- Handle errors
- Navigate on success

---

## 2. Action Function Structure

Actions receive request and routing context:

```javascript
// src/features/order/CreateOrder.jsx

export async function action({ request, params }) {
  // 1. Extract form data
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  // 2. Validate and process
  const order = {
    ...data,
    cart: JSON.parse(data.cart),
    priority: data.priority === "true",
  };

  // 3. Make API call
  const newOrder = await createOrder(order);

  // 4. Navigate to result
  return redirect(`/order/${newOrder.id}`);
}
```

**Action parameters:**

- `request` - Form submission request
- `params` - Route parameters
- Other routing context

---

## 3. Form Data Extraction

Extract data from form submissions:

```javascript
export async function action({ request }) {
  const formData = await request.formData();

  // Convert to object
  const data = Object.fromEntries(formData);

  // Access specific fields
  const name = data.customerName;
  const email = data.email;
  const priority = data.priority === "on"; // checkbox

  return { name, email, priority };
}
```

**Form data types:**

- Text inputs → strings
- Checkboxes → "on" or undefined
- Selects → selected value
- Files → File objects

---

## 4. API Integration

Call APIs from actions:

```javascript
// src/services/apiRestaurant.js

export async function createOrder(orderData) {
  const res = await fetch(`${API_URL}/order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderData),
  });

  if (!res.ok) {
    throw new Error("Failed to create order");
  }

  const data = await res.json();
  return data;
}
```

**Action with API call:**

```javascript
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  try {
    const newOrder = await createOrder(data);
    return redirect(`/order/${newOrder.id}`);
  } catch (error) {
    return { error: error.message };
  }
}
```

---

## 5. Navigation After Actions

Use `redirect` for post-action navigation:

```javascript
import { redirect } from "react-router-dom";

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const newOrder = await createOrder(data);

  // Redirect to order details
  return redirect(`/order/${newOrder.id}`);
}
```

**Navigation patterns:**

- Redirect to created resource
- Redirect to list page
- Redirect to success page
- Stay on same page (return null)

---

## 6. Form Component Integration

Connect forms to actions:

```javascript
// src/features/order/CreateOrder.jsx

import { Form } from "react-router-dom";

function CreateOrder() {
  return (
    <div>
      <h2>Create New Order</h2>

      <Form method='POST'>
        {" "}
        {/* ← Uses action from route */}
        <div>
          <label>Name:</label>
          <input type='text' name='customerName' required />
        </div>
        <div>
          <label>Email:</label>
          <input type='email' name='email' required />
        </div>
        <button type='submit'>Create Order</button>
      </Form>
    </div>
  );
}
```

**Form features:**

- `method="POST"` triggers action
- Input `name` attributes map to form data
- Automatic form handling
- No manual event handlers needed

---

## 7. Action Results and useActionData

Return data from actions for component use:

```javascript
// Action returns validation errors
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const errors = {};

  if (!data.customerName) {
    errors.customerName = "Name is required";
  }

  if (!data.email) {
    errors.email = "Email is required";
  }

  if (Object.keys(errors).length > 0) {
    return errors; // ← Returned to component
  }

  const newOrder = await createOrder(data);
  return redirect(`/order/${newOrder.id}`);
}
```

**Access action data:**

```javascript
import { useActionData } from "react-router-dom";

function CreateOrder() {
  const actionData = useActionData(); // ← Get action return value

  return (
    <Form method='POST'>
      <input name='customerName' />
      {actionData?.customerName && (
        <span className='error'>{actionData.customerName}</span>
      )}

      <input name='email' />
      {actionData?.email && <span className='error'>{actionData.email}</span>}

      <button type='submit'>Create Order</button>
    </Form>
  );
}
```

---

## 8. Update Actions

Actions for updating existing data:

```javascript
// src/features/order/UpdateOrder.jsx

export async function action({ params }) {
  const data = { priority: true };

  await updateOrder(params.orderId, data);

  return null; // Stay on same page
}
```

**Update form:**

```javascript
function UpdateOrder() {
  return (
    <Form method='PATCH'>
      {" "}
      {/* ← PATCH for updates */}
      <button type='submit'>Make Priority</button>
    </Form>
  );
}
```

**API update function:**

```javascript
export async function updateOrder(id, updateData) {
  const res = await fetch(`${API_URL}/order/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updateData),
  });

  if (!res.ok) {
    throw new Error("Failed to update order");
  }

  return res.json();
}
```

---

## 9. Action Error Handling

Handle errors in actions:

```javascript
export async function action({ request }) {
  try {
    const formData = await request.formData();
    const data = Object.fromEntries(formData);

    const newOrder = await createOrder(data);
    return redirect(`/order/${newOrder.id}`);
  } catch (error) {
    // Return error data
    return { error: "Failed to create order. Please try again." };
  }
}
```

**Error display in component:**

```javascript
function CreateOrder() {
  const actionData = useActionData();

  return (
    <div>
      {actionData?.error && (
        <div className='error-banner'>{actionData.error}</div>
      )}

      <Form method='POST'>{/* form fields */}</Form>
    </div>
  );
}
```

---

## 10. Redux Integration

Combine actions with Redux state:

```javascript
// src/features/order/CreateOrder.jsx

import { useDispatch } from "react-redux";
import { clearCart } from "../cart/cartSlice";

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const newOrder = await createOrder(data);

  // Clear cart after successful order
  store.dispatch(clearCart());

  return redirect(`/order/${newOrder.id}`);
}
```

**Action with Redux:**

- Perform API mutations
- Update Redux state
- Navigate to result
- Handle errors appropriately

---

## 11. Action Loading States

Show loading during action execution:

```javascript
import { useNavigation } from "react-router-dom";

function CreateOrder() {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <Form method='POST'>
      <button disabled={isSubmitting}>
        {isSubmitting ? "Creating Order..." : "Create Order"}
      </button>
    </Form>
  );
}
```

**Navigation states during actions:**

- `"submitting"` - Action executing
- `"idle"` - Action complete

---

## 12. Advanced Action Patterns

**Conditional actions:**

```javascript
export async function action({ request }) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "save") {
    return saveDraft(formData);
  } else if (intent === "publish") {
    return publishPost(formData);
  }
}
```

**Multiple form actions:**

```javascript
function PostForm() {
  return (
    <div>
      <Form method='POST'>
        <input type='hidden' name='intent' value='save' />
        <button type='submit'>Save Draft</button>
      </Form>

      <Form method='POST'>
        <input type='hidden' name='intent' value='publish' />
        <button type='submit'>Publish</button>
      </Form>
    </div>
  );
}
```

**Action composition:**

```javascript
export async function action({ request, params }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  // Validate
  const errors = validateOrder(data);
  if (errors) return errors;

  // Create order
  const order = await createOrder(data);

  // Send confirmation email
  await sendConfirmationEmail(order);

  // Clear cart
  store.dispatch(clearCart());

  return redirect(`/order/${order.id}`);
}
```

Actions provide a powerful way to handle form submissions and data mutations in React Router applications, enabling clean separation of concerns and automatic navigation management.
