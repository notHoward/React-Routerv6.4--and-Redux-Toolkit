# Redux Toolkit - Adding Menu Items to the Cart

## Overview

Implement the complete "Add to Cart" flow. Learn how menu items become cart items and how to prevent duplicate adds.

What it solves:

- Display menu with add buttons
- Create proper cart item objects
- Dispatch addToCart actions from menu
- Prevent duplicate items with selectors
- Handle sold-out items

Who it's for:

- E-commerce developers implementing product menus
- Teams building product browsing + cart features
- React developers connecting UI to Redux
- Anyone mastering UI ↔ Redux flow

Main Goal:

- Allow users to add menu items to cart with proper UI logic

---

## 1. Menu Item Data Structure

Menu items come from API or static data:

```javascript
// From API call to bakery
const menuItem = {
  id: 1,
  name: "Margherita",
  unitPrice: 10,
  ingredients: ["tomato", "mozzarella", "basil"],
  soldOut: false,
  imageUrl: "https://...",
};

// Map to cart item (different structure)
const cartItem = {
  pizzaId: menuItem.id, // ← Different field name!
  name: menuItem.name,
  quantity: 1, // ← Always 1 for initial add
  unitPrice: menuItem.unitPrice,
  totalPrice: menuItem.unitPrice * 1,
};
```

**Key difference:**

- Menu: `id`, `ingredien ts`, `sold Out`, `imageUrl`
- Cart: `pizzaId`, `name`, `quantity`, `unitPrice`, `totalPrice`

---

## 2. MenuItem Component

Display single menu item with add button:

```javascript
// src/features/menu/MenuItem.jsx

import { useDispatch, useSelector } from "react-redux";
import { addToCart, getCartQuantityById } from "../cart/cartSlice";
import Button from "../../ui/Button";
import { formatCurrency } from "../../utils/helpers";

function MenuItem({ pizza }) {
  const { id, name, unitPrice, ingredients, soldOut, imageUrl } = pizza;

  const dispatch = useDispatch();

  // Check if item already in cart
  const currentCartItem = useSelector(getCartQuantityById(id));
  const isInCart = currentCartItem > 0;

  function handleAddToCart() {
    const cartItem = {
      pizzaId: id,
      name,
      quantity: 1,
      unitPrice,
      totalPrice: unitPrice * 1,
    };
    dispatch(addToCart(cartItem));
  }

  return (
    <li className='flex gap-4 py-2'>
      {/* Pizza image */}
      <img
        src={imageUrl}
        alt={name}
        className={`h-24 ${soldOut ? "opacity-40" : ""}`}
      />

      {/* Pizza details */}
      <div className='flex grow flex-col pt-1'>
        <p className='font-semibold'>{name}</p>
        <p className='text-sm italic text-slate-500'>
          {ingredients.join(", ")}
        </p>

        {/* Price & Action */}
        <div className='mt-auto flex items-center justify-between text-sm font-semibold'>
          {!soldOut ? (
            <p>{formatCurrency(unitPrice)}</p>
          ) : (
            <p className='text-slate-400'>Sold out</p>
          )}

          {/* Show button only if not sold out AND not in cart */}
          {!soldOut && !isInCart && (
            <Button type='small' onClick={handleAddToCart}>
              add to cart
            </Button>
          )}

          {/* Show quantity controls if in cart */}
          {isInCart && (
            <div className='flex items-center gap-2'>
              <span>{currentCartItem}</span>
              <Button type='small'>+</Button>
              <Button type='small'>-</Button>
              <Button type='small'>delete</Button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default MenuItem;
```

---

## 3. Add to Cart Logic

```javascript
function handleAddToCart() {
  // Step 1: Create cart item object from menu item
  const cartItem = {
    pizzaId: id, // From menu
    name, // From menu
    quantity: 1, // Always 1 for new adds
    unitPrice, // From menu
    totalPrice: unitPrice * 1, // Calculate now
  };

  // Step 2: Dispatch to Redux
  dispatch(addToCart(cartItem));

  // Step 3: Redux reducer adds to cart array
  // Step 4: All useSelector subscribers notified
  // Step 5: Component re-renders
  // Step 6: isInCart becomes true
  // Step 7: Button hidden, quantity controls shown
}
```

---

## 4. Preventing Duplicate Adds

Critical logic to prevent multiple buttons showing:

