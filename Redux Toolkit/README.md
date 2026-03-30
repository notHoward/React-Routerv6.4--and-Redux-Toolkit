# Redux Toolkit Complete Guide

A comprehensive learning resource for **Redux Toolkit** fundamentals demonstrating state management patterns, async operations, and data fetching in a React pizza ordering application. Beginner-friendly explanations with practical examples.

## Table of Contents

### [01-modeling-user-state.md](01-modeling-user-state.md)

**Modeling the "User" State With Redux Toolkit**

Learn how to set up Redux Toolkit and create your first slice to manage user information. This lesson introduces how to structure Redux state for user profile data, eliminating prop drilling.

- What Redux slices are and how they work
- Creating initial state with user information
- Auto-generating actions from slice reducers
- Setting up the Redux store with multiple slices
- Why global state is better than prop drilling

**Key Concepts:** `createSlice`, `configureStore`, Initial State, Reducers, Actions

---

### [02-reading-updating-user-state.md](02-reading-updating-user-state.md)

**Reading and Updating the User State**

Master the two essential hooks for Redux integration: `useSelector` to read state and `useDispatch` to update it. Learn how components interact with the Redux store efficiently.

- Using `useSelector()` hook to subscribe to state changes
- Using `useDispatch()` hook to send actions
- Writing reusable selector functions
- Understanding when components re-render
- Avoiding common selector performance pitfalls

**Key Concepts:** `useSelector`, `useDispatch`, Selectors, Action Creators, Reactivity

---

### [03-modeling-cart-state.md](03-modeling-cart-state.md)

**Modeling the "Cart" State**

Create a Redux slice for managing shopping cart items including quantities and prices. Learn to model complex state with arrays and calculate derived values like totals and item counts.

- Designing cart state structure with arrays
- Implementing reducers for add, delete, increase, decrease
- Creating computed selectors for cart totals
- Using optional chaining and nullish coalescing
- Working with nested state updates using Immer

**Key Concepts:** Nested State, Array Operations, Selectors, `reduce()`, Immer Mutations

---

### [04-adding-menu-items-to-cart.md](04-adding-menu-items-to-cart.md)

**Adding Menu Items to the Cart**

Implement the practical logic for adding pizzas from the menu to the shopping cart, handling duplicate items intelligently by increasing quantity instead of creating duplicates.

- Checking if an item already exists in cart
- Dispatching different actions based on conditions
- Creating proper cart item objects with all properties
- Building reusable quantity update components
- Preventing duplicate entries in cart

**Key Concepts:** Conditional Dispatching, Item Detection, Data Structures, Reusable Components

---

### [05-building-cart-overview-selectors.md](05-building-cart-overview-selectors.md)

**Building the Cart Overview With Redux Selectors**

Learn to write efficient selectors that compute cart totals and aggregate data for display throughout the application. Understand selector memoization for performance.

- Creating simple and computed selectors
- Using `reduce()` to calculate totals
- Displaying cart summary in header/navbar
- Optimizing selector performance
- Writing selectors that don't cause unnecessary re-renders

**Key Concepts:** Computed Selectors, `reduce()`, Performance Optimization, Selector Patterns

---

### [06-building-cart-page.md](06-building-cart-page.md)

**Building the Cart Page**

Create a complete cart management interface that displays all items with the ability to update quantities and delete items. Integrate all cart Redux operations into a cohesive page.

- Displaying cart items in a list
- Creating quantity control components
- Implementing item deletion
- Showing cart summary and totals
- Handling empty cart state
- Building the complete order flow

**Key Concepts:** Component Hierarchy, List Rendering, Conditional UI, Empty States

---

### [07-deleting-cart-items.md](07-deleting-cart-items.md)

**Deleting Cart Items**

Master item deletion from the cart including the delete reducer logic and cascading deletion when quantity reaches zero. Implement the delete button and auto-deletion patterns.

- Using `filter()` to remove items from arrays
- Implementing manual delete buttons
- Auto-deleting items when quantity reaches zero
- Calling other reducers from within a reducer
- Ensuring immutable state updates

**Key Concepts:** `filter()` Method, Cascading Actions, Reducer Composition, Edge Cases

---

### [08-updating-cart-quantities.md](08-updating-cart-quantities.md)

**Updating Cart Quantities**

Implement increment and decrement operations for cart items with automatic price recalculation. Learn to handle nested state updates efficiently while maintaining consistency.

- Incrementing and decrementing quantities
- Recalculating totals after quantity changes
- Auto-deletion when quantity reaches zero
- Creating reusable +/- button components
- Preventing negative quantities

**Key Concepts:** Nested Updates, Price Consistency, Reusable Components, Auto-deletion

---

### [09-using-cart-for-new-orders.md](09-using-cart-for-new-orders.md)

**Using the Cart for New Orders**

