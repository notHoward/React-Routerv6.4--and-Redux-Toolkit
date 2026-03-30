# Redux Toolkit - Reading and Updating the User State

## Overview

Learn to read user data from Redux store and dispatch actions to update it. Master the flow from user input through Redux to UI update.

What it solves:

- Read user state into components with useSelector
- Dispatch actions with useDispatch to update state
- Complete UI → Redux → Re-render flow
- Handle form inputs and state updates
- Display updated values in components

Who it's for:

- React developers learning to use Redux in components
- Teams needing to understand state update flow
- Developers implementing user authentication/profile
- Anyone learning Redux hooks (useSelector, useDispatch)

Main Goal:

- Read and update user state from React components

---

## 1. Reading User State with useSelector

`useSelector` extracts data from Redux store:

```javascript
// src/features/user/Username.jsx

import { useSelector } from "react-redux";

function Username() {
  // Select username from Redux store
  const username = useSelector((state) => state.user.username);

  if (!username) return <span>Not logged in</span>;

  return <span>{username}</span>;
}

export default Username;
```

**How it works:**

1. `useSelector` receives selector function
2. Selector extracts data from state: `state.user.username`
3. Component receives that value: `"Howard"`
4. Component subscribes to changes
5. Re-renders when that piece of state changes

---

## 2. useSelector in Detail

### Selector Function

```javascript
// State structure
{
  user: {
    username: "Howard"
  },
  cart: {
    cart: []
  }
}

// Selector extracts just what we need
const username = useSelector((state) => state.user.username);
// Returns: "Howard"

const cartLength = useSelector((state) => state.cart.cart.length);
// Returns: 0

const userData = useSelector((state) => state.user);
// Returns: { username: "Howard" }
```

### Re-render Behavior

```javascript
function UserProfile() {
  // Component re-renders ONLY when username changes
  const username = useSelector((state) => state.user.username);

  // Changes to other slices DON'T trigger re-render
  // e.g., adding to cart doesn't re-render this component
}
```

---

## 3. Dispatching Actions with useDispatch

`useDispatch` sends actions to Redux:

```javascript
// src/features/user/CreateUser.jsx

import { useState } from "react";
import { useDispatch } from "react-redux";
import { updateUsername } from "./userSlice";

function CreateUser() {
  const [username, setUsername] = useState("");
  const dispatch = useDispatch();

  function handleSubmit(e) {
    e.preventDefault();

    if (username) {
      // Dispatch action with payload
      dispatch(updateUsername(username));
      setUsername("");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder='Enter your name'
      />
      <button type='submit'>Create user</button>
    </form>
  );
}

export default CreateUser;
```

**Flow:**

1. User types name in input
2. Click button → `handleSubmit` executes
3. `dispatch(updateUsername(username))` sends action
4. Redux reducer: `state.username = "Howard"`
5. State updated
6. All useSelector subscribers notified
7. Components re-render with new username

---

## 4. Action Dispatch Details

### Creating Cart Item Object

```javascript
// Action with payload (complex object)
const cartItem = {
  pizzaId: 1,
  name: "Margherita",
  quantity: 1,
  unitPrice: 10,
  totalPrice: 10,
};

dispatch(addToCart(cartItem));
// Action sent to Redux:
// {
//   type: "cart/addToCart",
//   payload: { pizzaId: 1, name: "Margherita", ... }
// }
```

### Action Payload is the Argument

```javascript
// userSlice defines this action
updateUsername: (state, action) => {
  state.username = action.payload; // payload = the argument
};

// When you call it:
dispatch(updateUsername("Howard"));
// action.payload === "Howard"

dispatch(updateUsername("Janet"));
// action.payload === "Janet"
```

---

## 5. Complete User Input Flow

Step-by-step walkthrough:

```javascript
// 1. FORM COMPONENT
// src/features/user/CreateUser.jsx

import { useDispatch } from "react-redux";
import { updateUsername } from "./userSlice";

function CreateUser() {
  const dispatch = useDispatch();
  const [input, setInput] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // USER CLICKS SUBMIT
    // ↓
    dispatch(updateUsername(input));
    // ↓ Sends action to Redux
  }

  // ... render form
}

// 2. REDUCER PROCESSES
// src/features/user/userSlice.js

updateUsername: (state, action) => {
  // Redux receives action
  // action.payload = input value
  state.username = action.payload;
  // ↓
  // State updated in Redux store
};

// 3. DISPLAY COMPONENT
// src/features/user/Username.jsx

import { useSelector } from "react-redux";

function Username() {
  const username = useSelector((state) => state.user.username);
  // ↓
  // Component re-renders with new username
  return <span>{username}</span>;
}
```

---

## 6. Visual State Update Flow Diagram

```
Input Form
  ↓
User types name: "Howard"
  ↓
[input field value="Howard"]
  ↓
User clicks submit button
  ↓
handleSubmit()
  ↓
dispatch(updateUsername("Howard"))
  ↓
Redux Action:
{
  type: "user/updateUsername",
  payload: "Howard"
}
  ↓
Reducer executed:
state.username = "Howard"
  ↓
Redux State Updated:
{
  user: {
    username: "Howard"
  }
}
  ↓
All useSelector hooks re-evaluate
  ↓
Username component:
useSelector(state => state.user.username)
returns "Howard"
  ↓
Component re-renders
  ↓
<span>Howard</span> displayed on page
```

---

## 7. Real Project Example - Fast React Pizza

### Setting up user:

```javascript
// src/features/user/CreateUser.jsx

import { useState } from "react";
import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { updateUsername } from "./userSlice";

function CreateUser() {
  const [username, setUsername] = useState("");
  const dispatch = useDispatch();

  function handleClick() {
    if (username === "") return;

    dispatch(updateUsername(username));
    setUsername("");
  }

  return (
    <form>
      <p className='mb-8 text-center text-sm text-stone-600'>
        👋 Welcome! Please start by telling us your name:
      </p>

      <input
        type='text'
        placeholder='Your full name'
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className='input mb-8 w-full'
      />

      <Button disabled={username === ""} onClick={handleClick}>
        Start ordering
      </Button>
    </form>
  );
}

export default CreateUser;
```

### Displaying user:

```javascript
// src/features/user/Username.jsx

import { useSelector } from "react-redux";

function Username() {
  const username = useSelector((state) => state.user.username);

  if (!username) return null;

  return <div className='text-sm font-semibold'>{username}</div>;
}

export default Username;
```

### In header:

```javascript
// src/ui/Header.jsx

import { useSelector } from "react-redux";
import { getUsername } from "../features/user/userSlice";
import Username from "../features/user/Username";

function Header() {
  const username = useSelector((state) => state.user.username);

  return (
    <header className='flex items-center justify-between px-4 py-3'>
      <h1>Fast React Pizza</h1>
      {username && <Username />}
    </header>
  );
}

export default Header;
```

---

## 8. Selector Alternative - Creating Selector Functions

Export selectors from slice:

```javascript
// src/features/user/userSlice.js

export const getUsername = (state) => state.user.username;

// Usage in component
const username = useSelector(getUsername);
// Better than: useSelector(state => state.user.username)
// Why? Reusable, easier to refactor, single source of truth
```

Benefits:

- Encapsulates state shape knowledge
- Easy to refactor state structure later
- Reusable across components
- Cleaner component code

---

## 9. Multiple useSelector Calls

Component can use multiple selectors:

```javascript
function OrderForm() {
  // Each selector gets its own subscription
  const username = useSelector((state) => state.user.username);
  const cartTotal = useSelector((state) => {
    const total = state.cart.cart.reduce(
      (sum, item) => sum + item.totalPrice,
      0,
    );
    return total;
  });
  const cartLength = useSelector((state) => state.cart.cart.length);

  return (
    <div>
      <h2>Order for: {username}</h2>
      <p>Items: {cartLength}</p>
      <p>Total: ${cartTotal}</p>
    </div>
  );
}

// Component re-renders when ANY of these values change
```

---

## 10. useDispatch Multiple Actions

Dispatch multiple actions in one handler:

```javascript
function CheckoutButton() {
  const dispatch = useDispatch();

  function handleCheckout() {
    // Send multiple actions
    dispatch(placeOrder(orderData));
    dispatch(clearCart());
    dispatch(updateUsername(""));

    // Redux runs all three updates
    // State updated once
    // Components re-render once
  }

  return <button onClick={handleCheckout}>Checkout</button>;
}
```

