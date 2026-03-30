# Redux Toolkit - Integrating Geolocation (Project-Accurate)

## Overview

Use Redux thunks to integrate the browser Geolocation API with the user slice. Learn how to fetch user location, reverse geocode to address, and handle permissions.

What it solves:

- Fetch user's GPS location
- Reverse geocode coordinates to physical address
- Handle permission requests
- Manage location loading states
- Auto-populate delivery address in forms
- Handle errors gracefully

Who it's for:

- Delivery app developers implementing location features
- React developers integrating browser APIs with Redux
- Teams building location-aware applications
- Anyone combining geolocation with e-commerce

Main Goal:

- Automatically fetch and display user's address in CreateOrder form

---

## 1. Browser Geolocation API Basics

The browser provides native location access:

```javascript
// Browser's Geolocation API (callback-based)
navigator.geolocation.getCurrentPosition(
  (position) => {
    const { latitude, longitude } = position.coords;
    console.log(`User at: ${latitude}, ${longitude}`);
  },
  (error) => {
    console.error("Geolocation error:", error);
  },
);

// Returns: latitude, longitude, accuracy, altitude, etc.
```

**User Experience:**

1. User clicks "Get Location" button
2. Browser shows permission dialog: "Allow [site] to access your location?"
3. User grants or denies permission
4. If allowed: coordinates sent to app
5. If denied: error callback fires

---

## 2. Reverse Geocoding: Coordinates to Address

Convert GPS coordinates to readable address:

```javascript
// Step 1: Have coordinates from geolocation
const latitude = 40.7128;
const longitude = -74.006;

// Step 2: Call reverse geocoding service
const response = await fetch(
  `https://api.bigdatacloud.net/data/reverse-geocode-client?` +
    `latitude=${latitude}&longitude=${longitude}`,
);

const data = await response.json();
console.log(data);
// Returns: {
//   locality: "New York",
//   city: "New York",
//   postcode: "10001",
//   countryName: "United States"
// }

// Format into readable address
const address = `${data.locality}, ${data.city} ${data.postcode}, ${data.countryName}`;
// Result: "New York, New York 10001, United States"
```

The API used is bigdatacloud (free, no key required). Returns detailed address components.

---

## 3. Browser Geolocation Helper

Wrap browser API in a Promise for async/await:

```javascript
// src/features/user/userSlice.js - Helper function

