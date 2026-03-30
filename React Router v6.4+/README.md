# React Router v6.4+ in Fast React Pizza

A comprehensive guide to React Router v6.4+ features used in the Fast React Pizza application. This project demonstrates a complete pizza ordering system with routing, data loading, error handling, form actions, and state management with Redux Toolkit.

## Table of Contents

### [01-react-router-setup.md](01-react-router-setup.md)

**Basic Router Setup and Nested Routes**

Learn the fundamentals of React Router v6 setup in a real pizza ordering app:

- Creating routes with `createBrowserRouter`
- Nested routing with AppLayout as parent wrapper
- Outlet component for rendering child routes
- Error boundaries for robust error handling
- Basic application flow and routing structure

**Key Concepts:** Router configuration, nested routes, Outlet component, error boundaries

---

### [02-loader.md](02-loader.md)

**Data Loading with Route Loaders**

Understand how to fetch data before rendering routes in the pizza menu:

- Loader functions to prefetch menu data
- useLoaderData() hook to access fetched data
- Data fetching before component render
- Error handling in loaders

**Key Concepts:** Loader functions, useLoaderData(), async data fetching, error handling

---

### [03-loading-indicator.md](03-loading-indicator.md)

**Display Loading Indicator During Navigation**

Improve user experience by showing loading feedback during route transitions:

- useNavigation() hook to track routing state
- Conditional Loader component display
- Show feedback while data is being fetched
- Detect "loading" state during transitions

**Key Concepts:** useNavigation(), loading states, UI feedback

---

### [04-error-handling.md](04-error-handling.md)

**Error Boundaries and Error Handling**

Handle errors gracefully in the pizza ordering app:

- Global and route-specific error boundaries
- useRouteError() hook for error details
- Error recovery with navigation
- Preventing app crashes

**Key Concepts:** errorElement, useRouteError(), error boundaries, error recovery

---

### [05-data-fetching.md](05-data-fetching.md)

**Dynamic Data Fetching with Route Parameters**

Fetch order details based on dynamic route parameters:

- Dynamic routes with :orderId parameter
- Loader functions accessing route params
- Fetching specific order data
- Displaying dynamic content

**Key Concepts:** Dynamic routes, route params, parametrized data loading

---

### [06-form-actions.md](06-form-actions.md)

**Form Submissions with Validation and Actions**

Handle form submissions with server-side validation:

- React Router Form component
- Action functions for form handling
- Form validation with error display
- useActionData() for validation errors
- Redirect on successful submission

**Key Concepts:** Form actions, validation, useActionData(), redirect

---

### [07-update-actions.md](07-update-actions.md)

**Update Actions for Order Modification**

Handle order updates like priority changes:

- Action functions for PATCH requests
- useFetcher for background updates
- Optimistic UI updates
- Error handling in update actions

**Key Concepts:** Update actions, useFetcher, background updates

---

## Learning Path

Follow the files in order for a complete understanding:

1. **Start Here:** [01-react-router-setup.md](01-react-router-setup.md)
   - Build your router foundation

2. **Next:** [02-loader.md](02-loader.md)
   - Learn to load data before rendering

3. **Then:** [03-loading-indicator.md](03-loading-indicator.md)
   - Add loading state feedback

4. **Continue:** [04-error-handling.md](04-error-handling.md)
   - Handle errors gracefully

5. **Advanced:** [05-data-fetching.md](05-data-fetching.md)
   - Fetch dynamic data with parameters

6. **Complete:** [06-form-actions.md](06-form-actions.md)
   - Handle form submissions and validation

7. **Master:** [07-update-actions.md](07-update-actions.md)
   - Perform background updates with useFetcher

## Quick Reference

| File | Focus          | Main Hooks/APIs                         |
| ---- | -------------- | --------------------------------------- |
| 01   | Router setup   | `createBrowserRouter`, `Outlet`         |
| 02   | Data loading   | `loader()`, `useLoaderData()`           |
| 03   | Loading state  | `useNavigation()`                       |
| 04   | Error handling | `errorElement`, `useRouteError()`       |
| 05   | Dynamic data   | Route params, service layer             |
| 06   | Form actions   | `<Form>`, `action()`, `useActionData()` |
| 07   | Update actions | `useFetcher()`, action functions        |

```

## Key Concepts by File

### File 01: Router Setup

- Application structure with nested routes
- AppLayout as root element containing all pages
- Outlet for rendering child routes

### File 02: Loaders

- Fetch data before component renders
- Avoid rendering incomplete data
- Cleaner separation of concerns

### File 03: Loading Indicator

- Show feedback during navigation
- Improve perceived performance
- Better user experience

### File 04: Error Handling

- Catch and display errors
- Prevent white screen of death
- Allow users to recover gracefully

### File 05: Dynamic Fetching

- URL parameters for dynamic routes
- Fetch specific resources
- Data formatting and transformation

### File 06: Form Actions

- Handle form submissions server-side
- Validate user input
- Display field-specific errors
- Redirect on success

### File 07: Update Actions

- Background updates without navigation
- useFetcher for non-blocking mutations
- Optimistic UI updates
- Handle update errors gracefully