---

## 11. Controlled Input Pattern

Input state synced with Redux:

```javascript
function UserForm() {
  const [localInput, setLocalInput] = useState("");
  const dispatch = useDispatch();
  const reduxUsername = useSelector((state) => state.user.username);

  function handleSubmit(e) {
    e.preventDefault();
    dispatch(updateUsername(localInput));
    setLocalInput(""); // Clear local input
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input
          value={localInput}
          onChange={(e) => setLocalInput(e.target.value)}
          placeholder='Enter name'
        />
        <button>Save to Redux</button>
      </form>

      {/* Redux value displayed separately */}
      <p>Current user: {reduxUsername}</p>
    </>
  );
}

/**
 * Two separate states:
 * - localInput: Form input (local state)
 * - reduxUsername: Saved name (Redux)
 *
 * On submit: local input → Redux
 */
```

---

## 12. Complete Data Flow Diagram

```
COMPONENT LEVEL:
  CreateUser Component
    ↓
    Input: [text field]
    ↓
    Click "Submit"
    ↓

REDUX LEVEL:
  useDispatch() → dispatch(updateUsername(value))
    ↓

ACTION LEVEL:
  Action created:
  {
    type: "user/updateUsername",
    payload: "Howard"
  }
    ↓

REDUCER LEVEL:
  updateUsername: (state, action) => {
    state.username = action.payload  // "Howard"
  }
    ↓

STATE LEVEL:
  Old state: { user: { username: "" } }
  New state: { user: { username: "Howard" } }
    ↓

SUBSCRIPTION LEVEL:
  Components subscribed via useSelector notified
    ↓

COMPONENT RE-RENDER:
  Username component:
  const username = useSelector(state => state.user.username)
  // username = "Howard"

  Renders: <span>Howard</span>
```

---

## 13. Key Takeaways

| Hook              | Purpose                             |
| ----------------- | ----------------------------------- |
| `useSelector`     | Read data from Redux store          |
| `useDispatch`     | Send actions to Redux store         |
| Selector function | Extracts specific state slice       |
| Action creator    | Function that creates action object |
| Reducer           | Pure function that updates state    |

---

## 14. Common Patterns

### Pattern 1: Form with Redux

```javascript
function [Form] {
  const [formData, setFormData] = useState({});
  const dispatch = useDispatch();

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateReduxData(formData));
    setFormData({});
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### Pattern 2: Conditional Display

```javascript
function Header() {
  const username = useSelector((state) => state.user.username);

  return (
    <header>
      {username ? (
        <span>Welcome, {username}!</span>
      ) : (
        <span>Welcome, Guest</span>
      )}
    </header>
  );
}
```

### Pattern 3: Data Transformation in Selector

```javascript
const formattedUsername = useSelector((state) =>
  state.user.username.toUpperCase(),
);

// Or in dedicated selector
export const getFormattedUsername = (state) =>
  state.user.username.toUpperCase();

const username = useSelector(getFormattedUsername);
```

---

## 15. Debugging Tips

### View Action in Console

```javascript
function handleSubmit(e) {
  e.preventDefault();
  console.log("Dispatching action with:", username);
  dispatch(updateUsername(username));
}
```

### Redux DevTools Observation

1. Open Redux DevTools
2. Type username
3. Click submit
4. See action: `user/updateUsername`
5. See payload: the username string
6. See state change: username updated

### Check Component Subscription

```javascript
function Username() {
  const username = useSelector((state) => {
    console.log("Selector called, username:", state.user.username);
    return state.user.username;
  });

  console.log("Username component rendered with:", username);

  return <span>{username}</span>;
}
```

---

## 16. Summary

You now understand:

1. ✅ `useSelector` to read Redux state
2. ✅ `useDispatch` to send actions
3. ✅ Complete flow from form input to Redux to UI update
4. ✅ How components subscribe to state changes
5. ✅ Action creators and reducers working together
6. ✅ Multiple selectors in one component
7. ✅ Controlled input patterns with Redux
8. ✅ Debugging with Redux DevTools

**Next:** Extend Redux with cart state and master state management for e-commerce!