Integrate Redux cart state with order creation, reading cart items for order submission and clearing the cart after successful order placement.

- Reading cart in order form
- Calculating final price with surcharges
- Displaying order preview
- Submitting cart data with order
- Clearing cart after order creation
- Accessing Redux state in router actions

**Key Concepts:** State Integration, Form Submission, State Clearing, Router Actions

---

### [10-redux-thunks-async-thunk.md](10-redux-thunks-async-thunk.md)

**Redux Thunks With createAsyncThunk**

Learn to handle asynchronous operations in Redux with `createAsyncThunk`. Manage loading, success, and error states for API calls, fetching order data, and geolocation.

- Creating async thunks with `createAsyncThunk`
- Understanding thunk lifecycle (pending, fulfilled, rejected)
- Using `extraReducers` to handle async actions
- Managing loading and error states
- Chaining multiple async operations
- Error handling with `rejectWithValue`

**Key Concepts:** Async Operations, Thunks, Loading States, Promise Handling, Error Management

---

### [11-integrating-geolocation.md](11-integrating-geolocation.md)

**Integrating Geolocation**

Build complete geolocation integration that requests user permission, fetches location coordinates, and uses reverse geocoding to get a readable address.

- Using browser Geolocation API
- Requesting user location permission
- Converting callbacks to Promises
- Integrating with async thunks
- Using Nominatim reverse geocoding service
- Formatting addresses for display
- Handling permission denials gracefully

**Key Concepts:** Browser APIs, Geolocation, Geocoding, Permission Handling, Fallbacks

---

### [12-fetching-data-without-navigation-useFetcher.md](12-fetching-data-without-navigation-useFetcher.md)

**Fetching Data Without Navigation: useFetcher**

Master React Router's `useFetcher` hook to fetch data and trigger server actions while staying on the current page, enabling seamless updates.

- Using `useFetcher()` for non-navigating requests
- Understanding fetcher states (idle, submitting, loading)
- Building forms with `fetcher.Form`
- Displaying loading indicators during submission
- Handling fetcher responses and data
- Multiple independent fetchers
- Optimistic UI updates

**Key Concepts:** `useFetcher`, Non-navigating Updates, Fetcher States, Server Actions

---

### [13-updating-data-without-navigation.md](13-updating-data-without-navigation.md)

**Updating Data Without Navigation**

Learn comprehensive update patterns for various scenarios using different HTTP methods (POST, PATCH, PUT, DELETE) without page navigation.

- Using PATCH for partial updates
- Using DELETE for resource deletion
- Using PUT for full replacement
- Handling form data in router actions
- API service functions for each method
- Error handling and validation
- Conditional rendering based on update state
- Multiple independent updates in one component

**Key Concepts:** HTTP Methods, Router Actions, Error Handling, Complex Updates, Validation

---

## Learning Path

Follow this step-by-step path to master Redux Toolkit in context:

### Phase 1: Redux Fundamentals (Lessons 1-3)

**Foundation Building**

1. **Start Here:** [01-modeling-user-state.md](01-modeling-user-state.md)
   - Set up your first Redux Toolkit slice
   - Understand the core concepts and architecture
   - Learn how to structure application state

2. **Next:** [02-reading-updating-user-state.md](02-reading-updating-user-state.md)
   - Connect components to Redux with hooks
   - Master reading and writing to state
   - Practice selector patterns early

3. **Complete:** [03-modeling-cart-state.md](03-modeling-cart-state.md)
   - Build more complex state structure
   - Handle arrays and nested updates
   - Write calculated selectors

### Phase 2: Cart Management (Lessons 4-8)

**Real-World Features**

4. **Continue:** [04-adding-menu-items-to-cart.md](04-adding-menu-items-to-cart.md)
   - Implement intelligent add-to-cart logic
   - Handle existing items and duplicates
   - Create reusable components

5. **Progress:** [05-building-cart-overview-selectors.md](05-building-cart-overview-selectors.md)
   - Write efficient selectors
   - Calculate totals without re-computing
   - Display data throughout the app

6. **Build:** [06-building-cart-page.md](06-building-cart-page.md)
   - Create full-featured cart interface
   - Manage multiple operations
   - Handle edge cases

7. **Extend:** [07-deleting-cart-items.md](07-deleting-cart-items.md)
   - Implement deletion properly
   - Handle cascading actions
   - Clean up state effectively

8. **Master:** [08-updating-cart-quantities.md](08-updating-cart-quantities.md)
   - Implement +/- controls
   - Maintain data consistency
   - Handle auto-deletion

### Phase 3: Orders and Async (Lessons 9-11)

**Advanced Patterns**

9. **Prepare:** [09-using-cart-for-new-orders.md](09-using-cart-for-new-orders.md)
   - Integrate all cart features
   - Submit to server
   - Clear state after actions