```javascript
// ✅ CORRECT: Use selector to check
const currentCartItem = useSelector(getCartQuantityById(id));
const isInCart = currentCartItem > 0;

{
  !soldOut &&
    !isInCart && ( // ← Can only add if NOT in cart
      <Button onClick={handleAddToCart}>add to cart</Button>
    );
}

{
  isInCart && ( // ← Show quantity controls if IN cart
    <div>quantity: {currentCartItem}</div>
  );
}

/**
 * Result:
 * - New item: "add to cart" button visible
 * - After add: quantity shown, button hidden
 * - User must delete to add again from menu
 */
```

---

## 5. Sold Out Handling

```javascript
{
  !soldOut ? (
    <p>{formatCurrency(unitPrice)}</p> // Show price
  ) : (
    <p className='text-slate-400'>Sold out</p> // Show sold out
  );
}

// Also disable add button for sold out items
{
  !soldOut && !isInCart && (
    <Button onClick={handleAddToCart}>add to cart</Button>
  );
}

// Sold out items never show add button
// (sold out button is never shown)
```

---

## 6. Menu Component

Displays list of MenuItem components:

```javascript
// src/features/menu/Menu.jsx

import { useLoaderData } from "react-router-dom";
import MenuItem from "./MenuItem";

function Menu() {
  const menu = useLoaderData();

  return (
    <ul className='divide-y divide-stone-200 px-2'>
      {menu.map((pizza) => (
        <MenuItem key={pizza.id} pizza={pizza} />
      ))}
    </ul>
  );
}

export default Menu;
```

---

## 7. Complete Add Flow Visualization

```
BEFORE ADD:

Redux store:
{
  cart: {
    cart: []
  }
}

MenuItem component:
- isInCart = false
- Show "add to cart" button
- [add to cart]


USER CLICKS "add to cart"
        ↓
handleAddToCart() executes
        ↓
Create cartItem: { pizzaId: 1, name: "M", quantity: 1, ... }
        ↓
dispatch(addToCart(cartItem))
        ↓


REDUX PROCESSES:
addToCart reducer:
  state.cart.push(cartItem)
        ↓
New state:
{
  cart: {
    cart: [
      { pizzaId: 1, name: "Margherita", quantity: 1, unitPrice: 10, totalPrice: 10 }
    ]
  }
}
        ↓


COMPONENTS UPDATE:
MenuItem component re-renders:
  currentCartItem = 1 (instead of 0)
  isInCart = true
  Button hidden
  Shows: quantity 1
        ↓


AFTER ADD:

Redux store:
{
  cart: {
    cart: [
      { pizzaId: 1, name: "M", quantity: 1, ... }
    ]
  }
}

MenuItem component:
- isInCart = true
- Show "1"
- Button hidden
```

---

## 8. Real Project Code Example

Fast React Pizza menu item:

```javascript
// Full MenuItem implementation
function MenuItem({ pizza }) {
  const { id, name, unitPrice, ingredients, soldOut, imageUrl } = pizza;
  const dispatch = useDispatch();
  const currentCartItem = useSelector(getCartQuantityById(id));
  const isInCart = currentCartItem > 0;

  function handleAddToCart() {
    const cartItem = {
      pizzaId: id,
      name,
      quantity: 1,
      unitPrice,
      totalPrice: unitPrice,
    };
    dispatch(addToCart(cartItem));
  }

  return (
    <li className='flex gap-4 py-2'>
      <img
        src={imageUrl}
        alt={name}
        className={`h-24 ${soldOut ? "opacity-40" : ""}`}
      />
      <div className='flex grow flex-col pt-1'>
        <p className='font-semibold'>{name}</p>
        <p className='text-sm capitalize italic text-slate-500'>
          {ingredients.join(", ")}
        </p>
        <div className='mt-auto flex items-center justify-between text-sm font-semibold'>
          {!soldOut ? (
            <p>{formatCurrency(unitPrice)}</p>
          ) : (
            <p className='font-medium uppercase text-slate-400'>Sold out</p>
          )}

          {isInCart && (
            <div className='flex items-center justify-between gap-2'>
              <UpdateItemQuantity
                pizzaId={id}
                currentQuantity={currentCartItem}
              />
              <DeleteItem pizzaId={id} />
            </div>
          )}

          {!soldOut && !isInCart && (
            <Button type='small' onClick={handleAddToCart}>
              add to cart
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
```

---

## 9. UI States Matrix

Different UI based on item state:

```
                SOLD OUT?  IN CART?   UI SHOWS
State 1:        No         No         [add to cart] button
State 2:        No         Yes        quantity + controls
State 3:        Yes        No         "Sold out" text
State 4:        Yes        Yes        quantity + controls
                                      (rare but possible)

Implemented:
- State 1: !soldOut && !isInCart → button
- State 2: isInCart → quantity controls
- State 3: soldOut && !isInCart → sold out text
- State 4: isInCart && soldOut → show controls anyway

Code:
{!soldOut && !isInCart && <Button>}      // State 1
{isInCart && <Controls>}                 // State 2
{!soldOut && <Price>}                    // Show price if not sold out
{soldOut && <SoldOutText>}              // Show sold out text
```

---

## 10. Cart Item Validation

Ensure cart items are created correctly:

```javascript
function handleAddToCart() {
  // Validate menu item data
  if (!id || !name || !unitPrice) {
    console.error("Invalid pizza data");
    return;
  }

  // Validate calculation
  const expectedTotal = unitPrice * 1;
  if (expectedTotal <= 0) {
    console.error("Invalid price calculation");
    return;
  }

  const cartItem = {
    pizzaId: id,
    name,
    quantity: 1,
    unitPrice,
    totalPrice: expectedTotal,
  };

  dispatch(addToCart(cartItem));
}
```

---

## 11. Error Handling

Handle missing or invalid data:

```javascript
function MenuItem({ pizza }) {
  if (!pizza || !pizza.id) {
    return <li>Invalid menu item</li>;
  }

  const { id, name, unitPrice, ingredients = [], soldOut, imageUrl } = pizza;

  // ...rest of code
}
```

---

## 12. Performance Considerations

### Selector Re-evaluation

```javascript
// This selector runs on EVERY render
const currentCartItem = useSelector(getCartQuantityById(id));

// OPTIMIZATION: Use custom hook or memo if re-renders are heavy

// For now, this is fine for most apps
// Redux handles subscriptions efficiently
```

---

## 13. Common Patterns

### Pattern 1: Add with Toast Notification

```javascript
function handleAddToCart() {
  const cartItem = { ... };
  dispatch(addToCart(cartItem));

  // Show success message
  toast.success(`${name} added to cart!`);
}
```

### Pattern 2: Add with Quantity Selector

```javascript
function handleAddToCart(quantity = 1) {
  const cartItem = {
    pizzaId: id,
    name,
    quantity,              // ← Accept quantity param
    unitPrice,
    totalPrice: unitPrice * quantity,
  };
  dispatch(addToCart(cartItem));
}

// Or with select dropdown first
{!isInCart && (
  <div>
    <select value={quantity} onChange={...}>
      <option>1</option>
      <option>2</option>
      ...
    </select>
    <Button onClick={() => handleAddToCart(quantity)}>Add</Button>
  </div>
)}
```

---

## 14. Data Transformation

From API data → Cart item:

```javascript
// API returns:
const apiPizza = {
  id: 1,
  name: "Margherita",
  unitPrice: 10,
  ingredients: ["tomato", "cheese", "basil"],
  soldOut: false,
  imageUrl: "url",
  description: "Classic...",
  rating: 4.5,
  // ... other fields
};

// Transform to cart item:
const cartItem = {
  pizzaId: apiPizza.id, // Only what we need
  name: apiPizza.name,
  quantity: 1,
  unitPrice: apiPizza.unitPrice,
  totalPrice: apiPizza.unitPrice * 1,
};

// Ignore: ingredients, description, rating, imageUrl, etc.
// (these stay in menu for display)
```

---

## 15. Recap: What You've Learned

1. ✅ MenuItem component structure
2. ✅ Create cart items from menu items
3. ✅ Use selector to check if item in cart
4. ✅ Prevent duplicate add buttons
5. ✅ Handle sold-out items
6. ✅ Dispatch addToCart action
7. ✅ UI re-renders with new state
8. ✅ Complete flow from click to update

---

## 16. Testing the Flow

Manual test:

1. Navigate to menu
2. See list of pizzas with "add to cart" buttons
3. Click "add to cart" for Margherita
4. Button changes to quantity display
5. Redux DevTools shows action dispatched
6. State updated in store
7. CartOverview (header) updates with count
8. Refresh page → data persists (if saved to localStorage)

---

## Summary

Adding items to cart is the core of any e-commerce app:

- **MenuItem** reads menu data and Redux state
- **isInCart** selector prevents duplicate UX
- **handleAddToCart** transforms data and dispatches
- **Redux** handles state update
- **All subscribers** get notified and re-render

You've implemented a robust, user-friendly add to cart system!

**Next:** Display cart summary and totals in header with selectors.
