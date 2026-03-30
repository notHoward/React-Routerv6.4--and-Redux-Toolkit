# Redux Thunks With createAsyncThunk

## Overview

This lesson introduces asynchronous operations in Redux using `createAsyncThunk`. You'll learn to handle async API calls, manage loading/error states, and integrate async results into the Redux store.

- **What it does:** Creates async thunks to fetch data from APIs and update state based on promise results
- **Problem it solves:** Manages complex async flows (loading → success/error) within Redux
- **Who it's for:** Any feature that needs to fetch data from an API
- **Main goal:** Master async Redux patterns with createAsyncThunk

## Architecture / Pattern

### Async Thunk Flow

```
Component dispatches thunk
    ↓
Thunk executes async operation (API call)
    ├─ Pending: Show loading state
    ├─ Fulfilled: Store returned data
    └─ Rejected: Store error message
```

### Three States of Async

```
Idle/Idle → Pending → Fulfilled
                  → Rejected
```

### File Structure

```
userSlice.js
├─ createAsyncThunk("user/fetchAddress")
├─ Creates: fetchAddress thunk
├─ Automatically: pending, fulfilled, rejected actions
└─ extraReducers: Handle each action type
```

## Application Flow

### Step 1: Create Async Thunk

Define `createAsyncThunk` with thunk name, async function

### Step 2: Handle Thunk Lifecycle

Use `extraReducers` to handle pending, fulfilled, rejected

### Step 3: Component Dispatches Thunk

User triggers action that calls `dispatch(fetchAddress())`

### Step 4: Thunk Executes Async Code

Makes API call, waits for response

### Step 5: Reducer Handles Result

Updates status and stores data (or error)

### Step 6: Component Responds to State Changes

Shows loading spinner → shows data or error

## Main Components / Setup

### userSlice.js - Async Thunk Implementation

**Create Async Thunk:**

```javascript
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAddress } from "../../services/apiGeocoding";

// Helper to get geolocation
function getPosition() {
  return new Promise(function (resolve, reject) {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// Create async thunk
export const fetchAddress = createAsyncThunk(
  "user/fetchAddress", // Action name prefix
  async () => {
    // Step 1: Get user's geolocation position
    const positionObj = await getPosition();
    const position = {
      latitude: positionObj.coords.latitude,
      longitude: positionObj.coords.longitude,
    };

    // Step 2: Use reverse geocoding to get address
    const addressObj = await getAddress(position);
    const address = `${addressObj?.locality}, ${addressObj?.city} ${addressObj?.postcode}, ${addressObj?.countryName}`;

    // Step 3: Return payload for fulfilled action
    return { position, address };
  },
);
```

**Handle Thunk States:**

```javascript
const initialState = {
  username: "",
  status: "idle", // 'idle' | 'loading' | 'error'
  position: {},
  address: "",
  error: "",
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateUsername: (state, action) => {
      state.username = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle pending state (thunk starts)
      .addCase(fetchAddress.pending, (state) => {
        state.status = "loading";
      })
      // Handle fulfilled state (thunk completes)
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.position = action.payload.position;
        state.address = action.payload.address;
        state.status = "idle";
      })
      // Handle rejected state (thunk errors)
      .addCase(fetchAddress.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export const { updateUsername } = userSlice.actions;
export default userSlice.reducer;
```

### CreateOrder.jsx - Using Async Thunk

**Dispatching and Monitoring Thunk:**

```javascript
import { useDispatch, useSelector } from "react-redux";
import { fetchAddress } from "../user/userSlice";

function CreateOrder() {
  const dispatch = useDispatch();

  // Read thunk status
  const {
    status: userStatus,
    address,
    error,
  } = useSelector((state) => state.user);

  const isLoadingAddress = userStatus === "loading";

  // Dispatch thunk when user needs address
  function handleRequestAddress() {
    dispatch(fetchAddress());
  }

  return (
    <div>
      <button onClick={handleRequestAddress}>Get My Address</button>

      {isLoadingAddress && <p>Loading address...</p>}
      {error && <p className='text-red-600'>Error: {error}</p>}
      {address && <p>{address}</p>}
    </div>
  );
}

export default CreateOrder;
```

## Features

| Feature                    | Purpose                  | Auto-Generated      |
| -------------------------- | ------------------------ | ------------------- |
| **fetchAddress.pending**   | Thunk started            | Yes                 |
| **fetchAddress.fulfilled** | Success received         | Yes                 |
| **fetchAddress.rejected**  | Error occurred           | Yes                 |
| **Payload**                | Data returned from async | In fulfilled action |
| **error.message**          | Error details            | In rejected action  |
| **Status Field**           | Track loading state      | Manual (in state)   |

## Hooks & Methods

