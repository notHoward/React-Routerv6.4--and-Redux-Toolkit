# React Router v6 Loader Example in Fast React Pizza

## Overview

The Fast React Pizza application demonstrates React Router v6 loaders to fetch menu data before rendering the Menu component. The /menu route loads pizza items from the backend API and renders them using reusable MenuItem components.

What it solves:

- Fetch menu data before component renders
- Dynamic menu data handling
- Cleaner separation of UI and data fetching
- Better user experience with pre-loaded data

Who it's for:

- React developers building SPA pages that need preloaded data

Main Goal:

- Efficiently load and display a pizza menu with React Router loaders

## Architecture / Pattern

Pattern Used:

- Component-based architecture (React)
- Nested routing (AppLayout + pages)
- Loader pattern for prefetching data
- Service layer for API calls
- Error boundaries for failed requests

Folder Structure:

```
src/
├── features/
│   ├── menu/
│   │   ├── Menu.jsx
│   │   ├── MenuItem.jsx
├── services/
│   └── apiRestaurant.js
├── ui/
│   ├── Error.jsx
├── App.jsx
```

Key Idea:

- AppLayout wraps all pages
- Outlet displays the current route component
- loader() fetches data before rendering a route
- Error boundary catches loader failures

## Application Flow

1. User navigates to /menu
2. React Router sees loader: menuLoader on this route
3. Loader function calls getMenu() API service
4. API fetches menu data from backend
5. Loader returns the menu array to React Router
6. Menu component calls useLoaderData() to access the menu
7. Menu renders a list of MenuItem components
8. UI updates dynamically without page reload

## Router Configuration

```javascript
import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./ui/AppLayout";
import Home from "./ui/Home";
import Menu, { loader as menuLoader } from "./features/menu/Menu";
import Error from "./ui/Error";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/menu",
        element: <Menu />,
        loader: menuLoader,
        errorElement: <Error />,
      },
    ],
  },
]);

export default router;
```

Explanation:

- `loader: menuLoader` tells React Router to call this function before rendering the component
- The loader must be exported from the Menu component file
- `errorElement: <Error />` catches any errors thrown in the loader

## Components

### Menu

Purpose:

- Display list of available pizzas fetched from the backend
- Render each pizza using MenuItem component
- Handle loading and error states

Code:

```javascript
import { getMenu } from "../../services/apiRestaurant";
import { useLoaderData } from "react-router-dom";
import MenuItem from "./MenuItem";

function Menu() {
  const menu = useLoaderData();
  return (
    <ul className='divide-y divide-slate-200 px-2'>
      {menu.map((pizza) => (
        <MenuItem pizza={pizza} key={pizza.id} />
      ))}
    </ul>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export async function loader() {
  const menu = await getMenu();
  return menu;
}

export default Menu;
```

Explanation:

- `useLoaderData()` hook accesses the data returned by the loader
- Loader function is async and calls `getMenu()` from the API service
- Menu data is an array of pizza objects
- Each pizza is rendered as a MenuItem
- Loader is exported separately from the component

## API Service

### apiRestaurant.js

Purpose:

- Handle all API calls to the restaurant backend
- Provide clean interface for data fetching
- Handle errors and data transformation

Code:

```javascript
const API_URL = "https://api.example.com";

export async function getMenu() {
  const res = await fetch(`${API_URL}/menu`);

  if (!res.ok) throw Error("Failed getting menu");

  const data = await res.json();
  return data;
}
```

Explanation:

- `getMenu()` fetches menu data from API
- Throws error if request fails
- Returns parsed JSON data
- Error is caught by React Router's error boundary
  <div>
  <p>{name}</p>
  <p>{ingredients.join(", ")}</p>
  <div>
  {!soldOut ? <p>{formatCurrency(unitPrice)}</p> : <p>Sold out</p>}
  </div>
  </div>
  </li>
  );
  }

export default MenuItem;

```

Explanation:

- Displays pizza name, ingredients, and price
- Handles sold-out state
- `formatCurrency()` formats prices nicely

## Hooks & Methods

- `loader()`: Async function fetching route data
- `useLoaderData()`: Hook to access loader data in the component
- `getMenu()`: Service function that fetches menu from API

## Data Flow

```

User → Router → Route loader (menuLoader) → loader() → getMenu() → returns menu
↓
Menu component → useLoaderData() → renders MenuItem for each pizza

```

## Best Practices Used

- Fetch data before component renders
- Separate service logic from UI
- Reusable MenuItem component
- Clear folder structure for scalability

## Possible Improvements

- Add loading state while data is fetched
- Add error handling if API fails
- Lazy load images for performance
- Use React Router `defer()` for streaming data

## Summary

- `loader()` pre-fetches route data
- `useLoaderData()` provides it to the component
- Menu renders each pizza with MenuItem
- Pattern keeps UI and data fetching cleanly separated
```