10. **Master Async:** [10-redux-thunks-async-thunk.md](10-redux-thunks-async-thunk.md)
    - Handle async operations
    - Manage loading states
    - Deal with errors and promises

11. **Integrate APIs:** [11-integrating-geolocation.md](11-integrating-geolocation.md)
    - Build real-world features
    - Handle user permissions
    - Combine multiple APIs

### Phase 4: Advanced Updates (Lessons 12-13)

**Production-Ready Patterns**

12. **Learn Smart Updates:** [12-fetching-data-without-navigation-useFetcher.md](12-fetching-data-without-navigation-useFetcher.md)
    - Update without page changes
    - Understand React Router integration
    - Enhance user experience

13. **Complete Journey:** [13-updating-data-without-navigation.md](13-updating-data-without-navigation.md)
    - Master all update patterns
    - Handle complex scenarios
    - Build production apps

---

## Quick Reference

| File | Focus                 | Main Concepts                  | Difficulty   |
| ---- | --------------------- | ------------------------------ | ------------ |
| 01   | Redux Setup           | Slices, Store, Initial State   | Beginner     |
| 02   | Component Integration | Hooks, Selectors, Actions      | Beginner     |
| 03   | Complex State         | Arrays, Nested State, Reducers | Beginner     |
| 04   | Smart Adding          | Conditions, Data Structures    | Intermediate |
| 05   | Selectors             | Computed Values, Performance   | Intermediate |
| 06   | Full Page             | Component Hierarchy, Lists     | Intermediate |
| 07   | Deletion              | Filtering, Auto-actions        | Intermediate |
| 08   | Updates               | Nested Changes, Consistency    | Intermediate |
| 09   | Integration           | Forms, Router Actions          | Advanced     |
| 10   | Async Thunks          | Promises, Life-cycle, Errors   | Advanced     |
| 11   | Real APIs             | Geolocation, Geocoding         | Advanced     |
| 12   | Smart Fetching        | useFetcher, Non-nav Updates    | Advanced     |
| 13   | Full Updates          | HTTP Methods, Complex Cases    | Advanced     |

---

## How to Use This Course

1. **Read each lesson** - Each file contains detailed explanations, code examples, and concepts
2. **Study the code** - View the actual Fast React Pizza app implementation alongside explanations
3. **Follow the learning path** - Start with Phase 1 and progress through each phase
4. **Reference as needed** - Use the Quick Reference table to find specific topics
5. **Experiment** - Modify examples and test in your own project

## Project Structure

The lessons reference actual files in the Fast React Pizza project:

```
src/
├── features/
│   ├── user/
│   │   ├── userSlice.js           (Lessons 1, 2, 10, 11)
│   │   ├── CreateUser.jsx         (Lesson 2)
│   │   └── Username.jsx           (Lesson 2)
│   ├── cart/
│   │   ├── cartSlice.js           (Lessons 3-8)
│   │   ├── Cart.jsx               (Lesson 6)
│   │   ├── CartItem.jsx           (Lessons 6, 7)
│   │   ├── CartOverview.jsx       (Lesson 5)
│   │   ├── UpdateItemQuantity.jsx (Lesson 8)
│   │   └── EmptyCart.jsx          (Lesson 6)
│   ├── menu/
│   │   ├── Menu.jsx               (Lesson 4)
│   │   └── MenuItem.jsx           (Lesson 4)
│   └── order/
│       ├── CreateOrder.jsx        (Lessons 9-12)
│       ├── Order.jsx              (Lessons 12-13)
│       ├── OrderItem.jsx          (Lesson 9)
│       └── UpdateOrder.jsx        (Lesson 13)
├── services/
│   ├── apiGeocoding.js            (Lesson 11)
│   └── apiRestaurant.js           (Lessons 9-13)
├── store.js                       (Lesson 1)
└── utils/
    └── helpers.js                 (Throughout)
```

## Key Skills You'll Master

✓ Redux Toolkit fundamentals and best practices
✓ State design and modeling
✓ Async operations with createAsyncThunk
✓ React hooks for state management
✓ Selectors and performance optimization
✓ React Router integration
✓ Browser APIs (Geolocation)
✓ RESTful API integration
✓ Error handling and loading states
✓ Building complete features end-to-end

---

## Prerequisites

- Basic React knowledge (components, hooks, JSX)
- Understanding of ES6+ (arrow functions, spread operator, destructuring)
- Familiarity with async/await
- Basic knowledge of REST APIs

## Recommended Setup

- Node.js 14+
- npm or yarn
- VS Code or similar editor
- Redux DevTools browser extension (for debugging)

---

## Additional Resources

- [Redux Toolkit Official Docs](https://redux-toolkit.js.org/)
- [React Router v6 Documentation](https://reactrouter.com/)
- [MDN - Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools)
