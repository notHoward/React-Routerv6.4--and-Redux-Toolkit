# Error Handling in Form Actions

## Overview

Master error handling in React Router form actions. Learn to validate form data, display errors, and provide user-friendly feedback during form submissions.

What it solves:

- Validate form data on submission
- Display validation errors in forms
- Handle API errors gracefully
- Provide user feedback during submission
- Create robust form experiences

Who it's for:

- React developers building forms
- Teams implementing validation
- UX designers focusing on error states
- Anyone learning form error handling patterns

Main Goal:

- Implement comprehensive error handling in React Router actions

---

## 1. Action Error Patterns

Actions can return error data for form display:

```javascript
// src/features/order/CreateOrder.jsx

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const errors = {};

  // Validation
  if (!data.customerName?.trim()) {
    errors.customerName = "Customer name is required";
  }

  if (!data.phone?.trim()) {
    errors.phone = "Phone number is required";
  } else if (!isValidPhone(data.phone)) {
    errors.phone = "Please enter a valid phone number";
  }

  // Return errors if any
  if (Object.keys(errors).length > 0) {
    return errors;
  }

  // Process order
  const newOrder = await createOrder(data);
  return redirect(`/order/${newOrder.id}`);
}
```

**Error return pattern:**

- Return object with field-specific errors
- Errors map to form field names
- Component displays errors via `useActionData`

---

## 2. Displaying Action Errors

Use `useActionData` to access action errors:

```javascript
// src/features/order/CreateOrder.jsx

import { useActionData, Form } from "react-router-dom";

function CreateOrder() {
  const formErrors = useActionData(); // ← Get errors from action

  return (
    <div className='order-form'>
      <h2>Ready to order? Let's go!</h2>

      <Form method='POST'>
        <div className='form-group'>
          <label>First Name</label>
          <input type='text' name='customerName' defaultValue='' />
          {formErrors?.customerName && (
            <span className='error'>{formErrors.customerName}</span>
          )}
        </div>

        <div className='form-group'>
          <label>Phone Number</label>
          <input type='tel' name='phone' defaultValue='' />
          {formErrors?.phone && (
            <span className='error'>{formErrors.phone}</span>
          )}
        </div>

        <button type='submit'>Order now</button>
      </Form>
    </div>
  );
}
```

**Error display features:**

- Field-specific error messages
- Conditional rendering
- Consistent error styling
- Clear error association

---

## 3. Validation Functions

Create reusable validation logic:

```javascript
// src/utils/validation.js

export function isValidPhone(str) {
  const phoneRegex =
    /^\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/;
  return phoneRegex.test(str);
}

export function validateOrder(data) {
  const errors = {};

  if (!data.customerName?.trim()) {
    errors.customerName = "Name is required";
  }

  if (!data.phone?.trim()) {
    errors.phone = "Phone number is required";
  } else if (!isValidPhone(data.phone)) {
    errors.phone = "Please enter a valid phone number";
  }

  if (!data.address?.trim()) {
    errors.address = "Address is required";
  }

  return Object.keys(errors).length > 0 ? errors : null;
}
```

**Validation types:**

- Required field validation
- Format validation (email, phone, etc.)
- Length validation
- Custom business rules

---

## 4. Action Error Handling

Handle API errors in actions:

```javascript
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  // Client-side validation
  const validationErrors = validateOrder(data);
  if (validationErrors) {
    return validationErrors;
  }

  try {
    const newOrder = await createOrder(data);
    return redirect(`/order/${newOrder.id}`);
  } catch (error) {
    // API error handling
    if (error.message.includes("network")) {
      return { general: "Network error. Please check your connection." };
    }

    if (error.status === 400) {
      return { general: "Invalid order data. Please check your information." };
    }

    return { general: "Failed to create order. Please try again." };
  }
}
```

**Error handling strategies:**

- Client-side validation first
- API error categorization
- User-friendly error messages
- Fallback generic errors

---

## 5. General Error Display

Display non-field-specific errors:

```javascript
function CreateOrder() {
  const formErrors = useActionData();

  return (
    <Form method='POST'>
      {formErrors?.general && (
        <div className='error-banner'>{formErrors.general}</div>
      )}

      {/* Form fields with field-specific errors */}
    </Form>
  );
}
```

**General error scenarios:**

- Network failures
- Server errors
- Authentication issues
- Rate limiting

---

## 6. Form State Management

Preserve form data on errors:

```javascript
function CreateOrder() {
  const formErrors = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <Form method='POST'>
      <input
        name='customerName'
        defaultValue='' // React Router preserves form data
        disabled={isSubmitting}
      />

      <button type='submit' disabled={isSubmitting}>
        {isSubmitting ? "Creating order..." : "Order now"}
      </button>
    </Form>
  );
}
```

