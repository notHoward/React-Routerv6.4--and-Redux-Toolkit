# Fetching Data With React Router "Loaders": Pizza Menu

## Overview

Master React Router's loader functions to fetch data before component rendering. Learn how to eliminate loading states and provide instant data access.

What it solves:

- Fetch data before component mounts
- Eliminate loading spinners in components
- Provide data instantly on navigation
- Handle errors at route level
- Improve user experience with faster perceived loading

Who it's for:

- React developers fetching data on route changes
- Teams building data-driven applications
- API consumers wanting better UX
- Anyone learning modern data fetching patterns

Main Goal:

- Implement data fetching with React Router loaders

---

## 1. What Are Loaders?

Loaders fetch data before component renders:

```javascript
// src/features/menu/Menu.jsx

import { getMenu } from "../../services/apiRestaurant";
import { useLoaderData } from "react-router-dom";
import MenuItem from "./MenuItem";

function Menu() {
  const menu = useLoaderData(); // ← Get data from loader

  return (
    <ul className='divide-y divide-slate-200 px-2'>
      {menu.map((pizza) => (
        <MenuItem pizza={pizza} key={pizza.id} />
      ))}
    </ul>
  );
}

// Loader function (exported separately)
export async function loader() {
  const menu = await getMenu();
  return menu;
}

export default Menu;
```

**Loader benefits:**

- Data available immediately on render
- No loading states in components
- Errors handled by route `errorElement`
- Automatic re-fetching on navigation

---

## 2. Route Configuration with Loader

Add loader to route:

```javascript
// src/App.jsx

import Menu, { loader as menuLoader } from "./features/menu/Menu";

const router = createBrowserRouter([
  {
    path: "/menu",
    element: <Menu />,
    loader: menuLoader, // ← Attach loader
    errorElement: <Error />, // ← Handle loader errors
  },
]);
```

**Route with loader:**

- `loader` - Function called before rendering
- `element` - Component that receives loader data
- `errorElement` - Shows if loader throws error

---

## 3. Using useLoaderData

Access loader data in components:

```javascript
import { useLoaderData } from "react-router-dom";

function Menu() {
  const menu = useLoaderData(); // ← Get loader return value

  return (
    <div>
      {menu.map((pizza) => (
        <MenuItem pizza={pizza} key={pizza.id} />
      ))}
    </div>
  );
}
```

**Data flow:**

1. User navigates to `/menu`
2. `menuLoader` function executes
3. Data fetched from API
4. `Menu` component renders with data
5. `useLoaderData()` returns the menu array

---

## 4. Loader Function Patterns

**Basic async loader:**

```javascript
export async function loader() {
  const data = await fetch("/api/menu");
  return data.json();
}
```

**Loader with error handling:**

```javascript
export async function loader() {
  try {
    const menu = await getMenu();
    return menu;
  } catch (error) {
    throw new Error("Failed to load menu");
  }
}
```

**Loader with multiple API calls:**

```javascript
export async function loader() {
  const [menu, specials] = await Promise.all([getMenu(), getSpecials()]);

  return { menu, specials };
}
```

---

## 5. API Service Functions

Create reusable API functions:

```javascript
// src/services/apiRestaurant.js

const API_URL = "https://api.example.com";

export async function getMenu() {
  const res = await fetch(`${API_URL}/menu`);

  if (!res.ok) {
    throw new Error("Failed to fetch menu");
  }

  const data = await res.json();
  return data;
}

export async function getOrder(id) {
  const res = await fetch(`${API_URL}/order/${id}`);

  if (!res.ok) {
    throw new Error("Failed to fetch order");
  }

  const data = await res.json();
  return data;
}
```

**API best practices:**

- Throw errors for failed requests
- Return JSON data directly
- Use consistent error messages
- Handle network failures

---

## 6. Component Data Usage

Use loader data in components:

```javascript
function Menu() {
  const menu = useLoaderData();

  return (
    <div className='menu'>
      {menu.map((pizza) => (
        <div key={pizza.id} className='menu-item'>
          <h3>{pizza.name}</h3>
          <p>{pizza.ingredients.join(", ")}</p>
          <span>${pizza.price}</span>
        </div>
      ))}
    </div>
  );
}
```

**No loading states needed:**

- Data is available immediately
- Component renders instantly
- User sees content without delay

---

## 7. Error Handling in Loaders

Loaders throw errors for route errorElement:

```javascript
// Loader throws error
export async function loader() {
  const menu = await getMenu();

  if (!menu.length) {
    throw new Error('No menu items available');
  }

  return menu;
}

// Route catches error
{
  path: "/menu",
  element: <Menu />,
  loader: menuLoader,
  errorElement: <Error />,  // ← Shows on loader error
}
```

**Error scenarios:**

- Network failures
- API errors (404, 500)
- Data validation failures
- Authentication errors

---

## 8. Loader vs useEffect

**Traditional approach (useEffect):**

```javascript
function Menu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMenu()
      .then(setMenu)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <Error />;

  return <MenuList menu={menu} />;
}
```

**Loader approach:**

```javascript
function Menu() {
  const menu = useLoaderData(); // ← Data ready immediately

  return <MenuList menu={menu} />;
}

// Loader handles fetching
export async function loader() {
  return getMenu();
}
```

**Benefits of loaders:**

- No loading states in components
- Automatic error handling
- Better performance
- Cleaner component code

---

## 9. Advanced Loader Patterns

**Loaders with dependencies:**

```javascript
export async function loader({ params }) {
  const order = await getOrder(params.orderId);
  return order;
}
```

**Conditional loading:**

```javascript
export async function loader({ request }) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");

  if (category) {
    return getMenuByCategory(category);
  }

  return getMenu();
}
```

**Loader composition:**

```javascript
export async function loader() {
  const [menu, user] = await Promise.all([getMenu(), getCurrentUser()]);

  return { menu, user };
}
```

Loaders provide a powerful way to fetch data at the route level, eliminating loading states and improving the user experience of React Router applications.
