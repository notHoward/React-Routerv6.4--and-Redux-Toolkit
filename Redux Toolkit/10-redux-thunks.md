# Redux Toolkit - Redux Thunks With createAsyncThunk

## Overview

Master asynchronous operations in Redux. Learn how to handle API calls, loading states, and errors using createAsyncThunk.

What it solves:

- Fetch data from APIs
- Manage loading states (pending/fulfilled/rejected)
- Handle async errors gracefully
- Keep async logic in Redux
- Avoid callback hell and prop drilling

Who it's for:

- React developers learning async Redux patterns
- Teams implementing API calls in Redux
- Anyone building data-fetching applications
- Developers scaling async operations

Main Goal:

- Create and dispatch async actions for API calls

---

## 1. What Are Thunks?

A thunk is a function that returns another function:

```javascript
// Regular value
const value = 5;

// Thunk (delays evaluation)
const thunk = () => 5;

// Redux thunk
const reduxThunk = () => (dispatch, getState) => {
  // Can dispatch actions here
  dispatch(someAction());
};
```

**Why?** Thunks let you dispatch async operations as if they were actions.

---

## 2. createAsyncThunk Basics

Simplest async action:

```javascript
import { createAsyncThunk } from "@reduxjs/toolkit";

// Step 1: Create async thunk
export const fetchMenu = createAsyncThunk(
  "menu/fetchMenu", // Action name prefix
  async () => {
    const response = await fetch("/api/menu");
    return response.json();
  },
);

// Returns promise that resolves to data

// Step 2: Handle in reducer
const menuSlice = createSlice({
  name: "menu",
  initialState: { items: [], loading: false, error: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});
```

---

## 3. Three States of Async

Every async thunk has 3 states:

```javascript
// State 1: PENDING (request started)
{
  items: [],
  loading: true,    // ← Shows loading spinner
  error: null
}

// State 2: FULFILLED (request succeeded)
{
  items: [...data from API...],
  loading: false,
  error: null
}

// State 3: REJECTED (request failed)
{
  items: [],
  loading: false,
  error: "Failed to fetch menu"  // ← Shows error message
}
```

---

## 4. Actions Generated

createAsyncThunk creates 3 action types:

```javascript
export const fetchMenu = createAsyncThunk("menu/fetchMenu", async () => {
  // ...
});

// Generates:
// 1. fetchMenu.pending   → "menu/fetchMenu/pending"
// 2. fetchMenu.fulfilled → "menu/fetchMenu/fulfilled"
// 3. fetchMenu.rejected  → "menu/fetchMenu/rejected"
```

---

## 5. Complete Menu Thunk Example

```javascript
// src/features/menu/menuSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Thunk: fetch menu data from API
export const fetchMenu = createAsyncThunk("menu/fetchMenu", async () => {
  const response = await fetch("https://api.pizzaplace.com/menu");
  if (!response.ok) throw new Error("Failed to fetch menu");
  return response.json(); // Returns array of pizzas
});

const menuSlice = createSlice({
  name: "menu",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      // Called when fetchMenu starts
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // Called when fetchMenu succeeds
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload; // API data
      })

      // Called when fetchMenu fails
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default menuSlice.reducer;
```

---

## 6. Dispatching Thunks

Dispatch like regular actions:

```javascript
import { useDispatch, useSelector } from "react-redux";
import { fetchMenu } from "./menuSlice";

function Menu() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.menu);

  useEffect(() => {
    // Dispatch thunk - automatically handles pending/fulfilled/rejected
    dispatch(fetchMenu());
  }, [dispatch]);

  if (loading) return <p>Loading menu...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <ul>
      {items.map((pizza) => (
        <li key={pizza.id}>{pizza.name}</li>
      ))}
    </ul>
  );
}

export default Menu;
```

---

## 7. Thunk With Arguments

Pass data to thunk:

```javascript
// Thunk that accepts parameters
export const fetchOrder = createAsyncThunk(
  "order/fetchOrder",
  async (orderId) => {
    // ← Receive orderId
    const response = await fetch(`/api/orders/${orderId}`);
    return response.json();
  },
);

// Dispatch with argument
dispatch(fetchOrder("ABCD1234"));

// In component
useEffect(() => {
  const { id } = useParams();
  dispatch(fetchOrder(id)); // ← Pass URL param
}, [id, dispatch]);
```

---

## 8. Thunk With Payload Preparation