**Form state features:**

- React Router preserves form data on errors
- Disable inputs during submission
- Show loading text on submit button

---

## 7. Complex Validation

Handle complex validation scenarios:

```javascript
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const errors = {};

  // Cart validation
  const cart = JSON.parse(data.cart || "[]");
  if (cart.length === 0) {
    errors.cart = "Your cart is empty";
  }

  // Priority validation
  const priority = data.priority === "true";
  const totalPrice = calculateTotal(cart, priority);

  if (totalPrice < 10) {
    errors.general = "Minimum order is $10";
  }

  // Address validation with geocoding
  try {
    const addressData = await getAddress(data.address);
    if (!addressData) {
      errors.address = "Please enter a valid address";
    }
  } catch {
    errors.address = "Address validation failed";
  }

  if (Object.keys(errors).length > 0) {
    return errors;
  }

  const newOrder = await createOrder({ ...data, cart, priority });
  return redirect(`/order/${newOrder.id}`);
}
```

**Advanced validation:**

- Cart state validation
- Business rule validation
- External API validation
- Cross-field validation

---

## 8. Error Recovery

Provide ways to recover from errors:

```javascript
function CreateOrder() {
  const formErrors = useActionData();

  return (
    <div>
      {formErrors?.cart && (
        <div className='error-with-action'>
          <span>{formErrors.cart}</span>
          <Link to='/menu' className='btn-link'>
            Add items to cart
          </Link>
        </div>
      )}

      {formErrors?.address && (
        <div className='error-with-help'>
          <span>{formErrors.address}</span>
          <button
            type='button'
            onClick={() => requestLocation()}
            className='btn-link'
          >
            Use current location
          </button>
        </div>
      )}
    </div>
  );
}
```

**Recovery patterns:**

- Link to fix the issue
- Provide alternative actions
- Show helpful suggestions
- Auto-fix where possible

---

## 9. Testing Error Scenarios

Test different error conditions:

```javascript
// Test validation errors
const testData = {
  customerName: "",
  phone: "invalid",
  address: "",
};

const errors = await submitForm(testData);
expect(errors.customerName).toBe("Name is required");
expect(errors.phone).toBe("Please enter a valid phone number");

// Test API errors
mockApiError(500);
const apiErrors = await submitForm(validData);
expect(apiErrors.general).toContain("Failed to create");
```

**Test coverage:**

- Field validation
- API error handling
- Network failures
- Edge cases

---

## 10. Accessibility

Make error handling accessible:

```javascript
function CreateOrder() {
  const formErrors = useActionData();

  return (
    <Form method='POST' noValidate>
      <div role='group' aria-labelledby='name-label'>
        <label id='name-label'>First Name</label>
        <input
          name='customerName'
          aria-describedby={formErrors?.customerName ? "name-error" : undefined}
          aria-invalid={!!formErrors?.customerName}
        />
        {formErrors?.customerName && (
          <span id='name-error' role='alert' className='error'>
            {formErrors.customerName}
          </span>
        )}
      </div>
    </Form>
  );
}
```

**Accessibility features:**

- `aria-invalid` for error states
- `aria-describedby` linking errors
- `role="alert"` for dynamic errors
- Screen reader announcements

---

## 11. Best Practices

- Validate on client before API calls
- Provide specific, actionable error messages
- Preserve form data on validation errors
- Handle all error scenarios gracefully
- Test error flows thoroughly
- Make errors accessible
- Use consistent error styling

---

## 12. Advanced Error Patterns

**Progressive enhancement:**

```javascript
export async function action({ request }) {
  // Client validation (runs immediately)
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const clientErrors = validateClient(data);
  if (clientErrors) return clientErrors;

  // Server validation (after submission)
  try {
    const result = await submitToServer(data);
    return redirect("/success");
  } catch (serverError) {
    return { server: serverError.message };
  }
}
```

**Error aggregation:**

```javascript
function combineErrors(...errorSources) {
  return errorSources.reduce(
    (combined, errors) => ({
      ...combined,
      ...errors,
    }),
    {},
  );
}

export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const validationErrors = validate(data);
  const apiErrors = await callApi(data);

  return combineErrors(validationErrors, apiErrors);
}
```

**Error boundaries for forms:**

```javascript
function FormErrorBoundary() {
  const error = useRouteError();

  if (error?.status === 422) {
    return <ValidationError error={error} />;
  }

  return <GenericError error={error} />;
}
```

Comprehensive error handling in form actions ensures users receive clear feedback and can successfully complete their interactions.
