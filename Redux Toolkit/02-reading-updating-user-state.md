# Reading and Updating the User State

## Overview

This lesson teaches how to read state from Redux and update it from React components. You'll learn to use the `useSelector` and `useDispatch` hooks to interact with the Redux store in a clean and efficient way.

- **What it does:** Demonstrates how components read user state and dispatch actions to modify it
- **Problem it solves:** Provides the API to connect React components to Redux store
- **Who it's for:** Any component that needs to read or update user data
- **Main goal:** Master the essential hooks for Redux integration in React

## Architecture / Pattern

### Component-Redux Connection

```
React Component
    ├─ useSelector()    (read state)
    └─ useDispatch()    (send actions)
            ↓
    Redux Store
```

### Reading vs Writing State

- **Reading:** Use `useSelector()` to subscribe to state changes
- **Writing:** Use `useDispatch()` to send actions that trigger reducers

## Application Flow

### Reading State from Components

1. Import selector function from userSlice
2. Call `useSelector()` inside component
3. Selector extracts specific data from store
4. Component re-renders when that data changes

### Updating State from Components

1. Call `useDispatch()` to get dispatch function
2. Import action creator from slice
3. Call dispatch with action
4. Reducer processes action and updates store
5. All components subscribed to that state re-render

## Main Components / Setup

### Using useSelector to Read State

**Selector Function (defined in userSlice.js):**

```javascript
export const getUsername = (state) => state.user.username;
```

**Inside Component:**

```javascript
import { useSelector } from "react-redux";
import { getUsername } from "../user/userSlice";

function MyComponent() {
  const username = useSelector(getUsername);
  return <p>Hello, {username}!</p>;
}
```

### Using useDispatch to Update State

**Example in CreateUser.jsx:**

```javascript
import { useDispatch } from "react-redux";
import { updateUsername } from "./userSlice";

function CreateUser() {
  const dispatch = useDispatch();

  function handleSubmit(e) {
    e.preventDefault();
    dispatch(updateUsername(username));
  }

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### Reading Entire User Object

**In components that need multiple user properties:**

```javascript
const user = useSelector((state) => state.user);
const { username, position, address } = user;
```

### Direct Selector Without Named Function

**Quick inline selectors:**

```javascript
const username = useSelector((state) => state.user.username);
const address = useSelector((state) => state.user.address);
```

## Features

| Feature                | Purpose                             | Example                            |
| ---------------------- | ----------------------------------- | ---------------------------------- |
| **useSelector()**      | Hook to read state from store       | `useSelector(getUsername)`         |
| **useDispatch()**      | Hook to dispatch actions            | `useDispatch()`                    |
| **Selector Functions** | Pure functions to extract state     | `(state) => state.user.username`   |
| **Action Creators**    | Auto-generated functions from slice | `updateUsername(payload)`          |
| **Payload**            | Data passed to reducer              | `dispatch(updateUsername("John"))` |

## Hooks & Methods

| Hook/Method             | Purpose                               | When to Use                          |
| ----------------------- | ------------------------------------- | ------------------------------------ |
| `useSelector(selector)` | Read state from Redux store           | Every time you need to read state    |
| `useDispatch()`         | Get dispatch function                 | To send actions to reducers          |
| `useCallback()`         | Memoize dispatch calls (optimization) | When dispatch is in dependency array |

### Advanced: useShallowEqual and Performance

```javascript
// This might cause unnecessary re-renders
const user = useSelector((state) => state.user);

// Better: select only what you need
const username = useSelector((state) => state.user.username);
```

## Additional Concepts

### Understanding Selectors

**Why write separate selector functions?**

- **Reusability:** Same selector used in multiple components
- **Testing:** Easier to test selector logic
- **Maintainability:** Centralized place to modify how state is extracted
- **Performance:** Can optimize with memoization

**Example 1: Simple Selector**

```javascript
export const getUsername = (state) => state.user.username;
```

**Example 2: Computed Selector**

```javascript
export const getUserGreeting = (state) => `Welcome, ${state.user.username}!`;
```

### Action Payload

The value you pass to action is available as `action.payload`:

```javascript
dispatch(updateUsername("Alice"));  // Payload is "Alice"

// In reducer:
reducers: {
  updateUsername: (state, action) => {
    state.username = action.payload;  // "Alice"
  },
}
```

### Re-render Behavior

- Component **re-renders** when selected state value changes (checked with `===`)
- Component does **NOT re-render** if another part of state changes
- This makes Redux apps performant even with large global state

### Debugging with useSelector

```javascript
const username = useSelector((state) => {
  console.log("Current state:", state.user);
  return state.user.username;
});
```

### Common Mistakes to Avoid

```javascript
// ❌ WRONG: Creates new object every render, causes infinite re-renders
const user = useSelector((state) => ({ ...state.user }));

// ✅ CORRECT: Returns the same reference
const user = useSelector((state) => state.user);

// ✅ ALSO CORRECT: Selects primitive value
const username = useSelector((state) => state.user.username);
```

### Next Steps

In the next lesson, you'll learn to **model the Cart state** and manage items being added to the shopping cart.