| Method               | Purpose                | Example                                    |
| -------------------- | ---------------------- | ------------------------------------------ |
| `createAsyncThunk()` | Create thunk function  | `createAsyncThunk("name", async () => {})` |
| `extraReducers`      | Handle thunk actions   | `builder.addCase(thunk.pending, ...)`      |
| `builder.addCase()`  | Handle specific action | For each pending/fulfilled/rejected        |
| `dispatch(thunk())`  | Execute thunk          | `dispatch(fetchAddress())`                 |
| `useSelector()`      | Read status            | Monitor loading/error state                |

## Additional Concepts

### Async Thunk Naming Convention

```javascript
// Format: "sliceName/actionName"
export const fetchAddress = createAsyncThunk(
  "user/fetchAddress", // Actions generated:
  async () => {
    // - user/fetchAddress/pending
    // async logic       // - user/fetchAddress/fulfilled
  }, // - user/fetchAddress/rejected
);
```

### Three Action Types Automatically Created

```javascript
// When you create: createAsyncThunk("user/fetchAddress", async () => {...})

// Redux automatically generates three actions:
1. fetchAddress.pending    // Dispatched immediately
2. fetchAddress.fulfilled  // Dispatched on success
3. fetchAddress.rejected   // Dispatched on error
```

### Extra Reducers Pattern

```javascript
extraReducers: (builder) => {
  builder
    .addCase(fetchAddress.pending, (state) => {
      state.status = "loading";
    })
    .addCase(fetchAddress.fulfilled, (state, action) => {
      state.status = "idle";
      state.data = action.payload;
    })
    .addCase(fetchAddress.rejected, (state, action) => {
      state.status = "error";
      state.error = action.error.message;
    });
};
```

### Thunk Return Value Becomes Payload

```javascript
export const fetchAddress = createAsyncThunk(
  "user/fetchAddress",
  async () => {
    // ... API calls ...

    // Whatever you return here becomes action.payload
    return { position, address };
  }
);

// In fulfilled handler:
.addCase(fetchAddress.fulfilled, (state, action) => {
  state.position = action.payload.position;  // From return value
  state.address = action.payload.address;
})
```

### Error Handling

```javascript
export const fetchAddress = createAsyncThunk(
  "user/fetchAddress",
  async (_, { rejectWithValue }) => {
    try {
      const position = await getPosition();
      const address = await getAddress(position);
      return { position, address };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Then in rejected handler:
.addCase(fetchAddress.rejected, (state, action) => {
  state.error = action.payload;  // From rejectWithValue
})
```

### Loading State UI Pattern

```javascript
const isLoading = status === "loading";

if (isLoading) return <Loader />;
if (error) return <Error>{error}</Error>;
return <div>{address}</div>;
```

### Conditional Thunk Dispatch

```javascript
// Only fetch if not already loaded
const { address, status } = useSelector((state) => state.user);

if (!address && status === "idle") {
  dispatch(fetchAddress());
}
```

### Browser Geolocation API

**The async function in fetchAddress:**

```javascript
function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// getCurrentPosition requires user permission
// May prompt user or use cached location
```

### Reverse Geocoding API

**Converting coordinates to address:**

```javascript
// services/apiGeocoding.js
export async function getAddress(position) {
  const { latitude, longitude } = position;

  const response = await fetch(
    `https://api.geolocation-api.com/reverse?lat=${latitude}&lon=${longitude}`,
  );

  const data = await response.json();
  return data;
}
```

### Chaining Multiple Async Operations

```javascript
export const fetchAddress = createAsyncThunk("user/fetchAddress", async () => {
  // Step 1: Get position (async)
  const position = await getPosition();

  // Step 2: Get address (async, depends on position)
  const address = await getAddress(position);

  // Step 3: Return combined result
  return { position, address };
});

// All three steps complete before fulfilled action fires
```

### Thunk with Parameters

**Passing arguments to thunk:**

```javascript
// Define thunk that accepts parameter
export const fetchOrder = createAsyncThunk(
  "orders/fetchOrder",
  async (orderId) => {
    const data = await getOrder(orderId);
    return data;
  },
);

// Dispatch with argument
dispatch(fetchOrder(123));
```

### Loading Indicator Integration

```javascript
const isLoadingAddress = useSelector(
  (state) => state.user.status === "loading",
);

return (
  <div>
    <button onClick={() => dispatch(fetchAddress())}>Get Address</button>
    {isLoadingAddress && <Loader />}
  </div>
);
```

### State Before/After Thunk

```javascript
// Initial state
{ status: "idle", address: "", error: "" }

// After dispatch(fetchAddress())
{ status: "loading", address: "", error: "" }

// After fulfilled
{ status: "idle", address: "45 School Lane...", error: "" }

// Or after rejected
{ status: "error", address: "", error: "User denied permission" }
```

### Next Steps

In the next lesson, you'll learn to **integrate Geolocation** fully by automatically fetching the user's address when they view the order page.