function getPosition() {
  return new Promise(function (resolve, reject) {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// Now we can use: await getPosition()
```

This converts the callback-based API to Promise-based, allowing use in async thunks.

---

## 4. createAsyncThunk for Address Fetching

```javascript
// src/features/user/userSlice.js

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAddress } from "../../services/apiGeocoding";

// Step 1: Get user's GPS position
function getPosition() {
  return new Promise(function (resolve, reject) {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// Step 2: Create thunk that combines geolocation + reverse geocoding
export const fetchAddress = createAsyncThunk("user/fetchAddress", async () => {
  // 1) Get the user's geolocation position
  const positionObj = await getPosition();
  const position = {
    latitude: positionObj.coords.latitude,
    longitude: positionObj.coords.longitude,
  };

  // 2) Use reverse geocoding API to get address description
  const addressObj = await getAddress(position);
  const address = `${addressObj?.locality}, ${addressObj?.city} ${addressObj?.postcode}, ${addressObj?.countryName}`;

  // 3) Return object with data we need
  return { position, address };
});
```

The thunk handles three steps:

1. Ask browser for GPS coordinates
2. Call bigdatacloud API with coordinates
3. Format and return both position and address

---

## 5. User Slice With Geolocation State

```javascript
// src/features/user/userSlice.js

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
      // Pending: Location fetch started
      .addCase(fetchAddress.pending, (state) => {
        state.status = "loading";
      })

      // Fulfilled: Got address and position
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.position = action.payload.position;
        state.address = action.payload.address;
        state.status = "idle";
      })

      // Rejected: Permission denied or error
      .addCase(fetchAddress.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export const { updateUsername } = userSlice.actions;
export const getUsername = (state) => state.user.username;
export default userSlice.reducer;
```

The user state now includes:

- `position`: `{ latitude, longitude }` after fetch
- `address`: Readable address string after fetch
- `status`: 'loading' while fetching, 'idle' when done, 'error' if failed
- `error`: Error message if fetch fails

---

## 6. Use Geolocation in CreateOrder

```javascript
// src/features/order/CreateOrder.jsx

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Form, redirect } from "react-router-dom";
import { fetchAddress } from "../user/userSlice";
import Button from "../../ui/Button";

function CreateOrder() {
  const [withPriority, setWithPriority] = useState(false);
  const dispatch = useDispatch();

  // Get location from Redux
  const {
    username,
    status: userStatus,
    position,
    address,
    error,
  } = useSelector((state) => state.user);

  const isLoadingAddress = userStatus === "loading";

  return (
    <div className='px-4 py-6'>
      <h2 className='mb-8 text-xl font-semibold'>Ready to order? Let's go!</h2>

      <Form method='POST'>
        {/* Customer name field */}
        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>First Name</label>
          <input
            type='text'
            name='customer'
            required
            className='input grow'
            defaultValue={username}
          />
        </div>

        {/* Phone field */}
        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Phone number</label>
          <div className='grow'>
            <input type='tel' name='phone' required className='input w-full' />
          </div>
        </div>

        {/* Address field with "Get Location" button */}
        <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
          <label className='sm:basis-40'>Address</label>

          <div className='grow'>
            <div className='relative grow'>
              {/* Address input - disabled while loading */}
              <input
                type='text'
                name='address'
                disabled={isLoadingAddress}
                defaultValue={address}
                required
                className='input w-full pr-32'
              />

              {/* Show button only if location not yet fetched */}
              {!position.longitude && !position.latitude && (
                <span className='absolute right-2 top-1/2 -translate-y-1/2'>
                  <Button
                    type='small'
                    disabled={isLoadingAddress}
                    onClick={(e) => {
                      e.preventDefault();
                      dispatch(fetchAddress());
                    }}
                  >
                    Get Location
                  </Button>
                </span>
              )}
            </div>

            {/* Show loading message */}
            {isLoadingAddress && (
              <p className='mt-1 text-sm text-blue-600'>
                📍 Getting your location...
              </p>
            )}

            {/* Show error message with retry */}
            {userStatus === "error" && (
              <p className='mt-1 text-sm text-red-600'>
                {error}
                <button
                  type='button'
                  onClick={(e) => {
                    e.preventDefault();
                    dispatch(fetchAddress());
                  }}
                  className='ml-2 underline'
                >
                  Try again
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Priority checkbox */}
        <div className='mb-12 flex items-center gap-3'>
          <input
            className='h-6 w-6 accent-yellow-300 focus:outline-none focus:ring focus:ring-yellow-400 focus:ring-offset-2'
            type='checkbox'
            name='priority'
            id='priority'
            value={withPriority}
            onChange={(e) => setWithPriority(e.target.checked)}
          />
          <label htmlFor='priority' className='font-medium'>
            Want to give your order priority?
          </label>
        </div>

        {/* Submit button */}
        <div className='flex justify-end'>
          <Button disabled={isLoadingAddress} type='primary'>
            {isLoadingAddress ? "Getting location..." : "Order now"}
          </Button>
        </div>
      </Form>
    </div>
  );
}

export default CreateOrder;
```

**Key Pattern:**

- User clicks "Get Location" button
- Dispatches `fetchAddress()` thunk
- UI shows loading state while fetching
- Address field gets pre-filled with result
- Button disappears after location is fetched

---

## 7. Permission Handling

Browser automatically shows permission dialog:

```javascript
// When fetchAddress is dispatched:

// Step 1: User sees browser permission prompt
// "Allow [sitename] to access your location?"

// Step 2: User grants permission
// ✓ Browser returns coordinates
// ✓ Thunk continues to reverse geocoding
// ✓ Address appears in form

// Step 3: User denies permission
// ✗ Browser rejects
// ✗ Thunk goes to rejected case
// ✗ Error message shows: "User denied geolocation"

// Handle different error codes:
{
  code: 1, // PERMISSION_DENIED
  message: "User denied geolocation"
}

{
  code: 2, // POSITION_UNAVAILABLE
  message: "Position unavailable (no GPS)"
}

{
  code: 3, // TIMEOUT
  message: "Position request timed out"
}
```

---

## 8. apiGeocoding Service

```javascript
// src/services/apiGeocoding.js

export async function getAddress({ latitude, longitude }) {
  const res = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}`,
  );

  if (!res.ok) throw Error("Failed getting address");

  const data = await res.json();
  return data;

  // Returns:
  // {
  //   locality: "New York",
  //   city: "New York",
  //   postcode: "10001",
  //   countryName: "United States",
  //   ...other fields
  // }
}
```

No API key required for bigdatacloud (free tier available).

---

## 9. Complete Async Flow Diagram

```
USER LANDS ON CREATE ORDER PAGE
  ↓
Form displays with address field
"Get Location" button visible
  ↓
USER CLICKS "Get Location"
  ↓
dispatch(fetchAddress()) → thunk pending
  ↓
state.status = "loading"
  ↓
UI: "📍 Getting your location..."
Address input: disabled
Button: hidden
  ↓
getPosition() called
  ↓
BROWSER SHOWS PERMISSION DIALOG
"Allow [site] to access your location?"
  ↓
USER AUTHORIZATION REQUIRED:
  ├─ "Allow" → Continue
  └─ "Deny" → Error state
  ↓
IF ALLOWED:
  navigator.geolocation.getCurrentPosition()
  Returns: { coords: { latitude, longitude } }
  ↓
  Call getAddress({ latitude, longitude })
  ↓
  Fetch from bigdatacloud API
  ↓
  API Response:
  {
    locality: "Manhattan",
    city: "New York",
    postcode: "10001",
    countryName: "United States"
  }
  ↓
  Format address:
  "Manhattan, New York 10001, United States"
  ↓
  Dispatch fetchAddress.fulfilled
  ↓
  state.status = "idle"
  state.address = "Manhattan, New York 10001, United States"
  state.position = { latitude, longitude }
  ↓
  Component re-renders
  ↓
  RESULT:
  Address field pre-filled ✓
  "Get Location" button hidden ✓
  Can submit form ✓
```

---

## 10. Manual Address Entry Fallback

Allow user to enter address manually if geolocation fails:

```javascript
// In CreateOrder.jsx

{
  /* If error, show manual input */
}
{
  userStatus === "error" && (
    <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center'>
      <label className='sm:basis-40'>Address</label>
      <div className='grow'>
        <textarea
          name='address'
          required
          placeholder='Enter your address manually'
          className='input w-full'
        />
      </div>
    </div>
  );
}
```

---

## 11. Redux DevTools Inspection

See geolocation flow in Redux DevTools:

```
Action Timeline:
[1] fetchAddress.pending
    → state.status = "loading"

[2] fetchAddress.fulfilled
    → state.position = { latitude: 40.7128, longitude: -74.006 }
    → state.address = "Manhattan, New York 10001, United States"
    → state.status = "idle"

[3] (if error) fetchAddress.rejected
    → state.status = "error"
    → state.error = "User denied geolocation"
```

---

## 12. Testing Geolocation

Mock location in tests:

```javascript
// In test file
beforeEach(() => {
  navigator.geolocation = {
    getCurrentPosition: jest.fn((success) => {
      success({
        coords: {
          latitude: 40.7128,
          longitude: -74.006,
          accuracy: 10,
        },
      });
    }),
  };
});

test("fetches and displays address", async () => {
  render(<CreateOrder />);

  const button = screen.getByText("Get Location");
  fireEvent.click(button);

  // Wait for async thunk
  await waitFor(() => {
    expect(screen.getByDisplayValue(/New York/i)).toBeInTheDocument();
  });
});
```

---

## 13. Real Project Implementation

Actual code in Fast React Pizza:

```javascript
// src/features/user/userSlice.js (real project)
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAddress } from "../../services/apiGeocoding";

function getPosition() {
  return new Promise(function (resolve, reject) {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

export const fetchAddress = createAsyncThunk("user/fetchAddress", async () => {
  const positionObj = await getPosition();
  const position = {
    latitude: positionObj.coords.latitude,
    longitude: positionObj.coords.longitude,
  };

  const addressObj = await getAddress(position);
  const address = `${addressObj?.locality}, ${addressObj?.city} ${addressObj?.postcode}, ${addressObj?.countryName}`;

  return { position, address };
});

const initialState = {
  username: "",
  status: "idle",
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
      .addCase(fetchAddress.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.position = action.payload.position;
        state.address = action.payload.address;
        state.status = "idle";
      })
      .addCase(fetchAddress.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export const { updateUsername } = userSlice.actions;
export const getUsername = (state) => state.user.username;
export default userSlice.reducer;
```

---

## 14. Privacy & Security

Important considerations:

```javascript
// 1. Only request when needed
// Request location only on /order/new (when user wants to order)
// Don't request on home page

// 2. Explain why you need it
<p className='text-sm text-gray-600'>
  We need your location to calculate accurate delivery time.
</p>;

// 3. Offer manual entry
// Let user skip geolocation and enter manually

// 4. Handle permission denial gracefully
if (userStatus === "error") {
  // Show manual entry option
}

// 5. Don't store location permanently
// Use only for current order
// Clear after order confirmation
```

---

## 15. Performance Optimization

Cache location in sessionStorage:

```javascript
// Only fetch once per session (optional pattern)
const storedPosition = sessionStorage.getItem("userPosition");

if (storedPosition) {
  // Use cached position
} else {
  // Fetch new position
  dispatch(fetchAddress());
}
```

---

## 16. Recap: What You've Learned

1. ✅ Browser Geolocation API basics
2. ✅ Creating async thunks with geolocation
3. ✅ Reverse geocoding with bigdatacloud
4. ✅ Permission handling
5. ✅ Pre-populating forms with location
6. ✅ Error states and retry UI
7. ✅ Manual entry fallback
8. ✅ Redux DevTools inspection
9. ✅ Testing geolocation mocks
10. ✅ Real project implementation pattern

---

## Summary

Geolocation integration in Fast React Pizza:

- **Browser API**: `navigator.geolocation.getCurrentPosition()`
- **Reverse Geocoding**: bigdatacloud.net (free, no key)
- **Redux Thunk**: Handle async location + address fetch
- **User State**: Store position, address, status
- **CreateOrder Form**: Dispatch thunk on button click
- **Loading UX**: Show loading, disable input, hide button
- **Error Handling**: Show error message and retry button
- **Fallback**: Allow manual address entry

You've mastered geolocation integration with Redux Thunks!

**Next:** Background data fetching with React Router actions
