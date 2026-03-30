# Redux Toolkit - Modeling the "User" State

## Overview

This guide introduces Redux Toolkit by creating your first slice for user state. Learn how to set up Redux store, create reducers, and manage global user data.

What it solves:

- Set up Redux Toolkit in a React project
- Create a user slice with reducers
- Configure the Redux store
- Make Redux state available app-wide
- Understand Redux state structure

Who it's for:

- React developers new to Redux
- Teams implementing global state management
- Developers migrating from prop drilling
- Anyone learning Redux Toolkit fundamentals

Main Goal:

- Create and configure Redux store with user state

---

## 1. Installation

Install Redux Toolkit and React-Redux:

```bash
npm install @reduxjs/toolkit react-redux
```

**What you get:**

- `@reduxjs/toolkit` - Simplified Redux setup with best practices
- `react-redux` - Connect React components to Redux

---

## 2. Create the User Slice

The slice contains state, reducers, and actions in one place:

```javascript
// src/features/user/userSlice.js

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  username: "",
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Reducer function: state, action
    updateUsername: (state, action) => {
      // Immer allows direct mutation - it's converted to immutable update automatically
      state.username = action.payload;
    },
  },
});

// Export actions for components to use
export const { updateUsername } = userSlice.actions;

// Export reducer for store configuration
export default userSlice.reducer;
```

**What each part does:**

| Part             | Purpose                                            |
| ---------------- | -------------------------------------------------- |
| `initialState`   | Starting value of user state (empty username)      |
| `name: "user"`   | Slice name used in action types                    |
| `reducers`       | Pure functions that modify state                   |
| `updateUsername` | Reducer that receives payload and updates username |
| `actions`        | Auto-generated action creators from reducers       |
| `reducer`        | The actual reducer function for store              |

---

## 3. Understand Redux State Structure

Redux state is a single object tree:

```javascript
// Initial state
{
  user: {
    username: "";
  }
}

// After updateUsername action with payload "Howard"
{
  user: {
    username: "Howard";
  }
}
```

**Key point:** Each slice gets its own key in the state tree.

---

## 4. Create the Redux Store

Configure store with the user reducer:

```javascript
// src/store.js

import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/user/userSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    // Add more slices here later (cart, orders, etc.)
  },
});
```

**What `configureStore` does:**

- Combines reducers into one reducer
- Sets up Redux middleware (thunk, serialization checks, etc.)
- Enables Redux DevTools automatically
- Handles immutability checks

---

## 5. Provide Redux to App

Wrap app with Redux Provider:

```javascript
// src/main.jsx

import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";

import App from "./App.jsx";
import "./index.css";
import { store } from "./store.js";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);
```

**Purpose:**

- Makes Redux store available to entire app
- All components can access store without prop drilling
- Must wrap root component

---

## 6. Redux State Flow

Visual flow of Redux operations:

```
Component needs data
        ↓
useSelector(state => state.user.username)
        ↓
Redux state: { user: { username: "Howard" } }
        ↓
Component receives: "Howard"
        ↓
Component renders username


User clicks button
        ↓
dispatch(updateUsername("Janet"))
        ↓
Action: { type: "user/updateUsername", payload: "Janet" }
        ↓
Reducer: state.username = "Janet"
        ↓
New state: { user: { username: "Janet" } }
        ↓
Components with useSelector update
        ↓
Components re-render with new username
```

---

## 7. How Immer Makes Updates Easy

Redux Toolkit uses Immer for immutable state:

```javascript
// WITHOUT Immer (traditional Redux)
updateUsername: (state, action) => {
  return {
    ...state,
    username: action.payload,
  };
};

// WITH Immer (Redux Toolkit - much simpler!)
updateUsername: (state, action) => {
  state.username = action.payload;
};
```

**Immer handles:**

- Detecting mutations in reducer
- Creating new object with changes
- Preserving original state for immutability
- No need for spread operators

---

## 8. Step-by-Step Execution

### When app starts:

**Step 1: app/store.js**

```javascript
configureStore({
  reducer: { user: userReducer },
});
// Creates store with initial state: { user: { username: "" } }
```

**Step 2: main.jsx**

```javascript
<Provider store={store}>
  <App />
</Provider>
// Makes store available to all components
```

**Step 3: Component mounts**

