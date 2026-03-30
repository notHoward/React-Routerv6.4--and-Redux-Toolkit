# Integrating Geolocation

## Overview

This lesson covers integrating browser geolocation with Redux and automatically fetching the user's address. It demonstrates requesting user permissions, handling the async operation, and displaying results in the order form.

- **What it does:** Automatically fetches user's location and address for order delivery
- **Problem it solves:** Saves users time by pre-filling delivery address from geolocation
- **Who it's for:** CreateOrder component and address field management
- **Main goal:** Integrate full geolocation + geocoding flow with Redux state

## Architecture / Pattern

### Geolocation Integration Flow

```
User Views Order Page
    ↓
Check if address already in state
    ├─ YES: Display existing address
    └─ NO: Request permission
        ↓
    Browser prompts user for location access
        ↓
    User allows/denies
        ├─ YES: Dispatch fetchAddress thunk
        │   ├─ Get position from navigator.geolocation
        │   ├─ Use reverse geocoding API
        │   └─ Update state
        └─ NO: Show error or manual entry option
```

### Permission Lifecycle

```
No Permission Asked
    ↓
User Grants Permission → Location Cached
User Denies Permission → Error State
```

## Application Flow

### Step 1: Initialize Order Form

Load CreateOrder.jsx for new order

### Step 2: Check Existing Address

Look for address in Redux user state

### Step 3: Fetch if Missing

If no address exists, ask user permission via button

### Step 4: Request Geolocation

Browser asks user for location access

### Step 5: Get Position

If allowed, coordinates obtained

### Step 6: Reverse Geocode

Convert coordinates to readable address

### Step 7: Store in Redux

Address saved in user state for current and future orders

### Step 8: Display in Form

Address appears in form field

## Main Components / Setup

### userSlice.js - Full Geolocation Setup

**Complete Async Thunk:**

```javascript
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAddress } from "../../services/apiGeocoding";

// Helper: Request geolocation from browser
function getPosition() {
  return new Promise(function (resolve, reject) {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// Async thunk for full geolocation and address lookup
export const fetchAddress = createAsyncThunk("user/fetchAddress", async () => {
  // Step 1: Get user's geolocation position
  const positionObj = await getPosition();
  const position = {
    latitude: positionObj.coords.latitude,
    longitude: positionObj.coords.longitude,
  };

  // Step 2: Use reverse geocoding API
  const addressObj = await getAddress(position);
  const address = `${addressObj?.locality}, ${addressObj?.city} ${addressObj?.postcode}, ${addressObj?.countryName}`;

  // Step 3: Return for fulfilled action
  return { position, address };
});

// Initial state with geolocation fields
const initialState = {
  username: "",
  status: "idle", // 'idle' | 'loading' | 'error'
  position: {}, // { latitude, longitude }
  address: "", // Formatted address string
  error: "", // Error message if geolocation fails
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
      // Thunk pending state
      .addCase(fetchAddress.pending, (state) => {
        state.status = "loading";
      })
      // Thunk fulfilled state
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.position = action.payload.position;
        state.address = action.payload.address;
        state.status = "idle";
      })
      // Thunk rejected state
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

### apiGeocoding.js - Reverse Geocoding Service

**API integration for address lookup:**

```javascript
// services/apiGeocoding.js

export async function getAddress(position) {
  const { latitude, longitude } = position;

  // Using reverse geocoding API
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
  );

  if (!response.ok) throw Error("Failed to get address");

  const data = await response.json();
  return data.address || {};
}
```

**Response structure:**

```javascript
{
  address: {
    house_number: "45",
    road: "School Lane",
    locality: "District Name",
    city: "London",
    postcode: "SW1A",
    country_code: "gb",
    countryName: "United Kingdom"
  }
}
```

### CreateOrder.jsx - Using Geolocation

**Full Form with Address Fetching:**

```javascript
import { useDispatch, useSelector } from "react-redux";
import { fetchAddress } from "../user/userSlice";
import { Form } from "react-router-dom";
import Button from "../../ui/Button";
import Loader from "../../ui/Loader";
import Error from "../../ui/Error";

function CreateOrder() {
  const dispatch = useDispatch();

  // Read user state including address and loading status
  const {
    username,
    status: userStatus,
    position,
    address,
    error: geoError,
  } = useSelector((state) => state.user);

  const isLoadingAddress = userStatus === "loading";

  // Get user's address automatically
  function handleRequestAddress() {
    dispatch(fetchAddress());
  }

  return (
    <div>
      <h2>Order Details</h2>

      <Form method='POST'>
        {/* Username field - already filled */}
        <div>
          <label>Your Name:</label>
          <input type='text' defaultValue={username} required />
        </div>

        {/* Address field - gets auto-filled via geolocation */}
        <div>
          <label>Address:</label>
          <div>
            <input type='text' name='address' defaultValue={address} required />

            {/* Button to trigger geolocation */}
            {!address && (
              <button
                type='button'
                onClick={handleRequestAddress}
                disabled={isLoadingAddress}
              >
                {isLoadingAddress ? <Loader /> : "Get Position"}
              </button>
            )}
          </div>

          {/* Show error if geolocation fails */}
          {geoError && (
            <Error>{geoError}. Please enter your address manually.</Error>
          )}
        </div>

        {/* Rest of form */}
        <Button type='primary'>Place Order</Button>
      </Form>
    </div>
  );
}

