# React Router v6.4+ Implementation in Fast React Pizza

A comprehensive guide to React Router v6.4+ demonstrating modern routing patterns with loaders and actions. Learn to build single-page applications with data fetching, form handling, and robust error management.

## Table of Contents

### [01-a-new-way-of-implementing-routes.md](01-a-new-way-of-implementing-routes.md)

**A New Way Of Implementing Routes**

Learn React Router v6.4+'s modern routing with `createBrowserRouter`:

- Setting up declarative route configuration with nested routes
- Implementing loaders for data fetching and actions for form handling
- Migrating from traditional BrowserRouter to modern routing patterns
- Understanding route objects, error boundaries, and navigation

**Key Concepts:** createBrowserRouter, RouterProvider, route configuration, errorElement

---

### [02-building-the-app-layout.md](02-building-the-app-layout.md)

**Building the App Layout**

Master layout components and global navigation patterns:

- Creating reusable layout components with the `Outlet` for nested routing
- Managing global UI elements like headers, navigation, and cart overviews
- Integrating loading states during navigation with `useNavigation`
- Building responsive layouts with CSS Grid and shared components

**Key Concepts:** Outlet, layout routes, useNavigation, responsive design

---

### [03-fetching-data-with-react-router-loaders-pizza-menu.md](03-fetching-data-with-react-router-loaders-pizza-menu.md)

**Fetching Data With React Router "Loaders": Pizza Menu**

Master data fetching with React Router loaders:

- Implementing loader functions to fetch data before component rendering
- Using `useLoaderData` to access pre-fetched data in components
- Creating API service functions for menu data retrieval
- Eliminating loading states by fetching data at the route level

**Key Concepts:** loader functions, useLoaderData, API services, data fetching patterns

---

### [04-displaying-a-loading-indicator.md](04-displaying-a-loading-indicator.md)

**Displaying a Loading Indicator**

Create user-friendly loading experiences during navigation:

- Using `useNavigation` hook to detect and display loading states
- Building reusable loading components with proper styling
- Handling different navigation states (loading, submitting, idle)
- Implementing accessibility features and performance optimizations

**Key Concepts:** useNavigation, loading states, accessibility, performance

---

### [05-handling-errors-with-error-elements.md](05-handling-errors-with-error-elements.md)

**Handling Errors With Error Elements**

Implement robust error handling with React Router error boundaries:

- Setting up `errorElement` in routes to catch loader and action errors
- Using `useRouteError` to access and display error information
- Creating recovery options and user-friendly error messages
- Understanding error hierarchy and fallback patterns

**Key Concepts:** errorElement, useRouteError, error boundaries, error recovery

---

### [06-fetching-orders.md](06-fetching-orders.md)

**Fetching Orders**

Learn parameterized routing and dynamic data fetching:

- Creating dynamic routes with parameters (`/order/:orderId`)
- Implementing loaders that use URL parameters for data fetching
- Building order detail components with status and priority display
- Handling date formatting and delivery time calculations

**Key Concepts:** dynamic routes, params, parameterized loaders, URL-based data

---

### [07-writing-data-with-react-router-actions.md](07-writing-data-with-react-router-actions.md)

**Writing Data With React Router "Actions"**

Master form handling and data mutations with actions:

- Implementing action functions for form submissions and API calls
- Using `Form` components with proper method attributes
- Managing navigation with `redirect` after successful operations
- Integrating actions with Redux state management

**Key Concepts:** action functions, Form component, redirect, data mutations

---

### [08-error-handling-in-form-actions.md](08-error-handling-in-form-actions.md)

**Error Handling in Form Actions**

Implement comprehensive form validation and error handling:

- Returning validation errors from action functions to components
- Using `useActionData` to display field-specific and general errors
- Creating client-side and server-side validation patterns
- Building accessible forms with proper error states and recovery

**Key Concepts:** useActionData, form validation, error handling, accessibility

---

## Learning Path

Follow this step-by-step progression to master React Router v6.4+:

1. **Start Here:** [01-a-new-way-of-implementing-routes.md](01-a-new-way-of-implementing-routes.md)
   - Learn the foundation of modern React Router with `createBrowserRouter`

2. **Next:** [02-building-the-app-layout.md](02-building-the-app-layout.md)
   - Understand layout components and the `Outlet` for nested routing

3. **Next:** [03-fetching-data-with-react-router-loaders-pizza-menu.md](03-fetching-data-with-react-router-loaders-pizza-menu.md)
   - Master data fetching with loaders to eliminate loading states

4. **Next:** [04-displaying-a-loading-indicator.md](04-displaying-a-loading-indicator.md)
   - Add loading indicators for better user experience during navigation

5. **Next:** [05-handling-errors-with-error-elements.md](05-handling-errors-with-error-elements.md)
   - Implement error boundaries and recovery patterns

6. **Next:** [06-fetching-orders.md](06-fetching-orders.md)
   - Handle dynamic routes and parameterized data fetching

7. **Next:** [07-writing-data-with-react-router-actions.md](07-writing-data-with-react-router-actions.md)
   - Learn form handling and data mutations with actions

8. **Finally:** [08-error-handling-in-form-actions.md](08-error-handling-in-form-actions.md)
   - Complete your forms with comprehensive validation and error handling

---

## Quick Reference

| Lesson | Focus Area        | Key Features                                                | Main Hooks/APIs                         |
| ------ | ----------------- | ----------------------------------------------------------- | --------------------------------------- |
| 01     | Route Setup       | `createBrowserRouter`, nested routes, error boundaries      | `createBrowserRouter`, `RouterProvider` |
| 02     | Layout Components | `Outlet`, global navigation, responsive design              | `Outlet`, `useNavigation`               |
| 03     | Data Fetching     | Loaders, pre-render data fetching, API integration          | `loader`, `useLoaderData`               |
| 04     | Loading States    | Navigation indicators, user feedback, accessibility         | `useNavigation`                         |
| 05     | Error Handling    | Error boundaries, recovery patterns, user-friendly messages | `errorElement`, `useRouteError`         |
| 06     | Dynamic Routes    | URL parameters, parameterized loading, order details        | `params`, dynamic routes                |
| 07     | Form Actions      | Data mutations, form submissions, navigation                | `action`, `redirect`, `Form`            |
| 08     | Form Validation   | Error display, client/server validation, accessibility      | `useActionData`, validation             |

---

## Prerequisites

- React fundamentals
- JavaScript ES6+ features
- Basic understanding of APIs and async/await
- Familiarity with React hooks

## What You'll Learn

- Modern React Router patterns with v6.4+
- Data fetching without loading states
- Form handling with automatic validation
- Error boundaries and recovery
- Performance optimizations
- Accessibility best practices
- Integration with state management (Redux)

## Project Context

This documentation is based on the **Fast React Pizza** application, a complete e-commerce pizza ordering system that demonstrates real-world usage of React Router v6.4+ features including:

- Menu browsing with data fetching
- Shopping cart functionality
- Order creation and management
- User geolocation integration
- Form validation and error handling

Each lesson builds upon the previous one, creating a complete routing solution for modern React applications.
