# Redux Toolkit Complete Learning Path

A comprehensive guide to Redux Toolkit using the Fast React Pizza application. Learn state management from basic user state to complex async operations.

## 📚 Complete Learning Sequence

### **Part 1: User State**

#### [01-user-state-modeling.md](01-user-state-modeling.md)

**Modeling the "User" State With Redux Toolkit**

Learn to set up Redux Toolkit with user state (username):

- Setting up Redux Toolkit and store
- Creating a user slice with reducers
- Exporting actions and reducer
- Configuring the Redux store
- Wrapping app with Provider
- Understanding Redux state structure

**Key Concepts:** createSlice, configureStore, Provider, initial state, reducers

---

#### [02-user-state-update.md](02-user-state-update.md)

**Reading and Updating the User State**

Master user input flow from form to Redux state:

- Creating a form component
- Using useDispatch to send actions
- Using useSelector to read state
- Complete flow: UI → dispatch → reducer → re-render
- Displaying updated user state in components
- State flow diagrams and step-by-step execution

**Key Concepts:** useDispatch, useSelector, action creators, state synchronization

---

### **Part 2: Cart State - Fundamentals**

#### [03-cart-state-modeling.md](03-cart-state-modeling.md)

**Modeling the "Cart" State**

Design cart state structure and core operations:

- Cart state vs. user state differences
- Cart item object structure (5 fields)
- Creating addToCart reducer
- Creating quantity update reducers (increase/decrease)
- Creating clear cart reducer
- Cart selectors for totals and filtering

**Key Concepts:** Cart array structure, reducers, item objects, computation selectors

---

#### [04-add-to-cart-flow.md](04-add-to-cart-flow.md)

**Adding Menu Items to the Cart**

Implement the add to cart basic flow:

- MenuItem component setup
- Preventing duplicate adds with selectors
- Creating cart item objects from pizza data
- Dispatching addToCart actions
- Handling sold-out items
- Complete flow from menu to cart state

**Key Concepts:** Add action, duplicate prevention, selector checks, UI conditional rendering

---

#### [05-cart-overview-selectors.md](05-cart-overview-selectors.md)

**Building the Cart Overview With Redux Selectors**

Create dashboard selectors and components:

- Creating computed selectors (total price, total items)
- Selector composition and reuse
- CartOverview component displaying totals
- Using selectors in Header component
- Performance optimization with Reselect
- Selector best practices

**Key Concepts:** Selectors, computed data, memoization, Reselect, performance

---

#### [06-cart-page-display.md](06-cart-page-display.md)

**Building the Cart Page**

Display full cart with item management:

- Mapping cart items to CartItem components
- CartItem layout and styling
- Displaying empty cart state
- Showing order button and clear cart button
- Integration with React Router navigation
- State-based button visibility

**Key Concepts:** Component composition, conditional rendering, cart management UI, empty states

---

### **Part 3: Cart Operations**

#### [07-delete-cart-items.md](07-delete-cart-items.md)

**Deleting Cart Items**

Remove items and manage cart dynamically:

- DeleteItem component triggering deletion
- deleteFromCart reducer implementation
- Cascade deletion (auto-delete at 0 quantity)
- UI re-rendering after deletion
- Empty cart handling
- isInCart selector for UI control

**Key Concepts:** Delete action, filtering arrays, cascade operations, UI synchronization

---

#### [08-update-cart-quantities.md](08-update-cart-quantities.md)

**Updating Cart Quantities**

Manage item quantities and totals:

- Increase/decrease quantity reducers
- UpdateItemQuantity component
- Recalculating totalPrice on quantity change
- Preventing quantity below 1
- Disabling decrease button at quantity 1
- Quantity limits and validation

**Key Concepts:** Quantity management, item updates, validation, recalculation

---

### **Part 4: Order Integration**

#### [09-cart-for-new-orders.md](09-cart-for-new-orders.md)

**Using the Cart for New Orders**

Integrate cart data into order creation:

- Passing cart data to CreateOrder form
- Pre-populating order with cart items
- Calculating order total from cart
- Integrating user name and address
- Order confirmation flow
- Clearing cart after order placement

**Key Concepts:** State integration, form pre-population, order creation, workflow coordination

---

### **Part 5: Async Operations**

#### [10-redux-thunks.md](10-redux-thunks.md)

**Redux Thunks With createAsyncThunk**

Handle async operations with Redux:

- Understanding thunks and async actions
- Creating thunks with createAsyncThunk
- Three states of async operations (pending/fulfilled/rejected)
- Handling API calls in Redux
- Managing loading and error states
- Example: Fetching menu data

**Key Concepts:** createAsyncThunk, async flow, error handling, loading states, API integration

---

#### [11-geolocation-integration.md](11-geolocation-integration.md)

**Integrating Geolocation**

Fetch user location with async Redux operations:

- Browser Geolocation API basics (Promise wrapper)
- Creating fetchAddress thunk combining geolocation + reverse geocoding
- Bigdatacloud API for address conversion (free, no key)
- User state with position and address fields
- "Get Location" button in CreateOrder form
- Loading, error, and success states in UI
- Permission handling and error recovery
- Manual address entry fallback

**Key Concepts:** createAsyncThunk, browser APIs, reverse geocoding, Redux state, form pre-population

---

### **Part 6: React Router Integration**

#### [12-fetching-without-navigation.md](12-fetching-without-navigation.md)

**Fetching Data Without Navigation: React Router Loaders**

Load data before page renders using React Router patterns:

- React Router 6.4+ loaders and actions
- useLoaderData() for accessing loader data
- Menu.jsx loader pattern (getMenu API)
- Order details loader pattern (getOrder API)
- Navigation states (idle, loading, submitting)
- Error boundaries with loaders
- Combining Redux state with loaders
- Complete router configuration from App.jsx

**Key Concepts:** Loaders, actions, useLoaderData, navigation states, error boundaries

---

#### [13-updating-without-navigation.md](13-updating-without-navigation.md)

**Updating Data With Form Actions**

Process form submissions and update data:

- React Router Form elements and actions
- Form data extraction and validation
- useActionData() for displaying validation errors
- Phone number validation with regex
- CreateOrder form pattern (customer, phone, address, priority)
- Redux + Form integration (pre-populate with Redux data)
- Clearing Redux cart after successful order
- Redirect after successful submission
- Error handling and user feedback

**Key Concepts:** Form actions, validation, useActionData, Redux integration, redirects

---

## 🎯 Learning Path Recommendation

**Beginner (0-2 sessions):**

1. User State Modeling (01)
2. User State Update (02)
3. Cart State Modeling (03)

**Intermediate (2-4 sessions):**

4. Add to Cart Flow (04)
5. Cart Overview Selectors (05)
6. Cart Page Display (06)

**Advanced (4-7 sessions):**

7. Delete Cart Items (07)
8. Update Cart Quantities (08)
9. Cart for New Orders (09)
10. Redux Thunks (10)
11. Geolocation Integration (11)

**Expert (7-9 sessions):**

12. React Router Loaders (12)
13. Form Actions & Mutations (13)

---

## 🔄 Project Architecture

```
Redux State:
├── user
│   ├── username: string
│   ├── status: "idle" | "loading" | "error"
│   ├── position: { latitude, longitude }
│   ├── address: string
│   └── error: string
│
└── cart
    ├── cart: CartItem[]
    └── status: "idle" | "loading"

Cart Item Structure:
{
  pizzaId: number,
  name: string,
  quantity: number,
  unitPrice: number,
  totalPrice: number
}

React Router Patterns:
├── Loaders: Fetch data before page renders
├── Actions: Process form submissions
├── useLoaderData(): Access loader data
└── useActionData(): Display validation errors
```

---

## 📝 Core Concepts Summary

| Concept              | Where to Learn   | Purpose                 |
| -------------------- | ---------------- | ----------------------- |
| **createSlice**      | Part 1 (01)      | Define state + reducers |
| **configureStore**   | Part 1 (01)      | Create Redux store      |
| **Provider**         | Part 1 (01)      | Connect Redux to app    |
| **useDispatch**      | Part 1-2 (01-04) | Trigger actions         |
| **useSelector**      | Part 1-2 (01-05) | Read state              |
| **Reducers**         | Part 1-3 (01-08) | Update state            |
| **Selectors**        | Part 2-3 (03-05) | Compute derived data    |
| **Memoization**      | Part 2 (05)      | Optimize selectors      |
| **createAsyncThunk** | Part 5 (10-11)   | Handle async operations |
| **Geolocation API**  | Part 5 (11)      | Browser location access |
| **React Router**     | Part 6 (12-13)   | Client-side routing     |
| **Loaders**          | Part 6 (12)      | Fetch before render     |
| **Actions**          | Part 6 (12-13)   | Handle submissions      |
| **useLoaderData()**  | Part 6 (12)      | Access loader data      |
| **useActionData()**  | Part 6 (13)      | Display form errors     |

---

## 🚀 Quick Start

1. Read guides sequentially
2. All code examples from actual Fast React Pizza project
3. Hands-on: Try modifying reducers and selectors
4. Advanced: Combine multiple parts into features
5. Master: Build custom selectors and thunks

---

## 💡 Key Principles

1. **State Structure** - Keep normalized, predictable
2. **Immutability** - Toolkit handles via Immer
3. **Selectors** - Encapsulate state access
4. **Actions** - Single responsibility principle
5. **Async** - Use thunks for API calls
6. **Performance** - Memoize complex selectors

---

**Ready to dive in? Start with [01-user-state-modeling.md](01-user-state-modeling.md)!**