export default CreateOrder;
```

## Features

| Feature                 | Purpose                    | Implementation                               |
| ----------------------- | -------------------------- | -------------------------------------------- |
| **Browser Geolocation** | Request user location      | `navigator.geolocation.getCurrentPosition()` |
| **Reverse Geocoding**   | Convert coords to address  | Nominatim API                                |
| **Position Storage**    | Save latitude/longitude    | Redux `position` object                      |
| **Address String**      | Formatted delivery address | Redux `address` field                        |
| **Status Tracking**     | Monitor loading state      | Redux `status` field                         |
| **Error Handling**      | Show user-friendly errors  | Redux `error` field                          |
| **Get Position Button** | Trigger geolocation fetch  | In form                                      |

## Hooks & Methods

| API/Method                                   | Purpose                    | Example               |
| -------------------------------------------- | -------------------------- | --------------------- |
| `navigator.geolocation.getCurrentPosition()` | Request browser location   | Used in getPosition() |
| `createAsyncThunk()`                         | Wrap geolocation logic     | fetchAddress thunk    |
| `dispatch(fetchAddress())`                   | Trigger async flow         | handleRequestAddress  |
| `useSelector()`                              | Read address state         | Get current address   |
| `fetch()`                                    | Call reverse geocoding API | getAddress() service  |

## Additional Concepts

### Browser Geolocation API

**User permissions required:**

```javascript
// Browser will show permission prompt
navigator.geolocation.getCurrentPosition(
  (position) => {
    // User allowed - get coordinates
    console.log(position.coords.latitude);
    console.log(position.coords.longitude);
  },
  (error) => {
    // User denied or error occurred
    console.log(error.message);
  },
);
```

**Permission states:**

1. **First time:** Browser shows prompt
2. **Allowed:** Location cached, can request again
3. **Denied:** Error returned on request
4. **Revoked:** User can revoke in browser settings

### Promises in getPosition()

```javascript
// Converting callback-based API to Promise
function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

// Now can be used with async/await
const position = await getPosition();
```

### Promise Success Object

```javascript
// What getCurrentPosition returns
{
  coords: {
    latitude: 51.5074,      // Degrees
    longitude: -0.1278,     // Degrees
    accuracy: 20,           // Meters
    altitude: 35,           // Meters
    altitudeAccuracy: 10,
    heading: 0,
    speed: 0,
  },
  timestamp: 1647123456789,
}
```

### Nominatim Reverse Geocoding

**OpenStreetMap free API, no key needed:**

```javascript
// Format: /reverse?format=json&lat=51.5&lon=-0.1
fetch(
  `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
);
```

**Returns address object:**

```javascript
{
  address: {
    house_number: "45",
    road: "School Lane",
    locality: "Southwark",
    city: "London",
    postcode: "SE1",
    country_code: "gb",
    countryName: "United Kingdom",
  },
}
```

### Formatting Address for Display

```javascript
// In fetchAddress:
const address = `${addressObj?.locality}, ${addressObj?.city} ${addressObj?.postcode}, ${addressObj?.countryName}`;

// Result: "Southwark, London SE1, United Kingdom"

// Optional chaining (?.) handles missing fields
```

### Conditional Button Rendering

```javascript
// Only show "Get Position" button if address is empty
{
  !address && (
    <button onClick={handleRequestAddress}>
      {isLoadingAddress ? <Loader /> : "Get Position"}
    </button>
  );
}

// Hide button once address is filled
```

### Manual Address Entry Fallback

```javascript
// If geolocation denied, user can type manually
{
  geoError && (
    <div>
      <p>Could not get your location: {geoError}</p>
      <p>Please enter your address:</p>
      <input type='text' name='address' placeholder='Enter address...' />
    </div>
  );
}
```

### Address Persistence

**Address stays in Redux until:**

- User creates a new order (clearCart doesn't clear user state)
- Page refreshes (Redux state is reset)
- User manually changes address in form

**For persistence:** Combine with localStorage or session storage

### Privacy Considerations

**Geolocation best practices:**

- Show why you need location (transparency)
- Make it optional with manual entry fallback
- Use HTTPS (required for geolocation)
- Don't store location unnecessarily

### HTTPS Requirement

**Geolocation only works on:**

- HTTPS endpoints
- localhost (development)

**Won't work on:**

- HTTP (insecure)
- File:// protocol

### Testing Geolocation

**In browser DevTools:**

1. Open DevTools
2. Device toolbar → location services
3. Simulate different locations for testing

### Delayed Geolocation

```javascript
// Make it optional - don't force on page load
function handleRequestAddress() {
  dispatch(fetchAddress());
}

// User clicks button when ready
<button onClick={handleRequestAddress}>Get My Location</button>;
```

### Combined User and Address Info

```javascript
// Complete form submission data
const formData = {
  customer: username, // From Redux user state
  address: address, // From Redux user state (geolocation)
  phone: phoneInput.value, // From form input
  priority: withPriority, // From form input
  position: position, // Optional: for analytics
};
```

### Next Steps

In the next lesson, you'll learn to **fetch data without navigation** using React Router's `useFetcher` hook to load data seamlessly.
