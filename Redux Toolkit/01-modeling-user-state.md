# Modeling the "User" State With Redux Toolkit

## Overview

This lesson introduces how to set up Redux Toolkit and create your first slice to manage user information. The User state stores essential user data like username, position, and address that needs to be accessed across multiple components.

- **What it does:** Creates a centralized Redux slice to manage user profile data
- **Problem it solves:** Eliminates prop drilling when user data needs to be accessed by many components
- **Who it's for:** Components throughout the app that need access to user details
- **Main goal:** Establish a Redux store and understand the basics of slices and reducers

## Architecture / Pattern

### File Structure

```
src/
├── store.js                 (Redux store configuration)
├── features/
│   └── user/
│       ├── userSlice.js     (User slice with reducers)
│       ├── CreateUser.jsx   (Component that updates user state)
│       └── Username.jsx     (Component that reads user state)
```

### Redux Workflow

```
Component (CreateUser)
    ↓ (dispatch action)
Reducer in userSlice
    ↓ (updates state)
Redux Store
    ↓ (provides state)
Components (subscribe via selectors)
```

### Key Concepts

- **Slice:** A collection of Redux logic (reducer + actions) for a single feature
- **Reducer:** A pure function that takes current state and action, returns new state
- **Action:** A plain object describing what happened (with type and payload)
- **Dispatch:** Function to send actions to the store

## Application Flow

### Step 1: Set Up Redux Store

Define `store.js` with slices (user and cart reducers are combined)

### Step 2: Create User Slice

Use `createSlice()` to define initial state, reducers, and generate actions automatically

### Step 3: Export Actions and Selectors

Actions like `updateUsername` are auto-generated; selectors extract specific user data

### Step 4: Component Dispatches Action

User types name in form and clicks submit → `dispatch(updateUsername(name))`

### Step 5: State Updates in Store

Redux reducer updates the state object with new username

### Step 6: Components Read Updated State

Other components subscribe to state using selectors to get current username

## Main Components / Setup

### userSlice.js

**Purpose:** Defines Redux slice for managing user state

**Initial State:**

```javascript
const initialState = {
  username: "", // User's name
  status: "idle", // Loading state: 'idle' | 'loading' | 'error'
  position: {}, // Geolocation coordinates
  address: "", // Formatted address from geocoding
  error: "", // Error message if geolocation fails
};
```

**Reducers:**

- `updateUsername` - Updates the username when user enters their name

**Example:**

```javascript
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateUsername: (state, action) => {
      state.username = action.payload;
    },
  },
});

export const { updateUsername } = userSlice.actions;
export default userSlice.reducer;
```

### CreateUser.jsx Component

**Purpose:** Allows user to enter their name and dispatches action to update Redux state

**Key Behavior:**

- Uses `useDispatch()` hook to send actions
- Form submission triggers `dispatch(updateUsername(username))`
- Shows button only if username is not empty

**Example:**

```javascript
const dispatch = useDispatch();
dispatch(updateUsername(username));
```

### store.js

**Purpose:** Combines all reducers and creates the Redux store

**Example:**

```javascript
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/user/userSlice";
import cartReducer from "./features/cart/cartSlice";

const store = configureStore({
  reducer: {
    user: userReducer,
    cart: cartReducer,
  },
});
```

## Features

| Feature                    | Description                                           | File           |
| -------------------------- | ----------------------------------------------------- | -------------- |
| **User State Slice**       | Manages username, status, position, address, error    | `userSlice.js` |
| **Redux Store**            | Combines user and cart reducers                       | `store.js`     |
| **updateUsername Action**  | Updates username in state                             | `userSlice.js` |
| **Reducer Logic**          | Handles state mutations immutably using Redux Toolkit | `userSlice.js` |
| **Auto-Generated Actions** | `createSlice` generates actions automatically         | `userSlice.js` |

## Hooks & Methods

| Hook/Method          | Purpose                                   | Example                                |
| -------------------- | ----------------------------------------- | -------------------------------------- |
| `useDispatch()`      | Get dispatch function to send actions     | `const dispatch = useDispatch();`      |
| `createSlice()`      | Create a slice with name, state, reducers | `const userSlice = createSlice({...})` |
| `configureStore()`   | Create Redux store with slices            | `configureStore({ reducer: {...} })`   |
| `createAsyncThunk()` | Create async thunk (covered in lesson 10) | For async operations                   |

## Additional Concepts

### Redux Toolkit Benefits

- **Immer Integration:** Redux Toolkit wraps reducers with Immer, allowing "mutating" state directly (it's actually immutable under the hood)
- **Action Types:** Actions are auto-named as `user/updateUsername` (slice name + reducer name)
- **DevTools Compatibility:** Redux Toolkit works seamlessly with Redux DevTools browser extension for debugging

### Why Not Just useState?

- `useState` only works within a component or at component level
- Redux state is global and accessible from any component without prop drilling
- Redux DevTools can track all state changes for debugging

### Immutability

Even though we write `state.username = action.payload`, Redux Toolkit ensures immutability through Immer. The state is never actually mutated; a new state object is created.

### Next Steps

In the next lesson, you'll learn how to **read** this state from components and make updates to it more efficiently with selectors.