```javascript
const username = useSelector((state) => state.user.username);
// Subscribes to state changes
// Currently reads: ""
```

---

## 9. Development Tools

### Redux DevTools Integration

Redux DevTools automatically enabled:

```javascript
// View in browser
// Install Redux DevTools browser extension
// Open DevTools → Redux tab
// See actions, state changes, time-travel debugging
```

**What you can do:**

- View every action dispatched
- See state before/after each action
- Time-travel debug (jump to any state)
- Export/import state snapshots
- Dispatch actions manually

---

## 10. Complete Setup Example

All pieces together:

```javascript
// 1. Create slice
// src/features/user/userSlice.js
import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: { username: "" },
  reducers: {
    updateUsername: (state, action) => {
      state.username = action.payload;
    },
  },
});

export const { updateUsername } = userSlice.actions;
export default userSlice.reducer;

// 2. Create store
// src/store.js
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/user/userSlice";

export const store = configureStore({
  reducer: { user: userReducer },
});

// 3. Provide store
// src/main.jsx
import { Provider } from "react-redux";
import { store } from "./store.js";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

// 4. Use in component
// src/features/user/Username.jsx
import { useSelector } from "react-redux";

function Username() {
  const username = useSelector(state => state.user.username);

  return <span>{username || "Guest"}</span>;
}

export default Username;
```

---

## 11. Key Terms

| Term         | Meaning                                             |
| ------------ | --------------------------------------------------- |
| **Store**    | Single object holding all app state                 |
| **Slice**    | Collection of state + reducers for one feature      |
| **Reducer**  | Pure function: (state, action) → new state          |
| **Action**   | Object describing what happened: { type, payload }  |
| **Dispatch** | Function to send action to store                    |
| **Selector** | Function to extract data from store: (state) → data |
| **Immer**    | Library making immutable updates simple             |

---

## 12. Common Setup Mistakes

❌ **Mistake 1: Forgetting Provider**

```javascript
// WRONG - Redux won't be available
ReactDOM.createRoot(document.getElementById("root")).render(<App />);

// RIGHT - Provider wraps app
<Provider store={store}>
  <App />
</Provider>;
```

❌ **Mistake 2: Mutating state outside reducer**

```javascript
// WRONG - Don't do this in components
state.username = "Howard";

// RIGHT - Use dispatch
dispatch(updateUsername("Howard"));
```

❌ **Mistake 3: Forgetting to export actions**

```javascript
// WRONG - No actions exported
export default userSlice

// RIGHT - Export actions and reducer
export const { updateUsername } = userSlice.actions
export default userSlice.reducer
```

---

## 13. File Structure for User Feature

```
src/
├── features/
│   └── user/
│       ├── userSlice.js       ← Slice definition
│       └── Username.jsx       ← Component using user state
├── store.js                    ← Store configuration
├── main.jsx                    ← Provider setup
└── ...
```

---

## 14. Redux DevTools Workflow

1. **Install browser extension** (Redux DevTools for Chrome/Firefox)
2. **Open DevTools** → Redux tab
3. **Dispatch action** in app
4. **View in DevTools:**
   - Action type: `user/updateUsername`
   - Payload: `"Howard"`
   - Previous state
   - New state
5. **Time-travel:** Click on any action to jump to that state

---

## 15. Recap: What You've Learned

1. ✅ Installed Redux Toolkit and react-redux
2. ✅ Created user slice with reducer
3. ✅ Configured Redux store
4. ✅ Provided store to app with Provider
5. ✅ Understood Redux state structure
6. ✅ Learned Immer for easy state updates
7. ✅ Understood state flow from component → action → reducer → update
8. ✅ Set up Redux DevTools for debugging

---

## 16. Next Steps

After mastering user state setup:

1. **Read State** - Learn useSelector to display usernameName (Part 02)
2. **Create Forms** - Accept user input and dispatch actions (Part 02)
3. **Add More Slices** - Create cart state using same pattern (Part 03)
4. **Advanced** - Async operations with thunks (Part 10)

---

## Summary

Redux Toolkit simplifies Redux setup significantly:

- **One file** contains state + reducers + actions (slice)
- **Less boilerplate** with createSlice and configureStore
- **Immer integration** makes updates feel natural
- **DevTools built-in** for powerful debugging
- **Type safety ready** for TypeScript projects

You've successfully created a Redux store! Next, learn how to use it in components.