Transform arguments before API call:

```javascript
export const createOrder = createAsyncThunk(
  "order/createOrder",
  async (orderData) => {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });
    return response.json();
  }
);

// Dispatch with data
const orderData = { customer: "Howard", cart: [...], total: 32 };
dispatch(createOrder(orderData));
```

---

## 9. Error Handling in Thunks

Proper error handling:

```javascript
export const fetchMenu = createAsyncThunk(
  "menu/fetchMenu",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/menu");

      // Check HTTP status
      if (!response.ok) {
        return rejectWithValue("Failed to fetch menu");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      // Network error
      return rejectWithValue(error.message);
    }
  },
);
```

---

## 10. Loading State Component

Show loading, error, or data:

```javascript
function Menu() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.menu);

  useEffect(() => {
    dispatch(fetchMenu());
  }, [dispatch]);

  // Loading state
  if (loading) {
    return <div className='spinner'>Loading menu...</div>;
  }

  // Error state
  if (error) {
    return (
      <div className='error'>
        <p>Failed to load menu: {error}</p>
        <button onClick={() => dispatch(fetchMenu())}>Try again</button>
      </div>
    );
  }

  // Success state
  return (
    <ul>
      {items.map((pizza) => (
        <MenuItem key={pizza.id} pizza={pizza} />
      ))}
    </ul>
  );
}
```

---

## 11. Multiple Thunks in One Slice

Handle different async operations:

```javascript
const menuSlice = createSlice({
  name: "menu",
  initialState: {
    items: [],
    currentItem: null,
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      // Fetch all items
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Fetch single item
      .addCase(fetchMenuItem.fulfilled, (state, action) => {
        state.currentItem = action.payload;
      });
  },
});
```

---

## 12. Conditional Dispatch

Only fetch if needed:

```javascript
function Menu() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.menu);

  useEffect(() => {
    // Only fetch if not already loaded
    if (items.length === 0 && !loading) {
      dispatch(fetchMenu());
    }
  }, [items.length, loading, dispatch]);

  // ...
}
```

---

## 13. Refetch/Retry Pattern

Allow user to retry:

```javascript
function Menu() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.menu);

  function handleRetry() {
    dispatch(fetchMenu()); // Re-dispatch thunk
  }

  useEffect(() => {
    dispatch(fetchMenu());
  }, [dispatch]);

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={handleRetry}>Retry</button>
      </div>
    );
  }

  // ...
}
```

---

## 14. Async Thunk Flow Diagram

```
Component mounts
      ↓
useEffect(() => {
  dispatch(fetchMenu())  ← Call thunk
})
      ↓
Thunk starts
      ↓
Dispatch pending action
      ↓
State updated:
  loading: true
  ↓
Component re-renders with spinner
      ↓
Thunk makes API call
      ↓
Response received
      ↓
Two paths:
  ✓ Success: dispatch fulfilled action
        ↓
        state.items = data
        state.loading = false
        ↓
        Component re-renders with items

  ✗ Failure: dispatch rejected action
        ↓
        state.error = message
        state.loading = false
        ↓
        Component re-renders with error
```

---

## 15. Parallel Thunks

Dispatch multiple thunks together:

```javascript
useEffect(() => {
  // Start multiple async operations
  dispatch(fetchMenu());
  dispatch(fetchRestaurantInfo());
  dispatch(fetchDeliveryAreas());
}, [dispatch]);

// All run in parallel
// Each has own loading/error state
```

---

## 16. Chained Thunks

One thunk depends on another:

```javascript
useEffect(() => {
  dispatch(fetchUser()).then(() => {
    // After user loaded, fetch their orders
    dispatch(fetchUserOrders());
  });
}, [dispatch]);
```

---

## 17. Recap: What You've Learned

1. ✅ What thunks are and why they matter
2. ✅ Creating async thunks with createAsyncThunk
3. ✅ Three async states (pending/fulfilled/rejected)
4. ✅ Handling in extraReducers
5. ✅ Dispatching thunks from components
6. ✅ Loading and error states
7. ✅ Error handling in thunks
8. ✅ Multiple async operations

---

## Summary

Thunks are Redux's solution for async:

- **Create** with createAsyncThunk
- **Handle** three states in extraReducers
- **Dispatch** like regular actions
- **Show** UI based on loading/error
- **Retry** on failure

You've mastered async Redux operations!

**Next:** Use thunks to integrate Geolocation API.
